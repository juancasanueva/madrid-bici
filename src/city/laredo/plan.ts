/** Gran Vía 1, built in 1916 and 1917 to plans of Eladio Laredo for Luis Ocharán: how high its parts go over the sea of the map, what it is made of, the small pieces its tower and its fronts share. Widths are those of the land register, all else was read from photographs. */
import { small } from '../../core/small'
import { along, block, both, carve, curl, fine, glazed, IRON, moulding, own, quad, reveal, slab, tendril, type Hole } from '../canalejas/plan'
import { dragged } from '../cibeles/masonry'
import { run } from '../espana/mould'
import { glass, outline, pierced, type Opening } from '../jeronimos/gothic'
import { lit } from '../mayor/arcades'
import { plain } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { strokes, write } from '../strokes'
import type { Spot } from '../thing'

/** Walls painted white long ago, the same in their own shade, in joints; the dark stone about the shops under the tower, that of the piers up the street; dark wood, iron painted brown, slate, zinc, what lies on the roofs. */
export const STONE = lit(paint([0.69, 0.668, 0.615], 'stone', { rough: 0.8 })), SHADED = lit(paint([0.47, 0.452, 0.41], 'stone', { rough: 0.86, shade: 0.25 })), JOINT = lit(paint([0.34, 0.325, 0.29], 'plain', { rough: 0.9 }))
export const DARKSTONE = lit(paint([0.034, 0.042, 0.037], 'stone', { rough: 0.3 })), PIER = lit(paint([0.56, 0.53, 0.47], 'blocks', { rough: 0.84 })), GRANITE = lit(paint([0.3, 0.295, 0.28], 'blocks', { rough: 0.84 })), WOOD = paint([0.03, 0.024, 0.021], 'plain', { rough: 0.45 }), BRASS = paint([0.5, 0.33, 0.12], 'plain', { rough: 0.35, metal: 0.5 })
export const SLATE = paint([0.11, 0.115, 0.13], 'slate', { rough: 0.55 }), ZINC = paint([0.3, 0.31, 0.32], 'plain', { rough: 0.5, metal: 0.25 }), FLOOR = paint([0.36, 0.34, 0.3], 'plain', { rough: 0.95 }), LETTERS = paint([0.8, 0.76, 0.66], 'plain', { rough: 0.5 })
/** The small stones of its mosaics: the ground like old gold, leaves and tendrils, flowers. */
const stone = (tone: P3) => lit(paint(tone, 'mosaic', { rough: 0.42 }))
export const AMBER = stone([0.42, 0.2, 0.065]), TEAL = stone([0.045, 0.2, 0.19]), BLUE = stone([0.05, 0.1, 0.27]), LEMON = stone([0.62, 0.45, 0.12]), ROSE = stone([0.42, 0.1, 0.07]), PEARL = stone([0.62, 0.58, 0.47])

/** How far its walls go down; so much higher lie the floors up the street. */
export const DOWN = 8.9, UP = 1.06
/** Under the tower and beside it: the head of the shops, the string on them; the low rail, the window over it, its frieze; the great ledge, the stone rail on it. The windows of the first floor, those of the second on their bowls of stone, the iron before them. The heads of the columns, what lies on them, the slab with the long balcony, its rail. Two more rows of windows, the first under a panel, the second on bowls again; the cornice, and that over the columns. */
export const SHOP = 14.55, STRING = [14.75, 15.05] as const, LOW = [15.1, 15.7] as const, MEZZANINE = [15.88, 17.38] as const, FRIEZE = [17.5, 17.9] as const, LEDGE = [18.02, 18.3] as const, RAIL = 19.14
export const first = (c: number, up = 0): Opening => ({ c, foot: LEDGE[1] + up, from: 20.3 + up, r: 0.62, rise: 0.6 }), second = (c: number, up = 0): Opening => ({ c, foot: 22.25 + up, from: 24.25 + up, r: 0.6, rise: 0.4 })
export const BOWL = [21.68, 22.25] as const, CAPS = [23.5, 23.95] as const, BLOCK = [23.95, 24.57] as const, CROWN = 25.38, SLAB = [26.05, 26.34] as const, IRONS = 27.1, THIRD = [26.36, 28] as const, PANEL = [28.4, 28.9] as const, BOWLS = [28.95, 29.5] as const, FOURTH = [29.5, 31.35] as const, CORNICE = [31.95, 32.5] as const, BEAM = [32.1, 33] as const, CREST = 33.5
/** The round gables: the middle of their bows, how wide the mosaic is to a side, how wide the bow about it. */
export const GABLE = { v: 32.62, r: 1.14, out: 1.85, foot: 31.7 }
export const COLUMN = 1.72

/** Two lines of brass along the dark stone over the shops. */
export const lines = (s: Shape, a: number, b: number, v: number) => { for (const y of [v, v + 0.14]) moulding(s, a, b, [[0, y], [0.05, y + 0.01], [0.05, y + 0.05], [0, y + 0.06]], BRASS, 0, 0, '') }
/** A wall with openings under bows, and square ones; the sides of the square ones are for what stands in them. */
export function wall(s: Shape, a: number, b: number, v0: number, v1: number, arches: Opening[], holes: Hole[], what = STONE, deep = 0.3, w = 0) {
  const all = (o: Opening): Hole => [o.c - o.r, o.c + o.r, o.foot, o.from + o.rise]; plain(s, a, b, v0, v1, [...holes, ...arches.map(all)], what, w)
  for (const o of arches) { const [p, q, c, d] = all(o); pierced(s, p, q, c, d, [o], what, deep, what, w) }
}
/** Into how many pieces half a bow over a window is cut. */
const ARC = small ? 3 : 5
/** An arched window of two leaves, and the frame of stone about it that comes forward in steps. */
export function bowed(s: Shape, o: Opening, deep = 0.3, w = 0) {
  const back = w - deep, top = o.from + o.rise; glass(s, o, back, own()); dragged(s, outline(o, ARC), [[-0.07, back], [-0.07, back + 0.07], [0, back + 0.07]], WOOD, false); s.box(o.c - 0.05, o.foot, back, o.c + 0.05, top - 0.03, back + 0.08, WOOD, 'ktb'); s.box(o.c - o.r, o.foot, back, o.c + o.r, o.foot + 0.14, back + 0.06, WOOD, 'klrb')
  dragged(s, outline(o, ARC), small ? [[0, w], [0, w + 0.06], [0.24, w + 0.09], [0.26, w]] : [[0, w], [0, w + 0.05], [0.1, w + 0.1], [0.18, w + 0.14], [0.25, w + 0.12], [0.26, w]], STONE)
}
/** A square window. */
export function light(s: Shape, h: Hole, { deep = 0.28, w = 0, cols = 2, rows = [0.76] as number[], what = WOOD, side = STONE } = {}) { reveal(s, h, w, deep, side); glazed(s, h, w - deep, own(), cols, small ? [] : rows, 0.065, what) }
/** The same under a frame that closes over it in a low bow. */
export function hooded(s: Shape, c: number, half: number, [v0, v1]: readonly [number, number], crown: number, w = 0) {
  light(s, [c - half, c + half, v0, v1], { w, rows: [] }); const o: Opening = { c, foot: v0, from: v1 - 0.06, r: half + 0.1, rise: crown - v1 - 0.16 }
  dragged(s, outline(o, 4), small ? [[0, w], [0, w + 0.07], [0.22, w + 0.09], [0.24, w]] : [[0, w], [0, w + 0.05], [0.09, w + 0.1], [0.18, w + 0.15], [0.23, w + 0.13], [0.24, w]], STONE)
}
/** A flat frame round a square window. */
export function framed(s: Shape, [a, b, c, d]: Hole, wide = 0.16, w = 0, out = 0.06) { for (const [p, q] of [[a - wide, a], [b, b + wide]]) block(s, p, q, c, d, w + out, STONE, 'kb', w); block(s, a - wide, b + wide, d, d + wide, w + out, STONE, 'k', w); if (!small) block(s, a - wide - 0.03, b + wide + 0.03, d + wide, d + wide + 0.05, w + out + 0.05, STONE, 'k', w) }

/** A railing of iron on a line of the plan: two rails, uprights that swell low down. There are some nine hundred of them, hence so few sides. */
export function irons(s: Shape, line: readonly Spot[], v: number, high: number, gap = 0.17) {
  for (let i = 0; i + 1 < line.length; i++) { const [[a, b], [c, d]] = [line[i], line[i + 1]], n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / gap / (small ? 2 : 1))); for (const [y, t] of [[v + 0.1, 0.035], [v + high, 0.05]] as const) s.bar([a, y, b], [c, y, d], 0.045, t, IRON); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, u = a + (c - a) * t, w = b + (d - b) * t; if (small) s.box(u - 0.013, v, w - 0.013, u + 0.013, v + high, w + 0.013, IRON, 'tb'); else s.lathe([[0.014, v], [0.034, v + 0.3], [0.014, v + high]], 4, IRON, u, w) } }
}
/** Half an oval on the plan, from left to right. */
export const swell = (c: number, half: number, out: number, n = small ? 5 : 7): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const t = Math.PI * (1 - i / n); return [c + Math.cos(t) * half, Math.sin(t) * out] })
/** A balcony like half a bowl, a railing of iron that swings out with it. */
export function bowl(s: Shape, c: number, [v0, v1]: readonly [number, number], rail: number, half = 0.98, out = 0.58) {
  const h = v1 - v0, n = small ? 7 : 12; s.lathe([[half * 0.3, v0], [half * 0.72, v0 + h * 0.24], [half * 0.9, v0 + h * 0.5], [half * 0.95, v0 + h * 0.72], [half * 1.03, v0 + h * 0.8], [half * 1.03, v1]], n, STONE, c, 0, out / half, [0.5, 1])
  s.flat(swell(c, half * 1.03, out * 1.03).reverse().map(([u, w]): P3 => [u, v1, w]).reverse(), STONE); irons(s, swell(c, half - 0.05, out - 0.05), v1, rail - v1)
}
/** A long railing of iron between blocks of stone: from place to place, where the blocks stand. */
export function rails(s: Shape, a: number, b: number, v: number, high: number, w: number, blocks: readonly Spot[]) {
  let from = a; for (const [c, half] of [...blocks, [b, 0] as const]) {
    if (c - half - from > 0.25) { irons(s, [[from, w], [c - half, w]], v, high) }
    if (half) { s.box(c - half, v, w - 0.2, c + half, v + high - 0.06, w + 0.16, STONE, 'bt').box(c - half - 0.07, v + high - 0.06, w - 0.26, c + half + 0.07, v + high + 0.1, w + 0.23, STONE, '') } from = c + half
  }
}
/** A rail of stone on a ledge, its blocks at `blocks`. */
export function stones(s: Shape, a: number, b: number, v: number, high: number, w: number, blocks: readonly Spot[], gap = 0.3) {
  const top = v + high, k = high - 0.27, d = 0.13; let from = a; for (const [c, half] of [...blocks, [b, 0] as const]) {
    const to = c - half; if (to - from > 0.15) { s.box(from, v, w - d, to, v + 0.12, w + d, STONE, 'lrb').box(from, top - 0.15, w - d - 0.02, to, top, w + d + 0.02, STONE, 'lr'); along(from, to, small ? gap * 1.25 : gap, (u) => s.lathe([[0.06, v + 0.12], [0.092, v + 0.12 + k * 0.32], [0.043, v + 0.12 + k * 0.75], [0.07, top - 0.15]], small ? 4 : 5, STONE, u, w)) }
    if (half) s.box(c - half, v, w - d - 0.05, c + half, top + 0.03, w + d + 0.05, STONE, 'b'); from = c + half
  }
}
/** A low rail of stone set in the wall under a window, a shield in its middle; `closed`: panels to both sides of it, no balusters. */
export function parapet(s: Shape, a: number, b: number, closed = false) {
  const [v0, v1] = LOW, w = 0; quad(s, a, b, v0, v1, w + 0.004, SHADED); s.box(a, v1 - 0.1, w, b, v1, w + 0.14, STONE, 'k').box(a, v0, w, b, v0 + 0.07, w + 0.12, STONE, 'k'); const m = (a + b) / 2, h = v1 - v0 - 0.17
  if (closed) both((e) => block(s, Math.min(m + e * 0.22, m + e * ((b - a) / 2 - 0.08)), Math.max(m + e * 0.22, m + e * ((b - a) / 2 - 0.08)), v0 + 0.13, v1 - 0.16, 0.05, STONE)); else along(a + 0.05, b - 0.05, 0.21, (u) => { if (Math.abs(u - m) > 0.17) s.lathe([[0.04, v0 + 0.07], [0.075, v0 + 0.07 + h * 0.34], [0.035, v0 + 0.07 + h * 0.7], [0.055, v1 - 0.1]], small ? 4 : 5, STONE, u, w + 0.05, 1, [0.5, 1]) }); slab(s, [[m - 0.08, v0 + 0.07], [m + 0.08, v0 + 0.07], [m + 0.15, v1 - 0.1], [m - 0.15, v1 - 0.1]], w, w + 0.11, STONE, false, 'ktb')
}
/** Flowers like buttons in a row. */
export function rosettes(s: Shape, a: number, b: number, v: number, w = 0, r = 0.11, gap = 0.62) {
  const n = fine(8), ring = (u: number, q: number, out: number) => Array.from({ length: n }, (_, i): P3 => { const t = (i / n) * Math.PI * 2; return [u + Math.cos(t) * q, v + Math.sin(t) * q, out] })
  along(a, b, gap, (u) => { const line = ring(u, r * 1.5, w), top = ring(u, r * 1.2, w + 0.05); for (let i = 0; i < n; i++) { const k = (i + 1) % n; s.flat([line[i], line[k], top[k], top[i]], STONE) } s.flat(ring(u, r * 1.2, w + 0.05), STONE); s.flat(ring(u, r * 0.6, w + 0.054), SHADED) })
}
/** A scroll that carries a ledge, flat leaves down its front. */
export function console(s: Shape, u: number, v: number, high = 1.25, out = 0.72, wide = 0.34) { curl(s, u, v, high, out, wide, 0, STONE); block(s, u - wide / 2 - 0.06, u + wide / 2 + 0.06, v - 0.1, v, out + 0.1, STONE); if (!small) carve(s, 'drop', u, v - high * 0.52, out * 0.42, 0.34) }

/** One of the columns on the great ledge: a square foot, the shaft with cloth about it and a collar of leaves, its head. */
export function column(s: Shape, u: number, up = 0, w = 0.5) {
  const v = LEDGE[1] + up, r = 0.205, n = fine(12), top = CAPS[0] + up; s.box(u - 0.31, v, w - 0.31, u + 0.31, v + 0.86, w + 0.31, STONE, 'b').box(u - 0.35, v + 0.86, w - 0.35, u + 0.35, v + 0.96, w + 0.35, STONE, 'b')
  s.lathe([[r * 1.45, v + 0.96], [r * 1.5, v + 1.03], [r * 1.25, v + 1.09], [r * 1.34, v + 1.15], [r, v + 1.24]], n, STONE, u, w).lathe([[r, v + 1.24], [r, v + 3.2], [r * 0.88, top]], n, STONE, u, w)
  s.lathe([[r, v + 2.6], [r * 1.16, v + 2.63], [r * 1.16, v + 2.7], [r, v + 2.73]], n, STONE, u, w)
  if (!small) for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, at = (q: number, t: number, h: number): P3 => [u + Math.cos(a + t) * q, h, w + Math.sin(a + t) * q]; s.flat([at(r * 1.03, 0.3, v + 2.82), at(r * 1.03, -0.3, v + 2.82), at(r * 1.1, -0.24, v + 3.12), at(r * 1.2, 0, v + 3.32), at(r * 1.1, 0.24, v + 3.12)], STONE) }
  carve(s, 'faja', u, v + 1.35, w, 1); carve(s, 'corinth', u, top, w, 0.44)
}
/** What lies on the columns: three bands one over the other, on a line of the plan about them. */
export const entablature = (s: Shape, line: Spot[], up = 0) => { const [v0, v1] = [BLOCK[0] + up, BLOCK[1] + up]; run(s, line, [[0, v0], [0, v0 + 0.16], [0.05, v0 + 0.17], [0.05, v0 + 0.33], [0.1, v0 + 0.34], [0.1, v0 + 0.48], [0.18, v0 + 0.54], [0.18, v1], [-0.3, v1 + 0.01]], STONE, false); s.flat(line.map(([u, w]): P3 => [u, v0 + 0.002, w]).reverse(), STONE) }
/** The bows from column to column, before the wall, and the hollow that swings out over them to the slab. */
export function apron(s: Shape, a: number, b: number, bows: readonly Spot[], up = 0, w = 0.62, ends = true) {
  const v0 = BLOCK[1] + up, v1 = CROWN + 0.16 + up, holes = bows.map(([c, r]): Opening => ({ c, foot: v0, from: v0 + 0.02, r, rise: CROWN - BLOCK[1] })); plain(s, a, b, v0, v1, holes.map((o) => [o.c - o.r, o.c + o.r, v0, v1]), STONE, w)
  // Over each bow up to the top of the wall; its hollow, which is open below.
  for (const o of holes) { const line = outline(o); for (let i = 0; i + 1 < line.length; i++) { const [[x, y], [p, q]] = [line[i], line[i + 1]]; if (p - x > 1e-4) s.flat([[x, y, w], [p, q, w], [p, v1, w], [x, v1, w]], STONE); s.flat([[x, y, 0], [p, q, 0], [p, q, w], [x, y, w]], STONE) } }
  for (const o of holes) dragged(s, outline(o), small ? [[0, w], [0, w + 0.06], [0.2, w + 0.08], [0.2, w]] : [[0, w], [0, w + 0.05], [0.07, w + 0.05], [0.08, w + 0.1], [0.15, w + 0.1], [0.2, w + 0.06], [0.2, w]], STONE, false)
  const top = SLAB[0] + up, form: Spot[] = [[w, v1 - 0.01], [w + 0.03, v1 + 0.16], [w + 0.1, v1 + 0.3], [w + 0.24, top - 0.08], [w + 0.4, top]]; moulding(s, a, b, form, STONE, 0, 0, '')
  if (ends) for (const [u, e] of [[a, -1], [b, 1]] as const) { const side: P3[] = [[u, top, 0], [u, v0, 0], [u, v0, w], [u, v1, w], ...form.slice(1).map(([x, y]): P3 => [u, y, x])]; s.flat(e > 0 ? [side[0], ...side.slice(1).reverse()] : side, STONE) }
}
/** A round gable: the bow in steps, in it a picture of small stones over the head of the window. */
export function gable(s: Shape, c: number, up = 0, back = -0.6, solid = true, ground = AMBER) {
  const { v, r, out, foot } = GABLE, o: Opening = { c, foot: foot + up, from: v + up, r, rise: r }, line = outline(o, small ? 5 : 9), w = -0.16
  s.flat(line.map(([x, y]): P3 => [x, y, w]).reverse(), ground); scrolls(s, c, v + up, w + 0.006)
  const bow = line.slice(1, -1); dragged(s, [[c - r, BEAM[1] - 0.4 + up], ...bow, [c + r, BEAM[1] - 0.4 + up]], small ? [[0, w], [0, 0.06], [0.3, 0.2], [0.52, 0.4], [out - r, 0.5], [out - r, back]] : [[0, w], [0, 0.05], [0.13, 0.06], [0.14, 0.15], [0.28, 0.16], [0.3, 0.27], [0.46, 0.29], [0.48, 0.41], [0.62, 0.43], [out - r, 0.5], [out - r, back]], STONE, false)
  if (solid) s.flat(bow.map(([x, y]): P3 => [c + (x - c) * (out / r), v + up + (y - v - up) * (out / r), back]), STONE)
}
/** What grows on that picture: a stem in the middle with tendrils to both sides, flowers in their hearts. */
function scrolls(s: Shape, c: number, v: number, w: number) {
  const bloom = (x: number, y: number, r: number, what: Paint, heart: Paint) => { s.flat(Array.from({ length: fine(10) }, (_, i): P3 => { const t = (i / fine(10)) * Math.PI * 2, q = i % 2 ? r : r * 0.66; return [x + Math.cos(t) * q, y + Math.sin(t) * q, w + 0.004] }), what, true); s.flat(Array.from({ length: 5 }, (_, i): P3 => { const t = (i / 5) * Math.PI * 2; return [x + Math.cos(t) * r * 0.34, y + Math.sin(t) * r * 0.34, w + 0.008] }), heart) }
  both((e) => {
    for (const [x, y, r, from, turns, what] of [[0.3, 0.28, 0.25, Math.PI, -1.35, TEAL], [0.62, 0.52, 0.2, Math.PI * 1.1, 1.3, BLUE], [0.72, 0.1, 0.24, Math.PI, -1.3, LEMON], [0.9, -0.32, 0.19, Math.PI * 0.6, 1.25, TEAL], [0.32, 0.78, 0.2, Math.PI * 1.3, 1.3, LEMON], [0.92, -0.68, 0.16, Math.PI * 0.5, -1.2, BLUE]] as const) tendril(s, c + e * x, v + y, w, r, e > 0 ? from : Math.PI - from, e * turns, what, 0.032, small ? 6 : 12)
    bloom(c + e * 0.3, v + 0.3, 0.075, ROSE, LEMON); bloom(c + e * 0.64, v + 0.5, 0.07, PEARL, ROSE); bloom(c + e * 0.73, v + 0.1, 0.08, BLUE, PEARL); if (!small) { bloom(c + e * 0.9, v - 0.33, 0.06, ROSE, PEARL); bloom(c + e * 0.33, v + 0.79, 0.06, TEAL, LEMON); for (const [x, y, a] of [[0.14, 0.52, 0.5], [0.5, 0.06, -0.7], [0.5, 0.86, 1.1], [0.98, 0.24, 0.2], [0.72, -0.5, -1.2]] as const) { const at = (q: number, t: number): P3 => [c + e * (x + Math.cos(a + t) * q), v + y + Math.sin(a + t) * q, w + 0.002]; s.flat([at(0, 0), at(0.09, 0.5), at(0.19, 0), at(0.09, -0.5)], e > 0 ? TEAL : TEAL, true) } }
  })
  slab(s, [[c - 0.035, v - 0.4], [c + 0.035, v - 0.4], [c + 0.02, v + 0.86], [c - 0.02, v + 0.86]], w, w + 0.006, TEAL, false, 'k'); bloom(c, v + 0.92, 0.12, LEMON, ROSE); bloom(c, v + 0.45, 0.1, PEARL, BLUE)
}

/** A shop in its opening: a board with its name on top, panes over a sill, a door; `low`: how high the pavement lies. */
export function shop(s: Shape, [a, b, head]: readonly [number, number, number], low: number, name: string, { board = WOOD as Paint, frame = WOOD as Paint, sill = DARKSTONE as Paint, door = 0 as -1 | 0 | 1 | 2, deep = 0.35, high = 0.62, side = DARKSTONE as Paint } = {}) {
  const back = -deep, top = high > 0.1 ? head - high : head, foot = low + 0.45, wide = Math.min(1.05, (b - a) * 0.42), d = door === 2 ? NaN : door === 0 ? (a + b) / 2 : door > 0 ? b - wide / 2 - 0.06 : a + wide / 2 + 0.06, panes: Spot[] = door === 2 ? [[a, b]] : [[a, d - wide / 2], [d + wide / 2, b]]
  reveal(s, [a, b, DOWN, head], 0, deep, side); s.flat([[a, head, back], [b, head, back], [b, head, 0], [a, head, 0]], side); if (high > 0.1) { s.box(a, top, back - 0.02, b, head, -0.06, board, 'kt'); const size = Math.min(0.3, (b - a - 0.4) / strokes(name).wide); write(s, name, (a + b) / 2, head - high / 2 - size / 2, -0.055, size, size * 0.17, LETTERS, 0.008) }
  for (const [p, q] of panes) if (q - p <= 0.12) s.box(p, DOWN, back - 0.02, q, top, back + 0.06, frame, 'kb'); else { s.box(p, DOWN, back - 0.02, q, foot, back + 0.2, sill, 'kb'); glazed(s, [p, q, foot, top], back + 0.02, own(), q - p > 1.9 ? 3 : q - p > 1.2 ? 2 : 1, small ? [] : [0.8], 0.045, frame) }
  if (door === 2) return; glazed(s, [d - wide / 2, d + wide / 2, low + 0.03, top], back - 0.02, own(), wide > 0.9 ? 2 : 1, small ? [] : [0.2, 0.8], 0.06, frame); s.box(d - wide / 2, DOWN, back - 0.04, d + wide / 2, low + 0.04, 0.02, GRANITE, 'kb')
}
export { glass, pierced }
