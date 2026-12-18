// 1914 lab, device "grating": why an ordinary grating is far too coarse for X-rays and a crystal is not (the film's C09 slits and colours,
// C11 the scale 0.01 nm against 0.1 nm, C24 the length axis).  The reader picks a ruled grating (its line density from a range chosen for
// illustration) or a row of atoms, and visible light or X-rays; the page gives the first bright direction and how far off the beam it lands.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py, section 2).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, css, zh, num, sci, ang, clamp, mesh, std, basic, label, segs, R2D } from "./kit.js";

const G = P.grating;
const [LMIN, LMAX] = G.lines_per_mm_range, [VMIN, VMAX] = G.visible_nm;
function physics(s) {
  const lpm = clamp(+s.lpm || LMIN, 1, 1e6), nm = clamp(+s.nm || 500, 1, 1e6);
  const row = s.what === "row", xray = s.light === "xray";
  const d = row ? G.a_order_cm : 0.1 / lpm;                       // cm
  const lam = xray ? G.lambda_xray_cm : nm * 1e-7;                // cm
  const th1 = lam <= d ? Math.asin(lam / d) : NaN;                // rad
  return { lpm, nm, row, xray, d, lam, th1, nmax: Math.floor(d / lam + 1e-9), x1: G.screen_m * Math.tan(th1) };
}
// a visible wavelength as a screen colour (DRAWN: a screen cannot show a spectral colour)
function nmColor(nm) {
  let r = 0, g = 0, b = 0;
  if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
  return new THREE.Color(clamp(r, 0, 1), clamp(g, 0, 1), clamp(b, 0, 1));
}
function len(m) {
  if (!Number.isFinite(m)) return "–";
  if (m < 1e-3) return num(m * 1e6, m < 1e-5 ? 1 : 0) + zh(" 微米", " µm");
  if (m < 0.1) return num(m * 1e3, m < 1e-2 ? 1 : 0) + zh(" 毫米", " mm");
  return num(m * 100, 0) + zh(" 厘米", " cm");
}

export default {
  id: "1914-grating",
  title: { zh: "光栅：普通光栅对 X 射线太粗，晶体正合适", en: "The grating: far too coarse for X-rays, a crystal just right" },
  view: { pos: [-2.5, 3.2, 13], target: [2.2, 0, 0], fov: 32, min: 5, max: 32, half: [6.6, 4.2] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <g fill="#b8913f"><rect x="150" y="30" width="10" height="20"/><rect x="150" y="60" width="10" height="20"/><rect x="150" y="90" width="10" height="20"/><rect x="150" y="130" width="10" height="20"/><rect x="150" y="160" width="10" height="20"/><rect x="150" y="190" width="10" height="20"/></g>
    <path d="M20 120 q10 -14 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#b9a6ff"/>
    <g stroke="#e3c16a"><line x1="160" y1="120" x2="370" y2="120"/><line x1="160" y1="120" x2="370" y2="40"/><line x1="160" y1="120" x2="370" y2="200"/></g>
    <rect x="370" y="20" width="8" height="200" fill="#cfc8b8" stroke="none"/></svg>`,
  controls: [
    { type: "seg", id: "what", label: { zh: "让光通过", en: "Send the light through" }, value: "ruled",
      options: [{ v: "ruled", label: { zh: "普通刻线光栅", en: "a ruled grating" } }, { v: "row", label: { zh: "一排原子（晶体）", en: "a row of atoms (crystal)" } }] },
    { type: "slider", id: "lpm", label: { zh: "刻线光栅每毫米几道线（示意范围，非论文数据）", en: "Ruled grating, lines per mm (illustrative range, not from the paper)" },
      min: LMIN, max: LMAX, step: 10, value: 1000, fmt: (v) => num(v, 0) },
    { type: "seg", id: "light", label: { zh: "什么光", en: "Which light" }, value: "xray",
      options: [{ v: "vis", label: { zh: "可见光", en: "visible light" } }, { v: "xray", label: { zh: "X 射线（10⁻⁹ 厘米）", en: "X-rays (10⁻⁹ cm)" } }] },
    { type: "slider", id: "nm", label: { zh: "可见光的波长", en: "Wavelength of the visible light" }, min: VMIN, max: VMAX, step: 5, value: 500, fmt: (v) => v + zh(" 纳米", " nm") },
  ],
  readouts: [
    { id: "first", label: { zh: "第一级亮纹偏开射线的角度", en: "First bright order, off the beam by" }, cls: "gold" },
    { id: "screen", label: { zh: "在 1 米外的屏上，离中心", en: "On a screen 1 m away, from the centre" } },
    { id: "ratio", label: { zh: "缝距是波长的几倍", en: "Spacing ÷ wavelength" } },
    { id: "d", label: { zh: "缝距（原子那一排是间距的量级）", en: "Spacing (for atoms, the order of it)" } },
    { id: "lam", label: { zh: "波长（X 射线是 1912 年的量级）", en: "Wavelength (X-rays: the 1912 order)" } },
  ],
  read(s) {
    const ph = physics(s);
    const first = Number.isFinite(ph.th1) ? ang(ph.th1 * R2D) : zh("没有（波长比缝距长）", "none (wavelength > spacing)");
    const r = ph.d / ph.lam;
    const ratio = r >= 1000 ? zh(`约 ${sci(r, 1)} 倍，太粗`, `about ${sci(r, 1)}: too coarse`)
      : r >= 1 ? zh(`${num(r, r < 10 ? 2 : 0)} 倍${r <= 30 ? "，正合适" : ""}`, `${num(r, r < 10 ? 2 : 0)}${r <= 30 ? ": just right" : ""}`)
      : zh(`${num(r, 4)} 倍，缝太密`, `${num(r, 4)}: too fine`);
    const d = ph.row ? zh("约 10⁻⁸ 厘米", "about 10⁻⁸ cm")
      : zh(`${sci(ph.d, 1)} 厘米`, `${sci(ph.d, 1)} cm`);
    const lam = ph.xray ? zh("约 10⁻⁹ 厘米", "about 10⁻⁹ cm")
      : zh(`${ph.nm} 纳米`, `${ph.nm} nm`);
    return { first, screen: Number.isFinite(ph.th1) ? (ph.th1 > 1.2 ? zh("太远，屏接不住", "off the screen") : len(ph.x1)) : "–", ratio, d, lam };
  },
  foot: {
    zh: "条件：缝距 × sin(角度) = 整数 × 波长，光垂直射到光栅上（今天课本的写法，就是片中说的“路程差正好是整数个波长”）。X 射线波长约 10⁻⁹ 厘米、晶体里原子间距约 10⁻⁸ 厘米：Friedrich, Knipping, Laue 1912 第 304 页。可见光 380 到 700 纳米：NASA。普通光栅每毫米 100 到 2000 道线，是本页为了示意选的范围，不是论文里的数，也不是 1912 年的数：当时刻线光栅的缝距，没有找到印出来的出处。在这个范围里，10⁻⁹ 厘米的 X 射线第一级只偏 0.2 到 4 角秒。只算一维：真正的晶体是三维的点阵，见“点阵”那一页。缝的个数和波的样子是示意，亮纹的粗细和颜色也是，角度小到看不出来时，亮纹就画在直射的光上。",
    en: "Condition: spacing × sin(angle) = whole number × wavelength, the light square onto the grating (today's textbook form of the film's 'a whole number of wavelengths'). X-rays about 10⁻⁹ cm and an atom spacing in crystals about 10⁻⁸ cm: Friedrich, Knipping, Laue 1912, p. 304. Visible light 380–700 nm: NASA. 100 to 2000 lines per mm for an ordinary grating is a range chosen for illustration, not from the paper and not a 1912 number: no printed source for the spacing of the ruled gratings of the time was found. Across it, X-rays of 10⁻⁹ cm turn their first order only 0.2 to 4 seconds of arc off the beam. One dimension only: a real crystal is a three-dimensional lattice, see the 'lattice' page. The number of slits, the waves, the width and colour of the bright lines are drawn; an angle too small to see is drawn on top of the straight beam.",
  },

  create(ctx) {
    const { scene } = ctx;
    const NS = 15, SP = 0.36, SX = 8.0;
    // the grating: bars with gaps (ruled) or a row of balls (atoms), in the plane x = 0; the light comes from -x
    const bars = new THREE.Group(); scene.add(bars);
    const barM = std({ color: COL.BRASS, metalness: 0.5, roughness: 0.4 });
    for (let i = 0; i <= NS; i++) bars.add(mesh(new THREE.BoxGeometry(0.12, SP * 0.62, 1.6), barM, 0, (i - NS / 2) * SP, 0));
    const atoms = new THREE.Group(); scene.add(atoms);
    const atM = std({ color: COL.CHALK, roughness: 0.4, emissive: 0x3a3020 });
    for (let i = 0; i <= NS; i++) atoms.add(mesh(new THREE.SphereGeometry(0.09, 16, 12), atM, 0, (i - NS / 2) * SP, 0));
    // the screen
    scene.add(mesh(new THREE.BoxGeometry(0.08, 8.2, 2.6), std({ color: COL.FILM, roughness: 0.8 }), SX + 0.05, 0, 0));
    // the incoming wave: a few wave lines (drawn wavelength)
    const NW = 5, WP = 120, waveG = [];
    const waveM = new THREE.LineBasicMaterial({ color: COL.WAVE, transparent: true, opacity: 0.8 });
    for (let j = 0; j < NW; j++) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * WP), 3)); const l = new THREE.Line(g, waveM); l.frustumCulled = false; scene.add(l); waveG.push(g); }
    // the outgoing orders: lines to the screen, and bright marks on it
    const NO = 23, ord = segs(NO, COL.GOLD, 0.7);
    scene.add(ord);
    const markM = basic(COL.GOLD, 0.95, true), marks = [];
    for (let i = 0; i < NO; i++) { const m = mesh(new THREE.BoxGeometry(0.03, 0.08, 1.6), markM); m.position.x = SX - 0.01; scene.add(m); marks.push(m); }
    const lFirst = label("", COL.GOLD, 0.36); scene.add(lFirst);
    const lNote = label("", COL.CHALK, 0.3); lNote.position.set(SX - 2.2, -4.0, 0); scene.add(lNote);
    const lD = label("", COL.CHALK, 0.32); lD.position.set(0, NS / 2 * SP + 0.55, 0); scene.add(lD);
    let key = "";
    return {
      update(dt, t, s) {
        const ph = physics(s);
        bars.visible = !ph.row; atoms.visible = ph.row;
        const col = ph.xray ? new THREE.Color(COL.BEAM) : nmColor(ph.nm);
        waveM.color.copy(col); markM.color.copy(col); ord.material.color.copy(col);
        // drawn wavelength: X-rays short, visible long (not to scale)
        const wl = ph.xray ? 0.22 : 0.45 + 0.6 * (ph.nm - VMIN) / (VMAX - VMIN);
        waveG.forEach((g, j) => { const a = g.attributes.position, y0 = (j - (NW - 1) / 2) * 0.95;
          for (let i = 0; i < WP; i++) { const x = -6 + 6 * i / (WP - 1); a.setXYZ(i, x, y0 + 0.14 * Math.sin(2 * Math.PI * (x / wl) - 4 * t), 0); } a.needsUpdate = true; });
        const k = `${s.what}|${ph.lpm}|${s.light}|${ph.nm}`;
        if (k !== key) {
          key = k;
          const list = [], ys = [];
          const add = (th) => { const y = SX * Math.tan(th); if (Math.abs(y) < 4.0) { list.push([[0, 0, 0], [SX, y, 0]]); ys.push(y); } };
          add(0);
          if (Number.isFinite(ph.th1)) for (let n = 1; n <= Math.min(ph.nmax, (NO - 1) / 2); n++) { const th = Math.asin(n * ph.lam / ph.d); add(th); add(-th); }
          ord.set(list); marks.forEach((m, i) => { m.visible = i < ys.length; if (m.visible) m.position.y = ys[i]; });
          const tiny = Number.isFinite(ph.th1) && ph.th1 * R2D < 0.5;
          lFirst.set(Number.isFinite(ph.th1) ? zh("第一级 ", "1st order ") + ang(ph.th1 * R2D) : zh("没有第一级", "no first order"));
          lFirst.position.set(SX - 1.6, Number.isFinite(ph.th1) && !tiny ? clamp(SX * Math.tan(ph.th1), -3.5, 3.5) + 0.35 : 0.55, 0);
          lNote.set(tiny ? zh("偏得太小，和直射的光叠在一起", "too small to see: on top of the straight beam") : "");
          lD.set(ph.row ? zh("原子间距 ≈ 10⁻⁸ 厘米", "atom spacing ≈ 10⁻⁸ cm") : zh(`缝距 ${sci(ph.d, 1)} 厘米（画得不按比例）`, `spacing ${sci(ph.d, 1)} cm (not to scale)`));
        }
      },
    };
  },
};
