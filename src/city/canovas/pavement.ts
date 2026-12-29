/** What stands on the pavement before the great hotel: a row of windmill palms, and the tables of its café under dark parasols. */
import { parasol, table } from '../lealtad/terrace'
import { palm } from '../palm'
import { seatsOf } from '../seats'
import { paint } from '../shape'
import type { Spot, Thing } from '../thing'
import { EAST, place } from './hotel/plan'

const on = (u: number, w: number): Spot => { const [x, z] = place(EAST, u, w); return [x, z] }
/** Where the palms stand, along the front from left to right, and how tall each has grown. */
const PALMS: [Spot, number][] = ([[1.4, 4.6], [6.9, 4.2], [12.1, 5.3], [17.2, 4.4], [22, 5.6], [27.2, 4.9], [32.6, 4.3]] as const).map(([u, high]) => [on(u, 9.6), high])
/** The tables, in two rows before the shops, and the parasols between them. */
const TABLES: Spot[] = [6.6, 10, 13.4, 20, 23.4, 26.8].flatMap((u, i) => [on(u, 4.4 + (i % 2) * 0.3), on(u + 1.1, 6.9 - (i % 2) * 0.3)]), SHADES: Spot[] = [8.6, 12, 21.6, 25.2].map((u) => on(u, 5.7))
const CANVAS = paint([0.04, 0.042, 0.046], 'cloth', { rough: 0.85 })

const posts = [...PALMS.map(([[x, z]]) => ({ x, z, r: 0.24 })), ...TABLES.map(([x, z]) => ({ x, z, r: 0.95 })), ...SHADES.map(([x, z]) => ({ x, z, r: 0.34 }))]
export const pavement: Thing = {
  name: 'palms and café before the great hotel', holes: [], posts, room: [...PALMS.map(([[x, z]]) => ({ x, z, r: 1.4 })), ...TABLES.map(([x, z]) => ({ x, z, r: 1.6 })), ...SHADES.map(([x, z]) => ({ x, z, r: 1.9 }))], lamps: [],
  seats: (ground) => TABLES.flatMap(([x, z]) => seatsOf('table', x, ground(x, z), z, x * 1.3 + z)),
  build(s, ground) {
    PALMS.forEach(([[x, z], high], i) => { s.stand(x, ground(x, z), z, i * 1.7); palm(s, high, i * 5 + 2) })
    TABLES.forEach(([x, z]) => { s.stand(x, ground(x, z), z, x * 1.3 + z); table(s) }); SHADES.forEach(([x, z]) => { s.stand(x, ground(x, z), z, EAST.turn); parasol(s, 0, CANVAS) }); s.stand(0, 0, 0)
  },
}
