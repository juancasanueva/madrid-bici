# The Real Academia Española and the Casón del Buen Retiro
Objective: build the seat of the Real Academia Española, the Casón del Buen Retiro and the monument to María Cristina between them in code at their real places on the Calle de Felipe IV, as the other great houses. Branch `feat/academia-cason` from `main` `2b67cd6`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 1100 authored lines.

## Specs
- S1 **The Academia:** "red brick walls under a cream top floor with carved panels", "the white columned porch facing the Prado, with its garden and railing", "the door on Felipe IV with its balcony", "the tiled roof with its brick chimneys".
- S2 **The Casón, towards the Academia:** "the grey stone front with four tall columns between two gabled wings".
- S3 **The Casón, towards the Retiro:** "brick wings around a white centre, with three great arches, six columns above them and wide steps".
- S4 **The monument between them:** "Queen María Cristina on her white pedestal, inside an iron railing. It's missing today. Its sculptor, Mariano Benlliure, died in 1947, so the work may still be protected in Spain. I'd shape my own figures instead of copying his."
- S5 "The Casón closes the view up the street, so you'd ride towards its columns with the Academia on your right."
- S6 Named as wrong: "a glass office block with a fan shop, right beside San Jerónimo"; "a block of pink flats, also with a fan shop". No shops in either.
- S7 As in the last rounds: nothing is copied from photographs or works of art, reliefs are shaped by formulas; 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now.
- Assumptions: both houses become sights; the sides nobody named are built from the same photographs, plainly.

## Tasks
- [x] T1 Ground: masses of both houses, no shops in them, the garden of the Academia, the island of the monument, the forecourt and steps of the Casón (S1, S3, S4, S6) · inline · RED 5 of 12 failed on the old city files, GREEN 12 of 12 after the build
- [x] T2 The Academia: walls, top floor, porch, door, the hall at its east end, roofs, garden with railing (S1) · inline · `186b8e6` · 21 tests green (4 of the 9 new ones failed first: the coping of the balcony was inside out)
- [x] T3 The Casón: both fronts, the long sides, zinc roofs (S2, S3) · inline · `93f23ab` · 15 tests green
- [x] T4 The monument with its figures and railing (S4) · inline · `2cfb5fd` · 3 tests green
- [x] T5 Light, pace, memory, README, sights, checks (S5, S7) · inline · see the log

## Log
- L1 2026-12-30, the user: "yes" to "Shall I start on the Real Academia and the Casón?", asked after pictures of how both look now and the lists quoted above.
- 2026-12-30, measured: the front of the Academia has eleven bays 3.75 m apart with the door in the middle, eaves 16.4 m over the pavement before it; the Casón stands on land that climbs 3 m from west to east. The street by the monument is one wide strip of asphalt on the map, the island is cut out of it.
- 2026-12-30, T2: the raised block over the great hall is 21 m high, not 18.7; the masses follow at the next build of the city. Seen in the game by day and in the evening from the street, the gate, the porch and the Calle de Moreto. The modern statue in the garden is left out, its sculptor may still be protected.
- 2026-12-30, T3: a `reveal` closes an opening on top as well, so arches had a shelf across them; `jambs` in `src/city/academia/plan.ts` makes sides and sill only.
- 2026-12-30, T4: only the words that can be read in the photographs stand on the band of rose marble, the other sides are bare. The view up the street (S5) seen by day and in the evening: the Casón closes it, the queen before it, the Academia on the right.
- 2026-12-30, T5: the city built again with the raised block at 21 m, light baked and checked. Pace at 1920x1080 in four places of the round, live against new: 9.7/12.0/9.5/10.0 ms against 12.1/12.9/13.8/12.7 ms, the limit is 16.7. Phone version, live and new built and weighed in turn, twice: 1350 and 1452 MB at the most live, 1384 and 1421 MB new; buffers 436 MB (432 before). Two sights more, fifty now. The quill of the top floor had too few faces in its coarsest form and turned some of them inside out: 1200 now.
- Sources for the facts: rae.es, esmadrid.com and congreso.es (opened on 1 April 1894), en.wikipedia.org and guernica.museoreinasofia.es (ballroom of 1637, Giordano's ceiling, Guernica in 1981), en.wikipedia.org and paisajedelaluz.es (the monument, what is written on it).
- 2026-12-30, tests: 1587 in three shards; one of the monument to Cervantes ran out of its 20 seconds while another program used the computer, it passes alone and in a second run of its shard.
- 2026-12-30: traffic round the island measured with the real sizes. Cars, vans and buses that go straight on clear the kerb; a bus that turns into the Calle Moreto swings its tail up to 0.69 m over it, its wheels on the road and its tail 9 cm short of the railing. Nothing changed but a test that pins the clearance. Suite: 508 + 505 + 575 = 1588 passed. Next step: ask to push and merge.
