const cinema = $("cinema"),
  reel = $("reel");
let mode = "",
  beginTime = 0,
  drawScene,
  signature,
  goNext,
  lastPaint = -Infinity,
  lesson = -1,
  historyStart = 0;
let audio,
  master,
  muted = true,
  stopRumble;
let reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function sound() {
  if (!audio && window.AudioContext) {
    audio = new AudioContext();
    master = audio.createGain();
    master.gain.value = 0;
    master.connect(audio.destination);
    for (let hz of [55, 82.4, 110.2, 164.8, 220.5]) {
      const o = audio.createOscillator(),
        g = audio.createGain();
      o.frequency.value = hz;
      g.gain.value = 4 / hz;
      o.connect(g).connect(master);
      o.start();
    }
  }
  if (!audio) return;
  muted = !muted;
  audio.resume();
  $("sound").textContent = muted ? "声音  OFF" : "声音  ON";
  gainSound();
}
function gainSound() {
  if (master)
    master.gain.setTargetAtTime(
      mode && !muted ? 0.68 : 0,
      audio.currentTime,
      0.12,
    );
}
function pulse(hz, duration = 0.12) {
  if (!audio || muted) return;
  const t = audio.currentTime,
    o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = hz;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.1, t + 0.018);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.connect(g).connect(master);
  o.start();
  o.stop(t + duration);
}
const scenes = [
  [
    "04 OCT 1957   /   苏联",
    "第一颗人造卫星",
    "斯普特尼克一号，83.6 千克。它每绕地球一圈，地面就过去约 98 分钟。",
  ],
  [
    "31 JAN 1958   /   美国东部时间",
    "一台宇宙射线计数器",
    "“探险者一号”从卡纳维拉尔角升空，携带一台测量宇宙射线的盖革计数器。",
  ],
  [
    "1958   /   EXPLORER 1 & 3",
    "一段沉默的读数",
    "计数远低于预期。范艾伦怀疑强辐射让仪器饱和。两个月后，后续观测证实了辐射带的存在。",
  ],
  [
    "04 OCT 1968   /   架空任务",
    "十一年后，轮到你落笔。",
    "航天设计研究所今日成立。第一份委托是把一组科研仪器送入 300 公里圆轨道。",
  ],
];
function slate(i, lines) {
  if (lesson === i) return;
  lesson = i;
  $("slate").innerHTML =
    "<code>" +
    escapeXml(lines[0]) +
    "</code><h2>" +
    escapeXml(lines[1]) +
    "</h2><p>" +
    escapeXml(lines[2]) +
    "</p>";
  if (!reduced)
    $("slate").animate([{ opacity: 0.65 }, { opacity: 1 }], { duration: 330 });
  pulse(i === 0 ? 880 : 660, 0.3);
}
function overlay(next) {
  mode = next;
  gainSound();
  for (const el of document.querySelectorAll(
    "body>header,body>main,body>footer",
  ))
    el.inert = !!mode;
  cinema.hidden = !next;
  cinema.className = next;
  cinema.classList.toggle("still", reduced);
  $("coverTitle").hidden = next !== "cover";
  $("slate").hidden = next === "cover";
  $("forward").hidden = next === "cover";
  $("studio").hidden = true;
  $("stripe").style.width = "0";
  lesson = -1;
  lastPaint = -Infinity;
  reel.pause();
  reel.hidden = true;
  beginTime = performance.now();
  if (!next) {
    $("brand").focus({ preventScroll: true });
    return;
  }
  if (next !== "cover" || document.activeElement !== document.body)
    $(next === "cover" ? "begin" : "forward").focus({ preventScroll: true });
}
async function prepare() {
  const key = JSON.stringify(state);
  if (key === signature && drawScene) return;
  try {
    const { makeScene } = await import("./space.js");
    drawScene?.dispose();
    drawScene = makeScene($("space"), state);
    signature = key;
    lastPaint = -Infinity;
  } catch (e) {
    console.warn(e);
    cinema.classList.add("fallback");
  }
}
function cover() {
  overlay("cover");
}
function settings() {
  show(
    "播放设置",
    `<div class="row">环境声与音效<button id="effects"></button></div><hr><div class="row">减少动态效果<button id="motion"></button></div>`,
    "manual",
    "CONFIGURATION",
  );
  const update = () => {
    $("effects").textContent = muted ? "关闭" : "开启";
    $("motion").textContent = reduced ? "开启" : "关闭";
    $("effects").setAttribute("aria-pressed", !muted);
    $("motion").setAttribute("aria-pressed", reduced);
    cinema.classList.toggle("still", reduced);
  };
  $("effects").onclick = () => {
    sound();
    update();
  };
  $("motion").onclick = () => {
    reduced = !reduced;
    update();
  };
  update();
}
function watch() {
  overlay("history");
  $("reelName").textContent = "历史序幕　 /　 1957 — 1968";
  $("caption").textContent = "NASA / GSFC　 ·　 Explorer 1 纪念片节选";
  $("forward").textContent = "跳过序幕 →";
  reel.hidden = false;
  reel.currentTime = 0;
  historyStart = 0;
  reel.play().catch(() => {
    historyStart = performance.now();
  });
}
function openDesk() {
  stopRumble?.();
  stopRumble = null;
  const cb = mode === "flight" ? goNext : null;
  goNext = null;
  overlay("");
  cb?.();
}
function launchFilm(s, c, cb) {
  overlay("flight");
  goNext = cb;
  if (audio && !muted) {
    const rumble = audio.createBufferSource(),
      noise = audio.createBuffer(
        1,
        Math.floor(audio.sampleRate * 3.5),
        audio.sampleRate,
      ),
      filter = audio.createBiquadFilter(),
      g = audio.createGain();
    let channel = noise.getChannelData(0);
    for (let i = 0; i < channel.length; i++) channel[i] = 2 * Math.random() - 1;
    rumble.buffer = noise;
    filter.frequency.value = 210;
    const now = audio.currentTime;
    g.gain.setValueAtTime(0, now + 0.55);
    g.gain.linearRampToValueAtTime(1.7, now + 0.89);
    g.gain.linearRampToValueAtTime(0, now + 4);
    rumble.connect(filter).connect(g).connect(master);
    rumble.start(now + 0.55);
    stopRumble = () => rumble.stop();
  }
  $("reelName").textContent =
    "飞行模拟　 /　 REV. " + number(data.logs.length + 1);
  $("caption").textContent =
    s.name + "　·　" + (s.motor ? "B-2" : "A-1") + "　 /　 " + c.m + " t";
  $("forward").textContent = "进入遥测 →";
  prepare();
}
function updateFilm(now) {
  if (!mode || mode === "cover") return;
  const t = Math.max(0, (now - beginTime) / 1000);
  if (mode === "history") {
    if (t > 2 && reel.currentTime === 0 && !historyStart)
      historyStart = beginTime;
    if (historyStart && lesson !== 3) reel.pause();
    const elapsed = historyStart
      ? (now - historyStart) / 1000
      : reel.currentTime;
    if (historyStart) reel.hidden = true;
    if ((reel.ended || elapsed >= 12.98 || t > 18) && lesson !== 3) {
      historyStart = now;
      reel.hidden = true;
      $("caption").textContent = "BLUEPRINT　 /　 研究所成立日";
      $("studio").hidden = false;
      $("reelName").textContent = "航天设计研究所　 /　 1968";
      $("forward").textContent = "进入工作台 →";
      slate(3, scenes[3]);
    }
    if (lesson === 3) {
      if (now - historyStart > 4300) return openDesk();
      $("stripe").style.width = 76 + ((now - historyStart) / 4300) * 24 + "%";
    } else {
      const i = elapsed < 4.15 ? 0 : elapsed < 8.3 ? 1 : 2;
      slate(i, scenes[i]);
      $("stripe").style.width = (elapsed / 13) * 76 + "%";
    }
  }
  if (mode === "flight") {
    if (t >= 6.9) return openDesk();
    const c = calc(state);
    if (t < 3.65)
      slate(0, [
        "T + 00:00   /   IGNITION",
        "末级点火",
        "真空推力 " +
          c.thrust +
          " kN　 ·　 可用 Δv " +
          c.dv.toFixed(3) +
          " km/s",
      ]);
    else
      slate(1, [
        "T + 00:04   /   ARRAY DEPLOYMENT",
        "帆板展开",
        "展开面积 " + state.solar + " m²　 ·　 电力余量 " + c.power + " W",
      ]);
    $("stripe").style.width = (t / 6.9) * 100 + "%";
  }
  if (mode !== "flight" || !drawScene) return;
  if (reduced && mode !== "flight" && lastPaint > beginTime + 1800) return;
  if (now - lastPaint < (mode === "flight" ? 30 : 48)) return;
  lastPaint = now;
  drawScene(
    reduced ? (mode === "flight" ? (lesson ? 6.5 : 1) : 0) : t,
    mode === "flight",
  );
}
function loop(now) {
  requestAnimationFrame(loop);
  updateFilm(now);
}
$("begin").onclick = watch;
$("resume").onclick = openDesk;
$("records").onclick = archive;
$("config").onclick = settings;
$("forward").onclick = openDesk;
$("sound").onclick = sound;
$("brand").onclick = cover;
document
  .querySelectorAll("#portraitMenu button")
  .forEach((el) => (el.onclick = () => $(el.dataset.target).click()));
$("brand").onkeydown = (e) => {
  if (["Enter", " "].includes(e.key)) {
    e.preventDefault();
    $("brand").click();
  }
};
document.addEventListener("keydown", (e) => {
  if (!modal.open && mode && e.key === "Escape") {
    e.preventDefault();
    openDesk();
  }
});
cover();

requestAnimationFrame(loop);
