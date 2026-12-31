import {
  inlineLdgeoContentIntoAsy,
  analyzeTsqx,
  createFreePointDragSession,
  createEditPatch,
  encodeLabelDirection,
} from "tsqx-core";
const options = { theme: "okabe-ito" };
function patch(source, { id, label, x, y, offset }) {
  if (label) {
    const direction = encodeLabelDirection(x, y, { offsetPt: offset }).token;
    const p = createEditPatch(
      source,
      { kind: "setLabelDirection", targetIdOrSymbol: id, direction },
      options,
    );
    if (!p.ok) throw Error(p.diagnostic?.message || "无法移动此标签");
    return { source: p.source };
  }
  const drag = createFreePointDragSession(source, id, options);
  if (!drag.ok) throw Error(drag.reason);
  const commit = drag.session.buildCommitIntent(x, y);
  if (!commit.ok) throw Error(commit.reason);
  return {
    source: commit.patchResult.source,
    switched: commit.branchSwitches.length > 0,
  };
}
self.onmessage = ({ data: { source, move, theme = "okabe-ito", en } }) => {
  try {
    options.theme = theme;
    const change = move ? patch(source, move) : null;
    const result = analyzeTsqx(change?.source ?? source, options);
    const { scene, diagnostics, constraintReport: report } = result;
    const error = diagnostics.find(
      (d) => d.severity === "error" || d.fallbackRequired,
    );
    const supported =
      result.supported &&
      !error &&
      report.status !== "degenerate" &&
      result.svg;
    const asy =
      result.transpiled?.asy &&
      inlineLdgeoContentIntoAsy(result.transpiled.asy, LDGEO, theme);
    self.postMessage({
      change,
      svg: supported || null,
      asy,
      points: scene?.points,
      checks: report.passedCount,
      error: !supported
        ? (report.status === "degenerate"
            ? en
              ? "Degenerate construction. Check coincident points and intersections. "
              : "构造退化，请检查重合点、共线或交点。"
            : "") +
          (error?.message ||
            result.fallbackReason ||
            (en ? "Unsupported construction." : "无法预览此构造。"))
        : null,
      line: error?.line,
      warnings: diagnostics.filter((d) => d.severity === "warning"),
    });
  } catch (e) {
    self.postMessage({ error: String(e) });
  }
};
