// Orthographic assembly in drawing coordinates. All details remain vector paths.
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const path = (d, fill = "none", w = 1) =>
  `<path d="${d}" fill="${fill}" stroke-width="${w}"/>`;
const oval = (x, y, a, b, c = "none", w = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke-width="${w}"/>`;
const box = (x, y, w, h, f = "none", s = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke-width="${s}"/>`;
const group = (t, inside, attr = "") =>
  `<g transform="${t}" ${attr}>${inside}</g>`;
const txt = (x, y, v, size = 13, a = "middle", color = "#def7ff") =>
  `<text stroke="none" fill="${color}" x="${x}" y="${y}" text-anchor="${a}" font-size="${size}" font-family="monospace,sans-serif" letter-spacing="1">${v}</text>`;
const navy = "#103e6c",
  blue = "#165383",
  ink = "#e3f8ff";
function drum(y, r, h, n = 24, f = "url(#metal)", ratio = 0.38) {
  let b = r * ratio;
  return group(
    "translate(0 " + y + ")",
    path(`M${-r} 0v${h}a${r} ${b} 0 0 0 ${2 * r} 0v${-h}Z`, f, 1.8) +
      repeat(n, (i) => {
        let a = (i * Math.PI) / n,
          x = r * Math.cos(a),
          z = b * Math.sin(a);
        return path(`M${x} ${z}v${h}`, "none", i % 3 ? 0.65 : 1.6);
      }) +
      oval(0, 0, r, b, navy, 1.7) +
      oval(0, 0, r - 4, b * 0.92, "none", 0.8),
  );
}
function wing(length) {
  return group(
    "matrix(1 -.34 .72 .57 0 0)",
    box(50, -7, 113, 14, navy, 2) +
      repeat(14, (i) => box(88 + i * 5, -10, 2, 20, blue)) +
      path(
        "M116 -7L155 -68M116 7L155 68M116 -3L155 -58M116 3L155 58",
        "none",
        2,
      ) +
      repeat(3, (i) => {
        let w = length / 3;
        return group(
          "translate(" + (154 + i * w) + " 0)",
          box(0, -83, w - 3, 172, navy, 2) +
            box(0, -86, w - 4, 170, blue, 2.4) +
            box(4, -82, w - 12, 162, "#0b3562") +
            repeat(8, (j) =>
              repeat(6, (k) =>
                group(
                  "translate(" +
                    (5 + (k * (w - 13)) / 6) +
                    " " +
                    (-81 + j * 20) +
                    ")",
                  box(0, 0, (w - 13) / 6 - 1, 19, "url(#cells)", 0.7) +
                    path("M2 0V19M5 0V19", "none", 0.35),
                ),
              ),
            ) +
            path("M0 -1H" + (w - 4), "none", 2) +
            repeat(3, (j) => box(-3, -72 + j * 65, 7, 11, navy, 1.5)),
        );
      }),
  );
}
function drawing(s, show = true, split = false) {
  const L = 168 + s.solar * 10,
    y = 65 + s.fuel * 1.1,
    e = y + 96,
    X = L + 154;
  const defs = `<defs><linearGradient id="metal"><stop stop-color="#376d98"/><stop offset=".21" stop-color="#124674"/><stop offset=".52" stop-color="#0c3461"/><stop offset=".81" stop-color="#245c8a"/><stop offset="1" stop-color="#0b3457"/></linearGradient>
 <pattern id="cells" width="3" height="4" patternUnits="userSpaceOnUse"><path d="M0 0V4" stroke="#93c6ed" stroke-width=".6"/></pattern>
 <pattern id="hatch" width="5" height="5" patternTransform="rotate(35)" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#164b79"/><path d="M0 0V5" stroke="#aad6f7"/></pattern></defs>`;
  let eng =
    drum(y + 49, 53, 15) +
    drum(y + 30, 66, 22) +
    group(
      "translate(0 " + (y + 64) + ") scale(" + (s.motor ? 1.16 : 1) + " 1)",
      repeat(s.motor ? 2 : 1, (i) =>
        group(
          s.motor ? "translate(" + (i ? 27 : -27) + " 0) scale(.64 1)" : "",
          path(
            "M-27 0Q-22 16 -43 51A43 15 0 0 0 43 51Q22 16 27 0Z",
            "url(#metal)",
            2,
          ) +
            repeat(23, (j) => {
              let c = Math.cos((j * Math.PI) / 22);
              return path(
                "M" +
                  27 * c +
                  " 0Q" +
                  20 * c +
                  " 18 " +
                  43 * c +
                  " " +
                  (51 + 15 * Math.sin((j * Math.PI) / 22)),
                "none",
                0.8,
              );
            }) +
            oval(0, 51, 43, 15, navy, 2) +
            oval(0, 51, 37, 12) +
            oval(0, 48, 29, 8) +
            drum(-5, 31, 9),
        ),
      ),
    );
  let tanks =
    drum(y + 22, 88, 10) +
    drum(y + 8, 99, 16, 48, "url(#hatch)") +
    drum(y, 104, 9, 36) +
    drum(20, 97, y - 20, 18) +
    repeat(9, (i) => {
      let a = ((i + 0.5) * Math.PI) / 9;
      return group(
        "translate(" +
          99 * Math.cos(a) +
          " " +
          (22 + 38 * Math.sin(a)) +
          ") scale(" +
          Math.sin(a) +
          " 1)",
        box(-14, 0, 28, y - 23, "url(#metal)", 1.6) +
          box(-11, 3, 22, y - 29) +
          repeat(4, (k) =>
            oval(k % 2 ? 8 : -8, k < 2 ? 7 : y - 30, 1.5, 1.5, ink),
          ) +
          (i === 4
            ? txt(0, 32, "01", 15)
            : path("M-7 12h14M-7 16h14M-7 20h14")),
      );
    }) +
    drum(17, 105, 8, 48) +
    drum(5, 110, 13, 64, "url(#hatch)");
  let bus =
    drum(-92, 106, 97, 32) +
    repeat(9, (i) => {
      let a = ((i + 0.5) * Math.PI) / 9,
        full = Math.abs(i - 4) <= Math.floor(s.payload / 10);
      return group(
        "matrix(" +
          Math.sin(a) +
          " " +
          -0.38 * Math.cos(a) +
          " 0 1 " +
          108 * Math.cos(a) +
          " " +
          (-87 + 41 * Math.sin(a)) +
          ")",
        box(-17, 0, 34, 84, navy, 2) +
          box(-14, 3, 28, 78, full ? blue : navy) +
          (full
            ? repeat(8, (j) => box(-10, 9 + j * 3, 20, 1, navy, 0.7)) +
              box(-11, 39, 22, 31, navy) +
              oval(0, 54, 9, 9) +
              oval(0, 54, 6, 6, "url(#hatch)") +
              oval(0, 54, 3, 3)
            : path("M-12 4L12 78M12 4L-12 78")) +
          repeat(4, (k) => oval(k % 2 ? 10 : -10, k < 2 ? 5 : 76, 1, 1, ink)),
      );
    }) +
    drum(-99, 111, 10, 56) +
    oval(0, -99, 98, 37, "url(#hatch)") +
    oval(0, -99, 87, 33, navy) +
    repeat(36, (i) =>
      oval(
        104 * Math.cos(i * 0.17453),
        -99 + 39 * Math.sin(i * 0.17453),
        1.7,
        1.1,
        ink,
      ),
    ) +
    repeat(8, (i) => {
      let a = (i * Math.PI) / 4;
      return path(
        "M0 -99L" + 86 * Math.cos(a) + " " + (-99 + 32 * Math.sin(a)),
      );
    }) +
    drum(-111, 58, 14) +
    drum(-120, 42, 10) +
    drum(-148, 18, 28, 12);
  let dish = group(
    "translate(-9 -177) rotate(-24)",
    path("M-95 0Q0 109 95 0Z", "url(#hatch)", 2) +
      repeat(21, (i) =>
        path("M0 53Q" + (i - 10) * 5 + " 49 " + (i - 10) * 9.5 + " 0"),
      ) +
      oval(0, 0, 96, 39, navy, 2.5) +
      oval(0, 0, 92, 36, blue, 1.4) +
      repeat(9, (j) =>
        oval(0, 10 - j, 10 + j * 9.9, 3 + j * 3.8, "none", 0.55),
      ) +
      repeat(32, (j) => {
        let a = (j * Math.PI) / 16;
        return path(
          "M0 12Q" +
            48 * Math.cos(a) +
            " " +
            (14 + 21 * Math.sin(a)) +
            " " +
            92 * Math.cos(a) +
            " " +
            36 * Math.sin(a),
          "none",
          0.7,
        );
      }) +
      oval(0, 10, 15, 6, navy) +
      path("M-79 15L0 -76L80 15M9 35L0 -76L-8 -35", "none", 2) +
      drum(-82, 9, 15, 8) +
      drum(-88, 5, 7, 4) +
      path("M0 -89V-103", "none", 2) +
      oval(0, -104, 2, 2, ink),
  );
  let rods = repeat(2, (i) =>
    group(
      "translate(" + (i ? 77 : -77) + " -95) rotate(" + (i ? 27 : -30) + ")",
      box(-5, -28, 10, 28, blue) +
        box(-2, -83, 4, 55, navy) +
        path("M0 -83V-145", "none", 2) +
        oval(0, -146, 3, 3, ink) +
        repeat(7, (j) => box(-6, -32 + j * 4, 12, 2, navy)),
    ),
  );
  let dim =
    group(
      "",
      "" +
        path("M0 -335V302M-469 159L469 -159 M-270 -170L270 170") +
        oval(0, 0, 158, 60) +
        oval(0, 0, 163, 62),
      'opacity=".56" stroke-dasharray="15 5 2 5"',
    ) +
    group(
      "matrix(1 -.34 0 1 0 -95)",
      path(`M${-X} -20v65M${X} -20v65M${-X} 0H${X}`) +
        path(`M${-X} 0l13 -4v8Z M${X} 0l-13 -4v8Z`, ink) +
        txt(-X + 75, -9, X * 10 + " mm", 15),
    ) +
    group(
      "translate(144 0)",
      path(`M-42 -99H15M-48 ${y + 26}H15M0 -99V${y + 26}`) +
        path("M0 -99l-4 12h8Z M0 " + (y + 26) + "l-4 -12h8Z", ink) +
        group(
          "translate(18 35) rotate(-90)",
          txt(0, 0, Math.round((y + 125) * 5) + " mm", 14),
        ),
      'opacity=".9"',
    );
  function note(i, x, z, u, v, name, id) {
    let d = u < x ? -1 : 1;
    return group(
      "",
      path(`M${x} ${z}L${u - d * 54} ${v}H${u}`) +
        oval(x, z, 3, 3, ink) +
        oval(u, v, 15, 15, navy, 1.3) +
        txt(u, v + 5, "0" + i, 14) +
        txt(u + d * 24, v + 5, name, 16, d < 0 ? "end" : "start") +
        box(d < 0 ? u - 125 : u - 16, v - 18, 145, 36, "transparent", 0),
      `data-part="${id}" style="cursor:pointer"`,
    );
  }
  let notes =
    note(1, -65, -163, -222, -211, "通信天线", "antenna") +
    note(2, 274, -80, 333, 4, "太阳能帆板", "solar") +
    note(3, 57, -21, 214, 75, "科研载荷", "payload") +
    note(4, -60, y + 6, -201, 215, "推进剂贮箱", "fuel") +
    note(5, 31, e + 11, 169, 260, "主发动机", "engine");
  if (split) {
    const move = (x, y, v) => group("translate(" + x + " " + y + ")", v);
    const guides = group(
      "",
      path("M0 -380V370M-92 -110V214M92 -110V214M-475 162L475 -162"),
      'stroke-dasharray="6 5" opacity=".6"',
    );
    const parts =
      move(80, -27, wing(L)) +
      move(-80, 27, group("rotate(180)", wing(L))) +
      move(0, 114, eng) +
      move(
        0,
        47,
        tanks +
          oval(0, 20, 88, 32, "url(#hatch)") +
          oval(0, 20, 79, 28, navy) +
          repeat(6, (i) =>
            oval(
              53 * Math.cos((i * Math.PI) / 3),
              20 + 18 * Math.sin((i * Math.PI) / 3),
              21,
              8,
              blue,
            ),
          ) +
          oval(0, 20, 22, 8, navy),
      ) +
      move(0, -32, bus + rods) +
      move(0, -78, dish);
    const tags =
      note(1, -69, -248, -192, -300, "通信天线", "antenna") +
      note(2, 350, -102, 380, -5, "太阳能帆板", "solar") +
      note(3, 40, -54, 203, 20, "科研载荷", "payload") +
      note(4, -65, y + 60, -200, 265, "推进剂贮箱", "fuel") +
      note(5, 30, e + 125, 183, 303, "主发动机", "engine");
    return (
      defs +
      '<g stroke="#dbf5ff" stroke-linejoin="round" fill="none">' +
      group(
        "translate(500 360) scale(.81)",
        guides + parts + (show ? tags : ""),
      ) +
      "</g>"
    );
  }
  return (
    defs +
    '<g stroke="#dbf5ff" stroke-linejoin="round" fill="none">' +
    group(
      "translate(500 390)",
      (show ? dim : "") +
        wing(L) +
        group("rotate(180)", wing(L)) +
        eng +
        tanks +
        bus +
        rods +
        dish +
        (show ? notes : ""),
    ) +
    "</g>"
  );
}
