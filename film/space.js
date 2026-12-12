import * as T from "./three.js";
const PI = Math.PI;
const vec = (...a) => new T.Vector3(...a);
function add(parent, obj, x = 0, y = 0, z = 0) {
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
function metal(color, shine = 30, specular = 0x999999) {
  return new T.MeshPhongMaterial({
    color,
    shininess: shine,
    specular,
    side: T.DoubleSide,
  });
}
function mesh(p, g, m, ...pos) {
  return add(p, new T.Mesh(g, m), ...pos);
}
function cyl(p, r1, r2, h, m, x, y, z = 0, n = 48) {
  return mesh(p, new T.CylinderGeometry(r1, r2, h, n), m, x, y, z);
}
function block(p, w, h, d, m, x, y, z) {
  return mesh(p, new T.BoxGeometry(w, h, d), m, x, y, z);
}
function rod(p, start, end, r, m) {
  const a = vec(...start),
    b = vec(...end),
    v = b.clone().sub(a);
  const obj = cyl(p, r, r, v.length(), m, ...a.lerp(b, 0.5).toArray(), 8);
  obj.quaternion.setFromUnitVectors(vec(0, 1, 0), v.normalize());
}
function craft(parent, s) {
  const bus = add(parent, new T.Group()),
    silver = metal(0xbbc1c2),
    dark = metal(0x272c31),
    gold = metal(0xbb6718, 12, 0xffbf58),
    white = metal(0xe0dbcb),
    black = metal(0x10151f),
    cell = metal(0x162e62, 18, 0x5480cc);
  const height = 0.65 + s.fuel * 0.009;
  cyl(bus, 0.82, 0.82, 1.14, dark, 0, 0.12);
  for (let j = 0; j < 16; j++) {
    const rack = add(bus, new T.Group());
    rack.rotation.y = (j * PI) / 8;
    block(rack, 0.309, 1.04, 0.11, j % 3 ? white : silver, 0, 0.12, 0.84);
    if (j % 2 === 0 || j < s.payload / 3) {
      block(rack, 0.26, 0.69, 0.09, dark, 0, 0.1, 0.91);
      for (let k = 0; k < 8; k++)
        block(rack, 0.24, 0.012, 0.05, silver, 0, 0.15 + k * 0.034, 0.96);
      cyl(rack, 0.099, 0.1, 0.055, gold, 0, -0.093, 0.97).rotation.x = PI / 2;
      cyl(rack, 0.072, 0.072, 0.06, black, 0, -0.093, 0.98).rotation.x = PI / 2;
    }
    block(rack, 0.024, 0.99, 0.04, gold, 0.145, 0.1, 0.913);
    rod(rack, [0.09, -0.48, 0.8], [0.09, -0.47 - height, 0.72], 0.02, silver);
    rod(rack, [-0.12, -0.48, 0.8], [0.1, -0.47 - height, 0.72], 0.013, dark);
  }
  const foil = new T.CylinderGeometry(0.795, 0.71, height, 64, 19);
  const attr = foil.attributes.position;
  for (let i = 0; i < attr.count; i++) {
    const r = 1 + Math.sin(i * 233.2) * 0.014 + Math.sin(i * 1.34) * 0.011;
    attr.setXYZ(i, attr.getX(i) * r, attr.getY(i), attr.getZ(i) * r);
  }
  gold.flatShading = true;
  gold.needsUpdate = true;
  mesh(bus, foil, gold, 0, -0.46 - height / 2, 0);
  for (const y of [-0.46, 0.64, 0.72, -0.46 - height]) {
    const r = y < -0.5 ? 0.76 : 0.938;
    cyl(bus, r, r, 0.07, silver, 0, y);
    cyl(bus, r + 0.008, r + 0.008, 0.02, black, 0, y + 0.018);
  }
  cyl(bus, 0.52, 0.72, 0.22, silver, 0, 0.87);
  cyl(bus, 0.19, 0.19, 0.42, dark, 0, 1.14);
  const dish = add(bus, new T.Group(), 0, 1.22, 0);
  dish.rotation.x = 0.52;
  const profile = Array.from(
    { length: 18 },
    (_, i) => new T.Vector2(i * 0.06, (i * 0.06) ** 2 * 0.38),
  );
  mesh(dish, new T.LatheGeometry(profile, 56), white);
  mesh(
    dish,
    new T.TorusGeometry(1.02, 0.021, 8, 56),
    silver,
    0,
    0.395,
    0,
  ).rotation.x = PI / 2;
  for (let j = 0; j < 16; j++) {
    let a = (j * PI) / 8,
      x = Math.cos(a),
      z = Math.sin(a);
    rod(dish, [x, 0.374, z], [0, -0.074, 0], 0.012, silver);
    if (!(j % 4)) rod(dish, [x, 0.396, z], [0, 0.95, 0], 0.012, dark);
  }
  cyl(dish, 0.064, 0.09, 0.23, gold, 0, 0.97);
  for (const d of [-1, 1])
    rod(bus, [d * 0.63, 0.76, 0], [d * 1.79, 2.4, 0], 0.012, silver);
  const wings = [],
    plumes = [],
    folds = [];
  for (const d of [-1, 1]) {
    const hinge = add(bus, new T.Group(), d * 0.9, 0.16, 0);
    wings.push(hinge);
    rod(hinge, [0, 0, 0], [d * 0.68, 0, 0], 0.067, gold);
    for (let sign of [-1, 1])
      rod(hinge, [d * 0.33, 0, 0], [d * 0.62, 0.49 * sign, 0], 0.02, silver);
    const length = 0.74 + s.solar * 0.041;
    for (let j = 0; j < 3; j++) {
      let p = add(hinge, new T.Group(), d * (0.62 + length * (j + 0.5)), 0, 0);
      folds.push({ p, d, j, length });
      block(p, length - 0.02, 1.38, 0.052, silver, 0, 0, 0);
      block(p, length - 0.06, 1.32, 0.061, cell, 0, 0, 0);
      for (let k = -5; k <= 5; k++)
        block(
          p,
          length - 0.06,
          0.009,
          0.067,
          k === 0 ? gold : silver,
          0,
          k * 0.113,
          0,
        );
      for (let k = -3; k <= 3; k++)
        block(p, 0.006, 1.32, 0.067, silver, (k * (length - 0.06)) / 8, 0, 0);
    }
  }
  const aft = -height - 0.5;
  cyl(bus, 0.68, 0.43, 0.22, dark, 0, aft - 0.12);
  for (const d of s.motor ? [-0.31, 0.31] : [0]) {
    const bell = add(bus, new T.Group(), d, aft - 0.21, 0);
    if (s.motor) bell.scale.set(0.7, 1, 0.7);
    cyl(bell, 0.156, 0.397, 0.61, dark, 0, -0.31);
    for (let k = 0; k <= 9; k++) {
      const r = 0.17 + k * 0.027;
      cyl(bell, r, r, 0.016, k % 3 ? silver : gold, 0, -0.065 * k);
    }
    const jet = add(bell, new T.Group(), 0, -0.59, 0);
    plumes.push(jet);
    const exhaust = new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader:
        "varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 v; void main(){float a=pow(v.y,1.6);gl_FragColor=vec4(mix(vec3(.04,.24,1.),vec3(.74,.9,1.),a),a*.52);}",
    });
    for (let i = 0; i < 5; i++) {
      cyl(jet, 0.29 - 0.035 * i, 1.05 - 0.2 * i, 4, exhaust, 0, -2);
    }
  }
  const glow = add(bus, new T.PointLight(0x7cbaff, 0, 5), 0, aft - 1.1, 0);
  return { bus, wings, glow, plumes, folds };
}
let renderer;
export function makeScene(canvas, s) {
  renderer ??= new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
  const gl = renderer.getContext(),
    info = gl.getExtension("WEBGL_debug_renderer_info");
  const soft =
    info &&
    /swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 1, 0.1, 500);
  scene.background = new T.Color(0x03070e);
  const stars = new T.BufferGeometry(),
    points = [];
  for (let i = 0; i < 3500; i++)
    points.push((Math.random() - 0.5) * 240, (Math.random() - 0.5) * 142, -130);
  stars.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  scene.add(
    new T.Points(
      stars,
      new T.PointsMaterial({
        size: 1.3,
        sizeAttenuation: false,
        color: 0xdce5eb,
        opacity: 0.6,
        transparent: true,
      }),
    ),
  );
  const sun = add(scene, new T.DirectionalLight(0xffecd0, 3.6), 5, 6, 3);
  add(scene, new T.DirectionalLight(0xa6d4ff, 1.7), -4, -3, -3);
  scene.add(new T.HemisphereLight(0xd5e6ff, 0x6b8dcc, 1.34));
  const loader = new T.TextureLoader(),
    globe = add(scene, new T.Group());
  const surface = loader.load("film/earth.jpg");
  surface.colorSpace = T.SRGBColorSpace;
  const globeMesh = mesh(
    globe,
    new T.SphereGeometry(48, 120, 84),
    new T.MeshLambertMaterial({ map: surface, color: 0xb2cfff }),
  );
  const clouds = mesh(
    globe,
    new T.SphereGeometry(48.06, 120, 84),
    new T.MeshLambertMaterial({
      map: loader.load("film/cloud.png"),
      transparent: true,
      opacity: 0.91,
    }),
  );
  const haze = mesh(
    globe,
    new T.SphereGeometry(48.52, 128, 96),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.BackSide,
      vertexShader:
        "varying float edge; void main(){vec4 pos=modelViewMatrix*vec4(position,1.);edge=abs(dot(normalize(normalMatrix*normal),normalize(-pos.xyz)));gl_Position=projectionMatrix*pos;}",
      fragmentShader:
        "varying float edge; void main(){float a=smoothstep(0.,.17,edge);gl_FragColor=vec4(.28+.7*a,.58+.42*a,1.,a);}",
    }),
  );
  const { bus, wings, glow, plumes, folds } = craft(scene, s);
  let oldW = 0,
    oldH = 0;
  function draw(t, flight, still = false) {
    let w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (w !== oldW || h !== oldH) {
      renderer.setPixelRatio(
        Math.min(
          devicePixelRatio,
          (soft ? 960 : 1800) / w,
          (soft ? 760 : 1200) / h,
        ),
      );
      renderer.setSize(w, h, false);
      oldW = w;
      oldH = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const portrait = w / h < 1.05,
      ratio = Math.min(1, w / h),
      a = camera.aspect;
    const ease = (x) => {
      let f = Math.max(0, Math.min(1, x));
      return f * f * (3 - 2 * f);
    };
    const pull = flight ? ease(t / 6.6) : 0;
    const range = flight
      ? (7.5 + 11 * pull) / ratio
      : portrait
        ? 16.6 / ratio
        : (17.5 + Math.max(0, s.solar - 8) * 0.53) / Math.min(1, a / 1.68);
    camera.position.set(0, 0, range);
    globe.position.set(15, -50.1 + (flight ? 2 * pull : 0), range - 30);
    globe.rotation.z = 0.22;
    globeMesh.rotation.y = clouds.rotation.y =
      -0.42 + t * (flight ? 0.048 : 0.004);
    globeMesh.rotation.x = clouds.rotation.x = -0.64;
    bus.position.set(
      flight ? 1.7 - 2.2 * pull : portrait ? 0 : range * a * 0.144,
      flight ? 0.75 - 0.48 * pull : portrait ? range * 0.141 : 0.36,
      0,
    );
    bus.rotation.set(
      flight ? -0.55 + 0.89 * pull : 0.19 + Math.sin(t * 0.16) * 0.08,
      flight ? 0.94 - pull * 1.34 : -0.47 + 0.19 * Math.sin(t * 0.14),
      flight ? 1.15 - 0.8 * pull : 0.42 + 0.04 * Math.cos(t * 0.18),
      "ZXY",
    );
    const burn = flight
      ? ease((t - 0.55) / 0.4) * (1 - ease((t - 3.5) / 0.5))
      : 0;
    for (let p of plumes) {
      p.visible = burn > 0.01;
      p.scale.y = burn * (1 + 0.08 * Math.sin(t * 53));
    }
    glow.intensity = burn * 6;
    const f = flight ? 1 - ease((t - 3.45) / 2.5) : 0;
    for (const { p, d, j, length } of folds) {
      const angle = f * 1.48;
      p.rotation.y = (j % 2 ? -1 : 1) * angle;
      p.position.x = d * (0.62 + length * (j + 0.5) * Math.cos(angle));
      p.position.z = -d * 0.5 * length * Math.sin(angle);
    }
    wings.forEach(
      (wing, i) => (wing.rotation.x = flight ? f * 0.25 * (i ? 1 : -1) : -0.09),
    );
    renderer.render(scene, camera);
  }

  draw.dispose = () => {
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    surface.dispose();
    clouds.material.map.dispose();
    renderer.renderLists.dispose();
  };
  return draw;
}
