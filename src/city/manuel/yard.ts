/** The garden of San Manuel y San Benito: a low wall of pale stone with spears of iron between white posts, each with a little cross of iron; two gates before the porches, bushes and thujas inside. */
import { small } from '../../core/small'
import { knob, whorl } from '../armeria/iron'
import { cross } from '../almudena/towers'
import { run } from '../espana/mould'
import { BOX, clipped, cone, hedge, LAUREL } from '../leafy'
import type { P3, Shape } from '../shape'
import { divided, fence, type Spot, type Thing } from '../thing'
import { at, GARDEN, PAVED } from './places'
import { BASE, brim, fine, GRANITE, IRON, LIGHT, on, STONE } from './plan'

type Ground = (x: number, z: number) => number
const [A, B, C, D, E, F, G, H, I, J] = GARDEN
/** Where the iron runs: from the gate on the right round to the back street, and up the slope of Alcalá to the gate on the left. What parts the two courts before the doors from the garden. A plain wall towards the convent. */
export const LINES: Spot[][] = [[B, C, D, E], [G, H, I]], PARTED: Spot[][] = [[B, PAVED[1][2]], [I, PAVED[0][2]]], WALLED: Spot[] = [E, F, G]
/** The gates, from the tower outwards. */
export const GATES: [Spot, Spot][] = [[A, B], [J, I]]
/** How high the wall stands where the pavement is highest, how wide; the iron over it; the white posts, and how far one stands from the next. */
export const WALL = { low: 0.55, wide: 0.44 } as const, HIGH = 2.35, POST = { half: 0.25, high: 3.35, step: 5 } as const
const GAP = small ? 0.5 : 0.15, FULL = Math.PI * 2

/** A white post: a square foot, a turned stem with a ring of leaves, on it a cross of iron. */
function post(s: Shape, [u, w]: Spot, foot: number, v: number, turn: number) {
  const { half: h, high } = POST, top = v + high; on(s, u, w, turn); const box = (r: number, v0: number, v1: number) => s.box(-r, v0, -r, r, v1, r, LIGHT, 'b')
  s.box(-h - 0.06, foot, -h - 0.06, h + 0.06, v + 0.28, h + 0.06, LIGHT, 'b'); box(h, v + 0.28, v + 1.75); box(h + 0.06, v + 1.75, v + 1.86); box(h - 0.04, v + 1.86, v + 2.25); box(h + 0.05, v + 2.25, v + 2.33)
  s.lathe([[0.24, v + 2.33], [0.14, v + 2.45], [0.19, v + 2.55], [0.13, v + 2.64], [0.11, v + 3.05], [0.17, v + 3.13], [0.12, v + 3.19], [0.19, v + 3.27], [0.19, top]], small ? 5 : 8, LIGHT)
  s.lathe([[0.19, top], [0, top + 0.02]], small ? 5 : 8, LIGHT).lathe([[0.05, top], [0.02, top + 0.1], [0.08, top + 0.26], [0.02, top + 0.4]], 5, IRON); if (small) s.box(-0.015, top, -0.015, 0.015, top + 0.95, 0.015, IRON, 'b').box(-0.15, top + 0.66, -0.012, 0.15, top + 0.69, 0.012, IRON); else cross(s, top + 0.3, top + 0.98, 0.55, false)
}
/** Spears between two places: rails, every bar with its point, rings half way up, a tall flower in the middle. */
export function spears(s: Shape, a: Spot, b: Spot, v: number, high: number, rise: (t: number) => number = () => 0, stand = on) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(l / GAP)); stand(s, a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]))
  for (const y of [0.1, high * 0.5, high * 0.56, high - 0.3]) s.box(0, v + y, -0.014, l, v + y + 0.03, 0.014, IRON, small ? 'lrb' : 'lr')
  for (let k = 1; k < n; k++) {
    const u = (l * k) / n, top = v + high + rise(k / n), tall = k === Math.round(n / 2) && l > 3; s.box(u - 0.011, v + 0.04, -0.011, u + 0.011, top, 0.011, IRON, 'tb'); if (small) continue
    knob(s, u, top + 0.06, 0, tall ? 0.06 : 0.035, IRON); s.flat([[u, top - 0.1, 0], [u + 0.05, top - 0.02, 0], [u - 0.05, top - 0.02, 0]], IRON, true)
    if (k % 2) for (const e of [-1, 1]) s.flat([[u + e * 0.02, v + high * 0.53, 0], [u + e * 0.075, v + high * 0.53 + 0.075, 0], [u + e * 0.02, v + high * 0.53 + 0.15, 0], [u - e * 0.01, v + high * 0.53 + 0.075, 0]], IRON, true); else s.tube(Array.from({ length: 7 }, (_, i): P3 => { const q = (i / 6) * FULL; return [u + Math.cos(q) * 0.05, v + high * 0.74 + Math.sin(q) * 0.11, 0] }), 0.008, IRON, 3)
    if (tall) { s.box(u - 0.02, v, -0.02, u + 0.02, top + 0.55, 0.02, IRON, 'b'); knob(s, u, top + 0.62, 0, 0.055, IRON); for (const e of [-1, 1]) for (const q of [0.16, 0.34]) whorl(s, u + e * 0.07, top + q, 0, 0.065, e > 0 ? Math.PI : 0, e * 0.8, 0.012, IRON) }
  }
}
/** The wall with its iron and its posts; it keeps level from one post to the next. */
function railing(s: Shape, line: Spot[], ground: Ground) {
  const lift = ([u, w]: Spot) => ground(...at(u, w)) - BASE, points = divided(line, POST.step), h = WALL.wide / 2
  const level = points.slice(1).map((b, i) => Math.max(lift(points[i]), lift(b)) + WALL.low), low = points.map((p) => lift(p) - 0.6)
  points.slice(1).forEach((b, i) => { const a = points[i], v = level[i], foot = Math.min(low[i], low[i + 1]); on(s, 0, 0); run(s, [a, b], [[h, foot], [h, v - 0.16], [h + 0.05, v - 0.14], [h + 0.05, v - 0.03], [h, v], [-h, v], [-h - 0.05, v - 0.03], [-h - 0.05, v - 0.14], [-h, v - 0.16], [-h, foot]], LIGHT, false); spears(s, a, b, v, HIGH) })
  points.forEach((p, i) => { const a = points[Math.max(i - 1, 0)], b = points[Math.min(i + 1, points.length - 1)]; post(s, p, low[i], Math.max(level[i - 1] ?? -99, level[i] ?? -99), -Math.atan2(b[1] - a[1], b[0] - a[0])) })
}
/** A gate from the tower to the first white post: two round posts of iron, two leaves between them that rise towards the posts, a fixed piece on either side. */
function gate(s: Shape, [a, b]: [Spot, Spot], ground: Ground) {
  const lift = ([u, w]: Spot) => ground(...at(u, w)) - BASE, l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = (t: number): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], turn = -Math.atan2(b[1] - a[1], b[0] - a[0]), first = 0.45 / l, at_ = [0.36, 0.72], foot = Math.min(lift(a), lift(b)), v = Math.max(lift(a), lift(b)) + 0.04
  post(s, p(first), foot - 0.6, v + 0.3, turn); on(s, ...p(0.5), turn); s.box(-l / 2 + 0.3, foot - 0.5, -0.2, l / 2 - 0.2, v, 0.2, GRANITE, 'b')
  for (const t of at_) { on(s, ...p(t), turn); s.lathe(([[0.17, 0], [0.17, 0.3], [0.1, 0.42], [0.085, 1.5], [0.13, 1.56], [0.13, 1.66], [0.085, 1.72], [0.08, 3.5], [0.15, 3.58], [0.16, 3.66], [0.09, 3.72], [0.17, 3.84], [0.21, 4], [0.17, 4.06], [0, 4.14]] as const).map(([r, y]) => [r, v + y] as const), fine(12), IRON) }
  const open = 0.16 / l; spears(s, p(first + 0.3 / l), p(at_[0] - open), v, HIGH + 0.35); spears(s, p(at_[1] + open), p(1 - 0.28 / l), v, HIGH + 0.35)
  const mid = (at_[0] + at_[1]) / 2; spears(s, p(at_[0] + open), p(mid - 0.01), v, HIGH, (t) => 1.1 * (1 - t) ** 1.8 + 0.15); spears(s, p(mid + 0.01), p(at_[1] - open), v, HIGH, (t) => 1.1 * t ** 1.8 + 0.15)
}
/** Bushes and thujas: where, how wide, how high, whether they go to a point. */
const BUSHES: [number, number, number, number, boolean][] = [[11.6, -8.8, 0.75, 2.3, true], [14.4, -10.4, 0.7, 1.05, false], [19.8, -14.6, 0.8, 2.6, true], [18.2, -12.6, 0.6, 0.9, false], [-11.4, -8.4, 0.85, 1.2, false], [-13.6, -10.2, 0.6, 0.9, false], [-22.4, -16.2, 0.95, 1.4, false], [-25.6, -19.4, 0.8, 1.15, false], [15.4, -25.2, 0.8, 1.2, false], [14.4, -28.4, 0.6, 2.1, true], [-18.6, -21, 0.7, 2.4, true]]
/** A clipped hedge close behind the railing on the side of Alcalá and of the street beside it. */
const HEDGES: Spot[][] = [[[11.3, -6.9], [20.9, -13.5]], [[21.7, -18.3], [5.2, -41.3]], [[-26.2, -17.6], [-11.9, -7.3]]]
const posts = [...LINES, ...GATES].flatMap((l) => fence(l.map((p) => at(...p)), 0.34))
export const garden: Thing = {
  name: 'garden of San Manuel y San Benito', holes: [], until: 190, posts, room: [...posts, ...HEDGES.flatMap((l) => fence(l.map((p) => at(...p)), 0.6))], shut: [GARDEN.map((p) => at(...p))], lamps: [],
  build(s, ground) {
    for (const line of LINES) railing(s, line, ground); for (const g of GATES) gate(s, g, ground)
    const lift = ([u, w]: Spot) => ground(...at(u, w)) - BASE; for (const [a, b] of PARTED) { const v = Math.max(lift(a), lift(b)) + 0.05, l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = (d: number): Spot => [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l]; spears(s, p(0.3), p(l - 0.1), v, HIGH); on(s, ...p(l / 2), -Math.atan2(b[1] - a[1], b[0] - a[0])); s.box(-l / 2 + 0.2, v - 0.9, -0.14, l / 2 - 0.1, v, 0.14, GRANITE, 'b') }
    const line = divided(WALLED, 4.5); for (let i = 0; i + 1 < line.length; i++) { const pair = [line[i], line[i + 1]], v = Math.max(...pair.map(lift)) + 2.3, foot = Math.min(...pair.map(lift)) - 0.6; on(s, 0, 0); run(s, pair, [[0.16, foot], ...brim([v - 0.2, v], 0.12).map(([o, y]): Spot => [o + 0.16, y]), [-0.24, v], [-0.24, v - 0.16], [-0.16, v - 0.18], [-0.16, foot]], STONE, false) }
    s.stand(0, 0, 0)
  },
  leafy(s, ground) {
    const low = (x: number, z: number) => ground(x, z) - 0.03; for (const line of HEDGES) hedge(s, line.map((p) => at(...p)), low, 0.7, 0.85, LAUREL, { step: small ? 1 : 0.42 })
    for (const [u, w, r, high, tip] of BUSHES) { const [x, z] = at(u, w), n = small ? 5 : 9; clipped(s, x, z, low(x, z), tip ? cone(r, high) : Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = -0.5 + (i / n) * (Math.PI / 2 + 0.5); return [Math.max(Math.cos(a) * r, 0.01), ((Math.sin(a) + 0.48) * high) / 1.48] }), tip ? BOX : LAUREL) }
  },
}
