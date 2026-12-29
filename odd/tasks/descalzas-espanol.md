# The Descalzas Reales and the Teatro Español
Objective: build the convent of the Descalzas Reales and the Teatro Español in code at their real places, as the other great houses. Branch `feat/descalzas-espanol` from `main` `d3491cb`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 1700 authored lines.

## Specs
- S1 **Descalzas, walls:** "brick bands filled with rough stone, under tiled roofs." The real convent is "low and old".
- S2 **Descalzas, church front:** "granite and brick, with a small doorway, a coat of arms above it and a big triangular gable."
- S3 **Descalzas, around it:** "the little brick bell tower, the older arched doorway, and the cloister and kitchen garden you'd see from above."
- S4 **Teatro, ground floor:** "grey granite with cream double doors."
- S5 **Teatro, upper floors:** "tall windows with iron balconies, with carved portrait medallions above them."
- S6 **Teatro, top:** "fluted columns set into the wall, the playwrights' names (Lope de Vega, Calderón, Tirso de Molina…) and a carved gable."
- S7 **Teatro, posters:** "hung between the windows, for invented plays."
- S8 "I'd leave out the statue of Lorca that stands in front of the theatre, because it's a modern work still under copyright."
- S9 Named as wrong: "The game shows five floors of flats with a watch shop and a lottery shop" at the convent; "three yellow houses with a row of shops" at the theatre. No shops in either.
- S10 As in the last rounds: nothing is copied from photographs, reliefs are shaped by formulas; 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now.
- Assumptions: both places become sights; the other sides of both houses are built plainly, their courtyards after the land register.

## Tasks
- [x] T1 Ground: masses of both houses, no shops in them, the kitchen garden (S3, S9) · inline · `ae370a2`
- [x] T2 Descalzas: the long front with its two doorways, the front of the church, the right wing (S1, S2, S3) · inline · `c6f4483`
- [x] T3 Descalzas: the other sides, the roofs, the bell gable, the body of the church, the cloister, the garden (S1, S3) · inline · `c6f4483`
- [x] T4 Teatro: the front with its ground floor, windows, medallions, pilasters, names, gable, posters (S4, S5, S6, S7) · inline · `b1b2fe2`, `a67c5e4`
- [x] T5 Teatro: the other sides and the roofs (S9) · inline · `a67c5e4`
- [x] T6 Light, pace, memory, README, sights, checks (S10) · inline · `5199e09`

## Log
- L1 2026-12-29, the user: "yes" to "Shall I start on the Descalzas Reales and the Teatro Español?", asked after two pictures of how both look now and the lists quoted above.
- Where: the convent's front from -345.23, -31.01 to -283.51, -5.1 (66.9 m, looks to the south-west), its plot x -345..-267, z -129..-5, garden to the east of it; the pavement at 8.0 to 8.3. The theatre's front from 192.74, 332.61 to 196.99, 377.83 (45.4 m, looks west over the Plaza de Santa Ana), its plot x 193..245, z 331..385; the pavement at 14.2 to 14.35.
- Measures: the convent's in `src/city/descalzas/places.ts` and at the head of `front.ts` and `church.ts`; the theatre's in `src/city/espanol/places.ts`, `plan.ts` and `front.ts`; read from the land register, the picture from the air and photographs on Wikimedia Commons, by camera fits (front of the theatre within 3.7 px).
- T1 evidence: RED on the old city, 4 of 10 ground checks failed (houses with shops, no garden, no cypresses); GREEN after three builds. The first build showed the island and the plaza swallowed by the rounding of the streets: `asphalt()` in `tools/city/descalzas.py`.
- T1, later: shops looked into the kitchen garden. RED: 10 of them in the new check; GREEN with `enclosed` in `src/city/layout.ts`, the way the garden of the Palacio Longoria does it.
- T2, T3 evidence: 15 checks; found by them: roofs that left a skewed plot, a gap in the roof on the lane. Found in pictures: the brick of the gable looked backwards, the arms too small, an eagle over the old doorway, cypresses like street trees.
- T4, T5 evidence: 10 checks on the shape. Found in pictures: granite too pale, the side of the terrace open, names too tight.
- Roofs seen only from afar moved to `src/city/villa/far.ts`, used by both.
- Full suite after T5: 1483 passed; `npx tsc --noEmit` clean.
- T6 evidence: light worked out anew and checked; all passes of the card together 9.7 to 10.0 ms a picture at both places, before 9.7 to 10.0 (1920x1080, evening, in turn); phone version 419 MB of shapes, before 416, 1294 MB at the most; sights 42 to 44; full suite 1483 passed, `npx tsc --noEmit` clean; both looked at in the phone version.
- Review: `gentle-ai review assess` from `d3491cb`: medium, not due (`under_budget`), 1338 lines.
- Risk: none. Next: push and merge on the user's word.
