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
- [ ] T1 Ground: masses of both houses, no shops in them, the kitchen garden (S3, S9) · inline
- [ ] T2 Descalzas: the long front with its two doorways, the front of the church, the right wing (S1, S2, S3) · inline
- [ ] T3 Descalzas: the other sides, the roofs, the bell gable, the body of the church, the cloister, the garden (S1, S3) · inline
- [ ] T4 Teatro: the front with its ground floor, windows, medallions, pilasters, names, gable, posters (S4, S5, S6, S7) · inline
- [ ] T5 Teatro: the other sides and the roofs (S9) · inline
- [ ] T6 Light, pace, memory, README, sights, checks (S10) · inline

## Log
- L1 2026-12-29, the user: "yes" to "Shall I start on the Descalzas Reales and the Teatro Español?", asked after two pictures of how both look now and the lists quoted above.
- Where: the convent's front from -345.23, -31.01 to -283.51, -5.1 (66.9 m, looks to the south-west), its plot x -345..-267, z -129..-5, garden to the east of it; the pavement at 8.0 to 8.3. The theatre's front from 192.74, 332.61 to 196.99, 377.83 (45.4 m, looks west over the Plaza de Santa Ana), its plot x 193..245, z 331..385; the pavement at 14.2 to 14.35.
