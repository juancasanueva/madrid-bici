# The church of San Manuel y San Benito and the Palacio del Marqués de Salamanca
Objective: build the church of San Manuel y San Benito across from the Retiro and the Palacio del Marqués de Salamanca on the Paseo de Recoletos, in code at their real places, as the other great houses. Branch `feat/san-manuel-salamanca` from `main` `f9af490`, on top of the mended ahuehuete (`ae49260`).
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 1300 authored lines.

## Specs
- S1 **The church of San Manuel y San Benito**, across the Calle de Alcalá from the Retiro: "the pale stone church with its big red dome and small corner turrets".
- S2 "the slim bell tower, which you'd see from far along Alcalá".
- S3 "its little garden and railing".
- S4 **The Palacio del Marqués de Salamanca**, on the Paseo de Recoletos: "the cream palace with its porch of three arches, balcony and balustrade".
- S5 "the two side wings".
- S6 "the front garden with its big trees, and the railing along Recoletos".
- S7 Named as wrong: "there's only a one-storey house with a flat roof"; "today it's red flats around a bare lawn".
- S8 Limits told: "you'd see both only from outside, and the palace would be partly hidden behind its trees, as it is in real life."
- S9 The fix of the ahuehuete "would go live with the next round".
- S10 As in the last rounds: nothing is copied from photographs or works of art, reliefs are shaped by formulas; 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now.
- Assumptions: both become sights; no shops in either; the convent west of the church and the houses behind the palace stay as they are; the sides nobody named are built from the same photographs, plainly.

## Tasks
- [x] T1 Ground: masses of both, garden and forecourt, no flats and no shops (S3, S6, S7) · inline
- [x] T2 The church: walls, arms with their gables, windows, portal, turrets (S1) · inline
- [x] T3 Its dome and lantern, its bell tower (S1, S2) · inline
- [x] T4 Its garden and railing (S3) · inline
- [x] T5 The palace: front with porch, balcony and balustrade, its other sides and roofs (S4) · inline
- [x] T6 Its wings, the garden with its trees, the railing (S5, S6) · inline
- [x] T7 Light, pace, memory, README, sights, checks (S8, S9, S10) · inline

## Log
- L1 2027-01-01, the user: "yes" to "Shall I start on San Manuel y San Benito and the Salamanca palace?", asked after a picture of how both look now and the lists quoted above.
- L2 2027-01-01: no writer is delegated: both places share the ground of the city build and its one long run.
- L3 2027-01-01: both buildings measured from photographs with solved cameras (church: 6 pictures, eye heights right to 0.05 m; palace: 3 pictures, most points within 10 px). Church over 23.8: cornices 9.35 and 14.5, belfry to 35.4, spire 41.5, cross 45; dome drum of 16 sides from 21.7, cap 30, lantern cross 41.9; eight turrets to 26.1. Palace over 8: string 7.5-8.2, cornice 15-15.7, balustrade 16.65; wings to the same height.
- L4 2027-01-01, T1: RED 6 of 12 ground tests, GREEN 12 of 12 after the city build; three test points corrected (heights in the wall table count from the foot of the house; two points lay outside the railing; the neighbour's party wall reaches into the north wing). Full suite 1,893 green, `tsc` clean. The shade masses of dome and tower show until their walls stand around them (T2, T3).
- L5 2027-01-01, T2-T4: RED first (no module), GREEN 29 of 29 in tests/manuel.test.ts after the second city build. Corrected on the way from pictures: the red shell stood before the window heads of the drum; the drum's cornice crossed them; the flat roofs ran out through the window recesses; ledges crossed the doors; the shade mass of the belfry stuck out of the spire; the tall cypresses are slim ones. Full suite 1,911 green, `tsc` clean; the church counts under 260,000 corners. Risk: none (a new module; what it shares is only read).
- L6 2027-01-01, T5-T6: RED first (no module), then 50 of 51 at the first run; the one left showed a gap of 8 cm in the granite at the corner of the porch. GREEN 23 of 23 in tests/salamanca.test.ts. Decision: both gates stand open, as on two of the photographs, so that one rides up to the porch. Left out on purpose: the name of the bank on the gate (a trademark) and the children of the fountain (simplified to a turned stem). Carvings are those of earlier buildings, used again. Corrected from pictures: clipped crowns looked like mushrooms (now small holm oaks of the list of trees), brackets sank into the pilasters, the fountain was shaped anew, carvings stayed grey in the evening (lit from the ledge). Two sights added (63). Full suite 1,935 green, `tsc` clean. Palace 101,000 triangles, garden 46,000. Risk: none (`spears` of the church's garden got an optional last parameter; its own railing is unchanged).
- L7 2027-01-01, T7: light worked out anew and checked ("The light belongs to this city"). Pace as played at 1920x1080: 60 pictures a second on the Paseo de Recoletos both ways, on the Calle de Alcalá both ways and in through the palace gate, the same as the published game; the first ride south dipped to 49 once, which three later ones, two of them in turn with the published game, did not show again; its cause was not looked into. At a fixed scale of 1, stricter than what is played: 56 to 59 on Recoletos (published 59), 59 to 60 on Alcalá (published 60). Phone version: card 857 MB, page 227, process 293 (published 849, 225, 294), riding after 10.5 s (10.9). README, pictures, sights done.
