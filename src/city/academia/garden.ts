/** The garden of the Academia between its porch and the Prado: a low wall of granite with spears of iron on it, a gate in the cut corner by the crossing, hedges and round bushes along the way of setts, small lights in the edge of that way; the fenced corner beside the great hall. */
import { small } from '../../core/small'
import { orb } from '../encarnacion/plan'
import { run } from '../espana/mould'
import { BOX, clipped, hedge, LAUREL } from '../leafy'
import type { Shape } from '../shape'
import { divided, fence, type Spot, type Thing } from '../thing'
import { ACADEMY, at, GARDEN } from './places'
import { BASE, block, both, GRANITE, IRON, on, SLAB } from './plan'
import { from, HALF, STEPS } from './porch'

type Ground = (x: number, z: number) => number
/** The gate: its two posts; the wall with its railing from the house to it and from it round to the house again. */
export const GATE: [Spot, Spot] = [[41.35, -0.4], [44.05, -3.32]], [N, M, O, P, Q, S] = GARDEN
export const FENCES: Spot[][] = [[[N[0] + 0.15, N[1]], M, GATE[0]], [GATE[1], O, P, Q, [S[0] + 0.15, S[1]]]]
/** The corner by the hall that nobody enters. */
export const NOOK: Spot[] = [[-22.4, -0.1], [-29.9, -0.1], [-30, -7]]
/** How high the wall stands on the higher side, how high its railing; how far apart the bars. */
export const WALL = { low: 0.55, wide: 0.42 } as const, HIGH = 1.75, GAP = small ? 0.5 : 0.155
/** Hedges along the way from the gate, as they are seen from it: on its right, on its left. */
export const HEDGES: Spot[][] = [[[39.7, -1.3], [33.9, -6.2], [31.4, -5.1], [30, -3.7], [24.2, -3.7]], [[43, -4.2], [37.2, -10.2], [35, -13], [34.4, -17.7], [32.1, -21], [32.1, -26.4]]]
export const BALLS: [number, number, number][] = [[38.4, -1.7, 0.75], [26.6, -2, 0.95], [23.8, -5.6, 0.7], [36.7, -14.6, 1], [36, -19.4, 0.85], [33.9, -23.4, 0.9], [23.9, -27.1, 0.8], [40.4, -11.2, 0.8]]

/** A wall that keeps level in steps, spears on it between square posts. */
function railing(s: Shape, line: Spot[], ground: Ground, low: number, high: number) {
  const lift = (u: number, w: number) => ground(...at(u, w)) - BASE, points = divided(line, 3.05); on(s, 0, 0)
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), v = Math.max(lift(...a), lift(...b)) + low, foot = Math.min(lift(...a), lift(...b)) - 0.5, h = WALL.wide / 2, n = Math.max(1, Math.round(l / GAP)), at_ = (k: number): Spot => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
    run(s, [a, b], [[h, foot], [h, v - 0.16], [h + 0.04, v - 0.15], [h + 0.04, v - 0.02], [h, v], [-h, v], [-h - 0.04, v - 0.02], [-h - 0.04, v - 0.15], [-h, v - 0.16], [-h, foot]], low > 0.3 ? GRANITE : SLAB, false)
    for (const y of [0.14, high - 0.34, high - 0.2]) s.bar([a[0], v + y, a[1]], [b[0], v + y, b[1]], 0.045, 0.022, IRON)
    for (let k = 1; k < n; k++) { const [u, w] = at_(k / n); s.box(u - 0.01, v + 0.05, w - 0.01, u + 0.01, v + high, w + 0.01, IRON, 'tb'); if (!small) s.bar([u, v + high, w], [u, v + high + 0.11, w], 0.034, 0.012, IRON) }
    for (const [u, w] of i + 2 === points.length ? [a, b] : [a]) { s.box(u - 0.04, v, w - 0.04, u + 0.04, v + high + 0.06, w + 0.04, IRON, 'b'); orb(s, u, v + high + 0.05, w, 0.065, IRON) }
  }
}
/** The gate of iron, its two leaves turned back into the garden. */
function gate(s: Shape, ground: Ground) {
  const [a, b] = GATE, foot = Math.min(ground(...at(...a)), ground(...at(...b))) - BASE, turn = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), high = 3.1
  on(s, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -turn)
  both((e) => { const u = (e * l) / 2; block(s, u - 0.24, u + 0.24, foot - 0.5, foot + 0.7, 0.24, GRANITE, 'b', -0.24); for (const d of [-0.13, 0.13]) for (const w of [-0.13, 0.13]) s.box(u + d - 0.03, foot + 0.7, w - 0.03, u + d + 0.03, foot + high, w + 0.03, IRON, 'b'); for (const y of [1.3, 2.2, high]) s.box(u - 0.17, foot + y, -0.17, u + 0.17, foot + y + 0.06, 0.17, IRON); orb(s, u, foot + high + 0.06, 0, 0.13, IRON) })
  both((e) => {
    const n = small ? 4 : 11, wide = l / 2 - 0.3, u = e * (l / 2 - 0.27), way: Spot = [-e * 0.3, -0.954], p = (k: number): Spot => [u + way[0] * k * wide, way[1] * k * wide]; for (const y of [0.12, 1, 1.12, 2.5]) { const [[c, d], [f, g]] = [p(0), p(1)]; s.bar([c, foot + y, d], [f, foot + y, g], 0.04, 0.03, IRON) }
    for (let k = 0; k <= n; k++) { const [c, d] = p(k / n), y = foot + 2.72 + Math.sin((k / n) * Math.PI) * 0.18; s.box(c - 0.012, foot + 0.06, d - 0.012, c + 0.012, y, d + 0.012, IRON, 'b') }
  })
}
/** Lights in the edge of the way: low posts of steel, a strip of light in each. */
export const GLOW: Spot[] = [[38, -3.05], [35.2, -5.4], [38.8, -8.05], [35.3, -11.7]]
const posts = [...FENCES, NOOK].flatMap((l) => fence(l.map((p) => at(...p)), 0.32))
/** Nobody rides into the ends of the steps, nor into the hedges. */
const blocks = [-1, 1].flatMap((e) => fence([from(e * (HALF + 0.98), 0.6), from(e * (HALF + 0.98), STEPS.from + 2.3)].map((p) => at(...p)), 0.42))
export const garden: Thing = {
  name: 'garden of the Academia', holes: [], posts: [...posts, ...blocks, ...HEDGES.flatMap((l) => fence(l.map((p) => at(...p)), 0.4)), ...BALLS.map(([u, w, r]) => { const [x, z] = at(u, w); return { x, z, r: r * 0.8 } })], room: [...posts, ...HEDGES.flatMap((l) => fence(l.map((p) => at(...p)), 0.8))],
  lamps: GLOW.filter((_, i) => i % 2 === 0).map((p) => { const [x, z] = at(...p); return { x, z, high: 0.6, power: 0.16, reach: 6, tone: [1, 0.86, 0.66] } }),
  build(s, ground) {
    for (const line of FENCES) railing(s, line, ground, WALL.low, HIGH); railing(s, NOOK, ground, 0.12, 1.9); gate(s, ground)
    for (const p of GLOW) { const [x, z] = at(...p), y = ground(x, z); s.stand(x, y, z, ACADEMY.turn); s.box(-0.05, -0.1, -0.05, 0.05, 0.62, 0.05, IRON, 'b') }
    s.stand(0, 0, 0)
  },
  leafy(s, ground) {
    const low = (x: number, z: number) => ground(x, z) - 0.03; for (const line of HEDGES) hedge(s, line.map((p) => at(...p)), low, 0.86, 1.02, LAUREL, { step: small ? 1 : 0.42 })
    for (const [u, w, r] of BALLS) { const [x, z] = at(u, w), n = 9; clipped(s, x, z, low(x, z), Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = -0.45 + (i / n) * (Math.PI / 2 + 0.45); return [Math.max(Math.cos(a) * r, 0.01), (Math.sin(a) + 0.435) * r * 0.95] }), BOX) }
  },
}
