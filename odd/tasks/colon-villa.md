# The Plaza de Colón and the Plaza de la Villa
Objective: build both squares in code at their real places, as the other great squares. Branch `feat/colon-villa` from `main` `beb3045`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 2600 authored lines.

## Specs
- S1 "**Colón:** Columbus on his tall carved column above the fountain, the huge flag on its mast, and the gardens beside the Biblioteca Nacional."
- S2 "**Plaza de la Villa:** the old town hall in brick and granite with its slate spires, the medieval tower house opposite, and the bronze admiral among his flower beds."
- S3 "As before, I'd work from photos of the real places and keep it light enough for your iPhone." Nothing is copied from the photographs; reliefs and statues are shaped by formulas. 60 pictures a second at 1920x1080 on this computer; the page on phones about 740 MB on the card.
- S4 Named as wrong at Colón: "an almost empty pool with traffic around it. There's no Columbus and no giant flag, and two people are even standing in the water." At the Plaza de la Villa: "Its old town hall is just a brick house with a hairdresser and a knife shop, next to a square patch of lawn."
- Assumptions: the house the game shows over the gardens of Colón is the theatre below the ground in the land register, so it goes; the modern works of art in the square (the concrete forms of 1977, the white head on the old pedestal, the bronze woman) are not copied, plain blocks of stone and a jet of water stand for them; the mast is 50 m high, the monument 17 m.

## Tasks
- [x] T1 Ground: the pool and its island, the gardens, the masses of the town hall, the tower house and the house of Cisneros, the flower bed; the house over the gardens gone (S1, S2, S4) · inline
- [x] T2 Colón: the monument with its pedestal, column and statue, the pool with its jets (S1) · inline
- [x] T3 Colón: the flag, the wall of water, the gardens with trees, benches, lamps and visitors (S1) · inline
- [x] T4 Villa: the town hall with its doors, balconies, towers and spires (S2) · inline
- [x] T5 Villa: the tower house, the house beside it, the house of Cisneros with its bridge (S2) · inline
- [x] T6 Villa: the admiral on his pedestal, the flower beds, lamps, benches and visitors (S2) · inline
- [ ] T7 Light, pace, memory, README, checks (S3) · inline

## Log
- L1 2026-12-29, the user's "yes" to: "**Plaza de Colón** is an almost empty pool with traffic around it. There's no Columbus and no giant flag, and two people are even standing in the water. [...] **Plaza de la Villa** should be one of the oldest corners of Madrid. Its old town hall is just a brick house with a hairdresser and a knife shop, next to a square patch of lawn. [...] So I'd build these two in the next round: - **Colón:** Columbus on his tall carved column above the fountain, the huge flag on its mast, and the gardens beside the Biblioteca Nacional. - **Plaza de la Villa:** the old town hall in brick and granite with its slate spires, the medieval tower house opposite, and the bronze admiral among his flower beds. As before, I'd work from photos of the real places and keep it light enough for your iPhone. Shall I start on the Plaza de Colón and the Plaza de la Villa?"
- 2026-12-29 T1: city rebuilt with both squares; the ground tests of both squares were red before it (lawn at the Villa, asphalt and a house over the gardens at Colón) and pass. Two sights added (38).
- 2026-12-29 T2, T3: monument, pool with four fountains, wall of water with its letters, upper pool, terrace, gardens, mast with the great flag, and, beyond what was asked for, the twin towers across the square, because they close every view of it. 15 tests of its own. `Curtain` added to `jets.ts` (a film of water over an edge), `flag.ts` slows time for flags longer than 4 m; smaller ones unchanged. The whole suite: 1305 of 1307, then the sights' count (36 → 38) and the coarse forms of the caravel (2000 faces instead of 900) set right; both pass.
- 2026-12-29 T4: the town hall as a thing of its own (`src/city/villa/plan.ts`, `spires.ts`, `hall.ts`, `index.ts`), seven tests; looked at from the square, the Calle Mayor, the air, by day and at dusk. Found by looking: `plain` draws as far as the widest hole reaches, so holes outside a stretch have to be left out; a test holds the round windows free of brick. `letters.ts` got a Z.
- 2026-12-29 T5: the row of the Lujanes with its horseshoe door, the tower, the house of Cisneros with its carved door and the bridge (`brickwork.ts`, `lujanes.ts`, `cisneros.ts`, `cloth.ts`), nine tests. A new stuff `rubble` (field stones between single courses of brick) in the shared stone shader; `flint` draws as before, its mix factors are zero there. Found by a test: the houses share one list of carvings, so building one of them emptied the list of the others; each keeps its own now (`bears`).
- 2026-12-29 T6: the admiral in bronze on his marble pedestal, hedges in a star with red, white and violet flowers, four lights at his feet, seven white poles and stone posts with chains beside the Calle Mayor, flowers on the balconies of the town hall (`square.ts`), four tests (one rides round the bed from the Calle Mayor to the bridge). No benches: the real square has none, so none were added.
