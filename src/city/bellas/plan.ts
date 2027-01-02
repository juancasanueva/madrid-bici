/** The Círculo de Bellas Artes, built from 1921 to 1926 to plans of Antonio Palacios: how high its parts go over the sea of the map, what it is made of, the pieces its fronts share. Widths are those of the land register, all else was read from photographs. */
import { small } from '../../core/small'
import { block, carve, fine, glazed, moulding, own, plain, quad, reveal, teeth, type Hole } from '../canalejas/plan'
import { dragged } from '../cibeles/masonry'
import { run } from '../espana/mould'
import { glass, outline, pierced, type Opening } from '../jeronimos/gothic'
import { lit } from '../mayor/arcades'
import { column as shaft } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { turned, type Spot } from '../thing'
import { ALCALA, RIERA } from './places'

/** Pale warm stone of the upper floors, the same in blocks and in shade, the darker one of the columns; grey granite in the street; dark frames, bronze, blue tiles, what lies on the roofs. */
export const CREAM = lit(paint([0.64, 0.575, 0.45], 'stone', { rough: 0.84 })), ASHLAR = lit(paint([0.59, 0.525, 0.405], 'blocks', { rough: 0.84 })), SHADED = lit(paint([0.4, 0.355, 0.275], 'stone', { rough: 0.88, shade: 0.25 })), COLUMN = lit(paint([0.36, 0.315, 0.245], 'stone', { rough: 0.72 }))
export const GRANITE = lit(paint([0.2, 0.2, 0.198], 'blocks', { rough: 0.78 })), SMOOTH = lit(paint([0.215, 0.215, 0.212], 'stone', { rough: 0.72 })), GREYSHAFT = lit(paint([0.3, 0.305, 0.3], 'stone', { rough: 0.6 }))
export const FRAME = paint([0.028, 0.034, 0.04], 'plain', { rough: 0.45 }), BRONZE = paint([0.052, 0.078, 0.07], 'plain', { rough: 0.6, metal: 0.25 }), TILES = lit(paint([0.018, 0.026, 0.085], 'plain', { rough: 0.3 })), FLOOR = paint([0.36, 0.33, 0.28], 'plain', { rough: 0.95 }), ZINC = paint([0.3, 0.31, 0.32], 'plain', { rough: 0.5, metal: 0.25 })

/** The street: under the pavement, the ledge over the ground floor, the low windows, the long balcony and its rail. */
export const DOWN = 4.6, LEDGE = [11.5, 11.9] as const, LOWS = [12.6, 14.7] as const, SLAB = [15, 15.25] as const, RAIL = 16.1
/** The great order: its doors, the carved panels over them, the heads of the columns, the blocks on them, the beam, the cornice. */
export const DOORS = [15.25, 21.3] as const, PANELS = [22.38, 24.84] as const, CAPS = 24.2, BLOCKS = 25.4, BEAM = 26.6, CORNICE = 27.05
/** The low storey over it, its cornice and rail; the arches drawn back, the ledge on them, the pierced wall of the terrace; the blocks at the corners. */
export const LOWER = [27.25, 29.3] as const, EAVES = [30.4, 30.85] as const, RAILED = 31.5, ARCH = { foot: 31.45, from: 32.3, r: 1.2, rise: 1.2 } as const, TERRACE = [34.5, 35.85] as const, HEADS = 37.1
/** The floors behind the terrace: tall windows behind columns, a cornice, a row of square ones, the top. */
export const TALL = [37.1, 42.3] as const, BAND = [39, 39.8] as const, MIDDLE = [43.2, 43.62] as const, SQUARE = [44.1, 46.3] as const, TOP = 48.5

/** The great order on a front: from where to where the wall lies back, and how far; the middles of its bays, its columns in pairs and single; how far back the arches stand, and from where to where the low storey comes forward. */
export interface Row { from: number; to: number; bays: readonly number[]; pairs: readonly number[]; singles: readonly number[]; back: number; fore: Spot }
export const NORTH: Row = { from: 3.4, to: 25.8, bays: [5.8, 10.2, 14.6, 19, 23.3], pairs: [8.05, 12.45, 16.85, 21.2], singles: [4.1, 25.1], back: -1.8, fore: [7.3, 22] }, EAST: Row = { from: 4.2, to: 28.2, bays: [6.6, 11.3, 16, 20.7, 25.4], pairs: [8.95, 13.65, 18.35, 23.05], singles: [4.95, 27.45], back: -0.45, fore: [8.2, 23.8] }

/** A place before the front on the side street, in the frame of that on the Calle de Alcalá, and both on the map. */
export const onMap = (f: typeof ALCALA, u: number, w: number): Spot => turned({ x: f.from[0], z: f.from[1], turn: f.turn }, u, w) as Spot
export const across = (u: number, w = 0): Spot => { const [x, z] = onMap(RIERA, u, w), a = x - ALCALA.from[0], b = z - ALCALA.from[1], c = Math.cos(ALCALA.turn), d = Math.sin(ALCALA.turn); return [a * c + b * d, b * c - a * d] }
/** A line along both fronts, round the corner in a bow: from u on the side street to u on the Calle de Alcalá. */
export const about = (from: number, to: number, r: number): Spot[] => { const n = small ? 3 : 6, a = across(RIERA.long - r), c: Spot = [r, a[1]]; return [across(from), ...Array.from({ length: n + 1 }, (_, i): Spot => { const t = Math.PI - (i / n) * (Math.PI / 2); return [c[0] + Math.cos(t) * (i ? r : c[0] - a[0]), i === n ? 0 : c[1] + Math.sin(t) * -a[1]] }), [to, 0]] }

/** Closes the open end of something that runs along a wall: where, which way from it, which way out; rectangles out from the wall and up. */
export function cap(s: Shape, [u, w]: Spot, away: Spot, out: Spot, rects: readonly (readonly [number, number, number, number])[], what: Paint) {
  for (const [a, b, v0, v1] of rects) { const p = (o: number, v: number): P3 => [u + out[0] * o, v, w + out[1] * o], all = [p(b, v0), p(a, v0), p(a, v1), p(b, v1)]; s.flat(out[1] * away[0] - out[0] * away[1] > 0 ? all : all.reverse(), what) }
}
/** A wall with openings under round bows, and square ones. */
export function wall(s: Shape, a: number, b: number, v0: number, v1: number, holes: Hole[], what: Paint = CREAM, w = 0, arches: Opening[] = [], deep = 0.35) {
  const all = (o: Opening): Hole => [o.c - o.r, o.c + o.r, o.foot, o.from + o.rise]; plain(s, a, b, v0, v1, [...holes, ...arches.map(all)], what, w); for (const o of arches) { const [p, q, c, d] = all(o); pierced(s, p, q, c, d, [o], what, deep, what, w) }
}
/** A window with a dark frame, so deep in the wall. */
export function light(s: Shape, h: Hole, { w = 0, deep = 0.35, cols = 2, rows = [0.72] as number[], side = CREAM as Paint, thick = 0.06 } = {}) { reveal(s, h, w, deep, side); glazed(s, h, w - deep, own(), cols, small ? [] : rows, thick, FRAME) }
/** An arched window. */
export function arched(s: Shape, o: Opening, w: number, deep = 0.35) {
  const back = w - deep; glass(s, o, back, own()); dragged(s, outline(o), [[-0.07, back], [-0.07, back + 0.07], [0, back + 0.07]], FRAME, false); for (const u of [-o.r / 3, o.r / 3]) s.box(o.c + u - 0.03, o.foot, back, o.c + u + 0.03, o.from + Math.sqrt(1 - 1 / 9) * o.rise, back + 0.06, FRAME, 'ktb'); s.box(o.c - o.r, o.from - 0.03, back, o.c + o.r, o.from + 0.03, back + 0.055, FRAME, 'klr')
}
/** A pierced wall of stone: panels with crosses and lozenges between plain pieces. */
export function pierce(s: Shape, a: number, b: number, [v0, v1]: readonly [number, number], w: number, what = CREAM) {
  const d = 0.13, n = Math.max(1, Math.round((b - a) / 2.9)), step = (b - a) / n, post = 0.3; s.box(a, v0, w - d, b, v0 + 0.3, w + d, what, 'b').box(a, v1 - 0.26, w - d - 0.03, b, v1, w + d + 0.03, what, '')
  for (let i = 0; i <= n; i++) { const u = a + i * step; s.box(Math.max(u - post, a), v0 + 0.3, w - d, Math.min(u + post, b), v1 - 0.26, w + d, what, 'tb') }
  const low = v0 + 0.3, high = v1 - 0.26, h = high - low, m = (low + high) / 2, t = 0.07; for (let i = 0; i < n; i++) { const p = a + i * step + post, q = a + (i + 1) * step - post, k = Math.max(1, Math.round((q - p) / h)), g = (q - p) / k; for (let j = 0; j < k; j++) { const c = p + (j + 0.5) * g, e = g / 2, f = h / 2; if (small) { s.bar([c - e, low, w], [c + e, high, w], 0.1, 0.12, what, [0, 0, 1]); s.bar([c - e, high, w], [c + e, low, w], 0.1, 0.12, what, [0, 0, 1]); continue } s.bar([c - e, m - 0.001, w], [c + e, m, w], 0.16, t, what).bar([c, low, w], [c, high, w], 0.16, t, what, [0, 0, 1]); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.bar([c + x * e, m, w], [c, m + y * f, w], 0.16, t, what, [0, 0, 1]); if (j) s.box(c - e - 0.035, low, w - 0.08, c - e + 0.035, high, w + 0.08, what, 'tb') } }
}
/** A parapet with small balusters set in it, from place to place. */
export function inset(s: Shape, c: number, half: number, v0: number, v1: number, w: number, what = CREAM) {
  quad(s, c - half, c + half, v0, v1, w + 0.006, SHADED); const n = Math.round((2 * half) / (small ? 0.36 : 0.2)), h = v1 - v0; for (let i = 0; i < n; i++) s.lathe([[0.045, v0], [0.075, v0 + h * 0.35], [0.04, v0 + h * 0.75], [0.06, v1]], small ? 3 : 4, what, c - half + ((i + 0.5) * 2 * half) / n, w, 1, [0.5, 1])
}
/** A column without hollows, its head of two scrolls. */
export function column(s: Shape, u: number, w: number, v0: number, v1: number, r: number, what: Paint = COLUMN) { shaft(s, u, w, v0, v1, r, 'rolled', what, fine(12)); if (!small) s.lathe([[r * 1.2, v0], [r, v0 + r], [r * 0.86, v1 - r]], 5, what, u, w, 1, [0, 0.5]) }

/** The great order: the wall behind it with its doors, columns, blocks, beam and cornice. `panel`: what is carved over each door. */
export function order(s: Shape, row: Row, panel: readonly ('pintura' | 'concierto' | 'escultura')[] | undefined) {
  const { from, to, bays, pairs, singles } = row, W = -1, doors = bays.map((c): Hole => [c - 0.78, c + 0.78, ...DOORS]); wall(s, from, to, SLAB[1] - 0.05, BLOCKS, doors, SHADED, W)
  for (const h of doors) { light(s, h, { w: W, deep: 0.25, rows: [0.12, 0.68], side: SHADED }); dragged(s, [[h[0], h[2]], [h[0], h[3]], [h[1], h[3]], [h[1], h[2]]], [[0, W], [0, W + 0.06], [0.16, W + 0.08], [0.18, W]], COLUMN) }
  s.flat([[from, SLAB[1], 0], [from, SLAB[1], W], [from, BLOCKS, W], [from, BLOCKS, 0]], ASHLAR).flat([[to, SLAB[1], W], [to, SLAB[1], 0], [to, BLOCKS, 0], [to, BLOCKS, W]], ASHLAR).flat([[from, BLOCKS, W], [to, BLOCKS, W], [to, BLOCKS, 0], [from, BLOCKS, 0]], SHADED)
  bays.forEach((c, i) => { const [v0, v1] = PANELS; if (panel) { block(s, c - 1.2, c + 1.2, v0 - 0.08, v1 + 0.06, W + 0.06, COLUMN, 'k', W); carve(s, panel[i % panel.length], c, v0 + 0.03, W + 0.07, 1.24) } else { block(s, c - 1.1, c + 1.1, v0, v1, W + 0.07, SHADED, 'k', W); carve(s, 'swag', c, (v0 + v1) / 2 + 0.1, W + 0.07, 1.1) } })
  for (const c of [...pairs.flatMap((p) => [p - 0.5, p + 0.5]), ...singles]) { s.box(c - 0.56, SLAB[1], -0.96, c + 0.56, SLAB[1] + 0.9, 0.12, COLUMN, 'kb'); column(s, c, -0.42, SLAB[1] + 0.9, CAPS, 0.42) }
  for (const [c, half] of [...pairs.map((p): Spot => [p, 1.02]), ...singles.map((p): Spot => [p, 0.52])]) { const line: Spot[] = [[c - half, W], [c - half, 0.02], [c + half, 0.02], [c + half, W]], v = CAPS; run(s, line, [[0, v], [0, v + 0.34], [0.07, v + 0.36], [0.07, v + 0.72], [0.14, v + 0.76], [0.22, v + 0.96], [0.22, BLOCKS], [0, BLOCKS + 0.01]], CREAM, false); s.flat(line.map(([u, w]): P3 => [u, v, w]).reverse(), SHADED) }
}
/** The beam over the columns with its teeth, the cornice. */
export function cornice(s: Shape, a: number, b: number, ends = '') {
  const v = BLOCKS; moulding(s, a, b, [[0, v], [0.16, v], [0.16, v + 0.3], [0.2, v + 0.32], [0.2, v + 0.62], [0.28, v + 0.68], [0.28, v + 0.98], [0.42, v + 1.02], [0.42, BEAM - 0.02], [0.74, BEAM + 0.04], [0.78, BEAM + 0.2], [0.86, BEAM + 0.34], [0.86, CORNICE], [-1.2, CORNICE + 0.02]], CREAM, 0, 0, ends); teeth(s, a, b, v + 0.72, v + 0.96, 0.2, 0.42, 0.34, CREAM)
}
/** The low storey on the cornice: windows between piers with three hollows, its own cornice and rail; the middle comes forward. */
export function lower(s: Shape, row: Row) {
  const { from, to, pairs, fore: [p, q] } = row, [v0, v1] = LOWER, out = (u: number) => (u > p && u < q ? 0.05 : -0.55), edges = [from, ...pairs.flatMap((c) => [c - 0.68, c + 0.68]), to]
  for (const [a, b] of [[from, p], [p, q], [q, to]] as const) {
    const w = out((a + b) / 2), holes = Array.from({ length: edges.length / 2 }, (_, i): Hole => [Math.max(edges[i * 2] + 0.25, a), Math.min(edges[i * 2 + 1] - (i * 2 + 2 === edges.length ? 0.25 : 0), b), v0, v1]).filter((h) => h[1] - h[0] > 0.3); wall(s, a, b, CORNICE, EAVES[0], holes, CREAM, w); for (const h of holes) light(s, h, { w, deep: 0.5, cols: h[1] - h[0] > 2 ? 3 : 1, rows: [] })
    moulding(s, a, b, [[w, EAVES[0] - 0.62], [w + 0.07, EAVES[0] - 0.6], [w + 0.07, EAVES[0] - 0.3], [w + 0.14, EAVES[0] - 0.26], [w + 0.18, EAVES[0]], [w + 0.5, EAVES[0] + 0.06], [w + 0.56, EAVES[0] + 0.2], [w + 0.62, EAVES[1]], [w - 0.1, EAVES[1] + 0.01], [w - 0.1, RAILED - 0.12], [w - 0.04, RAILED - 0.1], [w - 0.04, RAILED], [w - 0.4, RAILED], [w - 0.4, EAVES[1]]], CREAM, 0, 0, '')
  }
  for (const c of pairs) { const w = out(c); block(s, c - 0.6, c + 0.6, LOWER[0] - 0.2, LOWER[1] + 0.05, w + 0.1, CREAM, 'kb', w); block(s, c - 0.68, c + 0.68, LOWER[1] + 0.05, LOWER[1] + 0.32, w + 0.16, CREAM, 'k', w); for (const u of [-0.3, 0, 0.3]) quad(s, c + u - 0.07, c + u + 0.07, LOWER[0] + 0.25, LOWER[1] - 0.2, w + 0.106, SHADED) }
  for (const [u, e] of [[p, 1], [q, -1]] as const) { const side: P3[] = [[u, CORNICE, -0.55], [u, CORNICE, 0.05], [u, RAILED, 0.05], [u, RAILED, -0.55]]; s.flat(e > 0 ? side : side.reverse(), CREAM); cap(s, [u, 0], [-e, 0], [0, 1], [[0, 0.64, EAVES[0] + 0.1, EAVES[1]], [0, 0.22, EAVES[0] - 0.6, EAVES[0]]], CREAM) }
}
/** Five arches drawn back on the next floor, the ledge on them, the pierced wall of the terrace. */
export function arcade(s: Shape, { from, to, bays, back: w }: Row, a = from, b = to) {
  const arches = bays.map((c): Opening => ({ c, ...ARCH })); wall(s, a, b, EAVES[1] - 0.05, TERRACE[0], [], CREAM, w, arches, 0.55); for (const o of arches) { arched(s, o, w, 0.55); dragged(s, outline(o), small ? [[0, w], [0, w + 0.05], [0.2, w + 0.05], [0.2, w]] : [[0, w], [0, w + 0.04], [0.1, w + 0.05], [0.11, w + 0.09], [0.24, w + 0.09], [0.25, w]], CREAM) }
  if (w < -1) s.flat([[a, EAVES[1] + 0.005, -0.3], [b, EAVES[1] + 0.005, -0.3], [b, EAVES[1] + 0.005, w], [a, EAVES[1] + 0.005, w]], FLOOR)
  moulding(s, a, b, [[w, TERRACE[0] - 0.2], [w + 0.1, TERRACE[0] - 0.16], [w + 0.26, TERRACE[0]], [w + 0.3, TERRACE[0] + 0.14], [w - 0.4, TERRACE[0] + 0.15]], CREAM, 0, 0, ''); pierce(s, a, b, [TERRACE[0] + 0.14, TERRACE[1]], w - 0.02)
}
