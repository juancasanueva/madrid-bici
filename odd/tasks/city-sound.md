# The sound of the city: voices, buses, glasses on the terraces
Objective: the ride through Madrid sounds like the streets it shows (before: `odd/tasks/livelier-city.md`, merged as pull request 3). Branch: `feat/city-sound`. Delivery: `ask-on-risk` (push/PR are the user's call).
Stack: Web Audio, Vite, TypeScript. Test runner: `npm test` (vitest); frame rate: `node tools/pace.mjs`; what the game sounds like: `node tools/listen.mjs` (new).

## Specs
- S1 (proposal the user accepted, verbatim): "For the next round I'd do **real sound**. The streets are full now, but you don't hear the crowd, the buses or the clinking of glasses on the terraces."
  - S1.1 The crowd is heard: many voices where many people are, few where few are.
  - S1.2 The buses are heard: they come, pass and go on the side where they drive, and one hears them halt and open their doors. Assumption: the other vehicles near the rider sound as well.
  - S1.3 The clinking of glasses on the terraces is heard, from where the tables stand, together with the talk there.
  - S1.4 Assumption, part of "real": recordings instead of computed noise also for the bicycle bell, the freewheel, birds, fountains; now and then a horn, church bells, a siren far away.
- S2 Nobody waits for the sound: it is fetched after the ride has begun, about 3 MB in all, and the picture is as smooth as before.
- S3 What works stays: the sound starts with the first touch or key, can be switched off with the button or N, the bell rings with space; tests, build, flight, map.
- S4 (rules that hold throughout) Only recordings under open licences, credited in `credits.html`; no source that asks programs to stay away (Freesound's site, BigSoundBank); nothing private or insulting to be understood in the voices, no music of others; artifacts in English; conventional commits without attribution lines.

## Tasks
- [x] T1 (S1, S4) Recordings: chosen, checked, cut into loops and single sounds by a script. Route: inline. Commit 59d4a0e.
- [x] T2 (S1.1-S1.4) What is heard at a place: a testable function from people, cars, tables, fountains, trees to loudness and side. Route: inline. Commit c407e23, 19 tests written first where a rule could be stated.
- [x] T3 (S1, S2, S3) The mixer: loops, vehicles, single sounds, street echo, bicycle; loaded late. Route: inline. Commit c264a8d.
- [x] T4 (all) In the game: ride, flight, both hours; the sound recorded and checked; frame rate. Route: inline. Commit c264a8d; evidence in L6 and L7.
- [x] T5 (S4) Credits, licences, README, close. Route: inline. Commit: the one that closes this document.

## Log
- L1 (2026-12-25, user, verbatim): "do the sound first"
- L2 (2026-12-25) How it is now: `src/ride/sound.ts` computes everything: wind, tyres, a hum, leaves, one engine, bell, chirps. No voices at all.
- L3 (2026-12-25) Sources. Freesound's robots.txt shuts programs out and BigSoundBank asks assistants not to fetch its files, so neither is used. Internet Archive, "radio aporee" sound map: 143 recordings from Madrid under public domain mark, CC BY or CC BY-SA, among them a walk from Calle Cuchilleros to the Plaza Mayor, a vermouth bar on a Sunday and the two fountains that once stood in the Puerta del Sol (now in Vallecas). FSD50K (Universitat Pompeu Fabra, Zenodo 4060432): 51197 short recordings labelled by people, with a licence each, published for reuse; two are ambulances on the Gran Vía and the Calle de Alcalá. Nobody here can listen, so what is in a recording is checked with a model that names sounds (PANNs CNN14), by its level over time and its spectrogram.
- L4 (2026-12-25) T1. What is in the recordings, by the model: people "Speech, Chatter, Hubbub", terrace "Chink, clink, Cutlery, Speech", traffic "Vehicle", sparrows "Bird, Chirp". A second model (Whisper, Spanish) was asked what can be understood: scraps such as "Bueno, luego". Together 2.1 MB.
- L5 (2026-12-25) T3. First mix far too loud (-13 LUFS): the computed echo gave back many times the power of what went in; now it has exactly the power of the sound itself, with a test. Standing cars drowned the voices: an engine is now quieter idling than driving, each kind for itself.
- L6 (2026-12-25) Scenes recorded with `tools/listen.mjs` (LUFS): middle of the Plaza Mayor -28, among its tables -23, Calle del Pez -25, Gran Vía at speed -21, flight -34. The tables around a great square were not heard from its middle (loudness 0.12); they reach 64 m now, test first. Footsteps halved: with a crowd around, 25 a second, the model took them for a horse. Wind and tyres 2.4 times as loud.
- L7 (2026-12-25) T4. At the Cibeles fountain the model hears "Vehicle, Gurgling, Stream", on the Gran Vía "Speech, Vehicle, Bicycle, Bus" (-22 LUFS), on the Calle del Arenal "Speech, Bird" (-19). Frame rate on the Gran Vía at 1280x720, sound switched on and off by turns, three times five seconds each: 60 pictures a second either way; the sound takes 0.1 ms of a picture, 0.5 at most of twenty. The files are asked for in the moment the cover goes, so nobody waits for them. N switches off (the audio stops working altogether) and on again; space rings the recorded bell. 385 tests, types and build pass. Nobody has listened yet: the user's ears decide.
- L8 (2026-12-25) Native review of c6d2916..08e06f6, granted by the user, four lenses: approved, nothing blocking; acknowledged. Its warnings were right and are mended, test first: bells pressed while the sound was off all rang together later; the bell was silent until its recording had come (S3), a computed one rings until then; a recording that does not arrive is asked for twice more; a bus at its stop hooted at a rider in front of it; sparrows were quieter in the evening, against their own comment. 388 tests pass.
