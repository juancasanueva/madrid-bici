# The Almudena cathedral and the courtyard of the Royal Palace
Objective: rebuild the cathedral of the Almudena, the Plaza de la Armería and the front of the Royal Palace between them in code, as the other great squares. Branch `feat/almudena-armeria` from `main` `2d5e769`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (two shards), `npx tsc --noEmit`. Forecast: about 2500 authored lines.

## Specs
- S1 "**The cathedral:** its carved front with statues and bronze doors, the bells in the towers, and a more detailed dome."
- S2 "**The palace courtyard:** the great iron gates with their gilding, the clock front, proper arcades and lamps."
- S3 "**The square between them:** visitors, guides with their groups, benches, and the view over the Casa de Campo."
- S4 "I'd work from photographs". Nothing is copied from them; statues and reliefs are shaped by formulas.
- S5 "As before, I'd measure it against the live version so the ride stays smooth and the phone's memory stays where it is." 60 pictures a second at 1920x1080 on this computer; the page on phones about 700 MB.
- S6 Named by the user as wrong: "The walls are nearly bare, the doors are black holes, and the square is almost empty. Next to the Plaza de Oriente around the corner, it looks unfinished."
- Assumption: wheels may roll through the gate into the courtyard, as they can now ride there; steps and arcades stop them.

## Tasks
- [x] T1 Ground: square and courtyard level up to their walls, paving in panels, bands of the square, beds, masses for shade, old things gone (S2, S3) · inline · commit "level ground and the real floor"; RED 4 of 7 tests in `tests/armeria.test.ts`, GREEN 7 of 7, all 1093 pass
- [x] T2 Gate, railing with pillars and urns, lamps of the court and of the square (S2) · inline · commit "the great gate, the railing and the lamps"; tests written after the code (no RED for these five), 1098 pass
- [x] T3 Arcades with vaults of brick, open in the west with the view over the Casa de Campo; railing over the park (S2, S3) · inline · commit "the arcades of the court"; RED 2 of 17 (walk not level at the east, module missing before), GREEN 19 of 19, all 1105 pass; only the six low parts of the palace changed in the city data
- [x] T4 The clock front: portico, columns, arms, clock gable, bell, flags, urns (S2) · inline · commit 4e55069; tests written after the code (no RED claimed); a new test sends rays at the front and found slits beside the doors and over the arches, closed; all 1120 pass
- [x] T5 Front of the cathedral: porch of two orders, doors, reliefs, towers with bells, crowning, wings (S1, S6) · inline · commit d48d8f7; tests written after the code; the rays found the sides of the niches missing, closed; statues are stand-ins until T7; all 1120 pass
- [x] T6 Nave, aisles, transept, drum, dome, lantern, apse; the old model goes (S1) · inline · commit "the nave, the arms of the cross and the dome"; tests written after the code; the rays found gaps in the pavilions and over the window of the gate, closed; the whole cathedral is about 116 000 triangles (the old model 50 000); the pack of models 0.94 to 0.83 MB
- [ ] T7 Statues and reliefs (S1, S2, S4) · inline
- [ ] T8 Visitors on the steps, guides with their groups, benches, chains, potted trees (S3) · inline
- [ ] T9 Light, sights, pace, memory, README, checks (S5) · inline

## Log
- L1 2026-12-28, the user's "yes" to: "For the next round I'd do **the Almudena cathedral and the courtyard of the Royal Palace**. [...] The shapes are right, but it's still the old, simple version. The walls are nearly bare, the doors are black holes, and the square is almost empty. Next to the Plaza de Oriente around the corner, it looks unfinished. I'd work from photographs and add: - **The cathedral:** its carved front with statues and bronze doors, the bells in the towers, and a more detailed dome. - **The palace courtyard:** the great iron gates with their gilding, the clock front, proper arcades and lamps. - **The square between them:** visitors, guides with their groups, benches, and the view over the Casa de Campo. As before, I'd measure it against the live version so the ride stays smooth and the phone's memory stays where it is. Shall I start on the cathedral and the palace courtyard?"
- L2 2026-12-28, measured. Land register: towers 7.3 x 7 m, (-1036.3,206.6)(-1029,207.2)(-1029.6,214.2)(-1036.9,213.4) and (-1004.5,209.6)(-997.5,210.2)(-998.2,217.3)(-1005.2,216.6); front 38.97 m, middle (-1016.9,208.4). Three photographs solved against these corners agree within half a metre: steps up to 3.0, first cornice 15.5, balustrade 17.6, second cornice 28.25, belfry from 33.6 to 40.4, foot of the spires 43.5-44.6, balls 55.5, crosses 59; dome: balustrade 37.4, foot 46.8, lantern 56.7-63, ball 69.7, cross 74.8. Columns 1.4 m thick at 2.4, 6.4 and 10.7 m from the middle.
- L3 Arcades 107.5 m long in 18 bays of 5.97 m, 5.5 m deep, seven of them in the west open to the park (z 65.6 to 107.5); closed ends with windows. Gate piers 3.3 m square, 5.6 m to their cornice, urns up to 9.8 m.
