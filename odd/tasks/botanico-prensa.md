# The Real Jardín Botánico and the Palacio de la Prensa
Objective: build the botanical garden beside the Prado, to be ridden through, and the brick tower on Callao, in code at their real places. Branch `feat/botanico-prensa` from `main` `6c5b676`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 1900 authored lines.

## Specs
- S1 **Real Jardín Botánico:** "the iron railing along the Paseo del Prado, with the royal granite gate".
- S2 "the Puerta de Murillo opposite the Prado, where you'd ride in".
- S3 "the terraces, with sandy paths, clipped hedges, flower beds, roses and small round stone fountains". Named as wrong: "300 metres of empty grass, the largest gap left on a main route".
- S4 "the famous old trees, including the great elm they call \"El Pantalones\" (\"the trousers\")".
- S5 "the statues, the pond with the bust of Linnaeus, the Villanueva pavilion and the glasshouses".
- S6 "The street map already has most of the paths and beds, and many of the trees, so the layout can be the real one. The game's map ends just before the garden does, so a strip at the southern end will be missing."
- S7 **Palacio de la Prensa:** "dark red brick with cream stone, and the giant arch on the front". Named as wrong: "the beige block with round balconies"; "a 58-metre brick tower".
- S8 "the rounded corners with their bow windows and carved shield".
- S9 "the columns, round windows and balustrade at the top".
- S10 "the wide cinema canopy, which lights up the wet street in the evening".
- S11 "I'd check the speed and the phone version's memory as I go, and this time measure with nothing else running." As in the last rounds: nothing is copied from photographs or works of art, carvings are shaped by formulas; 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now (1031 MB riding); loading no slower than now (7.9 s built).
- Assumptions: both become sights; the royal gate stays closed as in life; shop and film names are invented; the bonsai terrace behind the pavilion and the offices are built plainly.

## Tasks
- [x] T1 Ground of the garden: three terraces with their steps, sand, beds and turf from the street map, trees, no stray plots (S3, S4, S6) · inline · tests/botanico.test.ts · commits 4f393af
- [x] T2 Railing, royal gate, Puerta de Murillo to ride in (S1, S2) · inline · tests/botanico.test.ts · commits 1f630e7
- [x] T3 Hedges, fountains, flowers, benches, lamps, statues, the elm, the pond with Linnaeus (S3, S4, S5) · inline · tests/botanico.test.ts · commits 1f630e7, 876dcbb
- [x] T4 The Villanueva pavilion and the glasshouses (S5) · inline · tests/botanico.test.ts · commits 1f630e7
- [x] T5 Ground of the Palacio de la Prensa: masses, no flats (S7) · inline · tests/prensa.test.ts · commits 4f393af
- [x] T6 The Palacio de la Prensa: ground floor, canopy, brick and stone, arch, corners, crown (S7, S8, S9, S10) · inline · tests/prensa.test.ts · commits 9b39304
- [ ] T7 Light, pace, memory, loading, README, sights, checks (S11) · inline

## Log
- L1 2026-12-31, the user: "yes" to "Shall I start on the botanical garden and the Palacio de la Prensa?", asked after pictures of how both look now and the lists quoted above.
- L2 2026-12-31: no writer is delegated: the units share the ground of the city build and its one long run. Plan of the garden from the street map in its own axes (origin 950, 787, turned -0.15): u from the Prado eastwards, w southwards; paths, beds, basins and trees of the map lie exactly on the picture from the air. The land climbs 6 m over 260 m; the map of the game ends at z 900.
- L3 2026-12-31: T1 to T6 built and looked at by day and in the evening from the street. Sights c6f69e9 (58 now), light worked out again 6fdc12e. Found on the way: the glow of lamps on lowered terraces needs the true height of the floor (`botanico(town, lies)`); a figure's far form needs enough triangles or its faces turn inside out (`sabio_b`).
- L4 2026-12-31, T7: the first rides fell to 50 to 58 pictures a second in and beside the garden. Cause: its 550 trees, 5.8 ms of the card a picture, 4.3 of them for lighting leaves that other leaves hide. Now the depths of the leaves are drawn first and only what stays in view is lit (74ea97c, computers only, phones are left as they were), and in a wood trees grow simple sooner. The axis of the garden went from 15.5 to 11.4 ms, the Paseo beside it from 17.0 to 14.5 (live version 13.8).
- L5 2026-12-31, T7: the processor and the card of this computer share 54 W. Another game of the user (`SteelDusk`) came and went during the rides: they count only while it is closed. A pass that is always the same (`r1 #6`, 1.12 ms) tells whether the card runs at its usual speed.
- L6 2026-12-31, T7: phone version 1054 MB riding (live 1032, same tool). All 1830 tests in three shards, types clean.
