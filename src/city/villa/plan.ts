/** The houses about the Plaza de la Villa: what they are made of, how high the old town hall goes, and the small pieces its walls share. Corners are those of the land register, measures were read from photographs. */
import { small } from '../../core/small'
import { Carver, pediment } from '../cibeles/masonry'
import { balcony, opened, own, street } from '../espana/houses/plan'
import { run } from '../espana/mould'
import { lantern, lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { framed, type Wall } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import type { Spot } from '../thing'
import { at, BODY, HALL, SPIRE, SPIRES, type Axes } from './places'

/** The ground at the north corner of the town hall, which its heights are counted from: at the south corner the square lies more than a metre under it, behind the house almost three. */
export const BASE = 5.6, DEEP = -3.2
/** The floor behind the balconies, the beam over the first floor, the cornice; the cornice of the towers, where their roofs end and the lanterns begin, how high the three spires go, and all of it. */
export const FLOOR = 3.76, BEAM = 8.5, EAVES = [9.35, 10.2] as const, CROWN = [17.15, 18.2] as const, NECK = 21.4, HEADS = [31.4, 31.4, 30.2] as const, STORM = 31.4

/** All walls round the town hall, each from its left end as one sees it from outside: the front, the Calle Mayor, the back, and the south in three stretches. */
export const WALLS: Wall[] = street(BODY.map(([u, w]) => at(HALL, u, w)), true)
/** The corners of its towers, from their left front corner; which of their sides are seen from the street: the corner of the house lies at the right end of the first, at the left end of the second. */
const [FRONT, NORTH] = [BODY[1], BODY[2]], long = Math.hypot(NORTH[0] - FRONT[0], NORTH[1] - FRONT[1]), aside = (d: number): Spot => [FRONT[0] + ((NORTH[0] - FRONT[0]) * d) / long, FRONT[1] + ((NORTH[1] - FRONT[1]) * d) / long]
export const LOGGIA = [SPIRE * 2, long - SPIRE * 2] as const
export const SPIRED: Spot[][] = [
  [BODY[0], [BODY[0][0] + SPIRE * 2, 0], [BODY[0][0] + SPIRE * 2, -SPIRE * 2], BODY[5]],
  [[FRONT[0] - SPIRE * 2, 0], FRONT, aside(LOGGIA[0]), [FRONT[0] - SPIRE * 2, -SPIRE * 2]],
  [[SPIRES[2][0] - SPIRE + 0.1, -27.35 + SPIRE], aside(LOGGIA[1]), NORTH, [SPIRES[2][0] - SPIRE - 0.1, -31.26]],
]

/** From here on is built in the axes of a house, so high over the sea. */
export const on = (s: Shape, house: Axes, y: number, u = 0, w = 0, turn = 0) => { const [x, z] = at(house, u, w); return s.stand(x, y, z, house.turn + turn) }

/** Grey granite with a touch of ochre, in blocks and in one piece, and in the shade; brick that has gone pale; slate and lead. */
export const GRANITE = lit(paint([0.365, 0.34, 0.3], 'blocks', { rough: 0.84 })), SMOOTH = lit(paint([0.4, 0.374, 0.332], 'stone', { rough: 0.8 })), SHADED = lit(paint([0.27, 0.25, 0.22], 'stone', { rough: 0.86, shade: 0.3 })), OCHRE = lit(paint([0.47, 0.385, 0.27], 'stone', { rough: 0.84 }))
export const BRICK = lit(paint([0.45, 0.236, 0.165], 'brick', { rough: 0.88 })), SLATE = paint([0.092, 0.098, 0.11], 'slate', { rough: 0.62 }), LEAD = paint([0.2, 0.213, 0.225], 'plain', { rough: 0.55, metal: 0.2 }), ZINC = paint([0.15, 0.162, 0.175], 'plain', { rough: 0.5, metal: 0.25 })
export const IRON = paint([0.018, 0.02, 0.02], 'plain', { rough: 0.45, metal: 0.35 }), WOOD = paint([0.115, 0.043, 0.02], 'plain', { rough: 0.5 }), SLAT = paint([0.072, 0.027, 0.013], 'plain', { rough: 0.6 }), DARK = paint([0.012, 0.012, 0.013], 'plain', { rough: 0.9, shade: 0.7 })
export const COPPER = paint([0.36, 0.09, 0.03], 'plain', { rough: 0.4, metal: 0.35 }), WHITE = paint([0.7, 0.7, 0.68], 'plain', { rough: 0.4 }), INK = paint([0.02, 0.02, 0.022], 'plain', { rough: 0.6 })

/** What is carved on it. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)

export type Form = readonly (readonly [out: number, v: number])[]
/** What goes round the whole house, metres out from the wall, and up: the band under the balconies, beam and cornice, the cornice of a tower. */
export const BAND: Form = [[0, 3.24], [0.07, 3.26], [0.07, 3.46], [0.12, 3.52], [0.19, 3.58], [0.19, 3.7], [0, FLOOR]]
export const CORNICE: Form = [[0, BEAM], [0.17, BEAM + 0.02], [0.17, 8.82], [0.21, 8.86], [0.21, 9.18], [0.27, 9.24], [0.3, EAVES[0]], [0.62, 9.46], [0.64, 9.7], [0.74, 9.84], [0.8, 10.02], [0.82, EAVES[1]], [-0.05, EAVES[1] + 0.05]]
export const TOPPED: Form = [[0, CROWN[0] - 0.2], [0.1, CROWN[0] - 0.18], [0.1, CROWN[0] + 0.06], [0.17, CROWN[0] + 0.12], [0.2, CROWN[0] + 0.32], [0.6, CROWN[0] + 0.42], [0.62, CROWN[0] + 0.64], [0.74, CROWN[0] + 0.8], [0.8, CROWN[1]], [-0.05, CROWN[1] + 0.05]]
export const around = (s: Shape, line: Spot[], form: Form, what = SMOOTH, closed = true) => run(s, line, form, what, closed)

/** A flat pillar of granite between two heights, with foot and head. */
export function pier(s: Shape, u0: number, u1: number, v0: number, v1: number, out = 0.14) {
  s.box(u0, v0, 0, u1, v1, out, GRANITE, 'ktb').box(u0 - 0.04, v0, 0, u1 + 0.04, v0 + 0.3, out + 0.05, SMOOTH, 'kb').box(u0 - 0.03, v1 - 0.2, 0, u1 + 0.03, v1 - 0.07, out + 0.04, SMOOTH, 'k').box(u0 - 0.06, v1 - 0.07, 0, u1 + 0.06, v1, out + 0.08, SMOOTH, 'kt')
}
/** Two blocks under a cornice that hang down over the head of a pillar. */
export function drops(s: Shape, u: number, v: number, high: number, out: number, gap = 0.24) {
  for (const e of [-1, 1]) s.box(u + e * gap - 0.13, v - high * 0.45, 0, u + e * gap + 0.13, v, out, SMOOTH, 'kt').box(u + e * gap - 0.13, v - high * 0.8, 0, u + e * gap + 0.13, v - high * 0.45, out * 0.7, SMOOTH, 'kt').box(u + e * gap - 0.08, v - high, 0, u + e * gap + 0.08, v - high * 0.8, out * 0.5, SMOOTH, 'kt')
}

/** A window of the first floor: half as wide, its head. */
export const TALL = { half: 0.78, head: 6.78 } as const
/** A window in a frame of granite under a pointed or a round pediment, with doors of red wood out to its balcony. */
export function noble(s: Shape, c: number, foot: number, { half = TALL.half as number, high = TALL.head - FLOOR, round = false, rail = 1.75, shut = false } = {}) {
  const hole = [c - half, c + half, foot, foot + high], v = foot + high
  opened(s, hole, 0.42, own(c, foot), SMOOTH, WOOD, 2, [0.74])
  if (shut) for (const e of [-1, 1]) {
    const a = c + (e < 0 ? -half : 0) + 0.02, b = a + half - 0.04; s.box(a, foot + 0.02, -0.34, b, v - 0.02, -0.27, WOOD, 'k')
    if (!small) for (const [y0, y1] of [[0.05, 0.47], [0.53, 0.95]]) { const n = 9, d = ((y1 - y0) * high) / n; for (let i = 0; i < n; i++) { const y = foot + y0 * high + i * d; s.flat([[a + 0.08, y, -0.262], [b - 0.08, y, -0.262], [b - 0.08, y + d * 0.62, -0.266], [a + 0.08, y + d * 0.62, -0.266]], SLAT) } }
  }
  framed(s, hole, 0, 0.38, 0.11, SMOOTH); if (!small) framed(s, [c - half - 0.14, c + half + 0.14, foot, v + 0.14], 0.11, 0.24, 0.05, SMOOTH)
  s.box(c - half - 0.3, v + 0.38, 0, c + half + 0.3, v + 0.56, 0.1, SMOOTH, 'k'); pediment(s, c, v + 0.56, half + 0.78, round ? 0.98 : 1.12, 0.44, SMOOTH, round)
  if (rail) balcony(s, c, rail, foot, 0.92, SMOOTH, 1.02, 0.14)
}
/** A crowned shield in a wreath of leaves, on a slab of its own where it is a great one. */
export function shield(s: Shape, u: number, v: number, w: number, size: number, great = false) {
  if (great) { s.box(u - 0.62 * size, v - 0.42, 0, u + 0.62 * size, v + 2.2 * size, w, SMOOTH, 'k'); carve(s, 'royal', u, v, w, size); return }
  carve(s, 'escut', u, v, w, size); crowned(s, u, v, w, size)
}
/** The crown over such a shield, whose middle lies at v. */
export function crowned(s: Shape, u: number, v: number, w: number, size: number, what = SMOOTH, ball = what) {
  const o = w + 0.12 * size, n = small ? 6 : 10, y = v + 0.66 * size; s.lathe([[0.26, 0], [0.33, 0.02], [0.33, 0.13], [0.28, 0.15]].map(([r, q]) => [r * size, y + q * size] as const), n, what, u, o, 0.75, [0.5, 1])
  // Leaves stand on the rim of the crown, two bows meet under a ball.
  for (let i = 0; i < 5; i++) { const a = Math.PI * (i / 4), c = Math.cos(a) * 0.35 * size, z = o + Math.sin(a) * 0.26 * size; s.tube([[u + c, y + 0.12 * size, z], [u + c * 1.12, y + 0.26 * size, z + 0.02], [u + c * 1.16, y + 0.4 * size, z]], [0.05 * size, 0.085 * size, 0.015], what, 4) }
  if (!small) { const bow = (e: number): P3[] => [[u + e * 0.34 * size, y + 0.14 * size, o + 0.04], [u + e * 0.3 * size, y + 0.4 * size, o + 0.1 * size], [u, y + 0.5 * size, o + 0.14 * size]]; s.tube([...bow(-1), ...bow(1).reverse().slice(1)], 0.035 * size, what, 4) }
  s.lathe([[0, 0.46], [0.07, 0.53], [0, 0.6]].map(([r, q]) => [r * size, y + q * size] as const), 6, ball, u, o + 0.1 * size)
}

/** A lantern on an arm of wrought iron that reaches out from the wall. */
export const ARM = { v: 5.5, out: 0.95 } as const
export function arm(s: Shape, u: number, v: number = ARM.v, w = 0, out: number = ARM.out) {
  s.box(u - 0.05, v - 0.95, w, u + 0.05, v + 0.05, w + 0.04, IRON, 'k').bar([u, v - 0.12, w], [u, v - 0.12, w + out + 0.06], 0.045, 0.045, IRON)
  const p = (o: number, y: number): P3 => [u, v + y, w + o * out]; s.tube([p(0, -0.85), p(0.3, -0.8), p(0.62, -0.52), p(0.78, -0.15)], 0.024, IRON, 5); if (!small) s.tube([p(0.12, -0.3), p(0.3, -0.24), p(0.4, -0.42), p(0.28, -0.52), p(0.22, -0.4)], 0.018, IRON, 4)
  // It stands on the arm: foot, panes, a small roof.
  s.box(u - 0.05, v - 0.1, w + out - 0.05, u + 0.05, v + 0.02, w + out + 0.05, IRON, 'b'); lantern(s, u, v + 0.62, w + out, 0, 1.25)
}
