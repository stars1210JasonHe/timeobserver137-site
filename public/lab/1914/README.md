# 1914: Laue, the diffraction of X-rays by crystals

Four devices. The page order is `apparatus` (the default: the 1912 set-up and its plates), then `grating`, `lattice`, `zincblende`.
From the film: `apparatus` is C05 (with C01, C02, C22, C06 and the page beats of Tafel I Fig. 1 and Tafel II Fig. 5), `grating` C09
(with C11, C24), `lattice` C04, C10, C12, C13, C14, `zincblende` C15, C16 (with C06 and the Tafel II Fig. 5 page beat). All numbers are
in `physics.json`; `verify_lab.py` recomputes every derived value from it and fails on a mismatch (see Checks).

Status words used below and in `physics.json`:
**checked** = read on the page image of the printed source (`PAGE` in `physics.json`);
**text layer** = read in the OCR text of the source by the film's physics check, the page image not read for this lab (`TEXT`);
**measured on the plate** = measured here or in the film's physics check on a scan of the printed plate (`MEASURED-ON-PLATE`);
**modern value** = today's constant or a modern measurement;
**INFERRED** = worked out here from other numbers, not printed;
**UNVERIFIED** = not traced to a checked document;
**chosen** = a setting picked for the page (a tolerance, a range for the reader), not a number from any source;
**drawn** = a picture, not a number.

Short names: "FKL" is W. Friedrich, P. Knipping, M. Laue, *Interferenz-Erscheinungen bei Röntgenstrahlen*, Sitzungsberichte der
Bayerischen Akademie der Wissenschaften, math.-phys. Klasse, 1912, pp. 303–322 with Tafel I–V (Laue's theory pp. 303–311, the
experiments pp. 311–322). "Laue 1912b" is M. Laue, *Eine quantitative Prüfung der Theorie für die Interferenz-Erscheinungen bei
Röntgenstrahlen*, same volume, pp. 363–373. "Friedrich 1922" is W. Friedrich, *Die Naturwissenschaften* 10 (1922) p. 363 ff.

No tube voltage appears anywhere: the papers print the current (2–10 mA) and the hardness (6–12 Wehnelt), not a voltage.

## Device `apparatus`: the 1912 set-up and where the plate must stand (`index.html?d=apparatus`)

The tube, four pinholes in a lead box, the crystal on its holder, and plates beside the crystal (along the beam) and behind it (across
the beam). The plate behind shows the spots measured on the printed plates.

Controls: the run (copper sulphate, the first plate, provisional set-up; copper sulphate, the repeat, definitive set-up; zinc blende);
the plate (beside or behind); the distance of the plate behind, 10–80 mm; turn the crystal about the beam, 0–180°; exposure 0–20 h.
Readouts: what the plate shows; the distances printed for this run; the size of the figure against the figure at 35 mm; whether the
turned figure falls back on itself (mean mismatch in % of the mean spot radius); pinholes and tube for this run; the exposures printed.

Model: geometry only. A ray at angle θ from the beam meets a plate across the beam at distance z at r = z tan θ, so the whole figure grows
in proportion to z and the spots keep their size (FKL p. 316). The turn test rotates the measured spot list and compares it with itself.

| on the page | kind | value and source |
|---|---|---|
| anticathode to crystal 350 mm; crystal to P₁, P₂, P₃ 25 mm, to P₄ 35 mm, to P₅ 70 mm (the definitive set-up) | **checked** | FKL p. 313, the table under Fig. 1 |
| Fig. 1 drawn at 1 : 10 | **checked** | FKL p. 312 |
| a beam of about 1 mm through the pinholes B₁ to B₄; B₄ usually 0.75 mm, bored in a 10 mm lead disc | **checked** | FKL pp. 311–312 |
| alignment to one minute of arc | **checked** | FKL p. 313 |
| 2–10 mA; hardness 6–12 Wehnelt, 8–10 best; a 50 cm induction coil; no voltage printed | **checked** | FKL p. 314 |
| exposures between 1 and 20 hours (the definitive set-up) | **checked** | FKL p. 314 |
| the first plate: "after an exposure of several hours" | **checked** | Friedrich 1922 p. 366 |
| plates along the beam: "only few characteristic blackenings" | **checked** | Friedrich 1922 p. 366 |
| the first run: two plates at 40 mm, as P₂ (beside) and P₄ (behind); pinholes 3 mm (the provisional set-up) | **checked** | FKL p. 315; p. 314 footnote 2 |
| B₄ 1.5 mm: the copper sulphate repeat with the definitive set-up, not the zinc blende run | **checked** | FKL p. 316 footnote 1 |
| on P₄ and P₅ the figure scales with the distance, the size of the spots stays the same | **checked** | FKL p. 316 |
| zinc blende: a plane-parallel plate parallel to a cube face, 10 × 10 mm, 0.5 mm thick | **checked** | FKL p. 317 |
| zinc blende: a spot off the symmetry planes coincides with 7 others, one on a plane with 3 | **checked** | FKL p. 317 |
| zinc blende: no pinhole given (none on the pages read) | | the page shows none |
| zinc blende: the rays at right angles to the plate | **text layer** | FKL p. 317 |
| copper sulphate, Tafel I Fig. 1: 10 spots round the central one | **measured on the plate** | a 536 px crop of the printed plate; its scale in mm is not known, so the figure is drawn to the plate's frame |
| zinc blende, Tafel II Fig. 5: 24 spots, the three inner sets of eight | **measured on the plate** | a 400 dpi scan, spot finder at threshold 70; 1 : 1 print scale INFERRED |
| Fig. 5 turned by 90° falls back on itself (mean mismatch about 6 %), 30°, 45°, 60° do not (19–23 %); Fig. 1 does not at 90° or 180° (39–40 %) | computed | `verify_lab.py` on the measured spots |
| "back on itself" when the mismatch is under 12 % | **chosen** | |
| a zinc blende photograph shows a true fourfold axis, though the crystal has only a −4 axis along the cube edge: the photograph adds a centre of symmetry | computed; the Friedel citation **text layer** | the −4 against 4 is recomputed on atom positions in `verify_lab.py`; G. Friedel, *Comptes rendus* 157 (1913) p. 1533, cited, not read |
| how fast the plate darkens with the hours (1 − e^(−h/3)) | **drawn** | |
| tube, box, holder, the copper sulphate block, the plate size, the tube drawn much closer than 350 mm | **drawn** | the zinc blende plate is to scale |

The page does not say the photograph "shows the lattice" in general. For zinc blende along a cube edge the fourfold pattern equals the
lattice's fourfold axis only because the photograph adds a centre; for copper sulphate there is no such axis and the turned figure misses.

## Device `grating`: far too coarse for X-rays, a crystal just right (`index.html?d=grating`)

A row of slits (or a row of atoms) with a wave coming in and the bright directions going out to a screen.

Controls: what the light goes through (a ruled grating, or a row of atoms about 10⁻⁸ cm apart); the ruled grating's lines per mm,
100–2000, labelled on the page "illustrative range, not from the paper"; visible light or X-rays of 10⁻⁹ cm; the visible wavelength,
380–700 nm.
Readouts: the first bright order's angle off the beam; its distance from the centre on a screen 1 m away; spacing ÷ wavelength; the
spacing; the wavelength.

Model: d sin θₙ = n λ at normal incidence (today's textbook form of the film's "a whole number of wavelengths"). One dimension only.

The 100–2000 lines per mm range is illustrative: it is not from the paper and not a 1912 number.

| on the page | kind | value and source |
|---|---|---|
| X-ray wavelength of the order 10⁻⁹ cm; lattice spacings of the order 10⁻⁸ cm | **checked** | FKL p. 304 |
| visible light 380–700 nm | **modern value** | NASA Science, *Visible Light* (web text) |
| a ruled grating with 100–2000 lines per mm | **chosen** (illustration) | no printed source for the spacing of the gratings of the time was found |
| first order 0.2 to 4 seconds of arc for 10⁻⁹ cm across that range | computed | arcsin(λ / d) |
| a screen 1 m away | **chosen** | |
| slits, waves, the width and colour of the bright lines; an angle too small to see drawn on top of the beam | **drawn** | |

## Device `lattice`: Laue's three conditions (`index.html?d=lattice`)

A simple cubic block of atoms with the beam along one cube edge, three cones round the three rows through the centre, and a plate behind.

Controls: one wavelength, or Laue's band 0.038a–0.15a; wavelength ÷ spacing (one wavelength), 0.02–0.2; three whole numbers h₁, h₂
(−6 to 6) and h₃ (1 to 6).
Readouts: whether the three cones meet (and if not, how far apart the x–y meeting line and the beam's cone are); the wavelength this
direction needs, with λ/2, λ/3, … for the same direction; each cone's angle; the number of spots on the plate.

Model: a α = h₁ λ, a β = h₂ λ, a (1 − γ) = h₃ λ for the beam along the third axis (FKL p. 308 eq. (8); its general form carries the
incident direction's cosines); with α² + β² + γ² = 1 this gives λ / a = 2 h₃ / (h₁² + h₂² + h₃²) (Laue 1912b p. 366 eq. (13)).
A direction (h₁, h₂, h₃) lights with one wavelength when λ / a is within 1 % of 2h₃/Σh² divided by n = 1…6; with the band when any of
those lies in 0.038–0.15. The plate shows directions with |h₁|, |h₂|, h₃ up to 6.

| on the page | kind | value and source |
|---|---|---|
| the three conditions, eq. (8) | **checked** | FKL p. 308 |
| λ / a = 2 h₃ / Σh², eq. (13) | **text layer**; derived again in `verify_lab.py` | Laue 1912b p. 366 |
| with one wavelength a direction meets all three conditions "only in exceptional cases" | **text layer** | FKL p. 307 |
| the band 0.038a to 0.15a; with a = 3.38 × 10⁻⁸ cm, 1.3 × 10⁻⁹ to 5.2 × 10⁻⁹ cm (0.15 × 3.38 = 5.07; 5.2 as printed) | **checked** | FKL p. 309 |
| at λ / a = 2/35: 60 directions lit; with the band: 792 | computed | `verify_lab.py` (all directions with \|h\| ≤ 6, not only those that reach the drawn plate) |
| 1 % tolerance, orders up to 6, \|h\| up to 6 | **chosen** | |
| "a whole band of wavelengths" is today's view; in 1912 Laue took the primary rays to be pulses and left open whether the periodic rays came from the tube or from fluorescence in the crystal | **UNVERIFIED** | from the film's physics check, not read on a page for this lab |
| atoms, the cones' length, the plate's distance | **drawn** | |

## Device `zincblende`: one ring of the zinc blende plate (`index.html?d=zincblende`)

The measured spots of Tafel II Fig. 5 on the film (cube axes level), the predicted ring and its eight points, the crystal at distance z
in front of the film, and a small cell model.

Controls: the set of eight spots, as Laue indexes them ((3,5,1) Laue's ring, p. 368; (5,3,1) the same ring; (2,8,2) Laue's "second
order?", p. 368; (2,10,2) 2nd order, λ/a = 0.0370, p. 370; (2,3,1) 1st order, λ/a = 0.1428, p. 372; (2,10,4) 4th order,
λ/a = 0.0667, p. 371); the film distance z, 2–6 cm (3.56 cm to start); the lattice model (Laue 1912: one ZnS per small cube; today: a
face-centred cell with four ZnS).
Readouts: the ratio of this ring's radius to the (3,5,1) ring, predicted against Laue's printed radii (z drops out: this is the test);
the predicted radius z tan θ, Laue's printed radius and, where the page measured the printed plate itself, that radius too; cos θ and θ;
the wavelengths along this direction (λ/a = 2h₃/Σh² with Laue's a, or today's cell with its series λ, λ/2, λ/3 …, counted from the
lowest indices along the direction, so (2,10,2) starts at (1,5,1)'s λ, and starting from twice those indices for mixed odd and even); the cell.

Model: eq. (13), cos θ = 1 − h₃ λ / a, r = z tan θ. The eight points of a set sit at the angles of (±h₁, ±h₂) and (±h₂, ±h₁).

z is not a test. Laue's footnote (p. 366) says the film distance was not measured that precisely and 3.56 cm was chosen so the ring radii
fit the photograph. So 1.26 cm against 1.25 cm for one ring proves nothing; only ratios between rings test the theory. The page says so
and gives the ratio as its first readout. It never gives 0.309 Å (or any single number) as "the" wavelength: one direction carries
λ, λ/2, λ/3, …

| on the page | kind | value and source |
|---|---|---|
| a = 3.38 × 10⁻⁸ cm, from a³N = m/δ with N = 6.17 × 10²³, m = 65.4 + 32 = 97.4, δ = 4.06, one ZnS per cube | **checked** | Laue 1912b p. 364 (also FKL p. 309); the inputs give 3.388, the paper prints 3.38 and the page uses 3.38 |
| (3,5,1): Σh² = 35, λ / a = 2/35 = 0.0571, an eightfold point | **checked** | Laue 1912b p. 368 table; p. 366 |
| the second ring from inside: r = 1.25 cm, z = 3.56 cm, tan φ = 0.350, φ = 19°20′, γ = 0.9436 | **checked** | Laue 1912b pp. 366–367 |
| z = 3.56 cm chosen to fit the rings | **checked** | Laue 1912b p. 366 footnote 1 |
| (2,8,2): 1 − γ = 0.1111, φ = 27°16′, tan φ = 0.5154, r = 1.84 cm (3.56 × 0.5154 = 1.835) | **checked** | Laue 1912b p. 368 |
| (2,10,2): Σh² = 108, λ / a = 4/108 = 0.0370, a ring of 2nd order, the third ring from inside, r = 1.46 cm (theory 3.56 × 0.40792 = 1.452) | **checked** | Laue 1912b p. 370 |
| paired with it: the innermost ring r = 1.01 cm, (1,7,1) and (5,5,1), Σh² = 51, λ / a = 0.0392; settled at λ / a = 0.0377 | **checked** | Laue 1912b pp. 370–371 (notes only, not an option) |
| (2,10,2) = 2 × (1,5,1): the same direction and the same spot; read as (1,5,1) it would be a first order of λ / a = 2/27 = 0.0741, a wavelength Laue does not use | computed | |
| (2,10,4): Σh² = 120, λ / a = 8/120 = 0.0667, 4th order, r = 3.31 cm (theory 3.300) | **checked** | Laue 1912b p. 371 |
| (2,3,1): Σh² = 14, λ / a = 2/14 = 0.1428 (fourth decimal cut), λ = 4.83 × 10⁻⁹ cm, 1st order, r = 2.12 cm (theory 2.139) | **checked** | Laue 1912b p. 372 |
| Laue's "order" of these rings is h₃ | computed | from the four rows above |
| ratios to (3,5,1), predicted against Laue's radii: (2,10,2) 1.1543 against 1.46/1.25 = 1.168; (2,3,1) 1.7005 against 2.12/1.25 = 1.696; (2,10,4) 2.623 against 3.31/1.25 = 2.648 | computed | `verify_lab.py` |
| on the printed plate here: (3,5,1) set 1.261 cm (198.6 px at 400 dpi), (2,10,2) set 1.455 cm, (2,3,1) set 2.140 cm; ratios 1.154 and 1.697 | **measured on the plate** | the first two also in the film's physics check; secondary to Laue's printed radii |
| today: a face-centred cubic cell, a₀ = 0.541 nm, four ZnS (0.54095 nm from M = 97.474, ρ = 4.090, N_A) | **modern value** | density from the Wikipedia *Zinc sulfide* page (weak); NBS Circular 539: 0.5406 nm |
| volume per ZnS: Laue 0.0386 nm³, today 0.0396 nm³ (2.5 % apart) | computed | |
| fcc: indices all odd or all even | **modern value** | structure rule |
| N_A = 6.02214076 × 10²³ | **modern value** | CODATA 2018 (exact in the 2019 SI) |
| the film's size, the crystal's see-through look, the cell model's size (1 nm = 3 units) | **drawn** | the crystal plate is to scale |

## UNVERIFIED and text-layer items

- G. Friedel's centre of symmetry, *Comptes rendus* 157 (1913) p. 1533: cited, not read on the page (the −4 against 4 physics is
  recomputed).
- The zinc blende beam at right angles to the plate (FKL p. 317): text layer.
- Eq. (13), Laue 1912b p. 366, and "only in exceptional cases", FKL p. 307: text layer (eq. (13) is derived again in `verify_lab.py`).
- The 1 : 1 print scale of the Fig. 5 scan (ratios do not depend on it); the mm scale of the Fig. 1 crop (unknown, drawn).
- Laue's 1912 view of the primary rays as pulses and the fluorescence question: from the film's physics check only.
- Today's a₀ from a Wikipedia density (agrees with NBS Circular 539 to 0.07 %).
- An ordinary grating's spacing in 1912: no printed source; the page uses an illustrative range instead (above).

## Not made

- C07 (Bragg's planes reflecting the ray): the next episode's apparatus; the 1915 lab.
- C21 (a modern diffractometer): a generic instrument; the band it stands for is `lattice`'s band mode.
- C20 (the medal), C18 (prize money), C17 and C19 (nominations): no quantity to change, or data charts.
- C03 (the name on a portrait), C23 (a lattice built atom by atom: a concept picture; the lattice is in `lattice`).
- C24 (the length axis) is not a device of its own: its numbers feed `grating`.
- C01, C02, C22 (the darkroom and the tray): nothing to change; their plate is the output of `apparatus`.
- C08, the maps, portraits and page beats: places, people and documents.
- Merged: C06 into `apparatus` and `zincblende`; C10, C12, C13, C14 into `lattice`; C11 into `grating`.

## Checks

`python verify_lab.py` reads `physics.json`, recomputes every derived value and ends with `RESULT ALL PASS (0 failures)`. It re-derives
the cube-axis angle of Fig. 5 and the three sets of eight from the measured spots, the 90° coincidence of Fig. 5 and its absence for
Fig. 1, a from Laue's inputs, the ring angles and radii (Laue's (2,10,2), (2,3,1) and (2,10,4) against his printed radii), the ratio
test, the z that would fit each ring alone, today's a₀ and the volume
per ZnS, and the −4 axis of zinc blende on atom positions. It also sweeps the device files for a tube voltage. Its controls (lines
starting `CTRL ok`, 25 of them) are wrong inputs that must be rejected, among them: a planted "30 kV" the voltage sweep must catch; a
shadow from the anticathode in place of rays from the crystal; Fig. 5 turned by 30°, 45°, 60° and Fig. 1 turned by 90°, 180°; the sets
(3,5) and (2,3) swapped; lines per cm read as lines per mm; degrees in place of radians; eq. (13) without its factor 2; each part of
m = 65.4 + 32 deleted; today's Avogadro number in Laue's arithmetic; (2,10,2) with h₃ = 1 in the λ formula (2/108); the (1,5,1) first order
λ/a = 0.0741 presented as Laue's; the 1.46 cm ring read as (2,10,4); the third set indexed (2,3,2); one ZnS per cell with today's
numbers; a mixed-parity index allowed in the face-centred cell; today's series for (2,10,2) taken from the printed indices without reducing
them to (1,5,1), which drops 0.0401 and 0.0134 nm.
