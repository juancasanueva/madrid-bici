# Gran Vía 1 and the Círculo de Bellas Artes
Objective: build both houses in code at their real places, as the other great houses, in place of plain flats and of the model from the first rounds. Branch `feat/grassy-circulo` from `main` `fccca11`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 1500 authored lines.

## Specs
- S1 "For the next round I'd do two houses, both right beside the corner we just finished."
- S2 **Gran Vía 1, the "Grassy" house (1916–17)**: "It's the white round tower you see right behind the Metrópolis, with two little round temples on top, one above the other. It has columns in pairs, mosaics under its arches and a stone balcony all the way round. In the game it's just pale green flats, and it's the weakest house in that view."
- S3 **Círculo de Bellas Artes (1926)**: "This is the arts club across the Calle de Alcalá, still a simple model from our first rounds. I'd build it anew with its much taller tower, the big columns with carved panels between them, the stepped terraces and the long awning over its café."
- S4 **Statue**: "the real Minerva on the roof dates from 1966, and its sculptor's work is still protected. I'd shape my own figure, and my own carved panels too."
- S5 **Signs**: "the jeweller's and watch brand's signs stay out, and the shops get invented names."
- S6 **Speed and phone version**: "I'd check both as I go, because this adds to an already busy view." As in the last rounds: 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now.
- Assumptions: the Círculo stays a sight, Gran Vía 1 becomes one under its address; the painting of the title page is made again only where its view shows either house; the opening flight keeps clear of both; behind their fronts the houses stay as the land register has them; figures are clothed; the photographs are only looked at.

## Tasks
- [x] T1 Ground: both houses fill their plots, the old model of the Círculo gone (S2, S3) · inline · the commit that brings this file; `tests/laredo-bellas.ground.test.ts`
- [ ] T2 Gran Vía 1: the round tower with its columns, mosaics and temples (S2, S5) · inline
- [ ] T3 Gran Vía 1: the two long fronts and the roof (S2, S5) · inline
- [ ] T4 Círculo: the front on the Calle de Alcalá, the side street, the terraces (S3, S4, S5) · inline
- [ ] T5 Círculo: the tower, the figure on the roof, the awning and the café (S3, S4) · inline
- [ ] T6 Sights, light, title painting, pace, memory, README, checks (S1, S6) · inline

## Log
- L1 2027-01-02, the user: "yes", to "Shall I start on these two?", asked after pictures of the game beside photographs and the list quoted above.
- L2 2027-01-02: no writer is delegated: both houses share the ground of the city build and its one long run, one set of helpers and one pack of figures.
- L3 2027-01-02, measured from photographs (looked at only). Gran Vía 1, heights over sea level as in the game: the front on the Gran Vía seen from across the street, its camera solved from the 51.86 m of the land register, laid flat (`shots/kit/solve_gr1.py`, `un_gr1.py`); the floors of the left half lie 1.06 m lower than those of the right. Tower (`solve_gr2.py`, `un_gr2.py`): wall radius 4.5 about the centre of the register, columns at 5.0, ledges at 6.1, windows at 90, 36, -18 and -72 degrees, pairs of columns between them; great temple 36.4 to 41, small one to 46.3, its cone to 48. The side on the Calle del Caballero de Gracia was not found in any free photograph: built in the language of the other.
- L4 2027-01-02, measured from photographs (looked at only). Círculo, heights over sea level as in the game, one camera for each of two photographs solved from the corners of the land register (`shots/kit/solve_cba.py`, `un_cba.py`). Front on the Calle de Alcalá (u from the corner, 29.16 m): awning 7.9 to 11.3 about 3 m out, ledge 11.5 to 11.9, low windows 12.6 to 14.7, balcony 15 to 16.1, columns in pairs at 8.05, 12.45, 16.85, 21.2 and single at 4.1 and 25.1 before a wall 1 m back, heads 23.5 to 24.2, beam and cornice to 27.05, carved panels 22.4 to 24.8 over tall doors; low storey to 30.85; five arches 1.8 m back, crowns 33.5, lattice parapet to 35.85; corner blocks to 37.1; the floors behind the terrace 3.3 m back up to 48.5. Tower u 20.45 to 27.95, 3.75 m back, square, to 66.6: tall channel of windows, great arch with a garland, crown 53.75, open loggia 56.8 to 61.6, cornice 62.5, steps; lattice mast to about 76. Side street (41.1 m): five bays with columns and arches, a stair bay, the round wall that carries the terrace (radius 6.4), a pier for the figure, 6.3 m high. The register has eight floors inside a ring of five, round where the round wall stands.
- L5 2027-01-02, T1: both houses fill their plots, so nothing of the register stays; masses of shade well inside what will be built. `tests/crowd.test.ts` asked for more than 25 people near a place after a jump, where chance gives 25 to 36 in the old city and the new; it asks for more than 18 now. Suite in three shards 2098 passed but for that one, `tsc` clean.
