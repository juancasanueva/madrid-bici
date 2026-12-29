/** The railing of the forecourt of the Salesas: a wall of granite almost as high as a man where the street lies lowest, square pillars with urns of marble roses, bars of iron with points like flames; the gate on the Calle de Bárbara de Braganza and a smaller one at the side, both open. */
import { small } from '../../core/small'
import { Carver } from '../cibeles/masonry'
import { along, quad } from '../cortes/plan'
import { run } from '../espana/mould'
import { lit } from '../mayor/arcades'
import { framed } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import { inside } from '../stand'
import { fence, type Spot } from '../thing'
import { at, CHURCH, GATE, RAILING, SIDE } from './places'

/** Here all heights are those over the sea. */
export const { on, wall } = inside(CHURCH, 0)
export const STONE = lit(paint([0.33, 0.308, 0.27], 'stone', { rough: 0.84 })), WORN = lit(paint([0.24, 0.223, 0.195], 'stone', { rough: 0.88 })), IRON = paint([0.016, 0.017, 0.018], 'plain', { rough: 0.5, metal: 0.35 })
/** How high iron and pillars stand over the wall, half a pillar, how far the foot of the wall reaches out. */
export const IRONWORK = 2.12, HEAD = 2.2, HALF = 0.41, FOOT = 0.46
/** A place on the railing beside the street that climbs to the church, and on the one along the lower street. */
export const beside = (w: number): Spot => { const [a, b] = w < RAILING[1][1] ? [RAILING[0], RAILING[1]] : [RAILING[1], RAILING[2]]; return [a[0] + ((b[0] - a[0]) * (w - a[1])) / (b[1] - a[1]), w] }
export const before = (u: number): Spot => { const [a, b] = [RAILING[3], RAILING[4]]; return [u, a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0])] }
const P = HALF + 0.04
/** Stretches of it from pillar to pillar, left to right as seen from the street, and how high the wall of each goes: it climbs in steps to the church. */
export const STRETCHES: { top: number; line: Spot[] }[] = [
  { top: 20.45, line: [beside(0.5), beside(5.05), beside(9.6)] }, { top: 19.75, line: [beside(9.6), beside(13.9), beside(SIDE[0] - P)] },
  { top: 19.05, line: [beside(SIDE[1] + P), beside(27.1), beside(32.2), RAILING[2], RAILING[3], before(-7.1), before(GATE[0] - P)] }, { top: 19.05, line: [before(GATE[1] + P), before(7.3), before(11.3), before(15.15)] },
]
export const carved = new Carver()

/** Its section: two courses that stand out, the wall, a coping. */
const form = (top: number): Spot[] => [[FOOT, 16.5], [FOOT, top - 1.5], [FOOT - 0.04, top - 1.46], [FOOT - 0.04, top - 1.12], [0.3, top - 1.06], [0.3, top - 0.2], [0.36, top - 0.16], [0.36, top - 0.03], [0.33, top], [-0.33, top], [-0.36, top - 0.03], [-0.36, top - 0.16], [-0.3, top - 0.2], [-0.3, 16.5]]
function pillar(s: Shape, top: number) {
  const h = HALF, v = top + HEAD, f = FOOT + 0.04; s.box(-f, 16.5, -f, f, top - 1.1, f, STONE, 'b').box(-h - 0.05, top - 1.1, -h - 0.05, h + 0.05, top - 0.92, h + 0.05, STONE, 'b').box(-h, top - 0.92, -h, h, v - 0.3, h, STONE, 'tb')
  s.box(-h - 0.03, v - 0.3, -h - 0.03, h + 0.03, v - 0.22, h + 0.03, STONE).box(-h - 0.1, v - 0.22, -h - 0.1, h + 0.1, v - 0.06, h + 0.1, STONE).box(-h - 0.02, v - 0.06, -h - 0.02, h + 0.02, v, h + 0.02, STONE, 'b')
  if (!small) { framed(s, [-h + 0.12, h - 0.12, top - 0.72, v - 0.5], h, 0.03, 0.018, STONE); for (const k of [top - 0.02, top + 0.95]) for (let q = 0; q < 4; q++) { const c = Math.cos((q * Math.PI) / 2), z = Math.sin((q * Math.PI) / 2), p = (a: number, y: number): P3 => [c * a - z * (h + 0.004), y, z * a + c * (h + 0.004)]; s.flat([p(-h, k), p(h, k), p(h, k + 0.014), p(-h, k + 0.014)], WORN) } }
  carved.put(s, 'bouquet', 0, v, 0, 0.86)
}
/** Bars from u to u on a wall or a sill at v: points that waver like flames, a row of small bows under the upper rail. */
export function bars(s: Shape, u0: number, u1: number, v: number, high: number, gap = 0.15) {
  const top = v + high, rail = top - 0.36; for (const [y, k] of [[v + 0.14, 0.045], [rail, 0.05], [rail - 0.2, 0.035]]) s.box(u0, y - k / 2, -0.022, u1, y + k / 2, 0.022, IRON, 'lr')
  const n = Math.max(1, Math.round((u1 - u0) / (small ? gap * 2 : gap))), d = (u1 - u0) / n
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * d, e = i % 2 ? 1 : -1; s.box(u - 0.014, v, -0.014, u + 0.014, rail, 0.014, IRON, 'tb')
    s.tube(small ? [[u, rail, 0], [u, top, 0]] : [[u, rail, 0], [u + 0.012 * e, rail + 0.1, 0], [u - 0.012 * e, rail + 0.21, 0], [u + 0.006 * e, rail + 0.3, 0], [u, top, 0]], small ? [0.022, 0.003] : [0.013, 0.021, 0.019, 0.012, 0.002], IRON, small ? 3 : 4)
    if (!small && i + 1 < n) s.tube([[u, rail - 0.19, 0], [u + d * 0.2, rail - 0.06, 0], [u + d * 0.5, rail - 0.015, 0], [u + d * 0.8, rail - 0.06, 0], [u + d, rail - 0.19, 0]], 0.008, IRON, 3)
  }
}
/** A leaf of a gate that has been swung in, from its hinge on: sheet iron below, a lock, bars over it. */
function leaf(s: Shape, long: number, v: number, high: number) {
  for (const u of [0.03, long - 0.03]) s.box(u - 0.03, v, -0.03, u + 0.03, v + high - 0.3, 0.03, IRON, 'b'); s.box(0, v + 0.06, -0.012, long, v + 0.86, 0.012, IRON, 'lr').box(0, v + 0.86, -0.028, long, v + 0.92, 0.028, IRON, 'lr').box(0, v, -0.028, long, v + 0.07, 0.028, IRON, 'lr').box(long - 0.24, v + 0.98, -0.05, long - 0.04, v + 1.2, 0.05, IRON)
  bars(s, 0.06, long - 0.06, v + 0.92, high - 0.92, 0.13)
}
/** The leaves of both gates: hinge, how they stand open, how long, how high the ground lies under them. */
const LEAVES: { hinge: Spot; way: number; long: number; foot: number }[] = [
  ...[GATE[0] + 0.02, GATE[1] - 0.02].map((u) => ({ hinge: before(u), way: -Math.PI / 2, long: 2.45, foot: 18.16 })),
  ...[SIDE[0] + 0.02, SIDE[1] - 0.02].map((w) => ({ hinge: beside(w), way: 0, long: 1.38, foot: 18.12 })),
]
const end = ({ hinge: [u, w], way, long }: (typeof LEAVES)[number]): Spot => [u + Math.cos(way) * long, w + Math.sin(way) * long]

export function railing(s: Shape) {
  carved.list = []
  for (const { top, line } of STRETCHES) {
    on(s, 0, 0); run(s, line, form(top), STONE, false)
    for (let i = 0; i + 1 < line.length; i++) {
      const l = wall(s, line[i], line[i + 1]); bars(s, HALF, l - HALF, top, IRONWORK)
      if (small) continue
      // A sunken panel in every bay, a round loop in its middle.
      const c = l / 2, [a, b, low, high] = [0.72, l - 0.72, top - 0.94, top - 0.3]; framed(s, [a, b, low, high], 0.3, 0.05, 0.028, STONE); s.tube(Array.from({ length: 21 }, (_, k): P3 => { const t = (k / 20) * Math.PI * 2; return [c + Math.cos(t) * 0.25, (low + high) / 2 + Math.sin(t) * 0.25, 0.3] }), 0.028, STONE, 5); along(0.5, l - 0.5, 1.5, (u) => quad(s, u - 0.006, u + 0.006, top - 1.44, top - 1.12, FOOT - 0.036, WORN))
    }
  }
  STRETCHES.forEach(({ top, line }, k) => line.forEach((p, i) => {
    // Where the wall climbs the higher stretch keeps the pillar.
    if (k === 1 && !i) return; const a = line[Math.max(i - 1, 0)], b = line[Math.min(i + 1, line.length - 1)]; on(s, p[0], p[1], -Math.atan2(b[1] - a[1], b[0] - a[0])); pillar(s, top)
  }))
  for (const l of LEAVES) { wall(s, l.hinge, end(l)); leaf(s, l.long, l.foot, 2.75) }
  on(s, 0, 0)
}
/** What wheels run against. */
export const kept = () => [...STRETCHES.flatMap(({ line }) => fence(line.map((p) => at(...p)), 0.42)), ...LEAVES.flatMap((l) => fence([at(...l.hinge), at(...end(l))], 0.12))]
