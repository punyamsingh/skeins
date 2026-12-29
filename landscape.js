// Generate a repeatable woodcut landscape at build-independent SVG resolution.
export function landscape() {
  let seed = 739;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let scene = '<circle cx="515" cy="94" r="58" fill="#ffca70"/>';
  for (let [x, y, s] of [
    [350, 72, 1],
    [388, 54, 0.7],
    [408, 86, 0.52],
    [642, 42, 0.65],
  ]) {
    scene +=
      '<path transform="translate(' +
      x +
      " " +
      y +
      ") scale(" +
      s +
      ')" d="M-12 -4 Q-3 -4 0 2 Q4 -5 12 -6 Q4 -3 0 5 Q-5 -2 -12 -4" fill="#244f42"/>';
  }
  const colors = [
    "#c2dace",
    "#99c4b1",
    "#6eaa91",
    "#39826b",
    "#185944",
    "#103f35",
  ];
  colors.forEach((color, i) => {
    const height = (x) =>
      [
        252 - 0.22 * x + 20 * Math.sin(x / 42),
        245 - 0.16 * x + 22 * Math.cos(x / 65),
        305 - 0.22 * x + 26 * Math.sin(x / 60),
        295 - 0.12 * x + 29 * Math.cos(x / 79),
        365 - 0.22 * x + 25 * Math.cos(x / 66),
        352 - 0.13 * x + 30 * Math.sin(x / 62),
      ][i];
    let line = "",
      trees = "";
    for (let x = 0; x <= 705; x += 3) {
      let y = height(x) + rand() * 5;
      line += " L" + x + " " + y;
      if (i >= 2) {
        let h = (0.2 + rand()) * (i === 5 ? 79 : i * 6);
        trees +=
          '<path transform="translate(' +
          x +
          " " +
          (y + 5) +
          ") scale(" +
          h / 100 +
          ')" d="M0 -100 L-10 -65 -6 -68 -16 -43 -10 -47 -22 -19 -15 -24 -26 0 H26 L15 -24 22 -19 10 -47 16 -43 6 -68 10 -65Z"/>';
      }
    }
    scene +=
      '<g fill="' +
      color +
      '"><path d="M0 400' +
      line +
      ' V400Z"/>' +
      trees +
      "</g>";
  });
  return (
    '<svg viewBox="0 0 700 320" width="100%" height="100%" preserveAspectRatio="none">' +
    scene +
    "</svg>"
  );
}
