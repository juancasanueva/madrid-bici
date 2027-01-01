# The north side of the Calle de Alcalá between Sol and Sevilla
Objective: build the old customs house, the Real Academia de Bellas Artes de San Fernando and the Casino de Madrid in code at their real places, one continuous row, as the other great houses. Branch `feat/alcala-row` from `main` `7ade176`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 1400 authored lines.

## Specs
- S1 "I'd build all three as one continuous row".
- S2 **Real Casa de la Aduana**: "Sabatini's old customs house, now the Ministry of Finance. It gets a long front of brick over grey stone, a heavy cornice, a big balcony over the door, and carved heads holding it up."
- S3 **Real Academia de Bellas Artes de San Fernando**: "the sober stone palace next door. I don't have a good photograph of it yet, so I'd find those first."
- S4 **Casino de Madrid**: "the showpiece. It gets a tower over a great iron gate, a row of tall arches with carved figures, balconies, and red awnings at street level."
- S5 Named as wrong: "the game shows ordinary flats with a cutlery shop and a hairdresser".
- S6 The Banco de Bilbao on the corner opposite: "I'd give it a round of its own" (not in this one).
- S7 As in the last rounds: nothing is copied from photographs or works of art, reliefs are shaped by formulas; 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now.
- Assumptions: all three become sights; no shops in them; behind their fronts, about their courts and on the Calle de la Aduana the houses stay as the land register has them, in the colours of the three; the house to the west (Alcalá 5-7, with the doorway of Ribera), which belongs to the ministry too, was not named and stays as it is.

## Tasks
- [x] T1 Ground: room for more house numbers, the three fronts cut out of their plots, no flats and no shops (S1, S5) · inline · d6b1c46
- [x] T2 The customs house (S2) · inline · 22e7732
- [x] T3 The academy (S3) · inline · 461b41f
- [x] T4 The Casino: front, loggia, awnings, lamps (S4) · inline · a4123ba
- [x] T5 The Casino: the gate and the tower (S4) · inline · a4123ba
- [x] T6 Sights, light, pace, memory, README, checks (S1, S7) · inline

## Log
- L1 2027-01-01, the user: "yes, start on these three", to "Shall I start on these three?", asked after a picture of how the street looks now and the lists quoted above.
- L2 2027-01-01: no writer is delegated: the three share the ground of the city build and its one long run, and one set of helpers.
- L3 2027-01-01: the land register has the three side by side without a gap: front of the customs house 75.4 m from (74.5, 84.2) to (144.8, 57.0), of the academy 35.2 m to (177.3, 43.6), of the Casino 30 m to (205.0, 32.1). The stone house to the right of the brick one on the photographs is the academy itself. The pavement climbs 2.1 m along the customs house from west to east and is level before the other two.
- L4 2027-01-01, T1-T5: first pictures against the photographs. Mended by them: brick and doors darker, stone of the academy and the Casino less yellow, a plate across the arches of the gallery taken away (an opening may now be open below), vines with flowers round the arches, curtains in the Casino (numbers of their own for the shader of stone), courses that run on behind the ring of an arch, flags: that of the country on the academy and the Casino, that of the region on the academy, as in the photographs. A small booth of the street map stands 3 m before the eastern end of the Casino; one walks past behind it, so the test asks for a free strip along the wall.
- L5 2027-01-01, beside the plan: the narrow sides of the Equitativa opposite were bare plaster where it steps out before its neighbours; they have courses of stone now (one commit of its own, test first).
- L6 2027-01-01, T6: three sights (66 in all), texts out of what several sources agree on: customs house 1769, ministry since 1845; academy 1774; Casino 1910, a contest without a winner, six plans bought and made into one.
- L7 2027-01-01, T6: light worked out anew and checked ("The light belongs to this city"). Full suite: 1,973 passed (a run before it, while two renders of another project had the processor four times overbooked, ended 20 tests at the limit of 20 s, none with a wrong result); `tsc` clean. Pace on the Calle de Alcalá at 1920x1080 once the computer was quiet: 60 pictures a second both ways at the same resolution as the published game, one second of 43 on the ride east. What the card needs for a picture at full resolution, in turns with the published game: 15.7 ms against 14.9 heading east, 13.2 against 13.4 heading west. Phone version: 860 MB on the card against 857, 227 MB for the page as before. Review assessment: medium, `review_due` false (`under_budget`).
