import { analyzeTsqx } from "tsqx-core";
self.onmessage = ({ data: { source } }) => {
  try {
    const result = analyzeTsqx(source, { theme: "okabe-ito" });
    const { scene, diagnostics, constraintReport: report } = result;
    const error = diagnostics.find(
      (d) => d.severity === "error" || d.fallbackRequired,
    );
    const supported =
      result.supported &&
      !error &&
      report.status !== "degenerate" &&
      result.svg;
    const asy = result.transpiled?.asy?.replace(
      'settings.outformat="pdf";',
      (m) => m + "\n" + LDGEO,
    );
    self.postMessage({
      svg: supported || null,
      asy,
      points: scene?.points,
      checks: report.passedCount,
      error: !supported
        ? (report.status === "degenerate"
            ? "构造退化，请检查重合点、共线或交点。"
            : "") +
          (error?.message || result.fallbackReason || "无法预览此构造。")
        : null,
      line: error?.line,
      warnings: diagnostics.filter((d) => d.severity === "warning"),
    });
  } catch (e) {
    self.postMessage({ error: String(e) });
  }
};
