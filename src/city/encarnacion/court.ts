/** The forecourt between the wings: pillars with balls and spiked iron between them, the gate open, a plinth of two ledges and a few steps down to the square; pebbles in panels between paths of slabs. */
import { small } from '../../core/small'
import { along } from '../cortes/plan'
import { lid } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Pole } from '../props'
import { paint, type Shape } from '../shape'
import { fence, type Spot } from '../thing'
import { FOOT, IRON, on, orb, SMOOTH } from './plan'
import { at, LEVEL, PILLARS, PLINTH, RAIL, STEPS } from './places'

const PATH = lit(paint([0.4, 0.37, 0.32], 'stone', { rough: 0.88 })), PEBBLES = lit(paint([0.43, 0.35, 0.245], 'flints', { rough: 0.95 }))
/** How high pillars and bars go; how wide the leaves of the gate are. */
export const HIGH = { pillar: 3.45, rail: 3.62, spike: 4.05 }, LEAF = 1.42
const HALFS = 0.27

/** Bars with points between two places along u, or along w where the gate stands open. */
function bars(s: Shape, a: Spot, b: Spot, foot: number, posts = true) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), at_ = (t: number): Spot => [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l], low = foot + 0.32, sideways = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0])
  for (const v of [low, HIGH.rail]) s.bar([a[0], v, a[1]], [b[0], v, b[1]], sideways ? 0.045 : 0.045, 0.045, IRON)
  along(0, l, 0.135, (t) => { const [u, w] = at_(t), k = 0.0125; s.box(u - k, foot, w - k, u + k, HIGH.spike - 0.12, w + k, IRON, 'tb'); if (!small) s.lathe([[0.012, HIGH.spike - 0.14], [0.028, HIGH.spike - 0.09], [0, HIGH.spike + 0.04]], 4, IRON, u, w) })
  if (posts) for (const t of [l / 3, (2 * l) / 3]) { const [u, w] = at_(t); s.box(u - 0.022, foot - 0.02, w - 0.022, u + 0.022, HIGH.spike, w + 0.022, IRON, 'b') }
}
export function court(s: Shape, ground: (u: number, w: number) => number) {
  on(s, 0, 0)
  // Two ledges under the railing, on both sides of the steps.
  for (const [a, b] of [[-8.42, STEPS[0]], [STEPS[1], 7.52]]) { s.box(a, 0.3, RAIL - 0.42, b, LEVEL + 0.1, RAIL + 0.36, SMOOTH, 'kb').flat([[b, LEVEL - 0.1, RAIL - 0.42], [a, LEVEL - 0.1, RAIL - 0.42], [a, LEVEL + 0.1, RAIL - 0.42], [b, LEVEL + 0.1, RAIL - 0.42]], SMOOTH); s.box(a, 0.2, RAIL, b, LEVEL - 0.13, PLINTH + 0.02, SMOOTH, 'kb') }
  // The steps between them: each lies as high as the way under it where it begins.
  const from = RAIL + 0.25, n = 3, deep = (STEPS[2] - from) / n; for (let i = 0; i < n; i++) { const w = from + i * deep, v = i ? ground(-0.4, w) + 0.02 : LEVEL + 0.015; s.box(STEPS[0], 0.2, i ? w - 0.05 : from - 0.6, STEPS[1], v, w + deep, SMOOTH, 'kb') }
  for (const u of PILLARS) {
    s.box(u - HALFS, 0.6, RAIL - HALFS, u + HALFS, HIGH.pillar - 0.32, RAIL + HALFS, FOOT, 'b').box(u - HALFS - 0.03, LEVEL, RAIL - HALFS - 0.03, u + HALFS + 0.03, LEVEL + 0.26, RAIL + HALFS + 0.03, SMOOTH, 'b')
    // Its head draws in to the ball.
    const v = HIGH.pillar - 0.32, k = [[HALFS + 0.03, v], [HALFS + 0.03, v + 0.06], [HALFS, v + 0.1], [0.17, v + 0.3]]; for (let i = 0; i + 1 < k.length; i++) for (let q = 0; q < 4; q++) { const c = Math.cos((q * Math.PI) / 2), z = Math.sin((q * Math.PI) / 2), p = (e: number, [r, y]: number[]): [number, number, number] => [u + c * e * r - z * r, y, RAIL + z * e * r + c * r]; s.flat([p(-1, k[i]), p(1, k[i]), p(1, k[i + 1]), p(-1, k[i + 1])], SMOOTH) }
    orb(s, u, HIGH.pillar - 0.03, RAIL, 0.25)
  }
  PILLARS.slice(1).forEach((u, i) => { if (i === 2) return; bars(s, [PILLARS[i] + HALFS, RAIL], [u - HALFS, RAIL], LEVEL + 0.1) })
  bars(s, [-8.42, RAIL], [PILLARS[0] - HALFS + 0.02, RAIL], LEVEL + 0.1, false)
  for (const e of [0, 1]) { const u = e ? PILLARS[3] - HALFS - 0.03 : PILLARS[2] + HALFS + 0.03; bars(s, [u, RAIL], [u, RAIL - LEAF], LEVEL + 0.06, false) }
  s.tube([[0.75, ground(0.75, PLINTH + 0.95) - 0.1, PLINTH + 0.8], [0.75, LEVEL + 0.72, PLINTH + 0.8], [0.75, LEVEL + 0.98, RAIL + 0.2], [0.75, LEVEL, RAIL + 0.2]], 0.024, IRON, 6)
  // Slabs from the gate to the porch and along the walls.
  lid(s, [[-8.4, RAIL - 0.4], [7.5, RAIL - 0.4], [7.42, -0.3], [-8.36, -0.3]], LEVEL + 0.006, PEBBLES)
  const y = LEVEL + 0.018, way = (u0: number, w0: number, u1: number, w1: number) => lid(s, [[u0, w1], [u1, w1], [u1, w0], [u0, w0]], y, PATH)
  way(-1.15, 0.9, 0.35, RAIL - 0.4); way(-8.35, -0.2, -5.75, 0.9); way(-5.75, -3.45, 5.75, 0.9); way(5.75, -0.2, 7.4, 0.9); way(-8.38, 0.9, -7.6, RAIL - 0.4); way(6.7, 0.9, 7.45, RAIL - 0.4); for (const w of [5.2, 9.8]) { way(-7.6, w, -1.15, w + 0.45); way(0.35, w, 6.7, w + 0.45) }
}
/** What wheels keep out of: the railing with its pillars and the leaves of the gate. */
export const kept = (): Pole[] => {
  const line = (a: Spot, b: Spot, r: number) => fence([at(...a), at(...b)], r)
  return [...line([-8.2, RAIL], [PILLARS[2], RAIL], 0.3), ...line([PILLARS[3], RAIL], [7.3, RAIL], 0.3), ...line([PILLARS[2] + 0.3, RAIL], [PILLARS[2] + 0.3, RAIL - LEAF], 0.12), ...line([PILLARS[3] - 0.3, RAIL], [PILLARS[3] - 0.3, RAIL - LEAF], 0.12)]
}
