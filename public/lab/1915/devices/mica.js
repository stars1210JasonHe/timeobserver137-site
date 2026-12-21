// 1915 lab, device "mica": W. L. Bragg's mica reflection of December 1912 (the film's R2 and C29a).  A narrow pencil of X-rays from a small
// bulb, through a series of stops, falls on a slip of mica; a plate set square to the beam behind it shows the direct spot and the
// reflected one.  The reader turns the mica and moves the plate: the reflected spot moves as a mirror's would, by twice the turn.
// Numbers: ../physics.js "mica_1912" (Nature 90, p.410), checked by ../verify_lab.py section 7.
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, clamp, mesh, std, brassMat, rod, label, arc, xbulb, glow } from "./kit.js";

const M = P.mica_1912, TR = M.glancing_range_deg, DR = M.plate_range_cm;
const tand = (x) => Math.tan(x * Math.PI / 180);
const U = 5;                                   // 1 scene unit = 5 cm
const PLATE = { w: 24, h: 9, z0: 3 };           // cm; the plate runs from 3 cm on one side of the direct spot to 21 cm on the other (drawn size)

function physics(s) {
  const th = clamp(+s.th || 0, TR[0], TR[1]), D = clamp(+s.D || 0, DR[0], DR[1]), al = !!s.al;
  const sep = D * tand(2 * th), per = D * (tand(2 * th + 2) - tand(2 * th));
  const str = clamp(Math.pow(4 / th, 0.6), 0.35, 1.6) * (al ? 0.35 : 1);     // DRAWN: stronger toward glancing; aluminium cuts it
  return { th, D, al, sep, per, str };
}

export default {
  id: "1915-mica",
  title: { zh: "云母上的反射，1912 年 12 月", en: "Reflection from mica, December 1912" },
  view: { pos: [-1.8, 3.9, 6.2], target: [0.3, 0.3, -1.0], fov: 32, min: 3, max: 20, half: [4.8, 2.4] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <circle cx="50" cy="150" r="22" stroke="#8fe39a" stroke-opacity="0.6"/>
    <line x1="72" y1="150" x2="200" y2="150" stroke="#cfe0ff" stroke-width="3"/><line x1="200" y1="150" x2="330" y2="150" stroke="#cfe0ff" stroke-opacity="0.35"/>
    <line x1="200" y1="150" x2="330" y2="100" stroke="#cfe0ff" stroke-width="3"/>
    <rect x="160" y="141" width="80" height="6" fill="#c4cfc2" fill-opacity="0.7" stroke="none" transform="rotate(-10 200 150)"/>
    <rect x="330" y="60" width="14" height="120" fill="#2c2d33" stroke="#ede6d6"/><circle cx="337" cy="150" r="6" fill="#fff2d0"/><circle cx="337" cy="100" r="6" fill="#e8c15a"/></svg>`,
  controls: [
    { type: "slider", id: "th", label: { zh: "云母的掠射角（转云母）", en: "Glancing angle on the mica (turn it)" }, min: TR[0], max: TR[1], step: 0.1, value: 90 - M.incidence_deg,
      fmt: (v) => num(v, 1) + "°" },
    { type: "slider", id: "D", label: { zh: "底片离云母的距离", en: "Plate distance from the mica" }, min: DR[0], max: DR[1], step: 0.5, value: M.plate_default_cm,
      fmt: (v) => num(v, 1) + zh(" 厘米", " cm") },
    { type: "toggle", id: "al", label: { zh: "底片前加 1 毫米铝板", en: "Put 1 mm of aluminium before the plate" }, value: false },
  ],
  readouts: [
    { id: "inc", label: { zh: "入射角（从法线量）", en: "Angle of incidence (from the normal)" } },
    { id: "turn", label: { zh: "反射线偏转", en: "Reflected ray turned by" } },
    { id: "sep", label: { zh: "两个斑点相距", en: "The two spots are apart by" }, cls: "gold" },
    { id: "per", label: { zh: "云母再转 1°", en: "Turn the mica 1° more" } },
    { id: "str", label: { zh: "反射斑（示意）", en: "Reflected spot (drawn)" } },
  ],
  read(s) {
    const ph = physics(s);
    return {
      inc: zh(`${num(90 - ph.th, 1)}°（掠射角 ${num(ph.th, 1)}°）`, `${num(90 - ph.th, 1)}° (glancing ${num(ph.th, 1)}°)`),
      turn: zh(`2 × ${num(ph.th, 1)}° = ${num(2 * ph.th, 1)}°，和镜子一样`, `2 × ${num(ph.th, 1)}° = ${num(2 * ph.th, 1)}°, as from a mirror`),
      sep: zh(`${num(ph.D, 1)} × tan ${num(2 * ph.th, 1)}° = ${num(ph.sep, 2)} 厘米`, `${num(ph.D, 1)} × tan ${num(2 * ph.th, 1)}° = ${num(ph.sep, 2)} cm`),
      per: zh(`反射线转 2°，斑点移 ${num(ph.per, 2)} 厘米`, `the ray turns 2°, the spot moves ${num(ph.per, 2)} cm`),
      str: ph.al ? zh("铝板把反射线挡掉了不少", "the aluminium cuts the reflected rays considerably")
        : ph.th < 6 ? zh("很强：越接近掠射越强", "strong: stronger as glancing incidence is approached")
          : ph.th <= 10.5 ? zh("清楚", "well marked") : zh("较弱", "fainter"),
    };
  },
  foot: {
    zh: "W. L. Bragg 1912 年 12 月 8 日写给 <i>Nature</i> 的信（第 90 卷第 410 页，12 月 12 日刊出）：一束窄的 X 射线经过一串光阑，以 80° 的入射角落在一片约 1 毫米厚、衬着薄铝片的云母上。后面的底片显出一个清楚的反射斑，还有入射线穿过云母和铝片留下的斑。改变入射角和底片到云母的距离，确定反射定律成立。小球管只要曝光几分钟。底片包在两层黑纸里，有一次另加 1 毫米铝板，反射线被挡掉不少。0.1 毫米的云母片反射得和无限厚一样强。越接近掠射，反射越强。信里没有印角度范围和距离：这里掠射角 2° 到 15°、距离 5 到 30 厘米是本页选的，14 厘米是影片用的距离。斑点的位置是算出来的（底片和入射线垂直，相距 D × tan 2θ），斑点的亮度只是示意。云母在这里当一面镜子：第二年两位 Bragg 才用电离室发现，晶体只在一定角度上强烈反射某几种波长，这一点本页没有画。",
    en: "W. L. Bragg's letter to <i>Nature</i> of 8 December 1912 (vol. 90, p. 410, printed 12 December): a narrow pencil of X-rays, through a series of stops, fell at an angle of incidence of 80° on a slip of mica about one millimetre thick mounted on thin aluminium; a plate behind showed a well-marked reflected spot as well as the spot of the incident rays through the mica and aluminium. Varying the angle of incidence and the distance of plate from mica 'left no doubt that the laws of reflection were obeyed'. A few minutes' exposure to a small bulb sufficed. The plate was in a double envelope of black paper; once 1 mm of aluminium was added, which 'cut off the reflected rays considerably'. Slips 0.1 mm thick reflect as strongly as an infinite thickness. 'The reflection is much stronger as glancing incidence is approached.' The letter prints no range of angle or distance: 2° to 15° and 5 to 30 cm are this page's choice, 14 cm the film's distance. The spot positions are computed (plate square to the incident beam, D × tan 2θ apart); the spots' brightness is drawn. The mica is treated as a mirror: that a crystal reflects strongly only certain wavelengths at certain angles was found with the ionisation spectrometer the next year, and is not drawn here.",
  },

  create(ctx) {
    const { scene } = ctx;
    const Y = 0.4, BX = -4.3;
    scene.add(mesh(new THREE.BoxGeometry(10.5, 0.08, 4.8), std({ color: COL.WOOD, roughness: 0.9 }), -0.6, -0.42, -1.2));
    const bulb = xbulb(0.38); bulb.position.set(BX, Y, 0); scene.add(bulb);
    // the series of stops (lead plates with holes, drawn as plates with a gap)
    const leadM = std({ color: COL.LEAD, roughness: 0.6, metalness: 0.35 });
    for (const [x, hw] of [[-3.4, 0.07], [-2.7, 0.05], [-2.0, 0.035]]) {
      scene.add(mesh(new THREE.BoxGeometry(0.05, 0.9, 0.5 - hw), leadM, x, Y, -(0.25 + hw / 2)));
      scene.add(mesh(new THREE.BoxGeometry(0.05, 0.9, 0.5 - hw), leadM, x, Y, 0.25 + hw / 2));
      scene.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 8), leadM, x, -0.02, 0));
    }
    // the mica slip on thin aluminium, turning about the vertical axis through the beam
    const mica = new THREE.Group(); mica.position.set(0, Y, 0); scene.add(mica);
    mica.add(mesh(new THREE.BoxGeometry(0.8, 0.6, 0.02), std({ color: COL.MICA, transparent: true, opacity: 0.6, roughness: 0.3, depthWrite: false }), 0, 0, 0.01));
    mica.add(mesh(new THREE.BoxGeometry(0.8, 0.6, 0.012), std({ color: COL.AL, metalness: 0.6, roughness: 0.4 }), 0, 0, 0.028));
    scene.add(mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.1, 32), brassMat(), 0, -0.33, 0));
    scene.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), brassMat(), 0, -0.1, 0));
    // the plate (in its black paper), square to the beam; a centimetre scale along it
    const plate = new THREE.Group(); scene.add(plate);
    const pw = PLATE.w / U, ph = PLATE.h / U, pz = (PLATE.z0 - PLATE.w / 2) / U, PY = -0.38 + ph / 2;     // the plate stands on the board
    plate.add(mesh(new THREE.BoxGeometry(0.04, ph, pw), std({ color: COL.DARK, roughness: 0.8 }), 0, PY, pz));
    const alPl = mesh(new THREE.BoxGeometry(0.03, ph * 0.98, pw * 0.98), std({ color: COL.AL, metalness: 0.5, roughness: 0.5, transparent: true, opacity: 0.55 }), -0.12, PY, pz);
    plate.add(alPl);
    const ticks = []; for (let c = 0; c <= 20; c += 1) { const l = rod(new THREE.MeshBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.5 }), 0.006);
      const z = -c / U, h = c % 5 === 0 ? 0.16 : 0.08; l.set([-0.03, Y - 0.32, z], [-0.03, Y - 0.32 + h, z]); plate.add(l); ticks.push(l); }
    for (const c of [0, 5, 10, 15, 20]) { const t = label(String(c), COL.CHALK, 0.16); t.position.set(-0.05, Y - 0.45, -c / U); plate.add(t); }
    const cmL = label("cm", COL.CHALK, 0.14); cmL.position.set(-0.05, Y - 0.45, 0.4); plate.add(cmL);
    // spots on the plate
    const dirSpot = glow(COL.SPOT, 0.35, 0.9), refSpot = glow(COL.GOLD, 0.35, 0.9);
    plate.add(dirSpot); plate.add(refSpot);
    // beams: white core, pale blue halo
    const beam = () => { const core = rod(new THREE.MeshBasicMaterial({ color: COL.XW, transparent: true, opacity: 0.9, depthWrite: false }), 0.01);
      const halo = rod(new THREE.MeshBasicMaterial({ color: COL.XR, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }), 0.04);
      scene.add(core); scene.add(halo); return { set(a, b, o) { core.set(a, b); halo.set(a, b); core.material.opacity = o; halo.material.opacity = 0.32 * o; } }; };
    const inB = beam(), thB = beam(), reB = beam();
    inB.set([BX + 0.1, Y, 0], [0, Y, 0], 0.9);
    // angle marks: glancing theta at the mica, 2 theta between the straight-on and reflected rays
    const aTh = arc([0, Y + 0.005, 0], [1, 0, 0], [0, 0, -1], 1.0, COL.CHALK, 0.85), a2 = arc([0, Y + 0.005, 0], [1, 0, 0], [0, 0, -1], 1.45, COL.GOLD, 0.85);
    scene.add(aTh); scene.add(a2);
    const lTh = label("θ", COL.CHALK, 0.22), l2 = label("2θ", COL.GOLD, 0.22); scene.add(lTh); scene.add(l2);
    const sepL = label("", COL.GOLD, 0.2); scene.add(sepL);
    let key = "";
    return {
      update(dt, t, s) {
        const p = physics(s), T = p.th * Math.PI / 180, x = p.D / U, zr = -p.sep / U;
        mica.rotation.y = T;
        plate.position.x = x;
        thB.set([0, Y, 0], [x - 0.03, Y, 0], 0.35);
        reB.set([0, Y, 0], [x - 0.03, Y, zr], 0.35 + 0.5 * Math.min(1, p.str));
        dirSpot.position.set(-0.04, Y, 0); refSpot.position.set(-0.04, Y, zr);
        dirSpot.material.opacity = p.al ? 0.55 : 0.85; refSpot.material.opacity = clamp(0.25 + 0.55 * p.str, 0, 1);
        refSpot.scale.setScalar(0.22 + 0.12 * Math.min(1.4, p.str));
        alPl.visible = p.al;
        aTh.set3(T); a2.set3(2 * T);
        lTh.position.set(1.2 * Math.cos(T / 2), Y + 0.12, -1.2 * Math.sin(T / 2));
        l2.position.set(1.65 * Math.cos(T), Y + 0.12, -1.65 * Math.sin(T));
        const k = `${p.sep.toFixed(2)}`;
        if (k !== key) { key = k; sepL.set(`${num(p.sep, 1)}${zh(" 厘米", " cm")}`); }
        sepL.position.set(x - 0.05, PY + ph / 2 + 0.2, zr / 2);
        bulb.glow(0.75 + 0.05 * Math.sin(8 * t));
      },
    };
  },
};
