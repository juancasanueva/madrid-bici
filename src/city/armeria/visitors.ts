/** Where the visitors of the square sit and stand: benches of stone along the street, and five places where somebody tells the others about what they see. */
import type { Place } from '../crowd'
import { slab, SLAB } from '../oriente/benches'
import { row } from '../oriente/seating'
import { fence, type Spot, type Thing } from '../thing'
import { here } from './iron'
import { at, ORIGIN } from './places'

export const BENCHES: Spot[] = [11.6, 14.9, 18.2, 31.4, 34.7, 38].map((w): Spot => [68.2, w])
/** The one who speaks: where, which way they look (0: to the south, a quarter to the west), and how many there are with them. */
const TOURS: [number, number, number, number][] = [
  // Before the gate of the court and before the steps of the cathedral, which the others have before their eyes.
  [23.4, 11.4, 0, 13], [-5.1, 29.2, Math.PI, 11],
  // By the street; at the parapet, the Casa de Campo behind them; in the middle of the court, before the clock.
  [48.4, 21.4, Math.PI / 2, 14], [-60.4, 28.1, -Math.PI / 2, 9], [7.5, -98.5, 0, 12],
]
const tours = TOURS.map(([u, w, turn, room]): Place => { const [x, z] = at(u, w), way = turn + ORIGIN.turn; return { x, z, look: Math.atan2(-Math.sin(way), -Math.cos(way)), room, tour: true } })

export const visitors: Thing = {
  name: 'benches of the square', holes: [], lamps: [], tours,
  posts: BENCHES.flatMap(([u, w]) => fence([at(u, w - SLAB.long), at(u, w + SLAB.long)], 0.34)),
  room: BENCHES.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 1.5 } }),
  seats: (ground) => BENCHES.flatMap(([u, w]) => row(ground, u, w, Math.PI / 2, SLAB.long * 2, SLAB.high, { back: 0.16, both: true, from: ORIGIN })),
  build(s, ground) { for (const [u, w] of BENCHES) { here(s, u, w, ground(...at(u, w)), Math.PI / 2); slab(s) } s.stand(0, 0, 0) },
}
