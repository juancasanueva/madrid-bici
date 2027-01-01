/** The priest's house of San José, built between 1910 and 1913 in place of the first one that fell for the Gran Vía, its front after a drawing of Juan Moya: how high its parts go over the pavement at its corner, what it is made of, where its windows are, the small pieces its two fronts and its corner share. Widths are those of the land register, all else was read from photographs. */
import { small } from '../../../core/small'
import { dragged } from '../../cibeles/masonry'
import { glass, outline, type Opening } from '../../jeronimos/gothic'
import { lit } from '../../mayor/arcades'
import { paint, type P3, type Paint, type Shape } from '../../shape'
import { strokes, write } from '../../strokes'
import { turned, type Spot } from '../../thing'
import { outwards } from '../../espana/mould'
import type { Round, Straight } from '../../wound'
import { along, block, both, curl, fine, glazed, IRON, LETTERS, moulding, own, quad, reveal, slab, tendril, type Hole } from '../../canalejas/plan'
import { BAY, FRONT as ALCALA, SIDE as MARQUES } from '../places'

/** Plastered walls of a pale cream, grey stone about all that opens in them, blocks of granite in the street; dark brown wood, slats, the carved door, dark boards, red tiles. */
export const CREAM = lit(paint([0.68, 0.575, 0.45], 'plain', { rough: 0.88 })), GREY = lit(paint([0.32, 0.332, 0.3], 'plain', { rough: 0.82 })), SHADE = lit(paint([0.19, 0.195, 0.175], 'plain', { rough: 0.88 })), BLOCKS = lit(paint([0.43, 0.425, 0.395], 'blocks', { rough: 0.84 }))
export const WOOD = paint([0.05, 0.027, 0.017], 'plain', { rough: 0.5 }), SLATS = paint([0.085, 0.045, 0.028], 'plain', { rough: 0.62 }), DOOR = lit(paint([0.25, 0.105, 0.04], 'plain', { rough: 0.5 })), PANEL = lit(paint([0.155, 0.062, 0.024], 'plain', { rough: 0.55 })), BOARD = paint([0.03, 0.033, 0.04], 'plain', { rough: 0.5 }), CLARET = paint([0.1, 0.022, 0.026], 'plain', { rough: 0.5 }), PINE = paint([0.022, 0.06, 0.045], 'plain', { rough: 0.5 }), TILES = paint([0.3, 0.165, 0.115], 'slate', { rough: 0.85 }), FLOOR = paint([0.35, 0.325, 0.28], 'plain', { rough: 0.95 })

/** How far its walls go down. Over the pavement: the foot; where the arches of the shops spring, how much they rise; the small windows over them; the ledge that carries the balconies; the windows of three floors; the string under the last of them, the frieze, the cornice, the rail on it with its foot. */
export const DOWN = -1.1, FOOT = 0.85, SPRING = 3.75, RISE = 0.42, MEZZANINE = [5.95, 7.15] as const, LEDGE = [7.95, 8.35] as const, FIRST = [8.35, 11.35] as const, SECOND = [13.3, 14.98] as const, STRING = [15.85, 16.28] as const, THIRD = [16.38, 18.55] as const, FRIEZE = 18.75, CORNICE = [19.5, 20] as const, RAIL = [20.35, 21.25] as const
/** The same of what stands out from it, the bay on the corner and a bow beside it on either front: the arched windows, the string under their last ledge, that ledge, the stone rail on it. */
export const ARCHED = [9.3, 11.1] as const, UPPER = [13.3, 15.3] as const, BELT = [15.72, 15.95] as const, LID = [16.3, 16.92] as const, STONE = 17.95

/** A front: how long it is, the middle of its bow, the windows beside it, from where to where its balcony goes, the shops under it and what they sell. The bow stands at the end where the corner is. */
export interface Row { long: number; corner: 0 | 1; bow: number; axes: readonly number[]; balcony: Spot; quoins: Spot; pins: readonly number[]; knobs: readonly number[]; shops: readonly { u: number; name: string; board: Paint; door: -1 | 0 | 1 }[]; top: Spot[] }
export const CALLE: Row = {
  long: 15.352, corner: 0, bow: 1.35, axes: [5.05, 8.72, 12.38], balcony: [3.55, 13.85], quoins: [2.78, 15.352], pins: [0.3, 2.5, 14.75], knobs: [6.55, 10.55], top: [[-1.1, -1.42], [0, 0], [15.352, 0], [16.23, -0.66]],
  shops: [{ u: 1.35, name: 'LA HORQUILLA', board: BOARD, door: 0 }, { u: 5.05, name: 'EL MANTÓN', board: CLARET, door: 1 }, { u: 8.72, name: 'POSTALES', board: BOARD, door: -1 }, { u: 12.38, name: 'EL CARAMELO', board: PINE, door: 1 }],
}
export const VALDEIGLESIAS: Row = {
  long: 18.297, corner: 1, bow: 16.65, axes: [2.6, 6.07, 9.54, 13], balcony: [0.5, 14.15], quoins: [0, 15.2], pins: [0.75, 15.35, 17.95], knobs: [4.35, 8, 11.65], top: [[0, -2.3], [0, 0], [18.297, 0], [19.24, -1.52]],
  shops: [{ u: 2.6, name: 'LIBROS VIEJOS', board: PINE, door: -1 }, { u: 6.07, name: 'EL DEDAL', board: BOARD, door: 1 }, { u: 9.54, name: 'PAPELERÍA', board: CLARET, door: -1 }, { u: 13, name: 'BOTONES', board: BOARD, door: 1 }, { u: 16.65, name: 'SELLOS', board: PINE, door: 0 }],
}
/** Half as wide as a shop, as a window over it, as one of the first floor and those over it, as those of the last. */
export const HALF = { shop: 1.08, mezzanine: 0.8, first: 0.66, last: 0.62 }

/** A bow: half as wide as it is and how far it comes out from the wall; the round wall that gives, half as long as it is. */
export const BOW = { half: 1.42, out: 0.64 }, CURVE = (BOW.half ** 2 + BOW.out ** 2) / (2 * BOW.out), SWEEP = Math.asin(BOW.half / CURVE) * CURVE
export const swung = (front: Straight, c: number): Round => { const [x, z] = turned({ x: front.from[0], z: front.from[1], turn: front.turn }, c, BOW.out - CURVE); return { x, z, r: CURVE, turn: front.turn } }

/** The corner, told from the axis of its bay: u to the right as one looks at it, w out to the street. The round wall, in its middle a flat piece that stands forward; how far it goes to either side; the wall under it in the street. */
export const AXIS: Straight = { from: [BAY.x, BAY.z], turn: BAY.turn }, FLAT = { half: 1.35, w: 4.3 }, EDGE = 0.6665, NEAR = Math.asin(FLAT.half / BAY.r), SHOULDER: Spot = [3.02, 3.306], GROUND: Spot[] = [[-SHOULDER[0], SHOULDER[1]], [-1.55, 3.38], [1.55, 3.38], SHOULDER]
const bend = (from: number, to: number, n = small ? 3 : 6): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const a = from + ((to - from) * i) / n; return [Math.sin(a) * BAY.r, Math.cos(a) * BAY.r] })
/** The plan of its walls: the left of the round ones, the flat one, the right round one. */
export const LEFT: Spot[] = [[-SHOULDER[0], SHOULDER[1]], ...bend(-EDGE, -NEAR)], RIGHT: Spot[] = [...bend(NEAR, EDGE), SHOULDER], AROUND: Spot[] = [...LEFT, [-FLAT.half, FLAT.w], [FLAT.half, FLAT.w], ...RIGHT]
/** A ledge along such a line goes on into the house at both ends, that nobody sees where it stops. */
export const tucked = (line: Spot[]): Spot[] => [[-3.1, 2.85], ...line, [3.1, 2.85]]
/** How far in the last walls of both fronts turn back to the turret: between them lies the floor on the bay. */
export const RETURN: Spot = [1.42, 2.5]
/** Such a line so far out. */
export const wider = (line: Spot[], by: number): Spot[] => { const out = outwards(line, false); return line.map(([u, w], i): Spot => [u + out[i][0] * by, w + out[i][1] * by]) }
/** The turret: its axis on that plan, how far its round wall stands from it, where that runs into the flat front before it, half as wide as that is and how far out. Over the pavement: its floor, its arched window, the ledge on that, the round one, the ledge on its pillars, its cornice, the rail. */
export const TURRET = { w: 1.34, r: 2.05, half: 1.45, front: 3.74, floor: 16.92, arch: 19.55, shelf: [20.95, 21.2] as const, eye: 22.3, neck: 23.55, cornice: [24.3, 24.95] as const, rail: 25.95 }
/** Its plan, from its right front corner round the back to the left one. */
export const DRUM: Spot[] = (() => { const a = Math.asin(TURRET.half / TURRET.r), n = small ? 10 : 20; return [[TURRET.half, TURRET.front], ...Array.from({ length: n + 1 }, (_, i): Spot => { const t = a + ((Math.PI * 2 - a * 2) * i) / n; return [Math.sin(t) * TURRET.r, TURRET.w + Math.cos(t) * TURRET.r] }), [-TURRET.half, TURRET.front]] })()
/** Where the axes of both fronts lie. */
export const FRONTS = [[ALCALA, CALLE], [MARQUES, VALDEIGLESIAS]] as const

/** A window in the wall; `shut`: behind leaves with slats. */
export function light(s: Shape, h: Hole, { deep = 0.28, w = 0, cols = 2, rows = [0.76] as number[], shut = false } = {}) {
  reveal(s, h, w, deep, GREY); if (!shut) { glazed(s, h, w - deep, own(), cols, small ? [] : rows, 0.07, WOOD); return }
  const [a, b, c, d] = h, m = (a + b) / 2; quad(s, a, b, c, d, w - deep - 0.005, WOOD); for (const [p, q] of [[a, m - 0.01], [m + 0.01, b]]) { s.box(p, c, w - deep, q, d, w - deep + 0.05, WOOD, 'ktb'); if (small) { quad(s, p + 0.07, q - 0.07, c + 0.1, d - 0.1, w - deep + 0.055, SLATS); continue } const n = Math.round((d - c - 0.2) / 0.13); for (let i = 0; i < n; i++) { const v = c + 0.1 + i * 0.13; s.flat([[p + 0.07, v, w - deep + 0.075], [q - 0.07, v, w - deep + 0.075], [q - 0.07, v + 0.12, w - deep + 0.052], [p + 0.07, v + 0.12, w - deep + 0.052]], SLATS) } }
}
/** A flat frame round an opening; `ears`: how much wider it is at its upper corners. */
export function framed(s: Shape, [a, b, c, d]: Hole, wide: number, ears = 0, w = 0, out = 0.07) {
  for (const [p, q] of [[a - wide, a], [b, b + wide]]) block(s, p, q, c, d, w + out, GREY, 'kb', w)
  block(s, a - wide - ears, b + wide + ears, d, d + wide, w + out + 0.01, GREY, 'k', w); if (ears) both((e) => { const u = e < 0 ? a - wide - ears : b + wide; block(s, u, u + ears, d - 0.32, d, w + out + 0.005, GREY, 'kt', w) })
}
/** The stepped stone over the windows of the first floor, a drop in its middle. */
export function steps(s: Shape, c: number, v: number, half: number, w = 0) {
  const line: Spot[] = [[1, 0], [1, 0.13], [0.72, 0.13], [0.72, 0.3], [0.45, 0.3], [0.45, 0.47], [0.2, 0.47], [0.2, 0.62]], all: Spot[] = [...line, ...line.map(([x, y]): Spot => [-x, y]).reverse()]
  slab(s, all.map(([x, y]): Spot => [c + x * half, v + y]), w, w + 0.1, GREY, false, 'k'); if (small) return
  slab(s, [[c - 0.11, v + 0.5], [c - 0.11, v + 0.05], [c - 0.05, v - 0.06], [c + 0.05, v - 0.06], [c + 0.11, v + 0.05], [c + 0.11, v + 0.5]], w + 0.1, w + 0.17, GREY, false, 'k'); both((e) => tendril(s, c + e * 0.24 * half, v + 0.17, w + 0.105, 0.11, e > 0 ? 0 : Math.PI, e * 1.1, SHADE, 0.022, 7))
}
/** What lies between a window and the next one over it: a ledge, on it a low panel with hollow sides, the sill. */
export function between(s: Shape, c: number, half: number, ledge: number, sill: number, w = 0) {
  const k = half + 0.28, h = sill - ledge; moulding(s, c - half - 0.55, c + half + 0.55, [[w, ledge - 0.3], [w + 0.05, ledge - 0.28], [w + 0.08, ledge - 0.14], [w + 0.24, ledge - 0.08], [w + 0.28, ledge - 0.02], [w + 0.28, ledge + 0.04], [w, ledge + 0.07]], GREY)
  slab(s, [[c - k - 0.14, ledge], [c + k + 0.14, ledge], [c + k + 0.03, ledge + h * 0.35], [c + k, ledge + h], [c - k, ledge + h], [c - k - 0.03, ledge + h * 0.35]], w, w + 0.08, GREY, false, 'k'); block(s, c - k - 0.08, c + k + 0.08, sill - 0.09, sill, w + 0.18, GREY, 'k', w)
  if (!small) both((e) => tendril(s, c + e * 0.19, ledge + h * 0.46, w + 0.085, h * 0.22, e > 0 ? 0 : Math.PI, e * 1.1, SHADE, 0.022, 7))
}
/** A low railing of iron across a window, its foot a little wider than its head. */
export function bars(s: Shape, a: number, b: number, v: number, high: number, w: number, gap = 0.13) { for (const y of [v + 0.05, v + high * 0.72, v + high]) s.box(a, y - 0.014, w - 0.014, b, y + 0.014, w + 0.014, IRON, 'lr'); along(a, b, gap, (u) => s.box(u - 0.009, v, w - 0.009, u + 0.009, v + high, w + 0.009, IRON, 'tbk')) }
/** An arched window of brown wood: the pane, its frame, posts and bars. */
export function arched(s: Shape, h: Opening, w: number, posts: readonly number[], rows = 4) {
  glass(s, h, w, own()); dragged(s, outline(h), [[-0.08, w], [-0.08, w + 0.06], [0, w + 0.06]], WOOD, false); s.box(h.c - h.r, h.foot, w, h.c + h.r, h.foot + 0.08, w + 0.06, WOOD, 'klr'); const top = (u: number) => h.from + h.rise * Math.sqrt(Math.max(0, 1 - (u / h.r) ** 2)) - 0.02
  for (const u of posts) s.box(h.c + u - 0.035, h.foot, w, h.c + u + 0.035, top(u), w + 0.06, WOOD, 'ktb'); if (small) return
  for (let i = 1; i <= rows; i++) { const v = h.foot + ((h.from - h.foot) * i) / rows; s.box(h.c - h.r, v - (i < rows ? 0.014 : 0.035), w, h.c + h.r, v + (i < rows ? 0.014 : 0.035), w + (i < rows ? 0.035 : 0.06), WOOD, 'klr') }
}
/** The opening of a shop under its low arch, and what stands in it: a light under the bow, a board with what it sells, panes over a sill, a door. */
export const store = (u: number): Opening => ({ c: u, foot: DOWN, from: SPRING, r: HALF.shop, rise: RISE })
export function shop(s: Shape, h: Opening, low: number, name: string, board: Paint, door: -1 | 0 | 1) {
  const back = -0.4, [a, b] = [h.c - h.r, h.c + h.r], [v0, v1] = [3.02, 3.62], wide = 0.92, d = h.c + door * (h.r - wide / 2 - 0.05), head = { ...h, foot: v1 }
  glass(s, head, back, own()); dragged(s, outline(head), [[-0.07, back], [-0.07, back + 0.07], [0, back + 0.07]], IRON, false); s.box(a, v0, back, b, v1, back + 0.16, board, 'klr'); const size = Math.min(0.25, (b - a - 0.3) / strokes(name).wide); write(s, name, h.c, (v0 + v1) / 2 - size / 2, back + 0.165, size, size * 0.17, LETTERS, 0.008)
  for (const [p, q] of [[a, d - wide / 2], [d + wide / 2, b]]) if (q - p < 0.12) s.box(p, DOWN, back - 0.02, q, v0, back + 0.05, IRON, 'kb'); else { s.box(p, DOWN, back - 0.02, q, low + 0.45, back + 0.2, BLOCKS, 'kb'); glazed(s, [p, q, low + 0.45, v0], back, own(), 1, [], 0.05, IRON) }
  glazed(s, [d - wide / 2, d + wide / 2, low + 0.03, v0], back - 0.02, own(), 1, small ? [] : [0.24, 0.82], 0.07, IRON); s.box(d - wide / 2, DOWN, back - 0.04, d + wide / 2, low + 0.04, 0.02, BLOCKS, 'kb')
}
/** An urn with a ribbed belly and a long neck, k metres to a metre. */
export function urn(s: Shape, u: number, v: number, w: number, k = 1) {
  const at = (line: readonly Spot[], n: number) => s.lathe(line.map(([r, y]) => [r * k, v + y * k] as const), n, GREY, u, w)
  at([[0.2, 0], [0.2, 0.06], [0.11, 0.15], [0.12, 0.22], [0.24, 0.34], [0.26, 0.5], [0.15, 0.62], [0.11, 0.68], [0.15, 0.73], [0.14, 0.79], [0.08, 0.86], [0.065, 1.08], [0.12, 1.14], [0.12, 1.2], [0.075, 1.25], [0.1, 1.34], [0.06, 1.44], [0, 1.52]].filter((_, i) => !small || i % 2 === 0 || i === 17) as Spot[], fine(9)); if (small) return
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2, [x, z] = [Math.sin(a), Math.cos(a)]; s.tube([[0.15, 0.24], [0.28, 0.33], [0.3, 0.47], [0.15, 0.6]].map(([r, y]): P3 => [u + x * r * k, v + y * k, w + z * r * k]), [0.03, 0.07, 0.085, 0.03].map((r) => r * k), GREY, 4) }
}
export { curl }
