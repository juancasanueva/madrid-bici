# The Viaducto de Segovia and the Palacio de la Equitativa
Objective: carry the Calle de Bailén level over the Calle de Segovia on its viaduct, to be ridden over and under, and build the Palacio de la Equitativa on the corner of Alcalá and Sevilla, in code at their real places. Branch `feat/viaducto-equitativa` from `main` `6ab7f72`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 1700 authored lines.

## Specs
- S1 **Viaducto de Segovia:** "the street running level across the valley, about 23 metres above the Calle de Segovia".
- S2 "three great concrete arches on granite feet, with slim posts holding up the deck".
- S3 "iron railings, glass screens and three-armed street lamps".
- S4 "both ways to ride it: over the top, and under the arches".
- S5 "You, the cars and the people walking all need to know which of the two streets they're on." Named as wrong: "The Calle de Bailén now plunges into the valley and climbs out again."
- S6 "The third picture is taken from the height of the deck, so that's the sunset you'd ride into."
- S7 **Palacio de la Equitativa:** "the pale stone fronts, with great arches and iron grilles on the ground floor".
- S8 "the carved elephant heads holding up the long balcony".
- S9 "the tall windows with their iron balconies".
- S10 "the round corner with its clock, dark iron lantern tower, copper ball and spire". Named as wrong: "a block of plain beige flats with shops".
- S11 As in the last rounds: nothing is copied from photographs or works of art, carvings are shaped by formulas; 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now (1022 MB riding); loading no slower than now (7.8 s built).
- Assumptions: both become sights; no shops and no trademarks on the Equitativa; the houses about the valley stay as they are; the later storeys set back on the Equitativa are built plainly.

## Tasks
- [x] T1 Two levels: the ground of the valley without the Calle de Bailén, the deck in the data, who stands on which (S1, S4, S5) · inline · tests/viaduct.test.ts
- [x] T2 Riding, cars and people over and under (S4, S5) · inline · tests/viaduct.test.ts
- [x] T3 The viaduct: arches, posts, towers, deck, railings, screens, lamps (S1, S2, S3, S6) · inline · tests/viaduct.test.ts
- [ ] T4 Ground of the Equitativa: masses, no flats and no shops (S10) · inline
- [ ] T5 The Equitativa: ground floor, elephants, balcony, storeys (S7, S8, S9) · inline
- [ ] T6 Its corner, clock, lantern tower, roofs (S10) · inline
- [ ] T7 Light, pace, memory, loading, README, sights, checks (S11) · inline

## Log
- L1 2026-12-31, the user: "yes" to "Shall I start on the viaduct and the Equitativa?", asked after pictures of how both look now and the lists quoted above.
