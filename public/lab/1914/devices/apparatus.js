// 1914 lab, device "apparatus": the Friedrich-Knipping set-up of 1912 (the film's C05 after the paper's Fig. 1, with C01/C02/C22's plate,
// C06 and the Tafel I Fig. 1 / Tafel II Fig. 5 page beats).  The reader picks the run (the first copper sulphate plate in the provisional
// apparatus, its repeat in the definitive one, the zinc blende plate), puts the plate beside the crystal or behind it, moves the plate,
// turns the crystal about the beam and sets the exposure.  The spot places are the ones measured on the printed plates.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py, section 1).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, css, zh, num, clamp, mesh, std, leadMat, brassMat, glassMat, basic, glow, label, segs, D2R } from "./kit.js";

const A = P.apparatus, DS = A.distances_mm, F5 = A.spots_fig5, F1 = A.spots_fig1;
// the two measured figures as tan(deflection) on a plate across the beam, x right, y up (cube axes level for Fig. 5)
const FIG5 = F5.r_az.map(([r, az]) => { const t = r / F5.px_per_cm / 3.56, a = (az - F5.axis_deg) * D2R; return [t * Math.cos(a), t * Math.sin(a), 0.85]; });
const F1MAX = Math.max(...F1.xy_d.map(([x, y]) => Math.hypot(x, y)));
const FIG1 = F1.xy_d.map(([x, y, d]) => [0.45 * x / F1MAX, 0.45 * y / F1MAX, d]);      // DRAWN scale: the crop's size in mm is not known
const RUNS = {
  cus1: { fig: FIG1, label: { zh: "硫酸铜，第一张底片（临时装置）", en: "Copper sulphate, the first plate (provisional set-up)" } },
  cus2: { fig: FIG1, label: { zh: "硫酸铜，正式装置上重做", en: "Copper sulphate, repeated in the definitive set-up" } },
  zns: { fig: FIG5, label: { zh: "闪锌矿薄片（图版 II 图 5）", en: "Zinc blende plate (Plate II, Fig. 5)" } },
};
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
// the turn test, as in verify_lab.py: mean distance from each turned spot to the nearest spot, over the mean radius
function mismatch(fig, deg) {
  const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R), R = mean(fig.map(([x, y]) => Math.hypot(x, y)));
  return mean(fig.map(([x, y]) => { const X = c * x - s * y, Y = s * x + c * y; return Math.min(...fig.map(([u, v]) => Math.hypot(X - u, Y - v))); })) / R;
}
const darkAt = (h) => 1 - Math.exp(-h / 3);                     // DRAWN: no darkening law is printed
function physics(s) {
  const run = RUNS[s.run] ? s.run : "cus1", z = clamp(+s.z || 0, 1, 1000), turn = ((+s.turn || 0) % 360 + 360) % 360, h = clamp(+s.h || 0, 0, 100);
  return { run, R: RUNS[run], z, turn, h, behind: s.plate !== "beside", mis: mismatch(RUNS[run].fig, turn) };
}

export default {
  id: "1914-apparatus",
  title: { zh: "1912 年的装置：底片放在哪里，才照出斑点", en: "The 1912 set-up: where the plate must stand to catch the spots" },
  view: { pos: [-4.5, 5.0, 16.5], target: [-1.2, 0, 0], fov: 32, min: 5, max: 44, half: [11.2, 5.4] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <circle cx="44" cy="120" r="26" stroke="#d8e6ee" stroke-opacity="0.6"/>
    <g fill="#34363b"><rect x="96" y="70" width="8" height="100"/><rect x="132" y="80" width="8" height="80"/><rect x="168" y="90" width="8" height="60"/></g>
    <line x1="60" y1="120" x2="330" y2="120" stroke="#c9b4ff" stroke-width="3"/>
    <rect x="214" y="106" width="22" height="28" fill="#2f74d6" stroke="none" transform="rotate(18 225 120)"/>
    <rect x="320" y="40" width="14" height="160" fill="#cfc8b8" stroke="none"/>
    <g stroke="#d9ccff" stroke-opacity="0.7"><line x1="225" y1="120" x2="322" y2="70"/><line x1="225" y1="120" x2="322" y2="160"/><line x1="225" y1="120" x2="322" y2="98"/><line x1="225" y1="120" x2="322" y2="182"/></g>
    <g fill="#2c2d33"><circle cx="327" cy="120" r="7"/><circle cx="327" cy="70" r="4"/><circle cx="327" cy="160" r="4"/><circle cx="327" cy="98" r="4"/><circle cx="327" cy="182" r="4"/></g></svg>`,
  controls: [
    { type: "select", id: "run", label: { zh: "哪一次实验", en: "Which run" }, value: "cus1",
      options: Object.entries(RUNS).map(([v, r]) => ({ v, label: r.label })) },
    { type: "seg", id: "plate", label: { zh: "底片放在", en: "The plate stands" }, value: "behind",
      options: [{ v: "beside", label: { zh: "晶体旁边，和射线平行", en: "beside the crystal, along the beam" } }, { v: "behind", label: { zh: "晶体后面，横在射线上", en: "behind the crystal, across the beam" } }] },
    { type: "slider", id: "z", label: { zh: "后面那张底片离晶体", en: "Plate behind: distance from the crystal" }, min: 10, max: 80, step: 1, value: 40, fmt: (v) => v + zh(" 毫米", " mm") },
    { type: "slider", id: "turn", label: { zh: "绕射线转动晶体", en: "Turn the crystal about the beam" }, min: 0, max: 180, step: 1, value: 0, fmt: (v) => v + "°" },
    { type: "slider", id: "h", label: { zh: "曝光时间", en: "Exposure" }, min: 0, max: 20, step: 0.5, value: 5, fmt: (v) => num(v, 1) + zh(" 小时", " h") },
  ],
  readouts: [
    { id: "shows", label: { zh: "底片上看到的", en: "What the plate shows" }, cls: "gold" },
    { id: "printed", label: { zh: "论文里这一次的距离", en: "Distances printed for this run" } },
    { id: "scale", label: { zh: "图形的大小", en: "Size of the figure" } },
    { id: "turn", label: { zh: "转过以后，图形和原来重合吗", en: "After the turn: back on itself?" } },
    { id: "setup", label: { zh: "这一次的光阑和管子", en: "Pinholes and tube in this run" } },
    { id: "hours", label: { zh: "论文里的曝光时间", en: "Exposures in the paper" } },
  ],
  read(s) {
    const ph = physics(s), n = ph.R.fig.length;
    const shows = !ph.behind
      ? (ph.run === "zns" ? zh("读过的几页没有讲这一次旁边的底片", "the pages read report no plate beside the crystal in this run")
        : zh("只有很少有特点的黑化（弗里德里希 1922）", "only a little characteristic blackening (Friedrich 1922)"))
      : ph.h <= 0 ? zh("还没有曝光", "not exposed yet")
      : ph.run === "zns" ? zh(`中心黑点，周围 ${n} 个强斑点（三圈各八个）`, `the central spot and ${n} strong spots around it (three sets of eight)`)
      : zh(`中心黑点，周围 ${n} 个斑点，看来有规律`, `the central spot and ${n} spots around it, apparently ordered`);
    const printed = ph.run === "cus1" ? zh("两张底片都在 40 毫米：P₂ 在旁边，P₄ 在后面", "both plates at 40 mm: P₂ beside, P₄ behind")
      : ph.run === "cus2" ? zh(`P₁ 到 P₃ ${DS.crystal_P1_P2_P3} 毫米，P₄ ${DS.crystal_P4}，P₅ ${DS.crystal_P5}，对阴极到晶体 ${DS.anticathode_crystal}`, `P₁–P₃ ${DS.crystal_P1_P2_P3} mm, P₄ ${DS.crystal_P4}, P₅ ${DS.crystal_P5}; anticathode to crystal ${DS.anticathode_crystal}`)
      : zh("图 5 的底片距离，读过的几页里没有", "the film distance of Fig. 5 is not on the pages read");
    const scale = !ph.behind ? "–" : zh(`是 35 毫米处（正式装置的 P₄）的 ${num(ph.z / DS.crystal_P4, 2)} 倍，斑点本身大小不变`, `${num(ph.z / DS.crystal_P4, 2)} × the figure at 35 mm (P₄ of the definitive set-up); the spots keep their size`);
    const back = ph.mis < F5.turn_tolerance;
    const turn = ph.turn === 0 ? zh("没有转", "not turned")
      : zh(`${back ? "重合" : "不重合"}（平均差 ${num(100 * ph.mis, 0)} %）`, `${back ? "yes" : "no"} (mean mismatch ${num(100 * ph.mis, 0)} %)`);
    const tube = zh("2 到 10 毫安，硬度 6 到 12 韦内尔特（没印电压）", "2–10 mA, hardness 6–12 Wehnelt (no voltage printed)");
    const pin = ph.run === "cus1" ? zh("光阑 3 毫米", "pinholes 3 mm") : ph.run === "cus2" ? zh("B₄ 1.5 毫米（平常 0.75）", "B₄ 1.5 mm (usually 0.75)") : zh("光阑大小没给", "pinhole size not given");
    const hours = ph.run === "cus1" ? zh("第一张：几个小时", "the first plate: several hours") : zh("一般在 1 到 20 小时之间", "between 1 and 20 hours");
    return { shows, printed, scale, turn, setup: pin + zh("，", "; ") + tube, hours };
  },
  foot: {
    zh: "装置：W. Friedrich, P. Knipping, M. Laue, 慕尼黑科学院会议报告 1912 年第 303 到 322 页。第 313 页图 1 下的表（正式装置）：对阴极到晶体 350 毫米，晶体到 P₁ 至 P₃ 都是 25 毫米，到 P₄ 35 毫米，到 P₅ 70 毫米。第 311、312 页：射线束直径约 1 毫米，光阑 B₄ 平常 0.75 毫米，钻在 10 毫米厚的铅片上。第 314 页：管子 2 到 10 毫安，硬度 6 到 12 韦内尔特（8 到 10 最合适），曝光 1 到 20 小时。论文没印管子的电压。第一张底片（第 314、315 页）：临时装置，光阑 3 毫米，两张底片都在 40 毫米，P₂ 在旁边，P₄ 在后面，有斑点的是 P₄。第 316 页：正式装置上重做硫酸铜，B₄ 1.5 毫米。P₄ 和 P₅ 上的图形大小和离晶体的距离成正比，斑点本身大小不变。第 317 页：闪锌矿薄片 10 × 10 毫米，厚 0.5 毫米，平行于立方体的一个面切。一个斑点经过镜像和转 90 度，和另外 7 个重合。旁边的底片：Friedrich, <i>Naturwissenschaften</i> 10 (1922) 第 366 页。斑点的位置是在印出的图版上量的（图版 I 图 1，图版 II 图 5），图 1 的毫米尺寸不知道，按底片的框画。图 5 按劳厄取的 3.56 厘米放。闪锌矿沿立方体的轴只有 −4 轴。照片总多一个对称中心（弗里德尔 1913），所以照片上是真的四重对称，对闪锌矿正好和点阵的四重轴一样。一般来说，劳厄照片照出的不是点阵本身。装置照图 1 画，管子画得比 350 毫米近得多。变黑的快慢是示意，论文没有给规律。“重合”按平均差小于 12 % 算，这个界限是本页选的。",
    en: "The set-up: W. Friedrich, P. Knipping, M. Laue, Sitzungsberichte of the Bavarian Academy, Munich 1912, pp. 303–322. The table under Fig. 1, p. 313 (the definitive apparatus): anticathode to crystal 350 mm, crystal to P₁, P₂, P₃ 25 mm, to P₄ 35 mm, to P₅ 70 mm. pp. 311, 312: a beam about 1 mm across; pinhole B₄ usually 0.75 mm, bored in a 10 mm lead plate. p. 314: tube 2–10 mA, hardness 6–12 Wehnelt (8–10 found best), exposures 1–20 hours; no tube voltage is printed. The first plate (pp. 314–315): the provisional apparatus, pinholes 3 mm, two plates at 40 mm, P₂ beside and P₄ behind; the spots were on P₄. p. 316: the copper sulphate repeat in the definitive apparatus, B₄ 1.5 mm; the figures on P₄ and P₅ are in the ratio of their distances from the crystal, and the spots keep their size. p. 317: the zinc blende plate, 10 × 10 mm, 0.5 mm thick, cut parallel to a cube face; mirroring and turning by 90° bring each spot onto 7 others. The plates beside the crystal: Friedrich, <i>Naturwissenschaften</i> 10 (1922) p. 366. The spot places are measured on the printed plates (Plate I Fig. 1, Plate II Fig. 5); Fig. 1's size in mm is not known and is drawn to the plate's frame; Fig. 5 is placed for Laue's chosen 3.56 cm. Along a cube axis zinc blende has only a −4 axis; a photograph always adds a centre of symmetry (Friedel 1913), so it shows a true 4-fold symmetry, which for zinc blende is the same as the lattice's 4-fold axis. In general a Laue photograph does not show the lattice itself. Tube, pinholes and lead box are drawn after Fig. 1, the tube much nearer than 350 mm; the darkening with time is a sketch (no law is printed); 'back on itself' means a mean mismatch under 12 %, a limit chosen for this page.",
  },

  create(ctx) {
    const { scene } = ctx;
    const lead = leadMat(), brass = brassMat();
    // the tube (drawn nearer than 350 mm), the pinholes, the lead box (back wall and floor), all along the beam (+x)
    const TX = -9.2;
    scene.add(mesh(new THREE.SphereGeometry(1.15, 40, 28), glassMat(0.18), TX, 0, 0));
    scene.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.6, 20, 1, true), glassMat(0.2), TX, 1.9, 0));
    scene.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.6, 20, 1, true), glassMat(0.2), TX, -1.9, 0));
    const anti = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 24), std({ color: COL.CU, roughness: 0.4 }), TX + 0.2, 0, 0); anti.rotation.z = Math.PI / 2 - 0.6; scene.add(anti);
    const gA = glow(COL.BEAM, 1.3, 0.8); gA.position.set(TX + 0.3, 0, 0.1); scene.add(gA);
    const pin = (x, ro) => { const sh = new THREE.Shape(); sh.absarc(0, 0, ro, 0, 2 * Math.PI, false); const hl = new THREE.Path(); hl.absarc(0, 0, 0.09, 0, 2 * Math.PI, true); sh.holes.push(hl);
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false, curveSegments: 32 }).rotateY(Math.PI / 2); scene.add(mesh(g, lead, x, 0, 0)); };
    pin(-7.0, 1.6); pin(-5.6, 0.8); pin(-4.4, 0.8); pin(-3.1, 0.9);
    const X0 = -3.6, X1 = 9.4, BY = 5.0, BZ = 5.0;
    scene.add(mesh(new THREE.BoxGeometry(X1 - X0, 2 * BY, 0.1), lead, (X0 + X1) / 2, 0, -BZ));
    scene.add(mesh(new THREE.BoxGeometry(X1 - X0, 0.1, 2 * BZ), lead, (X0 + X1) / 2, -BY, 0));
    scene.add(mesh(new THREE.BoxGeometry(0.1, 2 * BY, 2 * BZ), std({ color: COL.LEAD, roughness: 0.8, transparent: true, opacity: 0.25, depthWrite: false }), X0, 0, 0));
    const lTube = label(zh("X 射线管（不按比例）", "X-ray tube (not to scale)"), COL.CHALK, 0.42); lTube.position.set(TX, 3.2, 0); scene.add(lTube);
    // the beam: up to the crystal, and on to the plate's centre
    const beamM = basic(COL.BEAM, 0.85, true);
    const beamIn = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 12).rotateZ(Math.PI / 2), beamM); scene.add(beamIn);
    beamIn.scale.set(-TX - 0.3, 1, 1); beamIn.position.set((TX + 0.3) / 2, 0, 0);
    const beamOut = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 12).rotateZ(Math.PI / 2), basic(COL.BEAM, 0.45, true)); scene.add(beamOut);
    // the holder and the crystals: 1 unit = 10 mm, so the 10 x 10 x 0.5 mm zinc blende plate is to scale; the copper sulphate block is drawn
    scene.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, BY - 0.6, 12), brass, 0, -BY / 2 - 0.3, 0));
    const xtal = new THREE.Group(); scene.add(xtal);
    const cuso = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 0.8), std({ color: COL.CUSO4, roughness: 0.15, emissive: 0x0b2a66 }));
    cuso.geometry.applyMatrix4(new THREE.Matrix4().set(1, 0.25, 0.12, 0, 0, 1, 0.18, 0, 0, 0, 1, 0, 0, 0, 0, 1));   // a sheared block: triclinic, drawn
    const zns = new THREE.Group();
    zns.add(mesh(new THREE.BoxGeometry(0.05, 1.0, 1.0), std({ color: COL.ZN, roughness: 0.35, metalness: 0.1 })));
    zns.add(mesh(new THREE.BoxGeometry(0.052, 0.16, 0.16), std({ color: COL.S, roughness: 0.4 }), 0, 0.34, 0.34));      // a corner mark, so the turn shows
    xtal.add(cuso); xtal.add(zns);
    const gX = glow(COL.BEAM, 0.9, 0.5); scene.add(gX);
    // the plates: beside (parallel to the beam) and behind (across it), a canvas on each
    const PH = 4.5, CPX = 512;
    const plateCanvas = () => { const c = document.createElement("canvas"); c.width = c.height = CPX; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, t }; };
    const back = plateCanvas();
    const behind = new THREE.Group(); scene.add(behind);
    behind.add(mesh(new THREE.BoxGeometry(0.08, 2 * PH + 0.2, 2 * PH + 0.2), std({ color: COL.PLATE, roughness: 0.6 }), 0.05, 0, 0));
    const face = mesh(new THREE.PlaneGeometry(2 * PH, 2 * PH).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: back.t }), -0.001, 0, 0); behind.add(face);
    const lZ = label("", COL.GOLD, 0.5); lZ.position.set(0, PH + 0.75, 0); behind.add(lZ);
    const sideM = new THREE.MeshBasicMaterial({ color: COL.FILM, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
    const blurM = new THREE.MeshBasicMaterial({ color: 0x5a544a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    const sideP = (pos, rot) => { const g = new THREE.Group(); g.add(mesh(new THREE.PlaneGeometry(4.4, 3.2), sideM)); const b = mesh(new THREE.PlaneGeometry(4.0, 2.8), blurM, 0, 0, 0.01); g.add(b);
      g.position.set(...pos); g.rotation.set(...rot); scene.add(g); return g; };
    const pAbove40 = sideP([0, 4.0, 0], [-Math.PI / 2, 0, 0]);
    const pBack25 = sideP([0, 0, -2.5], [0, 0, 0]), pAbove25 = sideP([0, 2.5, 0], [-Math.PI / 2, 0, 0]);
    const rays = segs(40, COL.RAY, 0.5); scene.add(rays);
    let key = "", tilt = 0;
    function drawPlate(ph) {
      const g = back.c.getContext("2d"), W = CPX, k = W / (2 * PH);           // px per cm; the figure's +x is world -z (seen from the crystal: to the right)
      g.fillStyle = css(COL.FILM); g.fillRect(0, 0, W, W);
      const dk = darkAt(ph.h), zc = ph.z / 10, c = Math.cos(ph.turn * D2R), s = Math.sin(ph.turn * D2R);
      if (ph.turn !== 0 && dk > 0) {                         // the unturned figure, as gold rings, to compare
        g.strokeStyle = css(COL.GOLD); g.lineWidth = 2;
        for (const [x, y] of ph.R.fig) { g.beginPath(); g.arc(W / 2 - x * zc * k, W / 2 - y * zc * k, 0.17 * k, 0, 7); g.stroke(); }
      }
      for (const [x, y, d] of ph.R.fig) {
        const X = (c * x - s * y) * zc, Y = (s * x + c * y) * zc;
        g.fillStyle = `rgba(30,26,22,${(dk * (0.35 + 0.65 * d)).toFixed(3)})`; g.beginPath(); g.arc(W / 2 - X * k, W / 2 - Y * k, 0.09 * k, 0, 7); g.fill();
      }
      g.fillStyle = `rgba(20,17,14,${dk.toFixed(3)})`; g.beginPath(); g.arc(W / 2, W / 2, 0.16 * k, 0, 7); g.fill();
      back.t.needsUpdate = true;
    }
    return {
      update(dt, t, s) {
        const ph = physics(s), zc = ph.z / 10;
        const k = `${ph.run}|${ph.z}|${ph.turn}|${ph.h}`;
        if (k !== key) { key = k; drawPlate(ph); lZ.set(ph.z + zh(" 毫米", " mm")); }
        cuso.visible = ph.run !== "zns"; zns.visible = ph.run === "zns";
        tilt += (ph.turn * D2R - tilt) * Math.min(1, dt * 4);
        xtal.rotation.set(tilt, ph.run === "zns" ? 0 : 0.5, ph.run === "zns" ? 0 : 0.35, "XYZ");   // copper sulphate at an arbitrary angle; zinc blende square to the beam
        const dk = darkAt(ph.h);
        behind.visible = ph.behind; behind.position.set(zc, 0, 0);
        beamOut.visible = ph.behind; beamOut.scale.set(zc, 1, 1); beamOut.position.set(zc / 2, 0, 0);
        const besides = ph.run === "cus1" ? [pAbove40] : ph.run === "cus2" ? [pBack25, pAbove25] : [];
        for (const p of [pAbove40, pBack25, pAbove25]) p.visible = !ph.behind && besides.includes(p);
        blurM.opacity = 0.25 * dk;
        gX.material.opacity = 0.45 + 0.15 * Math.sin(3 * t);
        // rays from the crystal to the spots (the figure turns with the crystal)
        const c = Math.cos(tilt), sn = Math.sin(tilt);
        rays.visible = ph.behind && dk > 0;
        if (rays.visible) rays.set(ph.R.fig.map(([x, y]) => [[0, 0, 0], [zc, (sn * x + c * y) * zc, -(c * x - sn * y) * zc]]));
        rays.material.opacity = 0.18 + 0.4 * dk;
      },
    };
  },
};
