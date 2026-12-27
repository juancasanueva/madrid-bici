# The Puerta de Alcalá, its island and the way into the Retiro

Objective: build the Puerta de Alcalá, the island it stands on and the entrance to the Retiro park beside it after photographs, as was done with the earlier squares. Branch `feat/puerta-alcala` from `main` (`360c313`). Delivery: single-pr, one pull request for the round.
Tests: `npx vitest run`, `npm run check`, `npm run build`; pictures with `tools/shot.mjs` against the dev server on port 5217; memory with `tools/weigh.mjs`.
Places come from `data/raw/osm.json` and the picture from the air (PNOA), shapes from photographs (only looked at, nothing copied into the game).

## Specs

- S1 "The gate is still an older, simpler model": the gate, 43.97 m long and 21.95 m high without the arms, with its two different fronts. Towards the Retiro ten columns with hung capitals, the attic with fluted pilasters under a broken round pediment, the royal arms held by Fame and a child, four children with arms on the parapet; towards Cibeles pilasters and two columns, lions' heads, horns of plenty, a pointed pediment and six trophies. Both carry "REGE CAROLO III / ANNO / MDCCLXXVIII". Three arches with coffered vaults and two low doors, all open to riders and walkers. Lit at night.
- S2 "we could do its flower beds": the island as it is this winter. Curved beds of rosemary and grey grasses, the thin ring of shrubs along the kerb, paths of sand and pale setts, the crossings to the west and to the east, the small islet towards Cibeles. The flower ornaments of older photographs are gone in the photographs of November 2026.
- S3 "and the entrance to the Retiro park along with it": the Puerta de la Independencia with its two great stone piers and two lower ones, children on top, the iron leaves standing open; the railing on its low wall along the square, Alcalá and Alfonso XII; behind it the paved square with the pool in its bed of flowers, the wall with the arch of water and red panels, the two flights of steps, the tall trees along the avenue behind.
- S4 "so you could ride from one landmark straight to the next": the pavements round the square, their plane trees, the bus islands, the milestone of the drovers' road.
- S5 Assumptions, from standing rules: no real trademarks, banners or event decorations; openly licensed sources only, credited; nobody rides or walks through piers, beds, railings or pools, and the traffic keeps going round the gate; 60 pictures a second on the PC; phones stay within the memory they have (about 924 MB at the peak before this work) and get a lighter version where needed; the light is baked anew; pictures and README. The houses round the square are not part of this round.

## Tasks

- [x] T1 (S2, S3, S4, S5) The floor: island, beds, paths, pavements, trees, the square behind the railing in the city data. Inline. Commit `6163611`.
- [x] T2 (S1, S5) The gate in stone, both fronts, vaults and doors; the old model leaves the pack. Inline. Commit `c2a54ec`.
- [x] T3 (S1, S5) Its statues: arms, children, trophies, lions' heads, masks and reliefs. Inline. Commit `c2a54ec`.
- [x] T4 (S2, S4, S5) What grows and stands on the island and the pavements: lamps in the beds and in the floor, the stone, the milestone, beds with round outlines. Inline. Commit `331fc8a`.
- [x] T5 (S3, S5) The entrance to the Retiro: piers, leaves, railing, pool, wall of water, steps. Inline. Commit `5a27f85`.
- [ ] T6 (S5) Light, people, pace, memory, comparison with photographs, README. Inline.

## Log

- L1 2026-12-27, the user: "yes, start on the Puerta de Alcalá". It accepted this proposal: "For the next one I'd pick the **Puerta de Alcalá**. It's just up the street from Cibeles, so you could ride from one landmark straight to the next. The gate is still an older, simpler model, and we could do its flower beds and the entrance to the Retiro park along with it."
- L2 2026-12-27, the size: the encyclopaedias give 43.967 m by 21.946 m; the frontal photograph of this winter measured with that length gives the pointed pediment 21.8 m, the attic's cornice 19.5 m, the great cornice 14.3 m, the arches 4.9 m wide and 9.75 m high, so the numbers agree. In the map the parts of the gate stand turned round (ten columns towards Cibeles); the photographs show them towards the Retiro (the Metrópolis is seen through the arch behind them). The outline itself fits.
- L3 2026-12-27, T1 to T3: floor and gate with statues built; 926 tests passed, `npm run check` clean after both commits.
- L4 2026-12-27, T5: seen from the photographs the lintel hangs about 4.1 m high, the great piers reach 8.2 m to the top of the cornice and 9 m to the feet of the children; the leaves are 1.6 m wide and stand open to the park. Measuring the heights of the ground showed that `walked` in `places.ts` was the mirror image of the one in `tools/city/alcala.py`; it is the same now. RED: the module did not exist; GREEN: 8 new tests, 934 in all, `npm run check` clean.
- L5 2026-12-27, T4: the outlines of the beds had corners two metres apart; they are drawn in bows now and kept to 3 cm instead of 15 cm in the floor. City built anew, light baked anew. 3 new tests, 937 in all, `npm run check` clean.
- L6 2026-12-27, T6 so far: light baked after the last change of the city; evening and phone version looked at; four pictures in the README; compared side by side with the photographs of the gate and the pool, after which the kerbs of the pool were made lower. Memory with `small=1`, production build: 929 MB at the peak and 852 MB riding (before this round 924 and 835). The low walls of the Retiro are no longer lit from below in the evening.
