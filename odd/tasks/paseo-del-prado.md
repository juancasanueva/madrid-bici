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
- [ ] T4 (S3, S7) The museum in stone and brick: all fronts and roofs; the old bays leave the pack. Inline.
- [ ] T5 (S4, S5, S6, S7) Frieze, statues, medallions, the three monuments and the garden's furniture. Inline.
- [ ] T6 (S7) Light, people, pace, memory, comparison with photographs, README. Inline.

## Log

- L1 2026-12-27, the user: "yes, start with Neptuno and the Prado Museum". It accepted this proposal: "**Neptuno:** a proper statue with his sea horses and jets, flower beds, and the paving and trees of the square." and "**The Prado Museum:** its real fronts, with the carved frieze, the statues along the wall, the steps, and the Velázquez and Goya monuments." and, for later, "**What surrounds them:** the two grand old hotels (one is a plain brick block today), the war memorial with its obelisk, and the church of San Jerónimo behind the museum." with "It's more than one square, so I'd do Neptuno and the museum first, then the hotels, memorial and church."
- L2 2026-12-27, the places: the pool's rim has a radius of 17.5 m round (707.6, 319.6), the bed of flowers ends at 19.5 m, the upper drum at 11.7 m. The street map has every part of the museum; against the picture from the air they fit within a metre. In the museum's own axes (measured again later: origin (844.2, 489), 0.1575 rad) the portico and the southern block stand on one line, the long gallery 9.7 m behind it.
- L3 2026-12-27, T1: RED first (a mast stood on the asphalt, three roads ran over the new kerbs), then GREEN: three roads got the lanes that fit between the kerbs, four of their points moved less than a metre. The whole suite then showed crumbs of kerb round the pool again: outlines that come out of a round buffer are now simplified by 6 mm. Rebuilt city, 389,000 triangles of ground.
- L4 2026-12-27, T2: figures in clay (`tools/figures/neptuno.py`, 1.51 MB), the old model left the pack (1.35 to 1.02 MB). Falling water made of single drops disappeared in the smoothing of the picture; both falls are now thin transparent sheets with running threads (`src/city/jets.ts`), blue-white in the evening.
- L5 2026-12-27, T1 to T3 checked: 948 tests, type check, light baked anew; pictures from the air, by day and in the evening beside photographs.
