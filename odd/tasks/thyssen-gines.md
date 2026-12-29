# The Thyssen museum and the church of San Ginés
Objective: build the palace of the Museo Thyssen-Bornemisza and the church of San Ginés in code at their real places, as the other great houses. Branch `feat/thyssen-san-gines` from `main` `4947a0d`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 1500 authored lines.

## Specs
- S1 **Thyssen, walls:** "three floors with granite frames and corners, iron balconies and window grilles". The real one is "an orange brick palace".
- S2 **Thyssen, south door and banners:** "the granite doorway with its balcony, and the long banners hanging between the windows (with invented texts)".
- S3 **Thyssen, garden side:** "with its pediment, carved arms and round trees in clay pots, and the white modern wing behind".
- S4 **San Ginés, walls:** "the walls of brick and rough flint, with the gated courtyard between the two front blocks".
- S5 **San Ginés, tower and dome:** "the tall brick tower with its slate spire, golden ball and cross, and the grey dome beside it".
- S6 **San Ginés, door:** "the big granite door with its round window and papal arms".
- S7 **San Ginés, stall:** "the old wooden book stall in the passage beside the church".
- S8 Named as wrong: "a dark modern block with lottery shops" at the museum; "an orange house with a hardware shop" at the church. No shops in either.
- S9 "The tower would show from well down the Calle del Arenal".
- S10 As in the last rounds: nothing is copied from photographs or works of art, reliefs are shaped by formulas; 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now.
- Assumptions: both places become sights; the other sides of both houses are built plainly; the white tent in the garden of the museum is a passing thing and stays out.

## Tasks
- [x] T1 Ground: masses of both houses, no shops in them, the garden and court of the museum, the courtyard of the church (S3, S4, S8) · inline
- [x] T2 San Ginés: the two front blocks, the courtyard with its gates and front, the chapel with its dome, the tower (S4, S5, S9) · inline · `803db15`
- [x] T3 San Ginés: the front on the Calle de Bordadores with its door, the south side, nave and roofs, the book stall (S4, S6, S7) · inline · `803db15`
- [x] T4 Thyssen: the sides on the Paseo del Prado and the Plaza de Cánovas, door, banners (S1, S2) · inline · `74f92eb`
- [x] T5 Thyssen: the garden side, the garden, the modern wing, the roofs (S3) · inline · `74f92eb`
- [x] T6 Light, pace, memory, README, sights, checks (S9, S10) · inline · `c1fb6a1`, `fd639b5`

## Log
- L1 2026-12-29, the user: "yes" to "Shall I start on the Thyssen and San Ginés?", asked after two pictures of how both look now and the lists quoted above.
- Where, from the land register: the palace of the museum from 650.5, 279.6 (corner of the Plaza de Cánovas) to 667.1, 202.5 (78.9 m along the Paseo del Prado), 41.6 m on the plaza, 57.2 m on its garden; the church from the Calle del Arenal (-392.3, 81.9 to -356.1, 95.1) back to the Plazuela de San Ginés, 51 m; its tower 7 m square at about -395, 101.
- T1 2026-12-29: `tests/thyssen.test.ts` and `tests/gines.test.ts` RED on the present city (5 of 10: shops about the garden, plots of ordinary houses, no lawn), GREEN after `marks.py` and `build.py` with `tools/city/thyssen.py` and `tools/city/gines.py`; houses 47 and 48, neither gets a shop.
- Measured from photographs with cameras fitted to the land register: palace cornice 17.0 m, tower of San Ginés 34 m of brick, ball 51.9, cross 56.7.
- T2, T3 2026-12-29: `src/city/gines` (blocks, tower, west, range, stall) and the figure `papal`; `tests/gines.test.ts` 15 of 15. The shape tests were written after the first pictures; they found two gaps in the hidden roofs (behind the porch, over the passage) and the ledge over the stall. The first pictures showed a house of the land register on the place of the stall (plot of its own): it is left out after the plots are counted, so no other house changes its looks. Field stones covered the great door inside its arch: fixed and pinned with a test.
- T4, T5 2026-12-29: `src/city/thyssen` (fronts, garden, roofs); `tests/thyssen.test.ts` 16 of 16. The shape tests found a pot in the way of the gate. The white wing lay on two plots of the street behind: they are cut in `marks.py`, their rest stays.
- One can ride through the open gate into the garden; the invented exhibitions on the banners are "LUZ DE OTOÑO", "EL COLOR AZUL" and "FORMAS PURAS".
- S9 2026-12-29, not met as promised: from 45 m and more along the Calle del Arenal the houses of the city hide the tower (tried at u -45, -70, -130 and 75); it shows from before the church, from the passage corner and over the roofs.
- T6 2026-12-29: light worked out anew and checked; 46 sights; whole suite 1515 of 1515, `tsc` clean; assessment `medium`, no review due (`under_budget`).
- T6 pace and memory 2026-12-29, live version against this one in turn, all passes on the card at 1920x1080 in the evening: before San Ginés 12.3 ms, now 13.4; before the museum 10.5 ms, now 12.2 (60 pictures a second need 16.7). Phone version: buffers 425 MB (419 before), 1313 MB at the most (1294 before); an iPhone 17 allows about 2 GB.
- Risk: none (new things of their own; in shared code only entries in lists; the one changed step in `build.py` leaves out one plot after the plots are counted).
- Next step: the user decides about push and merge.
