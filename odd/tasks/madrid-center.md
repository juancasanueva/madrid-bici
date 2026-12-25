# Madrid center bike ride
Objective: a browser game like https://bikenyc.netlify.app/ set in central Madrid. Branch: `feat/madrid-center`. Delivery: `ask-on-risk` (push/PR are the user's call).
Stack: three.js `WebGPURenderer` + TSL, Vite, TypeScript; Python (uv) data pipeline; Blender via MCP for models. Test runner: `npm test` (vitest); visual checks: `npm run shot` (headless Chromium, real GPU).

## Specs
- S1: "I want to implement the same this as https://bikenyc.netlify.app/ but for Madrid." Fly over the city, land on a bike, ride anywhere, first person over the handlebars, with street name, minimap and speed on screen.
- S2: "Start with Madrid center." Assumption: EPSG:25830 x 439500..441900, y 4473800..4475300 (Plaza de España, Gran Vía, Sol, Plaza Mayor, Cibeles, Puerta de Alcalá).
- S3: "It has to be photorealistic, like NY."
- S4: "Use the same tech as https://bikenyc.netlify.app/ I think its threejs and WebGL or WebGPU. Have a look." Verified: three.js r186, `WebGPURenderer`, `MeshStandardNodeMaterial`.
- S5: "If you need to do 3d models, use blender MCP"
- A1 (assumption): only openly licensed data and assets, credited in the game; nothing copied from the reference site. Shop names are invented, no real trade marks.

## Tasks
- [x] T1 (S2) Data pipeline: Catastro, OSM, PNOA, terrain -> compact city files. Route: inline. Commits: f64a548, 0af8599.
- [x] T2 (S3,S4) Engine: GPU-driven instancing, facades, ground, baked light, sky, post. Route: inline. Commits: 752fad0, 70bed94.
- [x] T3 (S1) Ride: bike physics, collisions, camera, cockpit, HUD, minimap, intro flight, sound. Route: inline. Commit: fa228d2. Flight still to be tuned in T6.
- [ ] T4 (S3,S5) Models in Blender: cockpit and gloves, facade modules, street furniture, trees, landmarks. Route: inline. Commit: 6375ab5 (street furniture); landmarks pending.
- [x] T5 (S1,S3) Life: cars, taxis, buses, pedestrians, traffic lights. Route: inline. Commits: 7f03eff (traffic), d514bca (people).
- [ ] T6 (S1,A1) Credits page, README, performance tiers, final visual pass. Route: inline.

## Log
- L1 (2026-12-25, user request, verbatim): "I want to implement the same this as https://bikenyc.netlify.app/ but for Madrid. Start with Madrid center. It has to be photorealistic, like NY. Use the same tech as https://bikenyc.netlify.app/ I think its threejs and WebGL or WebGPU. Have a look. If you need to do 3d models, use blender MCP"
- L2 (2026-12-25) Reference inspected live in headless Chromium: loading picture -> flight over the city -> bike cockpit; HUD with round minimap bottom left, street and cross street, speed bottom right. Data: OSM + Overture + city open data, ambientCG/Poly Haven surfaces, CC BY models.
- L3 (2026-12-25) Madrid sources checked: Catastro INSPIRE WFS (building parts with storeys), IGN PNOA WMS (25 cm imagery), IGN MDT 5 m WCS, OSM Overpass. All reachable without keys.
- L4 (2026-12-25) Blender MCP addon is protocol 19 (server expects 23); `execute_blender_code` works, asset libraries are off. Left as is.
- L5 Design: fixed late-afternoon sun, so city shadows and sky visibility are baked from the building heightfield; one real shadow cascade near the rider; GPU culling + indirect draws for facade cells.
- L6 (2026-12-25) T5 evidence: `npx vitest run` 43 tests pass, among them simulations on the real map (no overlapping cars; nobody inside houses or on the carriageway off a zebra). 360 people cost 0.3 ms a frame, 60 fps at 1280x720 on this machine.
- L7 (2026-12-25) Blender MCP runs in safe mode (user setting): modelling and export only, no file access from scripts. People are Microsoft Rocketbox avatars (MIT), vehicles CC BY models, see credits.
