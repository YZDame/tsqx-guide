import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join, resolve } from "node:path";

const siteUrl = "https://yzdame.github.io/tsqx-guide";
const archivedFigures = "book/examples/figures";

export function buildEnglishBook(guides, lessons, output) {
  const stage = mkdtempSync(join(tmpdir(), "tsqx-english-book-"));
  try {
    execFileSync("rsvg-convert", [
      "--format=pdf",
      "--output",
      join(stage, "reflection.pdf"),
      "site/reflection.svg",
    ]);
    const image = (file, caption) =>
      `![${caption}](${file}){width=75mm height=58mm}`;
    const listing = (source) =>
      "~~~tsqx\n" + source.replace(/^# 示例 [^\n]*\n/u, "").trimEnd() + "\n~~~";
    const tutorialChapters = guides.map(({ title, body, figure }) =>
      [
        "# " + title,
        body,
        figure && image("reflection.pdf", figure.title),
        figure && "## Source",
        figure && listing(figure.src),
      ]
        .filter(Boolean)
        .join("\n\n"),
    );
    const exampleChapters = lessons.map(({ title, intro, steps, file, src }) =>
      [
        "\\clearpage",
        "# " + title,
        intro,
        image(file + ".pdf", title),
        "## Construction",
        steps,
        "## Source",
        `[Download ${file}.tsqx](/${file}.tsqx)`,
        listing(src),
      ].join("\n\n"),
    );
    const text = [
      "## How to use this book {.unnumbered .unlisted}",
      "TSQX is a plain-text language for Euclidean geometry diagrams. Start with the browser or the official command-line tool, then work through the constructions with the source listings beside the diagrams. The drawings preserve the archived example configurations. Their numerical checks verify individual configurations. A geometric proof covers every admissible configuration.",
      `[Online guide and Playground](${siteUrl}/) · [Chinese edition](/manual.pdf)`,
      "\\clearpage",
      ...tutorialChapters,
      "# Further reading",
      "- [TSQX V2 language specification](https://github.com/vEnhance/tsqx/blob/v2.0.0/docs/SPEC.md)\n- [Upstream function reference](https://github.com/vEnhance/tsqx/blob/v2.0.0/docs/FUNCTIONS.md)\n- [Evan Chen’s Asymptote guide](https://web.evanchen.cc/asyguide.html)\n- [Guide source and licenses](https://github.com/YZDame/tsqx-guide)",
      ...exampleChapters,
    ]
      .join("\n\n")
      .replace(/\]\(\/(?=[^/])/g, `](${siteUrl}/`);
    const input = join(stage, "book.md");
    writeFileSync(input, text);
    execFileSync(
      "pandoc",
      [
        input,
        "--resource-path",
        [stage, archivedFigures].join(delimiter),
        "--from=markdown-smart",
        "--pdf-engine=pdflatex",
        "--toc",
        "--toc-depth=1",
        "--number-sections",
        "--listings",
        "--metadata",
        "title=TSQX Book",
        "--metadata",
        "subtitle=Geometry with TSQX V2 and Asymptote",
        "--metadata",
        "lang=en-US",
        "-V",
        "documentclass=scrartcl",
        "-V",
        "geometry=margin=20mm",
        "-V",
        "papersize=a4",
        "-V",
        "classoption=titlepage",
        "-V",
        "colorlinks",
        "-H",
        "site/book.tex",
        "-o",
        output,
      ],
      {
        stdio: "inherit",
        env: {
          ...process.env,
          TEXINPUTS: [
            resolve(archivedFigures),
            process.env.TEXINPUTS ?? "",
          ].join(delimiter),
          SOURCE_DATE_EPOCH:
            process.env.SOURCE_DATE_EPOCH ??
            execFileSync("git", ["log", "-1", "--format=%ct"])
              .toString()
              .trim(),
        },
      },
    );
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
