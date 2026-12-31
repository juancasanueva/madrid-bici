# The Viaducto de Segovia and the Palacio de la Equitativa
Objective: carry the Calle de Bailén level over the Calle de Segovia on its viaduct, to be ridden over and under, and build the Palacio de la Equitativa on the corner of Alcalá and Sevilla, in code at their real places. Branch `feat/viaducto-equitativa` from `main` `6ab7f72`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 1700 authored lines.

## Specs
- S1 **Viaducto de Segovia:** "the street running level across the valley, about 23 metres above the Calle de Segovia".
- S2 "three great concrete arches on granite feet, with slim posts holding up the deck".
- S3 "iron railings, glass screens and three-armed street lamps".
- S4 "both ways to ride it: over the top, and under the arches".
- S5 "You, the cars and the people walking all need to know which of the two streets they're on." Named as wrong: "The Calle de Bailén now plunges into the valley and climbs out again."
- S6 "The third picture is taken from the height of the deck, so that's the sunset you'd ride into."
- S7 **Palacio de la Equitativa:** "the pale stone fronts, with great arches and iron grilles on the ground floor".
- S8 "the carved elephant heads holding up the long balcony".
- S9 "the tall windows with their iron balconies".
- S10 "the round corner with its clock, dark iron lantern tower, copper ball and spire". Named as wrong: "a block of plain beige flats with shops".
- S11 As in the last rounds: nothing is copied from photographs or works of art, carvings are shaped by formulas; 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now (1022 MB riding); loading no slower than now (7.8 s built).
- Assumptions: both become sights; no shops and no trademarks on the Equitativa; the houses about the valley stay as they are; the later storeys set back on the Equitativa are built plainly.

## Tasks
- [x] T1 Two levels: the ground of the valley without the Calle de Bailén, the deck in the data, who stands on which (S1, S4, S5) · inline · tests/viaduct.test.ts · `acacd07`, reopened by L6 and L8: `b627cee`, `4a0aeea`, `1fa25af`
- [x] T2 Riding, cars and people over and under (S4, S5) · inline · tests/viaduct.test.ts · `acacd07`, reopened by L6 and L8: `b627cee`, `4a0aeea`, `1fa25af`
- [x] T3 The viaduct: arches, posts, towers, deck, railings, screens, lamps (S1, S2, S3, S6) · inline · tests/viaduct.test.ts · `687229c`
- [x] T4 Ground of the Equitativa: masses, no flats and no shops (S10) · inline · tests/equitativa.test.ts · `ab28f4c`
- [x] T5 The Equitativa: ground floor, elephants, balcony, storeys (S7, S8, S9) · inline · tests/equitativa.test.ts · `e4e6f60`, `8e461cf`
- [x] T6 Its corner, clock, lantern tower, roofs (S10) · inline · tests/equitativa.test.ts · `8e461cf`
- [x] T7 Light, pace, memory, loading, README, sights, checks (S11) · inline · `c91e92a`, `b1158b3`, `325c1d1`, `7e7b820`, `f6359cc`, `d9fcd95`

## Log
- L1 2026-12-31, the user: "yes" to "Shall I start on the viaduct and the Equitativa?", asked after pictures of how both look now and the lists quoted above.
- L2 2026-12-31: heights of the Equitativa measured again on the photographs (rail of the balcony 9.3 m, cornice 27 m, ball 41 m, end of the spire 47.3 m over the pavement at the corner). Two fronts of 15 and 13 bays, 7 heads of elephants on each and 4 at the round corner, 30 tests of its own. The marble tablet, the bronze plates and the relief carry no words and no arms.
- L3 2026-12-31: both are sights now, 56 in all. Light worked out again, "The light belongs to this city." Past both places 60 pictures a second at 1920x1080, worst 17 ms.
- L4 2026-12-31: loading was 0.36 s slower and the page of a phone 35 MB heavier than on `main` (both built and measured in turn). The 28 MB of the bodies of the crowd were held by a function made in `People` for those on the bridge: given back now. Far forms, rows of numbers and round walls are made more quickly, with exactly the same result as before (compared corner by corner with the code of `main`). Now 7.87 s against 7.83 s, and 1031 MB against 1022 MB riding.
- L5 2026-12-31: all 1773 tests in three parts, `tsc` clean.
- L6 2026-12-31: Risk: item 3 (shared riding, traffic, crowd and far-form code). An independent verifier read all specs: S1 to S3 and S6 to S10 met, nothing else in the city changed (1,500 rides, traffic, far forms and pictures compared with `main`), but S5 not met and S4 only partly. Containers and lamps of the valley stopped wheels on the deck; walkers of the bridge strayed down the slopes; cars below braked and honked for a rider above; R under the bridge put one on top; the name under the round map did not know the height; bonnets just outside the edge blocked who rode above; the parapet ended before the slope did.
- L7 2026-12-31: all of them fixed in `b627cee`, six tests that failed before and one for the ears. Replayed in the game: the ride at 3.8 m goes through, 40 s of traffic below a rider at the parapet without a stop or a horn, R stays on its street, names right on both. The walkers' path ends before the corner of the side street, where some had stood still. 1780 tests in three parts, `tsc` clean, "The light belongs to this city."
- L8 2026-12-31: the verifier again: all of L6 fixed, but two walking lines of the city led up a bank and through the northern end wall, where up to 34 people piled up; R at both ends moved one along the street; the slope beside the end wall counted as the bridge. Fixed in `4a0aeea` (lines cut in the data, 0 people at the wall). Its last look: S4 and S5 met, no regression found; a knot of people before an unseen line at u -76 was left, fixed in `1fa25af` (measured with its own probe: none).
- L9 2026-12-31: the ride north over the bridge ran at 36 to 45 pictures a second at 1920x1080, which L3 had not measured. On the bridge the eye was taken to fly, and nothing was left out behind houses: 19 ms a picture on the card. Now it counts from the slabs of the bridge (`d9fcd95`): 13 ms, 60 pictures a second both ways, worst 17 ms. 36 views from the deck with and without hiding show the same city.
- L10 2026-12-31: 1782 tests in three parts, `tsc` clean, "The light belongs to this city.", 1031 MB riding on the phone version as before. `tests/cervantes.test.ts` can run past its 20 s when all three parts run at once; alone it takes 4.2 s here and 4.3 s on `main`.
- L11 2026-12-31: native assessment from `6ab7f72`: risk medium, `review_due` false (under_budget). Not raised: the independent verifier compared all shared code with `main` and found it to do the same. Next: push and merge, on the user's word.
