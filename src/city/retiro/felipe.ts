/** The Puerta de Felipe IV opposite the Casón: a grand doorway of granite with an open arch over it, which holds the arms between leaves, fruit spilling down its back, vases on its corners; railings between pillars to both sides, each ending at a great pier. */
import { small } from '../../core/small'
import { IRON, strap } from '../alcala/retiro/plan'
import { point, whorl } from '../armeria/iron'
import { grown, lid, oblong, run, slab } from '../espana/mould'
import { dice } from '../../core/dice'
import type { P3, Shape } from '../shape'
import { divided, fence, turned, type Spot, type Thing } from '../thing'
import { FELIPE } from './places'
import { at, ball, both, corners, DIM, fine, frond, LIT, type Ground } from './plan'

/** Half the way through, how high; half the gate, half its depth; the cornice; the arch over it, its inner half and how high it rises, how thick. */
const WAY = 1.62, HEAD = 4.85, HALF = 3.62, DEEP = 0.78, EAVES = [5.95, 6.45] as const, ARCH = { half: 2.02, rise: 1.85, thick: 0.48 } as const
const { rough: ROUGH, smooth: STONE } = LIT
/** The pillars of the railings to both sides, from the gate outwards, and the great piers where the railing of the park begins. */
const PILLARS = [4.06, 6.2, 10.5] as const
export const CORNERS: readonly [Spot, Spot] = [[1170.4, 310.2], [1171.3, 334.7]]
const WALL = 1.25, TOP = 2.95

const inner = (t: number): Spot => { const a = Math.PI * t; return [-Math.cos(a) * ARCH.half, EAVES[1] + Math.sin(a) * ARCH.rise] }
const outer = (t: number, by = 0): Spot => { const a = Math.PI * t; return [-Math.cos(a) * (ARCH.half + ARCH.thick + by), EAVES[1] + Math.sin(a) * (ARCH.rise + ARCH.thick + by)] }

/** What is seen from the street and from the park alike: pilasters, the frame that steps round the doorway, a tablet without a word. */
function face(s: Shape) {
  both((e) => {
    const bar = (a: number, b: number, v0: number, v1: number, out: number, what = STONE, skip = 'k') => s.box(Math.min(e * a, e * b), v0, DEEP, Math.max(e * a, e * b), v1, DEEP + out, what, skip)
    // Two pilasters, the outer one a little behind, each on a foot and with a hanging drop under its head.
    for (const [a, b, out] of [[2.82, 3.5, 0.16], [2.42, 2.9, 0.1]] as const) {
      bar(a - 0.05, b + 0.05, -0.4, 0.62, out + 0.07, ROUGH); bar(a - 0.02, b + 0.02, 0.62, 0.7, out + 0.04); bar(a, b, 0.7, EAVES[0], out, ROUGH)
      bar(a - 0.03, b + 0.03, EAVES[0] - 0.62, EAVES[0] - 0.54, out + 0.05); bar(a - 0.05, b + 0.05, EAVES[0] - 0.16, EAVES[0], out + 0.07)
      if (out > 0.12) { const m = (a + b) / 2; bar(m - 0.12, m + 0.12, EAVES[0] - 0.54, EAVES[0] - 0.16, out + 0.09); for (const d of [-0.08, 0, 0.08]) s.tube([[e * (m + d), EAVES[0] - 0.56, DEEP + out + 0.03], [e * (m + d), EAVES[0] - (d ? 1.35 : 1.6), DEEP + out + 0.02]], [0.032, 0.022], STONE, 5) }
    }
    // The frame: jambs with ears, in two steps, and a third one round the tablet.
    bar(WAY, WAY + 0.3, 0, HEAD + 0.3, 0.2); bar(WAY + 0.3, WAY + 0.54, 0, HEAD - 0.5, 0.12); bar(WAY + 0.3, WAY + 0.66, HEAD - 0.5, HEAD + 0.52, 0.12); bar(0.98, WAY + 0.3, HEAD + 0.3, HEAD + 0.52, 0.12); bar(0.78, 0.98, HEAD + 0.3, HEAD + 0.86, 0.12); bar(0, 0.98, HEAD + 0.86, HEAD + 1.02, 0.12)
  })
  s.box(-WAY, HEAD, DEEP, WAY, HEAD + 0.3, DEEP + 0.2, STONE, 'klr')
  // The tablet, its rim rolled up all round.
  const c = HEAD + 0.62, shape = (k: number, d: number): P3[] => Array.from({ length: fine(28) }, (_, i) => { const a = (i / fine(28)) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), q = (Math.abs(x) ** 3.2 + Math.abs(y) ** 3.2) ** (-1 / 3.2); return [x * q * 0.62 * k, c + y * q * 0.24 * k, d] })
  const around = shape(1.05, DEEP + 0.15); s.tube([...around, around[0], around[1]], 0.05, STONE, 5); s.flat(shape(1, DEEP + 0.14), STONE)
  both((e) => { for (const [u, v, r, from] of [[0.68, c + 0.2, 0.1, 0], [0.68, c - 0.2, 0.09, Math.PI], [0.24, c + 0.31, 0.085, 0], [0.42, c - 0.3, 0.07, Math.PI]] as const) whorl(s, e * u, v, DEEP + 0.16, r, from, e * 1.2, 0.032, STONE) })
}
/** The arms in the open arch: a shield in a wreath under a crown, tall leaves that curl away from it. */
function arms(s: Shape) {
  const v = EAVES[1], c = v + 0.84
  s.box(-0.62, v, -0.3, 0.62, v + 0.12, 0.3, STONE, 'b').box(-1.85, v, -0.22, 1.85, v + 0.07, 0.22, STONE, 'b')
  const shield: Spot[] = [[0, -0.5], [0.16, -0.44], [0.33, -0.28], [0.39, -0.05], [0.39, 0.3], [0.44, 0.44], [0.2, 0.4], [0, 0.45], [-0.2, 0.4], [-0.44, 0.44], [-0.39, 0.3], [-0.39, -0.05], [-0.33, -0.28], [-0.16, -0.44]].map(([a, b]): Spot => [a, c + b - 0.05])
  slab(s, shield, -0.13, 0.13, STONE)
  both((e) => {
    // A hill with a tree on the shield, then the wreath of laurel about it.
    s.tube([[0, c - 0.3, e * 0.14], [0, c + 0.02, e * 0.16]], 0.025, STONE, 5); ball(s, 0, c + 0.12, e * 0.13, 0.13, STONE); s.tube([[0.15, c - 0.28, e * 0.14], [0.13, c - 0.12, e * 0.17], [0.05, c - 0.02, e * 0.17]], [0.03, 0.055, 0.03], STONE, 5)
    const n = fine(22); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + e * ((i + 0.5) / n) * 2.75, p = [Math.cos(a), Math.sin(a)]; for (const k of [-1, 1]) s.tube([[p[0] * 0.58, c + p[1] * 0.6, 0], [p[0] * (0.58 + k * 0.05) + Math.cos(a + e * 0.5) * 0.06 - p[1] * e * 0.09, c + p[1] * (0.6 + k * 0.05) + p[0] * e * 0.12, k * 0.12]], [0.055, 0.02], STONE, 4) }
    // The leaves: one stem that winds to the corner of the arch, lesser ones off its back.
    const w = 0; whorl(s, e * 1.52, v + 0.36, w, 0.27, e > 0 ? Math.PI * 0.9 : Math.PI * 0.1, -e * 1.35, 0.1, STONE)
    s.tube([[e * 0.72, v + 0.12, w], [e * 0.92, v + 0.34, w], [e * 1.12, v + 0.62, w], [e * 1.36, v + 0.72, w], [e * 1.62, v + 0.6, w]], [0.08, 0.1, 0.11, 0.1, 0.085], STONE, 7)
    s.tube([[e * 0.98, v + 0.4, w], [e * 0.86, v + 0.72, w], [e * 0.92, v + 1.06, w], [e * 0.76, v + 1.36, w]], [0.08, 0.1, 0.08, 0.03], STONE, 6); whorl(s, e * 1.12, v + 1.02, w, 0.17, e > 0 ? Math.PI : 0, -e * 1.2, 0.07, STONE)
    for (const [a, b, long, angle, bend] of [[0.86, 0.3, 0.42, 1.9, 0.9], [0.95, 0.62, 0.42, 2.1, 1], [0.88, 0.9, 0.4, 2, 1], [1.2, 0.66, 0.46, 1.3, -1.6], [1.42, 0.74, 0.34, 1, -1.8], [0.84, 1.1, 0.42, 1.2, -1.5], [1.24, 0.24, 0.36, 5.6, 1.4], [0.9, 0.16, 0.34, 5.9, 1.5]] as const) for (const d of [0.05, -0.05]) frond(s, e * a, v + b, d, long, e > 0 ? angle : Math.PI - angle, e * bend, 0.15, STONE)
  })
  // The crown, arched and with a ball on top.
  const k = c + 0.46; s.lathe([[0.26, k], [0.3, k + 0.02], [0.3, k + 0.1], [0.27, k + 0.12], [0.33, k + 0.22]], 14, STONE, 0, 0, 0.55); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a) * 0.55; s.tube([[x * 0.32, k + 0.2, y * 0.32], [x * 0.33, k + 0.34, y * 0.33], [x * 0.2, k + 0.43, y * 0.2], [0, k + 0.44, 0]], 0.035, STONE, 4) }
  ball(s, 0, k + 0.5, 0, 0.06, STONE)
}
/** A vase with fruit heaped on it. */
function vase(s: Shape, u: number, v: number, w: number, k: number) {
  s.lathe(([[0.2, 0], [0.2, 0.05], [0.09, 0.1], [0.07, 0.2], [0.17, 0.27], [0.3, 0.44], [0.34, 0.54], [0.36, 0.56], [0.3, 0.6], [0.12, 0.66], [0.07, 0.78], [0.13, 0.86], [0.15, 0.93], [0.1, 1.02], [0, 1.1]] as const).map(([r, y]) => [r * k, v + y * k] as const), fine(16), STONE, u, w)
  if (!small) for (let i = 0; i < 9; i++) { const a = i * 2.4; ball(s, u + Math.cos(a) * 0.1 * k, v + (0.88 + (i % 3) * 0.06) * k, w + Math.sin(a) * 0.1 * k, 0.055 * k, STONE, 5) }
}
/** What stands on the cornice. */
function crest(s: Shape) {
  const n = fine(28), v = EAVES[1]
  // The arch, open from both sides, with a raised edge.
  slab(s, [...Array.from({ length: n + 1 }, (_, i) => outer(i / n)), ...Array.from({ length: n + 1 }, (_, i) => inner(1 - i / n))], -0.42, 0.42, STONE)
  for (const w of [0.42, -0.45]) slab(s, [...Array.from({ length: n + 1 }, (_, i) => outer(i / n)), ...Array.from({ length: n + 1 }, (_, i) => outer(1 - i / n, -0.13))], w, w + 0.03, STONE)
  arms(s)
  // Fruit that spills from two horns down its back.
  const r = dice(1680)
  both((e) => {
    for (let i = 0, many = small ? 16 : 54; i < many; i++) { const t = 0.5 - 0.345 + r.next() * 0.215, [x, y] = outer(t, 0.06 + r.next() * 0.17), size = 0.07 + r.next() * 0.065; ball(s, e * Math.abs(x), y, (r.next() - 0.5) * 0.62, size, STONE, small ? 5 : 6) }
    const [x0, y0] = outer(0.38, 0.12), [x1, y1] = outer(0.44, 0.16); s.tube([[e * Math.abs(x0), y0, 0], [e * Math.abs(x1), y1 + 0.06, 0], [e * 0.52, y1 + 0.32, 0], [e * 0.62, y1 + 0.5, 0]], [0.24, 0.17, 0.11, 0.05], STONE, 9); whorl(s, e * 0.6, y1 + 0.42, 0, 0.14, e > 0 ? Math.PI * 1.5 : Math.PI * 1.5, e * 1.2, 0.055, STONE)
    for (const d of [-0.2, 0.2]) for (const t of [0.17, 0.25, 0.32]) { const [x, y] = outer(t, 0.1); frond(s, e * Math.abs(x), y, d, 0.34, Math.PI / 2 - e * (1 - t * 2) * 1.1, e * 0.8, 0.13, STONE) }
    // A pedestal over each corner with a vase on it.
    const c = e * 3.12, block = (half: number, form: readonly Spot[]) => { const line = oblong(c - half, c + half, -half, half); run(s, line, form, STONE); lid(s, grown(line, form[form.length - 1][0]), form[form.length - 1][1], STONE) }
    block(0.5, [[0.14, v], [0.14, v + 0.1], [0.08, v + 0.26], [0, v + 0.36]]); block(0.44, [[0, v + 0.3], [0, v + 1.05], [0.05, v + 1.1], [0.1, v + 1.17], [0.1, v + 1.25]])
    for (const w of [0.445, -0.445]) strap(s, [[c - 0.25, v + 0.5], [c + 0.25, v + 0.5], [c + 0.25, v + 0.95], [c - 0.25, v + 0.95], [c - 0.25, v + 0.5]], w, 0.045, STONE)
    vase(s, c, v + 1.25, 0, 1.15)
  })
  // The highest one on the crown of the arch.
  const top = v + ARCH.rise + ARCH.thick - 0.06, c = oblong(-0.34, 0.34, -0.36, 0.36)
  run(s, c, [[0.08, top - 0.14], [0.08, top + 0.1], [0, top + 0.16], [0, top + 0.82], [0.06, top + 0.87], [0.11, top + 0.94], [0.11, top + 1.02], [0, top + 1.05]], STONE); lid(s, c, top + 1.05, STONE)
  for (const w of [0.365, -0.365]) strap(s, [[-0.18, top + 0.3], [0.18, top + 0.3], [0.18, top + 0.7], [-0.18, top + 0.7], [-0.18, top + 0.3]], w, 0.04, STONE)
  s.box(-0.2, top + 1.05, -0.2, 0.2, top + 1.2, 0.2, STONE, 'b'); vase(s, 0, top + 1.2, 0, 0.72)
}
function doorway(s: Shape) {
  // Two halves with the way between them, and the beam over it.
  both((e) => s.box(Math.min(e * WAY, e * HALF), -0.5, -DEEP, Math.max(e * WAY, e * HALF), EAVES[0], DEEP, ROUGH, 'b'))
  s.box(-WAY, HEAD, -DEEP, WAY, EAVES[0], DEEP, ROUGH, 'lrt'); s.flat([[-WAY, HEAD - 0.001, -DEEP], [WAY, HEAD - 0.001, -DEEP], [WAY, HEAD - 0.001, DEEP], [-WAY, HEAD - 0.001, DEEP]], DIM)
  const line = oblong(-HALF, HALF, -DEEP - 0.16, DEEP + 0.16), k = EAVES[0]
  run(s, line, [[-0.02, k - 0.02], [0.04, k], [0.04, k + 0.08], [0.1, k + 0.12], [0.16, k + 0.2], [0.36, k + 0.24], [0.36, k + 0.36], [0.42, k + 0.44], [0.42, k + 0.5], [0, k + 0.56]], STONE); lid(s, line, k + 0.56 - 0.06, STONE); lid(s, grown(line, 0.16), k + 0.2, STONE, true)
}
/** Its leaves, open to the park, and the grille that stays over them. */
function iron(s: Shape) {
  const high = 4.3, long = WAY - 0.06
  for (const v of [high, HEAD - 0.05]) s.box(-WAY, v - 0.03, -0.03, WAY, v + 0.03, 0.03, IRON, 'lr')
  for (let i = 0, n = small ? 10 : 22; i < n; i++) { const u = -WAY + (2 * WAY * i) / n, w = u + (2 * WAY) / n; strap(s, [[u, high], [w, HEAD - 0.05]], 0.006, 0.02); strap(s, [[w, high], [u, HEAD - 0.05]], -0.006, 0.02) }
  both((e) => {
    // Seen from their hinges each runs inwards along w.
    const u = e * (WAY - 0.05), t = 0.03, bar = (w0: number, w1: number, v0: number, v1: number, k = t) => s.box(u - k, v0, w0, u + k, v1, w1, IRON)
    bar(-long - 0.4, -long - 0.34, 0.06, high - 0.06); bar(-0.44, -0.38, 0.06, high - 0.06); for (const v of [0.08, 0.95, 1.08, 2.6, 2.73, high - 0.1]) bar(-long - 0.38, -0.4, v, v + 0.045, 0.02)
    bar(-long - 0.38, -0.4, 0.1, 0.95, 0.012); for (let i = 1, n = small ? 7 : 13; i < n; i++) { const w = -0.4 - ((long - 0.02) * i) / n; s.box(u - 0.01, 0.95, w - 0.01, u + 0.01, high - 0.08, w + 0.01, IRON, 'tb') }
  })
}
/** A pillar of the railing with a moulded head and a vase. */
function pillar(s: Shape, half: number, high: number, k: number) {
  const line = oblong(-half, half, -half, half)
  run(s, line, [[0.07, -0.6], [0.07, 0.5], [0.02, 0.57], [0, 0.6], [0, high - 0.5]], ROUGH)
  run(s, line, [[0, high - 0.5], [0.04, high - 0.46], [0.04, high - 0.4], [0, high - 0.37], [0, high - 0.28], [0.07, high - 0.2], [0.14, high - 0.16], [0.14, high - 0.05], [0.1, high]], STONE); lid(s, grown(line, 0.1), high, STONE)
  s.box(-half * 0.7, high, -half * 0.7, half * 0.7, high + 0.16, half * 0.7, STONE, 'b'); vase(s, 0, high + 0.16, 0, k)
}
/** Low wall and iron from one pillar to the next. */
function bay(s: Shape, a: Spot, b: Spot, ground: Ground, from: number, to: number) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), y = Math.max(ground(...a), ground(...b))
  s.stand(a[0], y, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])).box(from, -0.8, -0.2, long - to, WALL - 0.14, 0.2, ROUGH, 'lrb').box(from, WALL - 0.14, -0.27, long - to, WALL, 0.27, STONE, 'lr')
  for (const v of [WALL + 0.1, TOP - 0.4, TOP - 0.05]) s.box(from, v - 0.02, -0.022, long - to, v + 0.02, 0.022, IRON, 'lr')
  const n = Math.max(2, Math.round((long - from - to) / (small ? 0.3 : 0.145)))
  for (let i = 1; i < n; i++) { const u = from + ((long - from - to) * i) / n; s.box(u - 0.012, WALL, -0.012, u + 0.012, TOP + (i % 2 ? 0.1 : 0), 0.012, IRON, 'tb'); if (!small || i % 2) point(s, u, TOP + (i % 2 ? 0.1 : 0), 0, i % 2 ? 0.16 : 0.1, IRON) }
}

const [NORTH, SOUTH] = CORNERS, pillars = (e: 1 | -1): Spot[] => PILLARS.map((u) => turned(FELIPE, e * u, 0)), body = corners(FELIPE, [-HALF - 0.05, -WAY, -DEEP - 0.2, DEEP + 0.2]), other = corners(FELIPE, [WAY, HALF + 0.05, -DEEP - 0.2, DEEP + 0.2])
const rows = [[...pillars(-1), NORTH], [...pillars(1), SOUTH]]
function build(s: Shape, ground: Ground) {
  const y = ground(...turned(FELIPE, 0, 1.2))
  for (const turn of [0, Math.PI]) { s.stand(FELIPE.x, y, FELIPE.z, FELIPE.turn + turn); face(s) }
  s.stand(FELIPE.x, y, FELIPE.z, FELIPE.turn); doorway(s); crest(s); iron(s)
  for (const row of rows) {
    row.slice(1).forEach((b, i) => bay(s, row[i], b, ground, i ? 0.3 : 0.36, i + 2 < row.length ? 0.3 : 0.6))
    row.forEach((p, i) => { at(s, ground, ...p, FELIPE.turn); if (i + 1 < row.length) pillar(s, i ? 0.3 : 0.36, i ? 3.35 : 3.75, i ? 0.95 : 0.8); else pillar(s, 0.62, 5.5, 1.5) })
  }
  // Beside the gate the stone rolls up from the first pillars.
  s.stand(FELIPE.x, y, FELIPE.z, FELIPE.turn); both((e) => { whorl(s, e * 4, 4.2, 0, 0.3, e > 0 ? Math.PI : 0, e * 1.3, 0.11, STONE); s.tube([[e * 3.7, 5.3, 0], [e * 3.78, 4.9, 0], [e * 3.72, 4.5, 0]], [0.06, 0.12, 0.1], STONE, 6) })
  s.stand(0, 0, 0)
}
export const felipe: Thing = {
  name: 'Puerta de Felipe IV', holes: [], shut: [body, other], build,
  posts: [...[body, other].flatMap((f) => fence(f, 0.3, true)), ...rows.flatMap((r) => fence(r, 0.35)), ...CORNERS.map(([x, z]) => ({ x, z, r: 0.75 })), ...[-1, 1].flatMap((e) => fence([turned(FELIPE, e * (WAY - 0.05), -0.5), turned(FELIPE, e * (WAY - 0.05), -1.9)], 0.1))],
  // No shelter of a bus stop stands right before the door.
  room: [{ x: FELIPE.x - 5.6, z: FELIPE.z, r: 3 }, ...[body, other].flatMap((f) => fence(f, 0.7, true)), ...rows.flatMap((r) => divided(r, 2).map(([x, z]) => ({ x, z, r: 1.3 })))],
  lamps: [-2.7, 2.7].flatMap((u) => [1, -1].map((w) => { const [x, z] = turned(FELIPE, u, w * 2.4); return { x, z, high: 0.4, power: 0.6, tone: [1, 0.82, 0.58] as [number, number, number], reach: 13 } })),
}
