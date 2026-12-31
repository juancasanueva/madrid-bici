/** The headquarters of the Navy, built as its ministry in the first years of the Gran Vía. How high its storeys go, what it is made of, the small pieces its walls share. Corners are those of the land register, measures were read from photographs; heights count over the pavement before the gate on the Paseo. */
import { small } from '../../core/small'
import { cell, type Opening } from '../almudena/body'
import { Carver, dragged } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { fine } from '../encarnacion/plan'
import { lid, run } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { moulding, pane } from '../oriente/opera/plan'
import { paint, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { FOOT, NAVY } from './places'
export { fine }

export const BASE = FOOT
export const { on, wall } = inside(NAVY, BASE)
/** The ledge over the granite; where the great arches begin and how far up their storey goes; the string over the windows in threes; the foot of the round attic lights; the great cornice; the gallery, its own cornice; the top of the pavilions. */
export const LEDGE = [6.45, 6.88] as const, SPRING = 10.25, ROW = 13.6, STRING = [16.72, 17.05] as const, ATTIC = 23.9, CORNICE = [27.2, 28.8] as const, EAVES = [33.7, 34.2] as const, TOP = 37.9
/** How far the gallery stands before the wall under it, how far the pavilions stand before the bays. */
export const OUT = 0.4, STEP = 0.18
/** How wide the pavilions are on the Calle de Montalbán and on the two others; the middle of the front there, half as wide; the bays between, one by one. */
export const PAVILION = 14.5, CORNER = 8.4, MIDDLE = 8.2

/** Cream stone in blocks, smooth and in shade; granite, its joints; pale marble; joinery the colour of plums; iron painted a green that is nearly black. */
export const STONE = lit(paint([0.62, 0.52, 0.355], 'blocks', { rough: 0.84 })), SMOOTH = lit(paint([0.64, 0.54, 0.38], 'stone', { rough: 0.82 })), CARVED = lit(paint([0.59, 0.49, 0.335], 'plain', { rough: 0.84 })), SHADED = lit(paint([0.36, 0.3, 0.21], 'plain', { rough: 0.9, shade: 0.3 }))
export const GRANITE = lit(paint([0.36, 0.355, 0.335], 'stone', { rough: 0.84 })), GAP = lit(paint([0.13, 0.127, 0.118], 'plain', { rough: 0.92 })), MARBLE = lit(paint([0.6, 0.6, 0.61], 'plain', { rough: 0.45 }))
export const PLUM = paint([0.052, 0.014, 0.018], 'plain', { rough: 0.5 }), IRON = paint([0.012, 0.028, 0.024], 'plain', { rough: 0.42, metal: 0.3 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.7 }), GLOW = paint([1, 0.86, 0.64], 'lamp', { glow: 1.6 }), GILT = lit(paint([0.46, 0.31, 0.09], 'plain', { rough: 0.35, metal: 0.8 }))
export const ROOF = paint([0.3, 0.295, 0.28], 'stone', { rough: 0.95 }), SLATE = paint([0.17, 0.18, 0.19], 'slate', { rough: 0.7 }), PLASTER = lit(paint([0.6, 0.52, 0.38], 'plain', { rough: 0.9 }))

export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
/** A plain block before the wall, or from so far before it. */
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint = SMOOTH, skip = 'k', from = 0) => s.box(Math.min(u0, u1), v0, from, Math.max(u0, u1), v1, w, what, skip)
/** What stands out from a wall under a flat top: its edge as the crow sees it, from left to right, and how it goes up: [further out than that edge, height]. */
export function shelf(s: Shape, line: Spot[], form: readonly Spot[], what: Paint) { run(s, line, form, what, false); lid(s, line, form[form.length - 1][1], what); lid(s, line, form[0][1], what, true) }

/** A pointed opening: its middle, half as wide, its foot, where its two bows begin and how high they go over that. */
export function pointed(c: number, half: number, foot: number, from: number, rise: number): Opening { const r = (half * half + rise * rise) / (2 * half); return { c, half, low: () => foot, high: (x) => from + Math.sqrt(Math.max(r * r - (Math.abs(x) + r - half) ** 2, 0)) } }
/** One with a flat bow over it. */
export function bowed(c: number, half: number, foot: number, from: number, rise: number): Opening { const r = (half * half + rise * rise) / (2 * rise); return { c, half, low: () => foot, high: (x) => from + rise - r + Math.sqrt(Math.max(r * r - x * x, 0)) } }
/** The line over a pair of bows that are drawn `by` further out than those of a pointed opening, no wider than told. */
export function over(half: number, rise: number, by: number, wide: number, n: number): Spot[] {
  const r = (half * half + rise * rise) / (2 * half), d = r - half
  return Array.from({ length: 2 * n + 1 }, (_, i): Spot => { const t = i / n - 1, x = wide * Math.sign(t) * Math.abs(t) ** 0.8; return [x, Math.sqrt(Math.max((r + by) ** 2 - (Math.abs(x) + d) ** 2, 0))] })
}
/** A window of many panes: glass, stout posts and rails, thin bars between them. */
export function sash(s: Shape, [a, b, c, d]: number[], w: number, seed: number, posts: number[], rails: number[], thinU: number[] = [], thinV: number[] = []) {
  pane(s, [a, b, c, d], w, seed); const k = 0.045
  for (const u of posts) s.box(u - k, c, w, u + k, d, w + 0.08, PLUM, 'ktb'); for (const v of rails) s.box(a, v - k, w, b, v + k, w + 0.07, PLUM, 'klr')
  if (small) return
  for (const u of thinU) quad(s, u - 0.018, u + 0.018, c, d, w + 0.045, PLUM); for (const v of thinV) quad(s, a, b, v - 0.018, v + 0.018, w + 0.045, PLUM)
}

/** How far the granite stands before the wall over it. */
export const STONED = 0.24
/** Granite in long blocks with deep joints between them, but for what is left out of it: [from, to, foot, head]. */
export function rustic(s: Shape, u0: number, u1: number, v0: number, v1: number, holes: number[][] = [], w = STONED) {
  const n = Math.max(1, Math.round((v1 - v0) / 0.54)), h = (v1 - v0) / n, joint = 0.07, deep = 0.07
  for (let i = 0; i < n; i++) {
    const y0 = v0 + i * h, y1 = y0 + h; let parts: Spot[] = [[u0, u1]]
    for (const [a, b, c, d] of holes) if (d > y0 + 0.02 && c < y1 - 0.02) parts = parts.flatMap(([p, q]): Spot[] => (b <= p || a >= q ? [[p, q]] : [[p, a] as Spot, [b, q] as Spot].filter(([x, y]) => y - x > 0.02)))
    // Where an opening ends in the middle of a row, what is left of that row is one plain stone.
    for (const [a, b, c, d] of holes) if (d > y0 + 0.02 && c < y1 - 0.02) for (const [p, q] of [[y0, c], [d, y1]]) if (q - p > 0.001) quad(s, Math.max(a, u0), Math.min(b, u1), p, q, w, GRANITE)
    for (const [a, b] of parts) {
      quad(s, a, b, y0, y0 + joint, w - deep, GAP); quad(s, a, b, y0 + joint, y1, w, GRANITE); s.flat([[a, y0 + joint, w - deep], [b, y0 + joint, w - deep], [b, y0 + joint, w], [a, y0 + joint, w]], GRANITE).flat([[a, y1, w], [b, y1, w], [b, y1, w - deep], [a, y1, w - deep]], GRANITE)
      if (!small) for (let u = Math.ceil((a - u0) / 1.42) * 1.42 + u0 + (i % 2 ? 0.71 : 0); u < b - 0.2; u += 1.42) if (u > a + 0.2) quad(s, u - 0.03, u + 0.03, y0 + joint, y1, w + 0.002, GAP)
    }
  }
}
/** The ledge that lies on the granite. */
export const ledge = (s: Shape, u0: number, u1: number, l = 0, r = 0, w = STONED - 0.1) => moulding(s, u0, u1, [[w + 0.1, LEDGE[0] - 0.24], [w + 0.16, LEDGE[0] - 0.2], [w + 0.18, LEDGE[0] - 0.02], [w + 0.3, LEDGE[0] + 0.05], [w + 0.34, LEDGE[1] - 0.06], [w + 0.3, LEDGE[1]], [-0.6, LEDGE[1] + 0.02]], GRANITE, l, r)
/** A string of cream stone with a round upper edge and flat teeth under it. */
export function string(s: Shape, u0: number, u1: number, l = 0, r = 0) {
  const [a, b] = STRING; moulding(s, u0, u1, [[0, a], [0.07, a], [0.07, a + 0.11], [0.2, a + 0.13], [0.24, a + 0.2], [0.21, b - 0.02], [0, b]], SMOOTH, l, r)
  if (!small) for (let u = u0 + 0.2; u < u1 - 0.3; u += 0.62) s.box(u, a + 0.02, 0.07, u + 0.26, a + 0.12, 0.14, SMOOTH, 'kt')
}
/** The great cornice, dark under its edge, on which the gallery stands. */
export function cornice(s: Shape, u0: number, u1: number, l = 0, r = 0) {
  const [a, b] = CORNICE; moulding(s, u0, u1, [[0, a - 0.02], [0.1, a], [0.12, a + 0.3], [0.34, a + 0.36], [0.4, a + 0.52], [0.62, a + 0.58], [0.7, a + 0.92], [0.86, a + 1], [0.88, a + 1.18], [0.56, a + 1.26], [0.54, b - 0.12], [OUT + 0.02, b]], SMOOTH, l, r)
  if (small) return
  for (let u = u0 + 0.1; u < u1 - 0.1; u += 0.24) s.box(u, a + 0.12, 0.12, u + 0.13, a + 0.3, 0.2, SMOOTH, 'kt')
}
/** The cornice over the gallery. */
export const upper = (s: Shape, u0: number, u1: number, l = 0, r = 0) => moulding(s, u0, u1, [[OUT, EAVES[0] - 0.12], [OUT + 0.08, EAVES[0] - 0.08], [OUT + 0.1, EAVES[0] + 0.04], [OUT + 0.3, EAVES[0] + 0.12], [OUT + 0.34, EAVES[1] - 0.05], [OUT + 0.28, EAVES[1]], [-0.3, EAVES[1] + 0.02]], SMOOTH, l, r)

/** A head of leaves that carries what stands out over it, from v down to nothing. */
export function corbel(s: Shape, u: number, v: number, half: number, high: number, out: number, w = 0) {
  s.lathe([[0, v - high], [half * 0.34, v - high * 0.93], [half * 0.42, v - high * 0.8], [half * 0.7, v - high * 0.66], [half * 0.62, v - high * 0.58], [half * 0.94, v - high * 0.36], [half, v - high * 0.26]].map(([r, y]) => [r, y] as const), small ? 6 : 8, CARVED, u, w, out / half, [0.5, 1])
  block(s, u - half, u + half, v - high * 0.26, v, w + out, SMOOTH, 'kt', w)
  if (small) return
  for (const e of [-1, 0, 1]) s.box(u + e * half * 0.66 - half * 0.2, v - high * 0.56, w + out * 0.55, u + e * half * 0.66 + half * 0.2, v - high * 0.3, w + out * (e ? 0.96 : 1.12), CARVED, 'k')
}
/** A small shield on the wall with an anchor on it, k times a metre high. */
export function shield(s: Shape, u: number, v: number, w: number, k: number, what: Paint = CARVED) {
  const line: Spot[] = [[-0.4, 0.5], [-0.42, -0.1], [-0.28, -0.36], [0, -0.5], [0.28, -0.36], [0.42, -0.1], [0.4, 0.5]], mid = [u, v] as const
  s.flat([...line].map(([x, y]) => [mid[0] + x * k, mid[1] + y * k, w + 0.1 * k]), what); for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]].map(([x, y]): Spot => [mid[0] + x * k, mid[1] + y * k]); s.flat([[a[0], a[1], w], [b[0], b[1], w], [b[0], b[1], w + 0.1 * k], [a[0], a[1], w + 0.1 * k]], what) }
  if (small) return
  const at = w + 0.1 * k, p = (x: number, y: number, z = 0.05): [number, number, number] => [u + x * k, v + y * k, at + z * k]
  s.box(...p(-0.035, -0.26, -0.01), ...p(0.035, 0.24), SMOOTH, 'k').box(...p(-0.16, 0.13, -0.01), ...p(0.16, 0.19), SMOOTH, 'k').tube([p(-0.22, -0.1), p(-0.17, -0.24), p(0, -0.3), p(0.17, -0.24), p(0.22, -0.1)], 0.035 * k, SMOOTH, 4)
}
/** A lantern of iron with six panes, k times a metre high, on whatever is under it. */
export function lantern(s: Shape, u: number, v: number, w: number, k = 1) {
  const n = small ? 4 : 6, r = 0.26 * k
  s.lathe([[r * 0.75, v], [r * 0.95, v + 0.16 * k], [r * 1.02, v + 0.2 * k], [r * 0.9, v + 0.22 * k]], n, IRON, u, w).lathe([[r * 0.86, v + 0.21 * k], [r * 0.94, v + 0.68 * k]], n, GLOW, u, w).lathe([[r * 0.95, v + 0.66 * k], [r * 1.12, v + 0.7 * k], [r * 1.1, v + 0.76 * k], [r * 0.7, v + 0.86 * k], [r * 0.24, v + 0.93 * k], [r * 0.2, v + 0.99 * k], [0, v + 1.04 * k]], n, IRON, u, w)
  if (!small) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, c = Math.cos(a), z = -Math.sin(a); s.bar([u + c * r * 0.93, v + 0.2 * k, w + z * r * 0.93], [u + c * r * 1.02, v + 0.7 * k, w + z * r * 1.02], 0.045 * k, 0.045 * k, IRON, [c, 0, z]) }
}
/** One on a pole that stands on a balcony. */
export function post(s: Shape, u: number, v: number, w: number, high = 1.5) { s.lathe([[0.1, v], [0.1, v + 0.1], [0.045, v + 0.16], [0.045, v + high * 0.5], [0.075, v + high * 0.53], [0.045, v + high * 0.57], [0.05, v + high * 0.94], [0.14, v + high]], small ? 4 : 6, IRON, u, w); lantern(s, u, v + high, w, 0.9) }
/** A little obelisk with rounded shoulders, as they stand on every corner of its roofs. */
export function obelisk(s: Shape, u: number, v: number, w: number, high: number, half = high * 0.24) {
  s.lathe(([[1.41, 0], [1.41, 0.05], [1.24, 0.07], [1.18, 0.42], [1.02, 0.46], [0.98, 0.76], [0.8, 0.81], [0.62, 0.9], [0.34, 0.97], [0, 1]] as const).filter((_, i) => !small || ![1, 5, 8].includes(i)).map(([r, y]) => [r * half, v + y * high] as const), small ? 4 : 8, SMOOTH, u, w)
}
/** A bead of stone hanging over a line of arches or along a rope. */
export function rope(s: Shape, line: Spot[], w: number, thick: number, what: Paint = CARVED) { s.tube(line.map(([u, v]) => [u, v, w]), thick, what, small ? 4 : 6) }
/** An arch with a moulding that follows it. */
export function hood(s: Shape, line: Spot[], w: number, wide: number, out: number, what: Paint = SMOOTH) { dragged(s, line, [[0, w - 0.01], [0, w + out * 0.7], [wide * 0.3, w + out], [wide * 0.75, w + out], [wide, w]], what) }
export { cell }
