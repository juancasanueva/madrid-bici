# A shorter wait before the ride

Objective: the city is on the screen much sooner, on the published site above all, and looks no worse. Branch `feat/faster-start` from `f595f4b`; delivery `ask-on-risk`; tests `npm test`, types `npx tsc --noEmit`, build `npx vite build`, measured with `node tools/start.mjs`.

## Specs

- **S1** What was agreed: "For the next round I'd shorten the loading time. The live site took about 24 seconds to start when I last measured it, and many visitors will leave before they see Madrid. Shall I start on that?" – "yes".
- **S2** The time to the first picture is measured the same way before and after, on this computer without a net between and on an emulated line of 100 Mbit/s and 30 ms. Aim (assumption, not asked for): 13 s to 5 s or less without a net, 18.7 s to 8 s or less on the line.
- **S3** The light of the city is not worked out anew by every visitor: it comes ready made. If its file is missing the game works it out itself, as before.
- **S4** No file waits for another one that has nothing to do with it.
- **S5** Files are smaller where the eye sees no difference; numbers that are rounded stay within a stated error.
- **S6** What the first picture does not need comes during the flight; landing waits for it if it must.
- **S7** Pictures of the same places before and after look the same; the ride keeps its 60 pictures a second.

## Tasks

- [x] **T1** (S2) `tools/start.mjs`: how long the game takes to open and what the time goes into; the numbers of today. Inline. `22d4b73`
- [x] **T2** (S3, S7) The light ready made: a tool that writes it, a way to read it, the old way when it is missing. Inline. `cf0f6df`
- [x] **T3** (S4) Everything is asked for at once, in the order it is needed. Inline. `5d672cd`
- [x] **T4** (S5) Numbers packed tighter: city, surroundings, great houses, street furniture, people, cars, bicycle. Inline. `b2dae9c`, `960cd53`
- [x] **T5** (S5, S7) Smaller pictures. Inline. `fd5a147`
- [x] **T6** (S2, S6) Work taken off the way to the first picture: lamplight, leaf shade and shop light beside the main thread, faster loops, shaders made while pictures are still coming. Inline. `b383cf0`, `aec5d64`, `fce27cd`
- [x] **T7** (S1–S7) README, all checks, the numbers afterwards. Inline.

## Log

- **L1** 2026-12-26, the user, to the question quoted in S1: "yes".
- **L2** Where the time goes today (build of `f595f4b`, RX with 4 GB, 16 threads): 13.0 s and 12.6 s without a net. 0.1–4.5 s building the city on the main thread, 0.9 s lamplight on the main thread, 6.0 s light on the graphics card, 1.6 s shaders and first picture. On 100 Mbit/s, 30 ms: 18.7 s, the lamps are lit only after 10.6 s. 76 MB before the first picture in 48 files, one group after the other: leaves, street, clutter, cars, surroundings, great houses, people and cockpit each wait for the one before.
- **L3** Largest files: great houses 8.8 MB (places and directions in full floats), people 7.4, photograph from the air 5.8, cockpit 5.7 (three of it JPEG), cars 5.4, reliefs 4.6, distances 4.3, ground 5.0, walls 2.8, roofs 2.8. Indices shrink to a quarter when written as differences.
- **L4** T2: sky and thrown-back light of the air as three grey and colour pictures (1.8 MB), eight rounds smoothed; a stamp of houses, lamps and sun tells whether they belong to the city. Tests of `air.ts` were written together with the code, not before it. The others of this feature were red first, except where a rewrite had to keep an outcome: there the old outcome was compared (layout fingerprint, bytes of lamplight and marks).
- **L5** T3 and T4: 13.0 to about 7 s without a net, 18.7 to 9.2 s on the line; 76 to 51 MB. Places are steps of 1 to 4 mm, directions of a hundredth; movements are turns in 16-bit numbers.
- **L6** T5: AVIF at the same closeness to the originals as the WebP before is 27.2 to 19.1 MB for the pictures of the city, and unpacks as fast (307 against 299 ms for all of them at once). Park trees are still found in the old picture, so the same trees come out.
- **L7** T6: lamplight (43.2 million numbers) and ground marks (21.6 million) from the workers equal those of the main thread to the last one; props, parked cars, lamps, crowns and all 713 meshes too. Layout fingerprint unchanged.
- **L8** S6 done otherwise than planned. The bicycle weighs 1.7 MB and costs hardly any work; fetched during the flight it would save 0.1 s on 100 Mbit/s, and its shaders would halt the flight. Instead shaders are made while the last pictures still come: 0.25 s instead of 1.3 to 1.6 s from the last file to the first picture. Tried with a server that holds every picture back for 1.5 s: same pictures.
- **L9** Old and new on the same quiet machine, 2026-12-26: without a net 12.5 to 4.1–5.0 s; 100 Mbit/s, 30 ms 19.1 to 5.3–6.1 s; 30 Mbit/s, 40 ms 32.4 to 12.7 s. A main thread four times as slow, another program drawing at the same time: 43.9 to 21.2 s. 75.8 to 43.1 MB before the first picture.
- **L10** Pictures of 8 places at 2 hours and 3 from the saddle, old against new: brightness within 0.9 of 255, differences only in leaves, water, people and cars; two windows of a tower are lit differently. Pictures a second while riding and flying, both measured with another program drawing: 525 against 444 and 497 against 476 in nine seconds.
- **L11** One independent check of the whole feature (item 4: files and workers in an order of their own). It broke the start in three ways, all mended with tests or its own cases: what went wrong was painted over by "fetching the city 100%" (`src/ui/cover.ts`, `tests/cover.test.ts`); a first sky that came after the hour had been changed hung itself over the new one (`tests/look.test.ts`); a tap on the cover skipped the flight, and the cover now takes taps for longer than before, so they count only once it is gone. Left as it is: when only the light of the other hour cannot be fetched the hour stays, as working it out would halt the ride for five seconds; pressing T again asks again. A worker that dies without a word would leave the cover standing; no ordinary way there is known.
- **L12** It measured 8.9 s and 9.5 s while other programs used the machine and the graphics card; the numbers of L9 are those of a quiet one.
- **L13** 2026-12-26, user: "push and merge". The tests run before the push failed once: "Test timed out in 5000ms" in `tests/crowd.test.ts`, with another program on all cores; four of six such runs failed; the three whose report was kept, all there. No fault of the game: 90 seconds of 900 people take 3 to 6 s on a busy computer. One limit of 20 s for all tests (`vitest.config.ts`), and the slowest test no longer searches the same list again and again (10 to 16 s, now under 3). Four runs under the same load: 430 of 430.
