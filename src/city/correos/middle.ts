/** The middle of the front on the Puerta del Sol: barred windows and blind tablets between grooved piers, the arched door under the head of Hercules, four brackets with lions, the long balcony of scrolled iron, three tall windows, the gable with the arms of the king. */
import { small } from '../../core/small'
import { block, both, carve, moulding, shelf, stack, teeth } from '../canalejas/plan'
import { dragged, portal } from '../cibeles/masonry'
import { curl } from '../cortes/plan'
import { lid, run } from '../espana/mould'
import type { Opening } from '../jeronimos/gothic'
import { wall } from '../laredo/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { garland } from './fronts'
import { AXIS, BACKWARD, MIDDLE } from './places'
import { ASHLAR, barred, BEAM, CORNICE, DOWN, FLOOR, frame, GRANITE, GROUND, hanging, IRON, JOINT, MAIN, PLINTH, scrolls, side, STONE, STRING, tall } from './plan'

const [A, B] = MIDDLE
export const DOOR: Opening = { c: AXIS, foot: DOWN, from: 14.25, r: 1.5, rise: 1.5 }, THREE = [29.6, AXIS, 37.7] as const, BRACKETS = [27.85, 31.3, 36, 39.45] as const
/** The gable: how wide to a side, its foot, its tip. */
export const GABLE = { half: 7.05, foot: CORNICE[1], top: 28.66 } as const
/** Poles for flags on the balcony: where, and how high they reach. */
export const POLES = [32.1, 33.65, 35.2] as const, TIP = { v: 24.4, w: 1.5 }

const line = (s: Shape, a: Spot, b: Spot, w: number, wide = 0.035) => s.bar([a[0], a[1], w], [b[0], b[1], w], wide, 0.006, JOINT, [0, 0, 1])
function door(s: Shape, low: number) {
  portal(s, AXIS, low + 0.04, DOOR.from, DOOR.r, DOOR.rise, -0.62, IRON, 0.3); s.box(AXIS - 1.5, DOWN, -0.7, AXIS + 1.5, low + 0.04, 0.12, GRANITE, 'kb')
  // The joints of the stones about its arch.
  const at = (a: number, r: number): Spot => [AXIS + Math.cos(a) * r, DOOR.from + Math.sin(a) * r]; for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI, far = Math.min(2.42, 1.74 / Math.max(Math.abs(Math.cos(a)), 0.01), 2.1 / Math.max(Math.sin(a), 0.01)); if (i !== 5) line(s, at(a, 1.5), at(a, far), 0.004) }
  carve(s, 'hercules', AXIS, 16.66, 0.02, 0.98)
}
/** Between two piers: a barred window, a blind tablet on two drops, a flat arch of stones over it. */
function bay(s: Shape, c: number) {
  barred(s, c, 0); const [v0, v1] = [14.92, 16.02]; frame(s, [c - 0.62, c + 0.62, v0, v1], 0.1, 0, 0.05); block(s, c - 0.72, c + 0.72, v0 - 0.1, v0, 0.05, STONE); both((e) => teeth(s, c + e * 0.55 - 0.17, c + e * 0.55 + 0.17, v0 - 0.25, v0 - 0.1, 0, 0.07, 0.11, STONE))
  const far = 1.35, hub = 11.2; for (const t of [-1, -0.72, -0.44, -0.16, 0.16, 0.44, 0.72, 1]) { const u = (v: number) => c + t * far * ((v - hub) / (17.1 - hub)); line(s, [u(16.36), 16.36], [u(17.18), 17.18], 0.004) }
  s.flat([[c - 0.16, 16.36, 0.02], [c + 0.16, 16.36, 0.02], [c + 0.22, 17.2, 0.16], [c - 0.22, 17.2, 0.16]], STONE); block(s, c - 1, c + 1, 16.3, 16.36, 0.03, STONE)
}
/** A bracket that rolls out under the balcony, a lion on it with a ring in its jaws, drops under its foot. */
function bracket(s: Shape, c: number) {
  curl(s, c, 17.92, 2.42, 0.98, 0.72, 0, STONE); block(s, c - 0.42, c + 0.42, 15.4, 15.52, 0.2, STONE); if (!small) for (const e of [-1, 0, 1]) s.lathe([[0, 15.22], [0.05, 15.26], [0.04, 15.4]], 5, STONE, c + e * 0.24, 0.12)
  carve(s, 'lionhead', c, 16.9, 0.46, 0.66); const ring: P3[] = Array.from({ length: small ? 7 : 11 }, (_, i): P3 => { const a = (i / (small ? 6 : 10)) * Math.PI * 2; return [c + Math.sin(a) * 0.19, 16.3 + Math.cos(a) * 0.26, 0.98 - Math.cos(a) * 0.05] }); s.tube(ring, 0.03, STONE, 4)
}
/** The edge of the balcony: straight over the brackets, bowed between the two in the middle. */
const edge = (out: number): Spot[] => { const n = small ? 6 : 12; return [[A - 0.02, 0], [A - 0.02, out], ...Array.from({ length: n + 1 }, (_, i): Spot => { const t = i / n; return [31 + t * 5.3, out + Math.sin(t * Math.PI) ** 2 * 0.3] }), [B + 0.02, out], [B + 0.02, 0]] }
function balcony(s: Shape) {
  run(s, edge(0.98), [[-0.5, 17.86], [-0.2, 17.9], [-0.12, 18.02], [0, 18.06], [0, FLOOR - 0.04], [-0.03, FLOOR], [-0.12, FLOOR]], STONE, false); lid(s, edge(0.9), FLOOR, STONE); lid(s, edge(0.5), 17.87, STONE, true); scrolls(s, edge(0.9), FLOOR, 1, 0.46)
  for (const u of POLES) { s.lathe([[0.075, FLOOR], [0.06, 19.6]], 6, IRON, u, TIP.w - 0.34).tube([[u, FLOOR + 0.4, TIP.w - 0.34], [u, TIP.v, TIP.w]], [0.045, 0.028], IRON, small ? 4 : 6); s.lathe([[0, TIP.v - 0.02], [0.06, TIP.v + 0.05], [0, TIP.v + 0.18]], 6, IRON, u, TIP.w) }
}
function gable(s: Shape) {
  const { half, foot, top } = GABLE, back = -0.34, out = 0.66, tip = top - 0.5, slope: Spot[] = [[AXIS - half, foot - 0.02], [AXIS, tip], [AXIS + half, foot - 0.02]]
  s.flat([[AXIS - half + 0.4, foot - 0.02, back], [AXIS + half - 0.4, foot - 0.02, back], [AXIS, tip, back]], ASHLAR); s.flat([[AXIS - half + 0.3, foot - 0.01, back], [AXIS - half + 0.3, foot - 0.01, 0.62], [AXIS + half - 0.3, foot - 0.01, 0.62], [AXIS + half - 0.3, foot - 0.01, back]], STONE)
  dragged(s, slope, [[-0.02, back], [-0.02, 0.12], [0.1, 0.16], [0.14, 0.44], [0.26, 0.5], [0.32, out], [0.5, out + 0.04], [0.54, -1.4]], STONE); carve(s, 'timpano', AXIS, foot, back + 0.02, 0.93)
}

export function middle(s: Shape, low: (u: number) => number) {
  const [d0, d1] = [AXIS - DOOR.r, AXIS + DOOR.r], windows = [29.575, 37.725]
  wall(s, A, B, DOWN, CORNICE[1], [DOOR], [...windows.map((c) => [c - 0.65, c + 0.65, ...GROUND] as [number, number, number, number]), ...THREE.map((c) => [c - 0.75, c + 0.75, ...MAIN] as [number, number, number, number])], ASHLAR, 0.64)
  for (const [a, b] of [[A, d0], [d1, B]]) { block(s, a, b, DOWN, PLINTH - 0.1, 0.1, GRANITE, 'kb'); block(s, a, b, PLINTH - 0.1, PLINTH, 0.13, GRANITE) }
  for (const [a, b, top] of [[A, 28.6, 17.25], [30.55, d0, DOOR.from], [30.55, 31.9, 17.25]]) for (const e of [0, 1]) { const [p, q] = e ? [2 * AXIS - b, 2 * AXIS - a] : [a, b], from = top > 15 && a > 30 ? DOOR.from : PLINTH; stack(s, p, q, from, top, 0.06, STONE, JOINT, 0.545) }
  for (const c of windows) bay(s, c); door(s, low(AXIS)); for (const c of BRACKETS) bracket(s, c)
  shelf(s, A, B, [STRING[0] + 0.25, STRING[1]], 0.3, STONE); balcony(s); for (const c of THREE) { tall(s, c, 0, false); hanging(s, c, 0); garland(s, c) }
  for (const [a, b] of [[A, 28.1], [31.1, 32.1], [35.2, 36.2], [39.2, B]]) block(s, a, b, STRING[1], BEAM[0], 0.05, ASHLAR, 'ktb')
  shelf(s, A, B, BEAM, 0.14, STONE); moulding(s, A - 0.25, B + 0.25, [[0, CORNICE[0] - 0.02], [0.28, CORNICE[0]], [0.31, CORNICE[0] + 0.2], [0.53, CORNICE[0] + 0.27], [0.62, CORNICE[0] + 0.6], [0.66, CORNICE[1] - 0.02], [-0.4, CORNICE[1]]], STONE); gable(s)
  for (const e of [-1, 1] as const) side(s, e > 0 ? B : A, DOWN, CORNICE[1], -BACKWARD - 0.05, 0, e, STONE)
}
