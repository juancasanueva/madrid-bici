/** The Puerta de la Independencia of the Retiro and the small square behind it: what they are made of, and the frame they are built in: u to the right as one walks in, w back towards the street. */
import { small } from '../../../core/small'
import { lit } from '../../mayor/arcades'
import { paint, type P3, type Shape } from '../../shape'
import type { Spot } from '../../thing'
import { PARK, walked } from '../places'

export type Ground = (x: number, z: number) => number

/** The piers of the gate are lit from below in the evening, the low walls behind it only by the lamps that stand there. */
const granite = paint([0.42, 0.408, 0.385], 'blocks', { rough: 0.82 }), smooth = paint([0.45, 0.438, 0.415], 'stone', { rough: 0.78 })
export const PIER = { rough: lit(granite), smooth: lit(smooth) } as const
export const GRANITE = granite, SMOOTH = smooth, DARK = paint([0.24, 0.232, 0.218], 'stone', { rough: 0.9, shade: 0.3 }), BRICK = paint([0.36, 0.125, 0.068], 'brick', { rough: 0.85 })
export const WHITE = paint([0.6, 0.59, 0.565], 'stone', { rough: 0.7 }), PEBBLES = paint([0.17, 0.155, 0.135], 'stone', { rough: 0.95, shade: 0.2 })
export const IRON = paint([0.016, 0.018, 0.019], 'plain', { rough: 0.42, metal: 0.5 }), GILT = paint([0.64, 0.43, 0.12], 'plain', { rough: 0.4, metal: 0.4 })
export const WATER = paint([0.045, 0.04, 0.02], 'water', { rough: 0.08 })

/** From here on things are built in the frame of the gate, their heights measured from the ground at a place so many metres in. */
export function inside(s: Shape, ground: Ground, a = 0) { const y = ground(...walked(a, 0)); s.stand(PARK.x, y, PARK.z, PARK.turn); return y }
/** How much higher the ground lies at a place of that frame. */
export const lifted = (ground: Ground, y: number) => (u: number, w: number) => ground(...walked(-w, u)) - y

/** Two scrolls of flat iron back to back, or anything else that is thin and drawn along a line in the plane w. */
export function strap(s: Shape, line: Spot[], w: number, wide: number, what = IRON) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (-(b[1] - a[1]) / l) * wide * 0.5, y = ((b[0] - a[0]) / l) * wide * 0.5
    s.flat([[a[0] - x, a[1] - y, w], [b[0] - x, b[1] - y, w], [b[0] + x, b[1] + y, w], [a[0] + x, a[1] + y, w]], what, true)
  }
}
/** A flat ring. */
export function ring(s: Shape, u: number, v: number, w: number, r: number, wide: number, what = IRON, high = r, n = small ? 6 : 10) {
  const on = (i: number, k: number): P3 => { const a = (i / n) * Math.PI * 2; return [u + Math.cos(a) * (r + k), v + Math.sin(a) * (high + k), w] }
  for (let i = 0; i < n; i++) s.flat([on(i, -wide / 2), on(i, wide / 2), on(i + 1, wide / 2), on(i + 1, -wide / 2)], what, true)
}
/** A flame of gilded iron, two leaves put together crosswise. */
export function flame(s: Shape, u: number, v: number, high: number, w = 0) {
  const half = ([[0.04, 0], [0.12, 0.1], [0.07, 0.2], [0.17, 0.3], [0.1, 0.42], [0.14, 0.51], [0.07, 0.65], [0.08, 0.72], [0, 1]] as const).map(([x, y]) => [x * high, v + y * high] as const)
  for (const across of small ? [false] : [false, true]) {
    const at = (x: number, y: number): P3 => (across ? [u, y, w + x] : [u + x, y, w])
    for (let i = 0; i + 1 < half.length; i++) { const [a, b] = [half[i], half[i + 1]]; s.flat(b[0] ? [at(-a[0], a[1]), at(a[0], a[1]), at(b[0], b[1]), at(-b[0], b[1])] : [at(-a[0], a[1]), at(a[0], a[1]), at(0, b[1])], GILT, true) }
  }
}
/** A bar with three sides from one height to another and a point on it. */
export function rod(s: Shape, u: number, v0: number, v1: number, point: number, r: number, tip = GILT, wide = 1.7) {
  const at = (i: number, v: number, k = r): P3 => { const a = (i / 3) * Math.PI * 2 + 0.5; return [u + Math.cos(a) * k, v, -Math.sin(a) * k] }
  for (let i = 0; i < 3; i++) { s.flat([at(i, v0), at(i + 1, v0), at(i + 1, v1), at(i, v1)], IRON); if (point) s.flat([at(i, v1, r * wide), at(i + 1, v1, r * wide), [u, v1 + point, 0]], tip) }
}
