/** What three houses about the Plaza de Canalejas have in common, built between 1902 and 1920: paints, railings, twisted columns, shells, shops, and how their walls are put up, straight, round and hollow. */
import { small } from '../../core/small'
import { Carver } from '../cibeles/masonry'
import { along, coin, curl, quad, teeth } from '../cortes/plan'
import { run, slab } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { column, glazed, LIVELY, moulding, plain, reveal } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { strokes, write } from '../strokes'
import { turned, type Spot } from '../thing'
import { raised, type Round, type Straight } from '../wound'
export { along, coin, column, curl, glazed, moulding, plain, quad, reveal, run, slab, teeth }

export const GRANITE = lit(paint([0.335, 0.325, 0.3], 'blocks', { rough: 0.84 })), JOINT = lit(paint([0.21, 0.19, 0.15], 'plain', { rough: 0.92 }))
export const IRON = paint([0.017, 0.018, 0.018], 'plain', { rough: 0.45, metal: 0.35 }), GILT = paint([0.72, 0.46, 0.12], 'plain', { rough: 0.34, metal: 0.45 }), BLACK = paint([0.013, 0.013, 0.014], 'plain', { rough: 0.9, shade: 0.6 }), DECK = paint([0.38, 0.36, 0.32], 'plain', { rough: 0.94 }), LEAD = paint([0.2, 0.208, 0.215], 'plain', { rough: 0.6, metal: 0.2 }), LETTERS = paint([0.78, 0.72, 0.58], 'plain', { rough: 0.5 })
/** Boards of shops. */
export const PLUM = paint([0.1, 0.028, 0.035], 'plain', { rough: 0.45 }), GREEN = paint([0.02, 0.07, 0.05], 'plain', { rough: 0.45 })

/** How far all walls go down into the ground before the two houses side by side. */
export const LOW = -0.8
export type Hole = [from: number, to: number, foot: number, head: number]
export type Front = Round | Straight
/** What is carved on them, and what of that is cast in iron. */
export const carved = new Carver(), cast = new Set<object>()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
export const forge = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => { carve(s, name, u, v, w, size); cast.add(carved.list[carved.list.length - 1]) }
export const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }
export const fine = (n: number) => (small ? Math.max(4, Math.round(n / 2)) : n)
export const block = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what: Paint, skip = 'k', from = 0) => s.box(Math.min(u0, u1), v0, from, Math.max(u0, u1), v1, w, what, skip)
export const between = (c: number, half: number, v0: number, v1: number): Hole => [c - half, c + half, v0, v1]

/** Puts up a wall: u along it, v over the foot of the house, w out to the street; `least`: into how wide pieces a round one is cut. */
export function on(s: Shape, front: Front, base: number, draw: (s: Shape) => void, least?: number) {
  if ('r' in front) { raised(s, front, carved, (flat) => { flat.stand(0, base, 0); draw(flat) }, least); return }
  s.stand(front.from[0], base, front.from[1], front.turn); draw(s); s.stand(0, 0, 0)
}
/** A place before such a wall, on the map. */
export const before = ({ from, turn }: Straight, u: number, w: number) => turned({ x: from[0], z: from[1], turn }, u, w)

let count = 0
/** A number of its own for every window: most rooms are bright in the evening, some have curtains. */
export const own = () => { const n = (count++ * 0.618) % 1; return n < 0.55 ? LIVELY : n }
export const afresh = () => { count = 0; cast.clear(); carved.list = [] }

/** A ledge that comes forward in steps: its lower and upper edge, how far out. */
export const shelf = (s: Shape, u0: number, u1: number, [v0, v1]: readonly [number, number], out: number, what: Paint, ends = 'lr', w = 0) => { const h = v1 - v0; moulding(s, u0, u1, [[w, v0 - 0.02], [w + out * 0.45, v0], [w + out * 0.5, v0 + h * 0.25], [w + out * 0.86, v0 + h * 0.34], [w + out * 0.88, v0 + h * 0.62], [w + out, v0 + h * 0.76], [w + out, v1 - 0.02], [w, v1]], what, 0, 0, ends) }
/** The same along a line on the plan. */
export const rim = (s: Shape, line: Spot[], [v0, v1]: readonly [number, number], out: number, what: Paint, closed = false) => { const h = v1 - v0; run(s, line, [[-0.05, v0 - 0.02], [out * 0.45, v0], [out * 0.5, v0 + h * 0.25], [out * 0.86, v0 + h * 0.34], [out, v0 + h * 0.76], [out, v1 - 0.02], [-0.05, v1]], what, closed) }
/** A block for something to stand on, with a foot and a lid that stand out. */
export function stool(s: Shape, u: number, half: number, v0: number, v1: number, out: number, what: Paint) { block(s, u - half - 0.05, u + half + 0.05, v0, v0 + 0.16, out + 0.05, what); block(s, u - half, u + half, v0 + 0.16, v1 - 0.14, out, what, 'ktb'); block(s, u - half - 0.06, u + half + 0.06, v1 - 0.14, v1, out + 0.06, what) }
/** Courses of smooth blocks with a groove between them. */
export function stack(s: Shape, u0: number, u1: number, v0: number, v1: number, out: number, what: Paint, dark: Paint, high = 0.5) {
  const n = Math.max(1, Math.round((v1 - v0) / high / (small ? 2 : 1))), h = (v1 - v0) / n; block(s, u0 + 0.02, u1 - 0.02, v0, v1, out - 0.05, dark, 'ktb')
  for (let i = 0; i < n; i++) block(s, u0, u1, v0 + i * h + (i ? 0.025 : 0), v0 + (i + 1) * h - 0.025, out, what)
}
/** A tendril that rolls up, flat as a painted one: its middle, how far out, which way it begins and how often it turns. */
export function tendril(s: Shape, u: number, v: number, w: number, r: number, from: number, turns: number, what: Paint, thick = 0.03, n = small ? 7 : 10) {
  const at = (i: number, side: number): P3 => { const t = i / n, a = from + t * turns * Math.PI * 2, q = r * (1 - t * 0.78) + side * thick * (1 - t * 0.5); return [u + Math.cos(a) * q, v + Math.sin(a) * q, w] }
  for (let i = 0; i < n; i++) s.flat(turns > 0 ? [at(i, -1), at(i, 1), at(i + 1, 1), at(i + 1, -1)] : [at(i, 1), at(i, -1), at(i + 1, -1), at(i + 1, 1)], what)
}

/** Panes of wood in an opening, so deep in the wall. */
export function sash(s: Shape, h: Hole, deep: number, cols: number, rows: number[], side: Paint, wood: Paint, thick = 0.055, w = 0) { reveal(s, h, w, deep, side); glazed(s, h, w - deep, own(), cols, small ? [] : rows, thick, wood) }

/** Somewhere along a line on the plan: how long it is, and the place so far from its beginning. */
export function track(line: Spot[]) {
  const long = line.slice(1).map((b, i) => Math.hypot(b[0] - line[i][0], b[1] - line[i][1])), all = long.reduce((a, b) => a + b, 0)
  return { all, at: (d: number): Spot => { let j = 0; while (j + 1 < long.length && d > long[j]) d -= long[j++]; const t = d / long[j], [a, b] = [line[j], line[j + 1]]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] } }
}
/** A railing of iron on a line of the plan: turned bars between two rails; posts with gilt balls and coats of arms at these parts of its length. */
export function guard(s: Shape, line: Spot[], v: number, high: number, posts: readonly number[] = [], arms: readonly number[] = [], gap = 0.155) {
  const { all, at } = track(line), n = Math.max(1, Math.round(all / gap / (small ? 2 : 1)))
  for (let i = 0; i + 1 < line.length; i++) for (const [y, t] of [[v + 0.1, 0.035], [v + high - 0.13, 0.025], [v + high, 0.045]] as const) if (!small || y !== v + high - 0.13) s.bar([line[i][0], y, line[i][1]], [line[i + 1][0], y, line[i + 1][1]], 0.045, t, IRON)
  for (let i = 0; i < n; i++) { const [u, w] = at(((i + 0.5) * all) / n); if (small) s.box(u - 0.013, v, w - 0.013, u + 0.013, v + high, w + 0.013, IRON, 'tb'); else s.lathe([[0.014, v], [0.03, v + 0.28], [0.013, v + 0.42], [0.026, v + high * 0.8], [0.013, v + high]], 4, IRON, u, w) }
  for (const p of posts) { const [u, w] = at(p * all), r = 0.07, y = v + high + 0.1; s.lathe([[0.028, v], [0.028, y - r]], 4, IRON, u, w).lathe([[0, y - r], [r * 0.8, y - r * 0.6], [r, y], [r * 0.8, y + r * 0.6], [0, y + r]], fine(8), GILT, u, w) }
  for (const p of arms) { const [u, w] = at(p * all); forge(s, 'aguila', u, v + high * 0.5, w + 0.02, high * 0.48) }
}

/** A column whose shaft winds round itself, on a foot, with a head of leaves. */
export function barley(s: Shape, u: number, w: number, v0: number, v1: number, r: number, what: Paint, turns = 2.2) {
  const foot = v0 + r * 0.9, neck = v1 - r * 1.5, n = small ? 6 : 10, rings = small ? 9 : 22
  s.lathe([[0, v0], [r * 1.35, v0], [r * 1.38, v0 + r * 0.3], [r * 1.1, v0 + r * 0.55], [r * 1.16, v0 + r * 0.75], [r, foot]], fine(10), what, u, w)
  s.skin(Array.from({ length: rings + 1 }, (_, j): P3[] => { const t = j / rings; return Array.from({ length: n }, (_, k): P3 => { const a = (k / n) * Math.PI * 2, q = r * (0.84 + 0.2 * Math.cos(2 * a + t * turns * Math.PI * 2)); return [u + Math.cos(a) * q, foot + (neck - foot) * t, w - Math.sin(a) * q] }) }), what)
  s.lathe([[r * 0.85, neck], [r * 1.02, neck + r * 0.12], [r * 0.86, neck + r * 0.28], [r * 1.05, neck + r * 0.8], [r * 1.36, v1 - r * 0.28]], fine(8), what, u, w).box(u - r * 1.36, v1 - r * 0.28, w - r * 1.36, u + r * 1.36, v1, w + r * 1.36, what)
}
/** A shaft with a foot, hollows all round its visible half and the rolled head of the Ionic order. */
export function ionic(s: Shape, u: number, w: number, v0: number, v1: number, r: number, what: Paint) {
  column(s, u, w, v0, v1, r * (small ? 1 : 0.93), 'rolled', what, small ? 7 : 12); s.lathe([[r * 1.25, v0], [r * 1.25, v0 + r * 0.6], [r * 0.95, v0 + r * 0.95], [r * 0.8, v1 - r * 1.15], [r * 1.1, v1 - r * 0.35]], small ? 4 : 7, what, u, w, 1, [0, 0.5]); if (small) return
  const foot = v0 + r * 0.95, top = v1 - r * 1.15, n = 11, at = (k: number, t: number): P3 => { const i = Math.floor(k / 3), j = k % 3, a = Math.PI * (-0.56 + 1.12 * ((i + [0, 0.3, 0.7][j]) / n)), q = r * (1 - 0.13 * Math.max(t - 0.25, 0) ** 1.3) * (j ? 0.935 : 1.02); return [u + Math.sin(a) * q, foot + (top - foot) * t, w + Math.cos(a) * q] }
  for (const [p, q] of [[0, 0.4], [0.4, 0.75], [0.75, 1]]) for (let k = 0; k < n * 3; k++) s.flat([at(k, p), at(k + 1, p), at(k + 1, q), at(k, q)], what)
}
/** Shells of stone that stick in the wall like the round heads of nails, their ribs run together at the lower edge. */
export function shells(s: Shape, list: readonly Spot[], r: number, what: Paint) {
  const n = small ? 6 : 12, rows = small ? [1] : [0.5, 1], foot = -r * 0.72
  for (const [u, v] of list) {
    const hinge: P3 = [u, v + foot, r * 0.66], at = (k: number, t: number): P3 => { const a = -Math.PI / 2 + ((k % n) / n) * Math.PI * 2, rim = r * (k % 2 ? 1.02 : 0.98), x = Math.cos(a) * rim * t, y = foot + (Math.sin(a) * rim - foot) * t; return [u + x, v + y, t === 1 ? 0 : r * (k % 2 ? 1.08 : 0.92) * Math.sqrt(1 - (x * x + y * y) / (r * r))] }
    for (let k = 0; k < n; k++) { s.flat([hinge, at(k, rows[0]), at(k + 1, rows[0])], what); if (rows[1]) s.flat([at(k, rows[0]), at(k, 1), at(k + 1, 1), at(k + 1, rows[0])], what) }
  }
}
/** Bricks set on end over an opening, like the ribs of a fan, two kinds by turns: its middle, the point they spread from so far under the opening, from one height to another; or round an arch. */
export function voussoirs(s: Shape, c: number, hub: number, [v0, v1]: readonly [number, number], half: number, w: number, kinds: readonly [Paint, Paint], n: number, rounded = false) {
  const far = Math.atan2(half, v0 - hub), many = small ? Math.ceil(n / 2) : n, at = (a: number, v: number): P3 => (rounded ? [c + Math.sin(a) * (v - hub), hub + Math.cos(a) * (v - hub), w] : [c + Math.tan(a) * (v - hub), v, w])
  const end = rounded ? half : far; for (let i = 0; i < many; i++) { const [a, b] = [-end + (2 * end * i) / many, -end + (2 * end * (i + 1)) / many]; s.flat([at(a, v0), at(b, v0), at(b, v1), at(a, v1)], kinds[i % 2]) }
}
/** A vase with fruit in it on a low block. */
export const ball = (s: Shape, u: number, v: number, w: number, r: number, what: Paint) => s.lathe([[r * 0.95, v], [r * 0.95, v + r * 0.35], [r * 0.45, v + r * 0.6], [r * 0.5, v + r * 0.8], [r * 0.87, v + r * 1.25], [r, v + r * 1.75], [r * 0.87, v + r * 2.25], [r * 0.4, v + r * 2.62], [0, v + r * 2.75]], fine(10), what, u, w)

/** A shop: panes over a sill of stone, a door at one side of them or in their middle, over both a board with its name; `low`: how high the pavement lies before it. */
export function shop(s: Shape, c: number, half: number, head: number, low: number, name: string, board: Paint, { side = BLACK as Paint, frame = IRON as Paint, door = 1, deep = 0.3 } = {}) {
  const [a, b] = [c - half, c + half], wide = Math.min(0.95, half * 0.9), d = door === 0 ? c : c + door * (half - wide / 2 - 0.04), sill = low + 0.42, top = head - 0.56, panes: [number, number][] = [[a, d - wide / 2], [d + wide / 2, b]]
  reveal(s, [a, b, LOW, head], 0, deep, side); s.box(a, top, -deep - 0.02, b, head, 0.05, board, 'k').box(a, top - 0.05, -deep, b, top, -deep + 0.12, frame, 'klr')
  for (const [p, q] of panes) if (q - p <= 0.12) s.box(p, LOW, -deep - 0.02, q, top, -deep + 0.06, frame, 'kb'); else { s.box(p, LOW, -deep - 0.02, q, sill, -0.06, GRANITE, 'kb'); glazed(s, [p, q, sill, top], -deep + 0.02, LIVELY, q - p > 1.4 ? 2 : 1, [], 0.04, frame) }
  glazed(s, [d - wide / 2, d + wide / 2, low + 0.02, top], -deep - 0.02, LIVELY, 1, [0.26, 0.8], 0.06, frame); s.box(d - wide / 2, LOW, -deep - 0.02, d + wide / 2, low + 0.03, -0.02, GRANITE, 'kb'); if (!small) s.box(d - wide * 0.32, low + 0.95, -deep + 0.03, d - wide * 0.27, low + 1.35, -deep + 0.09, GILT)
  const size = Math.min(0.24, (b - a - 0.3) / strokes(name).wide); write(s, name, c, head - 0.28 - size / 2, 0.055, size, size * 0.17, LETTERS, 0.008)
}
