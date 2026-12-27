# A richer Plaza de España

Objective: build the Plaza de España after photographs, as was done with the Puerta del Sol, the Plaza Mayor and the Plaza de Oriente. Branch `feat/plaza-espana` from `main` (`17d258f`). Delivery: single-pr, one pull request for the round.
Tests: `npx vitest run`, `npm run check`, `npm run build`; pictures with `tools/shot.mjs` against the dev server on port 5217; memory with `tools/weigh.mjs`.
Places come from `data/raw/osm.json` and the picture from the air (PNOA), shapes from photographs (only looked at, nothing copied into the game).

## Specs

- S1 "like we did for Playa Mayor, Plaza de Oriente": the floor. The great circle with its bands of red cobbles in arcs, slabs with joints in zigzag, the ring of brick, the sunken oval; slabs and sand on the ways between the beds, the paths for bicycles; the ground as open or green as it is.
- S2 "like we did for Playa Mayor, Plaza de Oriente": the green. Every bed in its place with its edge of white stone, lawns and shrubs, the old planes with sand under them, the great pine on its round lawn, cypresses, young trees.
- S3 "like we did for Playa Mayor, Plaza de Oriente": the monument to Cervantes. The tapering tower with its cornice, the globe with the five parts of the world, Cervantes on his round pedestal, Don Quixote and Sancho in bronze, Aldonza and Dulcinea, Rinconete and Cortadillo, the little gypsy, Literature over the fountain with its bowls.
- S4 "improve the Plaza de España": what stands on it. The café like a green whale with round skylights, the way down to the metro and its lift, tall masts of rusty steel with spotlights, lamps, wooden seats on the edges, three sculptures of steel loops, the flag, stairs and skylights over what lies below, the playground.
- S5 "improve the Plaza de España": the two other fountains, the cloud of pale marble before the Sabatini gardens and the bronze shell with its nymphs before the church.
- S6 "improve the Plaza de España": the mouth of the tunnel on the Cuesta de San Vicente, where the road ends in a bank of grass today.
- S7 "improve the Plaza de España": what closes the view. The Real Compañía Asturiana de Minas (brick, white stone, slate, two domed corners), the Casa Gallardo, the church of Santa Teresa, the white hotel; the Edificio España and the Torre de Madrid stay as they are.
- S8 Assumptions, from standing rules: no real trademarks or shop names; openly licensed sources only, credited; nobody rides or walks through beds, walls, statues or basins; 60 pictures a second on the PC; phones stay within the memory they have (about 860 MB at the peak before this work) and get a lighter version where needed; the light is baked anew; pictures and README.

## Tasks

- [x] T1 (S1, S2, S8) The floor and the trees: shapes in the city data, the pattern in the ground shader. Inline. Commit 7cd8501.
- [x] T2 (S2, S4, S8) The edges of the beds, shrubs and flowers, seats on the edges, masts and lamps. Inline. Commit 7cd8501.
- [x] T3 (S3, S8) The monument with its figures and its fountain. Inline. Commit 314383f.
- [x] T4 (907672f) (S4, S8) Café, metro, lift, sculptures, flag, stairs, skylights, playground. Inline.
- [x] T5 (bfec847) (S5, S8) The marble cloud and the bronze shell. Inline.
- [x] T6 (S6, S8) The tunnel mouth. Inline. Commit 7cd8501.
- [x] T7 (S7, S8) The houses around. Inline.
- [ ] T8 (S8) Light, people, pace, memory, comparison with photographs, README. Inline.

## Log

- L1 2026-12-27, verbatim: "lets improve the Plaza de España like we did for Playa Mayor, Plaza de Oriente."
- L2 Before: lawns with blots of sand over the whole square, a plain obelisk with two small riders, a flat box for the café, no beds, no masts; the road of the Cuesta de San Vicente ends in a bank of grass with cars standing in it; the Real Compañía Asturiana is a glass box, the Casa Gallardo and the church are plain houses.
- L3 Measured, metres on the map: a photograph from the tower was laid flat on the ground (camera solved from the corners of the beds, fits the street map to a metre). The ring: centre (-816.5, -601.7), inner edge 35.9, outer light band 38.3. The arcs share one centre (-867.4, -485.9): solid bands every 10 m from 104.2 to 154.4, light bands 3 m nearer to it. The ground falls about six metres from the Gran Vía to the south-west.
- T1, T2 and T6 done in 7cd8501: the three share the city data (floor tags, beds, tunnel), so they went in as one unit. 36 beds; the ramp, the lane under the pavement (24 m, 3.35 m high) and the mouth follow the aerial photograph; `below()` gives cars the height of a road that lies under something else. tests/espana.test.ts 24 pass, city, streets, traffic, trees 59 pass. Seen by day and in the evening.
- T3 done: `monument.ts` (thirty metres, 36,000 corners), `mould.ts` (mouldings round any outline), fourteen statues by `tools/figures/espana.py` (2.6 MB), 170 jets of water. A dark hard-edged patch on the platform came from the light bake: where the ground mesh is open (`solid` in tools/city) its picture from above read height nought, six metres over the land here; `bare()` in `bake.ts` now lays the land under every hole. tests/cervantes.test.ts 8, tests/monument.test.ts 13 pass. Seen from all sides by day and in the evening.
- T4 done: `cafe.ts` (the outline of the street map as a rope about three round corners, a shell of broken tiles from the shader, a lit room behind nineteen panes), `pieces.ts` (three sculptures of looped tube, the way down with its roof of milky glass, the round wall, skylights, cage of machines, plan of the quarter, gratings, playground, pole), `flag.ts` (a flag that waves). The records had the west end of the café as a plot of its own: marked out in `marks.py`; the block that casts the café's shadow is smaller than its shell. Lanterns of narrow streets no longer hang on what is built in code, and grass no longer grows through the stone edges of the beds. The metro mouth and its lift stand as the city data has them. The stairs of the street map are left out: the ground of the game slopes there, step for step they would lead nowhere. tests/cafe.test.ts 11 and one more in tests/espana.test.ts pass. Seen by day and in the evening.
- T5 done: `fountains.ts` (twelve slabs of marble with seams that turn about the middle, a rim and a ring that goes with the pavement; the old stone basin between two bronze shells of fifteen ribs), a kneeling `nymph` in `tools/figures/espana.py`, setts under water in the shader (`setts`), `run` in `mould.ts` follows the ground when asked. The ground falls 0.55 m across the cloud and 0.8 m across the other, so both basins stand on the middle height. tests/basins.test.ts 8 pass, with cafe, cervantes, monument, espana, jets, kings, seats 83. Seen by day and in the evening.
- T7 done: `houses/` (`plan.ts` with the parts they share, then the Real Compañía Asturiana with its corner tower, the Casa Gallardo, the church of Santa Teresa with its tiled dome, the white fins of the hotel, without its name). About 350,000 corners, built in 130 ms. The plain blocks of the same houses (`tools/city/marks.py`) are drawn inside the shells, or their roofs stand out like caps. A corner tower has to sit on the mean of its two wings' turns, else a slit opens beside it; a test holds that. Old ponds of the street map are cleared 12 m round both fountains. tests/houses.test.ts 8 pass; the whole suite passes, 858 tests in 75 files. Seen by day and in the evening beside photographs.
