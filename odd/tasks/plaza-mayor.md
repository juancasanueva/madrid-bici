# A richer Plaza Mayor

Objective: build the Plaza Mayor after photographs, as was done with the Puerta del Sol. Branch `feat/plaza-mayor` from `main` (`a742a7c`). Delivery: ask-on-risk, one pull request.
Tests: `npx vitest run`, `npm run check`, `npm run build`; pictures with `tools/shot.mjs` against the dev server on port 5199.
Places come from `data/raw/osm.json` and the cadastre, shapes from photographs (only looked at, nothing copied into the game).

## Specs

- S1 "Its most famous front, the Casa de la Panadería, still lacks its paintings and detail": granite arches, three floors of windows with white shutters under stone cornices, balconies along the whole front, painted figures between the windows, the coat of arms over the marble plate with the name of the square, slate roof with dormers, two towers with a clock and a spire. The paintings are our own: the real ones (1992) belong to a living painter and are not copied.
- S2 "The Plaza Mayor, done like Sol": the houses round the square are one building as in reality, three floors over the arcades, one cornice at one height, red plaster, white shutters, slate roofs with dormers; no ragged tops.
- S3 "done like Sol": the arcades are open: granite pillars, yellow vaults, lanterns, shops behind; one can ride and people walk through them.
- S4 "done like Sol": the nine streets enter under arches, the great ones two storeys high.
- S5 "done like Sol": the Casa de la Carnicería opposite with its arches and two towers.
- S6 "done like Sol": the four great lamps with five lanterns each on their round bronze bench, with people sitting on them; the paving of setts between bands of slabs; cream parasols.
- S7 Assumptions, from standing rules: no real trademarks or shop names; openly licensed sources only, credited; nobody rides or walks through pillars, lamps or walls; no cars in the square; the ride stays at 60 pictures a second; the light is baked anew; pictures and README follow; every object is checked against photographs by day and in the evening.

## Tasks

- [x] T1 (S2, S4, S7) The ring: one height, front line, open arcades and nine ways in the city data; roofs with dormers. Inline.
- [x] T2 (S3, S4, S7) Arcades and arches: pillars, vaults, lanterns, shops behind, light under the roof, nothing hidden from in there. Inline. T1 and T2: `cdd99f8`.
- [x] T3 (S1, S7) Casa de la Panadería with its paintings. Inline. T3 and T4: `1cdc89b`.
- [x] T4 (S5) Casa de la Carnicería. Inline.
- [x] T5 (S6, S7) Lamps with benches, paving, parasols. Inline. `9c4ab11`.
- [x] T6 (S7) Light, people, pace, comparison with photographs, README. Inline. `3c84bc5`, `bdcf669`, pictures and text in the commit after them.

## Log

- L1 2026-12-26, verbatim: "lets do this one: **The Plaza Mayor, done like Sol.** Its most famous front, the Casa de la Panadería, still lacks its paintings and detail."
- L2 Before: one storey too many, tops that step up and down with every plot, closed arcades 2.4 m deep, no Carnicería, plain red Panadería with two small towers. Up close the façade cells (windows, balconies, rooms) are good and stay.
- L3 Measured: front line 120.9 x 84.2 m, corners NW (-477.1, 256.5), NE (-356.4, 250.2), SE (-351.3, 334.2), SW (-471.9, 340.8); the cadastre has the arcades as a strip of about 5 m before the houses. From a photograph with the known width of the Panadería (41.2 m): cornice at 19.6 m, first floor at 6.3 m.
- L4 Ways in: Siete de Julio, Arco del Triunfo (under the west tower of the Panadería), Sal, Zaragoza, Gerona, Botoneras, Toledo, Cuchilleros, Ciudad Rodrigo. The game has a way through at each of them already, as a box tunnel in a flat front.
- L5 Rebuilding the city data from the raw files gives the committed files again, bit for bit, but for the triangles of `ground` and `roof`, which are cut otherwise.
- L6 T1, T2: the tests of the ring were red with the old data and are green with the new; pictures of all ten ways from both sides, the walk by day and in the evening. Found on the way: a light shaft of the cadastre stood as a post in one passage, thin tails of neighbouring houses walled up two others; both are cut in the builder. The light is baked anew at the end (T6), until then the game works it out by itself.
- L7 T3: the paintings come from pictures in the public domain (Burne-Jones, De Morgan and their time, on Wikimedia Commons), graded and brushed to look like frescoes.
- L8 T3, T4: `tests/mayor.test.ts` asserts that no painting covers one of the 31 windows, that eighteen figures hang once each and that the sheet is cut where the script paints it. Compared with photographs from the square, at eye level before the arms, by day and in the evening. Added while looking: two-leaf white shutters and evening floodlight on the fronts of the square (facade.ts), one floodlight formula for all (light/flood.ts).
- L9 T5: the tests of floor, lamps, benches and terraces were written first. The paving is measured in the picture from the air (PNOA): dark bands every 16.3 m along the north front and every 11 m before it, light ones between them, four lamps on crossings of dark ones, grates. The setts are the size of those in the photographs. No bar puts out tables before the two great houses, as in the picture from the air, so that the painted front is free to look at.
- L10 T6: "Casa de la Panadería" is a sight to find, as was done with the station and the Mariblanca at the Puerta del Sol.
- L11 T6: light baked anew, `tools/light.mjs check` says it belongs to the city; the game is ready in 8 s instead of 19 s with the old files. 60 pictures a second on a ride across the square in the evening and under the north arcade by day (1280x720), 54 at worst in the last second of the latter. Found while looking: puddles under the arcades (now dry), and "Calle de Toledo" under the map while standing in the square (now "Plaza Mayor").
- L12 Checks at the end: the whole test suite, types, build, the production build opened with its title page and a ride in the square without an error. Not built: the painters' stands before the Carnicería, not asked for.
