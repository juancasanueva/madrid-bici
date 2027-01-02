/** The tower of the Edificio Telefónica: four walls with small windows and obelisks on pedestals, the great arms of Spain under a round hood, and on it a smaller storey on a plan like a cross, an open clock of iron on each of its four sides, blue at night, under a curled gable with an urn, and four pinnacles over its corners. */
import { small } from '../../core/small'
import { before, block, both, carve, fine, moulding, on, plain, shelf, slab } from '../canalejas/plan'
import { dragged } from '../cibeles/masonry'
import { lid, run } from '../espana/mould'
import { from } from '../laredo/places'
import { lit } from '../mayor/arcades'
import { paint, type P3, type Shape } from '../shape'
import type { Spot } from '../thing'
import { DEEP, HIGH, STAGE, TOP, TOWER, UPPER } from './places'
import { ASHLAR, hole, light, obelisk, ROOF, STONE, volute } from './plan'

/** The four sides of a square about the middle of the tower, from left to right as one looks at each: the front first, then to its right. */
const round = (half: number) => { const c = TOWER.long / 2, at = (u: number, w: number) => before(TOWER, c + u, w - DEEP / 2), list: Spot[] = [at(-half, half), at(half, half), at(half, -half), at(-half, -half)]; return list.map((p, i) => from(p, list[(i + 1) % 4])) }
/** The sides of the tower; its windows, four to a row; the cornice; the arms; the clock, its middle and how wide; the small window behind it. */
export const SIDES = round(DEEP / 2), FACES = round(STAGE.half), SMALL = [2.15, 5.83, 7.99, 11.67] as const, LIGHTS = [[78.3, 79.6], [80.4, 82.4], [84.55, 86.6]] as const, CORNICE = [88.45, 89.6] as const, ARMS = { v: 87.15, half: 2.55 } as const, DIAL = { v: 97.9, r: 1.83 } as const, WINDOW = [95.3, 101.1] as const
/** The cross: how wide a wing is to a side, how far its re-entrant corners lie from the middle; its steps from below upwards: height, and how far each draws in. */
export const WING = 3.75, INNER = 3.75, PINNACLE = { at: 3.2, foot: 103.2, top: 110 } as const

/** The open ring of the clock; its strokes, white by day; the blue light at night that runs round each of them and along the ring, and that it throws on the wall behind. */
const RING = paint([0.02, 0.022, 0.026], 'plain', { rough: 0.5, metal: 0.3 }), WHITE = paint([0.5, 0.56, 0.74], 'lamp', { rough: 0.5, glow: 1.5 }), BLUE = paint([0.003, 0.008, 0.045], 'lamp', { rough: 0.5, glow: 3.5 }), STEEL = lit(paint([0.4, 0.4, 0.39], 'plain', { rough: 0.5, metal: 0.4 }))

function side(s: Shape, i: number) {
  const { long } = SIDES[i], c = long / 2, front = i === 0, foot = i === 2 ? UPPER - 1.2 : HIGH - 1.4, rows = LIGHTS.flatMap((r, j) => (front || j === 2 ? SMALL.filter((u) => j < 2 || Math.abs(u - c) > 3).map((u) => hole(u, 0.52, r)) : []))
  // What stands over the fourteen floors on the other sides shows its windows further up, and has no arms.
  plain(s, 0, long, foot, TOP, rows, ASHLAR); for (const h of rows) light(s, h, { deep: 0.26, cols: 2, rows: [0.5] })
  for (const u of [0.55, 3.75, long - 3.75, long - 0.55]) block(s, u - 0.5, u + 0.5, foot, CORNICE[0], 0.14, STONE, 'kb'); if (front) { shelf(s, 0, long, [79.62, 79.98], 0.24, STONE, ''); both((e) => [0.42, 3.62].forEach((u) => stand(s, c + e * (c - u)))) }
  const hood = front ? ARMS.half + 0.05 : 0, { v } = ARMS, [v0, v1] = CORNICE
  for (const [a, b] of hood ? [[0, c - hood], [c + hood, long]] : [[0, long]]) { const l = a ? 0 : 1, r = b < long ? 0 : 1; moulding(s, a, b, [[0, v0 - 0.02], [0.12, v0], [0.14, v0 + 0.22], [0.22, v0 + 0.26], [0.22, v0 + 0.5], [0.34, v0 + 0.56], [0.58, v0 + 0.76], [0.64, v1 - 0.06], [0.02, v1 + 0.02]], STONE, l, r, l && r ? '' : 'lr'); block(s, a, b, v1, TOP - 0.16, 0.02, STONE, 'klr', -0.1); moulding(s, a, b, [[0, TOP - 0.2], [0.14, TOP - 0.16], [0.14, TOP], [-0.5, TOP + 0.01]], STONE, l, r, '') }
  for (const u of [0.55, 3.75, long - 3.75, long - 0.55]) { block(s, u - 0.56, u + 0.56, v1 - 0.02, TOP - 0.18, 0.1, STONE, 'kb'); block(s, u - 0.62, u + 0.62, TOP - 0.2, TOP + 0.04, 0.24, STONE, 'k', -0.5) } s.flat([[long, v1, -0.5], [0, v1, -0.5], [0, TOP, -0.5], [long, TOP, -0.5]], STONE)
  if (!front) return
  // The arms in a sunk field, under a hood that breaks through the cornice.
  const bow: Spot[] = Array.from({ length: fine(14) + 1 }, (_, k): Spot => { const a = Math.PI * (1 - k / fine(14)); return [c + Math.cos(a) * 2.35, 91.15 + Math.sin(a) * 2.35] }), line: Spot[] = [[c - 2.95, 90.35], [c - 2.45, 90.35], [c - 2.35, 91.15], ...bow.slice(1, -1), [c + 2.35, 91.15], [c + 2.45, 90.35], [c + 2.95, 90.35]]
  slab(s, [...bow.slice().reverse(), [c - 2.35, 90], [c + 2.35, 90]], -0.5, 0.03, STONE); block(s, c - hood, c + hood, v0 - 0.5, 91, 0.02, STONE, 'klr', -0.1); dragged(s, line, [[-0.28, 0.02], [-0.28, 0.3], [-0.14, 0.36], [-0.1, 0.7], [0.06, 0.76], [0.1, 0.9], [0.24, 0.92], [0.27, -0.55]], STONE); carve(s, 'reales', c, v, 0.04, 1); shelf(s, c - 2.6, c + 2.6, [82.5, 82.75], 0.2, STONE)
}
/** One of the small obelisks before its front: a pedestal in two steps, a carved block, a ball. */
function stand(s: Shape, u: number) { block(s, u - 0.52, u + 0.52, HIGH - 0.3, 79.85, 0.62, STONE, 'kb'); block(s, u - 0.62, u + 0.62, 79.8, 80, 0.74, STONE); block(s, u - 0.4, u + 0.4, 80, 81.15, 0.5, STONE, 'kb'); block(s, u - 0.5, u + 0.5, 81.1, 81.3, 0.6, STONE); obelisk(s, u, 0.24, 81.3, 84, 0.32) }

/** The clock: a rail of steel behind it, the ring, twelve strokes that stand out beyond it, two hands: ten minutes to nine. */
function clock(s: Shape, c: number, w: number) {
  const { v, r } = DIAL, n = small ? 20 : 40, p = (a: number, k: number, z: number): P3 => [c + Math.sin(a) * k, v + Math.cos(a) * k, z], full = (i: number, of: number) => (i / of) * Math.PI * 2
  for (const y of [v - 2.35, v - 0.85, v + 0.85, v + 2.1]) s.bar([c - WING + 0.5, y, w - 0.16], [c + WING - 0.5, y, w - 0.16], 0.05, 0.05, STEEL)
  for (let i = 0; i < n; i++) { const [a, b] = [full(i, n), full(i + 1, n)]; s.flat([p(a, r - 0.2, w), p(b, r - 0.2, w), p(b, r, w), p(a, r, w)], RING).flat([p(b, r - 0.2, w), p(a, r - 0.2, w), p(a, r - 0.2, w - 0.12), p(b, r - 0.2, w - 0.12)], RING).flat([p(a, r, w), p(b, r, w), p(b, r, w - 0.12), p(a, r, w - 0.12)], RING).flat([p(b, r - 0.2, w - 0.12), p(a, r - 0.2, w - 0.12), p(a, r, w - 0.12), p(b, r, w - 0.12)], RING).flat([p(b, r - 0.27, w - 0.02), p(a, r - 0.27, w - 0.02), p(a, r + 0.07, w - 0.02), p(b, r + 0.07, w - 0.02)], BLUE, true) }
  for (let i = 0; i < 12; i++) { const a = full(i, 12), long = i % 3 ? 0.26 : 0.36; s.bar(p(a, r - 0.1 - long, w + 0.05), p(a, r - 0.1 + long, w + 0.05), 0.17, 0.1, WHITE, [0, 0, 1], true); s.bar(p(a, r - 0.17 - long, w + 0.02), p(a, r - 0.03 + long, w + 0.02), 0.31, 0.06, BLUE, [0, 0, 1], true) }
  for (const [a, k, t] of [[full(50, 60), 1.4, 0.11], [full(8.83, 12), 0.95, 0.15]] as const) s.bar(p(a, -0.4, w + 0.1), p(a, k, w + 0.1), t, 0.06, WHITE, [0, 0, 1], true); s.lathe([[0.16, 0], [0.16, 0.1], [0, 0.1]].map(([q, y]) => [q, v - 0.05 + y] as const), 8, RING, c, w + 0.1)
}
/** One of the four wings of the storey with the clocks: two pillars that step back in tiers, between them the wall with its tall window behind the clock, a bracket under it, the curled gable over it. */
function wing(s: Shape, i: number) {
  const { long } = FACES[i], c = long / 2, v0 = TOP - 1.5, wall = -0.55, [w0, w1] = WINDOW, h = hole(c, 0.72, WINDOW); plain(s, c - WING + 0.5, c + WING - 0.5, v0, 103.4, [h], ASHLAR, wall); light(s, h, { w: wall, deep: 0.3, cols: small ? 1 : 4, rows: [0.17, 0.33, 0.5, 0.67, 0.83] })
  // The pillars, drawn in step by step; a fluted head on each step.
  both((e) => { for (const [a, b, lo, hi, out] of [[2.55, 3.75, v0, 99.4, 0], [2.6, 3.7, 99.4, 101, -0.22], [2.66, 3.66, 101, 103.1, -0.4]] as const) { const [p, q] = e > 0 ? [c + a, c + b] : [c - b, c - a]; s.box(p, lo, -2, q, hi, out, hi > 99.5 ? STONE : ASHLAR, 'kb'); s.box(p - 0.08, hi - 0.16, -2, q + 0.08, hi, out + 0.1, STONE, 'k'); if (!small && hi > 99.5) for (let k = 0; k < 4; k++) { const u = p + 0.16 + (k * (q - p - 0.32)) / 3; s.box(u - 0.09, hi - 0.95, out, u + 0.09, hi - 0.2, out + 0.08, STONE, 'kt') } }
    s.box(c + e * 3.15 - 0.62, TOP - 0.1, -0.2, c + e * 3.15 + 0.62, 93.6, 0.72, STONE, 'kb'); slab(s, [[0.72, 93.6], [0.72, 94], [0.5, 94.35], [0.2, 94.5], [0, 94.95], [-0.2, 94.95], [-0.2, 93.6]] as Spot[], c + e * 3.15 - 0.56, c + e * 3.15 + 0.56, STONE, true) })
  // The bracket under the clock, a shelf over it, the gable.
  for (const [half, y0, y1, out] of [[0.75, 93.2, 93.8, 0.1], [1.05, 93.8, 94.35, 0.28], [1.4, 94.35, 94.8, 0.5]] as const) s.box(c - half, y0, wall, c + half, y1, wall + out, STONE, 'k'); shelf(s, c - 1.5, c + 1.5, [w1 + 0.75, w1 + 1.05], 0.3, STONE, 'lr', wall); both((e) => { block(s, c + e * 0.72, c + e * 1, w0, w1, wall + 0.08, STONE, 'kb', wall); volute(s, c + e * 1.55, w1 - 0.1, wall + 0.03, 0.36, e > 0 ? Math.PI : 0, e * -1.2, 0.07) })
  const half = (e: number): Spot[] => ([[2.66, 0], [2.3, 0.15], [1.95, 0.55], [1.8, 1.05], [1.45, 1.2], [1.3, 1.7], [0.95, 2.1], [0.5, 2.3]] as const).map(([u, y]): Spot => [c + e * u, 103.1 + y]), line: Spot[] = [...half(-1), [c, 105.45], ...half(1).reverse()]
  slab(s, [...line.slice().reverse(), [c - 2.66, 102.9], [c + 2.66, 102.9]], -1.2, wall + 0.02, STONE); dragged(s, line, [[-0.14, wall + 0.02], [0.02, wall + 0.24], [0.14, wall + 0.2], [0.12, -1.3], [0, -1.3]], STONE); both((e) => volute(s, c + e * 0.8, 104.5, wall + 0.06, 0.44, e > 0 ? 0 : Math.PI, e * 1.4, 0.1)); shelf(s, c - 0.95, c + 0.95, [103.55, 103.8], 0.24, STONE, 'lr', wall); block(s, c - 0.5, c + 0.5, 102.4, 103.5, wall + 0.1, STONE, 'k', wall)
  s.lathe([[0.5, 105.4], [0.5, 105.65], [0.34, 105.85], [0.4, 106.1], [0.86, 106.75], [0.92, 107.15], [0.8, 107.25], [0.82, 107.5], [0.55, 107.75], [0.5, 107.95], [0.2, 108.15], [0, 108.2]], 8, STONE, c, -0.9); clock(s, c, 0.05)
}
/** The tower and all that stands on it. */
export function tower(s: Shape) {
  SIDES.forEach((side_, i) => on(s, side_, 0, (f) => side(f, i))); FACES.forEach((face, i) => on(s, face, 0, (f) => wing(f, i)))
  on(s, TOWER, 0, (f) => {
    const c = TOWER.long / 2, m = -DEEP / 2, ring = (k: number): Spot[] => [[c - k, m + k], [c + k, m + k], [c + k, m - k], [c - k, m - k]]; lid(f, ring(DEEP / 2 - 0.1), CORNICE[1] + 0.25, ROOF)
    // The corners between the wings, in two steps; the floor over all; four pinnacles.
    run(f, ring(INNER), [[0, TOP - 1.5], [0, 101], [0.1, 101.05], [0.1, 101.3], [-0.5, 101.35], [-0.5, PINNACLE.foot - 0.1]], ASHLAR); run(f, ring(3.3), [[0, 101.3], [0, PINNACLE.foot - 0.3], [0.14, PINNACLE.foot - 0.22], [0.14, PINNACLE.foot], [-0.4, PINNACLE.foot + 0.02]], STONE); lid(f, ring(3.3), PINNACLE.foot - 0.02, ROOF)
    for (const e of [-1, 1]) for (const g of [-1, 1]) { const [u, w] = [c + e * PINNACLE.at, m + g * PINNACLE.at], { foot, top } = PINNACLE; f.box(u - 0.72, foot - 0.6, w - 0.72, u + 0.72, foot + 1.9, w + 0.72, STONE, 'b').box(u - 0.84, foot + 1.9, w - 0.84, u + 0.84, foot + 2.15, w + 0.84, STONE); obelisk(f, u, w, foot + 2.15, top, 0.56); obelisk(f, c + e * (DEEP / 2 - 0.55), m + g * (DEEP / 2 - 0.55), TOP, 95.8, 0.52) }
  })
}
