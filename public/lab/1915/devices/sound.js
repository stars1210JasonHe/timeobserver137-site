// 1915 lab, device "sound": sound ranging (the film's C16).  A gun fires; its report spreads as a ring and reaches three microphones at
// different times.  Each time difference puts the gun on one curve; two curves cross at the gun, if the plotters use the right speed of
// sound.  The reader moves the gun, sets the true air temperature and the temperature the plotters assume.
// Numbers: ../physics.js "sound" (gamma of air and the density of air from Rayleigh and Ramsay 1895); checked by ../verify_lab.py section 8.
// The microphone layout is this page's choice: the 1915 bases are not in the sources used here.
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, clamp, mesh, std, brassMat, poly, label, glow, rod } from "./kit.js";

const S = P.sound, MIC = S.mics_m;
const C0 = Math.sqrt(S.gamma_mean_printed * S.p_Pa / S.air_g_per_L_0C);       // 332.1 m/s at 0 C
const csp = (T) => C0 * Math.sqrt((T + S.zero_C_K) / S.zero_C_K);
const KM = 1000;                                                              // 1 scene unit = 1 km

export function gunXY(R, b) { return [R * KM * Math.sin(b * Math.PI / 180), -R * KM * Math.cos(b * Math.PI / 180)]; }
// same as verify_lab.py locate(): Newton on |P-M1|-|P-M2| = v dt12, |P-M3|-|P-M2| = v dt32
export function locate(dt12, dt32, v, start = [0, -5000]) {
  let [x, z] = start;
  for (let it = 0; it < 80; it++) {
    const r = MIC.map(([mx, mz]) => Math.hypot(x - mx, z - mz));
    const f1 = r[0] - r[1] - v * dt12, f2 = r[2] - r[1] - v * dt32;
    const u = MIC.map(([mx, mz], i) => [(x - mx) / r[i], (z - mz) / r[i]]);
    const a = u[0][0] - u[1][0], b = u[0][1] - u[1][1], c = u[2][0] - u[1][0], d = u[2][1] - u[1][1];
    const det = a * d - b * c; if (Math.abs(det) < 1e-12) return null;
    const dx = (d * f1 - b * f2) / det, dz = (-c * f1 + a * f2) / det;
    const k = Math.min(1, 1500 / Math.max(1e-9, Math.hypot(dx, dz)));
    x -= k * dx; z -= k * dz;
    if (Math.hypot(dx, dz) < 1e-6) break;
  }
  const r = MIC.map(([mx, mz]) => Math.hypot(x - mx, z - mz));
  const res = Math.max(Math.abs(r[0] - r[1] - v * dt12), Math.abs(r[2] - r[1] - v * dt32));
  return res < 1e-3 && z < 0 ? [x, z] : null;
}
function physics(s) {
  const R = clamp(+s.R || 0, 3, 9), b = clamp(+s.b || 0, -40, 40), Tt = clamp(+s.Tt || 0, -10, 30), Ta = clamp(+s.Ta || 0, -10, 30);
  const g = gunXY(R, b), ct = csp(Tt), ca = csp(Ta);
  const t = MIC.map(([mx, mz]) => Math.hypot(g[0] - mx, g[1] - mz) / ct);
  const dt12 = t[0] - t[1], dt32 = t[2] - t[1];
  const loc = locate(dt12, dt32, ca);
  const err = loc ? Math.hypot(loc[0] - g[0], loc[1] - g[1]) : null;
  return { R, b, Tt, Ta, g, ct, ca, t, dt12, dt32, loc, err };
}
// one branch of the curve |P-Mi| - |P-Mj| = D (front half, z < 0), as points in metres
export function branch(i, j, D, n = 90) {   // front half: e2 points away from the base (z < 0)
  const [x1, z1] = MIC[i], [x2, z2] = MIC[j], f = Math.hypot(x2 - x1, z2 - z1) / 2, a = D / 2;
  if (Math.abs(a) >= f) return null;
  const e1 = [(x2 - x1) / (2 * f), (z2 - z1) / (2 * f)], s2 = e1[0] >= 0 ? 1 : -1, e2 = [s2 * e1[1], -s2 * e1[0]], c = [(x1 + x2) / 2, (z1 + z2) / 2], bb = Math.sqrt(f * f - a * a);
  const pts = [];
  for (let k = 0; k < n; k++) { const u = 3.2 * k / (n - 1); const p = [c[0] + a * Math.cosh(u) * e1[0] + bb * Math.sinh(u) * e2[0], c[1] + a * Math.cosh(u) * e1[1] + bb * Math.sinh(u) * e2[1]];
    if (p[1] < -11.5 * KM || Math.abs(p[0]) > 9 * KM) break; pts.push(p); }
  return pts;
}

export default {
  id: "1915-sound",
  title: { zh: "声测：三个传声器找出炮的位置", en: "Sound ranging: three microphones find the gun" },
  view: { pos: [0, 11.5, 4.6], target: [0, 0, -4.2], fov: 32, min: 5, max: 30, half: [6.2, 6.0], maxPolar: 1.3 },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <circle cx="250" cy="60" r="6" fill="#ee5a4a" stroke="none"/><circle cx="250" cy="60" r="70" stroke="#56d6ea" stroke-opacity="0.7"/><circle cx="250" cy="60" r="120" stroke="#56d6ea" stroke-opacity="0.35"/>
    <path d="M130 200 Q200 120 250 60 T330 -40" stroke="#e8c15a"/><path d="M240 200 Q245 120 250 60" stroke="#7fa8ff"/>
    <circle cx="110" cy="205" r="7" fill="#cfa64e" stroke="none"/><circle cx="200" cy="205" r="7" fill="#cfa64e" stroke="none"/><circle cx="290" cy="205" r="7" fill="#cfa64e" stroke="none"/></svg>`,
  controls: [
    { type: "slider", id: "R", label: { zh: "炮离中间传声器的距离", en: "Gun's distance from the middle microphone" }, min: 3, max: 9, step: 0.1, value: 5, fmt: (v) => num(v, 1) + zh(" 千米", " km") },
    { type: "slider", id: "b", label: { zh: "炮的方位（偏离正前方）", en: "Gun's bearing (off straight ahead)" }, min: -40, max: 40, step: 1, value: 20, fmt: (v) => num(v, 0) + "°" },
    { type: "slider", id: "Tt", label: { zh: "真实气温", en: "True air temperature" }, min: -10, max: 30, step: 1, value: 15, fmt: (v) => num(v, 0) + " °C" },
    { type: "slider", id: "Ta", label: { zh: "标图的人假设的气温", en: "Temperature the plotters assume" }, min: -10, max: 30, step: 1, value: 15, fmt: (v) => num(v, 0) + " °C" },
  ],
  readouts: [
    { id: "c", label: { zh: "声速（真实 · 假设）", en: "Speed of sound (true · assumed)" } },
    { id: "t", label: { zh: "到达各传声器", en: "Arrival at each microphone" } },
    { id: "dt", label: { zh: "时间差", en: "Time differences" } },
    { id: "loc", label: { zh: "两条曲线的交点", en: "Where the curves cross" }, cls: "gold" },
    { id: "err", label: { zh: "离真炮位", en: "Off the real gun by" } },
  ],
  read(s) {
    const p = physics(s), f = (x) => num(x, 2);
    const loc = p.loc ? zh(`${num(Math.hypot(p.loc[0], p.loc[1]) / KM, 2)} 千米，方位 ${num(Math.atan2(p.loc[0], -p.loc[1]) * 180 / Math.PI, 1)}°`,
      `${num(Math.hypot(p.loc[0], p.loc[1]) / KM, 2)} km, bearing ${num(Math.atan2(p.loc[0], -p.loc[1]) * 180 / Math.PI, 1)}°`) : zh("两条曲线不相交", "the curves do not cross");
    return {
      c: zh(`${num(p.ct, 1)} · ${num(p.ca, 1)} 米/秒`, `${num(p.ct, 1)} · ${num(p.ca, 1)} m/s`),
      t: zh(`M1 ${f(p.t[0])} · M2 ${f(p.t[1])} · M3 ${f(p.t[2])} 秒（开炮后）`, `M1 ${f(p.t[0])} · M2 ${f(p.t[1])} · M3 ${f(p.t[2])} s (after firing)`),
      dt: zh(`M1 比 M2 ${p.dt12 >= 0 ? "晚" : "早"} ${f(Math.abs(p.dt12))} 秒 · M3 比 M2 ${p.dt32 >= 0 ? "晚" : "早"} ${f(Math.abs(p.dt32))} 秒`,
        `M1 ${f(Math.abs(p.dt12))} s ${p.dt12 >= 0 ? "after" : "before"} M2 · M3 ${f(Math.abs(p.dt32))} s ${p.dt32 >= 0 ? "after" : "before"} M2`),
      loc,
      err: p.err == null ? "–" : p.err < 1 ? zh("重合（不到 1 米）", "on it (under 1 m)") : zh(`${num(p.err, 0)} 米`, `${num(p.err, 0)} m`),
    };
  },
  foot: {
    zh: "声速：c = √(γp/ρ)，空气的 γ = 1.408，是四个测量的平均（Röntgen 1.4053，Wüllner 1.4053，Kayser 1.4106，Jamin 和 Richard 1.41），0 °C、760 毫米汞柱下一升空气重 1.29327 克（Rayleigh 和 Ramsay，<i>Phil. Trans. A</i> 186 (1895) 第 229 页和第 205 页）。得 0 °C 时 332.1 米/秒，随绝对温度的平方根变。风、湿度和地面都没有算进去。传声器的布置（一条直线上三个，相隔 2 千米）是本页选的：1915 年的基线和间距不在本页用到的资料里。每个时间差把炮放在一条曲线（双曲线的一支）上，两条曲线的交点就是炮。标图的人用他们假设的气温换算距离，假设错了，交点就偏开。炮弹飞行时的激波（W. L. Bragg 1962 年回忆，记录器几乎不理会它，对炮声本身反应强烈）这里没有画：资料里没有它的速度。声波的扩散在屏幕上放慢了。",
    en: "Speed of sound: c = √(γp/ρ), with γ = 1.408 for air, the mean of four measurements (Röntgen, Wüllner, Kayser, Jamin and Richard), and one litre of air at 0 °C and 760 mm weighing 1.29327 g (Rayleigh and Ramsay, <i>Phil. Trans. A</i> 186 (1895) pp. 229 and 205). This gives 332.1 m/s at 0 °C, scaling as the square root of the absolute temperature. Wind, humidity and the ground are left out. The microphone layout (three in a line, 2 km apart) is this page's choice: the 1915 bases and their spacings are not in the sources used here. Each time difference puts the gun on one curve (one branch of a hyperbola); two curves cross at the gun. The plotters turn times into distances with the temperature they assume; assume wrong and the crossing moves off. The shell's own wave (W. L. Bragg recalled in 1962 that the recorder paid almost no attention to it and gave a powerful response to the gun's report) is not drawn: the sources give no speed for it. The spreading of the sound is slowed on screen.",
  },

  create(ctx) {
    const { scene } = ctx;
    const k = 1 / KM;
    scene.add(mesh(new THREE.BoxGeometry(18, 0.05, 14), std({ color: COL.EARTH, roughness: 0.95 }), 0, -0.05, -4.5));
    // a km grid, faint
    for (let x = -8; x <= 8; x += 1) { const l = poly(2, COL.DIM, x % 2 ? 0.18 : 0.35); l.set((i) => [x, 0.0, i ? -11.4 : 2.4]); scene.add(l); }
    for (let z = 2; z >= -11; z -= 1) { const l = poly(2, COL.DIM, z % 2 ? 0.18 : 0.35); l.set((i) => [i ? 8.9 : -8.9, 0.0, z]); scene.add(l); }
    const kmL = label(zh("格子 1 千米", "grid 1 km"), COL.DIM, 0.32); kmL.position.set(6.8, 0.1, 1.8); scene.add(kmL);
    // microphones and the recording hut
    MIC.forEach(([mx, mz], i) => { scene.add(mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.22, 20), brassMat(), mx * k, 0.11, mz * k));
      const l = label(`M${i + 1}`, COL.CHALK, 0.36); l.position.set(mx * k, 0.6, mz * k + 0.45); scene.add(l); });
    const wire = poly(2, COL.BRASS, 0.6); wire.set((i) => [i ? 2 : -2, 0.02, 0.6]); scene.add(wire);
    scene.add(mesh(new THREE.BoxGeometry(0.5, 0.3, 0.4), std({ color: COL.WOOD }), 0, 0.15, 1.2));
    const micFl = MIC.map(([mx, mz]) => { const g = glow(COL.TEAL, 0.9, 0); g.position.set(mx * k, 0.3, mz * k); scene.add(g); return g; });
    // the gun, the ring, the curves, the crossing
    const gun = mesh(new THREE.ConeGeometry(0.16, 0.4, 16), std({ color: COL.RED, roughness: 0.6 }), 0, 0.2, 0); scene.add(gun);
    const flash = glow(0xffd8a0, 1.0, 0); scene.add(flash);
    const NR = 128, ring = poly(NR + 1, COL.TEAL, 0.8); scene.add(ring);
    // the two curves: tubes rebuilt when the state changes (a 1-pixel line is too faint on a phone)
    const curve = (col) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, depthWrite: false }));
      m.frustumCulled = false; scene.add(m);
      m.put = (pts) => { m.geometry.dispose(); m.visible = !!pts && pts.length > 1; if (!m.visible) { m.geometry = new THREE.BufferGeometry(); return; }
        const c = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0] * k, 0.04, q[1] * k)));
        m.geometry = new THREE.TubeGeometry(c, 160, 0.04, 6, false); };
      return m; };
    const h1 = curve(COL.GOLD), h2 = curve(COL.BLUE);
    const cross = glow(COL.GOLD, 0.7, 0); scene.add(cross);
    const xA = rod(new THREE.MeshBasicMaterial({ color: COL.GOLD }), 0.03), xB = rod(new THREE.MeshBasicMaterial({ color: COL.GOLD }), 0.03); scene.add(xA); scene.add(xB);
    const errL = label("", COL.GOLD, 0.34); scene.add(errL);
    const SLOW = 1.8 / 1000;                    // seconds on screen per metre: 1 km of travel takes 1.8 s
    let key = "", tc = 0;
    return {
      update(dt, t, s) {
        const p = physics(s), gx = p.g[0] * k, gz = p.g[1] * k;
        gun.position.set(gx, 0.2, gz);
        const k2 = `${p.R}|${p.b}|${p.Tt}|${p.Ta}`;
        if (k2 !== key) { key = k2; tc = 0;
          const b1 = branch(0, 1, p.ca * p.dt12), b2 = branch(2, 1, p.ca * p.dt32);
          h1.put(b1); h2.put(b2);
          errL.set(p.err == null ? "" : p.err < 1 ? "" : `${num(p.err, 0)}${zh(" 米", " m")}`);
        }
        // one cycle: the ring spreads until the farthest microphone hears it, then the curves are drawn, then a pause
        const tFar = Math.max(...p.t), Tsh = tFar * p.ct * SLOW, cyc = Tsh + 3.5;
        tc = (tc + dt) % cyc;
        const r = Math.min(tc, Tsh) / SLOW * k;      // km
        const ringOn = tc < Tsh + 0.3;
        ring.visible = ringOn; ring.material.opacity = 0.8 * (1 - clamp((tc - Tsh) / 0.3, 0, 1));
        ring.set((i) => { const a = 2 * Math.PI * i / NR; return [gx + r * Math.cos(a), 0.04, gz + r * Math.sin(a)]; });
        flash.position.set(gx, 0.3, gz); flash.material.opacity = clamp(1 - tc / 0.4, 0, 1);
        micFl.forEach((g, i) => { const heard = p.t[i] * p.ct * SLOW; g.material.opacity = tc > heard ? clamp(1 - (tc - heard) / 1.2, 0.25, 1) : 0; });
        const drawn = tc > Tsh;
        h1.material.opacity = h2.material.opacity = drawn ? 0.95 : 0.15;
        const L = p.loc;
        cross.visible = xA.visible = xB.visible = errL.visible = drawn && !!L;
        if (L) { const lx = L[0] * k, lz = L[1] * k, d = 0.22;
          cross.position.set(lx, 0.1, lz); cross.material.opacity = 0.8;
          xA.set([lx - d, 0.06, lz - d], [lx + d, 0.06, lz + d]); xB.set([lx - d, 0.06, lz + d], [lx + d, 0.06, lz - d]);
          errL.position.set(lx + 0.9, 0.4, lz); }
      },
    };
  },
};
