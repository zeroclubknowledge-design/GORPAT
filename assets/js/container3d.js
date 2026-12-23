/* The GORPAT container in 3D: doors open and aluminium profiles and cladding boards slide out.
 * Loaded on demand by motion.js. It draws only when something changed and the stage is on screen. */
import * as THREE from '../vendor/three.module.min.js';

const L = 6, H = 2.5, D = 2.4;
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => { const t = clamp01(v); return t * t * (3 - 2 * t); };
export const span = (p, a, b) => ease((p - a) / (b - a));

// trapezoid corrugated sheet in the x/y plane, facing +z
function corrugated(w, h, pitch = .3, depth = .075) {
  const pts = [], n = Math.round(w / pitch), s = w / n;
  for (let i = 0; i < n; i++) { const x = -w / 2 + i * s; pts.push([x, 0], [x + s * .3, 0], [x + s * .5, -depth], [x + s * .8, -depth]); }
  pts.push([w / 2, 0]);
  const v = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i], [x2, z2] = pts[i + 1], a = -h / 2, b = h / 2;
    v.push(x1, a, z1, x2, a, z2, x2, b, z2, x1, a, z1, x2, b, z2, x1, b, z1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
}

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const loadImage = (src) => new Promise((ok, no) => { const i = new Image(); i.width = 512; i.height = 507; i.onload = () => ok(i); i.onerror = no; i.src = src; });

// soft studio light for the metal to reflect
export function studio(renderer) {
  const s = new THREE.Scene(), box = new THREE.BoxGeometry();
  const add = (c, i, sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.scale.set(sx, sy, sz); m.position.set(x, y, z); s.add(m); };
  add('#77787a', 1, 30, 30, 30, 0, 0, 0);
  add('#ffffff', 9, 10, .1, 6, 0, 9, 2);
  add('#ffffff', 5, .1, 7, 5, -10, 3, 5);
  add('#fff1e4', 5, 9, 6, .1, 4, 2, 12);
  add('#ffffff', 5, .1, 8, 6, 11, 3, 4);
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, .035);
  pm.dispose();
  return rt.texture;
}

// aluminium sections, drawn in metres-ish and extruded
function sections() {
  const poly = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
  const hole = (s, x, y, w, h) => { const p = new THREE.Path(); p.moveTo(x, y); p.lineTo(x, y + h); p.lineTo(x + w, y + h); p.lineTo(x + w, y); s.holes.push(p); return s; };
  const r = .15, t = .028;
  return [
    hole(poly([[-r, -r], [r, -r], [r, r], [-r, r]]), -r + t, -r + t, 2 * (r - t), 2 * (r - t)),                                   // square tube
    poly([[-r, -r], [r, -r], [r, r], [r - t, r], [r - t, -r + t], [-r + t, -r + t], [-r + t, r], [-r, r]]),                       // channel
    hole(hole(poly([[-r, -r], [r, -r], [r, r], [-r, r]]), -r + t, -r + t, r - 1.5 * t, 2 * (r - t)), t / 2, -r + t, r - 1.5 * t, 2 * (r - t)), // twin-chamber frame
    poly([[-r, -r], [r, -r], [r, -r + t], [t / 2, -r + t], [t / 2, r - t], [r, r - t], [r, r], [-r, r], [-r, r - t], [-t / 2, r - t], [-t / 2, -r + t], [-r, -r + t]]), // I-section
  ];
}

export async function mount(stage, { markUrl, still } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, .1, 60);
  scene.environment = studio(renderer);
  const sun = new THREE.DirectionalLight('#ffffff', 1.5); sun.position.set(1, 5, 9); scene.add(sun);

  const paint = (o) => new THREE.MeshStandardMaterial({ roughness: .5, metalness: .15, ...o });
  const orange = paint({ color: '#ff6200', roughness: .85, metalness: 0, envMapIntensity: .3, side: THREE.DoubleSide }), trim = paint({ color: '#e25400', roughness: .85, metalness: 0, envMapIntensity: .3 }), dark = paint({ color: '#1f1f21', roughness: .6, envMapIntensity: .4 });
  const steel = paint({ color: '#b9bcc0', metalness: .9, roughness: .3 }), wood = paint({ color: '#5b4632', roughness: .9, metalness: 0 });
  const rig = new THREE.Group(); scene.add(rig);
  const cube = new THREE.BoxGeometry();
  const box = (mat, sx, sy, sz, x, y, z, parent = rig) => { const m = new THREE.Mesh(cube, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); parent.add(m); return m; };
  const sheet = (geo, x, y, z, rx, ry) => { const m = new THREE.Mesh(geo, orange); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); rig.add(m); };

  // shell
  const side = corrugated(L - .2, H - .2);
  sheet(side, 0, 0, D / 2 - .02, 0, 0);
  sheet(side, 0, 0, -D / 2 + .02, 0, Math.PI);
  sheet(corrugated(D - .2, H - .2), -L / 2 + .02, 0, 0, 0, -Math.PI / 2);
  sheet(corrugated(L - .2, D - .2, .3, .04), 0, H / 2 - .02, 0, -Math.PI / 2, 0);
  box(wood, L - .1, .08, D - .1, 0, -H / 2 + .08, 0);
  const e = .13;
  for (const y of [-1, 1]) {
    for (const z of [-1, 1]) box(trim, L, e, e, 0, y * (H / 2 - e / 2), z * (D / 2 - e / 2));
    for (const x of [-1, 1]) box(trim, e, e, D, x * (L / 2 - e / 2), y * (H / 2 - e / 2), 0);
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    box(trim, e, H, e, x * (L / 2 - e / 2), 0, z * (D / 2 - e / 2));
    for (const y of [-1, 1]) box(steel, .2, .16, .17, x * (L / 2 - .09), y * (H / 2 - .07), z * (D / 2 - .075));
  }

  // doors, hinged on the end posts
  const doors = [1, -1].map((s) => {
    const g = new THREE.Group(), w = D / 2 - .03; g.position.set(L / 2, 0, s * (D / 2)); rig.add(g);
    box(dark, .07, H - .1, w, .035, 0, -s * w / 2, g);
    for (const y of [-.62, 0, .62]) box(dark, .03, .4, w - .16, .08, y * 1.08, -s * w / 2, g);
    const rod = new THREE.CylinderGeometry(.026, .026, H - .14, 12);
    for (const f of [.3, .7]) {
      const m = new THREE.Mesh(rod, steel); m.position.set(.13, 0, -s * w * f); g.add(m);
      box(steel, .03, .05, .26, .16, -.25, -s * (w * f + (f < .5 ? .1 : -.1)), g);
      for (const y of [-.95, .95]) box(steel, .06, .07, .12, .11, y, -s * w * f, g);
    }
    return g;
  });

  // branding on both sides
  const mark = await loadImage(markUrl);
  const brand = canvasTexture(1400, 512, (c) => {
    c.drawImage(mark, 0, 0, 512, 507);
    c.globalCompositeOperation = 'source-in'; c.fillStyle = '#1a1210'; c.fillRect(0, 0, 1400, 512);
    c.globalCompositeOperation = 'source-over'; c.font = '600 215px "Inter Tight", Arial, sans-serif'; c.textBaseline = 'middle'; c.fillText('GORPAT', 570, 268, 820);
  });
  const decal = new THREE.MeshStandardMaterial({ map: brand, transparent: true, roughness: .8, envMapIntensity: .3, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.17), decal); m.position.set(-.95 * s, .05, s * (D / 2 + .004)); if (s < 0) m.rotation.y = Math.PI; rig.add(m); }

  // cargo: a stack of cladding boards under a bundle of anodised aluminium profiles
  const cargo = [];
  const put = (o, far, start) => { rig.add(o); cargo.push({ o, x: o.position.x, far, start }); };
  ['#1f3d8f', '#ece8dc', '#c8202c', '#b8823a', '#137a4a', '#a7a9ab', '#f6b81c'].forEach((c, i) => {
    put(box(paint({ color: c, envMapIntensity: .45, roughness: .3, metalness: i === 3 || i === 5 ? .85 : .1 }), 4.7, .065, 1.9, .2, -H / 2 + .2 + i * .074, 0), 1.35 + i * .13, .34 + i * .015);
  });
  const geos = sections().map((s) => { const g = new THREE.ExtrudeGeometry(s, { depth: 4.7, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -2.35); g.rotateY(Math.PI / 2); return g; });
  const metals = ['#d4d5d6', '#b79f78', '#c9a24a', '#2a2a2c', '#6a4b36'].map((color) => paint({ color, metalness: .72, roughness: .3, envMapIntensity: .8 }));
  for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(geos[(i + row) % geos.length], metals[(i * 2 + row) % metals.length]);
    m.position.set(.2, -H / 2 + .93 + row * .33, -.72 + i * .36);
    put(m, 2 + ((i * 3 + row * 2) % 5) * .26, .4 + ((i * 2 + row) % 5) * .035);
  }

  // ground shadow
  const shadow = canvasTexture(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.55, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -H / 2 - .12; rig.add(ground);

  function pose(p, yaw, pitch = 0) {
    const open = span(p, .08, .5);
    doors[0].rotation.y = -4.6 * open; doors[1].rotation.y = 2.5 * open;
    cargo.forEach((c) => { c.o.position.x = c.x + c.far * span(p, c.start, c.start + .42); });
    const out = span(p, .4, .95);
    ground.scale.set(8.4 + out * 2.6, 5, 1); ground.position.x = out * 1.1;
    rig.rotation.set(pitch, yaw, 0); rig.position.x = (-.75 * open - .5 * out) * Math.cos(yaw);
  }
  function frame(w, h, dist) {
    camera.aspect = w / h;
    const d = dist * Math.max(1, 1.32 / camera.aspect);
    camera.position.set(0, d * .27, d); camera.lookAt(0, -.1, 0); camera.updateProjectionMatrix();
  }

  // one still picture of the closed container for the quotation panel
  if (still) {
    const w = still.clientWidth, h = still.clientHeight, r = Math.min(2, devicePixelRatio);
    if (w && h) {
      renderer.setPixelRatio(r); renderer.setSize(w, h, false); frame(w, h, 13); pose(0, Math.PI + .62); renderer.render(scene, camera);
      const c = document.createElement('canvas'); c.width = renderer.domElement.width; c.height = renderer.domElement.height; c.className = 'crate-3d';
      c.getContext('2d').drawImage(renderer.domElement, 0, 0); still.append(c); still.classList.add('is-3d');
    }
  }

  const canvas = renderer.domElement; canvas.className = 'crate-3d'; stage.append(canvas);
  let target = 0, now = 0, tx = 0, ty = 0, cx = 0, cy = 0, visible = false, raf = 0, last = 0;
  const draw = () => { pose(now, -.38 - now * .5 + cx * .16, cy * .06); renderer.render(scene, camera); };
  function tick(t) {
    raf = 0; if (!visible) return;
    const dt = Math.min(.05, (t - last) / 1000 || .016), k = 1 - Math.exp(-9 * dt); last = t;
    now += (target - now) * k; cx += (tx - cx) * k; cy += (ty - cy) * k;
    draw();
    if (Math.abs(target - now) + Math.abs(tx - cx) + Math.abs(ty - cy) > .0008) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(innerWidth < 900 ? 1.5 : 2, devicePixelRatio)); renderer.setSize(w, h, false); frame(w, h, 13.6); draw();
  };
  new ResizeObserver(resize).observe(stage); resize();
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; wake(); }).observe(stage);
  canvas.addEventListener('webglcontextlost', () => { stage.classList.remove('is-3d'); canvas.remove(); });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', (ev) => { tx = ev.clientX / innerWidth * 2 - 1; ty = ev.clientY / innerHeight * 2 - 1; wake(); }, { passive: true });
  }
  stage.classList.add('is-3d');
  return { progress(p) { target = clamp01(p); wake(); } };
}
