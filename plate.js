// Schematic plate. Each array has a 2 m chord. Dimensions override drawing scale.
const at = (x, y, svg) => group("translate(" + x + " " + y + ")", svg);
const spin = (n, f) =>
  repeat(n, (i) => group("rotate(" + (360 * i) / n + ")", f(i)));
const lettering = (x, y, v, size = 14, a = "middle") =>
  group(
    "translate(" + x + " " + y + ") skewX(-10)",
    txt(0, 0, v, size, a, ink),
  );
const ring = (r, w = 1) => oval(0, 0, r, r, "none", w);
function measure(x, y, len, label, ext, rotate = false) {
  return group(
    "translate(" + x + " " + y + ") rotate(" + (rotate ? -90 : 0) + ")",
    path(
      "M0 " + ext + "V0H" + len + "V" + ext + "M0 -5V5M" + len + " -5v10",
      "none",
      0.9,
    ) +
      path("M0 0l10 -2v4Z M" + len + " 0l-10 -2v4Z", ink, 0.6) +
      lettering(len / 2, -6, label, 15),
  );
}
function sectionView(engine, s) {
  const outer =
    ring(94, 2) +
    ring(91) +
    ring(85) +
    ring(79, 2) +
    spin(36, (i) => oval(0, -88, 1.7, 1.7, i % 3 ? "none" : ink)) +
    spin(12, () => box(-4, -94, 8, 14, navy) + path("M0 -92v9"));
  const main = engine
    ? spin(
        4,
        () =>
          at(
            0,
            -60,
            ring(17, 1.4) +
              ring(13) +
              ring(8) +
              spin(8, () => box(-1, -16, 2, 4)),
          ) +
          path(
            "M-16 -78L-44 -46L-30 -16M16 -78L44 -46L30 -16M-19 -76L-47 -46L-33 -15",
          ) +
          at(41, -42, ring(11) + ring(7) + ring(4)),
      ) +
      repeat(s.motor ? 2 : 1, (i) =>
        group(
          s.motor ? "translate(" + (i ? 21 : -21) + " 0) scale(.5)" : "",
          ring(40, 2) +
            ring(35) +
            ring(29) +
            ring(15, 2) +
            ring(11) +
            spin(36, () => path("M0 -30V-17M-1 -39V-35")),
        ),
      )
    : spin(
        6,
        () =>
          at(
            0,
            -51,
            ring(25, 1.8) +
              ring(22) +
              ring(6) +
              ring(3) +
              path("M-15 0H15M0 -15V15"),
          ) + path("M-23 -64L-10 -24H10L23 -64M0 -26V-15"),
      ) +
      ring(24) +
      ring(19) +
      spin(6, () => oval(0, 12, 4, 4));
  return (
    outer +
    main +
    group("", path("M-112 0H112M0 -111V111"), 'stroke-dasharray="17 4 2 4"') +
    path("M-75 -56L-103 -86H-143 M65 66L97 88H145") +
    lettering(-126, -91, engine ? "4 PL" : "6 PL", 13) +
    lettering(123, 82, engine ? "Ø 430" : "Ø 280", 13)
  );
}
function elevation(s, marks = true) {
  let w = 220 + (s.solar - 8) * 11,
    h = 112 + (s.fuel - 40) * 1.2,
    base = 409 + h,
    end = base + 134;
  const rib = (y, r, height, n = 30) =>
    box(-r, y, r * 2, height, navy, 1.9) +
    repeat(n, (j) =>
      path(
        "M" + r * Math.cos((j * Math.PI) / n) + " " + y + "v" + height,
        "none",
        j % 3 ? 0.85 : 1.6,
      ),
    );
  const band = (y, r) =>
    box(-r, y, 2 * r, 8, navy, 1.7) +
    repeat(23, (i) => oval(((i - 11) * (r - 5)) / 11, y + 4, 1.35, 1.35, ink));
  const aerial = group(
    "translate(0 151)",
    path("M-115 -43Q0 59 115 -43H106Q0 40 -106 -43Z", "url(#cut)", 2) +
      path(
        "M-113 -44H113M-93 -43L0 -96L93 -43M-95 -43L0 -99L95 -43M0 -97V10M-65 -12L-22 36H22L65 -12M-51 -6L-22 27H22L51 -6",
        "none",
        1.6,
      ) +
      box(-5, -116, 10, 21, navy, 1.6) +
      rib(-106, 10, 9, 6) +
      rib(6, 22, 36, 10) +
      band(21, 30) +
      rib(36, 57, 21) +
      band(45, 62),
  );
  const solar =
    box(100, 298, 67, 23, navy, 2) +
    repeat(9, (i) => box(131 + i * 3, 294, 2, 32, navy)) +
    path(
      "M154 298L176 249M154 321L176 369M157 298L176 261M157 321L176 357",
      "none",
      2,
    ) +
    repeat(3, (i) =>
      at(
        176 + (i * w) / 3,
        240,
        box(0, 0, w / 3 - 4, 139, navy, 2.3) +
          box(4, 4, w / 3 - 12, 131) +
          repeat(6, (j) =>
            repeat(8, (k) =>
              at(
                5 + (j * (w / 3 - 14)) / 6,
                6 + k * 16,
                box(0, 0, (w / 3 - 14) / 6 - 1, 15, "url(#pv)", 0.7),
              ),
            ),
          ) +
          path("M0 69H" + (w / 3 - 4), "none", 2) +
          repeat(3, (k) => box(-4, 9 + 55 * k, 7, 11, navy, 1.6)),
      ),
    );
  const booms = group(
    "translate(90 210) rotate(34)",
    path("M0 0V-166", "none", 2) +
      box(-2, -112, 4, 86, navy) +
      box(-4, -48, 8, 46, navy) +
      repeat(8, (i) => box(-6, -35 + i * 4, 12, 2, navy)) +
      oval(0, -166, 2, 3, ink),
  );
  const bus =
    rib(204, 112, 192, 48) +
    band(201, 116) +
    rib(213, 118, 32, 42) +
    band(244, 121) +
    band(379, 121) +
    repeat(7, (i) =>
      group(
        "translate(" +
          (i - 3) * 32 +
          " 257) scale(" +
          (Math.abs(i - 3) === 3 ? 0.82 : 1) +
          " 1)",
        box(-15, 0, 30, 116, navy, 1.8) +
          box(-12, 4, 24, 108) +
          (Math.abs(i - 3) <= Math.floor(s.payload / 10)
            ? repeat(10, (j) => box(-9, 12 + 3 * j, 18, 1, navy, 0.7)) +
              box(-10, 49, 20, 38) +
              at(0, 67, ring(9, 1.4) + ring(6) + ring(3)) +
              repeat(3, (j) => path("M-9 " + (93 + j * 4) + "h18"))
            : path("M-12 5L12 111M12 5L-12 111")) +
          repeat(4, (j) => oval(j % 2 ? 9 : -9, j < 2 ? 7 : 109, 1, 1, ink)),
      ),
    ) +
    band(393, 116);
  const tanks =
    rib(401, 106, h + 9, 12) +
    repeat(5, (i) =>
      at(
        (i - 2) * 40,
        409,
        box(-18, 0, 36, h, navy, 2) +
          box(-15, 3, 30, h - 6) +
          path("M-13 3L13 " + (h - 3) + "M13 3L-13 " + (h - 3), "none", 0.7) +
          '<rect x="-12" y="7" rx="12" width="24" height="' +
          (h - 14) +
          '" fill="' +
          navy +
          '" stroke-width="1.6"/>' +
          path(
            "M-9 21v" +
              (h - 42) +
              "M7 18v" +
              (h - 36) +
              "M-12 24H12M-12 " +
              (h - 24) +
              "H12",
          ) +
          box(-5, h / 2 - 4, 10, 8, "url(#cut)"),
      ),
    ) +
    band(401, 111) +
    band(base, 111);
  const nozzle =
    path("M-21 0C-16 20 -29 46 -47 78H47C29 46 16 20 21 0Z", navy, 2) +
    repeat(18, (i) => {
      let a = Math.cos((i * Math.PI) / 18);
      return path(
        "M" +
          21 * a +
          " 0C" +
          16 * a +
          " 20 " +
          29 * a +
          " 46 " +
          47 * a +
          " 78",
        "none",
        1.1,
      );
    }) +
    box(-48, 77, 96, 4, navy, 2) +
    box(-32, 45, 64, 3, navy) +
    rib(-4, 26, 19, 16);
  const engine = at(
    0,
    base + 8,
    path("M-101 0L-70 32H70L101 0M-95 0L-65 29M95 0L65 29") +
      rib(0, 77, 30, 36) +
      band(23, 81) +
      rib(32, 47, 19, 16) +
      repeat(s.motor ? 2 : 1, (i) =>
        group(
          "translate(" +
            (s.motor ? (i ? 34 : -34) : 0) +
            " 46) scale(" +
            (s.motor ? 0.66 : 1) +
            " 1)",
          nozzle,
        ),
      ),
  );
  const note = (id, n, x, y, a, b, name) => {
    let d = a > x ? 1 : -1;
    return group(
      "",
      path(`M${x} ${y}L${a - d * 33} ${b}H${a}`) +
        oval(x, y, 2.7, 2.7, ink) +
        oval(a, b, 14, 14, navy, 1.5) +
        lettering(a, b + 5, "0" + n, 14) +
        txt(a + 21 * d, b + 6, name, 17, d > 0 ? "start" : "end", ink) +
        box(a - (d > 0 ? 15 : 125), b - 19, 140, 38, "transparent", 0),
      `data-part="${id}" style="cursor:pointer"`,
    );
  };
  const extensions =
    measure(176, 409, w - 4, s.solar * 250, -28) +
    measure(-176 - w + 4, 409, w - 4, s.solar * 250, -28) +
    measure(-457, 379, 139, "2 000", 457 - 176 - w + 4, true) +
    measure(-141, 270, 69, "345", 22, true) +
    measure(-141, 401, 63, "315", 22, true) +
    measure(145, base, h, Math.round(h * 5), -34, true) +
    measure(-112, 181, 224, "Ø 1 120", 17) +
    measure(
      s.motor ? -66 : -48,
      end + 17,
      s.motor ? 132 : 96,
      s.motor ? "660" : "480",
      -14,
    );
  const leads =
    note("antenna", 1, -76, 124, -215, 138, "通信天线") +
    note("solar", 2, -300, 255, -284, 203, "太阳能帆板") +
    note("payload", 3, 77, 281, 239, 175, "科研载荷") +
    note("fuel", 4, -57, 451, -174, 450, "推进剂贮箱") +
    note("engine", 5, 29, base + 94, 130, 664, "发动机");
  return at(
    500,
    0,
    solar +
      booms +
      group("scale(-1 1)", solar + booms) +
      tanks +
      engine +
      bus +
      aerial +
      (marks
        ? group(
            "",
            path("M0 20V701M-462 310H462"),
            'stroke-dasharray="18 5 3 5" opacity=".78"',
          ) +
          extensions +
          leads
        : ""),
  );
}
function plate(s, marks = true) {
  const name = escapeXml(s.name);
  return (
    `<defs><pattern id="cut" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(36)"><path d="M0 0V4" stroke="${ink}" stroke-width="2"/></pattern><pattern id="pv" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H4" stroke="${ink}" stroke-width=".85"/></pattern></defs><g fill="none" stroke="${ink}" stroke-linejoin="round">` +
    elevation(s, marks) +
    (marks
      ? group(
          "",
          lettering(34, 43, "MISSION  01    /    SAT–01", 15, "start") +
            txt(34, 87, name, Math.min(34, 162 / s.name.length), "start", ink) +
            path("M34 100H200") +
            path("M210 98l3 -9 14 -14 6 6 -14 14Z M224 78l6 6") +
            box(30, 50, 305, 54, "transparent", 0),
          'data-part="rename" style="cursor:pointer"',
        ) +
        lettering(956, 40, "PROJECT   /   EARTH SATELLITE", 14, "end") +
        path("M694 50H957M694 78H957M816 50V106M694 106H957") +
        lettering(702, 70, "ORBIT", 14, "start") +
        lettering(947, 70, "300 KM", 15, "end") +
        lettering(702, 98, "REQ. ΔV", 14, "start") +
        lettering(947, 98, "2.00 KM/S", 15, "end") +
        at(191, 581, sectionView(false, s)) +
        at(820, 581, sectionView(true, s)) +
        lettering(191, 728, "A – A    /    贮箱横剖面", 16) +
        lettering(820, 728, "B – B    /    推进端视图", 16) +
        lettering(500, 735, "FIG. 1    主视图", 16) +
        path("M92 736H290M722 736H919M420 742H580") +
        repeat(2, (i) =>
          at(
            500,
            i
              ? 409 + 112 + (s.fuel - 40) * 1.2 + 26
              : 409 + (112 + (s.fuel - 40) * 1.2) * 0.65,
            group("", path("M-115 0H115"), 'stroke-dasharray="15 4 2 4"') +
              repeat(2, (j) =>
                at(
                  j ? 115 : -115,
                  0,
                  path("M0 10V-8M-3 0H3L0 -8Z", ink) +
                    lettering(0, 25, i ? "B" : "A", 13),
                ),
              ),
          ),
        )
      : "") +
    "</g>"
  );
}
function recordDrawing(s) {
  const view = plate(s, false)
    .replaceAll(ink, "#191918")
    .replaceAll(navy, "#f6f3e9")
    .replaceAll('id="pv"', 'id="pv' + s.id + '"')
    .replaceAll('id="cut"', 'id="cut' + s.id + '"')
    .replaceAll("#pv)", "#pv" + s.id + ")")
    .replaceAll("#cut)", "#cut" + s.id + ")");
  return '<svg viewBox="0 0 1000 720" aria-label="总装图">' + view + "</svg>";
}
function instrument(id, label, low, high) {
  return `<svg viewBox="0 0 170 112"><rect x="1" y="1" width="168" height="110" fill="#eee8d6" stroke="#242523" stroke-width="3"/><g transform="translate(85 91)" stroke="#181915" fill="none">${path("M-66 -38A76 76 0 0 1 66 -38") + repeat(21, (i) => group("rotate(" + (i * 6 - 60) + ")", path("M0 -76v" + (i % 5 ? 5 : 10), "none", i % 5 ? 1 : 2))) + txt(-61, -21, low, 12, "middle", "#121310") + txt(61, -21, high, 12, "middle", "#121310") + txt(0, -30, label, 12, "middle", "#121310")}<path id="${id}" d="M0 1V-79" stroke="#ae3426" stroke-width="2"/>${oval(0, 0, 6, 6, "#292820")}</g></svg>`;
}
function consolePanel() {
  return `<div class="panel"><div class="crt"><svg viewBox="0 0 328 270" width="100%"><defs><pattern id="net" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#27473c"/></pattern></defs><rect width="328" height="270" fill="url(#net)"/><g transform="translate(164 135)" stroke="#92c5a4" fill="none">${oval(0, 0, 111, 111, "#102c24") + repeat(5, (i) => oval(0, 0, 18 + i * 19, 111, "none", 0.6)) + repeat(5, (i) => oval(0, 0, 111, 18 + i * 19, "none", 0.6)) + path("M-149 0H149M0 -130V130")}<circle r="116.23" stroke-dasharray="4 4"/><polyline id="trace" stroke="#ecffac" stroke-width="3"/><circle id="probe" r="4" fill="white"/></g></svg></div><div class="meters">${instrument("altitude", "ALT · km", 0, 400) + instrument("velocity", "VEL · km/s", 5, 9)}</div></div><div class="row"><code id="tele"></code><button id="skip">跳至报告</button></div>`;
}
