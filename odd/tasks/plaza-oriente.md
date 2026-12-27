# A richer Plaza de Oriente

Objective: build the Plaza de Oriente after photographs, as was done with the Puerta del Sol and the Plaza Mayor. Branch `feat/plaza-oriente` from `main` (`5d9e6d1`). Delivery: ask-on-risk, one pull request.
Tests: `npx vitest run`, `npm run check`, `npm run build`; pictures with `tools/shot.mjs` against the dev server on port 5217; memory with `tools/weigh.mjs`.
Places come from `data/raw/osm.json` and the picture from the air (PNOA), shapes from photographs (only looked at, nothing copied into the game).

## Specs

- S1 "with full details": the garden in the middle. Seven beds framed by clipped box, scrolls of box inside, great drums of yew at corners and edges, magnolias, two small fountains with a bowl; six outer beds with lawn, scrolls and round trees.
- S2 "with full details": the monument to Felipe IV. The bronze horse on its hind legs on a white pedestal with reliefs and inscription over red stone, four lying lions of bronze, the two river gods of marble, masks that spit, shell bowls one over the other, two half-round basins, railings and steps.
- S3 "with full details": the kings of stone. Twenty statues of white stone with crowns, cloaks, swords and shields, not two alike side by side, on their pedestals in two rows under the trees, benches between them.
- S4 "like we did for plaza mayor": the floor. Pale sand between the beds, the band of slabs with its dotted edges from the palace to the monument, curved bands on the side of the opera, the wide pavement of the Calle de Bailén with its two half rounds of sand.
- S5 "with full details": the curve before the opera. Raised planters with flowers between stone edges, wooden benches, stone bollards, the two ramps of the car park with their railings, steps, the glass lift.
- S6 "with full details": lamps and seats. Black lanterns with a crown on tall posts, stone benches along the middle way, people sitting on them.
- S7 "with full details": the side gardens. Dense planes, hedges, benches; the monument to Cabo Noval in the north, the one to Capitán Melgar in the south.
- S8 "improve the Plaza de Oriente": what closes the view. The opera with its pediment over the stage and its columns, the east front of the palace with half columns, statues and arms, the houses of the curve in cream, yellow and pink with grey stone below.
- S9 Assumptions, from standing rules: no real trademarks or shop names; openly licensed sources only, credited; nobody rides or walks through hedges, walls, statues or basins; no cars in the square; 60 pictures a second on the PC; phones stay within the memory they have (about 820 MB at the peak before this work) and get a lighter version where needed; the light is baked anew; pictures and README follow; every object is checked against photographs by day and in the evening.

## Tasks

- [x] T1 (S4, S9) The floor: sand, slabs, bands in the city data and the ground shader. Inline. e18b1ed.
- [x] T2 (S1, S9) Hedges, scrolls, drums; what they are made of. Inline. 5915556.
- [x] T3 (S1, S7, S9) Trees: magnolias, round trees of the outer beds, planes of the side gardens. Inline. 6cbb420.
- [x] T4 (S2, S9) The monument. Inline. 241b642.
- [x] T5 (S3, S9) The kings. Inline. bca628e.
- [x] T6 (S5, S6, S9) The curve before the opera, lamps, benches, small fountains. Inline. be322a2.
- [x] T7 (S7, S9) Side gardens with their monuments. Inline. c1d0f21.
- [x] T8 (S8) Opera, palace, houses. Inline. 8f7ca62, b33f2ee, 3459884.
- [x] T9 (S9) Light, people, pace, memory, comparison with photographs, README. Inline. c119042, 6332176, 662ba9f, 3ee11f2.

## Log

- L1 2026-12-27, verbatim: "I want to improve the Plaza de Oriente, like we did for plaza mayor, with full details."
- L2 Before: flat lawns on slabs, one block of stone with a small rider, kings like cones, plain iron benches, few trees, no hedges at all.
- L3 Measured: the axes of the garden are turned by 0.0912 (5.2 degrees) against the map, origin at the monument (-820.2, -33). In them, u to the opera and w to the south, metres: beds from -50 to -15.5, -10 to 9.5, 14.5 to about 45, each from 15 to 35 on both sides of the middle; the seventh from 29 to 49 between -11 and 11; the basins an oval of 25.5 x 18; the band of slabs from w -4 to 4.
- L4 T4 and T5: the figures (six kings, horse, lion, two river gods, mask, reliefs, frieze, trophy) are shaped from distance formulas in `tools/figures` (numpy, marching cubes), kept in three forms each, 2.2 MB packed; a phone leaves out the finest. The old models of the monument and of the king left the landmarks file (2.39 to 2.25 MB). Compared with photographs by day: they match closely. Risk by the assessment: medium, no review due.
- L5 T6: `lamps`, `benches`, `basins`, `curve`, `ways` in `src/city/oriente`. The brick house the land register has on the southern lift is left out of the city data (`lift` in `tools/city/marks.py`). `pierced` cuts only holes whose corners all point outwards, so the ramps are cut in pieces. Tests: 759 passed. Open: a thin dark seam on the floor of the southern ramp comes from the provisional light (a border of its grid), to be looked at again after the bake in T9.
- L6 T7: `sides.ts` with the monuments to Cabo Noval and Captain Melgar, a planter and the playground; six new figures in `tools/figures/soldiers.py` (models 2.9 MB packed). The rows of planes leave the officer and the planter free (`CLEAR`).
- L7 T8: the opera is built in code (`src/city/oriente/opera`: plan, front, hall, roof; 78,000 triangles), only its masses stay in the city data for shade and collision; the palace gets its middle with half columns, arms, eight kings and urns, and the great door (`palace.ts`). Lamps on ledges (`LEDGE`), statues lit from below (`floodlit`). The houses of the curve needed nothing: cream, yellow and pink over grey stone since the first round.
- L8 Faults found on the way, all of them older than this work: tall bays vanished when one stood under them (`herd.ts`, the test for hidden things looked behind the rider); daylight shone through joints of the palace (`CLOSED` in `tools/assets/pack.py`); faces seen from both sides were there twice and fought (`THIN` in `shape.ts`); black lines where two cells of the light have no air (`bake.ts`); people were put into beds, basins and ramps (`shut` of a `Thing`, `shut.ts`). The first and the fourth can only be seen in a picture: compared before and after by day.
- L9 T9: the magnolias were the only costly addition (2,400 sprays each, 3 ms of the picture at 2560 x 1440 against 1 ms for all trees before): 1,680 larger ones, simplified sooner. Phones get fewer sides on round things and keep no hedge shapes. Night photographs show the monument lit from its foot, the bronze too: `lit` on its stone and on a `Figure`, which replaces the stuff `floodlit`. By that light a gap showed: the top step had no front and one saw under the platform; closed, with a test that shoots rays at it.
- L10 Measured on the production build. PC: 60 pictures a second riding across the square both ways at 1280 x 720 with fixed scale, and in the widest view at 2560 x 1440 with the scale the game picks; with the scale held at full that view gives 45, against 53 before this work and 34 before the magnolias were cut. Phone version in Chromium: 793 MB riding (766 before), 795 to 862 at the peak (767 to 824). Tried by the user on 2026-12-27: it plays well on both the iPhone and the iPad. Tests: 797 passed; types clean; the baked light fits. Risk by the assessment: medium, no review due.
