/** What lies towards the hill: the sides of the two blocks, the brick wings behind the galleries, the round end between them, two small houses, the wall of the box garden. */
import { small } from '../../../core/small'
import { bent, jambs, overhead } from '../../cibeles/bank/plan'
import { rounded } from '../../espana/houses/plan'
import { grown, lid, run } from '../../espana/mould'
import { glazed, ledge } from '../../oriente/opera/plan'
import { lit } from '../../mayor/arcades'
import { hedge, leaf } from '../../leafy'
import { paint, type Shape } from '../../shape'
import type { Spot } from '../../thing'
import { by } from '../places'
import { along, APSE, BAND, barred, BLACK, BRICK, dragged, EAST, FLOOR, FOOT, FRIEZE, LEAD, lower, moulding, noble, NORTH, NORTHWARD, on, own, pane, PALE, plain, reveal, SASH, side, slab, SMOOTH, SOUTH, SOUTHWARD, STONE, UPPER, WEST, WINGS, WOOD, ZINC, type Form } from './plan'

type Ground = (u: number, w: number) => number
const down = (ground: Ground, ...at: Spot[]) => Math.min(...at.map(([u, w]) => ground(u, w))) - FOOT
/** Five windows on the long sides, from the first corner. */
const five = (long: number) => [0, 1, 2, 3, 4].map((i) => long / 2 + (i - 2) * 8.35)

/** The long sides of both blocks, and those towards the galleries. */
export function blocks(s: Shape, ground: Ground) {
  const a = SOUTH, b = NORTH, la = a.u1 - a.u0, lb = b.u1 - b.u0, da = a.w1 - a.w0, db = b.w1 - b.w0
  let mark = s.corners
  on(s, a.u0, a.w1, WEST); side(s, { long: la, l: 1, r: 1, windows: five(la), ground: down(ground, [a.u0, a.w1 + 1], [a.u1, a.w1 + 1]), tall: true, seed: 600, pipes: [la / 2 - 12.5, la / 2 + 12.5] })
  on(s, a.u1, a.w0, EAST); side(s, { long: la, l: 1, r: 1, windows: five(la), ground: down(ground, [a.u0, a.w0 - 1], [a.u1, a.w0 - 1]), tall: true, seed: 610, pipes: [la / 2 - 12.5, la / 2 + 12.5] })
  on(s, a.u0, a.w0, NORTHWARD); side(s, { long: da, l: 1, r: 1, windows: [da - 5.9], ground: down(ground, [a.u0 - 1, 0], [a.u0 - 1, -9]), tall: true, seed: 620 })
  on(s, b.u0, b.w1, WEST); side(s, { long: lb, l: 1, r: 1, windows: five(lb), ground: down(ground, [b.u0, b.w1 + 1], [b.u1, b.w1 + 1]), tall: false, seed: 630, pipes: [lb / 2 - 12.5, lb / 2 + 12.5] })
  on(s, b.u1, b.w0, EAST); side(s, { long: lb, l: 1, r: 1, windows: five(lb), ground: down(ground, [b.u0, b.w0 - 1], [b.u1, b.w0 - 1]), tall: false, seed: 640, pipes: [lb / 2 - 12.5, lb / 2 + 12.5] })
  on(s, b.u1, b.w1, SOUTHWARD); side(s, { long: db, l: 1, r: 1, windows: [5.9], ground: down(ground, [b.u1 + 1, 0], [b.u1 + 1, -9]), tall: false, seed: 650 })
  ledge(s, mark, FOOT, FLOOR)
}

const TOP = WINGS.high
/** A wall of the wings: brick between corners of granite, a double band, a row of brick above it, a plain edge; few windows. */
function wing(s: Shape, long: number, l: number, r: number, windows: number[], ground: number, seed: number) {
  const holes = windows.map((c) => [c - 0.78, c + 0.78, FLOOR, 11.15])
  plain(s, 0, long, ground - 1, TOP, holes, BRICK); windows.forEach((c, i) => noble(s, c, own(seed, i), i % 2 === 0, true))
  moulding(s, 0, long, [[0.16, ground - 1], [0.16, 5.9], [0.24, 6], [0.24, 6.4], [0.08, 6.5], [0.08, 7.1], [0, 7.12]], SMOOTH, l, r, '')
  moulding(s, 0, long, [[0, BAND], [0.07, BAND], [0.07, 12], [0.15, 12.05], [0.2, 12.2], [0.07, 12.24], [0.07, 12.5], [0.22, 12.58], [0.4, UPPER - 0.08], [0.4, UPPER], [0, UPPER + 0.05]], SMOOTH, l, r, ''); moulding(s, 0, long, [[0, 14.6], [0.07, 14.62], [0.07, 14.9], [0.2, 14.98], [0.34, 15.1], [0.36, 15.4], [0.3, TOP], [-1.2, TOP + 0.05]], SMOOTH, l, r, '')
  for (const [at, m, e] of [[0, l, 1], [long, r, -1]] as const) if (m > 0) for (const [v0, v1] of [[7.1, BAND], [UPPER, 14.62]]) s.box(Math.min(at - e * 0.07, at + e * 1.7), v0, 0, Math.max(at - e * 0.07, at + e * 1.7), v1, 0.07, STONE, 'ktb')
}
/** The wings, the low part between them, and the round end: brick with arched windows between piers, a cornice, a cap of zinc under a lantern of glass. */
export function wings(s: Shape, ground: Ground) {
  const mark = s.corners, { back, north: [n0, n1], south: [s0, s1] } = WINGS, low = (u: number, w: number) => ground(u, w) - FOOT
  on(s, n1, back, EAST); wing(s, n1 - n0, 1, 1, [3.4, n1 - n0 - 3.4], down(ground, [n1, back - 1], [n0, back - 1]), 700); on(s, n0, back, NORTHWARD); wing(s, NORTH.w0 - back, 1, -1, [8], low(n0 - 1, back), 703); on(s, n1, -30, SOUTHWARD); wing(s, -30 - back, 0, 1, [-30 - back - 4], low(n1 + 1, back), 705)
  on(s, s1, back, EAST); wing(s, s1 - s0, 1, 1, [3.4, s1 - s0 - 3.4], down(ground, [s1, back - 1], [s0, back - 1]), 710); on(s, s1, SOUTH.w0, SOUTHWARD); wing(s, SOUTH.w0 - back, -1, 1, [8], low(s1 + 1, back), 713); on(s, s0, back, NORTHWARD); wing(s, -30 - back, 1, 0, [4], low(s0 - 1, back), 715)
  on(s, 17.6, -50.6, EAST); plain(s, 0, 35.2, 0, 12, [], BRICK); moulding(s, 0, 35.2, [[0, 11.3], [0.1, 11.32], [0.12, 11.7], [0.4, 11.9], [0.4, 12.1], [-20, 12.2]], SMOOTH, 0, 0, '')
  // Nine sides stand for the round.
  const sides = 9, r = APSE.r, turn = Math.PI / sides, at = (i: number): Spot => { const a = (i - sides / 2) * turn; return [-Math.sin(a) * r, APSE.w - Math.cos(a) * r] }, line = Array.from({ length: sides + 1 }, (_, i) => at(i)), foot = low(0, APSE.w - r - 1)
  for (let i = 0; i < sides; i++) {
    const [u0, w0] = line[i], [u1, w1] = line[i + 1], long = Math.hypot(u1 - u0, w1 - w0), c = long / 2, q = 0.95, spring = 9.7, n = small ? 6 : 14
    on(s, u0, w0, EAST - ((i + 0.5 - sides / 2) * turn) / (Math.PI / 2))
    plain(s, 0, c - q, foot - 1, 11.4, [], BRICK); plain(s, c + q, long, foot - 1, 11.4, [], BRICK); plain(s, c - q, c + q, foot - 1, 7.2, [], BRICK); overhead(s, bent(c, q, spring, q, n), 11.4, 0, 0.3, BRICK, [[0, 0], [0, 0.05], [0.2, 0.05], [0.2, 0]], TABLETS); jambs(s, [c - q, c + q, 7.2, spring], 0, 0.3, BRICK); rounded(s, c, 7.2, spring, q, -0.3, own(720, i), SASH, 4); s.box(c - q - 0.15, 7.02, 0, c + q + 0.15, 7.2, 0.14, SMOOTH, 'k').box(0, 9.55, 0, c - q, 9.78, 0.07, SMOOTH, 'klr').box(c + q, 9.55, 0, long, 9.78, 0.07, SMOOTH, 'klr')
  }
  on(s, 0, 0, WEST); const round = Array.from({ length: (small ? 12 : 36) + 1 }, (_, i): Spot => { const a = (i / (small ? 12 : 36) - 0.5) * Math.PI; return [Math.sin(a) * r, APSE.w - Math.cos(a) * r] }).reverse(), ring: Spot[] = [[r, APSE.w + 16], ...round, [-r, APSE.w + 16]]
  run(s, ring, [[0.2, foot - 1], [0.2, foot + 1], [0.06, foot + 1.1]], SMOOTH, false); run(s, ring, [[0, 11.3], [0.08, 11.32], [0.08, 11.6], [0.24, 11.7], [0.3, 11.95], [0.02, 12], [0.02, 14.9]], SMOOTH, false); run(s, ring, [[0.03, 12.05], [0.03, 14.4]], BRICK, false); run(s, ring, [[0.02, 14.4], [0.1, 14.42], [0.1, 14.8], [0.16, 14.86], [0.06, 14.9], [0.06, 15.7], [0.2, 15.8], [0.9, 15.86], [0.92, 16.1], [1.02, 16.3], [1.02, 16.44], [-0.4, 16.6]], SMOOTH, false)
  if (!small) for (let i = 0; i < 44; i++) { const a = ((i + 0.5) / 44 - 0.5) * Math.PI; on(s, Math.sin(a) * r, APSE.w - Math.cos(a) * r, EAST + a / (Math.PI / 2)); slab(s, [[0.05, 14.95], [0.24, 14.98], [0.3, 15.3], [0.55, 15.7], [0.55, 15.86], [0.05, 15.86]], -0.14, 0.14, SMOOTH, true) }
  on(s, 0, 0, WEST); run(s, ring, [[-0.3, 16.5], [-0.5, 16.62], [-6.2, 19.2]], ZINC, false); lid(s, grown(ring, -6.2), 19.2, LEAD)
  // The lantern.
  const eight = (k: number): Spot[] => Array.from({ length: 8 }, (_, i): Spot => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; return [Math.cos(a) * k, APSE.w + 1 - Math.sin(a) * k] }); run(s, eight(3.9), [[0, 19], [0, 19.5], [0.1, 19.55]], LEAD); run(s, eight(3.8), [[0, 19.5], [0, 21.3]], GLASS); run(s, eight(3.8), [[0.1, 21.3], [0.3, 21.4], [0.3, 21.55], [-2.6, 22.6]], ZINC); lid(s, eight(1.2), 22.6, ZINC); for (let i = 0; i < (small ? 8 : 24); i++) { const a = (i / (small ? 8 : 24)) * Math.PI * 2 + Math.PI / 8, k = 3.86 * (i % 3 && !small ? Math.cos(Math.PI / 8) / Math.cos((((i % 3) - 1.5) / 3) * (Math.PI / 4)) : 1); s.box(Math.cos(a) * k - 0.04, 19.5, APSE.w + 1 - Math.sin(a) * k - 0.04, Math.cos(a) * k + 0.04, 21.35, APSE.w + 1 - Math.sin(a) * k + 0.04, LEAD, 'tb') }
  ledge(s, mark, FOOT, FLOOR)
}
const TABLETS = SMOOTH, GLASS = paint([0.14, 0.18, 0.19], 'plain', { rough: 0.16, metal: 0.3 })

/** The two small houses of brick at the back corners: from the north and from the south, left to right as seen from outside. */
export const HOUSES: Spot[][] = [
  [[-101, -49.7], [-101, -56.1], [-98.3, -59.1], [-76.5, -59.2], [-76.5, -49.7]].map(([u, w]): Spot => [u, w]).reverse(),
  [[75.6, -50.2], [75.6, -59.5], [97.5, -59.6], [100.3, -56.4], [100.3, -50.2]].map(([u, w]): Spot => [u, w]).reverse(),
]
const UP = { floor: 4.55, eaves: 8.75, ridge: 11.2 }
/** Two storeys of windows between strips of brick, a flat hipped roof of zinc with a lantern. */
export function houses(s: Shape, ground: Ground) {
  const mark = s.corners
  HOUSES.forEach((line, k) => {
    const base = k ? -1.1 : 1.3, n = line.length
    line.forEach((a, i) => {
      const b = line[(i + 1) % n], long = Math.hypot(b[0] - a[0], b[1] - a[1]), way = Math.atan2(b[1] - a[1], b[0] - a[0]), many = Math.max(1, Math.round((long - 0.8) / 2.9)), step = (long - 0.8) / many, foot = down(ground, a, b), up = base + UP.floor - 1.3
      on(s, a[0], a[1], WEST - way / (Math.PI / 2)); const cs = Array.from({ length: many }, (_, j) => 0.4 + step * (j + 0.5)), h = Math.min(0.62, step * 0.28), low = cs.map((c) => [c - h, c + h, base + 0.9, base + 2.75]), high = cs.map((c) => [c - h, c + h, up + 0.95, up + 2.85])
      plain(s, 0, long, foot - 1.2, base + UP.eaves - 1.3, [...low, ...high], BRICK)
      moulding(s, 0, long, [[0.14, foot - 1.2], [0.14, base + 0.4], [0, base + 0.5]], SMOOTH, 0.3, 0.3, ''); moulding(s, 0, long, [[0, up - 0.2], [0.06, up - 0.18], [0.06, up + 0.12], [0.18, up + 0.2], [0.2, up + 0.36], [0, up + 0.42]], SMOOTH, 0.3, 0.3, '')
      const e = base + UP.eaves - 1.3; moulding(s, 0, long, [[0, e - 0.7], [0.08, e - 0.68], [0.08, e - 0.36], [0.2, e - 0.28], [0.5, e - 0.16], [0.56, e + 0.02], [0, e + 0.1]], SMOOTH, 0.4, 0.4, '')
      for (let j = 0; j <= many; j++) { const u = 0.4 + step * j; if (j % 2 && !small && many > 3) continue; s.box(Math.max(u - 0.4, 0), base + 0.4, 0, Math.min(u + 0.4, long), e - 0.6, 0.05, STONE, 'ktb') }
      low.forEach((q, j) => { reveal(s, q, 0, 0.25, SMOOTH); pane(s, q, -0.25, own(740 + k, i * 9 + j)); barred(s, q, -0.08, 0.15, [0.5]); dragged(s, [[q[0], q[2]], [q[0], q[3]], [q[1], q[3]], [q[1], q[2]], [q[0], q[2]]], [[0, 0], [0, 0.07], [0.18, 0.07], [0.18, 0]], SMOOTH, false) })
      high.forEach((q, j) => { reveal(s, q, 0, 0.25, SMOOTH); glazed(s, q, -0.25, own(750 + k, i * 9 + j), 2, [0.7], 0.05, k ? WOOD : SASH); dragged(s, [[q[0], q[2]], [q[0], q[3]], [q[1], q[3]], [q[1], q[2]], [q[0], q[2]]], [[0, 0], [0, 0.07], [0.18, 0.07], [0.18, 0]], SMOOTH, false); s.box(q[0] - 0.24, q[2] - 0.2, 0, q[1] + 0.24, q[2], 0.18, SMOOTH, 'k') })
    })
    const e = base + UP.eaves - 1.3; on(s, 0, 0, WEST); run(s, line, [[0.6, e], [0.6, e + 0.12], [-3.4, e + 1.75]], ZINC); const top = grown(line, -3.4); run(s, top, [[0, e + 1.75], [0, e + 2.2], [-0.7, e + 2.6]], PANES); lid(s, grown(top, -0.7), e + 2.6, ZINC)
  })
  ledge(s, mark, FOOT, 5)
}
const PANES = paint([0.2, 0.25, 0.26], 'plain', { rough: 0.2, metal: 0.3 })

/** The box garden behind the museum lies on the roof of the new halls: its corners, against the clock from the north-west, and how high it lies. */
export const PLOT: Spot[] = [[-51.6, -64.7], [62.4, -64.7], [62.4, -72.6], [24, -78.4], [-51.6, -85.6]], LEVEL = 6.1
const WHITE = lit(paint([0.56, 0.545, 0.5], 'stone', { rough: 0.72 })), EARTH = paint([0.13, 0.095, 0.06], 'plain', { rough: 1 })
export function plateau(s: Shape) {
  on(s, 0, 0, WEST); run(s, PLOT, [[0, -1], [0, LEVEL + 0.5]], WHITE); run(s, PLOT, [[0, LEVEL + 0.5], [-0.45, LEVEL + 0.52], [-0.45, LEVEL]], WHITE); lid(s, grown(PLOT, -0.45), LEVEL + 0.04, EARTH)
  // A low railing of thin rods between the wall and the box.
  const line = grown(PLOT, -0.62), v = LEVEL + 0.04
  line.forEach((a, i) => { const b = line[(i + 1) % line.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(long / 2.4); for (const h of [0.52, 0.95]) s.bar([a[0], v + h, a[1]], [b[0], v + h, b[1]], 0.035, 0.035, BLACK); for (let k = 0; k < n; k++) { const u = a[0] + ((b[0] - a[0]) * k) / n, w = a[1] + ((b[1] - a[1]) * k) / n; s.box(u - 0.02, v, w - 0.02, u + 0.02, v + 0.97, w + 0.02, BLACK, 'b') } })
}
/** Rows of box, cut level, with hardly room to walk between them; a gap goes across now and then. */
export function box(s: Shape) {
  const line = grown(PLOT, -1), y = FOOT + LEVEL
  for (let w = -65.75, i = 0; w > -84.6; w -= 1.62, i++) {
    // Where a line across the garden at this depth goes in and out.
    const cuts = line.flatMap((a, k) => { const b = line[(k + 1) % line.length]; return (a[1] - w + 0.65) * (b[1] - w + 0.65) < 0 ? [a[0] + ((b[0] - a[0]) * (w - 0.65 - a[1])) / (b[1] - a[1])] : [] }).sort((a, b) => a - b); if (cuts.length < 2) break
    for (let u = cuts[0] + 0.1, k = 0; u < cuts[1] - 2; k++) { const end = Math.min(u + 11 + 7 * own(i, k), cuts[1] - 0.1); hedge(s, [by(u, w), by(end, w)], y, 1.36, 1.06, GREEN, { step: small ? 1.6 : 0.62 }); u = end + 0.32 }
  }
}
const GREEN = leaf([0.1, 0.135, 0.028], 0.75)
export { along, FRIEZE, lower, PALE, type Form }
