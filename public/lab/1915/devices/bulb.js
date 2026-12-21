// 1915 lab, device "bulb": the X-ray bulb and its anticathode (the film's C04q).  Cathode rays strike the anticathode; out come the
// lines that belong to its metal, with a faint general radiation.  The reader picks the anticathode (platinum, or the rhodium bulb of
// summer 1913) and puts a sheet of aluminium in the way: each platinum line gets through in its own share, as A88 p.434 printed.
// No tube voltage, current or exposure appears: none is printed in the checked papers.
// Numbers: ../physics.js "bulb", "absorption_p434", "rhodium_1913", "sines_p438"; checked by ../verify_lab.py sections 2, 3, 5 and 6.
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, clamp, mesh, std, poly, label, xbulb, dots } from "./kit.js";
import { LINES, D100, asind, nm } from "./spec.js";

const AB = P.absorption_p434.Al_cm2_per_g, RHO = P.aluminium.density_g_cm3, TR = P.bulb.t_range_mm, TAB = P.table_p435.chamber_deg.rocksalt_100, F16 = P.fig16_p271.theta_deg;
const SN = P.sines_p438.values, REC = P.sines_p438.reciprocals_printed, RH = P.rhodium_1913;
const LCOL = { A: 0xee5a4a, B: 0xe8c15a, C: 0x56d6ea, R: 0xb48cff, r: 0x7fa8ff };
const keep = (k, t) => Math.exp(-AB[k] * RHO * t / 10);

function physics(s) {
  const an = s.an === "rh" ? "rh" : "pt", t = clamp(+s.t || 0, TR[0], TR[1]);
  const lines = LINES[an].map((L) => ({ ...L, f: an === "pt" ? keep(L.k, t) : null }));
  return { an, t, lines };
}
const pc = (f) => num(100 * f, 0) + "%";

export default {
  id: "1915-bulb",
  title: { zh: "X 射线球管：对阴极的金属决定谱线", en: "The X-ray bulb: the anticathode's metal decides the lines" },
  view: { pos: [0.6, 1.9, 6.8], target: [0.9, 0.1, 0], fov: 32, min: 3, max: 18, half: [3.4, 1.7] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <circle cx="120" cy="125" r="70" stroke="#8fe39a" stroke-opacity="0.55"/><path d="M120 40 L120 75" stroke="#cfa64e" stroke-width="6"/>
    <rect x="105" y="118" width="30" height="8" fill="#d9dde4" transform="rotate(-45 120 122)"/><circle cx="120" cy="122" r="8" fill="#fff2d0"/>
    <path d="M130 105 q12 -8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" stroke="#ee5a4a"/>
    <path d="M130 122 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#e8c15a"/>
    <path d="M130 139 q9 -8 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0" stroke="#56d6ea"/>
    <rect x="250" y="85" width="8" height="75" fill="#b8bcc2" fill-opacity="0.6" stroke="none"/></svg>`,
  controls: [
    { type: "seg", id: "an", label: { zh: "对阴极", en: "Anticathode" }, value: "pt",
      options: [{ v: "pt", label: { zh: "铂（通常用的球管）", en: "platinum (the usual bulb)" } }, { v: "rh", label: { zh: "铑（1913 年夏）", en: "rhodium (summer 1913)" } }] },
    { type: "slider", id: "t", label: { zh: "挡在路上的铝片厚度", en: "Aluminium sheet in the way" }, min: TR[0], max: TR[1], step: 0.01, value: P.bulb.t_default_mm,
      fmt: (v) => num(v, 2) + zh(" 毫米", " mm") },
  ],
  readouts: [
    { id: "lines", label: { zh: "射出的谱线", en: "Lines coming out" }, cls: "gold" },
    { id: "thru", label: { zh: "穿过铝片的份额", en: "Share through the aluminium" } },
    { id: "where", label: { zh: "在岩盐立方体面上反射的角度", en: "Where they reflect on rock salt's cube face" } },
    { id: "rel", label: { zh: "规律", en: "Pattern" } },
    { id: "gen", label: { zh: "一般辐射", en: "General radiation" } },
  ],
  read(s) {
    const ph = physics(s);
    if (ph.an === "pt") {
      const L = ph.lines;
      return {
        lines: L.map((x) => `${x.k} ${num(nm(x.lam), 4)}`).join(" · ") + zh(" 纳米", " nm"),
        thru: L.map((x) => `${x.k} ${pc(x.f)}`).join(" · ") + zh(`（${num(ph.t, 2)} 毫米）`, ` (${num(ph.t, 2)} mm)`),
        where: zh(`A ${num(F16.A, 1)}° · B ${num(F16.B, 1)}° · C ${num(F16.C, 1)}°（1913 年 6 月量的，4 月是 ${num(TAB[0] / 2, 2)}° · ${num(TAB[1] / 2, 2)}° · ${num(TAB[2] / 2, 2)}°）`,
          `A ${num(F16.A, 1)}° · B ${num(F16.B, 1)}° · C ${num(F16.C, 1)}° (measured June 1913; April ${num(TAB[0] / 2, 2)}° · ${num(TAB[1] / 2, 2)}° · ${num(TAB[2] / 2, 2)}°)`),
        rel: zh(`4 月：1/sin θ = ${num(REC[0], 2)}、${num(REC[1], 2)} 和 ${num(REC[2], 2)}，等差，频率也等差`, `April: 1/sin θ = ${REC.map((x) => num(x, 2)).join(", ")}, evenly spaced, so are the frequencies`),
        gen: zh("连续的一片，强度不小", "a continuous spread, quite strong"),
      };
    }
    const a = (lam) => num(asind(lam / (2 * D100)), 2);
    return {
      lines: zh(`主线 ${num(nm(RH.lambda_main_cm), 4)} · 弱线 ${num(nm(RH.lambda_weak_cm), 4)} 纳米`, `main ${num(nm(RH.lambda_main_cm), 4)} · weak ${num(nm(RH.lambda_weak_cm), 4)} nm`),
      thru: zh("这几篇论文没有印铑线在铝里的吸收系数", "no absorption coefficient for rhodium's lines is printed in these papers"),
      where: zh(`主线 ${a(RH.lambda_main_cm)}° · 弱线 ${a(RH.lambda_weak_cm)}°（算的，图 1 约 ${RH.fig1_read_deg.R1}°、${RH.fig1_read_deg.r1}°）`,
        `main ${a(RH.lambda_main_cm)}° · weak ${a(RH.lambda_weak_cm)}° (computed; Fig. 1 about ${RH.fig1_read_deg.R1}°, ${RH.fig1_read_deg.r1}°)`),
      rel: zh(`约为铂 B 线的一半：${num(RH.lambda_main_cm / LINES.pt[1].lam, 2)}`, `about half platinum's B: ${num(RH.lambda_main_cm / LINES.pt[1].lam, 2)}`),
      gen: zh("相对很少", "relatively little"),
    };
  },
  foot: {
    zh: "铂对阴极是当时通常用的球管。从球管出来的均匀射线是对阴极金属的特征辐射，铂除了一般的非均匀辐射，还发出几组这样的射线（W. H. Bragg 和 W. L. Bragg，<i>Proc. R. Soc. A</i> 89 (1913) 第 277 页）。铑对阴极的球管是为了得到波长约为铂一半的射线而做的：一条很强的主线 0.607 × 10⁻⁸ 厘米，一条弱得多的 0.533 × 10⁻⁸ 厘米，非均匀辐射相对很少（同一篇第 277–278 页）。铂三条线的波长全用 6 月那篇自己的数：岩盐 (100) 面上第一级的角度 13.5°、11.4° 和 9.8°（<i>Proc. R. Soc. A</i> 89 第 271 页图 16），λ = 2 × 0.2815 纳米 × sin θ，0.2815 纳米是同一篇由密度 2.15 算出的间距。论文印的 1.10 × 10⁻⁸ 厘米是三个面的平均。本页早先的 0.1126 纳米是 4 月的角度配 6 月的密度，现在两篇不混用。4 月的角度是第 435 页表里电离室角度的一半，4 月的正弦 0.236、0.200 和 0.173 的倒数 4.24、5 和 5.78 是等差的（<i>Proc. R. Soc. A</i> 88 第 438 页）。铝里的质量吸收系数：A 25.5，B 18.8，C 10.6 厘米²/克（第 434 页，“大概准到 5%”，C 最不可靠，可能偏低）。穿过的份额 = exp(−系数 × 2.699 克/厘米³ × 厚度)，铝的密度 2.699 是今天的值（NIST 表 1）。射线在不同球管状态下不变（第 434 页）。球管的电压和电流，还有曝光时间，这几篇论文都没有印，本页不显示。波列的长短按真实比例画，但放大了无数倍。阴极射线和玻璃的绿光是示意，一般辐射的光点也是，铝片画厚了。",
    en: "A platinum anticathode was 'the commonly used bulb'; the homogeneous beams from a bulb are 'characteristic radiations of the metal of the anticathode', and platinum emits several besides the heterogeneous radiation (W. H. Bragg and W. L. Bragg, <i>Proc. R. Soc. A</i> 89 (1913) p. 277). The rhodium bulb was built to get rays of about half platinum's wavelength: one very strong main beam of 0.607 × 10⁻⁸ cm, a much less intense one of 0.533 × 10⁻⁸ cm, and relatively little heterogeneous radiation (same paper, pp. 277–278). Platinum's three wavelengths all come from the June paper: its own first-order angles on rock salt (100), 13.5°, 11.4° and 9.8° (<i>Proc. R. Soc. A</i> 89 p. 271 Fig. 16), λ = 2 × 0.2815 nm × sin θ, 0.2815 nm being that paper's spacing from the density 2.15. The paper's printed 1.10 × 10⁻⁸ cm is the mean over three faces. An earlier version of this page gave 0.1126 nm, April's angle with June's density; the two papers are not mixed now. April's angles are half the chamber angles of the table on p. 435; April's sines 0.236, 0.200, 0.173 have reciprocals 4.24, 5, 5.78, evenly spaced (<i>Proc. R. Soc. A</i> 88 p. 438). Mass absorption coefficients in aluminium: A 25.5, B 18.8, C 10.6 cm²/g (p. 434, 'perhaps right to 5 per cent', C the most doubtful and probably too low); share through = exp(−coefficient × 2.699 g/cm³ × thickness), aluminium's density 2.699 being today's value (NIST Table 1). The rays do not change with the state of the bulb (p. 434). No tube voltage, current or exposure is printed in these papers, so none is shown. The wave trains have their true length ratios but are enlarged beyond measure; the cathode rays, the green glow of the glass and the specks of general radiation are drawn, and the sheet is drawn thicker.",
  },

  create(ctx) {
    const { scene, tier } = ctx;
    const R = 1.0, AX = 2.0;
    const bulb = xbulb(R); scene.add(bulb);
    // cathode rays from the cup down to the anticathode
    const cath = dots((u) => [0.01 * Math.sin(u * 40), R * 0.55 - u * R * 0.55, 0], [10, 16, 24][tier] ?? 16, 0.025, COL.CATH); scene.add(cath);
    // the aluminium sheet: width drawn x 6 so that 0.5 mm shows
    const alM = std({ color: COL.AL, metalness: 0.5, roughness: 0.45, transparent: true, opacity: 0.7 });
    const al = mesh(new THREE.BoxGeometry(1, 1.6, 1.3), alM, AX, 0, 0); scene.add(al);
    const alL = label("", COL.CHALK, 0.18); alL.position.set(AX, 1.0, 0); scene.add(alL);
    // wave trains, one per line, in the x-y plane at different depths; drawn wavelength 0.3 x (lambda / 1e-8 cm)
    const N = 260, X0 = 0.15, X1 = 4.0;
    const trains = ["A", "B", "C", "R", "r"].map((k) => { const l = poly(N, LCOL[k], 0.95); scene.add(l); return { k, l }; });
    const tags = ["A", "B", "C", "R", "r"].map((k) => { const s = label(k === "R" ? zh("主", "main") : k === "r" ? zh("弱", "weak") : k, LCOL[k], 0.22); scene.add(s); return s; });
    // general radiation: faint specks spread over a cone
    const NG = [60, 120, 200][tier] ?? 120;
    const gm = new THREE.MeshBasicMaterial({ color: COL.XR, transparent: true, opacity: 0.4, depthWrite: false });
    const gen = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), gm, NG); gen.frustumCulled = false; scene.add(gen);
    let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const gp = Array.from({ length: NG }, () => [rnd(), (rnd() - 0.5) * 0.9, (rnd() - 0.5) * 0.9]);
    const M4 = new THREE.Matrix4();
    let key = "";
    return {
      update(dt, t, s) {
        const ph = physics(s), w = 0.03 + ph.t * 0.6;
        al.scale.set(w, 1, 1); al.visible = ph.t > 0.001;
        const k2 = ph.t.toFixed(2); if (k2 !== key) { key = k2; alL.set(ph.t > 0.001 ? `${num(ph.t, 2)}${zh(" 毫米铝", " mm Al")}` : ""); }
        bulb.glow(0.85 + 0.06 * Math.sin(11 * t));
        cath.put(t * 1.6, 0.95);
        const show = ph.an === "pt" ? ["A", "B", "C"] : ["R", "r"];
        trains.forEach(({ k, l }, i) => {
          const L = ph.lines.find((x) => x.k === k);
          l.visible = !!L; tags[i].visible = !!L; if (!L) return;
          const j = show.indexOf(k), z = (j - (show.length - 1) / 2) * 0.2, y = -(j - (show.length - 1) / 2) * 0.42;
          // amplitude drawn as the square root of the drawn intensity; past the sheet it carries the share that gets through
          const lw = 0.3 * L.lam * 1e8, amp0 = 0.16 * Math.sqrt(L.h / LINES.pt[1].h), f = L.f ?? 1;
          l.set((n) => { const x = X0 + (X1 - X0) * n / (N - 1); const a = x < AX ? amp0 : amp0 * Math.sqrt(f); const q = 2 * Math.PI * (x - 0.9 * t) / lw;
            const fan = Math.min(1, x / 1.1); return [x, fan * y + a * Math.sin(q), fan * z]; });
          tags[i].position.set(X1 + 0.22, y, z);
        });
        const go = ph.an === "pt" ? 0.38 : 0.12; gm.opacity = go;
        for (let i = 0; i < NG; i++) { const g = gp[i]; const u = ((g[0] + 0.25 * t) % 1); const x = 0.2 + u * 3.6; const sp = 0.15 + 0.45 * u;
          M4.makeScale(0.018, 0.018, 0.018); M4.setPosition(x, g[1] * sp * 1.6, g[2] * sp * 1.6); gen.setMatrixAt(i, M4); }
        gen.instanceMatrix.needsUpdate = true;
      },
    };
  },
};
