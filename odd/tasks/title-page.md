# A title page

Objective: a title page that is worth looking at, before the ride begins. Branch `feat/title-page` from `3ca76e4`; delivery `ask-on-risk`; tests `npm test`, types `npx tsc --noEmit`, build `npx vite build`, pictures with `node tools/shot.mjs`, the start with `node tools/start.mjs`.

## Specs

- **S1** The user: "Lets add a very nice looking title page, so that we do not start straight on the game. Make it amazing... surprise me".
- **S2** The ride does not begin by itself: one starts it, with the mouse, a finger or the keyboard (assumption: any link that asks for a place, a view or a ride goes straight there, as the tools need it).
- **S3** Assumption, the idea: the tile murals of Madrid's old centre. The page is a wall of painted, glazed tiles: the Metrópolis building where the Calle de Alcalá and the Gran Vía part, with MAD and RID on either side of the dome. Tiles are laid while the city loads. When it is there they are fired: dull paint becomes bright glaze. A tile that is touched opens on the real city, which stands behind the painting in the same place. On the start the tiles fall, and the flight sets off from that very spot.
- **S4** The page is on the screen long before the city, moves smoothly while the city is built, and the city is not ready later than before.
- **S5** Any window, from a phone held upright to a very wide screen; keyboard and screen reader; less movement for those who asked for it; what goes wrong is still told.
- **S6** Own painting, own or openly licensed lettering, no real trademarks.

## Tasks

- [x] **T1** (S3, S6) The painting: layers from the game, a tool that paints them. Inline. Commit df3d894.
- [x] **T2** (S3, S6) Lettering, frame and cartouche. Inline. Commit df3d894.
- [x] **T3** (S3, S4, S5) The wall of tiles, drawn beside the main thread: laid, fired, opened, fallen. Inline. Commit a3759de.
- [x] **T4** (S2, S4, S5) The page: start button, progress, errors, links that skip it. Inline. Commit 3c26e56, 9de371a.
- [x] **T5** (S3) The flight from the painting to the saddle. Inline. Commit 3c26e56.
- [x] **T6** (S1–S6) Tools, README, licences, all checks. Inline. Commit aacaf66.

## Log

- **L1** 2026-12-26, user: "Lets add a very nice looking title page, so that we do not start straight on the game. Make it amazing... surprise me".
- **L2** Chulapa, the city's own free typeface after the tiled street signs, says nothing clear about its licence: not used.
- **L3** Evidence. Tests 537 of 537 (new: title 87, tiles 11, flight 5, clatter 4), types and build clean. RED before GREEN for the flight: 6.3 m over a roof, 18.1 m from the Capitol and a jump of 11.9 m/s in one frame before the path was laid over the open half of the Plaza del Callao; now more than 9 m over every roof, more than 19 m from the Capitol, less than 1.6 m/s from frame to frame.
- **L4** The start, NET=100,30, build of `3ca76e4` against this branch in turns: 5.5 to 5.7 s before, 5.6 to 6.0 s now (middle 5.6 and 5.7). Drawing the wall cost 0.2 s until the places of the uniforms were asked for only once; half the frame rate gained nothing more. The wall is on the screen after 0.23 s (0.35 s over the line). S4 holds but for about 0.1 s.
- **L5** 1920x1080, headless: the wall 56 to 60 pictures a second, the city behind it 38, the flight 50, the ride 60.
- **L6** Tried: Enter, Space, click, tap, 390x844 and 844x390 at twice the points, turning the phone, less movement, no OffscreenCanvas, no WebGPU, a missing city file, a missing painting, T and M on the page, `ride`, `on`, `at`, `fly`, `demo`. Found and mended: errors too small to read, tapped tiles that shut at once, `?demo=` alone standing still, a resize during the fall that built the wall up again (9de371a).
- **L7** The clatter is made of tones (`src/ride/clatter.ts`), as loud as the bell (-23 LUFS); measured, not heard. Not tried: Safari, real phones, Firefox.
- **Risk**: none. The worker that draws the wall can fail or stay silent and the ride begins all the same (tried without canvas, without painting; at the latest 5 s after the start the page goes).
- **L8** 2026-12-26, native review of `3ca76e4..1883782`, granted by the user, four lenses: approved, nothing blocking, acknowledged. Its remarks, checked one by one:
  - A resize with the finished wall flung doors open by 64,584 radians, because the new wall was brought up to date with steps of 5 and 20 seconds: true, mended (`Tiles.resume`), RED before GREEN.
  - A lost graphics context left an empty page: true, mended; the painting without tiles takes over (tried with `WEBGL_lose_context`).
  - The start had no test: `tests/start.test.ts`, 10 tests.
  - A second `dice`, a wrong type of the first message, stages told by the first word of a sentence, 1.875 without a name, the extent of the painting written down twice: mended.
  - Picture quality might go down during the title page: no, `ease` measures only while one rides (`src/game.ts`).
- **L9** Tests 548 of 548, types and build clean.
