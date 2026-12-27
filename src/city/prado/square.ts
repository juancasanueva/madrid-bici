/** What stands about the fountain of Neptune: shrubs clipped round and white flagpoles in the ring of flowers, three tall yews behind it, and lamps with six arms on the islands. */
import { small } from '../../core/small'
import type { Lamp } from '../../light/lamps'
import { HIGH as MAST, mast } from '../cibeles/square'
import { clipped, leaf, YEW } from '../leafy'
import { paint } from '../shape'
import type { Thing } from '../thing'
import { about, BALL, BALLS, COLUMNS, MASTS, POLES, RING } from './places'

type Ground = (x: number, z: number) => number
const WHITE = paint([0.64, 0.64, 0.62], 'plain', { rough: 0.35, metal: 0.1 })
const BOX = leaf([0.05, 0.09, 0.028], 0.55)
export const HIGH = { pole: 9.4, ball: 2.4, column: 6.2 } as const
const ON = (RING[0] + RING[1]) / 2, balls = BALLS.map((a) => about(ON, a)), poles = POLES.map((a) => about(ON, a))

/** The section of a ball that has sunk a little: shares of its reach and of its height. */
const RINGS = small ? 9 : 15, ROUND = Array.from({ length: RINGS }, (_, i): [number, number] => { const a = -0.62 + (i / (RINGS - 1)) * (Math.PI / 2 + 0.62); return [Math.max(Math.cos(a) ** 0.86, 0.01), (Math.sin(a) + 0.581) / 1.581] })

export const square: Thing = {
  name: 'about the fountain of Neptune', holes: [],
  posts: [...MASTS.map(([x, z]) => ({ x, z, r: 0.3 })), ...COLUMNS.map(([x, z]) => ({ x, z, r: 1.1 })), ...balls.map(([x, z]) => ({ x, z, r: BALL }))],
  room: [...MASTS.map(([x, z]) => ({ x, z, r: 1.2 })), ...COLUMNS.map(([x, z]) => ({ x, z, r: 1.6 })), ...poles.map(([x, z]) => ({ x, z, r: 0.5 }))],
  lamps: MASTS.map(([x, z]): Lamp => ({ x, z, high: MAST.mast - 1, power: 1.5, tone: [1, 0.86, 0.66], reach: 30 })),
  build(s, ground) {
    MASTS.forEach(([x, z], i) => { s.stand(x, ground(x, z), z, i * 0.9); mast(s) })
    for (const [x, z] of poles) s.stand(x, ground(x, z), z).lathe([[0.13, -0.2], [0.13, 0.1], [0.085, 0.14], [0.08, 1.4], [0.05, HIGH.pole], [0.07, HIGH.pole + 0.03], [0.07, HIGH.pole + 0.09], [0, HIGH.pole + 0.12]], small ? 8 : 12, WHITE)
  },
  leafy(s, ground) {
    // Cut round like a ball that has sunk into the flowers.
    balls.forEach(([x, z], i) => { const k = 0.95 + 0.09 * Math.sin(i * 4.1), h = HIGH.ball * k; clipped(s, x, z, ground(x, z), ROUND.map(([r, y]): [number, number] => [r * BALL * (0.96 + 0.05 * Math.cos(i * 2.7)), y * h]), BOX, { n: small ? 22 : 40 }) })
    COLUMNS.forEach(([x, z], i) => { const h = HIGH.column * (0.96 + 0.05 * i); clipped(s, x, z, ground(x, z), [[1, 0], [1.12, 0.5], [1.12, 2], [1.06, 3.6], [0.98, h - 0.75], [0.84, h - 0.3], [0.5, h - 0.05], [0.01, h]], YEW) })
  },
}
export const shining = (ground: Ground): Thing['halos'] => MASTS.map(([x, z]) => ({ x, z, y: ground(x, z) + MAST.mast - 0.2, r: 1.9, tone: [1, 0.86, 0.66] }))
