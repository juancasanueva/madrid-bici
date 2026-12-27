/** The Banco de España, 1891 and later: where its fronts run, how high its storeys go, and the pieces all of them are made of. Its corners are those of the land register, its measures were read from photographs. */
import { small } from '../../../core/small'
import { opened, own, street } from '../../espana/houses/plan'
import { lit } from '../../mayor/arcades'
import { balusters, column, entablature, moulding, plain, type Wall } from '../../oriente/opera/plan'
import type { Figure } from '../../oriente/figures'
import { paint, type Paint, type Shape } from '../../shape'
import type { Spot } from '../../thing'
import { Carver, dragged } from '../masonry'
import { bent, leaves } from '../palace/plan'

/** What all heights are counted from: the pavement before the door at the corner of the square. The same as FOOT in tools/city/marks.py. */
export const FOOT = 2.1
/** Top of the foot of granite; the first cornice from, to; the second one; the great one; the parapet; the ridge of the slate roof. */
export const BASE = 1.3, FIRST = 6.2, FLOOR = 7.3, SECOND = 12.2, UPPER = 13.65, EAVES = 16.9, TOP = 19.35, PARAPET = 20.65, RIDGE = 23.4
/** From the south-west round, left to right as seen from outside. */
export const HULL: Spot[] = [[594.5, 42.9], [601.2, 50.2], [652.4, 60.9], [658.8, 64.6], [695.1, 72.5], [729.6, -84.4], [720.8, -92.9], [667.9, -82.2], [643.65, -75.87], [590.3, -60.9], [587.7, -62.7], [578.6, -50.1], [581.1, -48.5], [581.1, -31], [582.6, -31]]
export const WALLS: Wall[] = street(HULL, true)

/** A stretch of a front: bays with arches, plain bays in the side streets, a pavilion with loggias, the great one in the middle, a corner with its tall window, bare wall. by: how far it stands out. */
export interface Part { kind: 'arches' | 'quiet' | 'pavilion' | 'middle' | 'corner' | 'bare'; from: number; to: number; by: number; many: number }
const RETURN = 3.8, PAVILION = 12
const part = (kind: Part['kind'], from: number, to: number, many = 1, by = 0): Part => ({ kind, from, to, by, many })
const long = WALLS.map((w) => w.long)
/** One list for every side of the hull. */
export const PARTS: Part[][] = [
  [part('bare', 0, long[0])], [part('quiet', 0, long[1], 12)], [part('bare', 0, long[2])], [part('quiet', 0, long[3], 8)],
  // Paseo del Prado, the corner of the square, the Calle de Alcalá in three pieces, the corner in the west.
  (([a, b]) => [part('bare', 0, RETURN), part('pavilion', RETURN, RETURN + PAVILION, 1, 0.6), part('arches', RETURN + PAVILION, a, 13), part('middle', a, b, 1, 0.9), part('arches', b, long[4] - RETURN - PAVILION, 13), part('pavilion', long[4] - RETURN - PAVILION, long[4] - RETURN, 1, 0.6), part('bare', long[4] - RETURN, long[4])])([long[4] / 2 - 12.5, long[4] / 2 + 12.5]),
  [part('corner', 0, long[5])],
  [part('bare', 0, RETURN), part('pavilion', RETURN, RETURN + PAVILION, 1, 0.6), part('arches', RETURN + PAVILION, long[6], 9)], [part('middle', 0, long[7], 1, 0.9)], [part('arches', 0, long[8] - RETURN - PAVILION, 9), part('pavilion', long[8] - RETURN - PAVILION, long[8] - RETURN, 1, 0.6), part('bare', long[8] - RETURN, long[8])],
  [part('bare', 0, long[9])], [part('corner', 0, long[10])], [part('bare', 0, long[11])],
  [part('bare', 0, RETURN), part('pavilion', RETURN, RETURN + PAVILION, 1, 0.4), part('bare', RETURN + PAVILION, long[12])], [part('bare', 0, long[13])], [part('quiet', 0, long[14], 17)],
]

export const STONE = lit(paint([0.525, 0.52, 0.495], 'blocks', { rough: 0.8 })), PALE = lit(paint([0.59, 0.58, 0.55], 'stone', { rough: 0.76 })), GRANITE = lit(paint([0.3, 0.303, 0.303], 'blocks', { rough: 0.8 })), SMOOTH = lit(paint([0.345, 0.348, 0.346], 'stone', { rough: 0.76 }))
export const JOINT = lit(paint([0.17, 0.172, 0.172], 'stone', { rough: 0.85, shade: 0.35 })), STEEL = paint([0.045, 0.05, 0.054], 'plain', { rough: 0.45, metal: 0.3 }), IRON = paint([0.052, 0.056, 0.058], 'plain', { rough: 0.5, metal: 0.35 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.7 })
export const SLATE = paint([0.095, 0.1, 0.112], 'slate', { rough: 0.55 }), LEAD = paint([0.2, 0.21, 0.22], 'plain', { rough: 0.55, metal: 0.25 }), GOLD = paint([0.62, 0.44, 0.13], 'plain', { rough: 0.24, metal: 0.95 }), GLOBE = paint([1, 0.95, 0.86], 'lamp', { glow: 1.4 })

/** What is carved on it. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)

export type Form = readonly (readonly [number, number])[]
/** A moulding along a stretch that stands out `by` metres: it goes round both its ends, back to the wall. */
export function wrapped(s: Shape, u0: number, u1: number, form: Form, what: Paint, by: number) {
  if (!by) return moulding(s, u0, u1, form, what, 0, 0, '')
  moulding(s, u0, u1, form, what, 1, 1, '')
  for (let i = 0; i + 1 < form.length; i++) { const [[a, y0], [b, y1]] = [form[i], form[i + 1]]; s.flat([[u0 - a, y0, -by], [u0 - a, y0, a], [u0 - b, y1, b], [u0 - b, y1, -by]], what).flat([[u1 + a, y0, a], [u1 + a, y0, -by], [u1 + b, y1, -by], [u1 + b, y1, b]], what) }
}
/** The sides of what stands out, from foot to parapet. */
export const cheeks = (s: Shape, u0: number, u1: number, v0: number, v1: number, by: number, what: Paint) => { if (by) s.flat([[u0, v0, -by], [u0, v0, 0], [u0, v1, 0], [u0, v1, -by]], what).flat([[u1, v0, 0], [u1, v0, -by], [u1, v1, -by], [u1, v1, 0]], what) }

/** The three cornices: scrolls of stone under the first, a plain second one, square blocks under the great one. */
export function cornices(s: Shape, { from, to, by, kind }: Part, l = 0, r = 0, skip: [number, number][] = []) {
  const along = (form: Form, what: Paint) => { if (by) wrapped(s, from, to, form, what, by); else moulding(s, from, to, form, what, l, r, '') }, rich = kind !== 'quiet'
  const row = (gap: number, put: (u: number) => void) => { const n = Math.max(1, Math.round((to - from) / (small ? gap * 2.2 : gap))); for (let i = 0; i < n; i++) put(from + ((i + 0.5) * (to - from)) / n) }
  along([[0, FIRST], [0.06, FIRST], [0.06, FIRST + 0.5], [0.16, FIRST + 0.56], [0.2, FIRST + 0.66], [0.62, FIRST + 0.72], [0.66, FIRST + 0.9], [0.76, FLOOR - 0.06], [0.76, FLOOR], [0, FLOOR + 0.02]], SMOOTH)
  if (rich) row(1.02, (u) => s.box(u - 0.13, FIRST + 0.06, 0.04, u + 0.13, FIRST + 0.72, small ? 0.5 : 0.56, SMOOTH, 'kt').box(u - 0.16, FIRST + 0.5, 0.04, u + 0.16, FIRST + 0.72, 0.62, SMOOTH, 'kt'))
  const second: Form = [[0, SECOND], [0.08, SECOND], [0.08, SECOND + 0.36], [0.14, SECOND + 0.42], [0.05, SECOND + 0.45], [0.05, SECOND + 0.85], [0.16, SECOND + 0.92], [0.24, SECOND + 1.02], [0.52, SECOND + 1.08], [0.55, SECOND + 1.24], [0.64, UPPER - 0.06], [0.64, UPPER], [0, UPPER + 0.02]]
  if (skip.length) { let u = from; for (const [a, b] of [...skip, [to, to]]) { if (a > u) { const [first, last] = [u === from, a === to]; moulding(s, u, a, second, PALE, first ? 1 : 0, last ? 1 : 0, 'lr') } u = b } } else along(second, PALE)
  along(entablature(EAVES, TOP, rich ? 1.12 : 0.9), PALE)
  if (rich) row(0.66, (u) => s.box(u - 0.15, EAVES + 1.62, 0.1, u + 0.15, EAVES + 1.96, 0.84, PALE, 'kt'))
}

/** The foot of granite, whatever the street does before it; grooves in the wall over it, where people see them close by. */
export function footing(s: Shape, { from, to, by }: Part, l = 0, r = 0) {
  const form: Form = [[0.34, -6.5], [0.34, -1.2], [0.24, -1.05], [0.24, BASE - 0.42], [0.34, BASE - 0.32], [0.36, BASE - 0.1], [0.2, BASE], [0, BASE + 0.02]]
  if (by) wrapped(s, from, to, form, GRANITE, by); else moulding(s, from, to, form, GRANITE, l, r, '')
}
/** Dark lines between the courses of the granite. */
export const joints = (s: Shape, u0: number, u1: number, v0: number, v1: number, w = 0.006, step = 0.62) => { for (let v = v0; v < v1 - 0.2; v += step * (small ? 2 : 1)) s.flat([[u0, v, w], [u1, v, w], [u1, v + 0.045, w], [u0, v + 0.045, w]], JOINT) }
/** Two sides and a sill of an opening that ends in an arch. */
export const jambs = (s: Shape, [a, b, c, d]: number[], w: number, deep: number, what: Paint) => s.flat([[a, c, w], [a, c, w - deep], [a, d, w - deep], [a, d, w]], what).flat([[b, c, w - deep], [b, c, w], [b, d, w], [b, d, w - deep]], what).flat([[a, c, w], [b, c, w], [b, c, w - deep], [a, c, w - deep]], what)
/** The wall over an arch up to `top`, its underside, and a moulding along it. */
export function overhead(s: Shape, line: Spot[], top: number, w: number, deep: number, what: Paint, rim?: Form, of = PALE) {
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; s.flat([[a[0], a[1], w], [b[0], b[1], w], [b[0], top, w], [a[0], top, w]], what).flat([[a[0], a[1], w - deep], [b[0], b[1], w - deep], [b[0], b[1], w], [a[0], a[1], w]], what) }
  if (rim) dragged(s, line, rim.map(([a, b]) => [a, w + b] as const), of, false)
}
/** A flat pier with a head of leaves only hinted at. */
export function pier(s: Shape, a: number, b: number, v0: number, v1: number, out: number, what = PALE) {
  s.box(a, v0, 0, b, v1 - 0.4, out, what, 'ktb').box(a - 0.05, v0, 0, b + 0.05, v0 + 0.24, out + 0.05, what, 'kb').box(a - 0.03, v1 - 0.46, 0, b + 0.03, v1 - 0.4, out + 0.04, what, 'k').box(a - 0.03, v1 - 0.4, 0, b + 0.03, v1 - 0.12, out + 0.03, what, 'ktb').box(a - 0.09, v1 - 0.12, 0, b + 0.09, v1, out + 0.1, what, 'kt')
}
/** A column on its pedestal before the wall. */
export function standing(s: Shape, u: number, foot: number, v0: number, v1: number, r: number, w: number, head: 'plain' | 'leaves' = 'leaves', what = PALE) {
  s.box(u - r * 1.7, foot, 0, u + r * 1.7, v0 - 0.12, w + r * 1.7, what, 'kbt').box(u - r * 1.95, v0 - 0.12, 0, u + r * 1.95, v0, w + r * 1.95, what, 'k'); column(s, u, w, v0, v1, r, small ? 'plain' : head, what, small ? 5 : 9)
  // The lowest third of the shaft is carved.
  if (head === 'leaves' && !small) s.lathe([[r * 1.02, v0 + r], [r * 1.16, v0 + r + 0.1], [r * 1.1, v0 + r + (v1 - v0) * 0.13], [r * 1.18, v0 + r + (v1 - v0) * 0.22], [r * 1.16, v0 + (v1 - v0) * 0.33], [r, v0 + (v1 - v0) * 0.35]], 9, what, u, w, 1, [0.5, 1])
}
/** Low walls or turned posts along the edge of the roof. */
export function parapet(s: Shape, u0: number, u1: number, open: boolean, l = 0, r = 0) {
  if (!open) return moulding(s, u0, u1, [[0.4, TOP], [0.4, PARAPET - 0.2], [0.5, PARAPET - 0.14], [0.52, PARAPET], [-0.1, PARAPET], [-0.1, TOP]], PALE, l, r, 'lr')
  balusters(s, u0, u1, TOP, 0.35, 1.02, PALE, small ? 0.9 : 0.42, small ? 3 : 4)
}
/** A globe of white glass on its rod, as they hang in all the loggias. */
export const globe = (s: Shape, u: number, v: number, w: number, r = 0.17) => { s.lathe([[0.001, v - r], [r * 0.75, v - r * 0.65], [r, v], [r * 0.75, v + r * 0.65], [r * 0.3, v + r * 0.95]], small ? 5 : 8, GLOBE, u, w).lathe([[r * 0.6, v + r * 0.8], [r * 0.75, v + r * 1.3], [r * 0.3, v + r * 1.9], [r * 0.12, v + r * 2]], small ? 4 : 6, IRON, u, w); s.bar([u, v + r * 1.9, w], [u, v + r * 1.9 + 0.55, w], 0.03, 0.03, IRON, [1, 0, 0]) }

/** Three storeys of a bay in the side streets: plain windows in frames of stone. */
export function quiet(s: Shape, { from, to, many }: Part, seed: number, grounds: (u: number) => number) {
  const wide = (to - from) / many, line = Array.from({ length: many }, (_, i) => from + wide * (i + 0.5))
  const low = line.map((c) => [c - 0.8, c + 0.8, 2.6, 5.7]), mid = line.map((c) => [c - 0.75, c + 0.75, 7.95, 11.3]), high = line.flatMap((c) => [-0.72, 0.72].map((d) => [c + d - 0.4, c + d + 0.4, 14.5, 16.2]))
  plain(s, from, to, BASE, FIRST, low, GRANITE); plain(s, from, to, FIRST, SECOND, mid, STONE); plain(s, from, to, SECOND, EAVES, high, STONE)
  low.forEach((h, i) => { opened(s, h, 0.45, own(seed, i), SMOOTH, STEEL, 2, [0.7]); s.box(h[0] - 0.18, h[2] - 0.2, 0, h[1] + 0.18, h[2], 0.2, SMOOTH, 'k') })
  mid.forEach((h, i) => { opened(s, h, 0.45, own(seed + 1, i), PALE, STEEL, 2, [0.72]); s.box(h[0] - 0.2, h[3], 0, h[1] + 0.2, h[3] + 0.24, 0.12, PALE, 'k').box(h[0] - 0.3, h[3] + 0.24, 0, h[1] + 0.3, h[3] + 0.42, 0.32, PALE, 'k').box(h[0] - 0.24, h[2] - 0.65, 0, h[1] + 0.24, h[2], 0.16, PALE, 'kb'); for (const e of [0, 1]) s.box(h[e] - (e ? 0 : 0.2), h[2], 0, h[e] + (e ? 0.2 : 0), h[3], 0.09, PALE, 'ktb') })
  high.forEach((h, i) => { opened(s, h, 0.4, own(seed + 2, i), PALE, STEEL, 1, [0.72]); s.box(h[0] - 0.12, h[2] - 0.18, 0, h[1] + 0.12, h[2], 0.16, PALE, 'k') })
  for (let i = 0; i <= many; i++) { const u = from + wide * i; s.box(Math.max(u - 0.3, from), BASE, 0, Math.min(u + 0.3, to), FIRST, 0.12, SMOOTH, 'ktb').box(Math.max(u - 0.28, from), FLOOR, 0, Math.min(u + 0.28, to), SECOND, 0.1, PALE, 'ktb').box(Math.max(u - 0.26, from), UPPER, 0, Math.min(u + 0.26, to), EAVES, 0.1, PALE, 'ktb').box(Math.max(u - 0.3, from), TOP, 0, Math.min(u + 0.3, to), TOP + 1.02, 0.5, PALE, 'b') }
  line.forEach((c) => { if (grounds(c) < -1.3) grating(s, c, -0.95); parapet(s, c - wide / 2 + 0.3, c + wide / 2 - 0.3, !small) })
}
/** A barred window in the foot of granite. */
export function grating(s: Shape, c: number, v: number, half = 0.62, high = 1.35) {
  s.box(c - half - 0.16, v - 0.14, 0.2, c + half + 0.16, v + high + 0.16, 0.32, SMOOTH, 'k').box(c - half, v, 0.3, c + half, v + high, 0.326, DARK, 'klrtb')
  const n = small ? 3 : 7; for (let i = 0; i < n; i++) { const u = c - half + ((i + 0.5) * half * 2) / n; s.box(u - 0.016, v, 0.33, u + 0.016, v + high, 0.36, IRON, 'ktb') } for (const q of [0.3, 0.7]) s.box(c - half, v + high * q - 0.02, 0.33, c + half, v + high * q + 0.02, 0.37, IRON, 'klr')
}
export { bent, leaves }
