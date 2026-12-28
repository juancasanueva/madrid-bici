# The ordinary houses

Objective: make the ordinary old houses, which line most of the ride, look like those of Madrid: ironwork, shutters, blinds, awnings, ground floors, doors, eaves and roofs, after photographs. Branch `feat/ordinary-houses` from `main` (`615abd6`). Delivery: single-pr, one pull request for the round.
Tests: `npx vitest run`, `npm run check`, `npm run build`; pictures with `tools/shot.mjs` against the dev server on port 5217; pace at 1920x1080 against a build of `main` served beside it; memory with `tools/weigh.mjs`.
Photographs are only looked at, nothing is copied into the game. How a house is built comes out of its number and its year, as before.

## Specs

- S1 "deeper balconies with real ironwork": thin moulded slabs instead of blocks, on scrolls only where the main floor has them; close, slim bars with knots, a band of cast lace at their foot, the sides as closely barred as the front; more than one pattern.
- S2 "shutters and awnings": shutters with a frame round their slats, some of them closed; the green blinds of slats that hang over the rail of the balcony; awnings of cloth with arms and a cut hem.
- S3 "more varied ground floors": granite in grooved courses, plaster scored with fine lines, plain plaster over a granite foot; doors of panelled wood and of iron with bars and a fan over them; frames of windows that differ from house to house; bricks as small as real ones.
- S4 "better roofs and cornices": deep eaves on carved blocks of wood under the edge of the tiles, white cornices on brackets, plain ones; round tiles; dormers.
- S5 "I'd build one street first, measure it at full size, and only then spread it across the city": every task is looked at and timed in the Calle de la Cava Baja at 1920x1080 against `main` before it is committed.
- S6 Assumptions, from standing rules: 60 pictures a second on the PC where it is so today; phones stay within the memory they have (about 960 MB at the peak); the Plaza Mayor, the Puerta del Sol and the great houses keep their look; nothing new hangs before the name of a shop or a window; the light belongs to the city or is baked anew; pictures and README.

## Tasks

- [x] T1 (S3, S5) Walls: bricks, scored plaster, granite ground floors, strips at the corners. Inline. `tests/habits.test.ts` RED (no module), then GREEN. `c4c554b`.
- [x] T2 (S1, S5) Balconies and their ironwork. Inline. `tests/ironwork.test.ts` RED, then GREEN. `66a28eb`.
- [x] T3 (S2, S5) Shutters, blinds over the rail, awnings. Inline. `tests/shades.test.ts` RED, then GREEN. `e56cef9`.
- [x] T4 (S3, S5) Doors and window frames. Inline. `tests/doors.test.ts` RED, then GREEN.
- [ ] T5 (S4, S5) Eaves, cornices, tiles, dormers. Inline.
- [ ] T6 (S5, S6) Pace, memory, light, comparison with photographs, README. Inline.

## Log

- L1 2026-12-28, the user: "yes". It accepted this proposal: "For the next one, I'd stop adding landmarks for a moment and work on **the ordinary houses**. [...] I'd give them deeper balconies with real ironwork, shutters and awnings, more varied ground floors, and better roofs and cornices. The catch is that houses are everywhere, so every detail counts against the frame rate and the phone's memory. I'd build one street first, measure it at full size, and only then spread it across the city."
- L2 2026-12-28, before: a french window with its balcony costs 590 triangles near the rider (204 of them rings in the railing, 32 blocky brackets), 90 from 38 m, 2 from 125 m. In the Calle de la Cava Baja all passes take 11.1 ms at 1920x1080, the colour pass 5.9.
- L3 2026-12-28, against photographs of the Cava Baja, the Calle de Embajadores, the Calle de Jesús y María and the Calle de la Libertad: rows of bricks are 9 cm high instead of 6 and too red; the lines in the plaster look drawn; balcony slabs are 13 to 20 cm thick; the sides of balconies have three bars; every house has the same eaves; no roof has a dormer; no blind hangs over a rail; no ground floor is of granite.
- L4 2026-12-28, T1: what a house does is worked out of its number in the layout and in the shaders alike (`src/city/habits.ts`), so nothing more is sent to the graphics card. Colour pass in the Cava Baja 5.96 ms, `main` 6.00; all passes 11.13 and 11.32.
- L5 2026-12-28, T2: `tests/ironwork.test.ts` seen RED (5 of 6: slab 0.19 m, no lace, 590 triangles, open ends, scrolls everywhere), then GREEN. New `src/city/ironwork.ts`: slab with a 7.5 cm edge over a hollow, bars 12 cm apart with a knot each, a painted band of cast lace (four patterns), rails that shut both ends of a long balcony, scrolls only under the main floor of about half the houses. Triangles near by: french 590 to under 480, coarse under 120. Looked at in the Cava Baja, Lavapiés, Plaza Mayor, Sol and Gran Vía. Time at 1920x1080, three rounds in turns: colour pass `main` 5.92/6.19/5.92 ms, new 5.91/5.93/5.89; all passes 11.12-11.33 against 11.08-11.15.
- L6 2026-12-28, T3: `tests/shades.test.ts` seen RED (8 of 8), then GREEN; a ninth, that no blind goes through flowers, RED and GREEN after it. New `src/city/shades.ts` and the kinds `shut` and `drape`: in houses with shutters 18 to 34 of a hundred are closed, some with a leaf ajar; in about a third of the houses blinds of slats hang over the rails or before the doors (9280 in the city); awnings have arms, and in half the houses a hem cut into waves. Cava Baja, three rounds in turns: colour pass `main` 5.99/5.96/5.84 ms, new 5.87/5.89/5.60; all passes 11.02-11.27 against 10.79-11.01.
- L7 2026-12-28, T4: `tests/doors.test.ts` seen RED (the kinds did not exist), then GREEN. New `src/city/doors.ts`: two leaves of wood with raised panels under a fan of iron, the same with glass behind iron, and a door of iron and glass through which one sees the hall; brown, black, green or red, with knobs of brass, in granite or under a cornice. Windows over the main floor have a frame with ears in about half the houses. One door a house, up to 760 triangles within 38 m, under 100 beyond. Cava Baja, three rounds in turns: colour pass `main` 5.95/5.90/5.93 ms, new 5.92/5.97/5.76; all passes 11.01-11.13 against 10.92-11.13.
