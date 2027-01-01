import { tutorials, cases, sdkBuild, sdkExample, sdkUrl } from "./english.mjs";
import { buildEnglishBook } from "./book.mjs";
import {
  readFileSync as read,
  writeFileSync as write,
  cpSync as cp,
  mkdirSync,
} from "node:fs";
import { execFileSync } from "node:child_process";

import assert from "node:assert/strict";

const base = "book/examples/",
  out = "site/content/public/";
mkdirSync(out, { recursive: true });
cp(base + "tsqx_example.pdf", out + "manual.pdf");

const tick = String.fromCharCode(96);
function inline(s) {
  return s
    .replaceAll("\\textasciitilde{}", "~")
    .replaceAll("\\_", "_")
    .replace(/\\code\{([^{}]*)\}/g, (_, m) => tick + m + tick)
    .replace(/\\textbf\{([^{}]*)\}/g, "**$1**")
    .replace(/\\\((.*?)\\\)/g, (_, m) => "$" + m + "$");
}
const lessons = read(base + "tsqx_example.tex", "utf8")
  .split("\\section{")
  .filter((x) => /^例 \d+：/.test(x))
  .map((x, i) => {
    const title = x
      .split("\n")[0]
      .slice(0, -1)
      .split("：")[1]
      .replace("\\code{otherPt}", "otherPt");
    const file = x.match(/\\lstinputlisting.*?\{figures\/(\w+)\.tsqx\}/)[1];
    const src = read(base + "figures/" + file + ".tsqx", "utf8");
    write(out + file + ".tsqx", src);
    execFileSync("pdftocairo", [
      "-svg",
      base + "figures/" + file + ".pdf",
      out + file + ".svg",
    ]);
    const paragraphs = [
      ...x
        .split("\\end{itemize}")[0]
        .matchAll(/\\item \\textbf\{(.+?)\}：(.+)/g),
    ].map(([, label, text]) => "## " + label + "\n\n" + inline(text));
    assert.equal(paragraphs.length, 3);
    return {
      title,
      file,
      src,
      paragraphs,
      url: "lesson-" + (i + 1) + ".html",
      num: "0" + (i + 1),
    };
  });
assert.equal(lessons.length, 8);
import { basename } from "node:path";
const routes = {
  ".tsqxrc.json": "tsqxrc.json",
  "README.md": "start.html",
  "syntax-reference.md": "syntax.html",
  "theme-guide.md": "themes.html",
  "troubleshooting.md": "help.html",
  "tsqx_example.pdf": "manual.pdf",
};
for (const path of [
  "examples/build.sh",
  "examples/figures/demo.txt",
  "examples/figures/.tsqxrc.json",
  "examples/figures/reflection.tsqx",
  "examples/figures/theme_demo.tsqx",
  "scripts/build_tsqx.py",
  "scripts/tsqx_theme.py",
  "templates/tsqx/ldgeo.asy",
]) {
  cp("book/" + path, out + (routes[basename(path)] || basename(path)));
}
cp("site/reflection.svg", out + "reflection.svg");
cp("site/icon.png", out + "icon.png");
const source = (path) => read("book/" + path, "utf8");
const intro = source("README.md").split(/^## 第 3 步：.*$/m);
const syntax = source("docs/syntax-reference.md").split(/(?=^## 6\. )/m);
const theme = source("docs/theme-guide.md").split(/(?=^## 5\. )/m);
const exercise = source("examples/tsqx_example.tex")
  .split("\\section{完整中文例题实战}")[1]
  .split("\\section{用校验脚本")[0];
const prompt = exercise.match(
  /\\begin\{lstlisting\}.*\n([\s\S]*?)\\end\{lstlisting\}/,
)[1];
const fence = (code, lang = "tsqx") =>
  tick.repeat(3) + lang + "\n" + code.trimEnd() + "\n" + tick.repeat(3);
function example(file, title, src) {
  return (
    '<Example file="' +
    file +
    '" title="' +
    title +
    '"/>\n\n## 示例源码\n\n' +
    fence(src)
  );
}
mkdirSync("site/content/zh", { recursive: true });
function chapter(id, text, body) {
  const md = body
    .replace(/^# .*\n/, "")
    .replace(/^## \d+\. /gm, "## ")
    .replace(
      /\]\((?!https?:)([^)]+)\)/g,
      (_, path) => "](/" + (routes[basename(path)] || basename(path)) + ")",
    )
    .replace(
      /\[([^\]]+)\]\(\/([\w.-]+\.(?:tsqx|asy|py|sh))\)/g,
      (_, label, file) =>
        '<a download href="/tsqx-guide/' +
        file +
        '">' +
        label.replaceAll(tick, "") +
        "</a>",
    )
    .replace(
      /^(\s*)\x60{3}text\n(?=[ \t]*[#~A-Z!])/gm,
      (_, space) => space + tick.repeat(3) + "tsqx\n",
    );
  write(
    "site/content/zh/" + id + ".md",
    "# " +
      text +
      "\n\n" +
      md.trim().replace(/\]\(\/([\w-]+\.html)/g, "](/zh/$1") +
      "\n",
  );
  return { text, link: id === "index" ? "/zh/" : "/zh/" + id };
}
const ai =
  "## 从题干到源码\n\n" +
  intro[1].split("## 第 4 步")[0] +
  "\n## 实战 · 对称点与第二交点\n\n" +
  inline(exercise.match(/\\noindent(.*)/)[1]) +
  "\n\n::: details 查看提问模板\n" +
  fence(prompt, "text") +
  "\n:::\n\n核对几何关系时，先区分轴对称与中心对称。圆与直线已有公共点 B，所以用 " +
  tick +
  "second" +
  tick +
  " 求另一个交点。脚本中的四条断言按数值容差检查结果。\n\n" +
  example(
    "reflection",
    "对称点与第二交点",
    source("examples/figures/reflection.tsqx"),
  );
const zhSdk = `
## 在 JavaScript 中嵌入预览

[TSQX Core SDK](${sdkUrl}) 提供 TSQX Compiler 共用的 TypeScript 核心，支持浏览器、Web Worker 和 Node.js 的 ESM 环境。npm 安装以上架情况为准。

${fence("npm view tsqx-core version\nnpm install tsqx-core", "bash")}

无须 npm 账号也可从源码构建。在 Compiler 仓库根目录运行以下命令。

${fence(sdkBuild, "bash")}

在应用目录运行 ${tick}npm install /path/to/tsqx-compiler/dist/tsqx-core-<version>.tgz${tick}，以生成的压缩包路径和版本替换示例值。安装后即可导入。

${fence(sdkExample, "js")}

预览前请检查诊断信息和几何约束报告。${tick}result.transpiled?.asy${tick} 可提供生成的 Asymptote 源码。浏览器仅预览受支持的构造，正式排版请使用 Asymptote 与 TeX。
`;
const guides = [
  chapter("start", "安装与第一张图", intro[0] + "\n\n" + zhSdk),
  chapter("syntax", "V2 基础语法与几何构造", syntax[0]),
  chapter("checks", "原生代码与几何断言", syntax[1]),
  chapter("ai", "用 AI 画几何题", ai),
  chapter("themes", "语义画笔与主题", theme[0]),
  chapter("export", "批量导出与 LaTeX 排版", theme[1]),
  chapter("help", "常见问题排查", source("docs/troubleshooting.md")),
];
const gallery = lessons.map(({ title, file, src, paragraphs }, i) =>
  chapter(
    "lesson-" + (i + 1),
    title,
    paragraphs.join("\n\n") + "\n\n" + example(file, title, src),
  ),
);
const install = fence(
  "npx skills add YZDame/tsqx-gen-skill -a codex -g",
  "bash",
);
const home = chapter(
  "index",
  "首页",
  intro[0].split("\n")[2] +
    "\n\n[打开在线作图](playground.html)\n\n## 配套工具\n\n- [上游语言与 CLI](https://github.com/vEnhance/tsqx) · 查阅 V2 规范，安装命令行工具。\n- [VS Code 扩展](https://marketplace.visualstudio.com/items?itemName=LYDT.tsqx-compiler) · 在编辑器中实时预览和拖动几何点。\n- [AI 作图技能](https://github.com/YZDame/tsqx-gen-skill) · 让 Codex 从题干生成作图源码。\n- [TypeScript SDK](" +
    sdkUrl +
    ") · 将浏览器预览和诊断集成到自己的应用。\n- TSQX 作图手册 · [中文 PDF](/manual.pdf) / [English PDF](/manual-en.pdf)。\n\n安装好 Node.js 和 Git 后，在终端运行以下命令，为 Codex 全局安装 `tsqx-gen`。确认安装后，新开一个 Codex 会话。\n\n" +
    install +
    "\n\n## 从第一张图开始\n\n先读[安装与第一张图](start.html)，再查阅 [V2 语法](syntax.html)。已有基础的读者可以直接进入[经典例题](lesson-1.html)，或[下载中文 PDF](manual.pdf)。\n\n## 九点圆\n\n![九点圆](/fig4_ninepoint.svg)\n\n三边中点、三高垂足和三个欧拉中点位于同一个圆上。对照[九点圆例题](lesson-4.html)，查看各点的构造和共圆断言。",
);
write(
  "site/.vitepress/nav.json",
  JSON.stringify([
    home,

    { text: "教程", items: guides },
    { text: "经典几何构型", items: gallery },
  ]),
);
write(
  "site/.vitepress/examples.json",
  JSON.stringify([
    {
      file: "reflection",
      en: "Reflections and intersections",
      title: "对称点与第二交点",
    },
    ...lessons.map(({ file, title }, i) => ({ file, title, en: cases[i][0] })),
  ]),
);
mkdirSync(out + "en", { recursive: true });
// Preserve links shared before English became the root locale.
function redirect(id) {
  const target = id === "index" ? "../" : "../" + id + ".html";
  write(
    out + "en/" + id + ".html",
    `<!doctype html><html lang="en"><meta charset="utf-8"><title>TSQX Guide</title><script>location.replace("${target}"+location.search+location.hash)</script><meta http-equiv="refresh" content="0;url=${target}"><a href="${target}">Continue</a></html>`,
  );
}
redirect("playground");
function english(id, text, body) {
  redirect(id);
  write("site/content/" + id + ".md", "# " + text + "\n\n" + body + "\n");
  return { text, link: "/" + (id === "index" ? "" : id) };
}
for (const [dir, title] of [
  ["zh/", "在线作图"],
  ["", "Playground"],
]) {
  write(
    "site/content/" + dir + "playground.md",
    "---\nlayout: page\ntitle: " +
      title +
      "\nsidebar: false\n---\n\n<main>\n<Playground />\n</main>\n",
  );
}
const enHome = english(
  "index",
  "Home",
  `Describe geometric relationships in plain text. Preview your construction in the browser, then typeset a vector PDF with Asymptote.

[Open Playground](/playground.html)

## Companion tools

- [TSQX language and CLI](https://github.com/vEnhance/tsqx) · Read the V2 specification and install the compiler.
- [VS Code extension](https://marketplace.visualstudio.com/items?itemName=LYDT.tsqx-compiler) · Edit, preview and drag points in VS Code.
- [AI drawing skill](https://github.com/YZDame/tsqx-gen-skill) · Turn a problem statement into TSQX with Codex.
- [TypeScript SDK](${sdkUrl}) · Embed geometry previews and diagnostics in your app.
- TSQX Book · [English PDF](/manual-en.pdf) / [中文 PDF](/manual.pdf).

With Node.js and Git installed, run this command to install **tsqx-gen** globally for Codex. Confirm the installation and start a new session.

${install}

## Your first diagram

[Get started](/start.html), explore [V2 syntax](/syntax.html) or go straight to [worked examples](/lesson-1.html). For offline reading, [download the English book](/manual-en.pdf).

## Nine-point circle

![Nine-point circle](/fig4_ninepoint.svg)

[Explore the construction](/lesson-4.html) and test which points lie on the same circle.`,
);
const sample = (file, title, src) =>
  example(file, title, src).replace("示例源码", "Source");
const enGuides = tutorials.map(([title, body], i) =>
  english(
    basename(guides[i].link),
    title,
    body +
      (i === 3
        ? "\n\n" +
          sample(
            "reflection",
            title,
            source("examples/figures/reflection.tsqx"),
          )
        : ""),
  ),
);
const enCases = cases.map(([title, intro, steps], i) =>
  english(
    "lesson-" + (i + 1),
    title,
    intro +
      "\n\n## Construction\n\n" +
      steps +
      "\n\n" +
      sample(lessons[i].file, title, lessons[i].src),
  ),
);
write(
  "site/.vitepress/en-nav.json",
  JSON.stringify([
    enHome,

    { text: "Tutorials", items: enGuides },
    { text: "Worked examples", items: enCases },
  ]),
);

buildEnglishBook(
  tutorials.map(([title, body], i) => ({
    title,
    body,
    figure:
      i === 3
        ? {
            title: "Reflections and the second intersection",
            src: source("examples/figures/reflection.tsqx"),
          }
        : null,
  })),
  cases.map(([title, intro, steps], i) => ({
    ...lessons[i],
    title,
    intro,
    steps,
  })),
  out + "manual-en.pdf",
);
cp("node_modules/lucide-static/LICENSE", out + "lucide-license.txt");
