# The Banco de Bilbao on the corner of the Calle de Alcalá and the Calle de Sevilla
Objective: build the Banco de Bilbao (Alcalá 16, 1923) in code at its real place, as the other great houses. Branch `feat/banco-bilbao` from `main` `70409d2`.
Delivery: `ask-on-risk`, one pull request at the end if the user says so; work-unit commits. Tests: `npx vitest run` (three shards), `npx tsc --noEmit`. Forecast: about 900 authored lines.

## Specs
- S1 "the curved front of pale stone, with its row of tall columns and dark bronze windows behind them".
- S2 "the long, flatter front down the Calle de Sevilla, with its big grid of windows".
- S3 "the two towers on the roof, with statues, railings and carved stone".
- S4 "the two bronze chariots on top, which you'd see against the sky as you ride up from Sol"; "The real chariots are 20th-century sculptures, so I'd make my own pair instead of copying them."
- S5 Named as wrong: "One of the grandest corners on Alcalá is just brick flats with shops in the game."
- S6 The Plaza de Canalejas: "It needs a round of its own" (not in this one).
- S7 As in the last rounds: nothing is copied from photographs or works of art, reliefs are shaped by formulas; 60 pictures a second at 1920x1080 on this computer; the page on phones about as heavy as now.
- Assumptions: it becomes a sight; no shops in it, no names of banks or offices on its boards; behind its front, about its yards and on the Calle de Arlabán the house stays as the land register has it, in its colours; figures are clothed.

## Tasks
- [ ] T1 Ground: a house number, the front cut out of its plot, no flats and no shops (S1, S2, S5) · inline
- [ ] T2 Sculptures: horses, a chariot, a driver (S4, S7) · inline
- [ ] T3 The street storey: pillars of blocks, three doors, grates, windows over them, the long balcony with its rings (S1, S2) · inline
- [ ] T4 The upper storeys: columns, bronze windows, the grid on the Calle de Sevilla, the cornice (S1, S2) · inline
- [ ] T5 The towers, the roof, the chariots, statues, lamps, flags (S3, S4) · inline
- [ ] T6 Sight, light, pace, memory, README, checks (S5, S7) · inline

## Log
- L1 2027-01-01, the user: "yes, start on the Banco de Bilbao", to "Shall I start on the Banco de Bilbao?", asked after pictures of the corner now and the lists quoted above.
- L2 2027-01-01: no writer is delegated: one house, one set of measures, one run of the city build.
- L3 2027-01-01: the land register has the front as one gentle curve 58.5 m long. Two arcs that touch follow it within 10 cm: 69.4 m wide to the end of the second pavilion, 120.3 m along the Calle de Sevilla. Three photographs solved together (cameras, heights, rhythm of the openings) agree within a few pixels: columns 8.5 m high on a pedestal at 14.2, cornice at 24.8, attic of the towers at 28.9, top of their plinths at 35.7, heads of the horses at about 39.8.
