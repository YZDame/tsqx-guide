import { execFileSync as run } from "node:child_process";
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "esbuild";

// Only the reviewed, browser-safe Compiler entry point is packaged.
const revision = "d8a1e9c44518157ea97db39ea3d781e4477560f1";
const dir = mkdtempSync(join(tmpdir(), "tsqx-core-"));
const git = (...args) => run("git", ["-C", dir, ...args]);
const out = "site/content/public/";
mkdirSync(out, { recursive: true });
try {
  git("init", "-q");
  git(
    "fetch",
    "-q",
    "--depth=1",
    "https://github.com/YZDame/tsqx-compiler.git",
    revision,
  );
  if (git("rev-parse", "FETCH_HEAD").toString().trim() !== revision)
    throw Error("Compiler revision mismatch");
  git("checkout", "FETCH_HEAD", "--", "src/core", "LICENSE");
  writeFileSync(
    out + "compiler-license.txt",
    git("show", "FETCH_HEAD:LICENSE"),
  );
  const ldgeo = run(
    "python3",
    ["book/scripts/tsqx_theme.py", "--from-asy", "--theme", "okabe-ito"],
    { input: "\n" },
  ).toString();
  await build({
    entryPoints: ["site/play/worker.js"],
    bundle: true,
    platform: "browser",
    minify: true,
    alias: { "tsqx-core": join(dir, "src/core/browser.ts") },
    define: { LDGEO: JSON.stringify(ldgeo) },
    outfile: out + "preview.js",
    banner: {
      js:
        "/*! YZDame/tsqx-compiler " +
        revision +
        " | MIT | compiler-license.txt */",
    },
  });
} finally {
  rmSync(dir, { recursive: true, force: true });
}
