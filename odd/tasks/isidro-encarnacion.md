# The Colegiata de San Isidro and the Monasterio de la Encarnación
Objective: build both churches in code at their real places, as the other great houses. Branch `feat/isidro-encarnacion` from `main` `1482149`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 2400 authored lines.

## Specs
- S1 "**San Isidro:** the great granite front with its giant columns, its two towers and the dome behind."
- S2 "**La Encarnación:** the plain granite front over its three arches, the quiet forecourt behind its railing, and the little garden with the statue of Lope de Vega."
- S3 "As before, I'd work from photos of the real places and keep it light enough for your iPhone." Nothing is copied from the photographs; reliefs and statues are shaped by formulas. 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now (1032 MB counted at the most).
- S4 Named as wrong at San Isidro: "you find a block of flats with a lottery shop." At the Encarnación: "It's a grey concrete house with a guitar shop, behind bare lawns."
- Assumptions: the side of San Isidro on the Calle de la Colegiata with the small octagon of its chapel is part of the church and is built too; the old school beside it on the Calle de Toledo stays a house of the city, but pale, without shops, and with its carved door; of the monastery what is seen from the square and from its two streets is built, the gardens behind stay as they are.

## Tasks
- [x] T1 Ground: the masses of both churches, no shops in them, the forecourt with its steps, the lawns, paths and walls of the square (S1, S2, S4) · inline · fbc3fd7, RED 5 failed before the rebuild, then 10 of 10
- [x] T2 San Isidro: the front with its columns, doors, niche and rail, the two towers (S1) · inline · 11c6768
- [x] T3 San Isidro: nave, transept, great dome, the chapel's octagon, the side on the Calle de la Colegiata, the door of the school (S1) · inline · 11c6768
- [x] T4 Encarnación: the church front over three arches, the forecourt with its railing (S2) · inline
- [x] T5 Encarnación: the wings of brick and flint, the octagon and the belfry over them (S2) · inline
- [x] T6 Encarnación: the square with Lope de Vega, trees, lamps and low railings (S2) · inline · af3d246 (shared parts), 73b9ea2 (old cedar and cypress), aca6938, a8794b8
- [x] T7 Light, pace, memory, README, checks (S3) · inline · 99c85b1, b77fa21

## Log
- L1 2026-12-29, the user's "yes" to: "**Colegiata de San Isidro**, on the Calle de Toledo. The game lists it as a sight, "the city's cathedral until La Almudena was finished". When you ride there, you find a block of flats with a lottery shop. [...] **Monasterio de la Encarnación**, a few steps from the Plaza de Oriente. It's a grey concrete house with a guitar shop, behind bare lawns. So I'd build these two next: - **San Isidro:** the great granite front with its giant columns, its two towers and the dome behind. - **La Encarnación:** the plain granite front over its three arches, the quiet forecourt behind its railing, and the little garden with the statue of Lope de Vega. As before, I'd work from photos of the real places and keep it light enough for your iPhone. [...] Shall I start on San Isidro and the Encarnación?"
- L2 (2026-12-29) T2 and T3 built: front, towers, nave, arms, dome, chapel, side street and the school's door; compared with the photographs from the same places. The two saints of the niche, the relief of the Annunciation and Lope de Vega are new figures (`tools/figures/lope.py`). Tests for what is built were written after it was seen in pictures, no RED claimed for them; they found four flaws (joints of the columns, roofs with a gap, two bounds of the tests themselves).
- L3 (2026-12-29) T4 to T6 built and compared with the photographs by day and at dusk. New sorts of tree in town.json: 10 an old cypress, 11 an old cedar; the other fourteen kinds are the same byte for byte. New stuff `flints` for walls of flint and ground of pebbles. Tests written after the pictures, no RED claimed for them; they found the choir without a width (a wrong corner), the cypress on the paving instead of the lawn. The Encarnación is the 39th sight.
- L4 (2026-12-29) Light baked, `light.mjs check`: it belongs to this city. 60 pictures a second at 1920x1080 at every place; card per picture live / new: before San Isidro 12.0 / 12.7 ms, the walk of the Encarnación 9.2 / 12.1 ms (13.5 before the old trees were made lighter), the square by its corner 8.9 / 10.6 ms, a ride down the Calle de Toledo 11.9 / 12.0 ms. Phone version once open 941 / 950 MB, at the most 1026 / 1112 MB for a moment while the houses are built, buffers 393 / 400 MB. 1368 of 1368 tests, `tsc` clean. None of the other 8768 trees stands differently from before.
