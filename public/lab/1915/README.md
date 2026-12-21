# 1915: W. H. Bragg and W. L. Bragg, X-rays and crystal structure

Four devices. The page order is `spectrometer` (the default: turn a crystal, find the peaks), then `mica`, `bulb`, `sound`.
From the film: `spectrometer` is R1 with C04, C04p, C04b and C12 (C15's rhodium line on diamond is one of its settings), `mica` R2 with C29a and C29b,
`bulb` C04q, `sound` C16 with C20. All numbers are in `physics.json`; `verify_lab.py` recomputes every derived value from it and fails
on a mismatch (see Checks). `devices/spec.js` holds the spectrum model that `spectrometer` and `bulb` share.

Status words used below and in `physics.json`:
**checked** = read on the page image of the printed source, in the film's source check (`PAGE` in `physics.json`);
**checked for this lab** = read on the page image while building this lab, 2026-12-18 (`PAGE, read for this lab`);
**text layer** = read in the OCR text, the page image not read (`TEXT`);
**modern value** = today's constant or measurement;
**INFERRED** = worked back from other printed numbers, not printed itself;
**computed** = computed here from the entries above it;
**choice** = a setting of this page, not a measurement;
**UNVERIFIED** = not traced to a checked document;
**drawn** = a picture, not a number.

Ratios: no share of a mixture appears. "Share through" is the share of one line's intensity (energy per second) that passes an
aluminium sheet. Sine ratios are ratios of the sines of glancing angles.

Papers: **A88** = W. H. Bragg and W. L. Bragg, "The Reflection of X-rays by Crystals", *Proc. R. Soc. A* 88 (1913) 428–438 (received
7 April 1913). **A89** = W. L. Bragg, "The Structure of some Crystals as indicated by their Diffraction of X-rays", *Proc. R. Soc. A* 89
(1913) 248–277. **A89d** = W. H. Bragg and W. L. Bragg, "The Structure of the Diamond", *Proc. R. Soc. A* 89 (1913) 277–291. **N90** =
W. L. Bragg, "The Specular Reflection of X-rays", *Nature* 90 (12 December 1912) 410.

## Device `spectrometer`: the X-ray ionisation spectrometer (`index.html?d=spectrometer`)

The lead box with the bulb, the bulb slit and a second slit, the brass table with the crystal, the arm with the ionisation chamber and
its electroscope, and a chart of the current against the crystal's angle. The reader picks the crystal, the bulb's anticathode and the
bulb slit, and turns the crystal; the chamber follows at twice the angle.

Controls: crystal (rock salt (100), rock salt (111), iron pyrites (100), calcite cleavage plane, potassium ferrocyanide, diamond (111));
anticathode (platinum, rhodium); bulb slit (0.75 mm, 2 mm); glancing angle θ 3–50°.
Readouts: the current (large: line X order n / a small peak / rising near a peak / the general reflection only); θ and the chamber at 2θ;
the plane spacing d and how it was obtained; 2d sin θ and, on a peak, n × λ; the angles printed in 1913 for this crystal.

Model: **computed**. Peaks at sin θ = nλ / 2d. Platinum's three wavelengths all come from the June paper (A89): λ = 2 d sin θ with
its own first-order angles on rock salt (100), 13.5°, 11.4° and 9.8° (p. 271 Fig. 16), and its own density spacing d = 0.2815 nm. The
paper's printed 1.10 × 10⁻⁸ cm is the mean over three faces (V/λ³ = 33.3). An earlier version of this page gave B as 0.1126 nm, April's
angle with June's density; the two papers are not mixed now, and nothing is scaled by April's sine ratios. Rhodium's lines are the
printed ones. The other crystals' spacings come from the rules in the table. The current
curve is **drawn**: Fig. 3 curve I of A88 (p. 431), read point by point for the film and fitted as a falling floor plus Gaussian peaks;
the floor is taken as a function of the wavelength the crystal picks (2 d sin θ); peak heights from Fig. 3, second orders 0.38 of the
first, third 0.08, fourth 0.04, fifth 0.02; peak width 0.12° + 0.35 × the pencil's angular width; rhodium's floor × 0.3 ("relatively
little heterogeneous radiation"), its weak line 0.2 of the main.

| on the page | kind | value and source |
|---|---|---|
| chamber 15 cm long, 5 cm across, sulphur dioxide; ionisation chamber in place of the telescope | **checked** | A88 p. 428 |
| bulb slit 3.3 mm long, 2 mm or 0.75 mm wide, 12 cm from the anticathode; chamber slit 2 mm × 5 mm, cut to 0.75 mm; both slits 8 cm from the axis; bulb kept very soft | **checked for this lab** | A88 p. 429 |
| pencil 0.36° (0.75 mm slit) or 0.95° (2 mm) wide | computed | slit / 120 mm; p. 429: "about a third of a degree" for 0.75 mm |
| chamber at twice the crystal's angle, both swept together | **checked for this lab** | A88 p. 430 |
| printed chamber angles A, B, C: rock salt (100) 27.3, 23.1, 19.9; (111) 48.5, 40.2, 34.0; pyrites 28.5, 24.2, 20.8; ferrocyanide 27.2, 23.1, 19.8; calcite 25.4, 21.6 | **checked for this lab** | A88 p. 435 table ("probably within 1 per cent of the truth") |
| April's sines 0.236, 0.200, 0.173 (rock salt cube face); used in `bulb` for the reciprocals only | **checked for this lab** | A88 p. 438 |
| June's first-order angles on rock salt {100}: A 13.5°, B 11.4°, C 9.8° (printed sines ·233, ·198, ·170) | **checked for this lab** | A89 p. 271 Fig. 16 (archive.org page image), confirmed by the requester's read |
| Fig. 16's second-order labels in the same panel (sin 19·25 = ·332, sin 20° = ·350) | not used | their printed sines and angles disagree (sin 19.25° = 0.330, sin 20° = 0.342); verify_lab.py measures it |
| rock salt d = 0.2815 nm | computed | 2 d³ × 2.15 = 58.5 × 1.64 × 10⁻²⁴ g; the three numbers **checked**, A89 p. 276 (the film shows 0.282 nm) |
| platinum λ: A 0.1314, B 0.1113, C 0.0958 nm | computed | 2 × 0.2815 nm × sin 13.5°, sin 11.4°, sin 9.8° |
| rock salt (111): d = 2/√3 × d(100) = 0.3251 nm; the printed angles are second order; odd orders weak | **INFERRED** | A88 p. 435 ("further apart ... in the ratio 2 : √3"; sines 0.200 and 0.344), pp. 435–436 ("a spectrum ... at half the angles ... not at all strongly marked") |
| pyrites 0.2655, calcite 0.2970, ferrocyanide 0.2779 nm | **INFERRED** | each from its own printed B angle, first order: d = λ_B / (2 sin(B/2)) |
| diamond (111): d = 2.03 × 10⁻⁸ cm, no second order | **checked for this lab** | A89d p. 279 |
| rhodium lines 0.607 and 0.533 × 10⁻⁸ cm | **checked for this lab** | A89d pp. 277–278 |
| rhodium on rock salt (100), as read off Fig. 1: R₁ about 6.2°, r₁ 5.45°, R₂ 12.5° | read off the figure for this lab | A89d p. 278 Fig. 1 (about 0.1° reading) |
| B in the papers: 1.78 or 0.89 × 10⁻⁸ cm (April), 1.10 × 10⁻⁸ cm (June, mean over three faces), in the notes | **checked** | A88 p. 437; A89 p. 276 |
| current curve, peak heights and widths, general reflection, ions, electroscope leaf, the look of the instrument | **drawn** | shape after A88 p. 431 Fig. 3 curve I |

The computed peaks against April's printed table (chamber angles, verify_lab.py section 4):
- rock salt (100): 27.00, 22.80, 19.60, each 0.30° below the printed 27.3, 23.1, 19.9 (1.1 %, 1.3 %, 1.5 %). That is June's angles
  against April's table; the "printed in 1913" readout keeps April's numbers and states the gap.
- pyrites 28.67, 24.20, 20.80; ferrocyanide 27.36, 23.10, 19.86; calcite 25.57, 21.60: all within 1 %. Their spacings are worked back
  from their own printed B angles, so B sits exactly on the printed value whatever λ_B is, the spacings scale with λ_B (pyrites
  0.2686 → 0.2655 nm, calcite 0.3005 → 0.2970, ferrocyanide 0.2812 → 0.2779), and A and C move only with the June ratios
  sin 13.5°/sin 11.4° and sin 9.8°/sin 11.4° (before: April's 0.236/0.200 and 0.173/0.200).
- rock salt (111), second order: 47.70, 40.04, 34.29 against 48.5, 40.2, 34.0. A is 1.7 % low, outside the paper's own 1 %. C is
  0.29° above the measured 34.0°; the page draws the computed place and gives the measured one in the readout. In sines, the printed
  (111)/(100) ratio for C is sin 17.0° / sin 9.95° = 1.692 against √3 = 1.732, 2.3 % below. The 34.0° is as printed: A88 p. 435
  table, and Fig. 3 curve II on p. 431 (per the requester's page check; curve II was not read for this lab).

## Device `mica`: reflection from mica, December 1912 (`index.html?d=mica`)

The small bulb, a series of stops, a slip of mica on thin aluminium on a turntable, and the plate square to the beam with a centimetre
scale. The plate shows the direct spot and the reflected one.

Controls: glancing angle on the mica 2–15°; plate distance 5–30 cm; 1 mm of aluminium before the plate (on, off).
Readouts: the angle of incidence from the normal; the reflected ray's turn 2θ; the spots' separation D tan 2θ; how far the spot moves
for one more degree of mica; the reflected spot (drawn).

Model: **computed**, a mirror: the reflected ray leaves at the glancing angle it came in at, so it turns by 2θ; the plate is square to
the beam at distance D.

| on the page | kind | value and source |
|---|---|---|
| pencil through a series of stops; incidence 80° on mica about 1 mm thick on thin aluminium; plate behind shows the reflected spot and the direct one; angle and distance varied, "the laws of reflection were obeyed"; a few minutes' exposure; 1 mm aluminium "cut off the reflected rays considerably"; 0.1 mm slips as strong as an infinite thickness; "much stronger as glancing incidence is approached" | **checked for this lab** | N90 p. 410 |
| glancing 10° by default (= incidence 80°) | computed | 90° − 80° |
| glancing range 2–15°, distance 5–30 cm | **choice** | the letter prints no range |
| distance 14 cm by default | **choice** | the film's distance |
| separation 14 × tan 20° = 5.10 cm at the defaults; 0.56 cm more per degree of mica | computed | D tan 2θ |
| plate 9 × 24 cm, spot brightness, the aluminium's effect | **drawn** | |

## Device `bulb`: the X-ray bulb and its anticathode (`index.html?d=bulb`)

A bulb cut open: the cathode, the cathode rays, the anticathode at 45°, and the wave trains of its lines leaving through an aluminium
sheet, with faint specks of general radiation. The reader picks the anticathode and the thickness of aluminium.

Controls: anticathode (platinum, rhodium); aluminium 0–0.5 mm.
Readouts: the lines and their wavelengths; the share of each line through the aluminium; where they reflect on rock salt's cube face;
the pattern (platinum: the reciprocals of the sines evenly spaced; rhodium: about half platinum's B); the general radiation.

Model: **computed**. Share through = exp(−(μ/ρ) × ρ_Al × t). No tube voltage, current or exposure is shown: none is printed in these
papers. Rhodium's absorption in aluminium is not printed in them, so none is shown.

| on the page | kind | value and source |
|---|---|---|
| platinum anticathode "the commonly used bulb"; the homogeneous beams are characteristic radiations of the anticathode's metal | **checked** | A89d p. 277 |
| rhodium bulb built for about half platinum's wavelength: 0.607 × 10⁻⁸ cm strong, 0.533 × 10⁻⁸ cm much weaker, relatively little heterogeneous radiation | **checked for this lab** | A89d pp. 277–278 |
| mass absorption in aluminium A 25.5, B 18.8, C 10.6 cm²/g ("perhaps right to 5 per cent"; C "probably too low") | **checked for this lab** | A88 p. 434 |
| aluminium 2.699 g/cm³ | **modern value** | NIST X-ray Mass Attenuation Coefficients, Table 1 (the value the 1901 lab uses) |
| through 0.1 mm: A 50 %, B 60 %, C 75 % | computed | exp(−25.5 × 2.699 × 0.01) = 0.502, and so on |
| reflection angles A 13.5°, B 11.4°, C 9.8° (June), with April's 13.65°, 11.55°, 9.95° beside them | **checked for this lab** / computed | A89 p. 271 Fig. 16; April's are half the chamber angles of A88 p. 435 |
| reciprocals 4.24, 5, 5.78, evenly spaced | **checked for this lab** | A88 p. 438 |
| rhodium on rock salt: 6.19°, 5.43° (Fig. 1 about 6.2°, 5.45°) | computed | asin(λ / 2d) with d = 0.2815 nm |
| rhodium / platinum B = 0.545 (shown 0.55) | computed | 0.607 / 1.1129 |
| the rays do not change with the state of the bulb | **checked for this lab** | A88 p. 434 |
| wave trains (true length ratios, enlarged), cathode rays, the glass's green glow, the general radiation's specks | **drawn** | |

## Device `sound`: sound ranging (`index.html?d=sound`)

A map seen from above, 1 km grid: three microphones in a line, a gun, the ring of its report spreading, the microphones lighting as it
reaches them, then the two curves the time differences give and their crossing.

Controls: the gun's distance 3–9 km and bearing −40° to 40°; the true air temperature −10 to 30 °C; the temperature the plotters
assume −10 to 30 °C.
Readouts: the speed of sound, true and assumed; the arrival times; the two time differences; where the curves cross; how far that is
from the gun.

Model: **computed**. c = √(γ p / ρ) with ρ ∝ 1/T, so c = 332.1 m/s × √(T / 273.15 K). Each time difference times the assumed speed
fixes one hyperbola branch (foci at the two microphones); the crossing is found by Newton's method (`locate()` in `devices/sound.js`,
the same algorithm in `verify_lab.py`). Wind, humidity and the ground are left out.

| on the page | kind | value and source |
|---|---|---|
| γ of air 1.408 = mean of Röntgen 1.4053, Wüllner 1.4053, Kayser 1.4106, Jamin and Richard 1.41 (4 values) | **checked** (in the 1904 lab) | Rayleigh and Ramsay, *Phil. Trans. A* 186 (1895) p. 229 |
| one litre of air at 0 °C and 760 mm weighs 1.29327 g | **checked** (in the 1904 lab) | same, p. 205 |
| 760 mm = 101325 Pa | definition | the standard atmosphere |
| 332.1 m/s at 0 °C, 341.1 m/s at 15 °C | computed | √(1.408 × 101325 / 1.29327) |
| three microphones 2 km apart in a line | **choice** | the 1915 bases and spacings are not in the sources used here |
| the recorder paid almost no attention to the shell-wave and responded powerfully to the gun's report (in the notes) | **text layer** | W. L. Bragg 1962, in *Fifty Years of X-ray Diffraction* (IUCr) |
| the ring's speed on screen, the gun, the hut | **drawn** | |

The shell's own wave is not drawn: the sources give no speed for it.

## Not made

- R3 (the Adelaide hand X-ray of 1896): the only number in the checked documents is a five-minute exposure, from a secondary source; no
  tube, voltage or distance. What bone and flesh do to X-rays is the 1901 lab's device.
- C05 (rock salt), C06 (diamond), C08 (planes in a crystal), C02 and C25 (lattice avenues), C18 (zoom to the atoms), C19 (myoglobin):
  structure and concept pictures with no quantity for the reader to change. The spacings of rock salt and diamond are read out in
  `spectrometer`.
- C03 (Laue rings) and C24 (Laue's plate set-up through zinc blende): the 1914 episode's apparatus.
- C01 (radium alpha tracks): no ranges in the checked documents.
- The Manim clips C07, C09–C11, C13, C13b, C14, C15, C17, C21–C23, C26–C28, C30–C38: derivations, page crops, people, nominations and
  time lines, and concept pictures (C36, C38). Their physics (2 d sin θ = n λ, d from the density, the rhodium line on diamond) is in `spectrometer`.

## Checks

`python verify_lab.py` reads `physics.json`, recomputes every derived value and ends with `RESULT ALL PASS (0 failures)`. Its controls
(lines starting `CTRL ok`) are deliberately wrong inputs that must be rejected: the slit's distance to the axis in place of its distance
to the anticathode, degrees converted the wrong way, the chamber angle in place of half of it, one atom per small cube with the whole
molecule's mass, April's density in place of June's, April's sine 0.200 in place of sin 11.4° for B, C scaled from B by April's sine
ratio (0.0963 nm) in place of June's own C (0.0958 nm), the (111) peaks read as first order, a wrong line on a crystal or on diamond, μ/ρ
without the density, a mirror turning the ray by θ instead of 2θ, Newton's isothermal sound (γ = 1), and a solver that ignores the
speed. Two printed means come with their lists and counts (Table X of A89, 32.5, 33.9, 33.5 → 33.3 from 3 faces; γ of air from 4
observers → 1.408); each is checked with every single value deleted, and each deletion must fail. The page images corrected two OCR
misreads in the A88 p. 435 table (pyrites A 28.6 → 28.5, zinc blende C 27.6 → 27.5; `table_p435.ocr_misreads`). The exclusion of
Fig. 16's second-order labels is measured, not asserted: their printed sines miss the sines of their angles by 0.0023 and 0.0080, while
the three first-order labels agree to 0.001.

Left out: zinc blende (its A and C printed "(approx.)", and its readings "not corrected for errors of setting") and potassium bichromate (its two angles fit neither A : B nor B : C within 2 %).
