/** The lamps of the bridge, black iron: one lantern high in the middle, two on arms full of scrolls beside it, a crown on every one. */
import { small } from '../../core/small'
import type { Lamp } from '../../light/lamps'
import { lantern, post } from '../oriente/lamps'
import type { P3, Shape } from '../shape'
import type { Halo, Spot } from '../thing'
import { IRON, on } from './concrete'
import { at, LAMPS, OPEN, WALK } from './places'

/** Where they stand along the bridge, on both sides. */
export const PLACES: Spot[] = Array.from({ length: 9 }, (_, i) => LAMPS.from + (i - 4) * LAMPS.apart).flatMap((u): Spot[] => [[u, -LAMPS.w], [u, LAMPS.w]])
/** The foot of the middle lantern and of the others, how far out these hang. */
const TOP = LAMPS.high + 0.1, SIDE = TOP - 0.72, REACH = 0.95

function arm(s: Shape, e: number) {
  const way = (line: Spot[]) => line.map(([u, v]): P3 => [e * u, SIDE + v, 0]), n = small ? 8 : 14
  const roll = (u: number, v: number, r: number, from: number, turns: number) => way(Array.from({ length: n + 1 }, (_, i): Spot => { const t = i / n, a = from + turns * Math.PI * 2 * t, d = r * (1 - t * 0.8); return [u + Math.cos(a) * d, v + Math.sin(a) * d] }))
  s.tube(way([[0.05, 0.02], [0.2, 0.1], [0.4, 0.04], [0.58, -0.16], [0.76, -0.31], [0.9, -0.3], [REACH, -0.2], [REACH, -0.1]]), [0.036, 0.034, 0.032, 0.03, 0.028, 0.027, 0.025, 0.023], IRON, 6)
  s.tube(way([[0.05, -0.24], [0.22, -0.3], [0.42, -0.24], [0.56, -0.16]]), [0.028, 0.026, 0.022, 0.016], IRON, 5)
  // One over the arm, one that hangs from it, one towards the lantern, and the shield in the middle.
  s.tube(roll(0.2, 0.27, 0.14, -Math.PI * 0.5, 1.4), 0.02, IRON, 5).tube(roll(0.27, -0.37, 0.09, Math.PI * 0.5, 1.2), 0.016, IRON, 5).tube(roll(0.7, -0.17, 0.1, -Math.PI * 0.6, 1.3), 0.015, IRON, 5)
  s.lathe([[0, SIDE - 0.22], [0.05, SIDE - 0.2], [0.105, SIDE - 0.1], [0.095, SIDE - 0.02], [0, SIDE]], 8, IRON, e * 0.3, 0, 0.3)
  for (const u of [0.46, 0.6, 0.74]) s.tube(way([[u, -0.1 - (u - 0.46) * 0.75], [u + 0.05, 0 - (u - 0.46) * 0.75], [u + 0.12, 0.02 - (u - 0.46) * 0.75]]), [0.022, 0.016, 0.003], IRON, 4)
  lantern(s, e * REACH, SIDE, 0, 0.92)
}
export function lamps(s: Shape) {
  for (const [u, w] of PLACES) {
    on(s, u, w, 0, WALK)
    post(s, TOP, 0.95)
    // The stout piece of leaves from which the arms go.
    s.lathe([[0.06, SIDE - 0.4], [0.09, SIDE - 0.34], [0.085, SIDE - 0.1], [0.11, SIDE + 0.2], [0.085, SIDE + 0.44], [0.05, SIDE + 0.5]], 10, IRON)
    for (const e of [-1, 1]) arm(s, e)
    lantern(s, 0, TOP, 0)
  }
}
const TONE: Halo['tone'] = [0.62, 0.42, 0.19]
export const HALOS: Halo[] = PLACES.flatMap(([u, w]) => [[0, TOP], [-REACH, SIDE], [REACH, SIDE]].map(([d, v]): Halo => { const [x, z] = at(u + d, w); return { x, y: WALK + v + 0.24, z, r: 0.72, tone: TONE } }))
/** The light of those before and behind the bridge; on it, it is told by over.ts, for on the map of lamps lies the valley. */
export const SOLID: Lamp[] = PLACES.filter(([u]) => u < OPEN[0] - 10 || u > OPEN[1] + 10).map(([u, w]) => { const [x, z] = at(u, w); return { x, z, high: LAMPS.high, power: 0.62, tone: [1, 0.74, 0.45], reach: 20 } })
