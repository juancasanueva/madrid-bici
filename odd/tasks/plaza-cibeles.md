# A richer Plaza de Cibeles

Objective: build the Plaza de Cibeles after photographs, as was done with the Puerta del Sol, the Plaza Mayor, the Plaza de Oriente and the Plaza de España. Branch `feat/plaza-cibeles` from `main` (`36cd9cd`). Delivery: single-pr, one pull request for the round.
Tests: `npx vitest run`, `npm run check`, `npm run build`; pictures with `tools/shot.mjs` against the dev server on port 5217; memory with `tools/weigh.mjs`.
Places come from `data/raw/osm.json` and the picture from the air (PNOA), shapes from photographs (only looked at, nothing copied into the game).

## Specs

- S1 "Cibeles next, with full details": the fountain. The wide low pool with its rim, the two drums with water running over both edges and the grooved lip of the lower one, the mound of slabs of rock, the chariot with four wheels of carved spokes, the two lions, Cybele with her crown of towers, her key and her sceptre on the throne, the two children with the jar and the shell; the two tall jets, the arc over the lions, the thread from the jar.
- S2 "with full details": the island about it. The ring of flowers, eight cones of clipped box, ten flagpoles, the bed at its western tip; the floor of the islands and pavements round the square, the beds between the lanes.
- S3 "with full details": the Palacio de Linares, an ordinary block of flats today. Rusticated corners, the round middle with columns, balcony and arched doors, windows under pediments, balustrade with vases, the coat of arms with two winged figures and a crown, the railing with lanterns before it.
- S4 "with full details": the Palacio de Buenavista, a red office block today. Its wall of granite with iron railing, white piers with globes and gates along the square, the dark old garden behind them, the red palace with stone windows and a slate roof over the trees.
- S5 "with full details": the Palacio de Cibeles, whose front is flat close by. The great arch over the door with its ring of shields and the royal arms, the iron canopy, garlands and statues, the deep arcade on the Paseo del Prado, the flag.
- S6 "with full details": the Banco de España. The corner with its tall window, panels of ornament, clock, lions and iron tower with the golden ball; the pavilions beside it; the slate roof with its dormers and iron crest.
- S7 "with full details": what stands on the pavements. The tall lamps with six arms, the way down to the metro, the children with the vase on the Paseo del Prado, the memorial of steel, the great lantern on five arms.
- S8 Assumptions, from standing rules: no real trademarks or shop names; openly licensed sources only, credited; nobody rides or walks through basins, beds, walls or statues, and the traffic keeps going round the fountain; 60 pictures a second on the PC; phones stay within the memory they have (about 860 MB at the peak before this work) and get a lighter version where needed; the light is baked anew; pictures and README.

## Tasks

- [x] T1 (S2, S8) The floor: pool, islands, beds and trees in the city data. Inline. Commit 3fdd518; RED 10 of 11 failing before the rebuild, GREEN 11 of 11.
- [x] T2 (S1, S8) The fountain with its figures and its water. Inline. Commit 6a863a8; `tests/cybele.test.ts` 5 of 5.
- [x] T3 (S2, S7, S8) Flowers, cones, flags, lamps, metro, children with the vase, memorial. Inline. Commit 45a5610; full suite 890 of 890.
- [x] T4 (S3, S8) The Palacio de Linares. Inline. Commit cc203b7; `tests/palaces.test.ts` 10 of 10, full suite 900 of 900.
- [x] T5 (S4, S8) The wall and the garden of Buenavista, and its palace. Inline. Commit 6cfd93a; `tests/palaces.test.ts` 14 of 14, full suite 904 of 904.
- [x] T6 (S5, S8) The front of the Palacio de Cibeles. Inline. Commit 203d362; `tests/palaces.test.ts` 18 of 18, full suite 908 of 908.
- [x] T7 (S6, S8) The Banco de España. Inline. Commit: the one after 203d362; `tests/palaces.test.ts` 25 of 25, full suite 915 of 915.
- [ ] T8 (S8) Light, people, pace, memory, comparison with photographs, README. Inline.

## Log

- L1 (2026-12-27, user, verbatim): "lets do Cibeles next, with full details". It answers the proposal "**Cibeles** next: the fountain with its lions, the palace, and the Banco de España across the street."
- L2 (2026-12-27) What stands there today: the fountain, the front, turrets and corners of the palace, and the two corners of the bank are models from Blender (`cibeles`, `cib_*`, `ban_corner` in `src/city/landmarks.ts`), their walls are kits of bays (`src/city/kits.ts`). The Palacio de Linares and the Palacio de Buenavista have no shape of their own.
- L3 (2026-12-27) Measured in the picture from the air and in a photograph from the tower of the palace, whose camera was fitted to the map (rim of the pool within 0.6 m): middle of the fountain (801.2, -131.6), pool to 14.8 m, lower drum to 11.9 m, upper drum to 10.3 m, bed of flowers to 16.6 m, jets at (799.8, -136.8) and (802.0, -125.6) about 7 m high, flagpoles and cones on a ring of 15.8 m. The street map gives the whole monument 8 m.
- L4 (2026-12-27) Forecast: about 2,500 authored lines, one pull request on the user's word, as in the rounds before.
- 2026-12-27 T1: the street north of the fountain has four lanes, not the five of the street map: with five its inner lane ran over the flowers. Beds of flowers are planted with pansies of their own shape. The plots of the Palacio de Linares and of Buenavista are cut out of the drawn houses and wait as plain masses for T4 and T5.
- 2026-12-27 T3: photographs show the ten poles with the flag of the country, so all ten fly it; all flags of the city are one mesh now. The way down to the metro (Banco de España) stands where the street map has it, as those of the other squares. The flame of the memorial is a plain bowl of black steel, its inscription is not copied.
- 2026-12-27 T4: the house is built in code (`src/city/cibeles/linares.ts`, its kit in `masonry.ts`), what is carved on it are statues of a pack of their own (`tools/figures/palaces.py`): the arms under their mantle, two winged women, urns, brackets with heads, scrolls, shells, shields. They are drawn as instances, so that the palace and the bank can use them again. The banners on the balcony of the photographs are left out.
- 2026-12-27 T5: `garden.ts` holds the wall (granite foot, railing with gilded points, piers with globes, the great gate with its two figures and the shield, three smaller gates, the statue at the end of the walk), `buenavista.ts` the palace on its true plan with both courts. The lettering of the army and its emblem are not copied: the band of the gate carries gilded leaves, the shield the arms of the country. No tree stands on the axis of the great gate any more.
- 2026-12-27 T6: the whole western block is built in code (`src/city/cibeles/palace/`: plan, wings, corners, middle), its models from Blender are no longer used; the second wing across the passage keeps its kit of bays. Four figures were added: the shield in oak leaves, the shield with garlands, the head of the piers, the arms of the realm. A test found a plain block of the records in the first bay of the arcade and another before the doors; both are cut out in `tools/city/marks.py`. The banners and the lettering of the photographs are left out.
- 2026-12-27 T7: the whole block is built in code (`src/city/cibeles/bank/`: plan, fronts, corner, roof), with both long fronts, both cut corners, the side streets, the slate roof and the glass over the old hall; the courts come with the city (`tools/city/marks.py`). Eight figures were added: the crowned heads, two heads in rings, the carved panel, the women between the loggias, the two children by the clock, the arms with their horns of plenty. Packing had silently dropped loose pieces (a shell, a wing): `tools/figures/clay.py` now says so. The band of the tower carries no lettering, the banners are left out.
