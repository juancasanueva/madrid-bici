/** What stands behind the front of the Salesas: the long side on the Calle del General Castaños with its three rows of windows, the high roofs of nave, arms and choir under sheets of zinc, the lower ones that lean on them. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { coin, quad } from '../cortes/plan'
import { opened, own } from '../espana/houses/plan'
import { run } from '../espana/mould'
import { framed, glazed, plain } from '../oriente/opera/plan'
import { barred } from '../prado/museum/plan'
import type { P3, Paint, Shape } from '../shape'
import type { Spot } from '../thing'
import { tiled } from '../villa/brickwork'
import { BANDS, CHOIRED, CORNICE, DARK, fine, GRANITE, HIGH, on, PLASTER, RIDGE, SEAM, SHADED, SLATE, SMOOTH, wall, WOOD, ZINC, type Form } from './plan'
import { ARMS, BODY, CHOIR, NAVE, TOWERS } from './places'

/** From the corner at the front to the first window, from one to the next, and how many there are. */
const FIRST = 2.7, NEXT = 4.2, MANY = 11, EAVES = CORNICE[1]
/** Where the roof beside the nave meets its wall. */
const LEAN = 16.5
/** The side of the left tower that looks to the nave. */
const TOWER = TOWERS[0][1]
const under: Form = [[0, 12.86], [0.06, 12.9], [0.08, 13.08], [0.3, 13.16], [0.34, 13.36], [0.46, EAVES - 0.02], [0.46, EAVES + 0.04], [-0.3, EAVES + 0.06]]

/** A slope under sheets of zinc with standing seams: its eaves from a to b, left to right as one sees it from outside, its ridge from d to c. */
export function sheeted(s: Shape, a: P3, b: P3, c: P3, d: P3, gap = 0.95) {
  s.flat([a, b, c, d], ZINC); if (small) return
  const long = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(long / gap), mix = (p: P3, q: P3, t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]
  for (let i = 0; i <= n; i++) s.bar(mix(a, b, i / n), mix(d, c, i / n), 0.045, 0.07, SEAM)
}
function gabled(s: Shape, [u0, u1, front, back]: readonly [number, number, number, number], eaves: number, ridge: number, way: 'u' | 'w', over = 0.45) {
  on(s, 0, 0); const deep = way === 'w', mid = deep ? (u0 + u1) / 2 : (front + back) / 2, half = (deep ? u1 - u0 : front - back) / 2, [from, to] = deep ? [back - 0.2, front + 0.2] : [u0 - 0.25, u1 + 0.25], foot = eaves - (over * (ridge - eaves)) / half
  const p = (side: number, y: number, k: number): P3 => (deep ? [mid + side, y, k] : [k, y, mid + side]), h = half + over
  for (const e of [-1, 1]) { const [a, b] = (deep ? e > 0 : e < 0) ? [to, from] : [from, to]; sheeted(s, p(e * h, foot, a), p(e * h, foot, b), p(0, ridge, b), p(0, ridge, a)) }
  s.bar(p(0, ridge + 0.04, from), p(0, ridge + 0.04, to), 0.3, 0.14, SEAM)
}
/** A wall under its eaves. */
function plastered(s: Shape, a: Spot, b: Spot, v0: number, v1: number, holes: number[][] = [], seed = 1, what: Paint = PLASTER) {
  const l = wall(s, a, b); plain(s, 0, l, v0, v1, holes, what); holes.forEach((h, i) => { opened(s, h, 0.3, own(seed, i), SHADED, WOOD, 2, [0.6]); framed(s, h, 0, 0.15, 0.05, SMOOTH) })
  run(s, [[0, 0], [l, 0]], [[0, v1 - 0.5], [0.08, v1 - 0.46], [0.1, v1 - 0.24], [0.28, v1 - 0.1], [0.34, v1 + 0.04]], SMOOTH, false); return l
}
/** The end of an arm of the cross: a gable with a round window. */
function gable(s: Shape, a: Spot, b: Spot, foot: number, high: number, ridge: number) {
  const l = wall(s, a, b), m = l / 2; quad(s, 0, l, foot, high, 0, PLASTER); s.flat([[0, high, 0], [l, high, 0], [m, ridge, 0]], PLASTER)
  hoop(s, m, high + 0.3, 0.8, 0, 0.24, 0.1, SMOOTH, true, fine(24)); coin(s, m, high + 0.3, 0.015, 0.8, DARK, fine(20))
  for (const e of [-1, 1]) { s.box(m + e * (m - 0.4) - 0.4, foot, 0, m + e * (m - 0.4) + 0.4, high - 0.2, 0.08, SMOOTH, 'kb'); s.bar([m + e * (m + 0.35), high - 0.2, 0.12], [m, ridge - 0.12, 0.12], 0.4, 0.3, SMOOTH) }
}
/** A dormer in the roof beside the nave, looking out over the street: slate on its sides and a small gable. */
function dormer(s: Shape, u: number, w: number, v: number, half = 0.85) {
  on(s, u, w, -Math.PI / 2); const h = 1.5, deep = 3.4, hole = [-half + 0.28, half - 0.28, v + 0.45, v + h - 0.1]
  plain(s, -half, half, v - 0.4, v + h, [hole], SMOOTH); opened(s, hole, 0.15, own(31, w), SHADED, WOOD, 2, [0.5]); s.flat([[-half - 0.12, v + h, 0.02], [half + 0.12, v + h, 0.02], [0, v + h + 0.62, 0.02]], SMOOTH)
  s.flat([[-half, v - 0.4, -deep], [-half, v - 0.4, 0], [-half, v + h, 0], [-half, v + h, -deep]], SLATE).flat([[half, v - 0.4, 0], [half, v - 0.4, -deep], [half, v + h, -deep], [half, v + h, 0]], SLATE)
  s.flat([[-half - 0.2, v + h - 0.08, -deep], [-half - 0.2, v + h - 0.08, 0.2], [0, v + h + 0.7, 0.2], [0, v + h + 0.7, -deep]], SLATE).flat([[half + 0.2, v + h - 0.08, 0.2], [half + 0.2, v + h - 0.08, -deep], [0, v + h + 0.7, -deep], [0, v + h + 0.7, 0.2]], SLATE)
}

/** The side along the Calle del General Castaños, from the north to the corner at the front. */
function street(s: Shape) {
  const l = wall(s, BODY[7], BODY[0]), [low, mid] = BANDS, half = 0.62, bays = Array.from({ length: MANY }, (_, i) => l - FIRST - NEXT * i).reverse()
  const cellar = bays.map((d) => [d - 0.36, d + 0.36, -0.3, 0.42]), row = bays.map((d) => [d - half, d + half, 1.65, 4.8]), top = bays.map((d) => [d - 0.55, d + 0.55, 11.65, 12.6])
  plain(s, 0, l, -2.6, 1.1, cellar, GRANITE); plain(s, 0, l, 1.1, low[1], row, PLASTER); plain(s, 0, l, mid[0], 13, top, PLASTER)
  cellar.forEach((h) => { quad(s, h[0], h[1], h[2], h[3], -0.25, DARK); barred(s, h, -0.1, 0.14) })
  row.forEach((h, i) => { opened(s, h, 0.4, own(41, i), SHADED, WOOD, 2, [0.4, 0.75]); barred(s, h, -0.1, 0.16); framed(s, h, 0, 0.17, 0.06, SMOOTH, 0.12) })
  bays.forEach((d, i) => {
    const [a, b] = [i ? d - NEXT / 2 : 0, i < MANY - 1 ? d + NEXT / 2 : l], hole = [d - half, d + half, 7.5, 9.95]; cell(s, a, b, low[1], mid[0], 0, arched(d, half, 7.5, 9.33), 0.34, PLASTER, SHADED, fine(10)); glazed(s, hole, -0.3, own(43, i), 2, [0.38, 0.75], 0.05, WOOD)
    hoop(s, d, 9.33, half, 0, 0.16, 0.06, SMOOTH, false, fine(18)); for (const e of [-1, 1]) s.box(d + e * (half + 0.08) - 0.08, 7.5, 0, d + e * (half + 0.08) + 0.08, 9.33, 0.06, SMOOTH, 'kb'); s.box(d - half - 0.26, 7.3, 0, d + half + 0.26, 7.5, 0.12, SMOOTH, 'k')
  })
  top.forEach((h, i) => { opened(s, h, 0.3, own(47, i), SHADED, WOOD, 2, [0.5]); framed(s, h, 0, 0.13, 0.05, SMOOTH) })
  // Bands between the storeys, stone at the corner and where the front ends behind it, pipes.
  s.box(0, 1.02, 0, l, 1.2, 0.1, SMOOTH, 'klr'); for (const [v0, v1] of BANDS) s.box(0, v0, 0, l, v1, 0.12, SMOOTH, 'klr')
  for (const [a, b] of [[l - 1.15, l], [l - 5.62, l - 4.78], [0, 0.9]]) s.box(a, -2.6, 0, b, 13, 0.1, GRANITE, 'kbt')
  if (!small) for (const d of [l - 5.95, 23.4, 6.6]) s.box(d - 0.055, 0.1, 0.02, d + 0.055, 13.1, 0.14, SEAM, 'kbt')
  run(s, [[0, 0], [l + 0.3, 0]], under, SMOOTH, false)
}

export function body(s: Shape) {
  street(s); on(s, 0, 0)
  // Where the front looks back over the roofs.
  const [n0, n1, , nb] = NAVE, [a0, a1, af, ab] = ARMS, [c0, c1, , cb] = CHOIR, out = (w: number) => BODY[0][0] + ((BODY[7][0] - BODY[0][0]) * w) / BODY[7][1] - 0.4, e = EAVES + 0.03
  // The roof that leans on the nave along the street, from the tower to the end of the arms.
  sheeted(s, [out(ab), e, ab], [out(-5.7), e, -5.7], [n0, LEAN, -5.7], [n0, LEAN, ab]); s.flat([[out(-5.7), e, -5.7], [out(0), e, -0.3], [n0, LEAN, -5.7]], ZINC).flat([[n0, e, -5.8], [n0, LEAN, -5.8], [TOWER, LEAN, -5.8], [TOWER, e, -5.8]], ZINC, true)
  for (const w of [-13, -39.5]) dormer(s, out(w) + 2.3, w, w > ab ? 14.1 : 14); dormer(s, out(-22) + 1.9, -23.4, 14.1, 1.1); dormer(s, out(-32) + 1.9, -31.8, 14.1, 1.1)
  // The nave over it, and to the court over the chapels.
  plastered(s, [n0, nb], [n0, -1.2], LEAN - 0.1, HIGH, [], 51); plastered(s, [n1, -1.2], [n1, nb], 14, HIGH, [[5.4, 6.7, 14.9, 16.4], [10.2, 11.5, 14.9, 16.4], [15, 16.3, 14.9, 16.4]], 53); gabled(s, [n0, n1, -1.1, nb], HIGH, RIDGE, 'w')
  // The arms of the cross.
  gable(s, [a0, ab], [a0, af], 13.4, HIGH, RIDGE); gable(s, [a1, af], [a1, ab], 11, HIGH, RIDGE)
  for (const [p, q, v] of [[[a0, af], [n0, af], 13.6], [[n1, af], [a1, af], 11], [[a1, ab], [c1, ab], 11], [[c0, ab], [a0, ab], 13.6]] as [Spot, Spot, number][]) plastered(s, p, q, v, HIGH)
  gabled(s, ARMS, HIGH, RIDGE, 'u')
  // The choir under one roof with the rooms beside it on the street, steeper to the court.
  const [side, ridge] = CHOIRED; on(s, 0, 0); sheeted(s, [out(cb), e, cb - 0.2], [out(ab), e, ab], [0, ridge, ab], [0, ridge, cb - 0.2]); sheeted(s, [c1 + 0.4, side - 0.15, ab], [c1 + 0.4, side - 0.15, cb - 0.2], [0, ridge, cb - 0.2], [0, ridge, ab])
  plastered(s, [c1, ab], [c1, cb], 0, side, [[3.4, 4.8, 9, 11.8], [7.4, 8.8, 9, 11.8]], 57)
  { const l = wall(s, BODY[6], BODY[7]), m = BODY[6][0]; quad(s, 0, l, -1, EAVES, 0, PLASTER); s.flat([[0, EAVES, 0], [l, EAVES, 0], [m, ridge, 0], [0, side, 0]], PLASTER) }
  // The low chapels beside the court, under old tiles.
  on(s, 0, 0); const r = 11.95; tiled(s, [r + 0.4, 12.2, -10], [r + 0.4, 12.2, af], [n1, 14.3, af], [n1, 14.3, -10]); for (const [a, b, v] of [[BODY[2], BODY[3], 12.6], [BODY[3], BODY[4], 12.3], [BODY[4], BODY[5], 12.3]] as [Spot, Spot, number][]) { const l = wall(s, a, b); quad(s, 0, l, -1, v, 0, PLASTER) }
  { const l = wall(s, BODY[1], BODY[2]); quad(s, 0, l, -1, EAVES, 0, GRANITE) }
  on(s, 0, 0); s.flat([[n1, 13.62, -5.7], [15.3, 13.62, -5.7], [15.3, 13.62, -10.02], [n1, 13.62, -10.02]], ZINC)
}
