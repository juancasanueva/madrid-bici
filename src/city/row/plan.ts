/** What three houses in a row on the Calle de Alcalá are made of, and the small pieces their fronts share: the old customs house, built from 1761 to 1769 to plans of Francisco Sabatini; the Real Academia de Bellas Artes de San Fernando, a palace of the family Goyeneche that Diego de Villanueva made plain for it in 1774; the Casino de Madrid, opened in 1910. Widths are those of the land register, the rest was read from photographs; heights count over the pavement before each of them. */
import { small } from '../../core/small'
import { whorl } from '../armeria/iron'
import { Carver } from '../cibeles/masonry'
import { along, coin, curl, quad, teeth } from '../cortes/plan'
import { ledge } from '../jose/plan'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { framed, glazed, grille, plain, reveal } from '../oriente/opera/plan'
import { paint, type Paint, type Shape } from '../shape'
export { along, coin, curl, glazed, grille, ledge, plain, quad, reveal, teeth }

/** Grey granite of the customs house in blocks, smooth, its joints; brick with pale joints and plain white mouldings over it. */
export const GRANITE = lit(paint([0.4, 0.385, 0.35], 'stone', { rough: 0.84 })), BLOCKS = lit(paint([0.4, 0.385, 0.35], 'blocks', { rough: 0.85 })), JOINT = lit(paint([0.17, 0.16, 0.142], 'plain', { rough: 0.92 })), BRICK = lit(paint([0.3, 0.136, 0.088], 'brick', { rough: 0.88 })), LIME = lit(paint([0.56, 0.535, 0.48], 'stone', { rough: 0.82 }))
/** Pale ashlar of the academy, its darker foot, the white plaster of what was built on top later. */
export const ASHLAR = lit(paint([0.53, 0.485, 0.4], 'blocks', { rough: 0.84 })), EVEN = lit(paint([0.55, 0.505, 0.42], 'stone', { rough: 0.82 })), FOOTED = lit(paint([0.445, 0.41, 0.345], 'blocks', { rough: 0.86 })), SEAMS = lit(paint([0.22, 0.19, 0.145], 'plain', { rough: 0.92 })), CHALK = lit(paint([0.68, 0.665, 0.63], 'plain', { rough: 0.86 })), HOLLOW = lit(paint([0.45, 0.42, 0.37], 'plain', { rough: 0.9, shade: 0.2 }))
/** Cream limestone of the Casino, in courses, smooth, in the shade; the whiter stone of its foot. */
export const COURSES = lit(paint([0.59, 0.54, 0.445], 'blocks', { rough: 0.8 })), CREAM = lit(paint([0.625, 0.578, 0.485], 'stone', { rough: 0.78 })), SHADED = lit(paint([0.43, 0.39, 0.315], 'stone', { rough: 0.86, shade: 0.3 })), SLIT = lit(paint([0.27, 0.235, 0.175], 'plain', { rough: 0.92 })), MARBLE = lit(paint([0.64, 0.61, 0.55], 'stone', { rough: 0.6 }))
export const IRON = paint([0.016, 0.018, 0.018], 'plain', { rough: 0.45, metal: 0.35 }), BLACK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.7 }), RED = paint([0.105, 0.022, 0.018], 'plain', { rough: 0.5 }), SASH = paint([0.6, 0.585, 0.54], 'plain', { rough: 0.5 }), GREEN = paint([0.011, 0.018, 0.015], 'plain', { rough: 0.5 }), PANEL = paint([0.017, 0.027, 0.022], 'plain', { rough: 0.48 })
export const TILE = paint([0.36, 0.17, 0.105], 'tile', { rough: 0.85 }), SLATE = paint([0.1, 0.106, 0.112], 'slate', { rough: 0.72 }), LEAD = paint([0.15, 0.157, 0.165], 'plain', { rough: 0.6, metal: 0.2 }), DECK = paint([0.4, 0.385, 0.35], 'plain', { rough: 0.94 }), AWNING = paint([0.27, 0.012, 0.026], 'cloth', { rough: 0.9 }), FLAME = paint([1, 0.66, 0.32], 'lamp', { glow: 3 }), GLOBE = paint([1, 0.86, 0.62], 'lamp', { glow: 2 })

export type Hole = readonly [half: number, sill: number, head: number]
export type Forged = (u: number, v: number, w: number) => void
/** What is carved on them. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
export const fine = (n: number) => (small ? Math.max(4, Math.round(n / 2)) : n)
/** A block against the wall, whichever way round its ends are told. */
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint, skip = 'k', from = 0) => s.box(Math.min(u0, u1), v0, from, Math.max(u0, u1), v1, w, what, skip)
export const holed = (c: number, [half, a, b]: Hole): number[] => [c - half, c + half, a, b]

let count = 0
/** A number of its own for every window: whether there are curtains, whether somebody is at home. */
export const own = () => (count++ * 0.618) % 1
/** Glass with pale curtains drawn to both sides and a light behind them in the evening: numbers the shader of stone reads that from. */
export const DRAPED = [0.427, 0.566, 0.152, 0.445, 0.013, 0.583]
/** A window of wood deep in the wall, the sides of its opening. */
export function window(s: Shape, c: number, hole: Hole, side: Paint, wood: Paint, deep = 0.3, rows = [0.68], cols = 2) { const h = holed(c, hole); reveal(s, h, 0, deep, side); glazed(s, h, -deep, own(), cols, rows, 0.06, wood) }
/** A flat frame round a window, its upper corners stepped out like ears. */
export function eared(s: Shape, c: number, [half, , head]: Hole, foot: number, wide: number, out: number, what: Paint, ear = 0.13) {
  framed(s, [c - half, c + half, foot, head], 0, wide, out, what); if (!small) framed(s, [c - half, c + half, foot, head], out, wide * 0.4, 0.035, what)
  both((e) => block(s, c + e * (half + wide), c + e * (half + wide + ear), head - 0.35, head + wide, out, what))
}

/** Where a course of stones from v0 to v1 is interrupted: windows, and arches that narrow with every course; true: a ring of stones stands before its edge, the courses run on behind that. */
export type Gap = (v: number) => readonly [number, number, boolean?] | undefined
export const square = (c: number, half: number, v0: number, v1: number): Gap => (v) => (v > v0 && v < v1 ? [c - half, c + half] : undefined)
export const round = (c: number, half: number, spring: number, rise = half, ringed = false): Gap => (v) => { const k = (v - spring) / rise, x = half * Math.sqrt(1 - Math.max(k, 0) ** 2); return k < 1 ? [c - x, c + x, ringed] : undefined }
/** Courses of stone with deep joints between them, along the wall, round its openings. */
export function coursed(s: Shape, u0: number, u1: number, v0: number, v1: number, gaps: Gap[], out: number, high: number, what: Paint, joint = 0.07) {
  const n = Math.max(1, Math.round((v1 - v0) / high / (small ? 2 : 1))), h = (v1 - v0) / n
  for (let i = 0; i < n; i++) {
    const [a, b] = [v0 + i * h, v0 + (i + 1) * h - joint], cuts = gaps.flatMap((g) => { const [p, q] = [g(a + 0.02), g(b - 0.02)]; if (p && q) return p[2] ? [[Math.max(p[0], q[0]), Math.min(p[1], q[1])]] : [[Math.min(p[0], q[0]), Math.max(p[1], q[1])]]; const one = p ?? q; return one && !one[2] ? [[one[0], one[1]]] : [] }).filter(([p, q]) => q > u0 && p < u1).sort((p, q) => p[0] - q[0])
    let from = u0; for (const [p, q] of [...cuts, [u1, u1]]) { if (p - from > 0.05) s.box(from, a, 0, p, b, out, what, 'k'); from = Math.max(from, q) }
  }
}

/** An iron railing before a French window on a slab of stone: upright bars, a post with a knob at either corner. */
export function balcony(s: Shape, c: number, v: number, half: number, out: number, high: number, stone: Paint, gap = 0.13) {
  s.box(c - half - 0.06, v - 0.16, 0, c + half + 0.06, v, out + 0.06, stone, 'k').box(c - half + 0.05, v - 0.3, 0, c + half - 0.05, v - 0.16, out - 0.08, stone, 'kt')
  rail(s, c - half, c + half, v, out, high, gap); both((e) => { const u = c + e * half; for (const y of [v + 0.1, v + high]) s.box(u - 0.02, y - 0.02, 0, u + 0.02, y + 0.02, out, IRON, 'kf'); along(0.02, out - 0.04, gap, (w) => s.box(u - 0.01, v, w - 0.01, u + 0.01, v + high, w + 0.01, IRON, 'tb')); post(s, u, v, out, high) })
}
/** The front of such a railing by itself. */
export function rail(s: Shape, u0: number, u1: number, v: number, w: number, high: number, gap = 0.13) { for (const y of [v + 0.1, v + high]) s.box(u0, y - 0.02, w - 0.022, u1, y + 0.02, w + 0.022, IRON); along(u0, u1, gap, (u) => s.box(u - 0.01, v, w - 0.01, u + 0.01, v + high, w + 0.01, IRON, 'tbk')) }
export const post = (s: Shape, u: number, v: number, w: number, high: number) => s.lathe([[0.03, v], [0.03, v + high + 0.04], [0.015, v + high + 0.1], [0.05, v + high + 0.17], [0.05, v + high + 0.22], [0, v + high + 0.29]], small ? 4 : 6, IRON, u, w)
/** Turned posts of stone under a rail along the wall, whole blocks between them. */
export function balustrade(s: Shape, u0: number, u1: number, v: number, w: number, high: number, what: Paint, blocks: readonly number[], half = 0.3, gap = 0.3) {
  const stops = [u0 - half, ...blocks, u1 + half]; for (const p of blocks) s.box(p - half, v, w - 0.2, p + half, v + high + 0.02, w + 0.2, what, 'b')
  for (let i = 0; i + 1 < stops.length; i++) {
    const [a, b] = [stops[i] + half, stops[i + 1] - half], foot = 0.14, head = 0.17; if (b - a < 0.2) continue
    s.box(a, v, w - 0.15, b, v + foot, w + 0.15, what, 'lrb').box(a, v + high - head, w - 0.16, b, v + high, w + 0.16, what, 'lr'); const k = high - foot - head
    along(a, b, gap, (u) => s.lathe((small ? [[0.055, 0], [0.09, 0.35], [0.05, 1]] : [[0.07, 0], [0.045, 0.1], [0.095, 0.34], [0.05, 0.7], [0.07, 1]]).map(([r, q]) => [r, v + foot + q * k] as const), small ? 4 : 6, what, u, w))
  }
}
/** A pole for a flag, leaning out from a balcony, a knob on its tip. */
export function mast(s: Shape, u: number, [v0, w0]: readonly [number, number], [v1, w1]: readonly [number, number], what: Paint) { s.bar([u, v0, w0], [u, v1, w1], 0.06, 0.06, what, [0, 0, 1]).lathe([[0, v1 - 0.04], [0.08, v1 + 0.04], [0, v1 + 0.14]], 6, what, u, w1) }
/** Curls of stone that climb an arch from both sides, flowers in them: its middle, where it springs, half as wide. */
export function vine(s: Shape, c: number, spring: number, half: number, w: number, what: Paint) {
  both((e) => { for (const [x, y, r, k] of small ? [[0.96, 1.06, 0.3, 1]] : [[0.96, 1.06, 0.33, 1], [1.13, 0.66, 0.2, -1], [0.62, 1.2, 0.2, -1]]) { const [u, v] = [c + e * x * half, spring + y * half]; whorl(s, u, v, w, r, e * k > 0 ? Math.PI : 0, e * k * 1.5, 0.06, what); carve(s, 'flor', u, v, w - 0.02, r * 1.1); if (!small) whorl(s, u + e * r * 0.9, v - r * 1.1, w, r * 0.5, e * k > 0 ? Math.PI / 2 : Math.PI / 2, -e * k * 1.3, 0.04, what) } })
}
