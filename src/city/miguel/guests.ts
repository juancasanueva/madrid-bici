/** The people of the market: where they stand and sit at the counters, where somebody serves them, and who rests on the granite outside. */
import type { Seat } from '../seats'
import { paint, type Shape } from '../shape'
import { turned, type Spot } from '../thing'
import { lit } from './hall'
import { FLOOR, SIDES } from './places'
import { FRONTS, sold, type Kind } from './stalls'

/** How high a stool is, and the ring for the feet. */
export const FOOT = { stool: 0.76, ring: 0.3 }
/** One eats and drinks there, so there are stools; at the others one is served and goes on. */
const EATEN: readonly Kind[] = ['bar', 'coffee', 'tapas', 'rice']
/** So deep are their counters that nobody finds room behind them. */
const DEEP: readonly Kind[] = ['fruit', 'fish']
const odd = (k: number) => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1
/** Metres of counter for one, how far from it one stands, sits and serves, and how high the granite may be to sit on. */
const ROOM = 1.1, STAND = 0.44, SIT = 0.58, SERVE = -0.95, LOW = 0.37, HIGH = 0.61

function counter(): Seat[] {
  return FRONTS.flatMap((f) => Array.from({ length: f.many }, (_, i) => {
    const x = f.half / f.many, mid = -f.half + x * (2 * i + 1), k = f.block * 31 + (f.side + i) * 7, kind = sold(f.block, f.side + i)[1], list: Seat[] = []
    const put = (u: number, w: number, look: number, stands: boolean) => { const [px, pz] = turned(f, mid + u, w); list.push({ x: px, z: pz, high: FLOOR + (stands ? 0 : FOOT.stool), look, of: 'counter', stands, lit: true, with: list, taken: null }) }
    const free = x - (f.end ? 0.1 : 0.4), n = Math.max(1, Math.floor((2 * free) / ROOM)), stools = EATEN.includes(kind)
    for (let j = 0; j < n; j++) { const u = -free + ((j + 0.5 + (odd(k + j) - 0.5) * 0.3) * 2 * free) / n; put(u, (stools ? SIT : STAND) + odd(k + j + 3) * 0.12, f.turn + (odd(k + j + 5) - 0.5) * (stools ? 0.5 : 1.1), !stools) }
    if (!f.end && !DEEP.includes(kind)) put((odd(k + 9) - 0.5) * x * 0.8, SERVE, f.turn + Math.PI + (odd(k + 11) - 0.5) * 0.5, true)
    return list
  }).flat())
}
/** On the edge of the plinth between two columns, where the street lies as far below it as the floor below a chair. */
function rim(ground: (x: number, z: number) => number): Seat[] {
  return SIDES.flatMap((side, i) => side.columns.slice(1).flatMap((to, k) => {
    const from = side.columns[k], list: Seat[] = [], n = Math.floor((to - from - 1.1) / 0.62)
    if (side.doors.includes(k)) return list
    for (let j = 0; j < n; j++) {
      const u = (from + to) / 2 + (j - (n - 1) / 2) * 0.68 + (odd(i * 9 + k * 5 + j) - 0.5) * 0.06, [x, z] = turned(side, u, 0.1), deep = FLOOR - ground(...turned(side, u, 0.7))
      if (deep > LOW && deep < HIGH) list.push({ x, z, high: FLOOR, look: side.turn + Math.PI, of: 'ledge', with: list, taken: null })
    }
    return list
  }))
}
export const guests = (ground: (x: number, z: number) => number): Seat[] => [...counter(), ...rim(ground)]

const STEEL = paint([0.16, 0.15, 0.14], 'plain', { rough: 0.35, metal: 0.7 }), SEAT = lit([0.26, 0.13, 0.06], 0.6), EDGE: Spot[] = [[0.17, FOOT.stool - 0.05], [0.185, FOOT.stool - 0.03], [0.175, FOOT.stool - 0.005], [0, FOOT.stool]]
/** A round seat of wood on a foot of steel, with a ring for the feet. */
export function stools(s: Shape) {
  for (const { x, z, stands, look } of counter()) if (!stands) {
    s.stand(x, FLOOR, z, look).lathe(EDGE, 9, SEAT).lathe([[0.2, 0], [0.19, 0.02], [0.03, 0.035], [0.022, FOOT.stool - 0.05]], 7, STEEL)
    s.tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return [Math.cos(a) * 0.15, FOOT.ring, Math.sin(a) * 0.15] }), 0.011, STEEL, 4)
  }
}
