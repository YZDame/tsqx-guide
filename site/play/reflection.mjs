// Map only the four unmodified archive checks. Never parse user Asymptote.
export function invariantSource(source, archive) {
  const fixed = archive
    .split("\n")
    .filter((line) => line.startsWith("!assert("));
  const tests = ["X,D,X,X", "P,2*D-A,X,X", "Q,2*M-A,X,X", "T,M,B,M"];
  return source
    .split("\n")
    .map((line) => {
      const index = fixed.indexOf(line);
      return index < 0
        ? line
        : "!check_equal_dist(" +
            tests[index] +
            ', "reflection ' +
            (index + 1) +
            '", 1e-7);';
    })
    .join("\n");
}
