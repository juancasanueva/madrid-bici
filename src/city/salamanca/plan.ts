/** The palace of the Marqués de Salamanca, built from 1846 to 1855 to plans of Narciso Pascual y Colomer after the villas of Rome. How high its parts go, what it is made of, the small pieces that the palace, its wings and the houses beside them share. Corners are those of the land register, measures were read from photographs; heights count over the drive before the porch. */
import { small } from '../../core/small'
import { Carver, dragged } from '../cibeles/masonry'
import { along, curl, quad, teeth } from '../cortes/plan'
import { run } from '../espana/mould'
import { block, both, ledge, scallop } from '../jose/plan'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { balusters, framed, glazed, grille, plain, reveal } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { FOOT, SALAMANCA } from './places'
export { along, block, both, curl, glazed, grille, ledge, plain, quad, reveal, teeth }

export const BASE = FOOT
export const { on, wall } = inside(SALAMANCA, BASE)
/** How far down it is built: the street beside it lies lower than the drive. */
export const DOWN = -1.8
/** The granite at its foot; the ledge between its storeys; where the beam lies on the heads of the pilasters; the cornice; the top of the balustrade. */
export const PLINTH = 1.65, STRING = [7.05, 8.2] as const, BEAM = 14.25, CORNICE = [15, 15.7] as const, RAIL = 16.65
/** Half as wide, sill and head: the windows of its front below and above. */
export type Hole = readonly [half: number, sill: number, head: number]
export const LOWER: Hole = [0.6, 1.65, 4.6], UPPER: Hole = [0.62, 8.35, 11.75]

/** Cream-yellow stucco, white mouldings, the ground behind what is carved, granite in blocks and in one piece. */
export const STUCCO = lit(paint([0.67, 0.575, 0.36], 'plain', { rough: 0.88 })), WHITE = lit(paint([0.68, 0.67, 0.64], 'plain', { rough: 0.82 })), SUNK = lit(paint([0.52, 0.51, 0.485], 'plain', { rough: 0.88, shade: 0.15 })), GRANITE = lit(paint([0.42, 0.415, 0.395], 'blocks', { rough: 0.84 })), GREY = lit(paint([0.44, 0.435, 0.415], 'stone', { rough: 0.82 }))
export const SASH = paint([0.66, 0.66, 0.64], 'plain', { rough: 0.5 }), IRON = paint([0.018, 0.02, 0.021], 'plain', { rough: 0.45, metal: 0.35 }), WOOD = paint([0.05, 0.024, 0.016], 'plain', { rough: 0.5 }), RAILS = paint([0.088, 0.043, 0.026], 'plain', { rough: 0.5 }), BLACK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.7 })
/** Tiles, the pale floor of the flat roofs, panes that lie in iron over the porch and over the court. */
export const TILE = paint([0.36, 0.17, 0.105], 'tile', { rough: 0.85 }), DECK = paint([0.42, 0.4, 0.365], 'plain', { rough: 0.92 }), PANES = paint([0.13, 0.15, 0.155], 'plain', { rough: 0.22, metal: 0.25 })

/** What is carved on it: heads of pilasters, medallions, leaves. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)

type Form = readonly (readonly [out: number, v: number])[]
/** What runs round the house: the foot of granite, the ledge over the ground floor, beam, frieze and cornice. */
export const FOOTING = (v: number): Form => [[0.08, DOWN], [0.08, v - 0.12], [0, v]]
export const LEDGE: Form = small ? [[0, 7.05], [0.1, 7.05], [0.1, 7.9], [0.4, 8.05], [0.4, 8.2], [0, 8.24]] : [[0, 7.05], [0.08, 7.05], [0.08, 7.25], [0.12, 7.27], [0.12, 7.42], [0.05, 7.46], [0.05, 7.84], [0.14, 7.88], [0.2, 7.96], [0.34, 8], [0.36, 8.12], [0.4, 8.2], [0, 8.24]]
export const TOP: Form = small ? [[0, BEAM], [0.12, BEAM], [0.06, 15], [0.22, 15.2], [0.6, 15.4], [0.6, 15.7], [0, 15.74]] : [[0, BEAM], [0.1, BEAM], [0.1, 14.48], [0.14, 14.5], [0.14, 14.6], [0.05, 14.64], [0.05, 15], [0.14, 15.03], [0.14, 15.19], [0.26, 15.22], [0.5, 15.3], [0.5, 15.46], [0.56, 15.5], [0.6, 15.68], [0, 15.74]]
/** The small blocks under the cornice, along a wall. */
export const dentils = (s: Shape, u0: number, u1: number, w = 0) => teeth(s, u0, u1, 15.03, 15.18, w + 0.1, w + 0.24, 0.2, WHITE)

let count = 0
/** A number of its own for every window: whether there are curtains, whether somebody is at home. */
export const own = () => (count++ * 0.618) % 1
/** A window in its white frame, the wall about it cut that deep. */
export function window(s: Shape, c: number, [half, a, b]: Hole, wide = 0.26, out = 0.08, rows = [0.7]) { const hole = [c - half, c + half, a, b]; reveal(s, hole, 0, 0.28, WHITE); glazed(s, hole, -0.28, own(), 2, rows, 0.055, SASH); framed(s, hole, 0, wide, out, WHITE) }
/** A ledge over a window on two brackets, or without them. */
export function hood(s: Shape, c: number, half: number, [v0, v1]: readonly [number, number], out = 0.34, hang = 0) { ledge(s, c - half, c + half, [v0, v1], WHITE, { out }); if (hang) both((e) => curl(s, c + e * (half - 0.2), v0, hang, out * 0.75, 0.17, 0, WHITE)) }
/** Half a round over a ledge: a shell in an arched moulding. */
export function lunette(s: Shape, c: number, v: number, r: number, wide = 0.2, out = 0.12) {
  const n = small ? 7 : 14, bow = (k: number): Spot[] => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * k, v + Math.sin(a) * k] })
  s.flat([...bow(r)].reverse().map(([u, y]): P3 => [u, y, 0.012]), SUNK); scallop(s, c, v, [r * 0.96, r * 0.93], 0, 0.13, WHITE, 9)
  dragged(s, bow(r), small ? [[0, 0], [0, out], [wide, out], [wide, 0]] : [[0, 0], [0, out], [wide * 0.35, out], [wide * 0.4, out * 0.75], [wide * 0.8, out * 0.75], [wide * 0.86, out], [wide, out], [wide, 0]], WHITE, true)
}
/** A flat pillar below: its foot, the yellow shaft, a plain head. */
export function plainPost(s: Shape, u: number, v0: number, v1: number, half = 0.28, out = 0.1, shaft: Paint = STUCCO) {
  const box = (k: number, a: number, b: number, w: number, what = WHITE, skip = 'k') => s.box(u - half - k, a, 0, u + half + k, b, w, what, skip)
  box(0.1, v0, v0 + 0.16, out + 0.1); box(0.05, v0 + 0.16, v0 + 0.3, out + 0.05); box(0, v0 + 0.3, v1 - 0.44, out, shaft, 'ktb'); box(0.04, v1 - 0.44, v1 - 0.38, out + 0.04); box(0, v1 - 0.38, v1 - 0.26, out, WHITE, 'ktb'); box(0.05, v1 - 0.26, v1 - 0.16, out + 0.05); box(0.11, v1 - 0.16, v1, out + 0.11)
}
/** One above: a pedestal, its foot, the shaft, a head of leaves up to the beam. */
export function leafPost(s: Shape, u: number, v0: number, v1: number, half = 0.28, out = 0.1) {
  const high = (half * 2 * 1.22) / 1.2, box = (k: number, a: number, b: number, w: number, what = WHITE, skip = 'k') => s.box(u - half - k, a, 0, u + half + k, b, w, what, skip)
  box(0.1, v0, v1 - 0.12, out + 0.09, WHITE, 'kbt'); box(0.16, v1 - 0.12, v1, out + 0.15); box(0.08, v1, v1 + 0.13, out + 0.08); box(0.04, v1 + 0.13, v1 + 0.24, out + 0.04)
  box(0, v1 + 0.24, BEAM - high, out, STUCCO, 'ktb'); box(0, BEAM - high, BEAM, out * 0.6, WHITE, 'ktb'); if (small) { box(0.1, BEAM - high * 0.3, BEAM, out + 0.1); box(0.04, BEAM - high, BEAM - high * 0.3, out + 0.04) } else carve(s, 'capital', u, BEAM - high, out * 0.9, (half * 2) / 1.2)
}
/** The top of a wall: turned posts between blocks, one over every pilaster, or a plain parapet. */
export function parapet(s: Shape, u0: number, u1: number, posts: readonly number[], w = 0, open = true) {
  const v = 15.72, half = 0.27, back = w - 0.42, front = w - 0.04, mid = (back + front) / 2
  if (!open) { s.box(u0, v, back, u1, RAIL - 0.12, front, WHITE, 'tb').box(u0, RAIL - 0.12, back - 0.05, u1, RAIL, front + 0.05, WHITE); return }
  const stops = [u0 - half, ...posts.filter((p) => p > u0 + half && p < u1 - half), u1 + half]
  for (const p of [u0 + half, ...posts, u1 - half]) s.box(p - half, v, back - 0.02, p + half, RAIL - 0.1, front + 0.02, WHITE, 'tb').box(p - half - 0.05, RAIL - 0.1, back - 0.07, p + half + 0.05, RAIL + 0.03, front + 0.07, WHITE)
  for (let i = 0; i + 1 < stops.length; i++) { const a = stops[i] + half * (i ? 1 : 2), b = stops[i + 1] - half * (i + 2 < stops.length ? 1 : 2); if (b - a > 0.3) balusters(s, a, b, v, mid, RAIL - v - 0.03, WHITE, small ? 0.7 : 0.36, 5) }
}
/** A house all round: what runs about it. */
export const girdle = (s: Shape, line: Spot[], forms: [Form, Paint][], closed = true) => { on(s, 0, 0); for (const [form, what] of forms) run(s, line, form, what, closed) }
