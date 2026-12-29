/** The Monasterio de la Encarnación, built from 1611 to 1616 for the nuns of the Austrian kings: how high its parts go, what it is made of, and the small pieces its walls share. Corners are those of the land register, measures were read from photographs; all heights count over the sea of the map. */
import { small } from '../../core/small'
import { Carver } from '../cibeles/masonry'
import { along, quad } from '../cortes/plan'
import { run } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { framed } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import { inside, octagon } from '../stand'
import type { Spot } from '../thing'
import { light, PIPE } from '../villa/brickwork'
import { CHURCH } from './places'

/** Walls and places in the axes of the church, see stand.ts. */
export const { on, wall, sides, eight } = inside(CHURCH, 0)
export { octagon }

/** Of the front: the band over the arches, the beam and the cornice over the arms, the point of its gable, the top of the cross. */
export const BAND = [7.05, 7.4] as const, BEAM = 15.5, CORNICE = 17, GABLE = 20.6, CROSS = 23
/** The eaves of the links beside it, of the corner of the left wing and of the rest of it, of the right wing. */
export const LINKED = 10.4, CORNERED = 10.9, WINGED = 10.45, STREETED = 10.7
/** The nave's eaves and ridge, those of the arms, where the eight sides of the drum begin and end, its slate, the ball and the cross. */
export const NAVED = [17, 20.35], ARMED = [16.6, 19.3], DRUMMED = [17.4, 26.2], SLATED = 28.3, BALL = 29.75, TIP = 32.4

/** Granite that has kept its light: in blocks, in one piece, in the shade; that of the wings' foot; the white stone of the arms, the plaster of the porch; brick, older and newer; flint in its mortar; tiles stand in villa/brickwork.ts. */
export const GRANITE = lit(paint([0.46, 0.435, 0.385], 'blocks', { rough: 0.84 })), SMOOTH = lit(paint([0.49, 0.465, 0.415], 'stone', { rough: 0.8 })), SHADED = lit(paint([0.33, 0.312, 0.28], 'stone', { rough: 0.88, shade: 0.35 })), FOOT = lit(paint([0.32, 0.31, 0.29], 'blocks', { rough: 0.86 })), GREY = lit(paint([0.335, 0.325, 0.3], 'stone', { rough: 0.84 })), WHITE = lit(paint([0.68, 0.65, 0.58], 'plain', { rough: 0.8 })), CHALK = lit(paint([0.46, 0.43, 0.37], 'plain', { rough: 0.92, shade: 0.3 }))
export const BRICK = lit(paint([0.262, 0.166, 0.122], 'brick', { rough: 0.9 })), NEW = lit(paint([0.36, 0.205, 0.138], 'brick', { rough: 0.88 })), ARCH = lit(paint([0.315, 0.185, 0.13], 'brick', { rough: 0.9 })), FLINTS = lit(paint([0.29, 0.31, 0.34], 'flints', { rough: 0.94 })), MORTAR = lit(paint([0.43, 0.385, 0.31], 'plain', { rough: 0.94 })), PLASTER = lit(paint([0.6, 0.53, 0.42], 'plain', { rough: 0.92 }))
export const LATTICE = paint([0.05, 0.028, 0.022], 'plain', { rough: 0.6 }), SLAT = paint([0.115, 0.06, 0.044], 'plain', { rough: 0.6 }), DOOR = paint([0.045, 0.028, 0.02], 'plain', { rough: 0.55 }), IRON = paint([0.018, 0.019, 0.02], 'plain', { rough: 0.45, metal: 0.35 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.7 })
export const SLATE = paint([0.2, 0.215, 0.225], 'slate', { rough: 0.6 }), LEAD = paint([0.26, 0.275, 0.285], 'plain', { rough: 0.55, metal: 0.2 }), GOLD = paint([0.5, 0.34, 0.1], 'plain', { rough: 0.35, metal: 0.8 })

/** What is carved on it. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
/** Steps from one height to another as they are drawn on a phone, or finely. */
export const fine = (n: number) => (small ? Math.max(4, Math.round(n / 2)) : n)

/** One field of flint in a frame of pale mortar, flush with the bricks about it. */
export function field(s: Shape, u0: number, u1: number, v0: number, v1: number) { const e = 0.045; quad(s, u0, u1, v0, v1, 0.012, MORTAR); quad(s, u0 + e, u1 - e, v0 + e, v1 - e, 0.026, FLINTS) }
/** Fields over one another, wide ones and narrow ones by turns, as they climb between the windows. */
export function stack(s: Shape, c: number, v0: number, v1: number, wide = 0.95, narrow = 0.5, first = 0) {
  for (let v = v0, i = first; v1 - v > 0.35; i++) { const half = (i % 2 ? narrow : wide) / 2, t = Math.min(v + (i % 2 ? 0.86 : 0.8), v1); field(s, c - half, c + half, v, t); v = t + 0.13 }
}
/** A screen of laths crossed over one another, which keeps the nuns from being seen: over the lower part of a window. */
export function screen(s: Shape, [a, b, c, d]: number[], w: number, part = 0.6) {
  const top = c + (d - c) * part, gap = 0.17, k = 0.016; quad(s, a, b, c, top, w, LATTICE); s.box(a, top - 0.05, w, b, top + 0.03, w + 0.05, LATTICE, 'klr'); if (small) return
  for (const e of [-1, 1]) for (let t = a - (top - c); t < b + (top - c); t += gap) {
    // Every lath rises half as steep again as it runs, cut off where the frame begins.
    const at = (v: number) => (e > 0 ? t + (v - c) : b + a - t - (v - c)), into = (u: number) => (e > 0 ? c + u - t : c + b + a - t - u), v0 = Math.max(c, Math.min(into(a), into(b))), v1 = Math.min(top - 0.05, Math.max(into(a), into(b))); if (v1 - v0 < 0.06) continue
    const [u0, u1] = [at(v0), at(v1)]; s.flat(e > 0 ? [[u0 + k, v0, w + 0.012], [u1 + k, v1, w + 0.012], [u1 - k, v1, w + 0.012], [u0 - k, v0, w + 0.012]] : [[u0 + k, v0, w + 0.02], [u1 + k, v1, w + 0.02], [u1 - k, v1, w + 0.02], [u0 - k, v0, w + 0.02]], SLAT)
  }
}
/** A window of the wings: bricks on edge over it, a screen before its lower part, a cage of iron on a ledge. */
export function caged(s: Shape, hole: number[], seed: number, { part = 0.58, cage = true, arch = true } = {}) {
  const [a, b, c] = hole; light(s, hole, seed, { arch: arch ? ARCH : undefined, cage, bars: !cage, cols: 2, deep: 0.36, stone: BRICK }); if (part) screen(s, hole, -0.16, part); if (cage) s.box(a - 0.16, c - 0.17, 0, b + 0.16, c - 0.12, 0.28, IRON, 'k')
}
/** Bars of iron before an opening. */
export function barred(s: Shape, [a, b, c, d]: number[], w: number, gap = 0.15) {
  along(a, b, gap, (u) => s.box(u - 0.013, c, w - 0.013, u + 0.013, d, w + 0.013, IRON, 'tb')); for (const q of small ? [0.5] : [0.03, 0.35, 0.67, 0.97]) { const v = c + (d - c) * q; s.box(a, v - 0.02, w - 0.02, b, v + 0.02, w + 0.02, IRON, 'lr') }
}
/** The brick cornice of the wings under a gutter of zinc, along a line of walls. */
export function brim(s: Shape, line: Spot[], v: number, closed = false, what = BRICK) {
  run(s, line, [[0, v - 0.86], [0.05, v - 0.84], [0.05, v - 0.56], [0.12, v - 0.54], [0.12, v - 0.46], [0.19, v - 0.44], [0.19, v - 0.36], [0.27, v - 0.34], [0.27, v - 0.14], [0.36, v - 0.12], [0.36, v - 0.02], [-0.05, v]], what, closed); run(s, line, [[0.34, v - 0.1], [0.47, v - 0.1], [0.52, v + 0.03], [0.34, v + 0.03]], PIPE, closed)
}
/** A pipe down a wall from the gutter. */
export const pipe = (s: Shape, u: number, foot: number, top: number) => { s.tube([[u, foot, 0.1], [u, top - 0.75, 0.1], [u, top - 0.12, 0.44]], 0.055, PIPE, 6); if (!small) for (let v = foot + 1.4; v < top - 1; v += 2.2) s.box(u - 0.08, v - 0.03, 0, u + 0.08, v + 0.03, 0.17, PIPE, 'k') }
/** An opening in a plain frame of granite. */
export const rimmed = (s: Shape, hole: number[], wide = 0.15, out = 0.05, sill = 0.12) => framed(s, hole, 0, wide, out, SMOOTH, sill)
/** A ball on a square neck, as it stands on pillars and gables: from v on. */
export function orb(s: Shape, u: number, v: number, w: number, r: number, what = SMOOTH) {
  s.box(u - r * 0.78, v, w - r * 0.78, u + r * 0.78, v + r * 0.3, w + r * 0.78, what, 'b'); s.lathe([[r * 0.5, v + r * 0.3], [r * 0.36, v + r * 0.5], ...Array.from({ length: fine(9) + 1 }, (_, i): Spot => { const a = -Math.PI * 0.38 + (i / fine(9)) * Math.PI * 0.88; return [Math.cos(a) * r, v + r * 1.42 + Math.sin(a) * r] })], fine(16), what, u, w)
}
/** A bell. */
export const bell = (s: Shape, u: number, v: number, w: number, k: number, what = paint([0.09, 0.075, 0.045], 'plain', { rough: 0.5, metal: 0.5 })) => s.lathe([[0.62, 0], [0.66, 0.06], [0.5, 0.26], [0.4, 0.72], [0.34, 1], [0.17, 1.14], [0, 1.16]].map(([r, y]) => [r * k, v + y * k] as const), fine(16), what, u, w)
/** Places on a round arch from its left foot to its right one. */
export const bow = (c: number, v: number, r: number, n: number, w: number): P3[] => Array.from({ length: n + 1 }, (_, i): P3 => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * r, v + Math.sin(a) * r, w] })
