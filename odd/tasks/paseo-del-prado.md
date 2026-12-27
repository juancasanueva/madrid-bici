# Neptuno and the Prado Museum

Objective: build the fountain of Neptuno with its square and the Prado Museum with its garden and monuments after photographs, as was done with the earlier squares. Branch `feat/paseo-del-prado` from `main` (`790d79a`). Delivery: single-pr, one pull request for the round.
Tests: `npx vitest run`, `npm run check`, `npm run build`; pictures with `tools/shot.mjs` against the dev server on port 5217; memory with `tools/weigh.mjs`.
Places come from `data/raw/osm.json` and the picture from the air (PNOA), shapes from photographs (only looked at, nothing copied into the game).

## Specs

- S1 "a proper statue with his sea horses and jets": Neptune crowned, with his drape, trident in the left hand and a serpent round the right arm, a dolphin behind him, on a shell drawn on two paddle wheels; two sea horses with fish tails that blow water, dolphins before them, the rock under all; the small shell at the back from which water falls. The two drums with their falls (the lower one with ribs under its lip), the pool, the two tall jets. Lit at night.
- S2 "flower beds, and the paving and trees of the square": the ring of flowers round the pool with the clipped balls in it, the islands with roses, grass and clipped columns, the white flagpoles, the tall lamp masts with six arms, the kerbs and crossings as in the picture from the air.
- S3 "its real fronts": the Velázquez portico with six columns, the two long galleries (arches with iron gates, statues and urns in niches, medallions, the colonnade above, the brick and granite top), the Goya block in the north with its round hall, its stairs and its northern porch, the southern block with Murillo's front, the roofs, the round back.
- S4 "with the carved frieze, the statues along the wall, the steps": the relief over the portico, the statues and urns in the niches, the medallions, the steps in the north.
- S5 "and the Velázquez and Goya monuments": both bronzes on their pedestals; Murillo's monument in its round garden to the south belongs to the same garden.
- S6 The garden before the fronts: lawns, paths, the clipped yews along the wall, benches, lamps, trees, the forecourt round Velázquez; the box garden behind the museum.
- S7 Assumptions, from standing rules: no real trademarks, banners or event decorations; openly licensed sources only, credited; nobody rides or walks through walls, beds, hedges or pools, and the traffic keeps going round the fountain; 60 pictures a second on the PC; phones stay within the memory they have (about 920 MB at the peak before this work) and get a lighter version where needed; the light is baked anew; pictures and README. The two hotels, the war memorial and San Jerónimo are a later round.

## Tasks

- [x] T1 (S2, S6, S7) The floor: pool, islands, beds, lawns, paths, hedges, trees and masses in the city data. Inline.
- [x] T2 (S1, S7) Neptuno's fountain: drums, water, jets and the figures; the old model leaves the pack. Inline.
- [x] T3 (S2, S7) What stands round the fountain: flowers, clipped balls and columns, flagpoles, masts. Inline.
- [x] T4 (S3, S7) The museum in stone and brick: all fronts and roofs; the old bays leave the pack. Inline.
- [x] T5 (S4, S5, S6, S7) Frieze, statues, medallions, the three monuments and the garden's furniture. Inline.
- [ ] T6 (S7) Light, people, pace, memory, comparison with photographs, README. Inline.

## Log

- L1 2026-12-27, the user: "yes, start with Neptuno and the Prado Museum". It accepted this proposal: "**Neptuno:** a proper statue with his sea horses and jets, flower beds, and the paving and trees of the square." and "**The Prado Museum:** its real fronts, with the carved frieze, the statues along the wall, the steps, and the Velázquez and Goya monuments." and, for later, "**What surrounds them:** the two grand old hotels (one is a plain brick block today), the war memorial with its obelisk, and the church of San Jerónimo behind the museum." with "It's more than one square, so I'd do Neptuno and the museum first, then the hotels, memorial and church."
- L2 2026-12-27, the places: the pool's rim has a radius of 17.5 m round (707.6, 319.6), the bed of flowers ends at 19.5 m, the upper drum at 11.7 m. The street map has every part of the museum; against the picture from the air they fit within a metre. In the museum's own axes (measured again later: origin (844.2, 489), 0.1575 rad) the portico and the southern block stand on one line, the long gallery 9.7 m behind it.
- L3 2026-12-27, T1: RED first (a mast stood on the asphalt, three roads ran over the new kerbs), then GREEN: three roads got the lanes that fit between the kerbs, four of their points moved less than a metre. The whole suite then showed crumbs of kerb round the pool again: outlines that come out of a round buffer are now simplified by 6 mm. Rebuilt city, 389,000 triangles of ground.
- L4 2026-12-27, T2: figures in clay (`tools/figures/neptuno.py`, 1.51 MB), the old model left the pack (1.35 to 1.02 MB). Falling water made of single drops disappeared in the smoothing of the picture; both falls are now thin transparent sheets with running threads (`src/city/jets.ts`), blue-white in the evening.
- L5 2026-12-27, T1 to T3 checked: 948 tests, type check, light baked anew; pictures from the air, by day and in the evening beside photographs.
- L6 2026-12-28, T4: the museum after photographs (`src/city/prado/museum`): portico, both galleries with arches, niches and colonnade, Goya's and Murillo's blocks, the round back and all roofs; the plain masses under its stairs and porch were trimmed in `tools/city/marks.py`. Commits `b155a23`, `5dfb8d1`; tests in `tests/museum.test.ts`.
- L7 2026-12-28, T5: the relief, sixteen statues, urns, medallions and capitals in `tools/figures/museo.py` (3.77 MB); Velázquez, Goya and Murillo with their pedestals, lawns, yews, red hedges and lanterns. The figure on Goya's pedestal is the dressed one. Commits `5dfb8d1`, `47f47c5`; tests in `tests/painters.test.ts`.
- L8 2026-12-28, T6, pace: on the road beside the museum a picture took 16.5 ms at 1280x720 against 12.7 on `main`. Most of it was triangles, not points of the picture. Planes stand 9.9 m apart now (8.4 before); near trees are drawn first; great shapes are cut into squares, hidden by houses one by one, and drawn without what is thinner than half a point from afar; ground, roofs, walls, paint and wear are hidden behind houses, too. After it: 13.5 ms there, and 6.3 on the Gran Vía against 8.2 on `main`. At 1920x1080: 49 to 52 pictures a second on that road (`main` 51 to 56), 60 before the museum and at Neptuno. Tried and left out: simpler trees in the middle of a wood (0.3 ms), a cheaper light on leaves (they turned foggy). Commit `0cbf10f`.
- L9 2026-12-28, nothing went missing by it: pictures from 36 places with and without what is left out differ only in leaves, water and signs that blink. One gap showed up on the way: an eye under an archway past its middle; fixed, with a test.
- L10 2026-12-28, people wait before the museum, on its northern stairs and at the fountain; the relief is lit. Phones: 918 MB at the peak, as before the round (920). Loading takes 0.7 s longer on the PC, 0.2 of it for the cutting. 978 tests, type check, build and light pass. Commits `c3bbced` and the README.
