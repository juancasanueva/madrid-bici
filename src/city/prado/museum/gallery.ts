/** The two long galleries between the portico and the blocks: arches with iron gates and niches with statues by turns, painters in round shields over them; above a row of Ionic columns before great windows; behind their roof the wall of the hall with its cornice on consoles. */
import { small } from '../../../core/small'
import type { Figure } from '../../oriente/figures'
import { bent, jambs, overhead } from '../../cibeles/bank/plan'
import { shutters } from '../../cibeles/masonry'
import { rounded } from '../../espana/houses/plan'
import { lit } from '../../mayor/arcades'
import { glazed, ledge } from '../../oriente/opera/plan'
import { paint, type Shape } from '../../shape'
import { along, barred, BRICK, carve, cast, cornice, DARK, dragged, FLOOR, FOOT, FRIEZE, GALLERY, IRON, JOINT, LEAD, moulding, on, own, pane, plain, PORTICO, reveal, SASH, shaft, SHADED, SMOOTH, STONE, teeth, WEST } from './plan'

export type Ground = (u: number, w: number) => number
/** So many bays, every second one an arch; how wide each is; where the row begins, from the end of the gallery. */
export const MANY = 15, BAY = 2.67
const R = 1.05, SPRING = 4.7, STRING = 5.92, CAP = 11.22, BEAM = 11.65, SILL = 1.15
const ENDS = { south: [PORTICO.half, 55.7], north: [-56.2, -PORTICO.half] } as const
export const RUNS = [ENDS.north, ENDS.south]
const link = ([from, to]: readonly [number, number]) => (to - from - MANY * BAY) / 2
/** Where the statues and vases stand, and the round shields hang: in the museum's axes, how high over the pavement. */
export const NICHES = RUNS.flatMap((run) => Array.from({ length: (MANY + 1) / 2 }, (_, i) => run[0] + link(run) + BAY * (i * 2 + 0.5)))

/** What stands in the eight niches of each gallery, from north to south: women of marble, two urns in the middle. The painters over them take turns. */
const MUSES: Figure['name'][] = ['muse_a', 'muse_d', 'muse_c', 'vase', 'vase', 'muse_b', 'muse_a', 'muse_d', 'muse_b', 'muse_c', 'muse_a', 'vase', 'vase', 'muse_d', 'muse_b', 'muse_c'], SHIELDS: Figure['name'][] = ['shield_a', 'shield_c', 'shield_b', 'shield_d']
/** The middle of a shield; how far its bricks run out from there. */
const SHIELD = 4.74, ROUND = 0.53, MORTAR = lit(paint([0.36, 0.3, 0.25], 'plain', { rough: 0.9 }))

/** A gate of iron bars with points, not as high as the arch. */
function gate(s: Shape, c: number, foot: number, w: number) {
  const a = c - R, b = c + R, top = 3.85
  for (const v of [foot + 0.12, foot + 0.95, top - 0.12, top]) s.box(a, v - 0.025, w - 0.025, b, v + 0.025, w + 0.03, IRON, 'klr')
  along(a, b, 0.135, (u, i) => { s.box(u - 0.014, foot, w - 0.014, u + 0.014, top + 0.16, w + 0.014, IRON, 'ktb'); if (small) return; s.flat([[u - 0.034, top + 0.16, w], [u + 0.034, top + 0.16, w], [u, top + (i % 2 ? 0.4 : 0.52), w]], IRON, true); if (i % 2) s.flat([[u - 0.09, foot + 0.52, w + 0.016], [u, foot + 0.2, w + 0.016], [u + 0.09, foot + 0.52, w + 0.016], [u, foot + 0.86, w + 0.016]], IRON, true) }, 2.4)
  for (const u of [a + 0.03, c, b - 0.03]) s.box(u - 0.035, foot, w - 0.035, u + 0.035, top + 0.3, w + 0.04, IRON, 'kb')
}
/** The wall below: a niche with its shield, or an arch one can look into. */
function below(s: Shape, c: number, i: number, ground: number, seed: number) {
  const a = c - BAY / 2, b = c + BAY / 2
  if (i % 2) {
    const deep = 0.95, foot = ground + 0.04
    plain(s, a, c - R, -2.6, STRING, [], STONE); plain(s, c + R, b, -2.6, STRING, [], STONE); overhead(s, bent(c, R, SPRING, R, small ? 7 : 16), STRING, 0, deep, STONE); jambs(s, [c - R, c + R, foot, SPRING], 0, deep, SMOOTH); plain(s, c - R, c + R, -2.6, foot, [], STONE)
    rounded(s, c, foot, SPRING, R, -deep, own(seed, i), SASH, 6); s.box(c - R, 0.9, -deep, c - 0.52, 3.9, -deep + 0.1, SASH, 'kl').box(c + 0.52, 0.9, -deep, c + R, 3.9, -deep + 0.1, SASH, 'kr'); gate(s, c, foot, -0.3)
    return
  }
  const niche = [c - 0.56, c + 0.56, SILL, 3.56], field = [c - 0.6, c + 0.6, 4.12, 5.36]
  plain(s, a, b, -2.6, STRING, [niche, field], STONE); reveal(s, niche, 0, 0.8, SMOOTH); s.flat([[niche[0], niche[2], -0.8], [niche[1], niche[2], -0.8], [niche[1], niche[3], -0.8], [niche[0], niche[3], -0.8]], SHADED)
  reveal(s, field, 0, 0.13, SMOOTH); s.flat([[field[0], field[2], -0.13], [field[1], field[2], -0.13], [field[1], field[3], -0.13], [field[0], field[3], -0.13]], BRICK)
  const k = i / 2 + (seed > 300 ? MANY + 1 : 0) / 2
  carve(s, MUSES[k], c, SILL + (MUSES[k] === 'vase' ? 0 : 0.155), -0.4); carve(s, SHIELDS[k % 4], c, SHIELD, -0.1)
  // Bricks set like the rays of the sun about the shield.
  if (!small) for (let n = 0; n < 44; n++) {
    const t = ((n + 0.5) / 44) * Math.PI * 2, [x, y] = [Math.cos(t), Math.sin(t)], far = Math.min(0.6 / Math.max(Math.abs(x), 1e-6), 0.62 / Math.max(Math.abs(y), 1e-6)), d = 0.007
    s.flat([[c + x * ROUND + y * d, SHIELD + y * ROUND - x * d, -0.128], [c + x * far + y * d, SHIELD + y * far - x * d, -0.128], [c + x * far - y * d, SHIELD + y * far + x * d, -0.128], [c + x * ROUND - y * d, SHIELD + y * ROUND + x * d, -0.128]], MORTAR)
  }
  // Large stones up to the sills, from arch to arch.
  s.box(c - BAY + R, -2.6, 0, c + BAY - R, SILL - 0.04, 0.05, STONE, 'kb')
}
/** The narrow bay at either end, without a column: a door, a brick field; a tall window with an iron railing, a small one over it. */
function narrow(s: Shape, from: number, to: number, ground: number, seed: number) {
  const c = (from + to) / 2, foot = ground + 0.05, door = [c - 0.62, c + 0.62, foot, 3.1], field = [c - 0.62, c + 0.62, 4.12, 5.36], tall = [c - 0.52, c + 0.52, FLOOR + 0.05, 10.1], top = [c - 0.44, c + 0.44, 10.75, 11.42], w = -0.1
  plain(s, from, to, -2.6, STRING, [door, field], STONE); reveal(s, door, 0, 0.35, SMOOTH); glazed(s, door, -0.35, own(seed, 1), 1, [0.72], 0.05, IRON); reveal(s, field, 0, 0.1, SMOOTH); s.flat([[field[0], field[2], -0.1], [field[1], field[2], -0.1], [field[1], field[3], -0.1], [field[0], field[3], -0.1]], BRICK)
  plain(s, from, to, FLOOR - 0.05, BEAM, [tall, top], SMOOTH, w); for (const h of [tall, top]) { reveal(s, h, w, 0.3, SMOOTH); pane(s, h, w - 0.3, own(seed, h[2])) }
  shutters(s, tall, w - 0.22); cast(s, tall[0] - 0.04, tall[1] + 0.04, FLOOR, w + 0.08, 0.9); barred(s, top, w - 0.08, 0.16, [0.5])
}
/** One of the great windows behind the columns, between flat piers: iron frames in many lights, a small gable of iron over its lower part. */
function great(s: Shape, c: number, seed: number) {
  const half = (BAY - 0.74) / 2, w = -1, hole = [c - half, c + half, FLOOR, 11.38], q = 10.05, k = (q - FLOOR) / (hole[3] - FLOOR)
  glazed(s, hole, w, seed, small ? 2 : 4, small ? [k] : [k * 0.25, k * 0.5, k * 0.75, k], 0.035, IRON); s.box(hole[0], 11.38, w, hole[1], BEAM, w + 0.06, SMOOTH, 'klr')
  s.box(hole[0], q - 0.06, w, hole[1], q + 0.16, w + 0.12, IRON, 'klr'); if (!small) s.box(c - 0.62, q + 0.16, w, c + 0.62, q + 0.24, w + 0.2, IRON, 'k').flat([[c - 0.6, q + 0.24, w + 0.17], [c + 0.6, q + 0.24, w + 0.17], [c, q + 0.55, w + 0.17]], IRON); dragged(s, [[c - 0.64, q + 0.24], [c, q + 0.57], [c + 0.64, q + 0.24]], [[0, w], [0, w + 0.2], [0.07, w + 0.22], [0.07, w]], IRON, false)
  cast(s, hole[0], hole[1], FLOOR, w + 0.24, 0.92)
}

export function gallery(s: Shape, run: readonly [number, number], seed: number, ground: Ground) {
  const long = run[1] - run[0], free = link(run), at = (i: number) => free + BAY * (i + 0.5), low = (u: number) => ground(run[0] + u, GALLERY.front + 0.6) - FOOT
  on(s, run[0], GALLERY.front, WEST)
  for (let i = 0; i < MANY; i++) below(s, at(i), i, low(at(i)), seed)
  for (const [a, b] of [[0, free], [long - free, long]]) s.box(a, -2.6, 0, b, SILL - 0.04, 0.05, STONE, 'kblr')
  let mark = s.corners
  for (const [a, b] of [[0, free], [long - free, long]]) { narrow(s, a, b, low((a + b) / 2), seed + a); const e = a ? a : b; s.flat(a ? [[e, FLOOR, -1.05], [e, FLOOR, -0.1], [e, BEAM, -0.1], [e, BEAM, -1.05]] : [[e, FLOOR, -0.1], [e, FLOOR, -1.05], [e, BEAM, -1.05], [e, BEAM, -0.1]], SMOOTH) }
  moulding(s, 0, long, [[0, STRING - 0.02], [0.07, STRING], [0.07, 6.3], [0.15, 6.35], [0.19, 6.5], [0.33, 6.55], [0.35, 6.74], [0.43, 6.8], [0.43, 6.9], [-1.05, FLOOR]], SMOOTH, 0, 0, '')
  // The columns, a flat pier behind each, the windows, and the beam over them with its ceiling.
  for (let i = 0; i <= MANY; i++) {
    const u = free + BAY * i, [a, b] = [Math.max(u - 0.37, free), Math.min(u + 0.37, long - free)]
    s.box(a, FLOOR, -1.05, b, BEAM, -0.62, SMOOTH, 'ktb'); if (!small) s.box(a - (i ? 0.03 : 0), 11.36, -1.05, b + (i < MANY ? 0.03 : 0), BEAM, -0.57, SMOOTH, 'kt')
    if (i && i < MANY) { shaft(s, u, -0.28, FLOOR, CAP, 0.3, small ? 8 : 18); carve(s, 'ionic', u, CAP, -0.28, 0.62) }
  }
  for (let i = 0; i < MANY; i++) great(s, at(i), own(seed + 4, i))
  s.flat([[free, BEAM, -1.05], [long - free, BEAM, -1.05], [long - free, BEAM, 0], [free, BEAM, 0]], SHADED)
  moulding(s, 0, long, [[0, BEAM], [0, 11.88], [0.04, 11.89], [0.04, 12.12], [0.1, 12.18], [0.01, 12.22], [0.01, 12.46], [0.08, 12.5], [0.08, 12.66], [0.2, 12.7], [0.58, 12.74], [0.6, 12.9], [0.7, 13], [0.7, 13.06]], SMOOTH, 0, 0, ''); teeth(s, 0, long, 12.5, 12.64, 0.06, 0.18, 0.2)
  moulding(s, 0, long, [[0.7, 13.06], [-2.92, 13.5]], LEAD, 0, 0, ''); ledge(s, mark, FOOT, FLOOR); mark = s.corners
  // The wall of the hall behind: louvres and fields of brick by turns.
  on(s, run[0], GALLERY.top, WEST); const slots = Array.from({ length: Math.floor(long / (BAY * 2)) }, (_, i) => long / 2 + (i - (Math.floor(long / (BAY * 2)) - 1) / 2) * BAY * 2), holes = slots.map((c) => [c - 0.78, c + 0.78, 13.74, 14.3])
  plain(s, 0, long, 13.3, FRIEZE + 0.05, holes, SMOOTH)
  holes.forEach((h) => { reveal(s, h, 0, 0.2, SMOOTH); s.flat([[h[0], h[2], -0.2], [h[1], h[2], -0.2], [h[1], h[3], -0.2], [h[0], h[3], -0.2]], DARK); for (let k = 0; k < (small ? 2 : 5); k++) { const v = h[2] + ((k + 0.3) * 0.56) / (small ? 2 : 5); s.flat([[h[0], v, -0.03], [h[1], v, -0.03], [h[1], v + 0.09, -0.14], [h[0], v + 0.09, -0.14]], JOINT, true) } dragged(s, [[h[0], h[2]], [h[0], h[3]], [h[1], h[3]], [h[1], h[2]]], [[0, 0], [0, 0.05], [0.16, 0.06], [0.16, 0]], SMOOTH, false) })
  for (let i = 0; i <= slots.length; i++) { const c = i < slots.length ? slots[i] - BAY : slots[i - 1] + BAY; s.box(Math.max(c - 0.72, 0.1), 13.55, 0, Math.min(c + 0.72, long - 0.1), 14.42, 0.02, BRICK, 'ktblr') }
  cornice(s, 0, long); ledge(s, mark, FOOT, 13.4)
}
