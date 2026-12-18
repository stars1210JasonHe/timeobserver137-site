// 1914 lab, device "lattice": Laue's three conditions (the film's C04 lattice in a wave with a plate behind it, C10 the rows of atoms,
// C12 the cones round one row, C13 three rows and eq. (13), C14 a band of wavelengths).  The reader sets the wavelength (as a fraction of the
// spacing) or takes Laue's band of 1912, and three whole numbers; the page draws the three cones and where they meet, and the spots on a plate.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py, section 3).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, clamp, mesh, std, basic, label, discs, rayCone, segs, R2D } from "./kit.js";

const L = P.lattice, [B0, B1] = L.band_over_a, TOL = L.near_tolerance, NMAX = L.n_max, HM = L.h_max;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const need = (h) => (2 * h[2]) / (h[0] * h[0] + h[1] * h[1] + h[2] * h[2]);          // eq. (13)
const dirOf = (h) => { const v = need(h); return [h[0] * v, h[1] * v, 1 - h[2] * v]; };   // (alpha, beta, gamma)
// every direction (primitive h) with |h1|, |h2|, h3 up to 6
const PRIM = [];
for (let a = -HM; a <= HM; a++) for (let b = -HM; b <= HM; b++) for (let c = 1; c <= HM; c++) if (gcd(gcd(a, b), c) === 1) PRIM.push([a, b, c]);
// which order n lights a direction: one wavelength within TOL, or anything in the band
function litN(h, lam, band) {
  const v = need(h);
  for (let n = 1; n <= NMAX; n++) { const w = v / n; if (band ? w >= B0 && w <= B1 : Math.abs(lam - w) <= TOL * w) return n; }
  return 0;
}
function physics(s) {
  const lam = clamp(+s.lam || 0, 1e-4, 1e3), h = [Math.round(+s.h1 || 0), Math.round(+s.h2 || 0), Math.max(1, Math.round(+s.h3 || 1))], band = s.mode === "band";
  const ca = h[0] * lam, cb = h[1] * lam, cg = 1 - h[2] * lam;                     // eq. (8) with this wavelength
  const xy = ca * ca + cb * cb <= 1 ? Math.sqrt(1 - ca * ca - cb * cb) : NaN;         // where the x and y cones meet (forward)
  const g = gcd(gcd(h[0], h[1]), h[2]), hp = h.map((x) => x / g);
  return { lam, h, band, ca, cb, cg, xy, g, hp, v: need(h), n: litN(hp, lam, band), th: Math.acos(1 - h[2] * need(h)) * R2D };
}
// the plate behind (DRAWN distance): a direction reaches it if it lands inside the square
const PX = 6.2, PH = 4.2;
const onPlate = (d) => { if (d[2] <= 0.05) return null; const y = PX * d[1] / d[2], z = -PX * d[0] / d[2]; return Math.abs(y) < PH && Math.abs(z) < PH ? [PX - 0.012, y, z] : null; };
const fmtA = (c) => (Math.abs(c) <= 1 ? num(Math.acos(c) * R2D, 1) + "°" : zh("没有", "none"));

export default {
  id: "1914-lattice",
  title: { zh: "劳厄的三个条件：三套圆锥交在一条线上", en: "Laue's three conditions: three sets of cones meeting in one line" },
  view: { pos: [-7.5, 5.0, 14.0], target: [1.4, 0, 0], fov: 32, min: 5, max: 36, half: [7.8, 5.0] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <g fill="#ede6d6">${[0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => `<circle cx="${70 + 26 * i}" cy="${80 + 26 * j}" r="5"/>`).join("")).join("")}</g>
    <line x1="10" y1="119" x2="110" y2="119" stroke="#c9b4ff" stroke-width="3"/>
    <path d="M110 119 L330 50 M110 119 L330 188" stroke="#c9b4ff" stroke-opacity="0.6"/>
    <path d="M110 119 L320 40 M110 119 L340 90" stroke="#56d6ea" stroke-opacity="0.6"/>
    <path d="M110 119 L300 60 M110 119 L345 130" stroke="#e3c16a" stroke-opacity="0.6"/>
    <rect x="340" y="20" width="10" height="200" fill="#cfc8b8" stroke="none"/><circle cx="345" cy="70" r="5" fill="#2c2d33"/></svg>`,
  controls: [
    { type: "seg", id: "mode", label: { zh: "X 射线", en: "X-rays" }, value: "one",
      options: [{ v: "one", label: { zh: "只有一个波长", en: "one wavelength" } }, { v: "band", label: { zh: "一整段（劳厄 0.038a 到 0.15a）", en: "a band (Laue's 0.038a to 0.15a)" } }] },
    { type: "slider", id: "lam", label: { zh: "波长 ÷ 原子间距 a（只有一个波长时）", en: "Wavelength ÷ spacing a (one wavelength)" }, min: 0.02, max: 0.2, step: 0.0005, value: 0.0571, fmt: (v) => num(v, 4) },
    { type: "slider", id: "h1", label: { zh: "整数 h₁（横着的 x 排）", en: "Whole number h₁ (row x, across the beam)" }, min: -HM, max: HM, step: 1, value: 3, fmt: (v) => String(v) },
    { type: "slider", id: "h2", label: { zh: "整数 h₂（横着的 y 排）", en: "Whole number h₂ (row y, across the beam)" }, min: -HM, max: HM, step: 1, value: 5, fmt: (v) => String(v) },
    { type: "slider", id: "h3", label: { zh: "整数 h₃（顺着射线的 z 排）", en: "Whole number h₃ (row z, along the beam)" }, min: 1, max: HM, step: 1, value: 1, fmt: (v) => String(v) },
  ],
  readouts: [
    { id: "meet", label: { zh: "三个圆锥交到一起了吗", en: "Do the three cones meet?" }, cls: "gold" },
    { id: "need", label: { zh: "这个方向要的波长 ÷ a", en: "Wavelength ÷ a this direction needs" } },
    { id: "cones", label: { zh: "圆锥和各自那一排的夹角：x · y · 射线", en: "Each cone's angle to its row: x · y · beam" } },
    { id: "spots", label: { zh: "后面底片上的斑点", en: "Spots on the plate behind" } },
  ],
  read(s) {
    const ph = physics(s), v = ph.v;
    const orders = [2, 3, 4].map((n) => num(v / n, 4)).join(", ");
    const needS = ph.g > 1 ? zh(`${num(v, 4)}（就是 (${ph.hp.join(",")}) 那个方向的第 ${ph.g} 级）`, `${num(v, 4)} (the order ${ph.g} of the direction (${ph.hp.join(",")}))`)
      : zh(`${num(v, 4)}，同一方向也可以是 ${orders} ……`, `${num(v, 4)}; the same direction also takes ${orders} …`);
    let meet;
    if (ph.band) {
      meet = ph.n ? zh(`交上了：这一段里有 ${num(need(ph.hp) / ph.n, 4)} a，在偏开射线 ${num(ph.th, 1)}° 处打出斑点`, `yes: the band holds ${num(need(ph.hp) / ph.n, 4)} a, a spot ${num(ph.th, 1)}° off the beam`)
        : zh(`没有：这一段里没有它要的波长（${num(need(ph.hp), 4)} a 或它除以整数）`, `no: the band holds none of its wavelengths (${num(need(ph.hp), 4)} a or that over a whole number)`);
    } else if (ph.n) {
      meet = zh(`交上了：斑点偏开射线 ${num(ph.th, 1)}°`, `yes: a spot ${num(ph.th, 1)}° off the beam`);
    } else if (!Number.isFinite(ph.xy)) {
      meet = zh("x 和 y 两个圆锥根本不相交", "the x and y cones do not even meet");
    } else {
      const t2 = Math.acos(ph.xy) * R2D, tz = Math.abs(ph.cg) <= 1 ? Math.acos(ph.cg) * R2D : NaN;
      meet = Number.isFinite(tz) ? zh(`没有：x、y 圆锥的交线偏开 ${num(t2, 1)}°，射线方向的圆锥在 ${num(tz, 1)}°，差 ${num(Math.abs(t2 - tz), 1)}°`, `no: the x and y cones meet ${num(t2, 1)}° off the beam, the beam's cone is at ${num(tz, 1)}°, ${num(Math.abs(t2 - tz), 1)}° apart`)
        : zh("没有：射线方向那一排没有圆锥", "no: the row along the beam has no cone");
    }
    const cnt = PRIM.filter((h) => litN(h, ph.lam, ph.band) && onPlate(dirOf(h))).length;
    const spots = ph.band ? zh(`${cnt} 个（一整段波长，很多）`, `${cnt} (a whole band: many)`) : zh(`${cnt} 个（只有一个波长，很少）`, `${cnt} (one wavelength: few)`);
    return { meet, need: needS, cones: `${fmtA(ph.ca)} · ${fmtA(ph.cb)} · ${fmtA(ph.cg)}`, spots };
  },
  foot: {
    zh: "三个条件：Friedrich, Knipping, Laue 1912 第 308 页第 (8) 式，射线沿第三个轴时写成 a α = h₁ λ，a β = h₂ λ，a (1 − γ) = h₃ λ（α，β，γ 是出去的射线和三个轴夹角的余弦。论文的一般式里带着入射方向的三个余弦）。再加上 α² + β² + γ² = 1，就得到 λ / a = 2 h₃ / (h₁² + h₂² + h₃²)：Laue 1912 第二篇第 366 页第 (13) 式。h₁ = 0 时不是圆锥，是垂直于那一排的平面。h₁ 是负数时圆锥朝另一边开。(2h₁, 2h₂, 2h₃) 是同一个方向，波长减半，所以一个方向可以有 λ，λ/2，λ/3 ……。只有一个波长时，一个方向同时满足三个条件“只是例外”（第 307 页）。页面上差 1 % 以内就算交上（本页选的界限，论文没给数），也数到第 6 级。一整段 0.038a 到 0.15a：第 309 页（a = 3.38 × 10⁻⁸ 厘米时是 1.3 × 10⁻⁹ 到 5.2 × 10⁻⁹ 厘米。0.15 × 3.38 是 5.07，论文印的是 5.2，照印的写）。X 射线管发出一整段波长是今天的说法。1912 年劳厄把主射线看作脉冲，斑点的周期性射线来自管子还是来自晶体里的荧光，他没有定。点阵是简单立方，射线沿立方体的一条边。原子和圆锥的长短是示意，底片的距离也是。",
    en: "The three conditions: Friedrich, Knipping, Laue 1912, p. 308, eq. (8), written for the beam along the third axis: a α = h₁ λ, a β = h₂ λ, a (1 − γ) = h₃ λ (α, β, γ the cosines of the outgoing ray's angles to the three axes; the paper's general form carries the incident direction's cosines too). With α² + β² + γ² = 1 this gives λ / a = 2 h₃ / (h₁² + h₂² + h₃²): Laue 1912, second paper, p. 366, eq. (13). h₁ = 0 is not a cone but the plane across the row; a negative h₁ opens the cone the other way. (2h₁, 2h₂, 2h₃) is the same direction at half the wavelength, so one direction takes λ, λ/2, λ/3, …. With one wavelength a direction meets all three conditions 'only in exceptional cases' (p. 307); the page counts a meeting within 1 % (a limit chosen here; the paper gives no number) and orders up to 6. The band 0.038a to 0.15a: p. 309 (with a = 3.38 × 10⁻⁸ cm, 1.3 × 10⁻⁹ to 5.2 × 10⁻⁹ cm; 0.15 × 3.38 is 5.07, the paper prints 5.2, kept as printed). That the tube gives a whole band of wavelengths is today's view; in 1912 Laue took the primary rays to be pulses and left open whether the periodic rays of the spots came from the tube or from fluorescence in the crystal. A simple cubic lattice with the beam along a cube edge; the atoms, the cones' length and the plate's distance are drawn.",
  },

  create(ctx) {
    const { scene } = ctx;
    // Laue's axes -> world: z (the beam) -> +X, y -> +Y, x -> -Z
    const W = (a, b, c) => [c, b, -a];
    const N = [3, 4, 5][ctx.tier] ?? 4, SP = 0.42, o = (N - 1) / 2;
    const atG = new THREE.SphereGeometry(0.07, 12, 10), atM = std({ color: COL.CHALK, roughness: 0.4, emissive: 0x3a3020 });
    const atoms = new THREE.InstancedMesh(atG, atM, N * N * N); let k = 0; const M4 = new THREE.Matrix4();
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) { M4.makeTranslation(...W((i - o) * SP, (j - o) * SP, (l - o) * SP)); atoms.setMatrixAt(k++, M4); }
    scene.add(atoms);
    // the three rows through the centre, in the cones' colours
    const CX = COL.TEAL, CY = COL.GOLD, CZ = COL.BEAM;
    const rowLine = (dir, col) => { const l = segs(1, col, 0.9, false); l.set([[dir.map((x) => -x * (o + 0.6) * SP), dir.map((x) => x * (o + 0.6) * SP)]]); scene.add(l); };
    rowLine(W(1, 0, 0), CX); rowLine(W(0, 1, 0), CY);
    // the beam
    const beam = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 12).rotateZ(Math.PI / 2), basic(COL.BEAM, 0.85, true)); beam.scale.set(5, 1, 1); beam.position.set(-3.5, 0, 0); scene.add(beam);
    const lb = label(zh("X 射线", "X-rays"), COL.BEAM, 0.36); lb.position.set(-4.8, 0.4, 0); scene.add(lb);
    // the cones
    const LEN = 3.6, cx = rayCone(CX), cy = rayCone(CY), cz = rayCone(CZ); scene.add(cx); scene.add(cy); scene.add(cz);
    const lx = label("x", CX, 0.36), ly = label("y", CY, 0.36), lz = label("z", CZ, 0.36);
    lx.position.set(...W((o + 1.1) * SP, 0, 0)); ly.position.set(...W(0, (o + 1.1) * SP, 0)); lz.position.set((o + 1.1) * SP, -0.35, 0);
    scene.add(lx); scene.add(ly); scene.add(lz);
    // the ray of the chosen spot (gold, when it is lit), and where the x and y cones meet (dashed-looking, when it is not)
    const hit = segs(1, COL.GOLD, 1, false); scene.add(hit);
    const miss = segs(2, COL.RED, 0.9, false); scene.add(miss);
    // the plate behind
    scene.add(mesh(new THREE.BoxGeometry(0.06, 2 * PH, 2 * PH), std({ color: COL.FILM, roughness: 0.8 }), PX + 0.04, 0, 0));
    const sp = discs(PRIM.length, 0x2a2622, [-1, 0, 0]); scene.add(sp);
    const mine = discs(1, COL.RED, [-1, 0, 0]); scene.add(mine);
    const centre = mesh(new THREE.CircleGeometry(0.14, 20).rotateY(-Math.PI / 2), basic(0x1a1714)); centre.position.set(PX - 0.01, 0, 0); scene.add(centre);
    let key = "";
    return {
      update(dt, t, s) {
        const ph = physics(s);
        const kk = `${s.mode}|${ph.lam}|${ph.h.join(",")}`;
        if (kk === key) return; key = kk;
        // cones: x row, y row (cos = h lambda / a), the row along the beam (cos = 1 - h3 lambda / a); in band mode, drawn for the wavelength the spot takes
        const lam = ph.band && ph.n ? need(ph.hp) / ph.n : ph.lam;
        const ca = ph.h[0] * lam, cb = ph.h[1] * lam, cg = 1 - ph.h[2] * lam;
        cx.set(W(1, 0, 0), Math.acos(clamp(ca, -1, 1)), LEN, Math.abs(ca) <= 1);
        cy.set(W(0, 1, 0), Math.acos(clamp(cb, -1, 1)), LEN, Math.abs(cb) <= 1);
        cz.set([1, 0, 0], Math.acos(clamp(cg, -1, 1)), LEN, Math.abs(cg) <= 1);
        // the lit spots on the plate
        const list = [];
        for (const h of PRIM) { if (!litN(h, ph.lam, ph.band)) continue; const p = onPlate(dirOf(h)); if (p) list.push([...p, 0.07]); }
        sp.put(list, 0.9);
        const d = dirOf(ph.hp), p = onPlate(d);
        if (ph.n && p) { hit.set([[[0, 0, 0], p]]); hit.visible = true; mine.put([[p[0] - 0.005, p[1], p[2], 0.12]], 1); }
        else if (ph.n) { hit.set([[[0, 0, 0], W(...d).map((x) => x * LEN * 1.4)]]); hit.visible = true; mine.put([], 0); }
        else { hit.visible = false; mine.put([], 0); }
        // where the x and y cones meet, when they miss the third
        const xy = ca * ca + cb * cb <= 1 ? Math.sqrt(1 - ca * ca - cb * cb) : NaN;
        miss.visible = !ph.n && Number.isFinite(xy);
        if (miss.visible) { const e = W(ca, cb, xy).map((x) => x * LEN * 1.15), f = W(ca, cb, -xy).map((x) => x * LEN * 1.15); miss.set([[[0, 0, 0], e], [[0, 0, 0], f]]); }
      },
    };
  },
};
