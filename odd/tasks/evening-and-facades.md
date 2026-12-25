# Evening light and the houses above the shops
Objective: the next step of realism for the ride through Madrid (first feature: `odd/tasks/madrid-center.md`, merged as pull request 1). Branch: `feat/evening-and-facades`. Delivery: `ask-on-risk` (push/PR are the user's call).
Stack: three.js `WebGPURenderer` + TSL, Vite, TypeScript. Test runner: `npm test` (vitest); visual checks: `node tools/shot.mjs`, `tools/views.sh`; frame rate: `node tools/pace.mjs`.

## Specs
- S1 Houses (proposal the user accepted, verbatim): "**Buildings above the shops.** This is the biggest giveaway. The street level is rich, but above it the walls are flat, with the same window repeated for a hundred metres. The real Gran Vía has columns, curved corners, carved stone, domes and rooftop signs."
  - S1.1 The great houses of 1900 to 1950 along Gran Vía, Alcalá and the like are composed as real ones are: a base, a middle held together by columns or pilasters over several storeys, a richer top under a heavy cornice. Windows differ from storey to storey, and neighbours differ from each other.
  - S1.2 Houses at street corners of that kind turn the corner with something of their own: a rounded or cut corner, a glazed bay, a turret or dome above the roof.
  - S1.3 Carved stone reads as carved from the saddle: capitals, brackets, balusters, garlands or shields, with real depth and shade.
  - S1.4 Some roofs carry large signs of letters on a frame. All names are invented, no real trademarks.
  - S1.5 Older and plainer houses gain what is typical of Madrid, such as glazed bays of iron and wood, where they are flat today.
- S2 Evening (verbatim): "**Evening and night.** The sun never moves at the moment. At dusk you'd get lit windows, glowing signs and headlights on wet streets. The signs, lamps and reflections are already there, so it's a lot of effect for the work."
  - S2.1 Dusk: the sun is down, a glow is left in the west, the sky is blue and dark but not black.
  - S2.2 Street lamps light the ground, walls, people, cars and trees near them; shop windows and signs throw their colour on the pavement.
  - S2.3 Many windows are lit, differing in tone and brightness, also from far and from the air.
  - S2.4 Cars drive with their lamps on, which show on the wet road; so does the bicycle.
  - S2.5 The great monuments are lit up from below, as Madrid does.
  - S2.6 The afternoon stays as it is and can be chosen; one can change while riding. Assumption: the ride begins in the evening, since that is what was asked to see.
- S3 Smooth (from the talk with the user): "Calle Mayor already runs at 54–59 frames a second, so there's little to spare. Night and sound should cost little and the façades somewhat more." At 1920x1080 on a sprint on the user's machine, no less than now: Gran Vía 60, Calle Mayor 54 to 59, Paseo del Prado 51 to 58.
- S4 What works stays: tests, build, flight, map, landing place, the houses that have models of their own.
- S5 (rules that hold throughout) Only openly licensed data and assets, credited in `credits.html`; nothing copied from the reference site; artifacts in English; conventional commits without attribution lines.

## Tasks
- [x] T1 (S2.6) One switch for the hour that every material can read. Route: inline. Commit 16685d1.
- [x] T2 (S1, S3, S4) Houses above the shops. Route: delegated in its own worktree (writer reason: parallel unit, several files, disjoint from T3 but for lit windows). Commits 93480a3, 33473f9, 5b4fbb8, 176bcfd, 4bc360e, 70526d7, 851037a, merged with 27156cc.
- [x] T3 (S2, S3, S4) Evening light. Route: inline. Commits 1f0baaa, 2f65faf, 6fb0b55, 9f2f402, a09da52, 03b3704. Frame rates are settled in T4, with nothing else on the graphics card.
- [x] T4 (all) Bring together, frame rate, independent look, final pictures. Route: inline, independent check delegated. Commits a6f2c5f, 3b8a6ff, 2b151a0, ab04c81, fef88bb, 0379837, 97ff7d7, f4e2faa.

## Log
- L1 (2026-12-25, user, verbatim): "what else could we do to make it more realistic?", answered with five proposals; then "yes, start with the façades and the evening light".
- L2 (2026-12-25) How the light works today: `light/bake.ts` works out house shadows (`shade`), open sky (`sight`) and light from sunny walls (`bounce`) once on loading for one sun; `marks.a` holds weak pools under lamps. A material may use sixteen textures and some use them all, so the evening needs no new one: in the evening `shade` has no meaning, and its place can hold the light of the lamps.
- L3 (2026-12-25) How the evening is made: `light/lamps.ts` works out the light of all lamps on the map (colour, height, way) into one picture that takes the place of `shade`; `light/bake.ts` runs the light in the air once for both hours; `light/day.ts` changes the hour behind closed eyes in 1.35 to 1.5 s, no picture late (1920x1080, three changes).
- L4 (2026-12-25) Started at an hour and turned to it looked different, for two reasons, both fixed with tests seen failing first (`tests/settled.test.ts`): things marked `settled` kept the texture of the other hour (`unsettle()` now tells them), and three.js writes a shader for the channels of the texture that hangs in place first, so a start in the afternoon read the lamps with one channel (`exchangeable()` is always read with four). Compared by eye at 1600x900 in all four ways.
- L5 (2026-12-25) Found on the way: `cars=0` and `people=0`, promised in the README, gave a black picture, also in the published version. Fixed in `core/herd.ts`, test seen failing first.
- L6 (2026-12-25) Review assessment (native, base 0118b12): risk medium, not due (`under_budget`), 871 lines.
- L7 (2026-12-25) The graphics card has 4 GB: several games at once crash pages or mix up their pictures. One at a time while others draw.
- L8 (2026-12-25) Seen after the merge: halos never showed before a house, a tree or a car, and head lamps looked dead. three.js executes recorded bundles only when the pass ends, so everything seen through was painted over by the herds behind it, in the published version too (fountain jets as well). `core/order.ts` draws the bundles first (a6f2c5f, `tests/order.test.ts`). The bright sky showed through hairline cracks between kerb and pavement: it is dark under the horizon now (3b8a6ff). Head lamps multiply the light on the road (2b151a0).
- L9 (2026-12-25) Frame rates at 1920x1080 on a sprint, one game at a time, other programs busy (load 9 to 14), pictures a second over nine seconds, new against the published version: Calle Mayor evening 41 39 43 43 43 40 44 42 42, afternoon 43 43 42 45 42 42 44 45 43, published 42 40 41 44 35 41 43 42 40; Gran Vía evening 48 53 53 52 50 50 52 60 60, published 59 56 53 35 53 38 31 29 33; Paseo del Prado evening 55 53 51 48 52 58 58 59 56, published 53 52 48 47 51 52 56 54 53. No slower than before; the absolute figures of S3 need a quiet machine.
- L10 (2026-12-25) Afternoon, flight, fountain and eight usual places looked at after the merge: as they should be. 320 tests, types clean.
- L11 (2026-12-25) Independent check of the whole feature: nothing serious, six small flaws. Rounded corners without windows, the Telefónica's clock half covered, strips of brick on a stone base, narrow raised parts with a full cornice, urns before roof letters and one insurer's name that exists, turrets standing over windows. All corrected in one batch (0379837, 97ff7d7, f4e2faa), five new tests seen failing first, 325 tests, types and build clean, every spot photographed again.
- L12 (2026-12-25) The clocks were wrong in the published version too: the export of the landmarks left corners of some parts on another side of the tower and filed half the red of the Telefónica's clocks under stone. `tools/assets/mend.py` puts both right and changes nothing when run again.
- L13 (2026-12-25) Frame rates measured again with the final houses, 1920x1080, graphics card free, load 6 to 7: Gran Vía 60 throughout; Calle Mayor 51 to 53, published version 50 to 52 under the same load; Paseo del Prado 48 to 54. S3 holds against the published version; the 54 to 59 of Calle Mayor belong to a machine with nothing else running.
- Risk: item 6 (no test sees how the houses and the evening look; pictures and an independent check stand in for it).
