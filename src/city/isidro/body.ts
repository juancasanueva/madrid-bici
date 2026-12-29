/** What stands behind the front of San Isidro: the nave between the low roofs of its chapels, the arms with a white gable at either end, the choir, all under old tiles. */
import { arched, cell, hoop } from '../almudena/body'
import { quad } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { run } from '../espana/mould'
import { framed, plain } from '../oriente/opera/plan'
import type { P3, Paint, Shape } from '../shape'
import type { Spot } from '../thing'
import { CLAY, light, tiled } from '../villa/brickwork'
import { ARMED, CHOIRED, CORNICE, DARK, fine, GRANITE, LOW, NAVED, on, PALE, RIM, SMOOTH, wall, WHITE } from './plan'
import { ARMS, CHAPELS, CHOIR, FRONT, NAVE } from './places'
import { HALF } from './front'

type Room = readonly [number, number, number, number]
/** A roof of tiles with two slopes over a long house, its ridge along u or along w; how far it stands out at the eaves and at both ends. */
export function gabled(s: Shape, [u0, w0, u1, w1]: Room, eaves: number, ridge: number, way: 'u' | 'w', over = 0.4, ends = [0.2, 0.2]) {
  on(s, 0, 0); const across = way === 'w', mid = across ? (u0 + u1) / 2 : (w0 + w1) / 2, half = (across ? u1 - u0 : w1 - w0) / 2, from = (across ? w0 : u0) - ends[0], to = (across ? w1 : u1) + ends[1], foot = eaves - (over * (ridge - eaves)) / half
  const p = (side: number, y: number, k: number): P3 => (across ? [mid + side, y, k] : [k, y, mid + side]), h = half + over
  for (const e of [-1, 1]) { const flip = across ? e > 0 : e < 0, [a, b] = flip ? [to, from] : [from, to]; tiled(s, p(e * h, foot, a), p(e * h, foot, b), p(0, ridge, b), p(0, ridge, a)) }
  s.bar(p(0, ridge + 0.06, from), p(0, ridge + 0.06, to), 0.26, 0.16, CLAY)
}
/** A wall with its cornice under the eaves. */
function plastered(s: Shape, a: Spot, b: Spot, v0: number, v1: number, what: Paint, holes: number[][] = [], seed = 1) {
  const l = wall(s, a, b); plain(s, 0, l, v0, v1, holes, what); for (const [i, h] of holes.entries()) light(s, h, own(seed, i), { deep: 0.35, cols: 2, stone: RIM })
  run(s, [[0, 0], [l, 0]], [[0, v1 - 0.55], [0.08, v1 - 0.5], [0.1, v1 - 0.3], [0.26, v1 - 0.16], [0.32, v1 + 0.02]], RIM, false); return l
}
/** The end of an arm: two blind arches beside a barred window, a small round one in the gable. */
function gable(s: Shape, a: Spot, b: Spot, foot: number, seed: number) {
  const l = wall(s, a, b), m = l / 2, [eaves, ridge] = ARMED, top = (u: number) => eaves + (1 - Math.abs(u - m) / m) * (ridge - eaves), hole = [m - 0.75, m + 0.75, 15.1, 19.5], n = fine(10)
  for (const e of [-1, 1]) {
    const c = m + e * 4.3, [p, q] = [m + e * 0.75, m + e * m].sort((x, y) => x - y); cell(s, p, q, foot, eaves, 0, arched(c, 0.6, 14.8, 17), 0.24, WHITE, RIM, n); quad(s, c - 0.6, c + 0.6, 14.8, 17.6, -0.24, WHITE)
    s.flat(e > 0 ? [[p, eaves, 0], [q, eaves, 0], [p, top(p), 0]] : [[p, eaves, 0], [q, eaves, 0], [q, top(q), 0]], WHITE); hoop(s, c, 17, 0.6, 0, 0.16, 0.05, RIM, false, n * 2); s.box(c - 0.78, 14.62, 0, c + 0.78, 14.8, 0.1, RIM, 'k')
    for (const [x, half] of [[m + e * (m - 0.62), 0.62], [m + e * 2.05, 0.3]]) s.box(x - half, foot, 0, x + half, half > 0.5 ? eaves - 0.4 : top(x) - 0.4, 0.07, half > 0.5 ? RIM : WHITE, 'kb')
    // The cornice climbs along the gable.
    const from: P3 = [m + e * (m + 0.35), eaves - 0.4, 0.14], to: P3 = [m, ridge - 0.3, 0.14]; s.bar(from, to, 0.34, 0.34, RIM).bar([from[0], from[1] + 0.2, 0.26], [to[0], to[1] + 0.2, 0.26], 0.5, 0.14, RIM)
  }
  plain(s, hole[0], hole[1], foot, hole[2], [], WHITE); plain(s, hole[0], hole[1], hole[3], top(m - 0.75), [], WHITE); s.flat([[hole[0], top(hole[0]), 0], [hole[1], top(hole[1]), 0], [m, ridge, 0]], WHITE)
  light(s, hole, seed, { deep: 0.4, bars: true, cols: 2, stone: RIM }); framed(s, hole, 0, 0.18, 0.06, RIM, 0.12)
  hoop(s, m, 22.1, 0.52, 0, 0.2, 0.08, RIM, true, fine(20)); quad(s, m - 0.36, m + 0.36, 21.74, 22.46, 0.01, DARK); for (const [x, y] of [[0.44, 0], [-0.44, 0], [0, 0.44], [0, -0.44]]) s.box(m + x - 0.09, 22.1 + y - 0.2, 0, m + x + 0.09, 22.1 + y + 0.2, 0.012, DARK, 'k')
}

export function body(s: Shape) {
  // The front has a back: its ends over the houses beside it, and what looks over the low roofs.
  const [, , [ru, rw], [lu, lw]] = FRONT; for (const [a, b] of [[[-HALF, lw], [-HALF, 0]], [[HALF, 0], [HALF, rw]], [[ru, rw], [NAVE[2], rw]], [[NAVE[0], lw], [lu, lw]]] as [Spot, Spot][]) { const l = wall(s, a, b); quad(s, 0, l, 0, CORNICE[1] + 0.04, 0, GRANITE) }
  on(s, 0, 0); for (const [a, b, c, d] of [[-HALF, -7.2, lw, -7.8], [7.3, HALF, rw, -7.8]]) s.flat([[a, CORNICE[1] + 0.05, d], [b, CORNICE[1] + 0.05, d], [b, CORNICE[1] + 0.05, c], [a, CORNICE[1] + 0.05, c]], SMOOTH)
  // The nave; its gable, with a blind arch, looks over the rail between the towers.
  const [n0, nb, n1, nf] = NAVE, high = [[3, 12.4], [9.2, 12.4], [15.4, 12.4], [21.6, 12.4]].map(([u, v]) => [u, u + 1.3, v, v + 2.3])
  plastered(s, [n1, nf], [n1, nb], LOW[1] - 0.3, NAVED[0], PALE, high, 61); plastered(s, [n0, nb], [n0, nf], LOW[1] - 0.3, NAVED[0], PALE, high, 63)
  const l = wall(s, [n0, nf], [n1, nf]), m = l / 2; quad(s, 0, l, NAVED[0] - 1, NAVED[0], 0, WHITE); s.flat([[0, NAVED[0], 0], [l, NAVED[0], 0], [m, NAVED[1], 0]], WHITE)
  hoop(s, m, 19.2, 1.05, 0, 0.24, 0.07, RIM, false, fine(20)); for (const e of [-1, 1]) { s.box(m + e * 1.17 - 0.12, NAVED[0], 0, m + e * 1.17 + 0.12, 19.2, 0.07, RIM, 'kb'); s.bar([m + e * (m + 0.3), NAVED[0] - 0.12, 0.1], [m, NAVED[1] - 0.12, 0.1], 0.36, 0.26, RIM) }
  gabled(s, NAVE, NAVED[0], NAVED[1], 'w', 0.4, [0, 0.24])
  // The chapels lean on it from both sides.
  for (const [i, [u0, w0, u1, w1]] of CHAPELS.entries()) {
    const out = i ? u1 : u0, by = i ? 0.4 : -0.4, foot = LOW[0] - 0.12; on(s, 0, 0); if (i) tiled(s, [out + by, foot, w1], [out + by, foot, w0], [u0, LOW[1], w0], [u0, LOW[1], w1]); else tiled(s, [out + by, foot, w0], [out + by, foot, w1], [u1, LOW[1], w1], [u1, LOW[1], w0])
    const [a, b]: Spot[] = i ? [[out, w1], [out, w0]] : [[out, w0], [out, w1]], long = wall(s, a, b); plain(s, 0, long, 3, LOW[0], [], PALE); run(s, [[0, 0], [long, 0]], [[0, LOW[0] - 0.4], [0.1, LOW[0] - 0.34], [0.24, LOW[0] - 0.1], [0.3, LOW[0]]], RIM, false)
  }
  // The arms, one to the Calle de la Colegiata.
  const [a0, ab, a1, af] = ARMS; gable(s, [a0, ab], [a0, af], 7, 0.31); gable(s, [a1, af], [a1, ab], 4, 0.77)
  for (const [p, q, foot] of [[[a0, af], [n0, af], LOW[0]], [[n1, af], [a1, af], LOW[0]], [[a1, ab], [CHOIR[2], ab], 6], [[CHOIR[0], ab], [a0, ab], 6]] as [Spot, Spot, number][]) plastered(s, p, q, foot, ARMED[0], WHITE, [], 71)
  gabled(s, ARMS, ARMED[0], ARMED[1], 'u', 0.4, [0.3, 0.3])
  // The choir.
  const [c0, cb, c1, cf] = CHOIR; plastered(s, [c1, cf], [c1, cb], 4, CHOIRED[0], PALE, [[3, 4.4, 10, 12.6]], 81); plastered(s, [c0, cb], [c0, cf], 4, CHOIRED[0], PALE, [[4.4, 5.8, 10, 12.6]], 83)
  const back = wall(s, [c1, cb], [c0, cb]); quad(s, 0, back, 0, CHOIRED[0], 0, PALE); s.flat([[0, CHOIRED[0], 0], [back, CHOIRED[0], 0], [back / 2, CHOIRED[1], 0]], PALE); for (const e of [-1, 1]) s.bar([back / 2 + e * (back / 2 + 0.3), CHOIRED[0] - 0.12, 0.1], [back / 2, CHOIRED[1] - 0.12, 0.1], 0.3, 0.24, RIM)
  gabled(s, CHOIR, CHOIRED[0], CHOIRED[1], 'w', 0.4, [0.25, 0])
}
