# The Bolsa de Madrid and San Francisco el Grande
Objective: build both in code at their real places, as the other great houses. Branch `feat/bolsa-san-francisco` from `main` `ab85b24`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 2400 authored lines.

## Specs
- S1 "**The Bolsa:** its curved front of pale stone, the tall columned portico with carved figures above it, the steps and railings, and evening light on the columns."
- S2 "**San Francisco el Grande:** the church with the huge dome. It still has its early, simple model with blank doors, so it would get carved wooden doors, a better dome and lantern, and a livelier square in front."
- S3 "As always, I'd work from photos of the real places and keep it light enough for your iPhone." Nothing is copied from the photographs; reliefs and statues are shaped by formulas. 60 pictures a second at 1920x1080 on this computer; the page on phones about 733 MB on the card, 958 MB at its peak.
- S4 Named as wrong at the Bolsa: "where the Bolsa should be there's an ordinary office block (left of the obelisk, with the bands of glass)".
- Assumptions: the front of the Bolsa is straight in its middle, with wings that swing forward to the square, as the land register and the photographs show; the carved figures over the portico are the arms of the country and the round heads beside the clock; no logo or banner of a real firm.

## Tasks
- [x] T1 Ground: the masses of the Bolsa at its real place with its garden, those of San Francisco with the terrace before it and its square, the old model gone (S1, S2, S4) · inline · `2845135` · RED 7 failed on the old city, GREEN 11
- [x] T2 Bolsa: walls, wings, arcades, sides, roofs (S1, S4) · inline · `bc39d19` · house tests written after the house, no RED seen
- [x] T3 Bolsa: portico, steps, clock, name, arms and round heads, light on the columns (S1) · inline · `bc39d19` · as T2
- [x] T4 Bolsa: garden, hedges, railings, lanterns, visitors (S1) · inline · `bc39d19` · RED 3 failed before the garden was written, GREEN 16
- [x] T5 San Francisco: front, towers, drum, dome, lantern, domes of the chapels (S2) · inline · third commit · RED: the test file failed, its modules were missing; GREEN 17
- [x] T6 San Francisco: carved wooden doors, gates and railing (S2) · inline · third commit · as T5
- [x] T7 San Francisco: the square with planting, benches, lamps and visitors (S2) · inline · third commit · as T5
- [ ] T8 Light, pace, memory, README, checks (S3) · inline

## Log
- L1 2026-12-28, the user's "yes" to: "For the next one, I'd build the **Bolsa de Madrid**, the stock exchange. I looked at the live game, and it's the weak spot of a square we've already finished. The Plaza de la Lealtad has its monument, garden and hotel, but where the Bolsa should be there's an ordinary office block (left of the obelisk, with the bands of glass): [...] The round would have two parts: - **The Bolsa:** its curved front of pale stone, the tall columned portico with carved figures above it, the steps and railings, and evening light on the columns. - **San Francisco el Grande:** the church with the huge dome. It still has its early, simple model with blank doors, so it would get carved wooden doors, a better dome and lantern, and a livelier square in front. As always, I'd work from photos of the real places and keep it light enough for your iPhone. Shall I start on the Bolsa and San Francisco el Grande?"
- L2 2026-12-28, places from the street map and the land register. Bolsa: middle of the portico's front (877.1,143.35) turned by 0.8745, portico 21.5 m wide, wall behind it 3.6 m back, wings 24.6 to 32.5 m to both sides, the round hall behind about (912,115). San Francisco: rotunda about (-1025.7,845.5), its front looks to (0.936,-0.351), towers beside it, chapels round it at 31 m. The dome is 33 m across, about 58 m high, 72 with its lantern.
- L3 2026-12-28, ground done: full suite in three shards 1266 passed, tsc clean. Garden trees of San Francisco moved off the pavement; `field.road` is positive on the carriageway.
- L4 2026-12-28, Bolsa done: pictures looked at in both lights against the photographs. Hoods over the side windows rewritten as slabs in a bow. Full suite 1275 of 1276 passed; `tests/cervantes.test.ts` ran into its time limit on a machine under load 16 and passes alone (8 of 8, 4 s). tsc clean.
- L5 2026-12-28, San Francisco done: looked at from the square, the gate, the porch, the south, the balustrade and the air in both lights, against the photographs. The front is built flat and then bent about its round (`bent` in `plan.ts`). Corrected after the pictures: the wall bulged through the straight doors, so it is open behind them; the leaves of the railing stood in their pillars; the plaster on the brick was too tidy; a chapel's ring came through the eaves. The scenes on the doors are of our own making, no description of the real ones was found. Full suite in three shards 1287 passed, tsc clean.
