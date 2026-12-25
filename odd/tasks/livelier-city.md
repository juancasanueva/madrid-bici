# A livelier city: people, taxis, buses, full terraces
Objective: the next step of realism for the ride through Madrid (before: `odd/tasks/evening-and-facades.md`, merged as pull request 2). Branch: `feat/livelier-city`. Delivery: `ask-on-risk` (push/PR are the user's call).
Stack: three.js `WebGPURenderer` + TSL, Vite, TypeScript. Test runner: `npm test` (vitest); visual checks: `node tools/shot.mjs`; frame rate: `node tools/pace.mjs`.

## Specs
- S1 (user, verbatim): "**A busier, livelier city.** The Gran Vía is nearly empty. It needs more people, taxis and buses, and people sitting at the café terraces, because nobody in the game sits down yet."
  - S1.1 More people: the pavements of the Gran Vía and the other busy streets are full of people over their whole width, some of them walking together. Quiet streets stay quiet.
  - S1.2 More taxis and buses, above all on the Gran Vía. Assumption: buses halt at the stops where people wait, since they pass them now.
  - S1.3 People sit at the café terraces: they sit on the chairs, at the table, each with movements of their own; some talk, some drink. Assumption: benches are sat on as well, since nobody in the game sits down yet.
  - S1.4 Assumption: bars on wide pavements and the Plaza Mayor put out more than one table, or there would be few to sit at.
- S2 Smooth: no slower than now at 1920x1080 on a sprint. Measured on 2026-12-25 on a quiet machine before the change: Gran Vía 60, Calle Mayor 56 to 59.
- S3 What works stays: tests, build, flight, map, landing place, both hours; nobody inside houses or on the carriageway off a zebra; nobody runs over a rider; no car stops for good.
- S4 (rules that hold throughout) Only openly licensed data and assets, credited in `credits.html`; shop names invented; nothing copied from the reference site; artifacts in English; conventional commits without attribution lines.

## Tasks
- [x] T1 (S1.1) Where people walk and with whom. Route: inline.
- [x] T2 (S1.2) More traffic where it belongs, more taxis and buses, buses that halt. Route: inline.
- [x] T3 (S1.3) People who sit: movements, seats at tables and on benches, cups in the hand. Route: inline.
- [x] T4 (S1.4) Larger terraces, the Plaza Mayor. Route: inline.
- [ ] T5 (all) Bring together, frame rate, independent look if a high-risk item applies, pictures. Route: inline.

## Log
- L1 (2026-12-25, user, verbatim): "I want to do this one first: **A busier, livelier city.** The Gran Vía is nearly empty. It needs more people, taxis and buses, and people sitting at the café terraces, because nobody in the game sits down yet."
- L2 (2026-12-25) How it is now: 360 people within 135 m of the rider and 220 cars within 420 m, spread evenly by area; 5 of 100 vehicles are buses, 26 taxis. With 1000 people and 320 cars the Gran Vía still looks empty, because they fill the side streets and crowd at the bus stops. Price of these numbers: Gran Vía stays at 60, Calle Mayor 55 to 58 instead of 56 to 59. So the place counts more than the number.
- L3 (2026-12-25) The people come from Microsoft Rocketbox (MIT). Its library of movements holds sitting on a chair and at a table (idle, waiting, touching hair or face, looking around, thinking, shrugging) and drinking. The figures hold their movements as stays of 96 pictures, so sitting fits in as further stays. Raw files were only in the worktree t3-742fdba1 under `~/.t3/worktrees/madrid-bike`.
- L4 T1 done. `src/city/lively.ts` says how many people belong on a metre of pavement (street names known for their crowds, else the shops along them); `crowd.ts` keeps count in squares of 24 m and puts whoever left behind where most are missing. People use the whole width, a third walk in twos or threes, stops have room for a few only. Six tests failed first, then passed. 1000 people instead of 360: Gran Vía 60, Calle Mayor 53 to 55 (to be won back in T5); a step of the crowd takes 1 ms.
- L5 T2 done. Lanes are chosen by their length, their kind and how busy the street is; taxis and buses seek the busy ones more than others. 260 vehicles, 28 % taxis, 8.5 % buses. Within 200 m on the Gran Vía 13 vehicles before, more than 28 now. Buses halt 8 to 17 seconds at the stops of the town (matched to the lane that has them on its right) and tell it with their indicators. Four tests failed first, then passed.
- L6 T3 done. Five seated movements a person (resting, chatting, leaning on the table, drinking, reading the telephone), made of Rocketbox's seated clips below and its standing gestures above; a hand that would hang down beside the seat stays in the lap, the legs stay still so that nobody kicks across the table. A glass in the right hand is a new piece of every body. The pack grew from 5.2 to 7.1 MB. `src/city/seats.ts` knows the seats of tables, benches and bus shelters (9478 in the whole town); the crowd fills them as it fills the streets, rather beside somebody than alone, and never before the eyes of a rider. Tests of the pack (6) and of seats (7) failed first where they could, then passed.
- L7 T4 done. `src/city/terraces.ts` lays the tables: rows in front of the bars as deep as the pavement allows, and in front of the arcades of the Plaza Mayor, which had none because it has bays there instead of shops. After every four bays two stay free, so that people get through. Around the Plaza Mayor 280 people sit, on the Gran Vía about 200 while 700 walk. The step of the crowd fell from 2.5 to 1.5 ms a picture: its lists are reused, and whoever is more than 48 m away moves at every second picture. Tests of the terraces (5) and of the pace near and far failed first where they could, then passed.
