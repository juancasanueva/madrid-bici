# The Plaza de Canalejas: Casa de Allende, Edificio Meneses, Banco Hispano Americano
Objective: build these three houses about the square in code at their real places, as the other great houses. Branch `feat/canalejas` from `main` `9da202d`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 1500 authored lines.

## Specs
- S1 "I'd build them together in one round".
- S2 **Casa de Allende**: "the round corner tower of brick and coloured tiles, its pointed slate spire, the carved stone balconies and the wooden gallery down its side."
- S3 **Edificio Meneses**: "the curved white front with its tall columns, the big arched window on the corner, and the little round temple on top."
- S4 **Banco Hispano Americano**: "the long front that curves inwards, with carved stone, rows of balconies, iron lanterns by the door and the crest on the roof. The photo is an older one. The game's map data has newer floors set back on the roof, and I'd keep those plain."
- S5 "The shops at street level would stay, with invented names as everywhere else."
- S6 "The two towers should be the best part, because you'd see them against the sky as you come down the Calle de Sevilla."
- S7 Named as wrong: "In the game all three are plain flats with invented shops, right next to the detailed Equitativa."
- S8 "I'd check the speed and the phone version as I go." As in the last rounds: nothing is copied from photographs or works of art, reliefs are shaped by formulas; 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now.
- Assumptions: all three become sights; the shops are in the Casa de Allende and the Edificio Meneses, the bank has none; behind their fronts and about their yards the houses stay as the land register has them, in the colours of the three; figures are clothed; no names of banks or real shops on boards.

## Tasks
- [x] T1 Ground: three house numbers, the fronts cut out of their plots, no flats before them (S1, S7) · inline
- [x] T2 Casa de Allende: storeys, balconies, gallery, shops (S2, S5) · inline
- [x] T3 Casa de Allende: the round tower and its spire (S2, S6) · inline
- [x] T4 Edificio Meneses: columns, corner window, shops, the round temple (S3, S5, S6) · inline
- [x] T5 Banco Hispano Americano: the hollow front, balconies, door, lanterns, crest (S4) · inline
- [x] T6 Sights, light, pace, memory, README, checks (S1, S8) · inline · a0ee8cd, cd1ddf2, 2f59e0c and the commit of this line

## Log
- L1 2027-01-01, the user: "yes, start on these three", to "Shall I start on these three?", asked after pictures of the game beside photographs and the list quoted above.
- L2 2027-01-01: no writer is delegated: the three share the ground of the city build and its one long run, one set of helpers and one look at the square.
- L3 2027-01-01: the land register has all three fronts: the Casa de Allende 17.1 m along the Carrera de San Jerónimo, a round tower 3.8 m wide from its middle (199.7, 177.0), one bay of 4.4 m to the square; the Edificio Meneses a hollow front of 9.2 m, a round corner 2.6 m wide from its middle (185.9, 189.9), 6.5 m on the Calle del Príncipe; the bank 26.7 m on the Carrera de San Jerónimo, a hollow front of about 27 m, 17.2 m on the Calle de Sevilla as far as the Equitativa.
- L4 2027-01-01: all 27 photographs measured. The bank's front on the Carrera de San Jerónimo is 30.8 m long (eight axes, two pavilions), not 27. House numbers 66 (allende), 67 (meneses), 68 (hispano). Ground tests: 3 red and 5 green before the build of the city, 8 green after it; the whole suite 2,007 green.
- L5 2027-01-01: the Casa de Allende stands (T2, T3): 13 tests, written first, 8 of them red on the first run: two slits beside shop doors were real, the railings of the three shell balconies lay at the beginning of the wall. Pictures from the street rendered with what one sees from behind in red found every open underside (beams, pedestals, half round columns, the roof deck through a low arch). About 118,000 faces.
- L6 2027-01-01: the Edificio Meneses stands (T4): 13 tests, 11 green on the first run; a name that another house had already, and slits under the bowed ledge, beside the panels and where the round corner leaves the fronts were mended. 62,000 faces.
- L7 2027-01-01: the Banco Hispano Americano stands (T5): 15 tests, 13 green on the first run (the other two asked for iron where the side door is, and counted four pillars too few). A crest with an eagle was borrowed first and looked wrong beside the photographs: an oval under a lily with garlands and a console with a leaf of acanthus were carved for it. Two lanterns of three lights before the door, from those of the Plaza de Oriente. 134,000 faces over 61 m of front.
- L8 2027-01-01: three sights to find (70 in all), the light worked out anew and checked, pictures and rows in the README. Pace: a steady 60 pictures a second riding both ways over the square, like the published game; at full resolution with the square in view the card needs 13.1 ms a picture (11.6 before), the Gran Vía 13.65 then and now. Phone version: 875 MB on the card and 226 MB in the page (863 and 228 before). Coming down the Calle de Sevilla the round temple shows first; the tower of the Casa de Allende stays behind the corner house until the square opens. A flat capital and a lighter eagle replaced borrowed ones; the eagle's coarsest form at 360 faces had lost a piece. 2,054 tests and the type check green.
