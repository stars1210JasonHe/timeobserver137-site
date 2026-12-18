// 1914 lab, device "zincblende": one ring of the zinc blende plate worked to a wavelength, as Laue did in his second paper (the film's C15
// over Tafel II Fig. 5, C16 Laue's cube against today's cell, C06 and the Fig. 5 page beat).  The reader picks a set of eight spots, the film
// distance z and the lattice model; the page gives the wavelength(s) for that direction, the angle, the predicted ring, the measured one, and
// the ratio of two rings, which does not depend on z.  Numbers: ../physics.js (from ../physics.json, checked by ../verify_lab.py, section 4).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, sci, clamp, mesh, std, basic, label, segs, discs, D2R, R2D } from "./kit.js";

const Z = P.zincblende, F5 = P.apparatus.spots_fig5, MR = Z.measured_ring, S2 = Z.second_order_282, T = Z.today;
const A_CM = Z.a_cm, A_NM = A_CM * 1e7, A0 = T.a0_nm;
const ringPx = (k) => F5.sets[k].reduce((a, i) => a + F5.r_az[i][0], 0) / 8;
const R351 = ringPx("351") / F5.px_per_cm, R151 = ringPx("151") / F5.px_per_cm, R231 = ringPx("231") / F5.px_per_cm;
const SPOTS = {
  "351": { h: [3, 5, 1], label: { zh: "(3,5,1)：劳厄算的那一圈（第 368 页）", en: "(3,5,1): Laue's ring (p. 368)" } },
  "531": { h: [5, 3, 1], label: { zh: "(5,3,1)：同一圈", en: "(5,3,1): the same ring" } },
  "282": { h: [2, 8, 2], label: { zh: "(2,8,2)：劳厄问的“第二级？”（第 368 页）", en: "(2,8,2): Laue's 'second order?' (p. 368)" } },
  "151": { h: [1, 5, 1], label: { zh: "(1,5,1)：往外一圈（本页标的指数）", en: "(1,5,1): the next set out (indexed here)" } },
  "231": { h: [2, 3, 1], label: { zh: "(2,3,1)：第三圈（本页量、本页标）", en: "(2,3,1): the third set (measured and indexed here)" } },
};
const need = (h) => (2 * h[2]) / (h[0] * h[0] + h[1] * h[1] + h[2] * h[2]);
const tanOf = (h) => { const g = 1 - h[2] * need(h); return Math.sqrt(1 - g * g) / g; };
const fccFirst = (h) => (new Set(h.map((x) => x % 2)).size === 1 ? 1 : 2);       // all odd or all even: allowed as is; mixed: first at 2h
function physics(s) {
  const k = SPOTS[s.spot] ? s.spot : "351", h = SPOTS[k].h, z = clamp(+s.z || 0, 0.01, 1000), today = s.model === "today";
  const v = need(h), g = 1 - h[2] * v, th = Math.acos(g) * R2D, tn = tanOf(h);
  return { k, h, z, today, v, g, th, tn, r: z * tn, sum: h[0] * h[0] + h[1] * h[1] + h[2] * h[2] };
}

export default {
  id: "1914-zincblende",
  title: { zh: "闪锌矿的一圈斑点：算出波长，再用比值检验", en: "One ring of zinc blende: a wavelength, and the ratio that tests it" },
  view: { pos: [3.2, 3.4, 11.5], target: [0.9, 0, 0.6], fov: 32, min: 4, max: 30, half: [5.0, 3.7] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="80" y="10" width="220" height="220" fill="#cfc8b8" stroke="none"/><circle cx="190" cy="120" r="9" fill="#2c2d33"/>
    <circle cx="190" cy="120" r="60" stroke="#e3c16a"/>
    <g fill="#2c2d33">${[31, 59, 121, 149, 211, 239, 301, 329].map((a) => `<circle cx="${(190 + 60 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(120 - 60 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="5"/>`).join("")}</g>
    <g fill="#2c2d33" fill-opacity="0.7">${[11, 79, 101, 169, 191, 259, 281, 349].map((a) => `<circle cx="${(190 + 70 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(120 - 70 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="4"/>`).join("")}</g>
    <rect x="330" y="90" width="40" height="40" stroke="#9fb6cf"/><circle cx="330" cy="90" r="5" fill="#9fb6cf"/><circle cx="350" cy="110" r="5" fill="#e8c547"/></svg>`,
  controls: [
    { type: "select", id: "spot", label: { zh: "哪一组八个斑点", en: "Which set of eight spots" }, value: "351",
      options: Object.entries(SPOTS).map(([v, o]) => ({ v, label: o.label })) },
    { type: "slider", id: "z", label: { zh: "底片离晶体 z（劳厄为了凑准各圈取了 3.56 厘米）", en: "Film distance z (Laue chose 3.56 cm to fit the rings)" }, min: 2, max: 6, step: 0.01, value: 3.56,
      fmt: (v) => num(v, 2) + zh(" 厘米", " cm") },
    { type: "seg", id: "model", label: { zh: "晶体模型", en: "Lattice model" }, value: "laue",
      options: [{ v: "laue", label: { zh: "劳厄 1912：一个小立方体一个 ZnS", en: "Laue 1912: one ZnS per small cube" } }, { v: "today", label: { zh: "今天：面心立方晶胞，四个 ZnS", en: "today: face-centred cell, four ZnS" } }] },
  ],
  readouts: [
    { id: "ratio", label: { zh: "检验：这一圈的半径 ÷ (3,5,1) 那一圈（和 z 无关）", en: "The test: this ring's radius ÷ the (3,5,1) ring (z drops out)" }, cls: "gold" },
    { id: "r", label: { zh: "算出的半径 z·tan θ · 量到的", en: "Predicted radius z·tan θ · measured" } },
    { id: "theta", label: { zh: "偏开射线的角度 θ", en: "Angle θ off the beam" } },
    { id: "lam", label: { zh: "这个方向上的波长", en: "Wavelengths along this direction" } },
    { id: "cell", label: { zh: "晶体模型", en: "Lattice model" } },
  ],
  read(s) {
    const ph = physics(s), k = ph.k;
    const frac = `${2 * ph.h[2]}/${ph.sum}`;
    const theta = zh(`cos θ = 1 − ${ph.h[2]} × ${frac} = ${num(ph.g, 4)}，θ = ${num(ph.th, 2)}°`, `cos θ = 1 − ${ph.h[2]} × ${frac} = ${num(ph.g, 4)}, θ = ${num(ph.th, 2)}°`);
    let meas;
    if (k === "351" || k === "531") meas = zh(`劳厄量 ${num(MR.r_cm, 2)} 厘米、19°20′，本页在图版上量 ${num(R351, 2)}`, `Laue ${num(MR.r_cm, 2)} cm, 19°20′; on the plate here ${num(R351, 2)}`);
    else if (k === "282") meas = zh(`劳厄自己算的是 ${num(S2.r_cm_printed, 2)} 厘米`, `Laue's own figure ${num(S2.r_cm_printed, 2)} cm`);
    else if (k === "151") meas = zh(`图版上量 ${num(R151, 2)} 厘米`, `on the plate ${num(R151, 2)} cm`);
    else meas = zh(`图版上量 ${num(R231, 2)} 厘米（本页量）`, `on the plate ${num(R231, 2)} cm (measured here)`);
    const pr = ph.tn / tanOf([3, 5, 1]);
    const ratio = k === "351" || k === "531" ? zh("1（这一圈就是比的基准）", "1 (this ring is the reference)")
      : k === "282" ? zh(`算出 ${num(pr, 3)}，图版上没有拿来比`, `predicted ${num(pr, 3)}; not compared on the plate`)
      : zh(`算出 ${num(pr, 3)} · 量到 ${num((k === "151" ? R151 : R231) / R351, 3)}`, `predicted ${num(pr, 3)} · measured ${num((k === "151" ? R151 : R231) / R351, 3)}`);
    let lam;
    if (ph.today) {
      const n0 = fccFirst(ph.h), ws = (n0 === 2 ? [2, 4, 6] : [1, 2, 3]).map((n) => num(ph.v * A0 / n, 4));
      lam = zh(`${ws.join("，")} …… 纳米（一个方向带着一串波长，不是只有一个${n0 === 2 ? "，指数奇偶混杂，从 2 倍算起" : ""}）`, `${ws.join(", ")} … nm (one direction carries a series, not one wavelength${n0 === 2 ? "; mixed odd and even indices: from twice them" : ""})`);
    } else {
      lam = zh(`λ = ${frac} a = ${sci(ph.v * A_CM, 2)} 厘米 = ${num(ph.v * A_NM, 4)} 纳米（也可以是它的 1/2 或 1/3 ……）`, `λ = ${frac} a = ${sci(ph.v * A_CM, 2)} cm = ${num(ph.v * A_NM, 4)} nm (or 1/2, 1/3 … of it)`);
    }
    const cell = ph.today ? zh(`晶胞边长 ${num(A0, 3)} 纳米，里面四个 ZnS，每个占 ${num(A0 ** 3 / 4, 4)} 立方纳米`, `cell edge ${num(A0, 3)} nm, four ZnS, ${num(A0 ** 3 / 4, 4)} nm³ each`)
      : zh(`立方体边长 ${num(A_NM, 3)} 纳米，一个 ZnS，占 ${num(A_NM ** 3, 4)} 立方纳米`, `cube edge ${num(A_NM, 3)} nm, one ZnS, ${num(A_NM ** 3, 4)} nm³`);
    return { ratio, r: `${num(ph.r, 2)}${zh(" 厘米", " cm")} · ${meas}`, theta, lam, cell };
  },
  foot: {
    zh: "Laue, 慕尼黑科学院会议报告 1912 年第 363 到 373 页（第二篇）。第 366 页第 (13) 式：λ / a = 2 h₃ / (h₁² + h₂² + h₃²)。cos θ = 1 − h₃ λ / a。底片上半径 r = z tan θ。第 368 页的表：(3,5,1)，平方和 35，λ / a = 2/35 = 0.0571，一圈八个点。第 364 页：a = 3.38 × 10⁻⁸ 厘米，由 a³N = m/δ 算出，N = 6.17 × 10²³，m = 65.4 + 32 = 97.4，δ = 4.06，一个小立方体一个 ZnS（这几个数算出来是 3.388，论文印 3.38，本页照印的用）。第 366、367 页：从里往外第二圈 r = 1.25 厘米，z = 3.56 厘米，tan φ = 0.350，φ = 19°20′。第 366 页脚注：z 量得没有这么准，3.56 厘米是为了让各圈半径和照片上量的尽量对上而取的，所以量一个半径不算检验，只有不同圈半径的比才算。所以 1.26 对 1.25 不是证据。比值和 z 无关。第 368 页：(2,8,2)，1 − γ = 0.1111，φ = 27°16′，r = 1.84 厘米。图版 II 图 5 上的半径是本页在 400 dpi 的扫描上量的（按印刷 1:1 推断。比值和这个无关）：(3,5) 那一组 1.26 厘米、往外 (1,5) 那一组 1.45 厘米（物理核对时量过），(2,3) 那一组 2.14 厘米（本页量）。后两组的指数是本页标的，核对过的文件里没有。今天：闪锌矿是面心立方晶胞，边长 0.541 纳米，四个 ZnS（密度和分子量算出 0.54095 纳米。NBS Circular 539 是 0.5406）。每个 ZnS 占的体积和劳厄的只差 2.5 %，差在他的 N。今天的晶胞里一个方向带着 λ，λ/2，λ/3 ……，真实的斑点是管子连续谱里这几种混在一起，各自多强本页没有算，所以不给“那一个”波长。面心立方的指数要全奇或全偶。",
    en: "Laue, Sitzungsberichte of the Bavarian Academy, Munich 1912, pp. 363–373 (the second paper). p. 366, eq. (13): λ / a = 2 h₃ / (h₁² + h₂² + h₃²); cos θ = 1 − h₃ λ / a; on the film r = z tan θ. The p. 368 table: (3,5,1), sum of squares 35, λ / a = 2/35 = 0.0571, eight points on the ring. p. 364: a = 3.38 × 10⁻⁸ cm from a³N = m/δ with N = 6.17 × 10²³, m = 65.4 + 32 = 97.4, δ = 4.06, one ZnS per small cube (these inputs give 3.388; the paper prints 3.38, used as printed). pp. 366–367: the second ring from inside, r = 1.25 cm, z = 3.56 cm, tan φ = 0.350, φ = 19°20′. p. 366, footnote: z was not measured that precisely; 3.56 cm was chosen so that the ring radii fit the photograph as well as possible, so one measured radius is no test of the theory, only the ratios of the radii of different rings are. So 1.26 against 1.25 is not evidence; the ratio does not depend on z. p. 368: (2,8,2), 1 − γ = 0.1111, φ = 27°16′, r = 1.84 cm. The radii on Plate II Fig. 5 are measured on a 400 dpi scan (1:1 print scale inferred; ratios do not depend on it): the (3,5) set 1.26 cm and the (1,5) set further out 1.45 cm (measured in the physics check), the (2,3) set 2.14 cm (measured here); the indices of the last two are assigned here and are not in the checked documents. Today: zinc blende has a face-centred cubic cell of edge 0.541 nm holding four ZnS (0.54095 nm from density and molecular weight; NBS Circular 539: 0.5406). The volume per ZnS differs from Laue's by only 2.5 %, from his N. In today's cell one direction carries λ, λ/2, λ/3, …; a real spot mixes these from the tube's continuous spectrum, and how strong each is is not computed here, so the page gives no single wavelength. In a face-centred cell the indices must be all odd or all even.",
  },

  create(ctx) {
    const { scene } = ctx;
    const FH = 3.0;                                                  // the film, 6 x 6 cm (its size is DRAWN)
    scene.add(mesh(new THREE.BoxGeometry(2 * FH, 2 * FH, 0.04), std({ color: COL.FILM, roughness: 0.85 }), 0, 0, -0.03));
    // the measured spots of Fig. 5 (cube axes level), at their measured radii: the photograph does not move with z
    const meas = F5.r_az.map(([r, az]) => { const a = (az - F5.axis_deg) * D2R, rr = r / F5.px_per_cm; return [rr * Math.cos(a), rr * Math.sin(a), 0.002, 0.07]; });
    const md = discs(meas.length, 0x2a2622, [0, 0, 1]); md.put(meas, 0.92); scene.add(md);
    const cen = mesh(new THREE.CircleGeometry(0.14, 24), basic(0x1a1714)); cen.position.z = 0.003; scene.add(cen);
    // predicted ring and its eight points (gold), measured ring (teal)
    const RN = 128;
    const ringLine = (col, op) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * (RN + 1)), 3));
      const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); l.frustumCulled = false; scene.add(l);
      l.set = (r) => { const a = g.attributes.position; for (let i = 0; i <= RN; i++) { const t = (2 * Math.PI * i) / RN; a.setXYZ(i, r * Math.cos(t), r * Math.sin(t), 0.01); } a.needsUpdate = true; l.visible = r > 0 && r < FH * 1.4; }; return l; };
    const pRing = ringLine(COL.GOLD, 0.95), mRing = ringLine(COL.TEAL, 0.8);
    const pts = discs(8, COL.GOLD, [0, 0, 1], 16); scene.add(pts);
    // the crystal at z in front of the film, the beam coming in along -z, the rays of the eight points
    const xt = new THREE.Group(); scene.add(xt);
    xt.add(mesh(new THREE.BoxGeometry(1.0, 1.0, 0.05), std({ color: COL.ZN, roughness: 0.35, transparent: true, opacity: 0.55, depthWrite: false })));   // 10 x 10 mm, to scale; see-through so the ring behind it shows
    const beam = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 10).rotateX(Math.PI / 2), basic(COL.BEAM, 0.85, true)); scene.add(beam);
    const rays = segs(8, COL.RAY, 0.6); scene.add(rays);
    const lZ = label("", COL.GOLD, 0.34); scene.add(lZ);
    const lP = label("", COL.GOLD, 0.3); scene.add(lP);
    const lM = label("", COL.TEAL, 0.3); scene.add(lM);
    // the lattice model beside the film: Laue's cube (one Zn, one S) or today's cell (Zn on the face centres and corners, S inside); edges to scale with each other
    const cell = new THREE.Group(); cell.position.set(FH + 1.7, -0.6, 0.4); scene.add(cell);
    const SC = 3.0;                                                   // drawn: 1 nm = 3 units
    const znM = std({ color: COL.ZN, roughness: 0.35 }), sM = std({ color: COL.S, roughness: 0.4 }), at = new THREE.SphereGeometry(0.09, 16, 12);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.6 }));
    cell.add(edges); const atomsG = new THREE.Group(); cell.add(atomsG);
    const lC = label("", COL.CHALK, 0.3); lC.position.set(0, 1.25, 0); cell.add(lC);
    let key = "", modelKey = "";
    function buildCell(today) {
      atomsG.clear();
      const e = (today ? A0 : A_NM) * SC; edges.scale.setScalar(e);
      const put = (m, p) => atomsG.add(mesh(at, m, (p[0] - 0.5) * e, (p[1] - 0.5) * e, (p[2] - 0.5) * e));
      if (!today) { for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) put(znM, [x, y, z]); put(sM, [0.25, 0.25, 0.25]); }
      else {
        for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) put(znM, [x, y, z]);
        for (const f of [[0.5, 0.5, 0], [0.5, 0.5, 1], [0.5, 0, 0.5], [0.5, 1, 0.5], [0, 0.5, 0.5], [1, 0.5, 0.5]]) put(znM, f);
        for (const sp of [[0.25, 0.25, 0.25], [0.75, 0.75, 0.25], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75]]) put(sM, sp);
      }
      lC.position.y = e / 2 + 0.35;
      lC.set(today ? zh(`今天 ${num(A0, 3)} 纳米`, `today ${num(A0, 3)} nm`) : zh(`劳厄 ${num(A_NM, 3)} 纳米`, `Laue ${num(A_NM, 3)} nm`));
    }
    return {
      update(dt, t, s) {
        const ph = physics(s);
        cell.rotation.y = 0.5 + 0.25 * Math.sin(0.4 * t); cell.rotation.x = 0.35;
        if (s.model !== modelKey) { modelKey = s.model; buildCell(ph.today); }
        const kk = `${ph.k}|${ph.z}`;
        if (kk === key) return; key = kk;
        const zc = ph.z;
        xt.position.set(0, 0, zc); beam.scale.set(1, 1, 3.5); beam.position.set(0, 0, zc + 1.75);
        pRing.set(ph.r);
        const mr = ph.k === "351" || ph.k === "531" ? MR.r_cm : ph.k === "151" ? R151 : ph.k === "231" ? R231 : NaN;
        mRing.set(Number.isFinite(mr) ? mr : -1);
        // the eight points of the set: (±h1, ±h2) and (±h2, ±h1) round the beam
        const [a, b] = [ph.h[0], ph.h[1]], az = [];
        for (const [p, q] of [[a, b], [b, a]]) for (const sx of [1, -1]) for (const sy of [1, -1]) az.push(Math.atan2(sy * q, sx * p));
        const P8 = az.map((w) => [ph.r * Math.cos(w), ph.r * Math.sin(w), 0.012, 0.09]).filter((p) => Math.hypot(p[0], p[1]) < FH * 1.4);
        pts.put(P8, 0.95);
        rays.set(P8.map((p) => [[0, 0, zc], [p[0], p[1], 0.01]]));
        lZ.set(`z = ${num(ph.z, 2)}${zh(" 厘米", " cm")}`); lZ.position.set(0.9, 0.75, zc);
        lP.set(zh(`算出 ${num(ph.r, 2)} 厘米`, `predicted ${num(ph.r, 2)} cm`)); lP.position.set(-FH + 0.9, FH + 0.35, 0);
        lM.set(Number.isFinite(mr) ? zh(`量到 ${num(mr, 2)} 厘米`, `measured ${num(mr, 2)} cm`) : ""); lM.position.set(FH - 0.9, FH + 0.35, 0);
      },
    };
  },
};
