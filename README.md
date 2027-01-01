# TSQX Guide

[Online guide](https://yzdame.github.io/tsqx-guide/) · [English PDF](https://yzdame.github.io/tsqx-guide/manual-en.pdf) · [中文 PDF](https://yzdame.github.io/tsqx-guide/manual.pdf) · [简体中文](README.zh-CN.md)

Learn to draw Euclidean geometry diagrams in TSQX and typeset them with Asymptote. The [Playground](https://yzdame.github.io/tsqx-guide/playground.html) previews supported constructions in the browser, with source downloads and archived figures for reference.

The language and command-line interface follow [upstream TSQX v2.0.0](https://github.com/vEnhance/tsqx/tree/v2.0.0). This repository contains the handbook, runnable examples, theme library and build scripts. See [LICENSE](LICENSE) and the [English quickstart](book/README_EN.md).

## Build the site and English book

Install Node.js 22 or later, Git, Poppler, Pandoc, pdfLaTeX with LaTeX extra packages and Latin Modern fonts, and `rsvg-convert` (the `librsvg2-bin` package on Debian and Ubuntu).

```sh
npm ci
npm run build
npm start
```

The build fetches a pinned TypeScript core from [TSQX Compiler](https://github.com/YZDame/tsqx-compiler), generates both locales and writes the site to `dist/`. The English PDF is typeset from the English tutorial text, the archived TSQX sources and the vector figures. The Chinese PDF is served from its original archive. On GitHub, pushes to `main` run browser checks and deploy through GitHub Actions to Pages.

To embed TSQX in an application, follow the [TSQX Core SDK instructions](https://github.com/YZDame/tsqx-compiler/tree/main/packages/core) or the [Guide’s JavaScript example](https://yzdame.github.io/tsqx-guide/start.html#embed-a-preview-in-javascript).

## Rebuild the Chinese handbook

Use a Python 3.11 or newer virtual environment and install Asymptote, latexmk, XeLaTeX, ctex, Noto CJK fonts and the usual LaTeX packages.

```sh
python3 -m pip install git+https://github.com/vEnhance/tsqx.git@v2.0.0 pytest
python3 -m pytest book/tests
sh book/examples/build.sh
```

For new figures, `book/scripts/tsqx_theme.py` loads ldgeo and defaults to the Okabe–Ito palette. The historical [fork at 702e3be](https://github.com/YZDame/tsqx/tree/702e3be451848b75dc6296a033b3b30f1409864b) defaults to V1 and accepts `--v2`. Install the fork in a separate environment for projects that depend on that flag. Use `tsqx` without `--v2` on upstream 2.0.0.

## Regenerate the reflection illustration

With upstream TSQX, Asymptote, TeX and Poppler installed, run from the repository root. The Asymptote build validates the example's assertions.

```sh
stage=$(mktemp -d)
tsqx -p book/examples/figures/reflection.tsqx > "$stage/reflection.asy"
(cd "$stage" && asy -f pdf reflection.asy)
pdftocairo -svg "$stage/reflection.pdf" site/reflection.svg
```
