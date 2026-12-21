// 1915 lab, device "spectrometer": the Braggs' X-ray ionisation spectrometer (the film's R1, with C04, C04p and C04b: the A, B, C peaks of
// platinum, and C15's rhodium line on diamond).  The reader picks the crystal, the bulb's anticathode and the bulb slit, and turns the
// crystal; the chamber follows at twice the angle and the ionisation current rises where n lambda = 2 d sin theta.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py sections 1 to 5); the model is in ./spec.js.
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, clamp, mesh, std, brassMat, glassMat, panel, rod, label, arc, xbulb, glow } from "./kit.js";
import { D100, LINES, CRYSTALS, SLITS, spacing, peaks, current, pencilDeg, sind, nm } from "./spec.js";

const TAB = P.table_p435.chamber_deg, DM = P.diamond_1913, F1 = P.rhodium_1913.fig1_read_deg;
const TH = [3, 50];
const SUB = ["", "₁", "₂", "₃", "₄", "₅"];
const f2 = (x) => num(x, 2), f4 = (x) => num(x, 4);
const keyOf = (s) => (CRYSTALS[s.cr] ? s.cr : "rocksalt_100");
const anOf = (s) => (s.an === "rh" ? "rh" : "pt");
const slitOf = (s) => (+s.sl === SLITS[0] ? SLITS[0] : SLITS[1]);

function physics(s) {
  const key = keyOf(s), an = anOf(s), w = slitOf(s), th = clamp(+s.th || 0, TH[0], TH[1]);
  const list = peaks(key, an), cur = current(th, key, an, w, list), d = spacing(key);
  let st = "none";
  const b = cur.best;
  if (b && b.c > 0.6 * b.h && b.h > 0) st = b.h > 0.5 * cur.fl ? "large" : "small";
  else if (b && b.c > 0.08 * b.h && b.h > 0.1 * cur.fl) st = "near";
  return { key, an, w, th, d, list, cur, st, x: 2 * d * sind(th) };
}

export default {
  id: "1915-spectrometer",
  title: { zh: "布拉格的 X 射线光谱仪：转动晶体，找反射的尖峰", en: "The Braggs' X-ray spectrometer: turn the crystal, find the peaks" },
  view: { pos: [0.4, 4.6, 7.6], target: [-0.1, 0.95, -0.7], fov: 32, min: 4, max: 22, half: [3.5, 2.75] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="20" y="150" width="70" height="60" fill="#474b51" stroke="none"/><circle cx="55" cy="170" r="18" stroke="#8fe39a" stroke-opacity="0.6"/>
    <line x1="70" y1="172" x2="200" y2="172" stroke="#cfe0ff" stroke-width="3"/><rect x="195" y="150" width="10" height="40" fill="#e6ebef" transform="rotate(-12 200 170)"/>
    <line x1="200" y1="172" x2="330" y2="125" stroke="#cfe0ff" stroke-width="3" stroke-opacity="0.8"/>
    <rect x="300" y="110" width="70" height="26" rx="10" fill="#cfa64e" transform="rotate(-20 335 123)"/>
    <path d="M30 90 L120 88 L135 60 L150 88 L175 80 L190 30 L205 82 L225 70 L240 50 L255 75 L380 80" stroke="#e8c15a"/></svg>`,
  controls: [
    { type: "select", id: "cr", label: { zh: "晶体", en: "Crystal" }, value: "rocksalt_100",
      options: Object.entries(CRYSTALS).map(([v, c]) => ({ v, label: { zh: c.zh, en: c.en } })) },
    { type: "seg", id: "an", label: { zh: "球管里的对阴极", en: "The bulb's anticathode" }, value: "pt",
      options: [{ v: "pt", label: { zh: "铂（A 到 C 三条线）", en: "platinum (A, B, C)" } }, { v: "rh", label: { zh: "铑（1913 年夏）", en: "rhodium (summer 1913)" } }] },
    { type: "seg", id: "sl", label: { zh: "球管口的狭缝", en: "Slit at the bulb" }, value: String(SLITS[1]),
      options: SLITS.slice().reverse().map((w) => ({ v: String(w), label: { zh: `${num(w, 2)} 毫米（射束宽 ${num(pencilDeg(w), 2)}°）`, en: `${num(w, 2)} mm (pencil ${num(pencilDeg(w), 2)}°)` } })) },
    { type: "slider", id: "th", label: { zh: "掠射角 θ（晶体转到的角度）", en: "Glancing angle θ (the crystal's setting)" }, min: TH[0], max: TH[1], step: 0.05, value: 11.4,
      fmt: (v) => num(v, 2) + "°" },
  ],
  readouts: [
    { id: "cur", label: { zh: "电离电流", en: "Ionisation current" }, cls: "gold" },
    { id: "ang", label: { zh: "晶体 · 电离室", en: "Crystal · chamber" } },
    { id: "d", label: { zh: "晶面间距 d", en: "Plane spacing d" } },
    { id: "law", label: { zh: "2d sin θ", en: "2d sin θ" } },
    { id: "pr", label: { zh: "1913 年论文里印的", en: "Printed in 1913" } },
  ],
  read(s) {
    const ph = physics(s), b = ph.cur.best;
    const nm4 = (cm) => f4(nm(cm));
    const cur = { large: zh(`大：${b.k} 线，第 ${b.n} 级`, `large: line ${b.k}, order ${b.n}`),
      small: zh(`一个小尖峰：${b.k} 线，第 ${b.n} 级`, `a small peak: line ${b.k}, order ${b.n}`),
      near: zh(`正在变大：靠近 ${b.k}${SUB[b.n]}（${f2(b.th)}°）`, `rising: near ${b.k}${SUB[b.n]} (${f2(b.th)}°)`),
      none: zh("小：只有一般反射", "small: the general reflection only") }[ph.st];
    const ang = zh(`θ = ${f2(ph.th)}° · 电离室在 2θ = ${f2(2 * ph.th)}°`, `θ = ${f2(ph.th)}° · chamber at 2θ = ${f2(2 * ph.th)}°`);
    const c = CRYSTALS[ph.key], dn = nm4(ph.d);
    const d = { density: zh(`${dn} 纳米，由岩盐的密度算出`, `${dn} nm, from rock salt's density`),
      cube: zh(`${dn} 纳米，是 (100) 面的 2/√3 倍`, `${dn} nm, 2/√3 times that of (100)`),
      printed: zh(`${dn} 纳米，1913 年用铑线量出`, `${dn} nm, measured with rhodium in 1913`),
      B: zh(`${dn} 纳米，由它自己 B 峰的角度倒推`, `${dn} nm, worked back from its own B peak`) }[c.d_from];
    const law = (ph.st === "large" || ph.st === "small")
      ? zh(`${nm4(ph.x)} 纳米 = ${b.n} × λ(${b.k})，λ = ${nm4(b.lam)} 纳米`, `${nm4(ph.x)} nm = ${b.n} × λ(${b.k}), λ = ${nm4(b.lam)} nm`)
      : zh(`${nm4(ph.x)} 纳米：各种波长混在一起的射线里，晶体在这个角度只反射这一种（n = 1）`,
        `${nm4(ph.x)} nm: from the mixed rays the crystal reflects just this wavelength here (n = 1)`);
    let pr;
    if (ph.an === "pt" && c.printed) {
      const r = TAB[c.printed], v = (x) => (x == null ? zh("未印", "not printed") : num(x, 1) + "°");
      pr = zh(`电离室角度 A ${v(r[0])} · B ${v(r[1])} · C ${v(r[2])}`, `chamber at A ${v(r[0])} · B ${v(r[1])} · C ${v(r[2])}`)
        + (c.order_of_printed === 2 ? zh("（第二级）", " (second order)") : "");
      // where the page's own peaks sit against the printed table, for the two rock salt faces (the gap is stated, not hidden)
      const at = (k) => { const q = ph.list.find((x) => x.k === k && x.n === c.order_of_printed); return q ? 2 * q.th : null; };
      if (ph.key === "rocksalt_100") {
        const g = num(r[1] - at("B"), 1);
        pr += zh(`，4 月量的。本页用 6 月的 θ（13.5° · 11.4° · 9.8°），峰的电离室角度低 ${g}°`, `, April's. This page uses June's θ (13.5° · 11.4° · 9.8°): its peaks sit ${g}° lower on the chamber scale`);
      } else if (ph.key === "rocksalt_111") {
        const cc = at("C");
        pr += zh(`。C 量得 34.0°，本页算出 ${num(cc, 2)}°，差 ${num(cc - r[2], 2)}°`, `. C measured 34.0°, computed here ${num(cc, 2)}°, ${num(cc - r[2], 2)}° apart`);
      }
    } else if (ph.an === "rh" && ph.key === "diamond_111") {
      const sp = DM.sines_printed;
      pr = zh(`sin θ：${sp[0]}，没有第二级，${sp[1]}，${sp[2]}，${sp[3]}`, `sin θ: ${sp[0]}, no second order, ${sp[1]}, ${sp[2]}, ${sp[3]}`);
    } else if (ph.an === "rh" && ph.key === "rocksalt_100") {
      pr = zh(`图 1：R₁ 约 ${F1.R1}°，r₁ 约 ${F1.r1}°，R₂ 约 ${F1.R2}°`, `Fig. 1: R₁ about ${F1.R1}°, r₁ ${F1.r1}°, R₂ ${F1.R2}°`);
    } else pr = zh("这几篇论文里没有这一组：页面上的峰是算出来的", "not in these papers: the peaks here are computed");
    return { cur, ang, d, law, pr };
  },
  foot: {
    zh: "装置：W. H. Bragg 和 W. L. Bragg，<i>Proc. R. Soc. A</i> 88 (1913) 第 428–430 页（电离室长 15 厘米、直径 5 厘米，充二氧化硫。球管口狭缝离对阴极 12 厘米，宽 2 毫米或 0.75 毫米。两个狭缝离转轴都是 8 厘米。晶体和电离室一起扫，电离室在两倍角度上）。“1913 年论文里印的”角度来自同一篇第 435 页的表（电离室角度，已改正安装误差）。铂线的波长全用 6 月那篇自己的数：岩盐 (100) 面上第一级的三个角度 13.5°、11.4° 和 9.8°（A 到 C）（<i>Proc. R. Soc. A</i> 89 第 271 页图 16），乘上同一篇的间距，λ = 2 × 0.2815 纳米 × sin θ，得 0.1314、0.1113 和 0.0958 纳米。0.2815 纳米是由岩盐的密度 2.15 和分子量 58.5 算出的间距（氢原子质量取 1.64 × 10⁻²⁴ 克，A 89 第 276 页，影片也用它）。论文印的 1.10 × 10⁻⁸ 厘米是三个面的平均（V/λ³ = 33.3）。本页早先的 0.1126 纳米是 4 月的角度配 6 月的密度，现在两篇不混用。所以岩盐 (100) 的峰比 4 月表上的电离室角度 27.3°、23.1° 和 19.9° 都低 0.3°。图 16 同一栏里第二级的标注（sin 19.25° = .332，sin 20° = .350）印的正弦和角度对不上，没有用。B 线论文自己的值：4 月是 1.78 或 0.89 × 10⁻⁸ 厘米（A 88 第 437 页）。铑：A 89 第 277–279 页（主线 0.607，弱线 0.533 × 10⁻⁸ 厘米。金刚石 (111) 面 d = 2.03 × 10⁻⁸ 厘米，没有第二级）。黄铁矿、方解石和亚铁氰化钾的 d 由它们自己 B 峰的角度倒推，A、C 峰的位置是算的，和印的表差不到 1%。岩盐 (111) 面的 C 峰（第二级）算出来在 34.29°，量得的是 34.0°（第 435 页的表，第 431 页图 3 曲线 II），差 0.29°。换成正弦看，(111) 和 (100) 两个面 C 峰的正弦之比印出来是 sin 17.0° / sin 9.95° = 1.692，比 √3 = 1.732 小 2.3%。本页画算出的位置，量得的标在读数里。电流曲线的形状照第 431 页图 3 曲线 I 画，峰的高和宽，还有一般反射的高低，都是示意，不是量出来的数。光谱仪的样子和电离室里的离子是示意，验电器金箔的摆动也是，球管和狭缝画大了。",
    en: "Instrument: W. H. Bragg and W. L. Bragg, <i>Proc. R. Soc. A</i> 88 (1913) pp. 428–430 (chamber 15 cm long, 5 cm across, filled with sulphur dioxide; bulb slit 12 cm from the anticathode, 2 mm or 0.75 mm wide; both slits 8 cm from the axis; crystal and chamber swept together, the chamber at twice the angle). The angles 'printed in 1913' are the table on p. 435 (chamber angles, corrected for setting errors). Platinum's wavelengths all come from the June paper: its own first-order angles for A, B, C on rock salt (100), 13.5°, 11.4° and 9.8° (<i>Proc. R. Soc. A</i> 89 p. 271 Fig. 16), with its own spacing, λ = 2 × 0.2815 nm × sin θ: 0.1314, 0.1113 and 0.0958 nm. 0.2815 nm is the spacing from rock salt's density 2.15, molecular weight 58.5 and the hydrogen atom's 1.64 × 10⁻²⁴ g (A 89 p. 276, also used in the film). The paper's printed 1.10 × 10⁻⁸ cm is the mean over three faces (V/λ³ = 33.3). An earlier version of this page gave 0.1126 nm, April's angle with June's density; the two papers are not mixed now. So rock salt (100) peaks sit 0.3° below April's chamber angles 27.3°, 23.1° and 19.9°. The second-order labels in the same panel of Fig. 16 (sin 19.25° = .332, sin 20° = .350) are not used: their printed sines and angles disagree. April's own value for B: 1.78 or 0.89 × 10⁻⁸ cm (A 88 p. 437). Rhodium: A 89 pp. 277–279 (main line 0.607, weak line 0.533 × 10⁻⁸ cm; diamond (111) d = 2.03 × 10⁻⁸ cm, no second order). For iron pyrites, calcite and potassium ferrocyanide d is worked back from each one's own B angle; their A and C places are computed and lie within 1 % of the printed table. Rock salt (111) C (second order): computed at 34.29°, measured 34.0° (p. 435 table; Fig. 3 curve II on p. 431), 0.29° apart; in sines, the printed (111)/(100) ratio for C is sin 17.0° / sin 9.95° = 1.692 against √3 = 1.732, 2.3 % below. The page draws the computed place and gives the measured one in the readout. The shape of the current curve follows Fig. 3 curve I (p. 431): peak heights and widths and the level of the general reflection are drawn, not measured. The look of the instrument, the ions in the chamber and the swing of the electroscope leaf are drawn; the bulb and the slits are drawn larger.",
  },

  create(ctx) {
    const { scene, tier } = ctx;
    const BH = 0.35;
    // base board and the lead box (cut open on the reader's side), the bulb inside
    scene.add(mesh(new THREE.BoxGeometry(6.4, 0.1, 4.4), std({ color: COL.WOOD, roughness: 0.9 }), -0.25, -0.32, -0.9));
    const leadM = std({ color: COL.LEAD, roughness: 0.6, metalness: 0.35 });
    scene.add(mesh(new THREE.BoxGeometry(1.7, 1.25, 0.06), leadM, -2.45, 0.35, -0.8));
    scene.add(mesh(new THREE.BoxGeometry(1.7, 0.06, 1.6), leadM, -2.45, -0.24, 0));
    scene.add(mesh(new THREE.BoxGeometry(0.06, 1.25, 1.6), leadM, -3.3, 0.35, 0));
    // the 5.5 mm lead face with the slit (a gap between two plates)
    const face = (z0, z1) => scene.add(mesh(new THREE.BoxGeometry(0.07, 1.25, z1 - z0), leadM, -1.6, 0.35, (z0 + z1) / 2));
    face(-0.8, -0.05); face(0.05, 0.8);
    const bulb = xbulb(0.42); bulb.position.set(-2.05, BH, 0); scene.add(bulb);
    // slits A and B on posts (each a pair of dark plates)
    const slitM = std({ color: COL.BLACK, roughness: 0.5, metalness: 0.3 });
    const slitAt = (x) => { for (const z of [-0.2, 0.2]) scene.add(mesh(new THREE.BoxGeometry(0.03, 0.5, 0.36), slitM, x, BH, z * 1.0 + Math.sign(z) * 0.0));
      scene.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), slitM, x, -0.05, 0.3)); };
    slitAt(-1.5); slitAt(-0.8);
    // the crystal table (brass) and the crystal on it
    scene.add(mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.16, 48), brassMat(), 0, -0.18, 0));
    scene.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 32), brassMat(), 0, -0.04, 0));
    const cry = new THREE.Group(); cry.position.set(0, BH, 0); scene.add(cry);
    const cryM = std({ color: 0xe6ebef, roughness: 0.35, transparent: true, opacity: 0.85 });
    cry.add(mesh(new THREE.BoxGeometry(0.5, 0.42, 0.08), cryM, 0, 0, 0.04));             // its reflecting face (local -z side, at z = 0) holds the axis
    // the arm: a group turned by 2 theta, carrying the chamber, slit D and the electroscope
    const arm = new THREE.Group(); scene.add(arm);
    arm.add(mesh(new THREE.BoxGeometry(2.5, 0.1, 0.36), brassMat(), 1.6, -0.12, 0));
    const chM = std({ color: COL.BRASS, metalness: 0.7, roughness: 0.35, transparent: true, opacity: 0.55, depthWrite: false });
    const ch = mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.5, 32, 1, true), chM, 1.65, BH, 0); ch.rotation.z = Math.PI / 2; arm.add(ch);
    const capL = mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.05, 32), leadM, 0.9, BH, 0); capL.rotation.z = Math.PI / 2; arm.add(capL);
    const capR = mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.05, 32), brassMat(), 2.4, BH, 0); capR.rotation.z = Math.PI / 2; arm.add(capR);
    for (const z of [-0.12, 0.12]) arm.add(mesh(new THREE.BoxGeometry(0.03, 0.4, 0.2), slitM, 0.8, BH, z));      // slit D
    for (const x of [1.2, 2.1]) arm.add(mesh(new THREE.BoxGeometry(0.1, 0.16, 0.36), std({ color: COL.BLACK }), x, 0.02, 0));   // V-blocks
    // electroscope: a dark box at the arm's end with a window and a gold leaf whose drift rate is the current
    arm.add(mesh(new THREE.BoxGeometry(0.42, 0.55, 0.34), std({ color: COL.BLACK, roughness: 0.4 }), 2.75, 0.15, 0));
    arm.add(mesh(new THREE.PlaneGeometry(0.3, 0.34), glassMat(0.25), 2.75, 0.2, 0.175));
    const leafG = new THREE.Group(); leafG.position.set(2.75, 0.34, 0.18); arm.add(leafG);
    leafG.add(mesh(new THREE.BoxGeometry(0.02, 0.26, 0.005), new THREE.MeshBasicMaterial({ color: COL.GOLD }), 0, -0.13, 0));
    leafG.add(mesh(new THREE.BoxGeometry(0.025, 0.3, 0.006), new THREE.MeshBasicMaterial({ color: 0x9a8a60 }), -0.03, -0.15, -0.01));
    // ions in the chamber (drawn): count follows the current
    const NI = [24, 48, 80][tier] ?? 48;
    const ionM = new THREE.MeshBasicMaterial({ color: COL.TEAL, transparent: true, opacity: 0.9, depthWrite: false });
    const ions = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), ionM, NI); ions.frustumCulled = false; arm.add(ions);
    let seed = 11; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const ionP = Array.from({ length: NI }, () => [0.95 + 1.4 * rnd(), (rnd() - 0.5) * 0.36, (rnd() - 0.5) * 0.36, rnd()]);
    // beams: the primary pencil and the reflected one (white core, pale blue halo)
    const beam = (op) => { const core = rod(new THREE.MeshBasicMaterial({ color: COL.XW, transparent: true, opacity: op, depthWrite: false }), 0.012);
      const halo = rod(new THREE.MeshBasicMaterial({ color: COL.XR, transparent: true, opacity: op * 0.35, depthWrite: false, blending: THREE.AdditiveBlending }), 0.045);
      scene.add(core); scene.add(halo); return { set(a, b, o) { core.set(a, b); halo.set(a, b); core.material.opacity = o; halo.material.opacity = 0.35 * o; } }; };
    const prim = beam(0.9), refl = beam(0.9), thru = beam(0.3);
    prim.set([-2.0, BH, 0], [0, BH, 0], 0.85);
    const spotC = glow(COL.XR, 0.35, 0.6); spotC.position.set(0, BH, 0); scene.add(spotC);
    // angle marks: theta (beam to crystal face), 2 theta (straight on to the reflected ray)
    const aTh = arc([0, BH + 0.01, 0], [1, 0, 0], [0, 0, -1], 0.75, COL.CHALK, 0.85), a2 = arc([0, BH + 0.01, 0], [1, 0, 0], [0, 0, -1], 1.05, COL.GOLD, 0.85);
    scene.add(aTh); scene.add(a2);
    const lTh = label("θ", COL.CHALK, 0.24), l2 = label("2θ", COL.GOLD, 0.24); scene.add(lTh); scene.add(l2);
    const lPk = label("", COL.GOLD, 0.3); scene.add(lPk);
    // the chart: current against the crystal angle (drawn after Fig. 3), the reader's angle marked
    const PW = 5.6, PH = 2.15, pnl = panel(PW, PH, 1024); pnl.position.set(-0.1, 2.55, -1.6); scene.add(pnl);
    let key = "";
    function drawChart(ph) {
      const N = 470, xs = [], ys = [];
      for (let i = 0; i <= N; i++) { const t = TH[0] + (TH[1] - TH[0]) * i / N; xs.push(t); ys.push(current(t, ph.key, ph.an, ph.w, ph.list).total); }
      const top = Math.max(250, ...ph.list.map((p) => current(p.th, ph.key, ph.an, ph.w, ph.list).total)) * 1.12;
      pnl.draw((g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = "rgba(16,17,20,0.86)"; g.fillRect(0, 0, w, h);
        const x0 = 70, x1 = w - 24, y0 = h - 92, y1 = 20, X = (t) => x0 + (x1 - x0) * (t - TH[0]) / (TH[1] - TH[0]), Y = (v) => y0 - (y0 - y1) * Math.min(1, v / top);
        g.strokeStyle = "#5f5b53"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0, y0); g.lineTo(x1, y0); g.stroke();
        g.fillStyle = "#ede6d6"; g.font = "28px Georgia, serif"; g.textAlign = "center";
        for (let t = 5; t <= 50; t += 5) g.fillText(String(t), X(t), y0 + 34);
        g.fillText(zh("晶体的掠射角 θ（度）", "glancing angle θ of the crystal (degrees)"), (x0 + x1) / 2, h - 10);
        g.save(); g.translate(30, (y0 + y1) / 2); g.rotate(-Math.PI / 2); g.fillText(zh("电离电流（示意）", "current (drawn)"), 0, 0); g.restore();
        // the curve runs off the top at small angles (the general reflection rises steeply there): clipped, not flattened
        g.save(); g.beginPath(); g.rect(x0, y1, x1 - x0, y0 - y1); g.clip();
        const Yc = (v) => y0 - (y0 - y1) * v / top;
        g.strokeStyle = "#e8c15a"; g.lineWidth = 3.5; g.beginPath();
        xs.forEach((t, i) => (i ? g.lineTo(X(t), Yc(ys[i])) : g.moveTo(X(t), Yc(ys[i])))); g.stroke(); g.restore();
        g.fillStyle = "#e8c15a"; g.font = "26px Georgia, serif";
        for (const p of ph.list) if (p.h > 0.06 * top && p.th < TH[1]) { const v = current(p.th, ph.key, ph.an, ph.w, ph.list).total; g.fillText(p.k + SUB[p.n], X(p.th), Math.max(y1 + 22, Y(v) - 10)); }
        g.strokeStyle = "#ede6d6"; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(X(ph.th), y1); g.lineTo(X(ph.th), y0); g.stroke(); g.setLineDash([]);
      });
    }
    let leaf = 0, cMax = 1, curN = 0;
    return {
      update(dt, t, s) {
        const ph = physics(s);
        const k = `${ph.key}|${ph.an}|${ph.w}|${ph.th.toFixed(2)}`;
        if (k !== key) { key = k; drawChart(ph); cMax = Math.max(1, ...ph.list.map((p) => p.h)) + ph.cur.fl;
          const b = ph.cur.best; lPk.set(ph.st === "large" || ph.st === "small" ? `${b.k}${SUB[b.n]}` : ""); }
        pnl.quaternion.copy(ctx.cam.quaternion);
        const T2 = ph.th * Math.PI / 180;
        cry.rotation.y = T2; arm.rotation.y = 2 * T2;
        const dir = [Math.cos(2 * T2), 0, -Math.sin(2 * T2)];
        const frac = clamp(ph.cur.total / cMax, 0, 1);
        curN += (frac - curN) * Math.min(1, dt * 6);
        refl.set([0, BH, 0], [0.9 * dir[0], BH, 0.9 * dir[2]], 0.12 + 0.85 * curN);
        thru.set([0, BH, 0], [1.6, BH, 0], 0.25);
        bulb.glow(0.75 + 0.05 * Math.sin(9 * t));
        aTh.set3(T2); a2.set3(2 * T2);
        lTh.position.set(0.95 * Math.cos(T2 / 2), BH + 0.12, -0.95 * Math.sin(T2 / 2));
        l2.position.set(1.32 * Math.cos(T2), BH + 0.12, -1.32 * Math.sin(T2));
        lPk.position.set(1.65 * dir[0], BH + 0.62, 1.65 * dir[2]);
        // ions: as many as the current, jittering along the chamber
        const M4 = new THREE.Matrix4(), on = Math.round(NI * curN); let c = 0;
        for (let i = 0; i < on; i++) { const p = ionP[i]; const j = 0.02 * Math.sin(13 * t + 40 * p[3]); M4.makeScale(0.025, 0.025, 0.025);
          M4.setPosition(p[0] + j, BH + p[1], p[2] - j); ions.setMatrixAt(c++, M4); }
        ions.count = c; ions.instanceMatrix.needsUpdate = true;
        // the leaf drifts at a rate set by the current and is earthed back when it has gone far
        leaf += dt * (0.05 + 0.9 * curN); if (leaf > 0.8) leaf = 0;
        leafG.rotation.z = -0.1 - leaf;
      },
    };
  },
};
