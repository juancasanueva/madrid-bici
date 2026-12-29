# The church of the Salesas and the Hospicio
Objective: build the royal church of the Salesas with the court beside it, and the old Hospicio (Museo de Historia), in code at their real places, as the other great houses. Branch `feat/salesas-hospicio` from `main` `fe42a00`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 2200 authored lines.

## Specs
- S1 "**Salesas:** the church with its towers, dome and forecourt, and the court building beside it without the shops." The real front "has a triangular pediment between two square towers with little domes, and a carved medallion of the Visitation in the middle. A big dome rises behind it."
- S2 "**Hospicio:** the long front with its carved portal, and the little garden strip before it."
- S3 "I'd build both from photographs, as in the last rounds". Nothing is copied from the photographs; reliefs and statues are shaped by formulas. 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now.
- S4 Named as wrong at the Salesas: "In the game it's a low red house with a shoe shop, and from the air the dome is just a round pit in a flat roof. The Supreme Court next door has shops in it too." At the Hospicio: "In the game there's no doorway at all, only yellow flats, a watch shop and a guitar shop."
- Assumptions: the court (Palacio de Justicia, Tribunal Supremo) is built on all its street sides, plainer than the church; its courtyards stay as the records have them; both places become sights; of the Hospicio the front, its two ends, the roofs and the chapel with its dome of slate are built.

## Tasks
- [x] T1 Ground: the masses of the three houses, no shops in them, the forecourt with its hedges and gate, the garden strip (S1, S2, S4) · inline
- [x] T2 Salesas: the front of the church, its towers, the sides and roofs, the dome (S1) · inline
- [x] T3 Salesas: the court beside it, the railing and garden of the forecourt (S1, S4) · inline
- [x] T4 Hospicio: the long front, its ends and roofs, the chapel, the garden strip (S2) · inline
- [x] T5 Hospicio: the carved portal (S2) · inline
- [ ] T6 Light, pace, memory, README, sights, checks (S3) · inline

## Log
- L1 2026-12-29, the user: "yes" to "Shall I start on the Salesas and the Hospicio?", asked after two pictures of how both look now and "I'd build both from photographs, as in the last rounds: **Salesas:** the church with its towers, dome and forecourt, and the court building beside it without the shops. **Hospicio:** the long front with its carved portal, and the little garden strip before it."
- Where: church x 719..756, z -724..-670, front to the south, its dome about 742.5, -701.8; the court x 737..840, z -743..-611; the Hospicio's front from 128.6, -888 to 165.6, -822, its portal about 149.5, -850.8, its chapel with eight sides about 183, -870.
- 2026-12-29, measured from photographs (heights over the platform 19.9 for the church, over the pavement 17.0 for the court, 25.2 for the Hospicio; u to the right along the front, w out to the street):
  - Church front: flat pillars |u| 2.71-3.93, 6.91-8.09, 11.55-12.85, 14.42-15.53, heads 9.93-11.2, cornice to 13.55; middle arch half 1.79, crown 5.56; side arches at 5.6; relief of the Visitation centre 8.92, r 1.5; niches at 10.15; storey half 7.85 to 17.45; gable 20.7, cross 22.9; towers u 11.1-15.3, 5.75 deep, cornice 17-17.7, caps to 18.9.
  - Church side: windows every 4.2 from w -2.7 in three rows, eaves with the front's cornice; high walls 17.2, ridge 20.3; drum to 24.4, dome r 6.9 to 30.4, lantern, cross 40.6.
  - Court: cornice 17-18, balustrade 19.3, vases 21.4; windows every 4.5, first 3.34 from the corner, rows 1.4-3.6, 5.3-7.9, 10.55-13, 14.94-16.45; north side with three doors under an iron canopy.
  - Hospicio: portal at u 4.7 (the axis of the chapel), half 4.1, to 17; windows right 11, 15.7, 20.4, 25.1 (door), 29.8, 34.4, left -3.1, -7.6, -12.2, -17 (door), -21.5, -26, -30.5, -34.8; cages 1.05-4.6, balconies 5.66-8.8, arms 9.5-11.4, eaves 12.2; tower walls 20.9.
- 2026-12-29 T1: RED 6 of 13 before the city was built anew, 13 of 13 after it (the landing between the flights reads 3 cm high in the field, whose cells are wide beside it). `leaves` moves from the front of San Isidro to src/city/cibeles/masonry.ts, for the church needs it too: San Isidro is to be looked at once more.
- 2026-12-29 T2: the church in src/city/salesas (plan, front, towers, body, dome, church), eight pieces of carving in tools/figures/salesas.py. Reliefs are made solid behind what stands out, and their far form is cut from a worn copy, or they do not come down to a few triangles. The heads of the pillars became a carved piece, so `leaves` stays where it was in San Isidro. The lantern had to be 0.1 wider than measured, or the plain mass in it shows. 15 tests, written with the model, not before it.
- 2026-12-29 T3: the court (walls, court, portal; 7 tests) and the forecourt (rail, yard; 6 tests). The ground under the upper flights was one straight slope, for heights are asked for only at the corners of a shape: flights and beds are now cut where they bend (RED 2 of 22 on the old city, 34 of 34 with the Hospicio on the new one). The windmill palm moved from src/city/canovas/pavement.ts to src/city/palm.ts, unchanged but for how far its leaves hang.
- 2026-12-29 T4, T5: the Hospicio in src/city/hospicio (plan, front, portal, body, strip) and eight pieces of carving in tools/figures/hospicio.py: the arms over the windows, and for the doorway the lintel, jambs, pillars, curtains, the frame of the niche, the gable and Saint Ferdinand. The roof is cut back behind the doorway, whose gable stands where the eaves would be. The roof of the chapel's gable was first drawn in the axes of its end wall and came out through the front, 49 m away; the low rooms behind it had their outline the wrong way round. Tests written with the model, not before it: 18 pass, and with either fault put back one of them fails. 124,000 corners for the house, 23,000 for the strip.
