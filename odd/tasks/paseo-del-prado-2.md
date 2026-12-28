# The hotels, the memorial and the church of the Paseo del Prado

Objective: finish the Paseo del Prado with the two grand old hotels, the war memorial in its garden and the church behind the museum, after photographs, and close the opening in the side wall of the opera house. Branch `feat/paseo-del-prado-2` from `main` (`fec3e20`). Delivery: single-pr, one pull request for the round.
Tests: `npx vitest run`, `npm run check`, `npm run build`; pictures with `tools/shot.mjs` against the dev server on port 5217; memory with `tools/weigh.mjs`.
Places come from `data/raw/osm.json`, the land register and the picture from the air (PNOA), shapes from photographs (only looked at, nothing copied into the game).

## Specs

- S1 "the two grand old hotels": the great hotel on the Plaza de Cánovas del Castillo (1912), white, with its three round corners under small domes, and the smaller one on the Plaza de la Lealtad (1910), with its two round towers under slate, its slate roof and its garden terrace.
- S2 "the war memorial with its obelisk": the monument in the Plaza de la Lealtad (1840): steps, the sarcophagus, the pedestal with its four statues, the obelisk, the flame; its round garden with railings, lawns, cypresses and paths.
- S3 "the church of San Jerónimo behind the museum": the front with its portal and two towers, the nave with its buttresses, the choir, the great stairs down to the street; the brick cube over the old cloister that stands beside it.
- S4 "close that opening in the opera house wall": no opening in the side wall of the opera house through which one looks into the empty building from the Plaza de Oriente.
- S5 Assumptions, from standing rules: no real trademarks (the hotels carry no names); openly licensed sources only, credited; nobody rides or walks through walls, railings or beds; 60 pictures a second on the PC where it is so today; phones stay within the memory they have (about 920 MB at the peak) and get a lighter version where needed; houses hide only what cannot be seen; the light is baked anew; pictures and README.

## Tasks

- [x] T1 (S4) The opening in the opera house. Inline. `9ca9286`; `tests/opera.test.ts` RED, then GREEN.
- [x] T2 (S1, S2, S3, S5) The floor and the masses in the city data: hotels, terrace, garden of the memorial, church, stairs, cloister. Inline. `466c235`; `tests/lealtad.test.ts` 4 RED, then GREEN; 997 tests pass.
- [x] T3 (S2, S5) The memorial and its garden. Inline. `ea69248`; `tests/memorial.test.ts` RED (no module), then GREEN.
- [x] T4 (S1, S5) The smaller hotel with its terrace. Inline. `a699cc6`; `tests/hotels.test.ts` written before the module, first run after it: 13 of 14 pass, the last one measured wrongly and was put right.
- [x] T5 (S1, S5) The great hotel. Inline. `3a5ee5a`; `tests/hotels.test.ts` written before the module, first run after it: GREEN; 1,027 tests pass.
- [x] T6 (S3, S5) The church, its stairs and the cloister. Inline. `tests/jeronimo.test.ts` RED (no module), first run after it: 14 of 17 pass; the first step was too high and put right, two checks measured at the wrong spot; 1,045 tests pass.
- [ ] T7 (S5) Light, people, pace, memory, comparison with photographs, README. Inline.

## Log

- L1 2026-12-28, the user: "yes". It accepted this proposal: "Next I'd finish the Paseo del Prado: the two grand old hotels, the war memorial with its obelisk, and the church of San Jerónimo behind the museum. They stand right around what we just built, so the whole stretch would feel complete. I'd close that opening in the opera house wall in the same round."
- L2 2026-12-28, T1: the opera house had no ground storey behind its side arcades, so one looked under the walls into the empty shell. Both flanks have a banded ground floor with doors now.
- L3 2026-12-28, T2: heights of the hotels, the memorial and the church were measured from photographs with cameras solved from known corners (errors about 0.15 to 0.3 m). The test found an older slip in `tools/city/build.py`: the raster of the walls erased every building that stands in the yard of another one, so one could have ridden through it; polygons are now drawn from the largest to the smallest, each with its holes.
- L4 2026-12-28, T3: four statues, the medal and the wreaths are new figures (`tools/figures/lealtad.py`); Patriotism wears a tunic. The lion of the back is one of the lions of Cibeles, half sunk in the wall. On the northern side stands the other inscription as far as it is known, no photograph shows it closely. Side effects: `hedge` can follow the ground, `strokes` draws dots narrower than their line, `row` takes other axes than those of the Plaza de Oriente.
- L5 2026-12-28, T4: new helper `src/city/wound.ts` lays a wall that was built straight about a tower or along a front that swings in; the great hotel will use it, too. The bays of the southern front are drawn 4.44 m wide so that they fill the plot of the street map. The level of the terrace and its stairs are an assumption: photographs show turned posts and stairs, but not how high they lie. A kiosk of the street map no longer stands before the northern doors.
- L6 2026-12-28, T5: the great hotel with its four fronts, the short end where two streets meet, three round corners, the door under its black roof, letters that say only HOTEL, flags, palms and a café. Heights of the letters and the flagpoles were read from one photograph (about 1 m of doubt). The two seated women over the north-western corner are the seated figure from the monument to Cervantes, clothed; the originals are not. Shared code gained options with their old behaviour as default: `rounded` (flat arches), `rail` (colours), `parasol` (cloth); `raised` moved from the smaller hotel into `wound.ts`; new stone `ochre`.
- L7 2026-12-28, T6: the church with its front, porch, carved door, aisles, nave, transept, choir and two towers (87,000 triangles), the churchyard with stairs, balustrades and railings (17,000), the cube with the low house before it (5,000). The shader of the stone knows a new kind of wall, `flint`: narrow bricks with boxes of rubble between them; the old wall of the churchyard is of it, too. Assumptions: the southern arm of the transept, the south side of the cube and the way between church and cube are seen in no photograph and were built after the parts that are; the relief over the door and the coats of arms are pieces the game already had. The churchyard and the stairs are shut to wheels and walkers, a few people sit on the steps.
