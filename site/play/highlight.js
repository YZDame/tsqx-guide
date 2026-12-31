// Tokenize for display only. Vue renders the text without interpreting markup.
const tokens =
  /(#[^\n]*)|("[^"\n]*")|([!~]\w+|\b(?:dir|midpoint|foot|orthocenter|circumcenter|centroid|incenter|refl|reflpoint|second|IP|CP|extension|incircle|cycle|circumcircle|rightanglemark|otherPt|perpPt|tangentPtR)\b)|(\b(?:aux2?|key|given|circ2?|mark|fill[12]|nullpen|dashed)\b)|(\b\d+(?:\.\d+)?\b)/g;
export function highlight(source) {
  const out = [];
  let pos = 0;
  for (const m of source.matchAll(tokens)) {
    if (m.index > pos) out.push([source.slice(pos, m.index), 0]);
    out.push([m[0], m.findIndex((x, i) => i > 0 && x !== undefined)]);
    pos = m.index + m[0].length;
  }
  out.push([source.slice(pos) + "\n", 0]);
  return out;
}
