// Lift dark ink against the VitePress dark background without inverting the semantic hues.
export function canvasSvg(svg, dark) {
  if (!svg) return "";
  const bg = dark ? "#1b1b1f" : "#ffffff";
  const ink = dark
    ? svg.replace(/(fill|stroke)="#([\da-f]{6})"/gi, (_, attr, hex) => {
        const rgb = hex.match(/../g).map((h) => parseInt(h, 16));
        const [r, g, b] = rgb;
        const light = (0.213 * r + 0.715 * g + 0.072 * b) / 255;
        const lift = Math.max(
          0,
          (0.82 - 0.7 * light - light) / (1 - light || 1),
        );
        return (
          attr +
          '="' +
          (light > 0.96
            ? bg
            : "rgb(" +
              rgb.map((c) => Math.round(c + (255 - c) * lift)).join(",") +
              ")") +
          '"'
        );
      })
    : svg;
  return ink.replace(
    /<svg[^>]*>/,
    (m) => m + '<rect width="100%" height="100%" fill="' + bg + '"/>',
  );
}
export async function png(svg) {
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await img.decode();
  const canvas = document.createElement("canvas");
  const ratio = 2400 / Math.max(img.naturalWidth, img.naturalHeight);
  canvas.width = Math.max(1, Math.round(img.naturalWidth * ratio));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * ratio));
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(Error()))),
  );
}
