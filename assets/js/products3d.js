/* One small 3D story per product group in the Procurement section. All six share a single WebGL renderer and
 * are copied to their own canvas, so only the ones on screen that are moving cost anything. */
import * as THREE from '../vendor/three.module.min.js';
import { studio, canvasTexture, clamp01, span } from './container3d.js?v=2';

const { PI } = Math;
const std = (o) => new THREE.MeshStandardMaterial({ roughness: .5, metalness: .1, envMapIntensity: .45, ...o });
const metal = (color, o) => std({ color, metalness: .75, roughness: .3, envMapIntensity: .85, ...o });
const cube = new THREE.BoxGeometry();
const box = (parent, mat, sx, sy, sz, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(cube, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); parent.add(m); return m; };
const mesh = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const mix = (a, b, t) => a + (b - a) * t;

// hollow aluminium section of width w and depth d, running along x (or y) for `len`
function profile(len, w, d, upright) {
  const s = new THREE.Shape(), t = .022, a = w / 2, b = d / 2;
  s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(a * .35, b); s.lineTo(a * .35, b - .05); s.lineTo(-a * .35, b - .05); s.lineTo(-a * .35, b); s.lineTo(-a, b); s.closePath();
  const h = new THREE.Path(); h.moveTo(-a + t, -b + t); h.lineTo(-a + t, b - .05 - t); h.lineTo(a - t, b - .05 - t); h.lineTo(a - t, -b + t); h.closePath(); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }); g.translate(0, 0, -len / 2);
  // section x -> across the bar, section y -> towards the viewer, length -> along the bar
  g.applyMatrix4(upright ? new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0))
    : new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)));
  return g;
}
const wood = (base, dark) => canvasTexture(256, 512, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 256, 512); c.strokeStyle = dark;
  for (let i = 0; i < 46; i++) { const x = (i * 61.7) % 256; c.globalAlpha = .12 + (i % 5) * .07; c.lineWidth = 1 + (i % 4); c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 9 * Math.sin(i), 170, x - 11 * Math.cos(i * 2), 340, x + 6 * Math.sin(i * 3), 512); c.stroke(); }
});
const brushed = (base) => canvasTexture(256, 256, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) { c.globalAlpha = .05 + (i % 6) * .018; c.fillStyle = i % 2 ? '#fff' : '#000'; c.fillRect(0, (i * 37.3) % 256, 256, 1); }
});

/* Aluminium: loose profiles come together as a sliding window, then one sash slides open. */
function aluminium(g) {
  const silver = metal('#d3d6d9'), dark = metal('#a9adb2');
  const glass = new THREE.MeshStandardMaterial({ color: '#a9d3e0', transparent: true, opacity: .3, roughness: .05, metalness: .3, envMapIntensity: 1.2, depthWrite: false });
  const parts = [], W = 3.7, H = 2.6;
  const bar = (p, mat, len, w, d, up, x, y, from, start) => { const m = mesh(p, profile(len, w, d, up), mat, x, y, 0); parts.push({ m, x, y, from, start }); };
  bar(g, silver, W, .2, .42, false, 0, H / 2, [.9, .95, .3, .5], 0);
  bar(g, silver, W, .2, .42, false, 0, -H / 2, [-.9, -.75, .5, -.4], .05);
  bar(g, silver, H - .2, .2, .42, true, -W / 2 + .1, 0, [-1, .25, .2, .35], .1);
  bar(g, silver, H - .2, .2, .42, true, W / 2 - .1, 0, [1, -.2, .6, -.3], .14);
  const sw = W / 2 - .02, sh = H - .24;
  const sashes = [-1, 1].map((s, k) => {
    const q = group(g, s * (W / 4 - .1), 0, s * .09);
    [[1, 1.5, .8], [-1, -1.4, -.7]].forEach(([e, dy, r], i) => bar(q, dark, sw, .13, .13, false, 0, e * (sh / 2 - .065), [s * .7, dy * .6, .9, r], .16 + i * .04 + k * .05));
    [-1, 1].forEach((e, i) => bar(q, dark, sh - .26, .13, .13, true, e * (sw / 2 - .065), 0, [s * .9 + e * .5, .3 * e, 1.1, e * .5], .2 + i * .04 + k * .05));
    const pane = box(q, glass, sw - .26, sh - .26, .02);
    box(q, metal('#2a2b2d'), .05, .42, .06, -s * (sw / 2 - .065), 0, .09);
    return { q, x: q.position.x, pane, s };
  });
  return (p) => {
    parts.forEach(({ m, x, y, from, start }) => { const t = 1 - span(p, start, start + .38); m.position.set(x + from[0] * t, y + from[1] * t, from[2] * t); m.rotation.z = from[3] * t; });
    sashes.forEach(({ q, x, pane, s }) => { const t = 1 - span(p, .5, .7); pane.position.y = 2.6 * t; pane.visible = t < .98; q.position.x = x + (s > 0 ? -1.35 * span(p, .76, 1) : 0); });
    g.rotation.y = mix(-.75, -.38, span(p, 0, .8));
  };
}

/* Accessories: a door plate is fixed with four screws, the handle goes on and the key turns. */
function accessories(g) {
  const door = metal('#5a5d62', { roughness: .45 }), steel = metal('#cfd2d6'), brass = metal('#c99a3f'), black = std({ color: '#141416' });
  box(g, door, 1.75, 4.2, .34, 0, 0, -.2); box(g, metal('#3c3f43'), .06, 4.2, .36, -.86, 0, -.2);
  const plate = group(g);
  const s = new THREE.Shape(), w = .36, h = 1.35, r = .3;
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  mesh(plate, new THREE.ExtrudeGeometry(s, { depth: .07, bevelThickness: .025, bevelSize: .025, bevelSegments: 3 }), steel, 0, 0, 0);
  const cyl = mesh(plate, new THREE.CylinderGeometry(.17, .17, .1, 32), brass, 0, -.62, .1); cyl.rotation.x = PI / 2;
  box(plate, black, .035, .16, .02, 0, -.62, .15);
  const head = new THREE.CylinderGeometry(.085, .055, .06, 20), shank = new THREE.CylinderGeometry(.032, .012, .6, 10), thread = new THREE.TorusGeometry(.036, .011, 6, 14);
  const screws = [[-.2, 1.16], [.2, 1.16], [-.2, -1.16], [.2, -1.16]].map(([x, y], i) => {
    const q = group(g, x, y, 0), a = mesh(q, head, steel); a.rotation.x = PI / 2; const b = mesh(q, shank, steel, 0, 0, -.32); b.rotation.x = PI / 2;
    for (let k = 0; k < 8; k++) mesh(q, thread, steel, 0, 0, -.1 - k * .058);
    box(q, black, .11, .018, .012, 0, 0, .03); box(q, black, .018, .11, .012, 0, 0, .03);
    return { q, x, y, start: .22 + i * .06 };
  });
  const lever = group(g, 0, .45, 0);
  const neck = mesh(lever, new THREE.CylinderGeometry(.13, .16, .3, 28), steel, 0, 0, .22); neck.rotation.x = PI / 2;
  const path = new THREE.CatmullRomCurve3([[0, 0, .3], [.03, 0, .46], [.2, .01, .55], [.7, .03, .56], [1.2, .01, .53], [1.42, -.02, .47]].map((v) => new THREE.Vector3(...v)));
  mesh(lever, new THREE.TubeGeometry(path, 48, .095, 18), steel); mesh(lever, new THREE.SphereGeometry(.095, 18, 12), steel, 1.42, -.02, .47);
  const key = group(g, 0, -.62, 0), bow = mesh(key, new THREE.TorusGeometry(.19, .05, 12, 32), brass, 0, 0, .78); bow.rotation.y = PI / 2;
  const blade = mesh(key, new THREE.CylinderGeometry(.035, .035, .55, 12), brass, 0, 0, .35); blade.rotation.x = PI / 2;
  for (const [z, l] of [[.12, .1], [.2, .14], [.28, .08]]) box(key, brass, .03, l, .05, 0, -.05 - l / 4, z);
  return (p) => {
    plate.position.z = 2.2 * (1 - span(p, 0, .26)); plate.rotation.y = .9 * (1 - span(p, 0, .26));
    screws.forEach(({ q, x, y, start }) => { const t = 1 - span(p, start, start + .26); q.position.set(x * (1 + t * 1.8), y * (1 + t * .15), .1 + t * 1.7); q.rotation.z = t * 11; });
    const l = 1 - span(p, .42, .64); lever.position.set(l * 1.2, .45 + l * .35, l * 2); lever.rotation.z = l * .8 - .55 * span(p, .86, .95) * (1 - span(p, .95, 1) * .5);
    const k = 1 - span(p, .58, .76); key.position.set(-k * .7, -.62 - k * .5, .05 + k * 1.9); key.rotation.z = k * -.5 + PI / 2 * span(p, .77, .88);
    g.rotation.y = mix(-.85, -.42, span(p, 0, .7)); g.rotation.x = .06;
  };
}

/* Cladding boards: a flat stack opens like a hand of cards, in finishes from the Tinong and Ella charts. */
function boards(g) {
  const core = std({ color: '#26272a', roughness: .8 }), W = 1.45, H = 2.75;
  const faces = [std({ color: '#1f3d8f', roughness: .3 }), std({ map: wood('#6a4a35', '#2b1a10'), roughness: .55 }), metal('#cf9a45', { roughness: .08, envMapIntensity: 1.1 }), std({ color: '#c8202c', roughness: .28 }),
    metal('#ffffff', { map: brushed('#b9bbbe'), roughness: .38 }), std({ color: '#f1efe8', roughness: .35 }), std({ map: wood('#b0663a', '#5b2b14'), roughness: .5 }), std({ color: '#137a4a', roughness: .28 }), std({ color: '#f6b81c', roughness: .3 })];
  const n = faces.length, list = faces.map((f, i) => {
    const pivot = group(g, 0, -1.75, (i - n / 2) * .1), b = group(pivot, 0, H / 2 + .25, 0);
    box(b, core, W, H, .034); box(b, f, W, H, .012, 0, 0, .023); box(b, metal('#b9bcc0'), W, H, .012, 0, 0, -.023);
    return { pivot, b, a: (i - (n - 1) / 2) * -.19 };
  });
  return (p) => {
    list.forEach(({ pivot, b, a }, i) => { const t = span(p, .1 + i * .02, .72 + i * .02); pivot.rotation.z = a * t; b.position.y = H / 2 + .25 + .16 * Math.sin(t * PI); });
    const f = span(p, 0, .8); g.rotation.set(mix(-1.05, -.12, f), mix(.5, -.3, f), mix(.35, 0, f)); g.position.y = mix(.35, -.1, f);
  };
}

/* Wall panels: fluted panels go up one after another until the wall is finished, then the light washes over it. */
function panels(g) {
  box(g, std({ color: '#cfc8bc', roughness: .95 }), 4.5, 3.1, .1, 0, 0, -.12); box(g, std({ color: '#8d8579', roughness: .9 }), 4.5, .1, 1.1, 0, -1.6, .4);
  const back = std({ color: '#2a1d15', roughness: .9 }), tones = ['#8a5a3a', '#7c4f32', '#94633f'].map((c) => std({ map: wood(c, '#3a2114'), roughness: .6 }));
  const n = 8, w = 4.4 / n, list = Array.from({ length: n }, (_, i) => {
    const q = group(g); box(q, back, w - .008, 3, .05);
    for (let k = 0; k < 4; k++) box(q, tones[(i + k) % 3], w / 4 - .05, 3, .13, -w / 2 + (k + .5) * w / 4, 0, .07);
    return { q, x: -2.2 + (i + .5) * w, start: .04 + i * .085 };
  });
  const lamp = new THREE.PointLight('#ffd9a8', 0, 9, 1.6); lamp.position.set(-.6, 1.9, 1.3); g.add(lamp);
  return (p) => {
    list.forEach(({ q, x, start }) => { const t = 1 - span(p, start, start + .24); q.position.set(x + t * 1.5, t * .35, t * 2); q.rotation.y = -t * .9; q.visible = t < .995; });
    lamp.intensity = 13 * span(p, .82, 1); g.rotation.y = mix(.55, .34, p); g.rotation.x = .08;
  };
}

/* Wrought iron: bars rise, the scrolls are drawn, and the double gate swings open. */
function iron(g) {
  const black = metal('#33353a', { roughness: .42, envMapIntensity: 1 }), gold = metal('#c2923a');
  const spiral = (x, y, r, dir, flip) => { const v = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * PI * 3.1, q = r * (1 - i / 60 * .86); v.push(new THREE.Vector3(x + dir * (Math.cos(a) * q - r), y + flip * Math.sin(a) * q, 0)); } return new THREE.CatmullRomCurve3(v); };
  const post = (x) => { box(g, black, .22, 3.3, .22, x, -.05, 0); mesh(g, new THREE.SphereGeometry(.17, 24, 16), gold, x, 1.76, 0); };
  post(-2.15); post(2.15);
  const bars = [], curls = [], cone = new THREE.ConeGeometry(.075, .26, 4), W = 1.95;
  const leaves = [1, -1].map((s) => {
    const q = group(g, -s * 2.02, 0, 0), at = (f) => s * W * f, top = (f) => 1 + .55 * Math.sin(f * PI / 2);
    for (const y of [-1.55, -.55, .35]) box(q, black, W, .08, .08, at(.5), y, 0);
    const arch = new THREE.CatmullRomCurve3([0, .25, .5, .75, 1].map((f) => new THREE.Vector3(at(f), top(f) - .16, 0))); mesh(q, new THREE.TubeGeometry(arch, 30, .045, 10), black);
    for (const f of [0, 1]) box(q, black, .1, top(f) + 1.5, .1, at(f), (top(f) - 1.62) / 2, 0);
    for (let i = 1; i < 6; i++) { const f = i / 6, len = top(f) + 1.55, b = group(q, at(f), 0, 0); box(b, black, .055, len, .055, 0, len / 2 - 1.55, 0); const c = mesh(b, cone, gold, 0, top(f) + .12, 0); c.rotation.y = PI / 4; bars.push({ b, start: .02 + i * .03 }); }
    for (const [cx, flip] of [[.27, 1], [.27, -1], [.76, 1], [.76, -1]]) for (const dir of [1, -1]) {
      const geo = new THREE.TubeGeometry(spiral(at(cx) + dir * .02, -.1, .19, -dir, flip), 90, .026, 8), m = mesh(q, geo, gold, 0, 0, .05); curls.push({ geo, total: geo.index.count, start: .3 + cx * .12 }); m.frustumCulled = false;
    }
    return { q, s };
  });
  return (p) => {
    bars.forEach(({ b, start }) => { const t = 1 - span(p, start, start + .3); b.position.y = -1.2 * t; b.scale.y = mix(.05, 1, 1 - t); });
    curls.forEach(({ geo, total, start }) => geo.setDrawRange(0, Math.floor(total * span(p, start, start + .28) / 3) * 3));
    leaves.forEach(({ q, s }) => { q.rotation.y = -s * 1.12 * span(p, .66, 1); });
    g.rotation.y = mix(-.5, -.2, p); g.rotation.x = .07;
  };
}

/* Electrical: the wall switch is pressed and the bulb comes on. */
function electrical(g) {
  const white = std({ color: '#ececea', roughness: .4 }), brass = metal('#b98d45'), black = std({ color: '#111113', roughness: .6 });
  const glow = new THREE.MeshStandardMaterial({ color: '#fff3dc', emissive: '#ffb45a', emissiveIntensity: 0, roughness: .15, transparent: true, opacity: .5, envMapIntensity: 1 });
  const wire = new THREE.MeshBasicMaterial({ color: '#4a3a28' });
  const bulb = group(g, .95, 2.6, 0), hang = group(bulb);
  mesh(hang, new THREE.CylinderGeometry(.03, .03, 1.7, 10), black, 0, -.85, 0); mesh(hang, new THREE.CylinderGeometry(.22, .27, .5, 32), black, 0, -1.85, 0);
  const lamp = group(hang, 0, -2.1, 0); mesh(lamp, new THREE.CylinderGeometry(.2, .2, .3, 28), brass, 0, 0, 0);
  for (let i = 0; i < 4; i++) { const t = mesh(lamp, new THREE.TorusGeometry(.205, .022, 8, 28), brass, 0, .1 - i * .07, 0); t.rotation.x = PI / 2; }
  const pts = [[.19, -.12], [.23, -.3], [.44, -.62], [.62, -.98], [.6, -1.3], [.38, -1.6], [.001, -1.7]], curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const shell = mesh(lamp, new THREE.LatheGeometry(curve.getPoints(40), 48), glow);
  const coil = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * PI * 12; coil.push(new THREE.Vector3(-.24 + i / 90 * .48, -.98 + Math.sin(a) * .06, Math.cos(a) * .06)); }
  mesh(lamp, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 180, .014, 6), wire); for (const s of [-1, 1]) { const m = mesh(lamp, new THREE.CylinderGeometry(.01, .01, .85, 6), wire, s * .17, -.56, 0); m.rotation.z = s * -.16; }
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTexture(256, 256, (c) => { const r = c.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,190,105,.85)'); r.addColorStop(.35, 'rgba(255,150,60,.28)'); r.addColorStop(1, 'rgba(255,130,40,0)'); c.fillStyle = r; c.fillRect(0, 0, 256, 256); }), transparent: true, opacity: 0, depthWrite: false }));
  halo.scale.set(5, 5, 1); halo.position.set(0, -1, -.3); lamp.add(halo);
  const light = new THREE.PointLight('#ffb96b', 0, 9, 1.5); light.position.set(0, -1, .3); lamp.add(light);
  const plate = group(g, -1.35, -.35, 0), rr = new THREE.Shape(), a = .72, r = .14;
  rr.moveTo(-a + r, -a); rr.lineTo(a - r, -a); rr.quadraticCurveTo(a, -a, a, -a + r); rr.lineTo(a, a - r); rr.quadraticCurveTo(a, a, a - r, a); rr.lineTo(-a + r, a); rr.quadraticCurveTo(-a, a, -a, a - r); rr.lineTo(-a, -a + r); rr.quadraticCurveTo(-a, -a, -a + r, -a);
  mesh(plate, new THREE.ExtrudeGeometry(rr, { depth: .1, bevelThickness: .03, bevelSize: .03, bevelSegments: 3 }), white); box(plate, std({ color: '#b5b5b2' }), .6, .92, .02, 0, 0, .135);
  const rocker = group(plate, 0, 0, .13); box(rocker, white, .54, .86, .1, 0, 0, .03); box(rocker, std({ color: '#ff6600' }), .14, .03, .02, 0, .27, .085);
  return (p) => {
    const d = 1 - span(p, 0, .42); hang.position.y = d * 1.9; hang.rotation.z = Math.sin(p * 15) * .13 * (1 - span(p, .1, .85));
    const l = 1 - span(p, .18, .5); lamp.position.y = -2.1 - l * .7; lamp.rotation.y = l * 9;
    const s = 1 - span(p, .08, .45); plate.position.x = -1.35 - s * 1.7; plate.rotation.y = s * -1.3;
    rocker.rotation.x = mix(.13, -.13, span(p, .62, .7));
    const on = span(p, .7, .82); glow.emissiveIntensity = on * 1.15; glow.opacity = mix(.42, .88, on); wire.color.set(on > .4 ? '#fff6df' : '#4a3a28'); halo.material.opacity = on; light.intensity = on * 16; shell.renderOrder = 1;
    g.rotation.y = mix(.45, .18, p);
  };
}

const SCENES = { aluminium: [aluminium, 11.6], accessories: [accessories, 11], boards: [boards, 12.4], panels: [panels, 11.8], iron: [iron, 11.6], electrical: [electrical, 11.2] };

export function mount(stages) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }), gl = renderer.domElement;
  renderer.setPixelRatio(1); renderer.setScissorTest(true);
  const env = studio(renderer);
  let W = 0, H = 0, raf = 0, last = 0, dead = false;
  const items = stages.map((stage) => {
    const [build, dist] = SCENES[stage.dataset.product], scene = new THREE.Scene(), g = group(scene), rig = build(g);
    scene.environment = env; const sun = new THREE.DirectionalLight('#fff', 1.5); sun.position.set(2.5, 5, 8); scene.add(sun);
    const tilt = new THREE.Group(); scene.add(tilt); tilt.add(g);
    const canvas = document.createElement('canvas'); canvas.className = 'p3d-canvas'; stage.append(canvas);
    return { stage, canvas, ctx: canvas.getContext('2d'), scene, tilt, rig, dist, camera: new THREE.PerspectiveCamera(24, 1, .1, 60), now: 0, target: 0, rate: 0, tx: 0, cx: 0, visible: false, dirty: true };
  });
  function draw(it) {
    const w = it.canvas.width, h = it.canvas.height; if (!w || dead) return;
    it.rig(it.now); it.tilt.rotation.y = it.cx * .22;
    renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); renderer.render(it.scene, it.camera);
    it.ctx.clearRect(0, 0, w, h); it.ctx.drawImage(gl, 0, H - h, w, h, 0, 0, w, h); it.dirty = false;
    it.stage.classList.add('is-3d');
  }
  function tick(t) {
    raf = 0; const dt = Math.min(.05, (t - last) / 1000 || .016), k = 1 - Math.exp(-8 * dt); last = t; let more = false;
    for (const it of items) {
      if (!it.visible) continue;
      const step = (it.target - it.now) * k; it.now += it.rate ? Math.sign(step) * Math.min(Math.abs(it.target - it.now), it.rate * dt) : step; it.cx += (it.tx - it.cx) * k;
      if (Math.abs(it.target - it.now) + Math.abs(it.tx - it.cx) > .0008) { draw(it); more = true; } else if (it.dirty) draw(it);
    }
    if (more) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const resize = () => {
    const r = Math.min(innerWidth < 900 ? 1.75 : 2, devicePixelRatio);
    const size = items.map(({ stage }) => [Math.round(stage.clientWidth * r), Math.round(stage.clientHeight * r)]);
    const w = Math.max(...size.map((s) => s[0])), h = Math.max(...size.map((s) => s[1])); if (!w || !h) return;
    if (w !== W || h !== H) { W = w; H = h; renderer.setSize(W, H, false); }
    items.forEach((it, i) => {
      [it.canvas.width, it.canvas.height] = size[i]; const { camera } = it; camera.aspect = size[i][0] / size[i][1];
      const d = it.dist * Math.max(1, 1.3 / camera.aspect); camera.position.set(0, d * .1, d); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); it.dirty = true;
    });
    wake();
  };
  const ro = new ResizeObserver(resize); stages.forEach((s) => ro.observe(s)); resize();
  const io = new IntersectionObserver((es) => { es.forEach((e) => { items.find((i) => i.stage === e.target).visible = e.isIntersecting; }); wake(); }, { rootMargin: '80px' });
  stages.forEach((s) => io.observe(s));
  gl.addEventListener('webglcontextlost', () => { dead = true; items.forEach((it) => { it.stage.classList.remove('is-3d'); it.canvas.remove(); }); });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) items.forEach((it) => {
    const card = it.stage.closest('.prod') || it.stage;
    card.addEventListener('pointermove', (e) => { const b = card.getBoundingClientRect(); it.tx = (e.clientX - b.left) / b.width * 2 - 1; wake(); }, { passive: true });
    card.addEventListener('pointerleave', () => { it.tx = 0; wake(); });
  });
  return {
    // follow the page scroll
    progress(i, p) { items[i].rate = 0; items[i].target = clamp01(p); wake(); },
    // play through by itself (swipe cards on phones)
    play(i) { items.forEach((it, k) => { if (k === i) { it.rate = .5; it.target = 1; } }); wake(); },
  };
}
