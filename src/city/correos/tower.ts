/** The clock tower of the Casa de Correos, white and red: its broad foot behind the gable, the square shaft with a dial on every side, four small gables, the cage of iron with its bells and the ball of gold that falls at the turn of the year, the dome, the vane. */
import { small } from '../../core/small'
import { before, block, both, fine, moulding, on, plain } from '../canalejas/plan'
import { dragged } from '../cibeles/masonry'
import { lid, run } from '../espana/mould'
import { from } from '../laredo/places'
import { lit } from '../mayor/arcades'
import { paint, type P3, type Shape } from '../shape'
import { letter } from '../strokes'
import type { Spot } from '../thing'
import { BASE, CAGE, SHAFT, SOL } from './places'
import { BRICK, IRON, LEAD, scrolls, SEAM, WHITE, ZINC } from './plan'

/** The four sides of a block that stands on the front: before, to its right, behind, to its left; each from left to right as one looks at it. */
const sides = ({ u: [a, b], w: [back, front] }: { u: readonly [number, number]; w: readonly [number, number] }) => { const at = (u: number, w: number) => before(SOL, u, w), list: Spot[] = [at(a, front), at(b, front), at(b, back), at(a, back)]; return list.map((p, i) => from(p, list[(i + 1) % 4])) }
export const FOOT_SIDES = sides(BASE), SHAFT_SIDES = sides(SHAFT)
/** On the foot: panels, ledge, the wall on it. On the shaft: a panel, the ledge under the clock, the field of brick about the dial, band, cornice, the small gable. */
export const PANEL = [27.3, 28.35] as const, LEDGE = [29.35, 29.9] as const, DIAL = { v: 34.97, r: 1.06 } as const, FIELD = [33.55, 36.4] as const
const HIGH = [30.55, 31.55] as const, STEP = [32.5, 33.2] as const, BAND = [36.95, 37.3] as const, TOP = [37.7, 38.2] as const, TIP = 39.5, ROOF = 24.9

const FACE = paint([0.085, 0.1, 0.088], 'lamp', { rough: 0.45, glow: 7 }), FIGURE = paint([0.012, 0.016, 0.015], 'plain', { rough: 0.6 }), RIM = lit(paint([0.34, 0.35, 0.34], 'plain', { rough: 0.5, metal: 0.3 })), BRONZE = paint([0.17, 0.185, 0.17], 'plain', { rough: 0.5, metal: 0.5 }), GOLD = paint([0.9, 0.62, 0.2], 'lamp', { glow: 0.5 })

/** A field of brick in a frame of plaster. */
function panel(s: Shape, a: number, b: number, v0: number, v1: number, w = 0) {
  block(s, a, b, v0, v1, w + 0.015, BRICK, 'k', w - 0.05)
  for (const [p, q, y, z] of [[a - 0.14, b + 0.14, v0 - 0.14, v0], [a - 0.14, b + 0.14, v1, v1 + 0.14], [a - 0.14, a, v0, v1], [b, b + 0.14, v0, v1]]) block(s, p, q, y, z, w + 0.06, WHITE, 'k', w - 0.05)
}
/** The wall of the foot: panels beside the gable, a ledge, a low wall with blocks between sunk panels. */
function foot(s: Shape, long: number, front: boolean) {
  plain(s, 0, long, front ? 25.3 : ROOF, LEDGE[1], [], WHITE); if (front) both((e) => { const c = long / 2 + e * 5.02; panel(s, c - 1.15, c + 1.15, ...PANEL) })
  for (const v of [26.1, 27, 28.6]) block(s, 0, long, v, v + 0.02, 0.006, SEAM, 'klr', -0.01)
  moulding(s, 0, long, [[0, LEDGE[0] - 0.02], [0.1, LEDGE[0]], [0.12, LEDGE[0] + 0.14], [0.26, LEDGE[0] + 0.24], [0.3, LEDGE[1] - 0.04], [-0.3, LEDGE[1]]], WHITE, 1, 1, ''); const v = LEDGE[1] - 0.01, top = BASE.top, n = front ? 4 : 3, wide = 1.5, gap = (long - wide * n) / (n - 1)
  block(s, 0, long, v, top - 0.18, -0.06, WHITE, 'klr', -0.5)
  for (let i = 0; i < n; i++) { const a = i * (wide + gap); block(s, a, a + wide, v, top - 0.16, 0.05, WHITE, 'kb', -0.3); block(s, a + 0.2, a + wide - 0.2, v + 0.18, top - 0.36, 0.08, WHITE); if (i + 1 < n) { const [p, q] = [a + wide + 0.14, a + wide + gap - 0.14]; if (!front || i !== 1) block(s, p, q, v + 0.2, top - 0.4, -0.03, BRICK, 'k', -0.1) } block(s, a - 0.05, a + wide + 0.05, top - 0.16, top, 0.12, WHITE, 'k', -0.5) }
  block(s, 0, long, top - 0.17, top - 0.06, 0, WHITE, 'k', -0.5); s.flat([[long, v, -0.5], [0, v, -0.5], [0, top - 0.06, -0.5], [long, top - 0.06, -0.5]], WHITE)
}
/** The dial: a rim of iron, a pale field that is lit at night, twelve numbers, sixty dots, two hands: ten minutes to nine. */
function dial(s: Shape, c: number) {
  const { v, r } = DIAL, n = small ? 20 : 40, z = 0.03, p = (a: number, k: number, w: number): P3 => [c + Math.sin(a) * k, v + Math.cos(a) * k, w], full = (i: number, of = n) => (i / of) * Math.PI * 2
  for (let i = 0; i < n; i++) { const [a, b] = [full(i), full(i + 1)]; s.flat([p(0, 0, z), p(b, r - 0.1, z), p(a, r - 0.1, z)], FACE); for (const [r0, z0, r1, z1] of [[r - 0.1, z, r - 0.08, 0.14], [r - 0.08, 0.14, r + 0.02, 0.19], [r + 0.02, 0.19, r + 0.1, 0.02]]) s.flat([p(a, r0, z0), p(b, r0, z0), p(b, r1, z1), p(a, r1, z1)], RIM) }
  for (let i = 0; i < 12; i++) { const a = full(i, 12), foot = r * 0.62; letter(s, ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i], 0.22, 0.032, FIGURE, (x, y) => { const q = foot + y; return [c + Math.sin(a) * q + Math.cos(a) * x, v + Math.cos(a) * q - Math.sin(a) * x, z + 0.012] }) }
  if (!small) for (let i = 0; i < 60; i++) { const a = full(i, 60); s.bar(p(a, r * 0.845, z + 0.012), p(a, r * 0.875, z + 0.012), i % 5 ? 0.02 : 0.045, 0.004, FIGURE, [0, 0, 1]) }
  for (const [a, k, t] of [[full(50, 60), 0.82, 0.05], [full(8.83, 12), 0.52, 0.075]]) { s.bar(p(a, -0.2, z + 0.03), p(a, r * k, z + 0.03), t, 0.012, FIGURE, [0, 0, 1]); s.bar(p(a, r * k * 0.55, z + 0.035), p(a, r * k * 0.8, z + 0.035), t * 2, 0.008, FIGURE, [0, 0, 1]) }
  s.flat(Array.from({ length: 10 }, (_, i) => p(-full(i, 10), 0.075, z + 0.045)), FIGURE)
}
function shaft(s: Shape, long: number, front: boolean) {
  const c = long / 2, v0 = front ? 29.2 : BASE.top - 0.6; plain(s, 0, long, v0, TOP[1], [], WHITE)
  for (const [a, b] of [[0, 1.02], [long - 1.02, long]]) { const [p, q] = a ? [a, long + 0.05] : [-0.05, b]; for (const [y0, y1, step] of [[v0, STEP[0], 0.52], [STEP[1], BAND[0], 0.52]]) { const n = Math.round((y1 - y0) / step); block(s, p, q, y0, y1, 0.03, SEAM, 'ktb', -0.05); for (let i = 0; i < n; i++) { const h = (y1 - y0) / n; block(s, p, q, y0 + i * h + 0.014, y0 + (i + 1) * h - 0.014, 0.06, WHITE, 'k', -0.05) } } }
  panel(s, c - 1, c + 1, ...HIGH); moulding(s, 0, long, [[0, STEP[0]], [0.1, STEP[0] + 0.02], [0.12, STEP[0] + 0.5], [0.06, STEP[1]], [0, STEP[1] + 0.01]], WHITE, 1, 1, '')
  panel(s, c - 1.2, c + 1.2, ...FIELD); dial(s, c); moulding(s, 0, long, [[0, BAND[0] - 0.02], [0.07, BAND[0]], [0.14, BAND[1] - 0.06], [0, BAND[1]]], WHITE, 1, 1, '')
  moulding(s, 0, long, [[0, TOP[0] - 0.02], [0.2, TOP[0]], [0.24, TOP[0] + 0.16], [0.46, TOP[0] + 0.26], [0.5, TOP[1]], [-0.2, TOP[1] + 0.06]], WHITE, 1, 1, '')
  // The small gable, its roof of zinc that runs back to the cage.
  const half = 1.95, slope: Spot[] = [[c - half, TOP[1]], [c, TIP - 0.24], [c + half, TOP[1]]]; s.flat([[c - half, TOP[1], 0.06], [c + half, TOP[1], 0.06], [c, TIP - 0.24, 0.06]], BRICK, true); dragged(s, slope, [[-0.1, 0.02], [-0.1, 0.2], [0.06, 0.28], [0.1, 0.48], [0.22, 0.52], [0.25, -1]], WHITE, false)
  both((e) => s.flat(e > 0 ? [[c, TIP - 0.02, 0.4], [c + half, TOP[1] + 0.2, 0.4], [c + half, TOP[1] + 0.2, -1.4], [c, TIP - 0.02, -1.4]] : [[c, TIP - 0.02, 0.4], [c, TIP - 0.02, -1.4], [c - half, TOP[1] + 0.2, -1.4], [c - half, TOP[1] + 0.2, 0.4]], ZINC))
}
/** One bell, and the arm it hangs from. */
const bell = (s: Shape, u: number, w: number, v: number, r: number) => s.lathe([[r, v], [r * 0.97, v + r * 0.1], [r * 0.72, v + r * 0.45], [r * 0.58, v + r * 1.15], [r * 0.5, v + r * 1.42], [r * 0.22, v + r * 1.55], [r * 0.12, v + r * 1.8]], fine(14), BRONZE, u, w).lathe([[0, v + r * 0.1], [r * 0.95, v + 0.02]], fine(14), IRON, u, w)
function cage(s: Shape) {
  const { u, w, r, floor } = CAGE, eaves = 42.05, corner = (i: number, k: number = r): Spot => { const a = ((i + 0.5) / 8) * Math.PI * 2; return [u + Math.sin(a) * k, w + Math.cos(a) * k] }, ring = (k: number): Spot[] => Array.from({ length: 8 }, (_, i) => corner(i, k)), down = floor - 0.25
  s.flat(ring(r + 0.25).map(([x, z]): P3 => [x, floor + 0.02, z]), ZINC); run(s, ring(r + 0.25), [[0.5, down - 0.3], [0, floor], [-0.02, floor + 0.02]], ZINC)
  for (let i = 0; i < 8; i++) { const [x, z] = corner(i); s.lathe([[0.13, down], [0.13, floor + 0.5], [0.085, floor + 0.58], [0.075, eaves - 0.5], [0.12, eaves - 0.42], [0.09, eaves - 0.34], [0.14, eaves - 0.2]], fine(10), IRON, x, z) }
  for (const k of [0, 1, 2, 4, 5, 6, 7]) scrolls(s, [corner(k, r - 0.02), corner(k + 1, r - 0.02)], floor + 0.05, 1, 0.42)
  run(s, ring(r), [[-0.16, eaves - 0.3], [0.1, eaves - 0.28], [0.12, eaves - 0.1], [0.26, eaves - 0.02], [0.28, eaves + 0.08], [0.1, eaves + 0.1]], IRON); lid(s, ring(r), eaves - 0.28, IRON, true); if (!small) for (let i = 0; i < 8; i++) for (let k = 0; k < 7; k++) { const [[a, b], [c, d]] = [corner(i, r + 0.24), corner(i + 1, r + 0.24)], t = (k + 0.5) / 7; s.lathe([[0, eaves + 0.06], [0.09, eaves + 0.14], [0.04, eaves + 0.26], [0, eaves + 0.3]], 4, IRON, a + (c - a) * t, b + (d - b) * t) }
  // The dome: eight curved faces of lead scales with a rib between them.
  const bow: Spot[] = [[r + 0.02, eaves + 0.08], [r + 0.02, eaves + 0.6], ...(small ? [28, 58, 85] : [16, 32, 47, 61, 74, 85]).map((d): Spot => [(r + 0.02) * Math.cos((d * Math.PI) / 180), eaves + 0.6 + (CAGE.top - eaves - 0.6) * Math.sin((d * Math.PI) / 180)])]
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2, b = a + Math.PI / 4, at = (t: number, k: number, v: number): P3 => [u + Math.sin(t) * k, v, w + Math.cos(t) * k]; for (let j = 0; j + 1 < bow.length; j++) s.flat([at(a, ...bow[j]), at(b, ...bow[j]), at(b, ...bow[j + 1]), at(a, ...bow[j + 1])], LEAD); s.tube(bow.map(([k, v]) => at(a, k + 0.015, v)), 0.035, IRON, 4) }
  const t = CAGE.top; s.lathe([[0.3, t - 0.06], [0.28, t + 0.06], [0.1, t + 0.14], [0.09, t + 0.28], [0.2, t + 0.36], [0.2, t + 0.5], [0.08, t + 0.6], [0.05, t + 0.72], [0.02, t + 2.6]], fine(10), IRON, u, w).lathe([[0, t + 2.55], [0.06, t + 2.62], [0, t + 2.7]], 6, IRON, u, w)
  const hoop = Array.from({ length: fine(16) + 1 }, (_, i): P3 => { const a = (i / fine(16)) * Math.PI * 2; return [u + Math.sin(a) * 0.42, t + 1, w + Math.cos(a) * 0.42] }); s.tube(hoop, 0.018, IRON, 4).bar([u - 0.42, t + 1, w], [u + 0.42, t + 1, w], 0.02, 0.02, IRON).bar([u, t + 1, w - 0.42], [u, t + 1, w + 0.42], 0.02, 0.02, IRON); s.flat([[u, t + 1.7, w], [u + 0.34, t + 1.8, w], [u + 0.28, t + 1.68, w], [u + 0.34, t + 1.56, w]], IRON, true)
  // The ball of gold, two bells to the left and one behind on arms that end in points.
  s.lathe(Array.from({ length: 7 }, (_, i): Spot => { const a = (i / 6) * Math.PI; return [Math.sin(a) * 0.34, 41 - Math.cos(a) * 0.34] }), fine(12), GOLD, u, w).lathe([[0.02, 41.3], [0.02, eaves - 0.28]], 4, IRON, u, w)
  for (const [x, z, k] of [[u - 1.2, w + r + 0.1, 0.42], [u + 0.15, w + r + 0.1, 0.46], [u + r + 0.15, w - 0.7, 0.4]] as const) { bell(s, x, z, 39.45, k); s.bar([x, 39.45 + k * 1.8, z + (z > w ? 0.5 : 0)], [z > w ? x : u + 0.9, 39.45 + k * 1.8, w + (z > w ? 1 : -0.7)], 0.05, 0.06, IRON) }
  s.bar([u - 2.3, 40.28, w + r + 0.1], [u + 1.9, 40.28, w + r + 0.1], 0.05, 0.07, IRON); for (const e of [-2.3, 1.9]) s.bar([u + e, 40.28, w + r + 0.1], [u + e * 1.13, 40.28, w + r + 0.1], 0.02, 0.02, IRON)
  for (const a of [u - 2.1, u + 2.1]) s.lathe([[0.06, TOP[1]], [0.05, 40.1], [0.09, 40.2], [0.02, 40.5], [0, 40.8]], 5, IRON, a, w + 2.1)
}

export function tower(s: Shape) {
  FOOT_SIDES.forEach((face, i) => on(s, face, 0, (f) => foot(f, face.long, !i))); SHAFT_SIDES.forEach((face, i) => on(s, face, 0, (f) => shaft(f, face.long, !i)))
  on(s, SOL, 0, (f) => { const { u: [a, b], w: [back, front] } = BASE; lid(f, [[a, front], [b, front], [b, back], [a, back]], LEDGE[1] + 0.08, ZINC); const { u: [c, d], w: [e, g] } = SHAFT; lid(f, [[c - 0.45, g + 0.45], [d + 0.45, g + 0.45], [d + 0.45, e - 0.45], [c - 0.45, e - 0.45]], TOP[1] + 0.05, ZINC); cage(f) })
}
