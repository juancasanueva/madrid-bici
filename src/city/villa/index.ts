/** The Plaza de la Villa: the old town hall, the tower of the Lujanes and the houses beside it, the house of Cisneros, the admiral among his flowers. */
import type { Figure } from '../oriente/figures'
import type { Pole } from '../props'
import { Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { ARMS, GATE, hall, PORTALS } from './hall'
import { at, BODY, COURT, HALL, type Axes } from './places'
import { ARM, BASE, carved } from './plan'
import { spires } from './spires'

type Ground = (x: number, z: number) => number
/** Nothing of the street stands in the walls of a house. */
export const walled = (house: Axes, line: Spot[]) => line.flatMap(([u, w], i): Pole[] => { const [U, W] = line[(i + 1) % line.length], n = Math.ceil(Math.hypot(U - u, W - w) / 2.4); return Array.from({ length: n }, (_, k) => { const [x, z] = at(house, u + ((U - u) * k) / n, w + ((W - w) * k) / n); return { x, z, r: 1.5 } }) })

function build(s: Shape, ground: Ground) { carved.list = []; hall(s, ground, COURT); spires(s); s.stand(0, 0, 0) }
const townHall: Thing = {
  name: 'Casa de la Villa', holes: [], room: walled(HALL, BODY),
  // The piers of the doors stand out from the wall.
  posts: PORTALS.flatMap((c) => [-1, 1].map((e): Pole => { const [x, z] = at(HALL, c + e * (GATE.half + 0.46), 0.25); return { x, z, r: 0.45 } })),
  lamps: [...ARMS.map((u) => ({ u, w: ARM.out + 0.14, high: ARM.v + 0.3, power: 0.42, reach: 13 })), ...PORTALS.map((u) => ({ u, w: -0.7, high: 3.3, power: 0.35, reach: 8 }))].map(({ u, w, high, ...l }) => { const [x, z] = at(HALL, u, w); return { x, z, high, ...l, tone: [1, 0.8, 0.54] } }),
  build,
  figures: (ground) => { if (!carved.list.length) build(new Shape(), ground); return carved.list.map((f): Figure => ({ ...f, of: f.y - BASE < 9 ? 'sandstone' : 'granite', lit: true })) },
}
export const villa: Thing[] = [townHall]
