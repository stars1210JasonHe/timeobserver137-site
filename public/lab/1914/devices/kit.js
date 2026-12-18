// 1914 lab: shared pieces for the devices (not a device itself).  Look as in the episode's clips: dark ground, chalk, gold; the X-ray beam
// and the rays violet, lead grey, brass, the copper sulphate crystal blue, zinc blue-grey and sulphur yellow, the plate dark brown.
import { THREE, LANG } from "../lab.js";

export const COL = { CHALK: 0xede6d6, GOLD: 0xe3c16a, BEAM: 0xc9b4ff, RAY: 0xd9ccff, WAVE: 0xb9a6ff, LEAD: 0x34363b, BRASS: 0xb8913f,
  CUSO4: 0x2f74d6, ZN: 0x9fb6cf, S: 0xe8c547, PLATE: 0x3a342e, FILM: 0xcfc8b8, DIM: 0x5f5b53, TEAL: 0x56d6ea, RED: 0xee5a4a,
  GLASS: 0xd8e6ee, DARK: 0x2c2d33, CU: 0xc07a48 };
export const css = (c) => "#" + c.toString(16).padStart(6, "0");
export const zh = (a, b) => (LANG === "zh" ? a : b);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const num = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString(LANG === "zh" ? "zh-CN" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "–");
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
// a number in powers of ten: 1.93 × 10⁻⁹
export function sci(x, d = 2) {
  if (!Number.isFinite(x) || x === 0) return String(x);
  let e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e;
  if (Math.abs(+m.toFixed(d)) >= 10) { e += 1; m /= 10; }
  return `${m.toFixed(d)} × 10${String(e).split("").map((c) => SUP[c]).join("")}`;
}
// an angle in degrees as degrees, minutes or seconds of arc, whichever reads best
export function ang(dg) {
  if (!Number.isFinite(dg)) return "–";
  const s = dg * 3600;
  if (s < 60) return num(s, s < 1 ? 2 : s < 10 ? 1 : 0) + zh(" 角秒", "″");
  if (dg < 1) return num(dg * 60, 1) + zh(" 角分", "′");
  return num(dg, dg < 10 ? 2 : 1) + "°";
}
export const D2R = Math.PI / 180, R2D = 180 / Math.PI;
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const std = (o) => new THREE.MeshStandardMaterial(o);
export const leadMat = () => std({ color: COL.LEAD, metalness: 0.2, roughness: 0.8 });
export const brassMat = () => std({ color: COL.BRASS, metalness: 0.55, roughness: 0.4 });
export const darkMat = () => std({ color: COL.DARK, roughness: 0.9 });
export const glassMat = (op = 0.16) => new THREE.MeshStandardMaterial({ color: COL.GLASS, transparent: true, opacity: op, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
export const basic = (col, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add),
  blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide });

let DISC = null;
function disc() {
  if (DISC) return DISC;
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.4, "rgba(255,255,255,0.45)"); grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64); DISC = new THREE.CanvasTexture(c); DISC.colorSpace = THREE.SRGBColorSpace; return DISC;
}
export function glow(col, s, op = 1) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: disc(), color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.scale.setScalar(s); return sp;
}
// a short text label on a sprite that faces the camera; set(text) redraws it
export function label(text, col = COL.CHALK, h = 0.26) {
  const c = document.createElement("canvas"); const g = c.getContext("2d"); const px = 64;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false })); sp.renderOrder = 20;
  let last = null;
  sp.set = (t, cc = col) => {
    if (t === last) return sp; last = t;
    const font = `${px}px Georgia, 'Times New Roman', 'Songti SC', 'SimSun', serif`;
    g.font = font; const w = Math.ceil(g.measureText(t).width) + 16;
    c.width = Math.max(w, 2); c.height = px + 20; g.font = font; g.fillStyle = css(cc); g.textBaseline = "middle"; g.fillText(t, 8, c.height / 2 + 2);
    sp.material.map?.dispose(); const nt = new THREE.CanvasTexture(c); nt.colorSpace = THREE.SRGBColorSpace; sp.material.map = nt; sp.material.needsUpdate = true;
    sp.scale.set(h * c.width / c.height, h, 1); return sp;
  };
  return sp.set(text);
}
// a flat panel carrying a canvas the device redraws; draw(fn(g, w, h)) then the texture updates
export function panel(w, h, px = 512) {
  const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  m.draw = (fn) => { fn(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; };
  return m;
}
// a thin rod from a to b; set(a, b) moves it
const UP = new THREE.Vector3(0, 1, 0);
export function rod(mat, r = 0.02, seg = 8) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, seg, 1, false), mat); m.frustumCulled = false;
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), d = new THREE.Vector3();
  m.set = (a, b) => {
    va.fromArray(a); vb.fromArray(b); d.subVectors(vb, va); const L = d.length();
    m.visible = L > 1e-4; if (!m.visible) return m;
    m.position.copy(va).addScaledVector(d, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); return m;
  };
  return m;
}
// many line segments from a fixed pool; set(list of [a, b]) rewrites them
export function segs(n, col, op = 1, add = true) {
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6 * n), 3));
  const mat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
  const l = new THREE.LineSegments(g, mat); l.frustumCulled = false;
  l.set = (list) => { const a = g.attributes.position; const k = Math.min(n, list.length);
    for (let i = 0; i < k; i++) { const [p, q] = list[i]; a.setXYZ(2 * i, p[0], p[1], p[2]); a.setXYZ(2 * i + 1, q[0], q[1], q[2]); }
    g.setDrawRange(0, 2 * k); a.needsUpdate = true; return l; };
  return l;
}
// a pool of flat discs (spots on a plate) facing +normal; put(list of [x, y, z, r, opacity]) — one material, so opacity is shared: the darkest wins
export function discs(n, col, normal = [0, 0, 1], seg = 18) {
  const geo = new THREE.CircleGeometry(1, seg); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...normal));
  const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1, depthWrite: false, side: THREE.DoubleSide });
  const I = new THREE.InstancedMesh(geo, mat, n); I.frustumCulled = false; I.renderOrder = 5;
  const M4 = new THREE.Matrix4(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();
  I.put = (list, op = 1) => { const k = Math.min(n, list.length);
    for (let i = 0; i < k; i++) { const [x, y, z, r] = list[i]; P3.set(x, y, z); S3.set(r, r, r); M4.compose(P3, q, S3); I.setMatrixAt(i, M4); }
    I.count = k; I.instanceMatrix.needsUpdate = true; mat.opacity = clamp(op, 0, 1); I.visible = op > 0.003 && k > 0; };
  return I;
}
// a cone of rays with its apex at the origin round a unit axis, half-angle th (rad), length len: a ring of lines and a faint surface.
// set(axis [x,y,z], th, len, visible)
export function rayCone(col, n = 48, op = 0.55) {
  const g = new THREE.Group();
  const lines = segs(n + 1, col, op);
  const ringG = new THREE.BufferGeometry(); ringG.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * (n + 1)), 3));
  const ring = new THREE.Line(ringG, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: Math.min(1, op * 1.6), depthWrite: false, blending: THREE.AdditiveBlending }));
  ring.frustumCulled = false;
  const surf = new THREE.Mesh(new THREE.ConeGeometry(1, 1, n, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  surf.frustumCulled = false;
  g.add(lines); g.add(ring); g.add(surf);
  const ax = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), tmp = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  g.set = (axis, th, len, vis = true) => {
    g.visible = vis && Number.isFinite(th); if (!g.visible) return g;
    ax.fromArray(axis).normalize(); tmp.set(Math.abs(ax.x) < 0.9 ? 1 : 0, Math.abs(ax.x) < 0.9 ? 0 : 1, 0); u.crossVectors(ax, tmp).normalize(); v.crossVectors(ax, u);
    const c = Math.cos(th), s = Math.sin(th), list = [], ra = ringG.attributes.position;
    for (let i = 0; i <= n; i++) { const p = (2 * Math.PI * i) / n; const d = [len * (c * ax.x + s * (Math.cos(p) * u.x + Math.sin(p) * v.x)), len * (c * ax.y + s * (Math.cos(p) * u.y + Math.sin(p) * v.y)), len * (c * ax.z + s * (Math.cos(p) * u.z + Math.sin(p) * v.z))];
      if (i % 4 === 0) list.push([[0, 0, 0], d]); ra.setXYZ(i, d[0], d[1], d[2]); }
    lines.set(list); ra.needsUpdate = true;
    // the surface: a cone geometry of height 1 along +y with its apex at +0.5; put the apex at the origin, opening along the axis
    const h = len * Math.abs(c), r = len * s;
    surf.visible = h > 1e-3 && r > 1e-3;
    if (surf.visible) { surf.scale.set(r, h, r); surf.quaternion.setFromUnitVectors(Y, tmp.copy(ax).multiplyScalar(c >= 0 ? -1 : 1)); surf.position.copy(ax).multiplyScalar(c * len / 2); }
    return g;
  };
  return g;
}
