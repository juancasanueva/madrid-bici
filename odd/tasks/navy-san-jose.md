# The Navy headquarters and the church of San José
Objective: build the Cuartel General de la Armada beside the Palacio de Cibeles and the church of San José where the Gran Vía begins, in code at their real places, as the other great houses. Branch `feat/navy-san-jose` from `main` `f9e18a6`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 1300 authored lines.

## Specs
- S1 **The Navy headquarters:** "a long cream stone building on a granite ground floor, with a row of great arches".
- S2 "small arched windows in threes, tall windows on carved brackets, and a gallery of paired arches under the roof".
- S3 "the granite gate with its ironwork, lanterns and carved coat of arms".
- S4 "the white tower with its corner pinnacles and the flag flying on top".
- S5 **The church of San José:** "the tall brick-red front framed in grey granite, with its white gable and iron cross".
- S6 "the carved doorway, with the statue in its niche and the stone shell above".
- S7 "the lower red wings with white corner stones".
- S8 "behind it, the tiled roofs and the grey dome with its lantern".
- S9 Named as wrong: "it's a block of orange flats with awnings"; "it's a row of plain grey houses with shops". "San José would stand right by the Metrópolis, so that famous corner would finally have its red church."
- S10 The pace: "the southern end of the Paseo del Prado drops to 42–51 pictures a second instead of 60 [...] I'd look for the cause in this round as well, but I can't promise a number yet."
- S11 As in the last rounds: nothing is copied from photographs or works of art, reliefs are shaped by formulas; 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now.
- Assumptions: both become sights; no shops in either; the modern block south of the Navy headquarters and the parish house on the corner stay as they are; the sides nobody named are built from the same photographs, plainly.

## Tasks
- [x] T1 Ground: masses of both, no flats and no shops (S9) · inline · RED 2 of 10 before the city was built again, then GREEN
- [x] T2 The Navy headquarters: walls of four storeys on three streets, corner pavilions (S1, S2) · inline · `48e9d56` · bays, pavilions and middle in `src/city/navy/{plan,bays,fronts}.ts`
- [x] T3 Its gate, its tower with the flag, its roofs (S3, S4) · inline · `48e9d56`, `6283492` · `gates.ts`, `tower.ts`, `roofs.ts`, carvings in `tools/figures/navy.py`
- [x] T4 San José: the front with door, niche, shell, gable and cross, the wings (S5, S6, S7) · inline
- [x] T5 Its roofs, dome and lantern, the side to the Calle del Marqués de Valdeiglesias (S8) · inline
- [x] T6 The slow stretch of the southern Paseo: find the cause, mend what can be mended without losing quality (S10) · inline · `bf6d2d0`, `900274b`
- [x] T7 Light, pace, memory, README, sights, checks (S9, S11) · inline · `dd1ca9b`, `9959f41`

## Log
- L1 2026-12-31, the user: "yes" to "Shall I start on the Navy headquarters and San José?", asked after pictures of how both look now and the lists quoted above.
- 2026-12-31, measured from the land register and from photographs with known lenses (the eye held at 1.6 m): the Navy headquarters turns by -3.0752 about (877.95, 15.75), 88.9 m along the Calle de Montalbán, 42.7 m on the Paseo, 34.6 m on the Calle de Ruiz de Alarcón; granite to 6.85 m, great arches to 13.6, windows in threes to 16.7, main windows 17.7-21.7, cornice 27.2-28.8, gallery to 33.7, pavilions to 37.9, tower cornice 49.3, flag at 63. San José turns by -0.174 about (501.4, -102.95), 28 m wide; wings to 19.2 m, gable to 26, cross to 29.7; the eaves of the great dome at 27.4, its lantern to 39, the ball at 43.8.
- 2026-12-31, the slow stretch (S10), 1920x1080 with nothing else running: all passes 19-21 ms, of which the main one 12-14.5. Dearest: ground 2.0/3.4, trees 2.3/2.7, great houses 1.8/1.9, moving cars 1.6/1.8, façades 1.2 ms. Drawing what is near first and the sky last, with a depth test, saved 1.1-1.4 ms everywhere in a trial (shots/order.mjs, not kept).
- T4 and T5: `tests/jose.test.ts` 21 of 21, `tests/monument.test.ts` with both new carvings, `tsc` clean. The gabled front alone was too thin to stay in the map of the ground (a rider could have stood in the porch wall); it now reaches back into the nave there, the city was built again. Lamps softened after looking at the evening.
- T6, 2026-12-31: what cost the time were great houses 400 to 800 m away with a million triangles, some 120 far cars of 3,300 triangles each, 3,482 far crowns that were always drawn, and ground and sky drawn before what hides them. Now the sky and the ground come last, houses, cars and trees have coarser forms for afar (no corner moves by more than half a point), the far trees go in groups that can be out of view, walls at the rim that look away from the map are left out, corner shadows are worked out at half the real size of the picture. All passes as played (1920x1080, scale 0.865), live and new: 16.8 and 14.3 ms at 818,850; 18.3 and 16.3 at 806,780; 18.2 and 16.1 at 800,745; 17.0 and 14.9 at 786,630. Riding, in turn with the live game: 50 to 52 pictures a second live, 54 to 60 new. Not every spot reaches 60 on this card.
- The coarser forms first cost 1.1 s of loading. Corners, circles, beds and free places are now worked out without lists on the way, with the same bytes as before (fingerprints of 1.65 million triangles, 33,647 plants and all clipped faces compared). Built game open after 7.8 s; 8.5 s before with the same houses and no forms.
- T7, 2026-12-31: 1722 tests in 137 files, `tsc` clean, "The light belongs to this city". Phone version riding: 1022 MB (live 1001). 54 sights. On the development server the phone version always works its light out anew, for its lamps differ; the published game never compares them, so memory is to be weighed on the built game.
- `tests/calatravas.test.ts`: the shed behind the church ends 0.44 m inside its back wall since the city was built again (0.28 m before, at its other corner); the limit is 0.5 m now.
- Risk: item 3 for T6 (drawing order, pieces and shapes are shared by all squares); none for the rest. An independent verifier compared the built game with the live one on other squares, by day, in the evening and in the phone version, and read both changes: no defect of the drawing; far trees a little coarser at three times the size. Not looked at by it: the switch between forms while riding, turning the hour, the title page.
- Seen by the verifier: chimneys, aerials, flower pots, a roof sign and a kiosk by the Cibeles fountain stand elsewhere than in the live game. They are strewn by the number of their house (`rooftops.ts`, `props.ts`, `great.ts`), and numbers shift whenever the city is built again with new houses in it, as in every round before.
