# 浏览器渲染试验

在项目根目录执行 bash lab/probe.sh /path/to/tsqx-compiler，打开 http://127.0.0.1:8573/ 。只运行固定的随书样例，临时目录独立于站点。Compiler 使用 ae34cd117cc05a509aab55664f70410e3613e58c。

- esbuild 仅打包 evaluateTsqxNative 与 renderNativeSvg 及所需模块，约 41.7 KiB。一次本机 Chromium 冷加载约 113 ms。Okabe–Ito 下例 1–4、6、7 输出 SVG，无失败断言，但未提供 TexGlyphCache，均报告 missingLabels。例 5 缺 point，例 8 缺自定义函数。不能当作完整排印结果。
- [Asymptote-web](https://github.com/Julieisbaka/Asymptote-web) 0.3.3 的 dist 约 34 MiB，WASM 约 32 MiB，单次本机初始化约 902 ms。单位圆、下标标签和 geometry 最小样例生成 SVG，未证明字形与 TeX 相同。含 ldgeo 的归档例 1、4 在 tex=none 时因 usepackage 失败。计时为回环网络单次观察，非生产基准。
- 等共享核心稳定后，在独立 Worker 内仅启用受支持的 TS 子集，限制输入、时间和内存，超时销毁，使用受限图片容器展示 SVG。缺字或不支持时明确提示并保留原图。正式输出使用上游 CLI、主题脚本、本地 Asymptote 与 TeX。不要自动运行任意原生代码。
- [HTTP Server](https://github.com/vectorgraphics/asymptote-http-server) 接收源码调用命令行。本试验不向公共端点发送数据。服务端方案须先具备每任务隔离、禁网、只读基础镜像、临时文件清理、资源上限与输出验证。

## 已集成的浏览器核心

上方记录的是早期实验。当前使用 [Compiler d8a1e9c](https://github.com/YZDame/tsqx-compiler/tree/d8a1e9c44518157ea97db39ea3d781e4477560f1/src/core)，构建时校验提交并打包 browser.ts，保留 MIT 许可。按需加载的 Worker 约 100 KiB，输入最多 24,000 字符、500 行，等待输入暂停 160 ms，超时 4 秒或有新输入时终止。SVG 只用作图片。点名使用核心的简化字形，不保证 TeX 字体一致。

| 示例 | 浏览器 SVG | 下载 .asy 后本地排印 |
|---|---|---|
| 例 1–7 | 支持，含直角标、内切圆、根轴与极线 | 通过 |
| 例 8 | 自定义函数和循环不支持，保留原图 | 通过 |
| 反射原档 | 原始小于号断言不受支持 | 通过 |
| 反射互动版 | 四条等距断言，校验 X=D、P=2D−A、Q=2M−A、TM=BM | 原位和移动 A 后均通过 |

执行 npm run build 后，运行 node site/play/verify.mjs 检查支持矩阵。仅对已审阅的仓库例题添加 --pdf，可用本机 Asymptote 和 TeX 验证排印。编辑器不会将输入提交到网络或执行原生 Asymptote。数值检查仅覆盖当前构型。
