# The Palacio de Santa Cruz and the Palacio Longoria
Objective: build both palaces in code at their real places, as the other great houses. Branch `feat/santa-cruz-longoria` from `main` `a3cb72a`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 2000 authored lines.

## Specs
- S1 "**Santa Cruz:** the long palace of brick and granite with its carved stone entrance, its two corner towers with pointed slate roofs, and the fountain of Orpheus in the square before it."
- S2 "**Longoria:** the pale house whose stone seems to grow like plants, with its round corner tower, its curling ironwork and its garden railing."
- S3 "As before, I'd work from photos of the real places and keep it light enough for your iPhone." Nothing is copied from the photographs; reliefs and statues are shaped by formulas. 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now (950 MB once open).
- S4 Named as wrong at Santa Cruz: "Today it's a long red block of flats with awnings, and the fountain in front of it is an empty basin." At Longoria: "The game calls it "a banker's house of flowing stone, rare Art Nouveau in Madrid", but you find an ordinary red house."
- Assumptions: the younger house behind Santa Cruz (about 1950, joined by a bridge, of the same brick with two towers at its back) belongs to the palace and is built too, plainer; Santa Cruz becomes a sight; of Longoria what is seen from its two streets and over its garden wall is built.

## Tasks
- [x] T1 Ground: the masses of both palaces, no shops in them, the basin of the fountain (S1, S2, S4) · inline · e18d7da
- [ ] T2 Santa Cruz: the front with its portal, the towers, the sides, the roofs (S1) · inline
- [ ] T3 Santa Cruz: the younger house behind and the bridge; the fountain of Orpheus (S1) · inline
- [ ] T4 Longoria: the two fronts, the round corner, the reliefs like plants, the ironwork (S2) · inline
- [ ] T5 Longoria: the railing, the garden side, the roofs with their glass dome (S2) · inline
- [ ] T6 Light, pace, memory, README, sights, checks (S3) · inline

## Log
- L1 2026-12-29, the user's "yes" to: "**Palacio de Santa Cruz** (first picture), a few steps from the Plaza Mayor. Today it's a long red block of flats with awnings, and the fountain in front of it is an empty basin. - **Palacio Longoria** (second picture), in the north of the map near Chueca. The game calls it "a banker's house of flowing stone, rare Art Nouveau in Madrid", but you find an ordinary red house. So I'd build these two next: - **Santa Cruz:** the long palace of brick and granite with its carved stone entrance, its two corner towers with pointed slate roofs, and the fountain of Orpheus in the square before it. - **Longoria:** the pale house whose stone seems to grow like plants, with its round corner tower, its curling ironwork and its garden railing. As before, I'd work from photos of the real places and keep it light enough for your iPhone. [...] Shall I start on Santa Cruz and Longoria?"
- 2026-12-29 T1: the known houses had used up the numbers 1 to 39 of the 40 that lay before the parts of houses, so the parts now begin at 64 (`FIRST_PART` in `tools/city/build.py` with a check, `PART` in `src/city/kits.ts`); Santa Cruz is 40, Longoria 41. RED before the rebuild: the basin still water, the blocks of both plots still drawn as houses; GREEN after it (17 tests in `cruz.test.ts`, `longoria.test.ts`). `cervantes.test.ts` ran out of time once with everything running at once, and passes alone.
- Heights, read from photographs through cameras recovered by least squares. Santa Cruz (over the pavement before the door, within about 10 cm): ledge 0.4, granite to 2.05, windows 0.42 to 3.9 and 6.75 to 10.4, band 6.43, cornice 13.46, ridge 18.1, cornice of the towers 21.65, lanterns from 27.4, spires from 31.4, balls at 39, tips at 44. Longoria (over the crossing, two photographs together): string course 5.02, window heads 8.89, cornice 10.94, mansard 13.7, pavilions and tower 14.4, parapet of the tower 16.2.
- 2026-12-29 T2: front, portal, towers, sides and roofs of the old palace built in `src/city/cruz/`; figures `orfeo` and `fleece` shaped in `tools/figures/cruz.py`; a flag of Europe among the banners (`villa/cloth.ts`). The code came before its tests, so no RED is claimed for them; the tests then found nothing wrong but two bounds of their own. Full suite 1385 passed, `tsc` clean. Looked at by day, in the evening, from above and as phones draw it.
