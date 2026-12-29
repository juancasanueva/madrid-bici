/** The Plaza de la Villa: the old town hall, the tower of the Lujanes and the houses beside it, the house of Cisneros, the admiral among his flowers. */
import type { Figure } from '../oriente/figures'
import type { Pole } from '../props'
import { Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { ARMS, GATE, hall, PORTALS } from './hall'
import { cisneros, FOOT, flames as fires } from './cisneros'
import { flames, LOW, lujanes, MIDDLE } from './lujanes'
import { at, BODY, CISNEROS, CORNER, COURT, HALL, HOUSE, LEFT, LUJAN, RIGHT, TORRE, TOWER, WING, type Axes } from './places'
import { ARM, BASE, carved } from './plan'
import { spires } from './spires'
import { admiral, baskets, poles } from './square'

type Ground = (x: number, z: number) => number
/** Nothing of the street stands in the walls of a house. */
export const walled = (house: Axes, line: Spot[]) => line.flatMap(([u, w], i): Pole[] => { const [U, W] = line[(i + 1) % line.length], n = Math.ceil(Math.hypot(U - u, W - w) / 2.4); return Array.from({ length: n }, (_, k) => { const [x, z] = at(house, u + ((U - u) * k) / n, w + ((W - w) * k) / n); return { x, z, r: 1.5 } }) })

/** Puts a house together and keeps what is carved on it: the houses share one list, which each of them starts anew. */
const bears = (put: (s: Shape, ground: Ground) => void, of: (y: number) => Figure['of']) => { let list: Figure[] = []; const build = (s: Shape, ground: Ground) => { carved.list = []; put(s, ground); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: of(f.y), lit: true })) }; return { build, figures: (ground: Ground) => { if (!list.length) build(new Shape(), ground); return list } } }
const townHall: Thing = {
  name: 'Casa de la Villa', holes: [], room: walled(HALL, BODY),
  // The piers of the doors stand out from the wall.
  posts: PORTALS.flatMap((c) => [-1, 1].map((e): Pole => { const [x, z] = at(HALL, c + e * (GATE.half + 0.46), 0.25); return { x, z, r: 0.45 } })),
  lamps: [...ARMS.map((u) => ({ u, w: ARM.out + 0.14, high: ARM.v + 0.3, power: 0.42, reach: 13 })), ...PORTALS.map((u) => ({ u, w: -0.7, high: 3.3, power: 0.35, reach: 8 }))].map(({ u, w, high, ...l }) => { const [x, z] = at(HALL, u, w); return { x, z, high, ...l, tone: [1, 0.8, 0.54] } }),
  // The arms over the doors are of a warmer stone than those on the towers.
  ...bears((s, ground) => { hall(s, ground, COURT); spires(s) }, (y) => (y - BASE < 9 ? 'sandstone' : 'granite')),
}
const lamps = (list: { x: number; z: number; y: number }[], foot: number): Thing['lamps'] => list.map(({ x, z, y }) => ({ x, z, high: y - foot, power: 0.4, reach: 12, tone: [1, 0.8, 0.54] }))
const old: Thing = { name: 'Torre de los Lujanes', holes: [], posts: [], room: [...walled(TORRE, TOWER), ...walled(TORRE, HOUSE), ...walled(LUJAN, LEFT), ...walled(LUJAN, RIGHT)], lamps: [...lamps(flames().slice(0, 2), MIDDLE), ...lamps(flames().slice(2), LOW)], ...bears(lujanes, () => 'weathered') }
const palace: Thing = { name: 'Casa de Cisneros', holes: [], posts: [-1, 1].map((e): Pole => { const [x, z] = at(CISNEROS, WING[0][0] + 4.46 + e * 1.6, 0.6); return { x, z, r: 0.4 } }), room: [...walled(CISNEROS, CORNER), ...walled(CISNEROS, WING)], lamps: lamps(fires(), FOOT), ...bears(cisneros, () => 'weathered') }
export const villa: Thing[] = [{ ...townHall, leafy: baskets }, old, palace, admiral, poles]
