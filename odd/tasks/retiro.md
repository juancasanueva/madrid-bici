# The Retiro, west side: the walk of the statues, the great pond and the Parterre
Objective: build the west side of the Retiro in code at its real place, to be ridden through, with the monument to Alfonso XII across the water. Branch `feat/retiro` from `main` `8bbc549`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 2400 authored lines.

## Specs
- S1 **The walk of the statues:** "The Puerta de España, where you'd ride in, and the railing along the Calle de Alfonso XII."
- S2 "The straight, sandy walk with hedges and its 14 stone kings and queens, first carved for the Palacio Real."
- S3 **The great pond:** "At the end, the pond with real water, and across it the Alfonso XII monument: a half circle of columns with the king on horseback high above." Named as wrong: "It's bare lawn with ragged paths … the great pond, which is currently a green field with people strolling across it!"
- S4 **The Parterre:** "The Puerta de Felipe IV, the grand old gate opposite the Casón."
- S5 "The French garden behind it, with clipped hedges, flower beds, its two pools and terrace walls."
- S6 "The ahuehuete, a giant Mexican cypress often called the oldest tree in Madrid."
- S7 Limits told: "the game's map ends at the pond's near shore, so you'd see the monument across the water but couldn't ride to it. I tried that view with a rough stand-in, and it works."; "the Palacio de Cristal lies too far outside the map"; statues "would be my own simple figures, not copies of the real ones".
- S8 "the park already has about 1,800 trees, so I'd watch the speed and the phone's memory from the start." As in the last rounds: nothing is copied from photographs or works of art, carvings are shaped by formulas; 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now (1056 MB riding); loading no slower than now (8.3 s built).
- Assumptions: the walk, the pond and the Parterre become sights; the Benavente memorial (its sculptor is still in copyright) becomes a plain stele of my own; boats, landing stage and boathouse stand on the far side of the water.

## Tasks
- [ ] T1 Ground: lawns and walks of the park from the street map, the walk, the pond and what lies beyond the edge, the levels of the Parterre, trees (S2, S3, S5) · inline
- [ ] T2 Railing of the Calle de Alfonso XII, Puerta de España, Puerta de Felipe IV, the plain gates between (S1, S4) · inline
- [ ] T3 The walk of the statues: box scrolls, beds, kings and queens, benches, lamps, rows of chestnuts (S2) · inline
- [ ] T4 The pond: coping and railing, longer mirror, boats, landing stage and boathouse (S3) · inline
- [ ] T5 The monument to Alfonso XII (S3, S7) · inline
- [ ] T6 The Parterre: walls, steps, curved ramps, box, cones and domes, flowers, pools, the ahuehuete (S5, S6) · inline
- [ ] T7 Light, pace, memory, loading, README, sights, checks (S8) · inline

## Log
- L1 2027-01-01, the user: "yes" to "Shall I start on the Retiro?", asked after pictures of how the park looks now and the lists quoted above.
- L2 2027-01-01: no writer is delegated: the units share the ground of the city build and its one long run. Measured in the street map and the picture from the air: the pond is an oblong (1471.8, 1.6), (1599.6, -35.6), (1676.8, 232), (1549.4, 269.6); the monument stands about (1652.5, 97), its axis turned -16.2 degrees, its colonnade from 25.3 to 29.3 m, 98.5 degrees to each side with a gap of 12 in the middle. A rectangle beyond the edge, x 1500 to 1700, z -50 to 300, becomes part of the ground of the city; the scenery beyond leaves it out.
