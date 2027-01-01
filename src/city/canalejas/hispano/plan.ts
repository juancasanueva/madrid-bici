/** The Banco Hispano Americano, built from 1902 to 1905 to plans of Eduardo Adaro: how high its parts go over the pavement before its door, what it is made of, where its windows, its piers and its flat pillars stand, the small pieces its three fronts share. Widths are those of the land register, all else was read from photographs. */
import { small } from '../../../core/small'
import type { Spot } from '../../thing'
import { lit } from '../../mayor/arcades'
import { paint, type P3, type Paint, type Shape } from '../../shape'
import { JERONIMO, SEVILLA, SWEEP } from '../places'
import { along, block, both, coin, fine, IRON, moulding, tendril, type Hole } from '../plan'

/** Pale limestone that has turned yellow, smooth, in courses, in its own shade, in the grooves; the granite it stands on; grey wood of windows and shutters, the slats of these. */
export const STONE = lit(paint([0.59, 0.527, 0.405], 'stone', { rough: 0.8 })), COURSED = lit(paint([0.565, 0.503, 0.385], 'stone', { rough: 0.84 })), SHADED = lit(paint([0.4, 0.35, 0.262], 'stone', { rough: 0.88, shade: 0.3 })), GROOVE = lit(paint([0.25, 0.215, 0.158], 'plain', { rough: 0.92 }))
export const PLINTH = lit(paint([0.33, 0.315, 0.285], 'blocks', { rough: 0.86 })), WOOD = paint([0.185, 0.2, 0.205], 'plain', { rough: 0.55 }), SLAT = paint([0.085, 0.095, 0.1], 'plain', { rough: 0.6 })

/** How far its walls go down: the pavement falls by two metres from the one end to the other. Over it the plinth, the windows in the street, the band, those of the first floor, the long balcony and its rail; the windows over that, the small balconies under the next, these; the capitals, the cornice; the attic, its ledge, the parapet and the points on it. */
export const DOWN = -1.35, FOOTED = [1.47, 1.66] as const, STREET = [1.98, 4.55] as const, BAND = [5.2, 5.48] as const, FIRST = [6.45, 8.8] as const, LEDGE = [9.95, 10.35] as const, RAIL = 11.4, SECOND = [10.35, 13.72] as const, BOX = [14.85, 15.6] as const, THIRD = [14.9, 17.6] as const, CAPS = [17.2, 18] as const, CORNICE = [19.08, 19.5] as const, ATTIC = [19.95, 21.5] as const, EAVES = [21.75, 22.05] as const, PARAPET = [23.05, 23.22] as const, TIP = 24.65
/** Half as wide as the windows: in the street, over it, in the two storeys behind the flat pillars, in the attic. */
export const HALF = { street: 0.9, first: 0.9, upper: 0.68, attic: 0.45 }
/** How far its ledges stand out. */
export const OUT = { ledge: 0.72, cornice: 0.66, rail: 0.42 }

/** A front: where it begins and ends, how much further its ledges go there for every metre they stand out (round a corner they meet those of the next front); its windows, those with a crest over them; its piers in the street (the middle, from where to where); its flat pillars (the middle, half as wide); what its middle takes up. */
export interface Row { a: number; b: number; l: number; r: number; axes: readonly number[]; crests: readonly number[]; doors: readonly number[]; piers: readonly Pier[]; pillars: readonly (readonly [number, number])[]; middle?: number }
export interface Pier { u: number; from: number; to: number }
const pier = (u: number, half = 0.42): Pier => ({ u, from: u - half, to: u + half }), pavilion = (c: number): Pier[] => [-2.3, 2.3].map((d) => pier(c + d, 0.7)), pairs = (c: number) => [-2.64, -1.98, 1.98, 2.64].map((d) => [c + d, 0.26] as const), wide = (...list: number[]) => list.map((u) => [u, 0.36] as const)
/** Half the angle by which the walls turn at the two corners, as its tangent. */
const SOUTH = 0.713, NORTH = 0.447, J = JERONIMO.long, S = SEVILLA.long
export const WEST: Row = {
  a: 0, b: J, l: 0, r: SOUTH, axes: [2.93, 6.88, 10.18, 13.48, 17.68, 21.88, 25.28, 28.68], crests: [2.93, 17.68], doors: [],
  piers: [{ u: 0.68, from: 0, to: 1.33 }, { u: 5.23, from: 4.53, to: 5.93 }, pier(8.53), pier(11.83), ...pavilion(17.68), pier(23.58), pier(26.98), { u: 30.22, from: 29.75, to: J }], pillars: [...pairs(2.93), ...wide(8.53, 11.83), ...pairs(17.68), ...wide(23.58, 26.98, 30.14)],
}
export const SQUARE: Row = { a: -SWEEP, b: SWEEP, l: SOUTH, r: NORTH, axes: [-11.33, -8.15, -5, 5, 8.15, 11.33], crests: [], doors: [], middle: 3.85, piers: [{ u: -12.8, from: -SWEEP, to: -12.3 }, pier(-9.72), pier(-6.56), pier(6.56), pier(9.72), { u: 12.8, from: 12.3, to: SWEEP }], pillars: wide(-12.72, -9.72, -6.56, 6.56, 9.72, 12.72) }
export const EAST: Row = { a: 0, b: S, l: NORTH, r: 0, axes: [2.2, 5.7, 9.2, 13.6], crests: [13.6], doors: [13.6], piers: [{ u: 0.62, from: 0, to: 1.12 }, pier(3.95), pier(7.45), ...pavilion(13.6)], pillars: [...wide(0.7, 3.95, 7.45), ...pairs(13.6)] }
/** The two columns in its middle, over the niches; the flat pillars beside them. */
export const COLUMN = 2.72, BESIDE = [2.02, 3.42] as const

/** A ledge from u0 to u1 that comes forward in steps; where it reaches the end of the wall at a corner, it is cut to meet the next one. */
export function ledge(s: Shape, { a, b, l, r }: Row, u0: number, u1: number, [v0, v1]: readonly [number, number], out: number, what: Paint = STONE) {
  const h = v1 - v0, left = u0 <= a + 1e-3 ? l : 0, right = u1 >= b - 1e-3 ? r : 0
  moulding(s, u0, u1, [[0, v0 - 0.02], [out * 0.45, v0], [out * 0.5, v0 + h * 0.25], [out * 0.86, v0 + h * 0.34], [out * 0.88, v0 + h * 0.62], [out, v0 + h * 0.76], [out, v1 - 0.02], [0, v1]], what, left, right)
}
/** From where to where a slab goes that stands out so far, so that it meets its neighbour round the corner. */
export const ends = ({ a, b, l, r }: Row, u0: number, u1: number, out: number): [number, number] => [u0 <= a + 1e-3 ? u0 - out * l : u0, u1 >= b - 1e-3 ? u1 + out * r : u1]

/** Rounds off the upper corners of an opening. */
export function ears(s: Shape, [a, b, , d]: Hole, r: number, w: number, deep: number, what: Paint) {
  const n = small ? 2 : 5; both((e) => {
    const x = e > 0 ? b : a, at = (i: number, z: number): P3 => { const t = (i / n) * Math.PI * 0.5; return [x - e * r + e * Math.cos(t) * r, d - r + Math.sin(t) * r, z] }
    for (let i = 0; i < n; i++) { const face: P3[] = [[x, d, w], at(i + 1, w), at(i, w)], under: P3[] = [at(i, w), at(i + 1, w), at(i + 1, w - deep), at(i, w - deep)]; s.flat(e > 0 ? face : face.reverse(), what).flat(e > 0 ? under : under.reverse(), what) }
  })
}
/** The outline of such an opening, from its left foot over its head to its right one. */
export const arched = ([a, b, c, d]: Hole, r: number): Spot[] => { const n = small ? 3 : 7, bow = (x: number, from: number) => Array.from({ length: n + 1 }, (_, i): Spot => { const t = from - (i / n) * Math.PI * 0.5; return [x + Math.cos(t) * r, d - r + Math.sin(t) * r] }); return [[a, c], ...bow(a + r, Math.PI), ...bow(b - r, Math.PI * 0.5), [b, c]] }

/** A flower of iron leaves, as a lily stands on a rod. */
const lily = (s: Shape, u: number, v: number, w: number, k: number) => { s.flat([[u, v, w], [u + 0.03 * k, v + 0.1 * k, w], [u, v + 0.24 * k, w], [u - 0.03 * k, v + 0.1 * k, w]], IRON); if (!small) both((e) => { const leaf: P3[] = [[u, v, w], [u + e * 0.075 * k, v + 0.13 * k, w], [u + e * 0.03 * k, v + 0.08 * k, w]]; s.flat(e > 0 ? leaf : leaf.reverse(), IRON) }) }
const knot = (s: Shape, u: number, v: number, w: number, r: number) => s.lathe([[0.008, v - r * 1.5], [r, v], [0.008, v + r * 1.5]], 4, IRON, u, w)
/** The iron before a window in the street, as it was drawn in 1904: between two rows of scrolls thick rods and thin ones by turns, over them a row of palm leaves, lilies on top. */
export function grille(s: Shape, [a, b, v0, v1]: Hole, w: number) {
  const n = Math.max(2, Math.round((b - a) / (small ? 0.6 : 0.34))), d = (b - a) / n, top = v1 - 0.62, sill = v0 + 0.12, bar = (v: number, t = 0.022) => block(s, a, b, v - t, v + t, w + 0.03, IRON, 'klr', w - 0.01), rod = (u: number, r: number, from: number, to: number) => s.box(u - r, from, w - r, u + r, to, w + r, IRON, 'ktb')
  for (const v of [v0 + 0.03, sill + 0.26, sill + 0.46, top, top + 0.3]) if (!small || v !== sill + 0.46) bar(v)
  for (let i = 0; i <= n; i++) {
    const u = a + i * d; if (i && i < n) { rod(u, 0.02, v0, top + 0.34); lily(s, u, top + 0.34, w + 0.02, 1); if (!small) { knot(s, u, v0 + (v1 - v0) * 0.42, w, 0.05); s.lathe([[0.012, top + 0.34], [0.06, top + 0.38], [0.012, top + 0.41]], 4, IRON, u, w) } }
    if (i === n) break
    const m = u + d / 2; rod(m, 0.011, v0, top); if (small) continue
    for (const v of [0.34, 0.58]) knot(s, m, v0 + (v1 - v0) * v, w, 0.03); lily(s, m, top + 0.32, w + 0.02, 0.62)
    // Palm leaves and a flower in the upper band, crossed bars in the lower one, scrolls under and over them.
    for (const x of [-1, 1]) for (const y of [-1, 1]) { const q = m + x * d * 0.4, r = top + 0.15 + y * 0.11, c: P3 = [m, top + 0.15, w + 0.02], leaf: P3[] = [c, [q, r - y * 0.06, w + 0.02], [q, r, w + 0.02], [q - x * 0.06, r, w + 0.02]]; s.flat(x * y > 0 ? leaf : leaf.reverse(), IRON) } coin(s, m, top + 0.15, w + 0.035, 0.045, IRON, 6)
    for (const e of [-1, 1]) { const line: Spot[] = [[m - d * 0.45, sill + 0.36 - e * 0.09], [m + d * 0.45, sill + 0.36 + e * 0.09]], [p, q] = line; s.flat([[p[0], p[1] - 0.014, w + 0.02], [q[0], q[1] - 0.014, w + 0.02], [q[0], q[1] + 0.014, w + 0.02], [p[0], p[1] + 0.014, w + 0.02]], IRON); tendril(s, m + e * d * 0.25, top - 0.13, w + 0.02, 0.085, e > 0 ? 0 : Math.PI, e * 1.1, IRON, 0.02, 6); tendril(s, m + e * d * 0.24, sill + 0.14, w + 0.02, 0.08, e > 0 ? Math.PI : 0, -e * 1.1, IRON, 0.018, 6) }
  }
}
/** A dark bowl on an arm of iron, a light in it that shines up the wall. */
export function bowl(s: Shape, u: number, w: number) {
  const o = w + 0.44; s.lathe([[0.02, 3.5], [0.09, 3.56], [0.16, 3.68], [0.235, 3.84], [0.26, 3.88], [0.26, 3.93], [0.2, 3.93], [0, 3.86]], fine(10), IRON, u, o); block(s, u - 0.035, u + 0.035, 3.05, 3.75, w + 0.03, IRON, 'k', w - 0.05); s.bar([u, 3.62, w], [u, 3.56, o], 0.03, 0.03, IRON, [1, 0, 0]); s.bar([u, 3.1, w], [u, 3.5, o - 0.05], 0.03, 0.03, IRON, [1, 0, 0])
  if (!small) s.bar([u, 3.35, w], [u, 3.56, w + 0.2], 0.022, 0.022, IRON, [1, 0, 0])
}
/** A squat vase under a lid, a scroll at either side; its foot stands at v. */
export function bulb(s: Shape, u: number, v: number, w: number, k: number) {
  const at = (line: readonly (readonly [number, number])[]) => line.map(([r, y]) => [r * k, v + y * k] as const); s.lathe(at(small ? [[0.19, 0], [0.12, 0.16], [0.36, 0.42], [0.3, 0.6], [0.14, 0.78], [0, 1]] : [[0.22, 0], [0.22, 0.07], [0.12, 0.13], [0.14, 0.19], [0.3, 0.3], [0.37, 0.43], [0.34, 0.55], [0.24, 0.6], [0.28, 0.66], [0.17, 0.76], [0.07, 0.82], [0.1, 0.9], [0, 1]]), fine(11), STONE, u, w)
  if (!small) both((e) => { s.tube([[0.32, 0.52], [0.43, 0.6], [0.46, 0.5], [0.37, 0.4]].map(([x, y]): P3 => [u + e * x * k, v + y * k, w]), 0.045 * k, STONE, 4); s.lathe([[0, v + 0.34 * k], [0.07 * k, v + 0.43 * k], [0, v + 0.52 * k]], 5, STONE, u + e * 0.17 * k, w + 0.32 * k) })
}
/** A point on the parapet: a low stem, a bud with ribs. */
export function bud(s: Shape, u: number, v: number, w: number) { s.lathe([[0.17, v], [0.075, v + 0.2], [0.075, v + 0.34], [0.12, v + 0.38], [0.19, v + 0.52], [0.175, v + 0.64], [0.1, v + 0.86], [0.085, v + 0.92], [0.115, v + 1], [0.1, v + 1.14], [0, v + 1.26]], fine(8), STONE, u, w) }
/** A shutter of wood folded back against the wall beside a window, from v0 to v1. */
export function leaf(s: Shape, u: number, e: number, v0: number, v1: number, w = 0) {
  const [p, q] = [u, u + e * 0.3]; block(s, p, q, v0, v1, w + 0.06, WOOD, 'k', w); if (small) return
  along(v0 + 0.1, v1 - 0.1, 0.2, (v) => block(s, p + e * 0.05, q - e * 0.05, v - 0.045, v + 0.045, w + 0.066, SLAT, 'klrtb'))
}
