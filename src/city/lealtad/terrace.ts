/** The terrace of the hotel under its plane trees: a black railing with gilt points on a kerb of stone and a hedge behind it, a platform with turned posts along the house, tables under white parasols, a pavilion at either end. */
import { small } from '../../core/small'
import { GILT, IRON, rod } from '../alcala/retiro/plan'
import { posts as balustrade } from '../cibeles/masonry'
import { lid, oblong, run } from '../espana/mould'
import { clipped, hedge, LAUREL } from '../leafy'
import { HIGH, lantern, post } from '../oriente/lamps'
import { seatsOf } from '../seats'
import { paint, type P3, type Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { TERRACE } from './places'

type Ground = (x: number, z: number) => number
const STONE = paint([0.5, 0.455, 0.365], 'stone', { rough: 0.8 }), PALE = paint([0.57, 0.525, 0.43], 'stone', { rough: 0.76 }), PAVING = paint([0.36, 0.34, 0.3], 'blocks', { rough: 0.82 })
const WHITE = paint([0.7, 0.69, 0.65], 'cloth', { rough: 0.85 }), CANVAS = paint([0.5, 0.465, 0.38], 'plain', { rough: 0.9 }), LINEN = paint([0.72, 0.71, 0.68], 'plain', { rough: 0.85 }), WICKER = paint([0.42, 0.38, 0.31], 'plain', { rough: 0.75 }), WOOD = paint([0.2, 0.1, 0.045], 'plain', { rough: 0.5 }), POT = paint([0.42, 0.38, 0.3], 'stone', { rough: 0.8 })
const BASE = 0.46, TOP = 2.15, STEP = small ? 0.3 : 0.15

/** The railing: along the street in the north, the promenade, the street in the south; it meets the house at both ends. */
const [NE, NW, SW, SE] = TERRACE.slice(0, 4)
const inset = 0.35
export const EDGE: Spot[][] = [[[NE[0] - 0.9, NE[1] + 0.3], [NW[0] + inset, NW[1] + inset], [SW[0] + inset, SW[1] - inset], [SE[0] - 1.4, SE[1] - 0.4]]]
/** The platform before the glass doors: its corners, how high it lies, and where its stairs begin. */
export const DECK = { west: 814.6, east: 821.4, north: 279.6, south: 306.4, high: 0.55, stair: 293, half: 1.7 }
/** Tables on the lower ground, and how large their parasols are. */
const TABLES: Spot[] = [286, 291, 296, 301].flatMap((z, i): Spot[] => [[798.4 + (i % 2) * 0.7, z], [803.4 - (i % 2) * 0.5, z + 1.3], [808.2 + (i % 2) * 0.4, z - 0.4]])
/** And on the platform, without. */
const UPPER: Spot[] = [[817.4, 282], [817.4, 286.4], [817.4, 299.6], [817.4, 304]]
/** Posts and a flat roof of cloth. */
const PAVILIONS: [Spot, Spot][] = [[[793.4, 277.2], [810.6, 282.4]], [[794.4, 307.2], [811, 311.8]]]
const LANTERNS: Spot[] = [[795.4, 289], [795.8, 299.2], [811.6, 290.4], [811.8, 296]]
const TURN = -0.03

const pieces = (line: Spot[], step: number): [Spot, Spot][] => line.slice(1).flatMap((b, i) => { const a = line[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); return Array.from({ length: n }, (_, k): [Spot, Spot] => [k, k + 1].map((q): Spot => [a[0] + ((b[0] - a[0]) * q) / n, a[1] + ((b[1] - a[1]) * q) / n]) as [Spot, Spot]) })
/** An upright of scrolls with gilt leaves between two stretches. */
function pier(s: Shape) {
  for (const u of [-0.13, 0.13]) s.box(u - 0.022, BASE, -0.022, u + 0.022, TOP + 0.35, 0.022, IRON, 'b')
  for (const v of [BASE + 0.1, 1.1, TOP - 0.05, TOP + 0.33]) s.box(-0.13, v - 0.018, -0.018, 0.13, v + 0.018, 0.018, IRON, 'lr')
  if (!small) for (const v of [0.78, 1.55, 2.3]) for (const e of [-1, 1]) s.tube([[0, v - 0.2, 0], [e * 0.1, v - 0.12, 0], [e * 0.08, v + 0.04, 0], [0, v + 0.02, 0], [e * 0.03, v - 0.06, 0]], 0.012, IRON, 4)
  s.lathe([[0.03, 1.28], [0.085, 1.36], [0.07, 1.42], [0.02, 1.52]], small ? 4 : 6, GILT); s.lathe([[0.02, TOP + 0.34], [0.07, TOP + 0.42], [0.035, TOP + 0.5], [0.05, TOP + 0.56], [0.001, TOP + 0.74]], small ? 4 : 6, GILT)
}
function railing(s: Shape, ground: Ground) {
  for (const line of EDGE) for (const [a, b] of pieces(line, 3.4)) {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]), y = ground(...a), lift = ground(...b) - y, n = Math.max(2, Math.round(long / STEP))
    s.stand(a[0], y, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]))
    s.bar([0, BASE / 2 - 0.25, 0], [long, BASE / 2 - 0.25 + lift, 0], 0.3, BASE + 0.5, STONE).bar([0, BASE + 0.02, 0], [long, BASE + 0.02 + lift, 0], 0.38, 0.07, PALE)
    for (const v of [BASE + 0.14, TOP - 0.32, TOP - 0.1]) s.bar([0, v, 0], [long, v + lift, 0], 0.045, 0.03, IRON)
    pier(s); for (let i = 1; i < n; i++) { const u = (long * i) / n, d = (lift * i) / n; if (u > 0.18 && u < long - 0.18) rod(s, u, BASE + d, TOP + d, 0.13, 0.011, IRON, 2) }
  }
}
function platform(s: Shape, ground: Ground) {
  const { west, east, north, south, high, stair, half } = DECK, plan: Spot[] = [[west, south], [east + 0.2, south], [east - 0.6, north], [west, north]]
  s.stand(0, 0, 0); run(s, plan, [[0.06, -3], [0.06, high - 0.75], [0, high - 0.7], [0, high - 0.16], [0.08, high - 0.12], [0.08, high]], STONE); lid(s, plan.map(([x, z]): Spot => [x, z]), high, PAVING)
  run(s, plan, [[0.08, high], [-0.3, high + 0.012]], PALE)
  // Turned posts along its edge, blocks at their ends.
  const w = west + 0.24, gaps: Spot[][] = [[[w, north + 0.3], [w, stair - half - 0.2]], [[w, stair + half + 0.2], [w, south - 0.3]], [[w, south - 0.24], [east - 0.4, south - 0.24]], [[east - 0.9, north + 0.24], [w, north + 0.24]]]
  for (const line of gaps) balustrade(s, line, high, 0.92, PALE, small ? 0.62 : 0.34, 0.14)
  for (const [x, z] of [[w, north + 0.24], [w, south - 0.24], [w, stair - half - 0.2], [w, stair + half + 0.2]]) { s.box(x - 0.24, high, z - 0.24, x + 0.24, high + 1, z + 0.24, STONE, 'b').box(x - 0.3, high + 1, z - 0.3, x + 0.3, high + 1.1, z + 0.3, PALE); s.lathe([[0.2, high + 1.1], [0.12, high + 1.16], [0.26, high + 1.42], [0.3, high + 1.5], [0.24, high + 1.5], [0, high + 1.44]], small ? 7 : 12, PALE, x, z) }
  // Stairs down to the garden, as many as the ground asks for.
  const low = ground(west - 2.4, stair), many = Math.max(2, Math.round((high - low) / 0.165)), rise = (high - low) / many
  for (let i = 1; i < many; i++) s.box(west - i * 0.34 - 0.02, low - 0.4, stair - half - 0.06 * i, west - (i - 1) * 0.34, high - i * rise, stair + half + 0.06 * i, PALE, 'rb')
}
/** A round table under a cloth, four chairs of wicker about it. */
export function table(s: Shape) {
  const n = small ? 8 : 16
  s.lathe([[0.36, 0.12], [0.43, 0.5], [0.42, 0.735], [0.4, 0.75], [0, 0.755]], n, LINEN); s.lathe([[0.05, 0.755], [0.06, 0.78], [0.035, 0.84], [0.05, 0.86], [0, 0.87]], 6, PALE)
  for (const { x, z, look } of seatsOf('table', 0, 0, 0, 0)) {
    // How the chair stands: its front looks to the table.
    const f: Spot = [Math.sin(look), -Math.cos(look)], r: Spot = [-f[1], f[0]], at = (a: number, v: number, b: number): P3 => [x + r[0] * a + f[0] * b, v, z + r[1] * a + f[1] * b]
    s.flat([at(-0.24, 0.45, 0.22), at(0.24, 0.45, 0.22), at(0.24, 0.45, -0.22), at(-0.24, 0.45, -0.22)], WICKER, true).bar(at(0, 0.42, 0.22), at(0, 0.42, -0.22), 0.48, 0.05, WICKER)
    for (const e of [-1, 1]) { s.bar(at(e * 0.21, 0, 0.19), at(e * 0.21, 0.42, 0.19), 0.03, 0.03, WICKER).bar(at(e * 0.21, 0, -0.22), at(e * 0.22, 0.86, -0.27), 0.03, 0.03, WICKER).bar(at(e * 0.25, 0.65, 0.16), at(e * 0.25, 0.67, -0.24), 0.045, 0.03, WICKER) }
    s.bar(at(-0.23, 0.88, -0.275), at(0.23, 0.88, -0.275), 0.045, 0.045, WICKER); s.flat([at(-0.23, 0.5, -0.235), at(0.23, 0.5, -0.235), at(0.23, 0.88, -0.275), at(-0.23, 0.88, -0.275)], WICKER, true)
  }
}
/** A square parasol of cloth on a pole of wood. */
export function parasol(s: Shape, turn: number, cloth = WHITE) {
  const half = 1.65, at = (k: number, v: number, a: number): P3 => { const t = turn + (a * Math.PI) / 4, r = a % 2 ? half * k * 1.4142 : half * k; return [Math.cos(t) * r, v, Math.sin(t) * r] }
  s.lathe([[0.3, 0], [0.3, 0.08], [0.05, 0.12], [0.035, 0.4], [0.035, 2.98], [0.06, 3], [0.001, 3.12]], small ? 5 : 8, WOOD)
  for (let i = 0; i < 8; i++) { s.flat([at(1, 2.36, i + 1), at(1, 2.36, i), [0, 2.98, 0]], cloth, true).flat([at(1, 2.18, i + 1), at(1, 2.18, i), at(1, 2.36, i), at(1, 2.36, i + 1)], cloth, true); if (!small) s.bar([0, 2.9, 0], at(0.98, 2.34, i), 0.025, 0.025, WOOD) }
}
function pavilion(s: Shape, [[x0, z0], [x1, z1]]: [Spot, Spot], ground: Ground) {
  const n = Math.round((x1 - x0) / 5.6), step = (x1 - x0) / n
  s.stand(0, 0, 0)
  // The ground falls to the promenade: every part of it lies a little lower than the last.
  for (let i = 0; i < n; i++) {
    const a = x0 + step * i, b = a + step, v = Math.max(...[a, b].flatMap((x) => [z0, z1].map((z) => ground(x, z)))) + 2.36, plan = oblong(a + 0.03, b - 0.03, z0 - 0.3, z1 + 0.3)
    for (const x of [a + 0.1, (a + b) / 2, b - 0.1]) for (const z of [z0, z1]) s.box(x - 0.05, ground(x, z) - 0.2, z - 0.05, x + 0.05, v, z + 0.05, WICKER, 'tb')
    run(s, plan, [[-0.2, v - 0.02], [0, v], [0.02, v + 0.16], [-0.04, v + 0.2], [-1.6, v + 0.42]], CANVAS); lid(s, plan, v - 0.02, CANVAS, true); lid(s, oblong(a + 1.55, b - 1.55, z0 + 1.25, z1 - 1.25), v + 0.415, CANVAS)
    if (!small) for (const z of [z0 - 0.3, z1 + 0.3]) for (let k = 0; k < 14; k++) { const u = a + ((k + 0.5) * step) / 14; s.flat([[u - step / 28, v, z], [u, v - 0.16, z], [u + step / 28, v, z]], CANVAS, true) }
  }
}
/** A step within the railing: laurel, a little lower than it. */
const GREEN = EDGE.map((line) => line.map(([x, z], i): Spot => [x + (i === 1 || i === 2 ? 0.72 : i ? -1.1 : -0.9), z + (i < 2 ? 0.72 : -0.72)]))
const BUSHES: Spot[] = [[813.4, 290.2], [813.4, 295.8], [806, 284.2], [806.6, 305.4]]
const under = (z: number) => z > DECK.north && z < DECK.south
const chairs = (x: number, y: number, z: number) => seatsOf('table', x, y, z, x * 1.3 + z)

export const terrace: Thing = {
  name: 'terrace of the hotel', holes: [], posts: EDGE.flatMap((line) => fence(line, 0.24)), shut: [TERRACE], room: EDGE.flatMap((line) => fence(line, 0.9)),
  lamps: [...LANTERNS.map(([x, z]) => ({ x, z, high: HIGH - 1, power: 0.55, tone: [1, 0.76, 0.48] as const, reach: 13 })), ...PAVILIONS.map(([[a, b], [c, d]]) => ({ x: (a + c) / 2, z: (b + d) / 2, high: 2.4, power: 0.6, tone: [1, 0.8, 0.54] as const, reach: 11 }))],
  seats: (ground) => [...TABLES.flatMap(([x, z]) => chairs(x, ground(x, z), z)), ...UPPER.flatMap(([x, z]) => chairs(x, under(z) ? DECK.high : ground(x, z), z))],
  build(s, ground) {
    railing(s, ground); platform(s, ground)
    TABLES.forEach(([x, z]) => { s.stand(x, ground(x, z), z, x * 1.3 + z); table(s); s.stand(x + 0.9, ground(x + 0.9, z + 0.9), z + 0.9, TURN); parasol(s, 0) })
    for (const [x, z] of UPPER) { s.stand(x, DECK.high, z, x * 1.3 + z); table(s) }
    for (const p of PAVILIONS) pavilion(s, p, ground)
    for (const [x, z] of LANTERNS) { s.stand(x, ground(x, z), z); post(s, HIGH - 1.2, 0.85); lantern(s, 0, HIGH - 1.2, 0, 0.9) }
    for (const [x, z] of BUSHES) s.stand(x, ground(x, z), z).lathe([[0.4, -0.2], [0.46, 0.1], [0.52, 0.5], [0.56, 0.54], [0.56, 0.62], [0.46, 0.62], [0, 0.56]], small ? 8 : 14, POT)
    s.stand(0, 0, 0)
  },
  leafy(s, ground) {
    for (const line of GREEN) hedge(s, line, (x, z) => ground(x, z) - 0.05, 0.95, 1.85, LAUREL, { step: small ? 1.8 : 0.7 })
    for (const [x, z] of BUSHES) clipped(s, x, z, ground(x, z) + 0.5, [[0.12, 0], [0.5, 0.14], [0.66, 0.5], [0.6, 0.88], [0.36, 1.14], [0.01, 1.22]], LAUREL, { n: small ? 9 : 18 })
  },
}
/** The glow about its lanterns. */
export const glowing = (ground: Ground): Thing['halos'] => LANTERNS.map(([x, z]) => ({ x, y: ground(x, z) + HIGH - 0.95, z, r: 0.7, tone: [0.8, 0.62, 0.42] }))
