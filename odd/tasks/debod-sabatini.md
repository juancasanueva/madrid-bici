# The Templo de Debod and the Jardines de Sabatini
Objective: rebuild the temple hill and the gardens below the Royal Palace in code, as the other great squares. Branch `feat/debod-sabatini` from `main` `c11bf8d`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 2800 authored lines.

## Specs
- S1 "**At the temple:** carved reliefs, the columned entrance, the gates mirrored in the water, and people gathered for the sunset."
- S2 "**In the gardens:** the clipped hedges and the stairs up to the palace."
- S3 "I'd work from photographs and keep it light enough for your iPhone, as before." Nothing is copied from the photographs; reliefs and statues are shaped by formulas. 60 pictures a second at 1920x1080 on this computer; the page on phones about 713 MB on the card.
- S4 Named as wrong at the temple: "it's a plain stone box with two bare gates, a strip of water and hardly anybody there."
- S5 Named as wrong in the gardens: "these are flat lawns with a pool and a few kings, right beside the finished palace. The clipped hedges the game itself talks about are missing."
- Assumptions: the pool of the temple holds water, as the accepted proposal says (it lay dry for years); wheels keep off the pools and the beds, but may come up the low steps to the causeway and ride through the gates (changed with T3, L5); "the stairs up to the palace" are the double stairs of the northern terrace, and the stairs from the Calle de Bailén into the gardens come with them.

## Tasks
- [x] T1 Temple hill, ground: esplanade, pool rims, causeway and terrace at their heights, wood about it (S1, S4) · inline
- [x] T2 Temple and gates in code: columned entrance, screens, reliefs, winged suns, broken stones of the gates; the old model goes (S1, S4) · inline
- [x] T3 About the temple: western basin with its jet, viewpoint with railing, stairs and memorial, lamps, benches, palms, people at sunset (S1, S4) · inline
- [x] T4 Gardens, ground: level terraces between their walls, the court and the terrace of the palace at their heights (S2, S5) · inline
- [ ] T5 Northern terrace of the palace with its door, windows, balustrade and double stairs; the high hedge before it (S2) · inline
- [ ] T6 The garden: basin with its ball fountains, box maze, clipped cypresses, small fountains, firs and magnolias, kings on their places (S2, S5) · inline
- [ ] T7 Walls of brick and granite, stairs from the Calle de Bailén and from the Plaza de España, the two tamers with their horses, benches, lamps, visitors (S2, S5) · inline
- [ ] T8 Light, pace, memory, README, checks (S3) · inline

## Log
- L1 2026-12-28, the user's "yes" to: "I looked around for the places that now lag behind their neighbours, and two stand out: - **Templo de Debod:** it's a plain stone box with two bare gates, a strip of water and hardly anybody there. This is Madrid's most famous sunset spot, and your game opens in the evening light, so it deserves much better. - **Jardines de Sabatini:** these are flat lawns with a pool and a few kings, right beside the finished palace. The clipped hedges the game itself talks about are missing. [...] I'd do both as the next round: - **At the temple:** carved reliefs, the columned entrance, the gates mirrored in the water, and people gathered for the sunset. - **In the gardens:** the clipped hedges and the stairs up to the palace. I'd work from photographs and keep it light enough for your iPhone, as before. [...] Shall I start on the Templo de Debod and the Sabatini gardens?"
- L2 2026-12-28, places from the street map and the air picture. Temple: axis (0.980, -0.197) towards the gates, body 19.8 x 12.4 m between (-1300.5,-674.9) (-1281.1,-678.8) (-1278.8,-666.6) (-1297.1,-662.5), chapel beside it (-1284.2,-665.7) (-1279.8,-666.6) (-1278.6,-660.9) (-1283,-659.9); terrace (-1278.2,-690.5) (-1308.2,-681.8) (-1302.3,-653.6) (-1271.4,-658.4), 1 m high; gates about (-1251,-679.3) and (-1231.1,-683.6), 5 m high. Gardens: four parterres of four beds, each about a small fountain; basin (-985.5,-243.8) to (-969.8,-190).
- L3 2026-12-28, T1 and T4 built in one run of the city: 14 of 20 new tests RED on the old city files, all 20 GREEN on the new ones; full suite 1156 passed after the test of the nine magnolias was held to the Plaza de Oriente. The ground mesh now takes grounds with heights of their own (`own` in `tools/city/build.py`), the land is cut one grid step beyond walls so that it never covers the lower ground.
- L4 2026-12-28, T2: the test of the pack was RED on the old `landmarks.bin.gz` (it still held `debod`) and GREEN on the new one; the other nine tests of temple and gates were written after the first pictures and are GREEN. Capitals after the photographs: the two inner ones with palm leaves, the two outer ones only blocked out, as the mason left them.
- L5 2026-12-28, T3: the two tests of the sloping ground under the steps and under the stairs of the hill were RED on the old city files and GREEN after the build; the thirteen tests of rims, stairs and viewpoint were written after the pictures and are GREEN. Decision: the causeway lies only half a metre high, so the ground slopes under its side steps and under those to the terrace; a wheel gets up there and through the gates, and posts guard the rims, the edges of the causeway and the walls of the terrace. The stairs down to the street are for feet and wheels alike.
