# The Mercado de San Miguel and the Congreso de los Diputados
Objective: build both in code, as the other great places, the market with its inside behind clear glass. Branch `feat/san-miguel-congreso` from `main` `6728881`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 2400 authored lines.

## Specs
- S1 "**At the market:** clear glass, the fine ironwork, and lit stalls with counters and people inside. On your evening ride it would glow like a lantern."
- S2 "**At the Congreso:** the carved pediment, the bronze doors, proper lions, the real wings, and the square with its trees and Cervantes."
- S3 "As before, I'd work from photographs and keep it light enough for your iPhone." Nothing is copied from the photographs; reliefs and statues are shaped by formulas. 60 pictures a second at 1920x1080 on this computer; the page on phones about 723 MB on the card, 965 MB at its peak.
- S4 "The inside of the market is the tricky part, because glass with a crowd behind it costs speed, so I'd build that first and measure it."
- S5 Named as wrong at the market: "it's an iron frame around blank cream panes, with nothing inside."
- S6 Named as wrong at the Congreso: "the portico is plain, the wings look like ordinary houses, and the famous bronze lions are hard to make out. The square in front is bare, without its statue of Cervantes."
- Assumptions: wheels keep out of the market, one looks in from the street; names over the stalls say what they sell and are no real firms; the portico moves to its real place, 20 m further west than the old model.

## Tasks
- [x] T1 Ground: the hollow mass of the market with its level floor, the masses of the Congreso at their real place, the Plaza de las Cortes with its beds, hedge and trees (S1, S2, S6) · inline · RED 4 failed on the old city, GREEN after the build
- [x] T2 Market: iron frame, clear glass, roof inside and out, stalls with counters and lamps; measured before anything else is built (S1, S4, S5) · inline
- [x] T3 People at the counters of the market, on stools and standing (S1, S4) · inline · RED 3 failed without places and gestures, then GREEN
- [ ] T4 Congreso: portico, bronze doors, wings, sides, roofs (S2, S6) · inline
- [ ] T5 Relief in the pediment, the two lions, Cervantes on his pedestal (S2, S6) · inline
- [ ] T6 The Plaza de las Cortes: railing, lamps, flag, benches, trees, visitors (S2, S6) · inline
- [ ] T7 Light, pace, memory, README, checks (S3) · inline

## Log
- L1 2026-12-28, the user's "yes" to: "I looked around for the places that lag behind now, and two stand out: [...] - **Mercado de San Miguel:** it's an iron frame around blank cream panes, with nothing inside. The real one is a glass hall full of food stalls, lit up in the evening, and it stands right beside your finished Plaza Mayor. - **The Congreso:** the portico is plain, the wings look like ordinary houses, and the famous bronze lions are hard to make out. The square in front is bare, without its statue of Cervantes. I'd do both as the next round: - **At the market:** clear glass, the fine ironwork, and lit stalls with counters and people inside. On your evening ride it would glow like a lantern. - **At the Congreso:** the carved pediment, the bronze doors, proper lions, the real wings, and the square with its trees and Cervantes. As before, I'd work from photographs and keep it light enough for your iPhone. The inside of the market is the tricky part, because glass with a crowd behind it costs speed, so I'd build that first and measure it. Shall I start on the Mercado de San Miguel and the Congreso?"
- L2 2026-12-28, places from the street map and the land register. Market: corners (-536.3,280.6) (-525.2,301.3) (-526.3,304.2) (-575.5,316.4) (-580.1,293.5), 1202 m2, about 48 x 23 m; the streets round it lie between 8.7 and 9.9 m, falling to the south-west. Congreso: axis through the middle of the portico (491.6,221.3) turned by 0.338; front from (466.3,209.8) to (518.6,228.6), 55.6 m, 60 m deep; six columns 3.3 m apart; lions 8.2 m to both sides; Cervantes at (510.2,264.7).
- L3 2026-12-28, T1: the ground tests failed first (4 of them) and pass on the rebuilt city. A covered footbridge really joins the Congreso with the house across its western street, so walls over 12 m may end there. The masses of the market stand just under its tiles (7.1 and 7.8 m), so that they hide of the city what the roof hides.
- L4 2026-12-28, T2: made by eye from photographs, its tests written after it (no RED claimed). The parts of the market cost 0.3 to 0.5 ms on the card from the square before it. Measured beside the glass a new build seemed 4 to 7 ms slower than the live one: most of that was the game working out its own light in the first half minute, for the light had not been baked for the new city. Half a minute later 17 ms against 14.3 ms before the blank wall of the live version, the time of the processor alike. To be measured again with the light baked (T7). Panes of a closed hall are no longer drawn from within.
- L5 2026-12-28, T3: places at a counter are a new kind of seat; those on their feet stand and talk as in the street, one at a time. Who is inside gets the light of the hall in the material of the people.
