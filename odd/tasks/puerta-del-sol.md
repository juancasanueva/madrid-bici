# A richer Puerta del Sol

Objective: give the Puerta del Sol what stands there today, after photographs. Branch `feat/puerta-del-sol` from `main` (`fc217f1`). Delivery: ask-on-risk, one pull request.
Tests: `npx vitest run`, `npm run check`, `npm run build`; pictures with `tools/shot.mjs` against the dev server on port 5199.
Places come from `data/raw/osm.json`, shapes from photographs (only looked at, nothing copied into the game).

## Specs

- S1 "We can add the Cercanias station entrance": the glass and steel double dome in the east of the square ("la ballena"), faceted panes in a steel frame, a high mouth to the east with the name of the station, stairs that really go down into a lit hall, light inside in the evening.
- S2 "and more things": the ways down to the Metro are holes with steps, parapets, iron railings and an arch with a lamp, here and everywhere else in the city; before they were concrete kerbs on a closed pavement.
- S3 "more things": the long granite benches along the curve of the houses, lit from below in the evening, with people sitting on them; the white awnings on steel masts over them.
- S4 "more things": the Mariblanca on her column, two round glass kiosks, the low oval basin of Carlos III with small lights in the water, the slab of kilometre zero in its star of granite.
- S5 "more things": the great neon sign on the roof of number 11, with words of its own.
- S6 "Look at image refences": every object is checked against photographs of the real square, by day and in the evening.
- S7 Assumptions, from standing rules: no real trademarks (sign of the Metro, of the railway, of the sherry); nobody rides or walks through the new things; the ride stays at 60 pictures a second; the light is baked anew; the pictures and the README follow.

## Tasks

- [x] T1 (S2, S7) Holes in the ground and the ways down to the Metro, city-wide. Inline. `9745ce4`, faster `0a8445e`
- [x] T2 (S1, S7) The station dome. Inline. `df8f382`
- [x] T3 (S3, S7) Benches with seats, awnings. Inline. `d7f47d1`
- [x] T4 (S4, S7) Mariblanca, kiosks, basin, kilometre zero. Inline. `d7f47d1`, `c3387bf`
- [x] T5 (S5) The neon sign. Inline. `8be2884`
- [x] T6 (S6, S7) Light, people, pace, comparison with photographs, README. Inline. `c041a68`, `60cdd92`, `df6d3bc`
- [x] T7 (S6) Pale houses round the square, soft light on them. Inline. `8be2884`

## Log

- L1 2026-12-26, verbatim: "We need more details omn Sol, for example. We can add the Cercanias station entrance, for example... and more things. Look at image refences"
- L2 Found in the map data: the dome ("La Cúpula", alt. "La Ballena", 20 x 7 m at -36.7, 137.6), four awnings as outlines, six benches as lines, a round kiosk at -159.8, 157.5, the Mariblanca at -174.1, 135.5, kilometre zero at -110.4, 161.8, four stairs of the Metro, the frame of the neon sign on number 11.
- L3 Looked at some thirty photographs on Wikimedia Commons, 2009 to 2026. The benches glow from below, the basin is a thin disc with lights "like stars", the awnings are flat light cloths on steel masts, the dome is still there in 2025.
- L4 Decision: built in code (`src/city/sol/`), not in Blender, because every shape follows measured lines on the map, costs no download and can be tested. Only the figure of the Mariblanca is a model.
- L5 T7 was added after the first comparison with photographs: the houses round the square are pale and alike, the game had them in many colours. L4 is out of date in one point: the figure of the Mariblanca is built in code as well, no model was added. No new assets, so no new credits.
- L6 The sign says "De Madrid al cielo y un agujerito para verlo", an old saying of the city, with a sun and a bicycle; the round red M of the Metro and the name SOL are our own forms.
- L7 Found on the way: walkers were set down inside the dome and many ways over the square led through what stands there. Posts cover the whole floor now, and whoever crosses a square looks for posts on the way (`c041a68`, tests seen red before).
- L8 Two sights more to find, the station and the Mariblanca: 33.
- L9 Checks at the end: 578 tests in 51 files, types, build, `tools/light.mjs check`. A ride through the square gives 54 to 60 pictures a second at 1280x720 (capped at 60), while a render of another project kept 13 threads busy; all new things together cost about 1 ms a picture (12.1 against 11.1 at the station, 17.4 against 16.6 at the west end). Time to open in the same noise: 11.2 s against 10.6 s (medians of three).
- L10 `gentle-ai review assess` from `fc217f1`: medium, `under_budget`, no review due.
