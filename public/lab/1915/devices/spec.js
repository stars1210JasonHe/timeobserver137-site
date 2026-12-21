// 1915 lab: the spectrum model shared by the devices "spectrometer" and "bulb" (not a device itself).  physics.json "spectrum_model"
// says it in words; verify_lab.py sections 3 to 5 recompute the same numbers.
import P from "../physics.js";

const RAD = Math.PI / 180;
export const sind = (x) => Math.sin(x * RAD);
export const asind = (x) => Math.asin(x) / RAD;
const RS = P.rocksalt, TAB = P.table_p435.chamber_deg, F16 = P.fig16_p271.theta_deg, RH = P.rhodium_1913, DM = P.diamond_1913, F3 = P.fig3_drawn;

// rock salt's spacing from its density (the film's route): 2 d^3 rho = 58.5 x 1.64e-24 g
export const D100 = Math.cbrt(RS.M_NaCl * RS.m_H_g / (2 * RS.rho_g_cm3));                  // 2.8152e-8 cm
// platinum's three lines: 2 d sin theta with June's own angles on rock salt (100), first order (A89 p.271 Fig. 16: 13.5, 11.4, 9.8 deg)
export const LAM = { A: 2 * D100 * sind(F16.A), B: 2 * D100 * sind(F16.B), C: 2 * D100 * sind(F16.C) };      // cm
// the lines of each anticathode; h = drawn height of the first-order peak (Fig. 3 heights; rhodium's weak line 0.2 of the main, drawn)
export const LINES = {
  pt: [{ k: "A", lam: LAM.A, h: F3.peaks.A1[1] }, { k: "B", lam: LAM.B, h: F3.peaks.B1[1] }, { k: "C", lam: LAM.C, h: F3.peaks.C1[1] }],
  rh: [{ k: "R", lam: RH.lambda_main_cm, h: F3.peaks.B1[1] }, { k: "r", lam: RH.lambda_weak_cm, h: 0.2 * F3.peaks.B1[1] }],
};
export const CRYSTALS = P.crystals;
export function spacing(key) {
  const c = CRYSTALS[key];
  if (c.d_from === "density") return D100;
  if (c.d_from === "cube") return D100 * 2 / Math.sqrt(3);                // {111} further apart than {100} as 2 : sqrt3 (A88 p.435)
  if (c.d_from === "printed") return DM.d111_printed_cm;                  // diamond (111): 2.03e-8 (A89d p.279)
  return LAM.B / (2 * sind(TAB[c.printed][1] / 2));                       // worked back from its own printed B angle, first order
}
// drawn order heights: second orders about 0.38 of the first (Fig. 3), third a trace (B3), then smaller
const ORD = [0, 1, 0.38, 0.08, 0.04, 0.02];
function orderFactor(key, n) {
  const c = CRYSTALS[key];
  if (c.no_second && n % 4 === 2) return 0;                               // diamond: 'there is no second order spectrum' (A89d p.279)
  if (c.odd_weak && n % 2 === 1) return 0.12;                             // rock salt (111): the odd spectra 'not at all strongly marked'
  return 1;
}
// every peak below 90 deg: line, order, glancing angle, drawn height
export function peaks(key, an) {
  const d = spacing(key), out = [];
  for (const L of LINES[an]) for (let n = 1; n < ORD.length; n++) {
    const s = n * L.lam / (2 * d); if (s >= 1) break;
    const h = L.h * ORD[n] * orderFactor(key, n);
    out.push({ k: L.k, n, lam: L.lam, th: asind(s), h });
  }
  return out;
}
// the pencil's angular width from the bulb slit (A88 p.429) and the drawn peak width
export const SLITS = P.spectrometer_1913.bulb_slit_width_mm;              // [2, 0.75]
export const pencilDeg = (w) => (w / (P.spectrometer_1913.bulb_slit_from_anticathode_cm * 10)) / RAD;
export const sigma = (w) => 0.12 + 0.35 * pencilDeg(w);
// the general reflection (drawn): Fig. 3's floor, as a function of the wavelength the crystal picks (2 d sin theta)
export function floorAt(th, key, an) {
  const F = F3.floor, s = Math.min(0.999, spacing(key) * sind(th) / D100);
  const t = Math.max(6.5, asind(s));
  return (F.c + F.a1 * Math.exp(-(t - F.t0) / F.tau1) + F.a2 * Math.exp(-(t - F.t0) / F.tau2)) * (an === "rh" ? 0.3 : 1);
}
// the current at a crystal setting: floor + peaks; best = the peak giving most here
export function current(th, key, an, w, list = peaks(key, an)) {
  const sg = sigma(w), fl = floorAt(th, key, an);
  let pk = 0, best = null;
  for (const p of list) { const c = p.h * Math.exp(-0.5 * ((th - p.th) / sg) ** 2); pk += c; if (!best || c > best.c) best = { ...p, c }; }
  return { fl, pk, total: fl + pk, best };
}
export const nm = (cm) => cm * 1e7;
