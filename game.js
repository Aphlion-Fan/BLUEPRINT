let data = {
  state: { name: "晨星一号", fuel: 40, payload: 20, solar: 8, motor: 0 },
  logs: [],
};
try {
  data = JSON.parse(localStorage.blueprint01) || data;
} catch {}
let state = data.state,
  split = false,
  marks = true,
  k = 1,
  px = 0,
  py = 0;
const specs = [
  ["fuel", "燃料质量", 10, 70, "t"],
  ["payload", "科研载荷", 5, 35, "t"],
  ["solar", "帆板面积", 4, 12, "m²"],
];
for (const [id, name, min, max, unit] of specs) {
  controls.insertAdjacentHTML(
    "beforeend",
    `<label id="${id}"><div class="row">${name}<output id="${id}Num"></output></div><input aria-label="${name}" type="range" min="${min}" max="${max}" id="${id}Range"></label>`,
  );
  $(id + "Range").oninput = (ev) => {
    state[id] = +ev.target.value;
    render();
  };
}
motor.onchange = () => {
  state.motor = motor.selectedIndex;
  render();
};
function calc(s) {
  const dry = 26 + s.solar * 0.5 + s.payload + 4 * s.motor,
    m = dry + s.fuel,
    ve = s.motor ? 3.7 : 3.2,
    dv = ve * Math.log(m / dry),
    power = s.solar * 125 - 400 - 25 * s.payload,
    thrust = s.motor ? 360 : 480;
  const issues = [];
  if (s.fuel + s.payload > 75) issues.push("舱容超限，燃料与载荷合计须 ≤ 75 t");
  if (power < 0) issues.push("供电不足，增大帆板或减轻载荷");
  if (thrust / m < 4) issues.push("初始加速度不足，减重或换用 A-1");
  if (dv < 2)
    issues.push(
      "速度增量不足，还需 " +
        (Math.ceil((2 - dv) * 100) / 100).toFixed(2) +
        " km/s",
    );
  return { dry, m, ve, dv, power, thrust, issues };
}
const number = (n) => String(n).padStart(3, "0");
function save() {
  try {
    localStorage.blueprint01 = JSON.stringify(data);
    saved.innerHTML = '<span class="dot">●</span> 设计已保存　 /　 LOCAL';
  } catch {
    saved.textContent = "存储不可用 · 仅本次会话";
  }
}
function render() {
  motor.options[1].disabled = !data.logs.some((l) => l.ok);
  motor.options[1].textContent = motor.options[1].disabled
    ? "B-2 · 入轨后解锁"
    : "高效发动机 B-2";
  ship.textContent = state.name;
  motor.selectedIndex = state.motor;
  rev.textContent = "REV. " + number(data.logs.length + 1);
  for (let [id, name, min, max, unit] of specs) {
    const el = $(id + "Range");
    el.value = state[id];
    el.style.setProperty("--p", ((el.value - min) * 100) / (max - min) + "%");
    $(id + "Num").innerHTML = el.value + " <small>" + unit + "</small>";
  }
  let { m, dv, power, thrust, issues } = calc(state);
  stats.innerHTML =
    "<h2>" +
    icon("chart") +
    "性能评估</h2>" +
    [
      ["起始质量", m, "t"],
      ["真空推力", thrust, "kN"],
      [
        "电力余量",
        (power > 0 ? "+" : "") + power,
        "W",
        power < 0 ? "warn" : "good",
      ],
      ["速度增量 Δv", dv.toFixed(2), "km/s", dv < 2 ? "warn" : "good"],
    ]
      .map(
        ([n, v, u, c]) =>
          `<div class="row">${n}<b class="${c || ""}">${v} <small>${u}</small></b></div>`,
      )
      .join("");
  notice.className = issues.length ? "warn" : "good";
  notice.innerHTML = issues.length
    ? icon("warn") + issues[0]
    : "✓　参数合格，可执行入轨任务";
  sheet.innerHTML = drawing(state, marks, split) + (marks ? axis() : "");
  save();
}
function axis() {
  return (
    '<g stroke="#b9e3ff" opacity=".85">' +
    group(
      "translate(79 661)",
      path("M0 -40V0L39 20M0 0L-35 21") +
        oval(0, 0, 3, 3, ink) +
        txt(0, -47, "Z") +
        txt(47, 28, "X") +
        txt(-44, 30, "Y"),
    ) +
    group(
      "translate(887 74)",
      oval(0, 0, 42, 42) +
        oval(0, 0, 37, 37) +
        oval(0, 0, 22, 22) +
        oval(0, 0, 9, 9) +
        repeat(16, (i) =>
          group("rotate(" + 22.5 * i + ")", box(-3, 25, 6, 9)),
        ) +
        path("M0 -53V53M-58 0H58") +
        txt(0, 68, "SEC. A–A", 13),
    ) +
    "</g>"
  );
}
function view() {
  sheet.setAttribute(
    "viewBox",
    [500 - (500 + px) / k, 380 - (380 + py) / k, 1000 / k, 760 / k].join(" "),
  );
  percent.textContent = Math.round(k * 100) + "%";
}
function zoom(f) {
  let old = k;
  k = Math.min(4, Math.max(0.65, k * f));
  px *= k / old;
  py *= k / old;
  view();
}
function fit() {
  k = 1;
  px = py = 0;
  view();
}
function explode() {
  split = !split;
  fit();
  $("split").classList.toggle("active", split);
  render();
}
function toggleLabels() {
  marks = !marks;
  $("labels").classList.toggle("active", marks);
  render();
}
let drag;
sheet.onpointerdown = (e) => {
  drag = [
    e.clientX,
    e.clientY,
    px,
    py,
    e.target.closest("[data-part]")?.dataset.part,
  ];
  sheet.setPointerCapture(e.pointerId);
};
sheet.onpointermove = (e) => {
  if (!drag) return;
  let r = Math.max(1000 / sheet.clientWidth, 760 / sheet.clientHeight);
  px = drag[2] + (e.clientX - drag[0]) * r;
  py = drag[3] + (e.clientY - drag[1]) * r;
  view();
};
sheet.onpointercancel = () => (drag = null);
sheet.onpointerup = (e) => {
  if (!drag) return;
  let [x, y, , , id] = drag;
  drag = null;
  if (id && Math.hypot(x - e.clientX, y - e.clientY) < 6) {
    if (id === "antenna")
      return show(
        "01　通信天线",
        "<p>固定设备负责传回观测数据。通信与平台基础用电共 400 W，已计入电力余量。</p>",
      );
    $(id).scrollIntoView({ block: "nearest" });
    $(id).classList.add("flash");
    $(id === "engine" ? "motor" : id + "Range").focus();
    setTimeout(() => $(id).classList.remove("flash"), 1300);
  }
};
sheet.onwheel = (e) => {
  e.preventDefault();
  zoom(e.deltaY > 0 ? 0.9 : 1.11);
};
function show(title, html) {
  content.innerHTML = "<h2>" + title + "</h2><hr>" + html;
  if (!modal.open) modal.showModal();
}
function renameShip() {
  show(
    "航天器命名",
    '<form id="namer"><input type="text" id="newName" maxlength="8" required> <button>确定</button></form>',
  );
  newName.value = state.name;
  namer.onsubmit = (e) => {
    e.preventDefault();
    state.name = newName.value.trim() || state.name;
    render();
    modal.close();
  };
}
function mission() {
  show(
    "任务 01　首颗人造卫星",
    `<code>04 OCT 1968　/　入轨指令</code><p>研究所成立后的第一份委托来自地面观测站。请把科研设备送入 300 km 圆轨道，完成一圈观测。载荷越重，单圈可采集的样本就越多。</p>
<p>运载火箭将组合体送至目标高度，切向速度还差 2 km/s。你负责设计卫星和末级推进系统。</p>
Δv ≥ 2 km/s　·　电力余量 ≥ 0 W<br>初始加速度 ≥ 4 m/s²　·　燃料与载荷 ≤ 75 t
<p>首次成功后可在推进系统中选用 B-2。尝试在满足全部约束的条件下提高科研载荷。</p><button class="primary" onclick="modal.close()">返回制图桌</button>`,
  );
}
function help() {
  show(
    "制图桌操作指南",
    `<p>点击编号标注定位部件，拖动图纸平移，滚轮缩放。底部的叠层按钮切换总装与分解视图。工具栏还可复位、隐藏标注和下载矢量海报。</p><p>调整滑杆后模拟发射，每次试验都会在本浏览器生成独立档案。可从档案恢复旧方案继续修订。</p>
<code>Δv = vₑ × ln(m₀ / mᵈʳʸ)</code><p>干质量包含 26 t 基础结构、每平方米 0.5 t 的帆板和科研载荷。B-2 另重 4 t。A-1 / B-2 排气速度分别为 3.2 / 3.7 km/s。帆板每平方米供电 125 W，载荷每吨耗电 25 W。</p><p>教学模型采用瞬时切向变轨和二维地球引力，忽略阻力、燃烧过程损失与地影。图示尺寸用于概念设计。</p>`,
  );
}
const mu = 398600,
  R = 6371,
  r0 = R + 300,
  vc = Math.sqrt(mu / r0);
function trajectory(dv) {
  let x = 0,
    y = -r0,
    vx = vc - 2 + Math.min(2, dv),
    vy = 0,
    points = [];
  const dt = 4,
    period = (2 * Math.PI * r0) / vc;
  for (let t = 0; t <= period + dt; t += dt) {
    let r = Math.hypot(x, y);
    points.push({ x, y, t, h: r - R, v: Math.hypot(vx, vy) });
    if (r <= R) break;
    let a = (-mu * dt) / (2 * r ** 3);
    vx += a * x;
    vy += a * y;
    x += vx * dt;
    y += vy * dt;
    a = (-mu * dt) / (2 * Math.hypot(x, y) ** 3);
    vx += a * x;
    vy += a * y;
  }
  return points;
}
function simulate() {
  const s = { ...state },
    c = calc(s),
    blocked = s.fuel + s.payload > 75 || c.thrust / c.m < 4;
  const pts = trajectory(c.dv),
    last = pts.at(-1),
    ok = !c.issues.length && last.h > 0;
  let log = {
    ...s,
    id: data.logs.length + 1,
    ok,
    blocked,
    time: blocked ? 0 : last.t,
    alt: blocked ? 300 : Math.max(0, last.h),
  };
  if (blocked) return record(log);
  show(
    "任务控制中心　/　SAT–01",
    `<svg viewBox="0 0 480 266" width="100%" style="background:#061831"><defs><pattern id="net" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#173951"/></pattern></defs><rect width="480" height="266" fill="url(#net)"/><g transform="translate(240 133)" stroke="#62b9ce" fill="none">${oval(0, 0, 111, 111, "#103954") + repeat(5, (i) => oval(0, 0, 18 + i * 19, 111, "none", 0.5)) + repeat(5, (i) => oval(0, 0, 111, 18 + i * 19, "none", 0.5))}<circle r="116.23" stroke-dasharray="4 4"/><polyline id="trace" stroke="#ffa670" stroke-width="3"/><circle id="probe" r="5" fill="white"/></g></svg><div class="row"><code id="tele"></code><button id="skip">跳至报告</button></div>`,
  );
  let start = performance.now(),
    done = false;
  function finish() {
    if (done) return;
    done = true;
    modal.oncancel = null;
    closeButton();
    record(log);
  }
  $("close").onclick = finish;
  modal.oncancel = (e) => {
    e.preventDefault();
    finish();
  };
  skip.onclick = finish;
  function frame(now) {
    if (done) return;
    let i = Math.min(
        pts.length - 1,
        Math.floor((pts.length * Math.max(0, now - start)) / 5200),
      ),
      p = pts[i];
    const scale = 111 / R;
    probe.setAttribute("cx", p.x * scale);
    probe.setAttribute("cy", p.y * scale);
    trace.setAttribute(
      "points",
      pts
        .slice(0, i + 1)
        .map((q) => [q.x * scale, q.y * scale].join(","))
        .join(" "),
    );
    tele.textContent =
      "T+" +
      p.t +
      " s  /  " +
      Math.max(0, p.h).toFixed(1) +
      " km  /  " +
      p.v.toFixed(2) +
      " km/s";
    if (i === pts.length - 1) finish();
    else requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function closeButton() {
  $("close").onclick = () => modal.close();
}
function record(log) {
  data.logs.push(log);
  render();
  report(log);
}
function report(l) {
  let c = calc(l);
  show(
    "任务报告　/　REV. " + number(l.id),
    `<div class="${l.ok ? "good" : "warn"}" style="font-size:22px">${l.ok ? "入轨成功" : l.blocked ? "地面检查未通过" : l.alt === 0 ? "入轨失败 · 轨迹与地球相交" : "入轨偏差或观测中断"}</div>
 <p>${l.blocked ? "发射中止" : "飞行 " + l.time + " s　·　末高度 " + l.alt.toFixed(1) + " km"}<br>起始质量 ${c.m} t　·　可用 Δv ${c.dv.toFixed(3)} km/s<br>科研载荷 ${l.payload} t　·　电力余量 ${c.power} W</p>
 <p>${l.ok ? "地面站已收到首圈观测数据，共 " + l.payload * 10 + " 份样本。B-2 高效发动机已开放，可继续挑战更高载荷。" : c.issues.join("<br>") + (c.dv < 2 ? "<br>保持当前干质量，至少需要 " + Math.ceil(c.dry * Math.expm1(2 / c.ve)) + " t 燃料。" : "")}</p>
 <div class="row"><button onclick="poster(data.logs[${l.id - 1}])">下载蓝图</button><button onclick="restore(${l.id - 1})">以此版继续设计 →</button></div>`,
  );
}
function restore(i) {
  let { name, fuel, payload, solar, motor } = data.logs[i];
  state = data.state = { name, fuel, payload, solar, motor };
  fit();
  render();
  modal.close();
}
const escapeXml = (v) =>
  v.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function archive() {
  show(
    "科研档案　/　" + data.logs.length + " 次试验",
    data.logs.length
      ? data.logs
          .slice()
          .reverse()
          .map(
            (l) =>
              `<div class="row"><code>REV.${number(l.id)}</code> ${escapeXml(l.name)} <span class="${l.ok ? "good" : "warn"}">${l.ok ? "成功" : "失败"}</span><button onclick="report(data.logs[${l.id - 1}])">报告</button><button onclick="poster(data.logs[${l.id - 1}])">导出</button></div><small>${l.motor ? "B-2" : "A-1"}　燃料 ${l.fuel} t　载荷 ${l.payload} t　帆板 ${l.solar} m²</small><hr>`,
          )
          .join("")
      : "<p>尚无试验记录。首次模拟发射后，设计参数与任务报告将一并归档。</p>",
  );
}
function poster(s) {
  let c = calc(s),
    id = number(s.id || data.logs.length + 1);
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1780" viewBox="0 0 1000 890"><defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0H20" stroke="#4987ad" fill="none"/></pattern></defs>${box(0, 0, 1000, 890, navy) + box(0, 0, 1000, 890, "url(#grid)") + drawing(s) + axis() + txt(44, 65, escapeXml(s.name), 29, "start") + txt(44, 98, "SAT–01 / 1968", 16, "start")}<g stroke="white">${box(18, 18, 964, 854) + path("M18 758H982M18 815H982M695 758V872") + txt(42, 796, "BLUEPRINT   /   航天设计研究所     ·     总装图", 22, "start") + txt(838, 796, "REV. " + id, 24) + txt(42, 849, `${s.motor ? "B-2" : "A-1"}   FUEL ${s.fuel} t   PAYLOAD ${s.payload} t   ARRAY ${s.solar} m²   Δv ${c.dv.toFixed(3)} km/s`, 15, "start") + txt(838, 849, s.id ? (s.ok ? "MISSION SUCCESS" : "MISSION FAILED") : "DESIGN STUDY", 17)}</g></svg>`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  a.download = "SAT-01-REV-" + id + ".svg";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
render();
