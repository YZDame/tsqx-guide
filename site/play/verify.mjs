// Exercise only repository fixtures. No editor input is executed as Asymptote.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { invariantSource } from "./reflection.mjs";
let output;
globalThis.self = { postMessage: (value) => (output = value) };
await import("../content/public/preview.js");
const temp = mkdtempSync(join(tmpdir(), "guide-pdf-"));
function check(name, source, expected) {
  output = null;
  self.onmessage({ data: { source } });
  assert.equal(!!output.svg, expected, name);
  assert.ok(output.asy, name);
  if (process.argv.includes("--pdf")) {
    writeFileSync(join(temp, name + ".asy"), output.asy);
    execFileSync("asy", ["-f", "pdf", name + ".asy"], {
      cwd: temp,
      timeout: 45000,
    });
    assert.equal(
      readFileSync(join(temp, name + ".pdf"))
        .subarray(0, 4)
        .toString(),
      "%PDF",
    );
  }
  console.log(name, output.checks, output.error || "SVG");
}
for (const { file } of JSON.parse(
  readFileSync("site/.vitepress/examples.json"),
)) {
  const original = readFileSync(
    "book/examples/figures/" + file + ".tsqx",
    "utf8",
  );
  if (file === "reflection") {
    check("archive", original, false);
    const variant = invariantSource(original, original);
    check(file, variant, true);
    assert.equal(output.checks, 4);
    const drag = (x, y) =>
      self.onmessage({
        data: { source: variant, move: { id: "point:A", x, y } },
      });
    drag(1, 0);
    assert.ok(output.error && !output.svg);
    drag(1, 2);
    assert.equal(output.change.source, variant.replace("(3, 3)", "(1, 2)"));
    check("moved", output.change.source, true);
    assert.equal(output.checks, 4);
    for (const [key, x, y] of [
      ["D", 1, 0],
      ["P", 1, -2],
      ["Q", 3, -2],
    ])
      assert.deepEqual(output.points[key], { x, y });
  } else check(file, original, !file.startsWith("fig8"));
}
