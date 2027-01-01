# The corner where the Gran Vía begins: Edificio Metrópolis, La Gran Peña, the priest's house of San José
Objective: build these three houses in code at their real places, as the other great houses, in place of the model from the first rounds and of plain flats. Branch `feat/gran-via-corner` from `main` `5448d59`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 1900 authored lines.

## Specs
- S1 "I'd do three houses in one round".
- S2 **Edificio Metrópolis, built anew**: "tall columns in pairs around the corner, arches with groups of statues between them, and the slate roof along the Calle de Alcalá. The dome would be much bigger, with its gold garlands."
- S3 **La Gran Peña (Gran Vía 2)**: "the white round corner with its big club windows, long balconies and stone points along the roof. Today it's plain flats with shops."
- S4 **The corner house beside San José**: "the white front with the little carved turret. In the game it's pale green flats."
- S5 **Title page**: "its tile painting shows this same corner, so I'd paint it again with the new Metrópolis."
- S6 **Statues**: "the real winged Victory on the dome is a modern work, from the 1970s. I'd shape my own winged figure, not a copy, and do the same for the statue groups."
- S7 **Shops**: "they'd keep invented names."
- S8 **Speed and phone version**: "this is one of the busiest views in the game, so I'd check both as I go." As in the last rounds: 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now.
- S9 Named as wrong: "the Metrópolis there is still the simple model from our first rounds"; the other two are "plain flats".
- Assumptions: the Metrópolis stays a sight, the other two become sights; the flight of the title page still passes over the dome without touching it; the board with the name METROPOLIS stays as it is in the game now; behind their fronts the houses stay as the land register has them; figures are clothed.

## Tasks
- [x] T1 Ground: the three fronts cut out of their plots, house numbers, the old model gone (S2, S3, S4, S9) · inline
- [x] T2 Edificio Metrópolis: the round corner with its columns, arches and groups, the dome (S2, S6) · inline
- [x] T3 Edificio Metrópolis: the long fronts with their bays, roof and shops (S2, S7) · inline
- [x] T4 La Gran Peña (S3) · inline
- [x] T5 The priest's house (S4, S7) · inline
- [x] T6 Sights, light, title painting, pace, memory, README, checks (S1, S5, S8) · inline

## Log
- L1 2027-01-01, the user: "yes, start on this corner", to "Shall I start on this corner?", asked after pictures of the game beside photographs and the list quoted above.
- L2 2027-01-01: no writer is delegated: the three share the ground of the city build and its one long run, one set of helpers and one look at the corner.
- L3 2027-01-01: the architects' own drawings of the Metrópolis (Jules and Raymond Février, printed about 1910) are on Wikimedia Commons: two floor plans, the front on the Calle de Alcalá, a section with a scale, all 1:300. Measures come from them, checked against the land register and photographs of what was built.

### L4 2027-01-01 T1, the ground
- RED: 6 of 11 ground tests failed before the city was built anew. Three builds were needed: the arc of the Peña's corner had to be closed up to its two fronts, and a new test (`has no slit beside it that one could slip through`) found two slits at the priest's house where a rider could get behind the walls; `STUBS` in `tools/city/granvia.py` close them.
- `tests/sights.test.ts` looked for a wall of the register at San José's left corner; the priest's house is built by hand now, so its cut counts as well, and `LAST` closes the last metre of its front.
- GREEN: `npx vitest run tests/granvia.test.ts tests/sights.test.ts` 22 of 22; the full suite before that had only those two failures in 2065 tests; `tsc` clean.

### L5 2027-01-01 T2 and T3, the Edificio Metrópolis
- Thirteen new figures in `tools/figures/granvia.py` (`public/models/granvia.bin.gz`), shaped for the game: the winged woman on the dome is no copy of the modern Victory.
- Heights and axes were read from two photographs unrolled onto the walls of the land register, one for each long front.
- RED: 5 of 21 tests in `tests/metropolis.test.ts` failed at first, three of them for real holes nobody had seen in pictures: the dome was open under the statue and round the foot of its crown, a slit of 8 cm stood open beside the doors of the corner shops, and the yard behind the tower had no roof. All are closed.
- The house had 158,788 faces; round walls may now be cut into wider pieces (`least` in `raised`), railings have fewer bars: 130,096, under the limit of 140,000.
- GREEN: `npx vitest run tests/metropolis.test.ts tests/granvia.test.ts tests/canalejas.test.ts tests/allende.test.ts tests/monument.test.ts` 68 of 68; `tsc` clean.

### L6 2027-01-01 T4, La Gran Peña
- Heights and axes come from a photograph unrolled onto the front on the Gran Vía and onto the round corner. What lies forward of the wall in it is displaced, which tells how far: the glazed storey 0.9 m, the pavilions 0.72 m.
- RED: a slit as high as the house stood open beside the pavilion where the round corner begins (seen from the Gran Vía only), and the roof between the towers was open. Both closed; the test for the slit fails again if the corner ends where the land register ends it.
- 116,839 faces. GREEN: `npx vitest run tests/pena.test.ts` 12 of 12; `tsc` clean.

### L7 2027-01-01 T5, the priest's house
- Heights and axes come from two photographs unrolled onto its two fronts, the plan of the turret from how wide its flat front and its round side look in a third one: 2.9 m wide before, a round wall 2.05 m from its axis behind.
- RED: the leak check and the tests found the roof lying over the open floor of the bay, gaps between the leaves of door and shutters, open ends of ledges beside the bay; all closed.
- GREEN: `npx vitest run tests/parroco.test.ts` 14 of 14; `tsc` clean.

### L8 2027-01-01 T6, sights, light, painting, pace, memory
- Two new sights (La Gran Peña 1916, Casa del Cura de San José 1913), 72 in all. The light was baked anew and its check says "The light belongs to this city." The tile painting of the title page was painted again from the game.
- The flight of the title page keeps more than 9 m from the three houses and the statue on the dome (`tests/flight.test.ts`).
- Pace at 1920x1080, riding past in both directions: 60 pictures a second in the published game and in this one, at the same resolution. The main pass of the busiest view costs the card about 2.4 ms more (8.6 to 11.0 ms); shadows cost the same.
- Phone version at the corner: about 19 MB more (1,095 MB before, 1,114 MB now), far under what an iPhone allows.
- README: three pictures that showed the old corner taken again, a new pair, a row for `src/city/granvia`.
- Whole suite in three shards: 679 + 733 + 680 = 2,092 passed; `tsc` clean.
- Commits: T1 `2ee5e2a`, figures `2d58610`, T2 and T3 `9c87458`, T4 `9d87c95`, T5 `d64c76e`, T6 `37f478f` and the one that holds this entry.
- Risk: none. Houses, figures and pictures are added; the helper `raised` takes one more, optional number, and the other houses' tests hold.
- Next: the user decides about push and merge, then tries it on the iPhone and the iPad.
