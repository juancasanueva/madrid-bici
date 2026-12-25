# Madrid center bike ride
Objective: a browser game like https://bikenyc.netlify.app/ set in central Madrid. Branch: `feat/madrid-center`. Delivery: `ask-on-risk` (push/PR are the user's call).
Stack: three.js `WebGPURenderer` + TSL, Vite, TypeScript; Python (uv) data pipeline; Blender via MCP for models. Test runner: `npm test` (vitest); visual checks: `npm run shot` (headless Chromium, real GPU).

## Specs
- S1: "I want to implement the same this as https://bikenyc.netlify.app/ but for Madrid." Fly over the city, land on a bike, ride anywhere, first person over the handlebars, with street name, minimap and speed on screen.
- S2: "Start with Madrid center." Assumption: EPSG:25830 x 439500..441900, y 4473800..4475300 (Plaza de España, Gran Vía, Sol, Plaza Mayor, Cibeles, Puerta de Alcalá).
- S3: "It has to be photorealistic, like NY."
- S4: "Use the same tech as https://bikenyc.netlify.app/ I think its threejs and WebGL or WebGPU. Have a look." Verified: three.js r186, `WebGPURenderer`, `MeshStandardNodeMaterial`.
- S5: "If you need to do 3d models, use blender MCP"
- S6 (2026-12-25, second request): "its not bad... but it still needs more details, more photorealism, more buildings,( like palario real, etc)... better bike model (the the NY one). Make it way better"
  - S6.1 "better bike model (the the NY one)": what one sees from the saddle reaches the level of the reference: large hands in worked gloves with bare forearms, a thick bar with clamps, levers and cables, a moulded display, something in front of the bar. Own design, nothing copied.
  - S6.2 "more details, more photorealism": light in sun and shade, worn ground (cracks, tar, stains, covers, leaves), trees with trunks, branches and crowns over the street, facades with colour and depth, glass that reflects.
  - S6.3 "more buildings,( like palario real, etc)": the Palacio Real can be ridden to and is recognisable, and with it the Almudena, the Teatro Real and the Plaza de Oriente, the Templo de Debod, the Prado, and the great houses that are still plain.
  - S6.4 (user, while the work ran): "Also, you couls add leaves falling, etc.. to make it more moody". Taken as: Madrid in autumn, late afternoon; golden and russet crowns, leaves drifting down and lying along the kerbs, stirred up by the bicycle and by cars, warm low light, a little haze. (The season and the hour are an assumption.)
  - S6.5 (user, while the work ran): "add also lighting effects, etc". Taken as: shafts of low sun, glow towards the sun, bloom, dappled and moving shade under trees, glints on glass, warm light thrown back into the shade, lit shop windows and rooms, street lamps, car and traffic lights that glow.
  - Assumption: it stays playable on the user's machine (integrated Radeon 860M): about 60 fps at 1280x720 with one browser, not under 45 at 1920x1080.
- A1 (assumption): only openly licensed data and assets, credited in the game; nothing copied from the reference site. Shop names are invented, no real trade marks.

## Tasks
- [x] T1 (S2) Data pipeline: Catastro, OSM, PNOA, terrain -> compact city files. Route: inline. Commits: f64a548, 0af8599.
- [x] T2 (S3,S4) Engine: GPU-driven instancing, facades, ground, baked light, sky, post. Route: inline. Commits: 752fad0, 70bed94.
- [x] T3 (S1) Ride: bike physics, collisions, camera, cockpit, HUD, minimap, intro flight, sound. Route: inline. Commit: fa228d2. Flight still to be tuned in T6.
- [x] T4 (S3,S5) Models in Blender: cockpit, street furniture, vehicles, landmarks; facade modules and trees are grown in code. Route: inline. Commits: 6375ab5 (street furniture), bf7fd8c (landmarks, ways through houses, park trees).
- [x] T5 (S1,S3) Life: cars, taxis, buses, pedestrians, traffic lights. Route: inline. Commits: 7f03eff (traffic), d514bca (people).
- [x] T6 (S1,A1) Credits page, README, automatic quality steps, cover, city to the horizon, final visual pass. Route: inline. Commits: b8eb4a3, 70bd431, ac79539, cd5e4cc.
- [x] T7 (S1,S3) Fixes after the review: streets filled at once after a jump, slowest machines, start without scenery, zebras. Route: inline. Commits: 3b9666e, 204ef9b, e20d7b7, 9c13732, 646c7c7.
- [ ] T8 (S6.1) Bike, hands and forearms. Route: delegated in its own worktree (parallel unit, disjoint files: src/ride/cockpit.ts, src/ride/rider.ts, cockpit models).
- [ ] T9 (S6.2, S6.4, S6.5) Autumn mood, light and its effects, ground, trees, facades, glass. Route: delegated in its own worktree (parallel unit, disjoint files: src/look, src/light, ground, paint, facade, modules, layout, signs, trees).
- [ ] T10 (S6.3) Area 600 m further west and 300 m further south; Palacio Real and the other sights. Route: inline (tools/city, city data, landmarks, start, flight).
- [ ] T11 (S6) Bring all together; vehicles and street clutter; frame rate; final pictures.

## Log
- L1 (2026-12-25, user request, verbatim): "I want to implement the same this as https://bikenyc.netlify.app/ but for Madrid. Start with Madrid center. It has to be photorealistic, like NY. Use the same tech as https://bikenyc.netlify.app/ I think its threejs and WebGL or WebGPU. Have a look. If you need to do 3d models, use blender MCP"
- L2 (2026-12-25) Reference inspected live in headless Chromium: loading picture -> flight over the city -> bike cockpit; HUD with round minimap bottom left, street and cross street, speed bottom right. Data: OSM + Overture + city open data, ambientCG/Poly Haven surfaces, CC BY models.
- L3 (2026-12-25) Madrid sources checked: Catastro INSPIRE WFS (building parts with storeys), IGN PNOA WMS (25 cm imagery), IGN MDT 5 m WCS, OSM Overpass. All reachable without keys.
- L4 (2026-12-25) Blender MCP addon is protocol 19 (server expects 23); `execute_blender_code` works, asset libraries are off. Left as is.
- L5 Design: fixed late-afternoon sun, so city shadows and sky visibility are baked from the building heightfield; one real shadow cascade near the rider; GPU culling + indirect draws for facade cells.
- L6 (2026-12-25) T5 evidence: `npx vitest run` 43 tests pass, among them simulations on the real map (no overlapping cars; nobody inside houses or on the carriageway off a zebra). 360 people cost 0.3 ms a frame, 60 fps at 1280x720 on this machine.
- L7 (2026-12-25) Blender MCP runs in safe mode (user setting): modelling and export only, no file access from scripts. People are Microsoft Rocketbox avatars (MIT), vehicles CC BY models, see credits.
- L8 (2026-12-25) T4/T6 evidence: `npx vitest run` 56 tests in 7 files pass, `npx tsc --noEmit` clean, `npm run build` passes and the built site was opened (ride, map, credits, touch layout) without console errors. RED seen first for `Crowd.makeRoom`, `Ease`, and the front beside a taller neighbour; the ring test found the outer net 50 m short.
- L9 (2026-12-25) Ride of 48 s at 1920x1080 on this machine: median 17.0 ms a frame, 95 % under 23.9 ms, 99 % under 50.6 ms, no errors, heap 517 -> 552 MB. Ready in about 7 s from a local server; the site is about 40 MB.
- L10 (2026-12-25) Slits in facades had three causes: a short first side of a ring without a neighbour to inherit from, a hidden bit at the end of a front, and outlines of neighbours missing each other by centimetres. Handled in `close_fronts` and `seams` in `tools/city/build.py`.
- L11 (2026-12-25) One Catastro tile of the ring (439800,4473200) answers 404 on the server; the south-western ring lacks those far blocks. Not in the rideable area.
- L12 Known limits: automatic quality steps are tested as logic but not on a slow machine; not tried on a phone or in Safari; other languages of the interface, night and weather are out of scope.
- L13 (2026-12-25) Native review of bf7fd8c..4fe9340 (user consent: granted; lenses resilience, reliability): approved and acknowledged, five non-blocking findings. Handled in T7: quality steps ignored a machine that is always slow; one missing scenery file stopped the start; missing ring tiles were silent in `rim.py`. The landing spot was already free in practice (nearest person 15 m), it is now cleared anyway.
- L14 (2026-12-25) Found while checking: after a map jump or a skipped flight nobody was within 50 m and hardly a car within 120 m, still so 6 s later. `Focus` notices a jump and fills the streets at once: 59 to 73 people within 50 m; under 10 ms, worst picture around a jump 25 ms.
- L15 (2026-12-25) 710 zebra bars lay across another one: nodes shared by two ways were painted twice, and carriageways side by side spilled over. `zebras` in `build.py` lays each crossing once; 660 groups of bars became 489. Stop lines at the end of a way were on the wrong side, fixed too. Only `paint.bin.gz` and `meta.json` changed in a full rebuild. `npx vitest run`: 65 tests in 8 files pass; `npx tsc --noEmit` and `npm run build` pass.
- L16 (2026-12-25, user, verbatim): "its not bad... but it still needs more details, more photorealism, more buildings,( like palario real, etc)... better bike model (the the NY one). Make it way better"
- L17 (2026-12-25) Compared with the reference in the same kind of street. Behind: hands like a mannequin's and a thin bar; ground clean, bleached in the sun and nearly black in the shade; trees small and round without branches; many grey fronts; a van with torn faces; the map ends 100 m before the Palacio Real.
- L18 (2026-12-25, user, verbatim): "Also, you couls add leaves falling, etc.. to make it more moody"
- L19 (2026-12-25, user, verbatim): "add also lighting effects, etc"
