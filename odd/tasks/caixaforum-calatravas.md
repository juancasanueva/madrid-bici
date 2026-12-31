# CaixaForum and the Calatravas church
Objective: build CaixaForum with its vertical garden and its square on the Paseo del Prado, and the church of the Calatravas on the Calle de Alcalá, in code at their real places, as the other great houses. Branch `feat/caixaforum-calatravas` from `main` `be719ee`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 1200 authored lines.

## Specs
- S1 **CaixaForum:** "the old brick power station with its blind windows, lifted off the ground so you can look underneath it".
- S2 "the folded metal ceiling under it".
- S3 "the stepped, rust-red iron top".
- S4 "the tall vertical garden, covering the house on the right of the square".
- S5 "The building and its garden are recent designs and may be protected. I'd keep the shape you'd recognise, but arrange the plants and the pattern in the iron my own way."
- S6 **The Calatravas church:** "the red front with its stone trim and carved edge along the roof".
- S7 "the gable with its round window and two statues"; "the arched doors".
- S8 "the cream eight-sided drum with its slate dome and lantern, visible from the street".
- S9 "The square is open to the Paseo, and there's clear sky where the dome belongs."
- S10 Named as wrong: "it's a grey and glass office block with shops"; "it's a low house, and the dome is missing". No shops in either.
- S11 As in the last rounds: nothing is copied from photographs or works of art, reliefs are shaped by formulas; 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now.
- Assumptions: both become sights; one can ride under the brick walls, not only look; no name of the bank, no banners; the sides nobody named are built from the same photographs, plainly.

## Tasks
- [x] T1 Ground: masses of both, the cores under CaixaForum with free ground about them, the square, no shops (S1, S9, S10) · inline · 48c33ce; RED 5 failed before the build, 13 passed after
- [x] T2 The light under a raised house: what the Plaza Mayor has for its arcades, for a second place as well (S1, S2) · inline · ca98385; the Plaza Mayor looks the same live and new, mean light within 0.7 %
- [x] T3 CaixaForum: brick walls, folded ceiling and cores, iron top (S1, S2, S3, S5) · inline · c425464; 17 tests
- [x] T4 The vertical garden and the square (S4, S5) · inline · c425464; 17 tests
- [x] T5 The church: fronts, gable, doors, crest, bell, roofs (S6, S7) · inline · d8ff518 figures, 88a05ca church; 20 tests
- [x] T6 Its drum, dome and lantern (S8) · inline · 88a05ca
- [x] T7 Light, pace, memory, README, sights, checks (S9, S11) · inline · cd364a9 light, 2403185 sights and README

## Log
- L1 2026-12-31, the user: "yes" to "Shall I start on CaixaForum and the Calatravas church?", asked after pictures of how both look now and the lists quoted above.
- 2026-12-31, measured: the front of the church is 36.9 m long, its gabled middle 12.3 m wide with its axis 13.9 m from the left end; ledge of the lower floor 9.8 m, point of the gable 19.4 m, cornice of the drum 24.4 m, ball on the lantern 39.3 m over the pavement before the door. The plot of CaixaForum is 36 by 44 m, the street beside it climbs 1.6 m from the square to the Calle del Cenicero.
- 2026-12-31, evidence for T7: 1627 tests, 1621 passed at once, 6 ran out of 20 s while twelve jobs of another project held the processor and passed when run again with 60 s; tsc clean; "The light belongs to this city". The card, slowed by those jobs, needs 25.1 ms on the Paseo (live 25.4), 20.0 before the garden (live 19.9), 14.4 close to the church (live 11.6). Pictures a second in turn on the same ride: new 33 and 45, live 34 and 45, set by those jobs; 60 a second could not be seen that day on either. Phone version riding: 1000 MB (live 995).
- 2026-12-31, risk of the branch: medium, review_due false (under_budget). Risk: none of the high-risk items; the light code shared with the Plaza Mayor was compared by pictures.
- Next: ask whether to push and merge.
