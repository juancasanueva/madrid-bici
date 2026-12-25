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

- [ ] **T1** (S2) `tools/start.mjs`: how long the game takes to open and what the time goes into; the numbers of today. Inline.
- [ ] **T2** (S3, S7) The light ready made: a tool that writes it, a way to read it, the old way when it is missing. Inline.
- [ ] **T3** (S4) Everything is asked for at once, in the order it is needed. Inline.
- [ ] **T4** (S5) Numbers packed tighter: city, surroundings, great houses, street furniture, bicycle. Inline.
- [ ] **T5** (S5, S7) Smaller pictures. Inline.
- [ ] **T6** (S2, S6) Work taken off the way to the first picture: lamplight beside the main thread, the bicycle during the flight. Inline.
- [ ] **T7** (S1–S7) README, all checks, the numbers afterwards. Inline.

## Log

- **L1** 2026-12-26, the user, to the question quoted in S1: "yes".
- **L2** Where the time goes today (build of `f595f4b`, RX with 4 GB, 16 threads): 13.0 s and 12.6 s without a net. 0.1–4.5 s building the city on the main thread, 0.9 s lamplight on the main thread, 6.0 s light on the graphics card, 1.6 s shaders and first picture. On 100 Mbit/s, 30 ms: 18.7 s, the lamps are lit only after 10.6 s. 76 MB before the first picture in 48 files, one group after the other: leaves, street, clutter, cars, surroundings, great houses, people and cockpit each wait for the one before.
- **L3** Largest files: great houses 8.8 MB (places and directions in full floats), people 7.4, photograph from the air 5.8, cockpit 5.7 (three of it JPEG), cars 5.4, reliefs 4.6, distances 4.3, ground 5.0, walls 2.8, roofs 2.8. Indices shrink to a quarter when written as differences.
