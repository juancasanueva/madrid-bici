/** The Edificio Telefónica, built from 1926 to 1929 to plans of Ignacio de Cárdenas: how high its parts go over the sea of the map, what it is made of, where its windows stand, the pieces its walls share. Widths are those of the land register, all else was read from photographs. */
import { small } from '../../core/small'
import { block, both, carve, glazed, plain, reveal, slab, type Hole } from '../canalejas/plan'
import type { Form } from '../cortes/plan'
import { from } from '../laredo/places'
import { lit } from '../mayor/arcades'
import { DARK as DARK_ROOM, LIVELY } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import type { Spot } from '../thing'
import type { Straight } from '../wound'
import { EAST, FOURTEEN, FUENCARRAL, LOW, TWELVE, VALVERDE, VIA, WEST } from './places'

/** Pale warm stone, the same in blocks and in the shade of a joint; the grey granite of the street floors and of the doorway; window frames of dark green. */
export const STONE = lit(paint([0.63, 0.595, 0.52], 'stone', { rough: 0.84 })), ASHLAR = lit(paint([0.61, 0.575, 0.5], 'blocks', { rough: 0.86 })), SEAM = lit(paint([0.33, 0.31, 0.265], 'plain', { rough: 0.92 })), CARVED = lit(paint([0.42, 0.39, 0.33], 'plain', { rough: 0.9 }))
export const GRANITE = paint([0.37, 0.365, 0.345], 'blocks', { rough: 0.82 }), SMOOTH = paint([0.39, 0.385, 0.365], 'stone', { rough: 0.8 }), GAP = paint([0.15, 0.148, 0.14], 'plain', { rough: 0.92 })
export const FRAME = paint([0.028, 0.072, 0.066], 'plain', { rough: 0.42 }), IRON = paint([0.016, 0.018, 0.018], 'plain', { rough: 0.45, metal: 0.35 }), ROOF = paint([0.34, 0.325, 0.3], 'plain', { rough: 0.95 }), DARK = paint([0.014, 0.014, 0.014], 'plain', { rough: 0.9, shade: 0.5 })

/** How far its walls go down; the granite at its foot; display windows, the flat arches over them, upper windows, heads of the pillars, the ledge on which the pale walls stand. */
export const DOWN = 20.3, PLINTH = 22.95, SHOW = [23.25, 27.3] as const, ARCH = [27.36, 28.5] as const, UPPER_LIGHT = [28.75, 30.5] as const, CAPITAL = [30.65, 31.32] as const, LEDGE = [31.32, 33.7] as const
/** Twelve rows of windows over it, from sill to head. */
export const ROWS = [[33.82, 36.2], [38.2, 40.9], [42.95, 45.75], [47.8, 50.5], [52.6, 55], [56.6, 59], [60.65, 63], [64.65, 67], [68.65, 71], [72.65, 74.85], [76.7, 79], [80.6, 82.95]] as const
/** The string all round, the cornice over the corners, the one over the strips on the side streets, over the twelve floors, over the fourteen. */
export const STRING = [55.2, 55.95] as const, WAVE = [60.5, LOW] as const, BAND = [63.5, 64.3] as const, CORNICE = [75.95, 76.5] as const, EAVES = [83.3, 84] as const

/** Half as wide as a window, before the Gran Vía and in the side streets. */
export const HALF = 0.7, SLIM = 0.62
const mirrored = (list: readonly number[], about: number) => [...list, ...list.map((u) => 2 * about - u).reverse()]
/** In the middle of the front on the Gran Vía. */
export const AXIS = 20.8
/** Where the windows stand on each wall, from its left end: on the front, and in the side streets, there with the carved ones apart; then over the corners, on what is set back. */
export const COLUMNS = {
  via: mirrored([2.59, 6.22, 9.45, 12.7, 15.95, 19.15], AXIS), fuencarral: [5.41, 7.56, 9.66, 12.91, 15.06, 17.16, 20.41, 22.41, 24.46], valverde: [-19.7, -17.1, -15, -12.9, -9.6, -7.5, -5.4, -2.1, 0, 2.1, 5.4, 7.5, 9.6, 12.9, 15, 17.1, 19.7].map((d) => 25.4 + d),
} as const
/** The carved windows of the side streets, and from where to where a strip goes up between them. */
export const NOBLE = { fuencarral: [1.56, 28.46], valverde: [2.6, 48.2] } as const, STRIPS = { fuencarral: [3.35, 26.1], valverde: [4.5, 46.3] } as const

/** A wall that is set back, its windows; the two returns beside the middle of the front have one narrow window on a floor. */
export interface Back { at: Straight & { long: number }; windows: readonly number[]; half: number }
const back = (line: Spot[], i: number, windows: readonly number[], half = SLIM): Back => ({ at: from(line[i], line[(i + 1) % line.length]), windows, half })
const even = (long: number, gap: number) => { const n = Math.floor((long - 1.6) / gap); return Array.from({ length: n }, (_, i) => long / 2 + (i - (n - 1) / 2) * gap) }
const filled = (line: Spot[], i: number, gap = 3.1) => { const { long } = from(line[i], line[(i + 1) % line.length]); return back(line, i, long > 3 ? even(long, gap) : []) }
export const HIGHS: Back[] = [back(TWELVE, 1, [1.45], 0.45), back(TWELVE, 2, [1.75, 5.15], HALF), back(TWELVE, 3, [1.94], HALF), back(TWELVE, 4, [2.98, 5.73, 8.43, 11.63, 13.78, 15.93, 19.13, 21.88, 24.63, 27.13, 29.63]), filled(TWELVE, 5), filled(TWELVE, 6), filled(TWELVE, 7), back(TWELVE, 8, [-19.4, -16.7, -14, -10.8, -8.1, -5.35, -2.15, 0, 2.15, 5.35, 8.1, 10.8, 14, 16.7, 19.4].map((d) => 23.44 + d)), back(TWELVE, 9, [1.81], HALF), back(TWELVE, 10, [2.66, 6.06], HALF), back(TWELVE, 11, [1.48], 0.45)]
export const TOPS: Back[] = [back(FOURTEEN, 0, [2.2, 5.5], HALF), back(FOURTEEN, 2, [4.9, 8.3], HALF), back(FOURTEEN, 3, [2.08, 4.28, 6.48, 11.73, 13.93, 19.18, 22.58, 24.78, 26.98]), ...[4, 5, 6, 7, 8, 9].map((i) => filled(FOURTEEN, i)), back(FOURTEEN, 10, []), back(FOURTEEN, 11, [2.1, 5.07, 7.27, 10.24]), back(FOURTEEN, 12, []), filled(FOURTEEN, 13)]

/** The five walls at the street, one after the other, and the line of their feet on the map. */
export const STREET = [VALVERDE, WEST, VIA, EAST, FUENCARRAL], FOOTLINE: Spot[] = [...STREET.map((f): Spot => f.from), [84.47, -265.48]]
/** How what stands out from a wall grows at a corner to meet what stands out from the next one. */
export const grow = (a: Straight, b: Straight) => Math.tan(Math.atan2(Math.sin(a.turn - b.turn), Math.cos(a.turn - b.turn)) / 2)

export const hole = (c: number, half: number, [v0, v1]: readonly [number, number]): Hole => [c - half, c + half, v0, v1]
/** What lies behind a window in the evening: of the offices one in three is bright, as many are dark, others have curtains. */
export const room = ([a, , c]: Hole) => { const t = Math.sin(a * 12.99 + c * 78.23) * 437.58, n = t - Math.floor(t); return n < 0.3 ? LIVELY : n < 0.62 ? DARK_ROOM : n }
/** A window: three panes across in dark green. */
export function light(s: Shape, h: Hole, { w = 0, deep = 0.3, side = STONE as Paint, cols = 3, rows = [0.36, 0.7] as readonly number[] } = {}) { reveal(s, h, w, deep, side); glazed(s, h, w - deep, room(h), small ? 2 : cols, small ? [] : [...rows], 0.06, FRAME) }
/** A wall with plain windows in it. */
export function floors(s: Shape, a: number, b: number, v0: number, v1: number, holes: Hole[], w = 0, what: Paint = ASHLAR) { plain(s, a, b, v0, v1, holes, what, w); for (const h of holes) light(s, h, { w }) }

/** How high a wave goes over each of its middles, at u. */
export const wave = (centres: readonly number[], half: number, rise: number) => (u: number) => centres.reduce((h, c) => { const t = Math.abs(u - c) / half; return Math.max(h, t < 1 ? rise * (0.5 + 0.5 * Math.cos(Math.PI * t)) : 0) }, 0)
/** A moulding that rises and falls: `form` as it lies where the wave is flat; l, r: how it grows at its ends. */
export function waved(s: Shape, a: number, b: number, form: Form, lift: (u: number) => number, what: Paint, l = 0, r = 0, steps = small ? 0.36 : 0.16) {
  const n = Math.max(1, Math.round((b - a) / steps)), flat = (u: number, v: number) => Math.abs(lift(u)) < 1e-6 && Math.abs(lift(v)) < 1e-6; let from = 0
  for (let i = 1; i <= n; i++) {
    const at = (k: number) => a + ((b - a) * k) / n; if (i < n && flat(at(from), at(i)) && flat(at(i), at(i + 1))) continue
    const [p, q] = [at(from), at(i)], [h, k] = [lift(p), lift(q)], x = (u: number, w: number) => u - (u === a ? l * w : 0) + (u === b ? r * w : 0); from = i
    for (let j = 0; j + 1 < form.length; j++) { const [w0, v0] = form[j], [w1, v1] = form[j + 1]; s.flat([[x(p, w0), v0 + h, w0], [x(q, w0), v0 + k, w0], [x(q, w1), v1 + k, w1], [x(p, w1), v1 + h, w1]], what) }
  }
}
/** What a wave leaves open between the wall below and its own underside. */
export function under(s: Shape, a: number, b: number, v: number, w: number, lift: (u: number) => number, what: Paint) { waved(s, a, b, [[w, v], [w, v + 0.001]], () => 0, what); const n = Math.round((b - a) / (small ? 0.36 : 0.16)); for (let i = 0; i < n; i++) { const [p, q] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n], [h, k] = [lift(p), lift(q)]; if (h > 1e-6 || k > 1e-6) s.flat([[p, v, w], [q, v, w], [q, v + k, w], [p, v + h, w]], what) } }

/** One of the carved windows at the corners: a frame with ears, a sill on a stepped apron, the small arms under the wave of the cornice. */
export function noble(s: Shape, c: number, half: number) {
  const [v0, v1] = ROWS[5]; for (const [wide, out] of [[0.34, 0.07], [0.18, 0.13]] as const) {
    both((e) => { block(s, c + e * half, c + e * (half + wide), v0, v1, out, STONE, 'kb'); block(s, c + e * (half + wide), c + e * (half + wide + 0.16), v1 - 0.62, v1 + wide, out, STONE) }); block(s, c - half - wide, c + half + wide, v1, v1 + wide, out, STONE, 'kl')
  }
  block(s, c - half - 0.46, c + half + 0.46, v0 - 0.14, v0, 0.28, STONE); block(s, c - half - 0.34, c + half + 0.34, v0 - 0.24, v0 - 0.14, 0.2, STONE)
  for (const [k, drop] of [[1, 0.36], [0.62, 0.5], [0.3, 0.62]] as const) block(s, c - (half + 0.2) * k, c + (half + 0.2) * k, v0 - drop, v0 - 0.24, 0.06 + (1 - k) * 0.08, STONE); carve(s, 'escudete', c, 60.02, 0.04, 0.95)
}
/** A console of three ribs under a cornice. */
export function console(s: Shape, c: number, [v0, v1]: readonly [number, number], half = 0.44, w = 0, out = 0.42) {
  const h = v1 - v0, form = (k: number): Spot[] => [[w, v0 + h * 0.1], [w + 0.1 * k, v0 + h * 0.1], [w + 0.16 * k, v0 + h * 0.3], [w + 0.18 * k, v0 + h * 0.62], [w + out * k, v0 + h * 0.84], [w + out * k, v1], [w, v1]]
  slab(s, form(0.8), c - half + 0.03, c + half - 0.03, STONE, true); for (const e of small ? [-1, 1] : [-1, 0, 1]) slab(s, form(1), c + e * half * 0.68 - half * 0.24, c + e * half * 0.68 + half * 0.24, STONE, true); block(s, c - half - 0.04, c + half + 0.04, v0, v0 + h * 0.1, w + 0.14, STONE, 'k', w)
}
/** A scroll that stands out of a wall like a rope rolled up. */
export function volute(s: Shape, u: number, v: number, w: number, r: number, from: number, turns: number, thick: number) { const n = small ? 7 : 13; s.tube(Array.from({ length: n + 1 }, (_, i): P3 => { const t = i / n, a = from + t * turns * Math.PI * 2, q = r * (1 - t * 0.8); return [u + Math.cos(a) * q, v + Math.sin(a) * q, w] }), Array.from({ length: n + 1 }, (_, i) => thick * (1 - (i / n) * 0.35)), STONE, small ? 4 : 6) }
/** An obelisk with a ball on its tip, on a block; its foot, its top. */
export function obelisk(s: Shape, u: number, w: number, v0: number, v1: number, r: number, what: Paint = STONE) {
  const h = v1 - v0
  s.box(u - r, v0, w - r, u + r, v0 + h * 0.2, w + r, what, 'b').box(u - r * 1.18, v0 + h * 0.2, w - r * 1.18, u + r * 1.18, v0 + h * 0.25, w + r * 1.18, what)
  const ring = (k: number, v: number): [number, number, number][] => [[u - k, v, w + k], [u + k, v, w + k], [u + k, v, w - k], [u - k, v, w - k]], tiers = [[r * 0.72, v0 + h * 0.25], [r * 0.72, v0 + h * 0.3], [r * 0.9, v0 + h * 0.34], [r * 0.36, v0 + h * 0.84]] as const
  for (let j = 0; j + 1 < tiers.length; j++) { const [p, q] = [ring(...tiers[j]), ring(...tiers[j + 1])]; for (let i = 0; i < 4; i++) s.flat([p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i]], what) } s.flat(ring(r * 0.36, v0 + h * 0.84), what)
  const b = h * 0.085, y = v1 - b; s.lathe([[b * 0.5, y - b * 0.95], [b * 0.9, y - b * 0.45], [b, y], [b * 0.8, y + b * 0.6], [0, y + b]], small ? 5 : 8, what, u, w)
}
/** An urn with a lid, on a square pillar before the wall. */
export function urn(s: Shape, u: number, w: number, v: number, r: number, what: Paint = STONE) {
  s.lathe([[r * 0.62, v], [r * 0.62, v + r * 0.25], [r * 0.34, v + r * 0.45], [r * 0.4, v + r * 0.7], [r * 0.9, v + r * 1.25], [r * 0.98, v + r * 1.75], [r * 0.8, v + r * 1.95], [r * 1.25, v + r * 2.1], [r * 1.25, v + r * 2.3], [r * 0.5, v + r * 2.75], [r * 0.3, v + r * 2.95], [r * 0.38, v + r * 3.2], [0, v + r * 3.5]], small ? 5 : 8, what, u, w)
}
