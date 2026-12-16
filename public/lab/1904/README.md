# 1904: the density of nitrogen

Device `globe` (`index.html?d=globe`): the same glass globe filled with nitrogen and weighed. The reader picks where the nitrogen came
from (air, or a compound) and how it was made, sets the temperature and the pressure, and can pass the gas over hot magnesium,
which takes the nitrogen out.

## What is measured, what is computed, what is only drawn

| on the page | kind | value and source |
|---|---|---|
| "measured, standard conditions" | **measured** | weight of the gas in the globe, per method: air 2.3103 / 2.3100 / 2.3102 g (hot copper 1892, hot iron 1893, ferrous hydrate 1894); compounds 2.3001 / 2.2990 / 2.2987 / 2.2985 g (nitric oxide, nitrous oxide, ammonium nitrite, urea). Rayleigh and Ramsay, *Phil. Trans. R. Soc. A* 186 (1895), pp. 187 and 189 |
| ammonia row | **measured, no weight** | "about one-half per cent" lighter; no globe weight printed. Rayleigh, *Proc. R. Soc.* 55 (1894), p. 340 |
| globe volume 1.838 L | computed | 2.2990 g (compound mean) / 1.2511 g/L (density of compound nitrogen, *Phil. Trans.* A 186 p. 189) |
| "gas in the globe (model)" | computed | compound mean 2.2990 g × (p/760 mmHg) × (273.15 K / T); for nitrogen from air × 1.00504 (argon share below) |
| argon share 1.18 % | **modern value**, not 1894 | argon / (nitrogen + argon) in today's dry air: 0.934 / (78.084 + 0.934). Rayleigh's two densities imply 1.14 % |
| "heavier than compound nitrogen" | computed | model mass minus compound mass at the same T and p |
| residue 21.7 mL | computed | 1.18 % of the globe volume; argon at the set T and p before the magnesium |
| balance pointer | **drawn** | its tilt is the computed difference, exaggerated many times so that milligrams show |
| molecules | **drawn** | blue capsules = nitrogen, gold balls = argon; count ∝ p/T, argon at its true share (rounded, at least one); speed ∝ √T. Each ball stands for ~10²⁰ molecules |
| hot magnesium | **drawn** | an orange glow; the nitrogen fades out over ~1.5 s, the argon stays |

**The model and the measurement differ, and the page shows both.** At 0 °C and 760 mmHg the model gives 2.3106 g for nitrogen from
air; the three measured weights average 2.3102 g (0.4 mg less). The model's gap to compound nitrogen is 11.6 mg; the measured gap is
11.2 mg. The model uses today's argon share, so it is not a reconstruction of 1894.

Not modelled: the oxygen, carbon dioxide and water Rayleigh removed before weighing; the buoyancy and temperature corrections he
applied; the other noble gases in air (neon, helium, about 0.002 %).

## Checks

`verify_lab.py` recomputes every row above from `physics.json` (globe volume, model mass, the gap, the argon share implied by
Rayleigh's densities, the residue) and fails on a mismatch. Its controls: an argon share of 0.5 % and an argon molar mass of 32 g/mol
must both fail, and do.
