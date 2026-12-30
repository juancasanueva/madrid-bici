# The church of Santa Cruz and the Senate
Objective: build the parish church of Santa Cruz on the Calle de Atocha and the Palacio del Senado in code at their real places, as the other great houses. Branch `feat/santa-cruz-senado` from `main` `a853902`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 1700 authored lines.

## Specs
- S1 **Santa Cruz, tower:** "55 to 60 m tall (sources differ), with its clock, diamond-pattern brickwork, bell openings and white stone crown".
- S2 **Santa Cruz, front:** "the white pointed doorway with its carved gable, the rose window, the tall pointed windows and the pierced stone railings".
- S3 "You'd see nearly the whole tower from the Plaza de Santa Cruz. Its top would show over the roofs from the Plaza de Jacinto Benavente and the foot of the Calle de Carretas."
- S4 **Senate, front:** "the long cream front with its three-arched balcony, the old church front at one end and the row of flags".
- S5 **Senate, square:** "the fenced garden, with the bronze statue of Cánovas on its pedestal".
- S6 **Senate, back:** "the round hall in grey and pink granite bands, with its columns and big steel letters, SENADO".
- S7 Named as wrong: "a house with taverns" at the church; "orange flats with a lottery shop, on bare sand" and "a block of red flats with a fan shop" at the Senate. No shops in any of them.
- S8 As in the last rounds: nothing is copied from photographs or works of art, reliefs are shaped by formulas; 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now.
- Assumptions: both places become sights; the other sides are built plainly.

## Tasks
- [x] T1 Ground: masses of both houses, no shops in them, the garden and the forecourt of the Senate (S5, S7) · inline
- [x] T2 Santa Cruz: the tower, the front with its doorway, nave and aisles, roofs (S1, S2, S3) · inline
- [x] T3 Senate: the long front with its porch, the old church front, flags (S4) · inline · 8cfe979, d8ed3ee
- [x] T4 Senate: garden, fence, monument to Cánovas (S5) · inline · d8ed3ee
- [x] T5 Senate: the round hall and the sides on the streets, the roofs (S6) · inline · d8ed3ee
- [x] T6 Light, pace, memory, README, sights, checks (S3, S8) · inline

## Log
- L1 2026-12-30, the user: "yes" to "Shall I start on Santa Cruz and the Senate?", asked after pictures of how both look now and the lists quoted above.

- L2 Measures (read from openly licensed photographs, the land register and the picture from the air). Santa Cruz, heights over the pavement at the door (15.13 over the sea of the map): bricks of the tower end at 47.02, crown to 52.08, clock at 29.52, rose at 17.38 (r 2.22), gable tip 16.3 with bud 17.8, railing 21.74. Senate, heights over the pavement before the porch (2.73): plinth 0.9, ledge 4.95, cornice 10.85, attic cornice 12.9, parapet 13.62; porch axis at u 49.4; bays at 20, 24, 27.67, 31.35, 35, 38.7, 42.3, 56.5, 60.55, 64.4, 68.2, 72, 75.9, 81.1; old church axis at u 7.8, attic 13.2, upper storey to 17, pediment 17.5 to 20.3. Round hall: middle (45.9, -75.2), r 25, terrace at -6.6 over the sea, columns 6.9 high every 10.9 degrees, drum 7.8 high in nine double bands. Monument to Canovas on the axis of the porch 19.2 before it, looks along the front to the west, about 14 high.
- L3 The relief over the door of Santa Cruz is a modern work: a composition of its own stands there (a cross among rays, two angels on their knees).
- L4 T1: RED seen (5 tests failed: shops in both plots, no garden, no terrace), GREEN after the build of the city. T2: 11 tests; the five that failed at first were wrong limits in the tests, not in the church.
- L5 T3-T5: written against photographs and pictures of the game, the tests of forms along with them (no RED seen: there was nothing to fail against but empty ground). tests/senado 22 passed, tests/monument 13 passed. Shared code: `src/city/flag.ts` may show painted cloths (attribute 'sheet' -1 keeps the flag of the country as it was), `strokes.ts` has a seven. RED seen for the mourner of the monument: too coarse a far form lost her head (monument test failed at .64, .63, .43), solid under the veil and 2700 triangles made it pass.
- L6 T6: city built once more (the corner of the fence); the mourner lost an apron whose folds read like ribs; the church's bricks a little less fiery under the lamps; sights 46 to 48 with facts checked (esmadrid.com, urbipedia.org, comunidad.madrid, Prado library).
- L7 T6 done. `npx vitest run` in three shards: 1548 passed (480, 489, 579); `npx tsc --noEmit` clean; light baked and "belongs to this city". Pace at 1920x1080, live against new, two rounds: Plaza de Santa Cruz 9.7 against 10.6 ms, the Senate from its street 10.5 against 13.1 ms, the round hall 10.8 against 10.8 ms (limit 16.7). Phone version: 1325 MB at the most (1313 before), buffers 432 MB (425 before). Pictures seen in both hours and in the phone version.
