/** The garden of the palace: iron between stone pillars with vases along the Paseo de Recoletos, a gate at either end that stands open, the fountain with its reeds and dolphins, the kerb of the lawn, a clipped hedge. Its trees are in tools/city/salamanca.py. */
import { small } from '../../core/small'
import { band, knob, scrolls, urn, whorl } from '../armeria/iron'
import { grown, lid, run } from '../espana/mould'
import { clipped, hedge, LAUREL, BOX } from '../leafy'
import { spears } from '../manuel/yard'
import { lantern } from '../mayor/arcades'
import { paint, type P3, type Shape } from '../shape'
import { divided, fence, type Spot, type Thing } from '../thing'
import { at, FOUNTAIN, LAWN } from './places'
import { BASE, GRANITE, GREY, IRON, on } from './plan'

type Ground = (x: number, z: number) => number
/** The granite pillars of the two gates, the southern one first, left and right as one comes in. */
export const PIERS: Spot[] = [[40.4, 31], [44.6, 25.4], [-32.95, 43.85], [-25.55, 42.5]]
export const GATES: [Spot, Spot][] = [[PIERS[0], PIERS[1]], [PIERS[2], PIERS[3]]]
/** Where the iron runs: along the Paseo from one gate to the other, and the short ends beside them. */
export const IRON_LINES: Spot[][] = [[[-25.5, 43.2], [-25.4, 44.45], [37.7, 32.2], [39.8, 31.5]], [[-36.3, 45.55], [-33.5, 44.5]], [[44.62, 24.7], [44.45, 21.5]]]
/** How high the wall under it stands, how wide; the iron over it; a pillar, and how far one stands from the next. */
const WALL = { low: 0.7, wide: 0.5 } as const, HIGH = 1.95, POST = { half: 0.34, high: 2.25, step: 8 } as const
/** The planter outside the southern gate, with its round bush. */
const TUB: Spot[] = [[45.5, 24.8], [48.5, 24.9], [48.45, 21.1], [45.2, 21.45]]
const POOL = paint([0.03, 0.045, 0.036], 'water', { rough: 0.08 }), BARK = paint([0.16, 0.125, 0.09], 'stone', { rough: 0.95 })
const lifted = (ground: Ground) => ([u, w]: Spot) => ground(...at(u, w)) - BASE
const way = (a: Spot, b: Spot) => -Math.atan2(b[1] - a[1], b[0] - a[0])

/** A square pillar: its foot, courses of granite, a cap, a vase. */
function pillar(s: Shape, p: Spot, foot: number, v: number, turn: number, half: number, high: number, vase: number) {
  on(s, ...p, turn); const box = (k: number, a: number, b: number, what = GRANITE, skip = 'b') => s.box(-half - k, a, -half - k, half + k, b, half + k, what, skip)
  box(0.07, foot, v + 0.35); box(0, v + 0.35, v + high - 0.3, GRANITE, 'tb'); box(0.05, v + high - 0.34, v + high - 0.26, GREY); box(0.14, v + high - 0.14, v + high, GREY); box(0.08, v + high - 0.26, v + high - 0.14, GREY, 'tb')
  const t = v + high; s.skin([[half + 0.1, 0], [half * 0.62, 0.34], [half * 0.5, 0.4]].map(([r, y]) => [[-r, t + y, r], [r, t + y, r], [r, t + y, -r], [-r, t + y, -r]] as P3[]), GREY); s.box(-half * 0.5, t + 0.38, -half * 0.5, half * 0.5, t + 0.42, half * 0.5, GREY, 'b'); urn(s, 0, t + 0.42, 0, vase, GREY, 14)
}
/** The low wall with its iron; it keeps level from one pillar to the next. */
function railing(s: Shape, line: Spot[], lift: (p: Spot) => number) {
  const points = divided(line, POST.step), h = WALL.wide / 2, low = points.map((p) => lift(p) - 0.6), level = points.slice(1).map((b, i) => Math.max(lift(points[i]), lift(b)) + WALL.low)
  points.slice(1).forEach((b, i) => {
    const a = points[i], v = level[i], foot = Math.min(low[i], low[i + 1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = (d: number): Spot => [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l]
    on(s, 0, 0); run(s, [a, b], [[h, foot], [h, v - 0.18], [h + 0.06, v - 0.16], [h + 0.06, v - 0.05], [h, v], [-h, v], [-h - 0.06, v - 0.05], [-h - 0.06, v - 0.16], [-h, v - 0.18], [-h, foot]], GRANITE, false)
    if (l > 1) spears(s, p(0.3), p(l - 0.3), v, HIGH, undefined, on)
  })
  // No pillar stands at the gates, which have their own, nor against a house.
  points.forEach((p, i) => { if (GATES.flat().some((g) => Math.hypot(g[0] - p[0], g[1] - p[1]) < 1.6) || (line.length === 2 && i)) return; const a = points[Math.max(i - 1, 0)], b = points[Math.min(i + 1, points.length - 1)]; pillar(s, p, low[i], Math.max(level[i - 1] ?? -99, level[i] ?? -99) - 0.05, way(a, b), POST.half, POST.high, 0.85) })
}
/** How far from its pier the post stands on which a leaf of the gate hangs. */
const HUNG = 1.75, LEAF = 2.05
/** Two great piers, a fixed piece of iron with a lantern beside each, an arch of iron over the way, a wreath on it; the leaves are swung in. */
function gate(s: Shape, [a, b]: [Spot, Spot], lift: (p: Spot) => number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d: Spot = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], p = (u: number, w = 0): Spot => [a[0] + d[0] * u - d[1] * w, a[1] + d[1] * u + d[0] * w], turn = way(a, b), v = lift(p(l / 2)) + 0.04, top = v + 3.35
  for (const c of [a, b]) pillar(s, c, lift(c) - 0.6, lift(c) + 0.1, turn, 0.62, 3.6, 1.15)
  for (const [u, e] of [[HUNG, 1], [l - HUNG, -1]] as const) {
    on(s, ...p(u), turn); s.box(-0.06, v - 0.4, -0.06, 0.06, top + 0.15, 0.06, IRON, 'b').box(-e * (HUNG - 0.62) - 0.03, v - 0.4, -0.03, -e * (HUNG - 0.62) + 0.03, top, 0.03, IRON, 'b'); urn(s, 0, top + 0.15, 0, 0.3, IRON, 8)
    spears(s, ...(e > 0 ? [p(0.72), p(HUNG - 0.08)] : [p(l - HUNG + 0.08), p(l - 0.72)]) as [Spot, Spot], v, 2.2, undefined, on); on(s, ...p(u - e * 0.56), turn)
    s.box(-0.5, top - 0.06, -0.025, 0.5, top, 0.025, IRON).box(-0.5, v + 2.3, -0.02, 0.5, v + 2.34, 0.02, IRON); lantern(s, 0, v + 2.95, 0.34, 0.24, 0.95); s.bar([0, v + 3.2, 0], [0, v + 3.2, 0.36], 0.025, 0.03, IRON); scrolls(s, 0, top, 0.46, 0.34, 0, IRON, false, 0.03)
    if (!small) for (const k of [-1, 1]) { whorl(s, k * 0.27, v + 2.58, 0, 0.19, k > 0 ? Math.PI : 0, k * 1.5, 0.014, IRON); whorl(s, k * 0.27, v + 3.02, 0, 0.17, k > 0 ? Math.PI : 0, k * -1.5, 0.014, IRON) }
    // The leaf, a little less than square to the way.
    const from = p(u, -0.08), to = p(u - e * 0.22, -LEAF); spears(s, from, to, v, 2.35, (t) => 0.75 * (1 - t) ** 1.6 + 0.1, on)
  }
  on(s, ...p(l / 2), turn); const half = l / 2 - HUNG, n = small ? 8 : 18, bow = (up: number) => Array.from({ length: n + 1 }, (_, i): [number, number] => { const t = (i / n) * 2 - 1; return [t * half, top - 0.1 + up + 0.72 * Math.cos((t * Math.PI) / 2) ** 2] })
  for (const [up, t] of [[0, 0.06], [0.34, 0.06]]) { const line = bow(up); for (let i = 0; i < n; i++) s.bar([line[i][0], line[i][1], 0], [line[i + 1][0], line[i + 1][1], 0], 0.07, t, IRON) }
  { const a0 = bow(0.02), a1 = bow(0.32); for (let i = 0; i < n; i++) s.flat([[a0[i][0], a0[i][1], 0], [a0[i + 1][0], a0[i + 1][1], 0], [a1[i + 1][0], a1[i + 1][1], 0], [a1[i][0], a1[i][1], 0]], IRON, true) }
  // The wreath and the scrolls that lead up to it.
  const c = top + 1.52, ring = small ? 9 : 18; s.tube(Array.from({ length: ring + 1 }, (_, i): P3 => { const q = (i / ring) * Math.PI * 2; return [Math.cos(q) * 0.42, c + Math.sin(q) * 0.5, 0] }), 0.04, IRON, 5); if (small) return
  for (let i = 0; i < 20; i++) { const q = (i / 20) * Math.PI * 2; for (const e of [-1, 1]) s.flat([[Math.cos(q) * 0.43, c + Math.sin(q) * 0.51, 0], [Math.cos(q + 0.13) * (0.43 + e * 0.09), c + Math.sin(q + 0.13) * (0.51 + e * 0.09), 0], [Math.cos(q + 0.26) * 0.43, c + Math.sin(q + 0.26) * 0.51, 0]], IRON, true) }
  for (const e of [-1, 1]) { for (const [u, y, r, turns] of [[0.78, top + 1.2, 0.27, 1.6], [1.34, top + 0.84, 0.2, 1.5], [0.56, top + 1.9, 0.14, -1.4], [1.78, top + 0.56, 0.14, 1.4]]) whorl(s, e * u, y, 0, r, e > 0 ? Math.PI : 0, e * turns, 0.024, IRON); band(s, Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [e * (0.44 + t * 1.5), top + 1.75 - 1.35 * t ** 0.7] as const }), 0, 0.045, IRON) }
}

/** An outline of eight round lobes, so wide. */
const lobed = (r: number, deep: number, n = small ? 24 : 104): Spot[] => Array.from({ length: n }, (_, i) => { const a = Math.PI + (i / n) * Math.PI * 2, k = r - deep * (1 - Math.abs(Math.sin(a * 4)) ** 0.7); return [Math.cos(a) * k, -Math.sin(a) * k] as Spot })
/** A line between places drawn so smooth that no corner shows when it is turned. */
function eased(line: readonly Spot[], parts = small ? 1 : 4): Spot[] {
  return line.slice(1).flatMap((_, i) => { const [p, q, r, t] = [line[Math.max(i - 1, 0)], line[i], line[i + 1], line[Math.min(i + 2, line.length - 1)]]; return Array.from({ length: parts }, (_, k): Spot => { const x = k / parts, f = (j: 0 | 1) => 0.5 * (2 * q[j] + (r[j] - p[j]) * x + (2 * p[j] - 5 * q[j] + 4 * r[j] - t[j]) * x * x + (3 * q[j] - p[j] - 3 * r[j] + t[j]) * x ** 3); return [Math.max(f(0), 0), f(1)] }) }).concat([line[line.length - 1]])
}
/** A dolphin as the sculptors of fountains saw it: a round brow, a beak, a fin like a comb on its back, its tail wound up the stem. */
function dolphin(s: Shape, a: number) {
  const c = (r: number, y: number, side = 0): P3 => [Math.sin(a) * r + Math.cos(a) * side, y, Math.cos(a) * r - Math.sin(a) * side]
  const back = eased([[1.93, 0.79], [1.8, 0.83], [1.66, 0.93], [1.46, 0.97], [1.22, 0.94], [1, 1.02], [0.84, 1.24], [0.76, 1.5], [0.8, 1.7]], small ? 1 : 3), thick = eased([[0.035, 0], [0.06, 0], [0.165, 0], [0.205, 0], [0.185, 0], [0.145, 0], [0.1, 0], [0.06, 0], [0.03, 0]], small ? 1 : 3).map(([r]) => r)
  s.tube(back.map(([r, y]) => c(r, y)), thick, GREY, small ? 6 : 12); if (small) return
  for (const e of [-1, 1]) { knob(s, c(1.64, 1, e * 0.15)[0], 1, c(1.64, 1, e * 0.15)[2], 0.035, GREY); s.flat([c(1.44, 0.95, e * 0.18), c(1.28, 0.93, e * 0.17), c(1.14, 0.78, e * 0.42), c(1.34, 0.82, e * 0.4)], GREY, true); s.flat([c(0.79, 1.66), c(0.86, 1.72, e * 0.06), c(0.98, 1.84, e * 0.24), c(0.8, 1.86, e * 0.16)], GREY, true) }
  for (let k = 0; k < 7; k++) { const t = k / 7, [r, y] = [1.5 - t * 0.5, 1.15 - 0.02 * k + 0.1 * t], h = 0.13 * Math.sin(Math.PI * (0.25 + t * 0.7)); s.flat([c(r, y - 0.04), c(r - 0.1, y - 0.03), c(r - 0.12, y + h)], GREY, true) }
}
/** The fountain: a basin of eight lobes, a foot among reeds with four dolphins, a dish on a turned stem, a vase. */
function fountain(s: Shape, v: number) {
  on(s, ...FOUNTAIN, 0, BASE + v); const line = lobed(2.75, 0.24), n = small ? 8 : 32, turned = (points: Spot[], what = GREY) => s.lathe(eased(points), n, what)
  run(s, line, [[0.06, -0.4], [0.06, 0.14], [0, 0.18], [0, 0.66], [0.05, 0.7], [0.11, 0.75], [0.13, 0.82], [0.11, 0.88], [0.04, 0.92], [-0.22, 0.92], [-0.28, 0.86], [-0.28, 0.5]], GREY); lid(s, grown(line, -0.26), 0.74, POOL)
  turned([[0.95, 0.5], [0.72, 0.9], [0.58, 1.3], [0.62, 1.62], [0.84, 1.8]]); s.lathe([[0.84, 1.8], [0.88, 1.83], [0.88, 1.9], [0.8, 1.93], [0.8, 2], [0, 2]], n, GREY).box(-0.5, 2, -0.5, 0.5, 2.24, 0.5, GREY, 'b').box(-0.55, 2.18, -0.55, 0.55, 2.24, 0.55, GREY)
  turned([[0.3, 2.24], [0.32, 2.3], [0.17, 2.4], [0.13, 2.5], [0.2, 2.64], [0.25, 2.78], [0.18, 2.92], [0.11, 2.99], [0.16, 3.04]]); turned([[0.16, 3.04], [0.42, 3.09], [0.7, 3.2], [0.85, 3.34]]); s.lathe([[0.85, 3.34], [0.87, 3.37], [0.84, 3.39], [0.78, 3.36], [0.5, 3.24], [0.1, 3.2]], n, GREY)
  urn(s, 0, 3.22, 0, 0.72, GREY, n)
  // Reeds in two rows that rise along the foot and bend outwards under the slab, each blade narrow at both ends and folded along its middle.
  const many = small ? 14 : 44, steps = small ? 3 : 7
  for (let i = 0; i < many; i++) {
    const from = (i / many) * Math.PI * 2, outer = i % 2, high = 1.08 + 0.14 * Math.sin(i * 2.4) - outer * 0.34, lean = Math.sin(i * 1.7) * 0.24
    const blade = (t: number, e: number): P3 => { const r = 0.98 - 0.36 * Math.sin(Math.min(t * 1.25, 1) * Math.PI * 0.5) + 0.46 * Math.max(t - 0.5, 0) ** 1.5 + outer * 0.06 + (e ? 0 : 0.022), a = from + lean * t * t + (e * 0.088 * Math.sin(Math.PI * (0.2 + t * 0.8)) ** 0.7) / r; return [Math.sin(a) * r, 0.68 + high * (t - 0.3 * Math.max(t - 0.7, 0) ** 1.2), Math.cos(a) * r] }
    for (let k = 0; k < steps; k++) { const [t0, t1] = [k / steps, (k + 1) / steps]; s.flat([blade(t0, 0), blade(t0, 1), blade(t1, 1), blade(t1, 0)], GREY, true).flat([blade(t0, -1), blade(t0, 0), blade(t1, 0), blade(t1, -1)], GREY, true) }
  }
  for (let k = 0; k < 4; k++) dolphin(s, Math.PI / 4 + (k * Math.PI) / 2)
}
/** All of it that is not green. */
export function yard(s: Shape, ground: Ground) {
  const lift = lifted(ground); for (const line of IRON_LINES) railing(s, line, lift); for (const g of GATES) gate(s, g, lift); fountain(s, lift(FOUNTAIN))
  // The kerb round the lawn, and the planter at the corner.
  on(s, 0, 0); run(s, divided([...LAWN, LAWN[0]], 2.5).slice(0, -1), small ? [[0.1, -0.1], [0.1, 0.11], [-0.1, 0.12]] : [[0.1, -0.2], [0.1, 0.09], [0.08, 0.11], [-0.08, 0.11], [-0.1, 0.02]], GREY, true, (u, w) => lift([u, w]))
  const low = Math.max(...TUB.map(lift)); run(s, TUB.slice().reverse(), [[0, low - 1.2], [0, low + 0.42], [0.07, low + 0.44], [0.07, low + 0.56], [-0.3, low + 0.58], [-0.3, low + 0.3]], GREY); lid(s, grown(TUB.slice().reverse(), -0.25), low + 0.46, BARK)
  s.stand(0, 0, 0)
}
const line = (a: Spot, b: Spot, from: number, to: number): Spot[] => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [from, to].map((t): Spot => at(a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l)) }
/** The leaves of the open gates, the fixed iron beside the piers. */
const hung = GATES.flatMap(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d: Spot = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], p = (u: number, w: number): Spot => [a[0] + d[0] * u - d[1] * w, a[1] + d[1] * u + d[0] * w]; return [HUNG, l - HUNG].flatMap((u) => fence([at(...p(u, 0)), at(...p(u, -LEAF))], 0.16)).concat(fence(line(a, b, 0, HUNG), 0.3), fence(line(a, b, l - HUNG, l), 0.3)) })
const posts = [...IRON_LINES.flatMap((l) => fence(l.map((p) => at(...p)), 0.34)), ...hung, ...PIERS.map((p) => { const [x, z] = at(...p); return { x, z, r: 0.75 } }), { x: at(...FOUNTAIN)[0], z: at(...FOUNTAIN)[1], r: 2.95 }, ...fence([...TUB, TUB[0]].map((p) => at(...p)), 0.35)]
const HEDGE: Spot[] = [[-24, 43.1], [37.2, 31.2]]
export const garden: Thing = {
  name: 'garden of the Palacio de Salamanca', holes: [], until: 230, posts, room: [...posts, ...fence(HEDGE.map((p) => at(...p)), 0.6)],
  lamps: GATES.map(([a, b]) => { const [x, z] = at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); return { x, z, high: 3.1, power: 0.3, reach: 11, tone: [1, 0.83, 0.6] } }),
  build: yard,
  leafy(s, ground) {
    const low = (x: number, z: number) => ground(x, z) - 0.03; hedge(s, HEDGE.map((p) => at(...p)), low, 0.8, 1.15, BOX, { step: small ? 1.2 : 0.42 })
    const [x, z] = at(46.9, 23.1), n = small ? 6 : 12; clipped(s, x, z, low(x, z) + 0.4, Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = -0.9 + (i / n) * (Math.PI / 2 + 0.9); return [Math.max(Math.cos(a) * 1.3, 0.01), (Math.sin(a) + 0.78) * 1.22] }), LAUREL)
  },
}
