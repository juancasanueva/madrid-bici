/** What lies behind the fronts of the Palacio de la Prensa: storeys drawn back over the wing, the core beside the tower, the hall of the cinema with its round end, the roofs. */
import { small } from '../../core/small'
import { teeth } from '../cortes/plan'
import { lid } from '../espana/mould'
import { pierced } from '../jeronimos/gothic'
import { ring } from '../mayor/arcades'
import { plain, reveal } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { BACK, HALL, HEIGHTS, HIGH, laid, NORTH, REAR, STEP } from './places'
import { arched, balusters, block, both, BRICK, COURSES, CREAM, DEEP, fine, glazed, INK, light, moulding, on, own, PLASTER, quad, ROOF, STEEL, wall, ZINC } from './plan'
import { shield } from './shield'
import { rear, strings, upper } from './tower'
import { RAILING } from './wing'

/** A storey over the wing: windows between piers of brick, a cornice, balusters. */
function attic(s: Shape, long: number, v0: number, v1: number, seed: number) {
  const n = Math.max(1, Math.round(long / 3.1)), d = long / n, holes = Array.from({ length: n }, (_, i) => [(i + 0.5) * d - 0.92, (i + 0.5) * d + 0.92, v0 + 1.7, v1 - 2]); plain(s, 0, long, v0, v1 - 1.1, holes, CREAM)
  holes.forEach((h, i) => { reveal(s, h, 0, 0.24, PLASTER); light(s, (h[0] + h[1]) / 2, 0.92, h[2], h[3], -0.2, seed + i); block(s, h[0] - 0.1, h[1] + 0.1, h[2] - 0.12, h[2], 0.1) }); for (let i = 0; i <= n; i++) { const a = Math.max(0, i * d - 0.42), b = Math.min(long, i * d + 0.42); block(s, a, b, v0, v1 - 1.35, 0.14, BRICK, 'ktb'); block(s, a - 0.02, b + 0.02, v1 - 1.35, v1 - 1.05, 0.18, CREAM, 'k') }
  moulding(s, 0, long, [[0, v1 - 1.1], [0.2, v1 - 1.05], [0.2, v1 - 0.95], [0.36, v1 - 0.84], [0.36, v1 - 0.74], [-0.3, v1 - 0.7]], CREAM, 0, 0, ''); for (let i = 0; i < n; i++) balusters(s, i * d + 0.24, (i + 1) * d - 0.24, v1 - 0.72, 0, 0.72, CREAM); for (let i = 0; i <= n; i++) block(s, Math.max(0, i * d - 0.24), Math.min(long, i * d + 0.24), v1 - 0.72, v1 + 0.1, 0.16, CREAM, 'b', -0.2)
}
/** A long side of the hall: brick between flat pillars of stone, an arch in each, doors of the cinema under them. */
function side(s: Shape, long: number, low: (u: number) => number, seed: number) {
  const top = HEIGHTS.hall, n = Math.round(long / 4.15), d = long / n, base = 4.5, foot = Math.min(low(0), low(long)) - 0.8, open: number[][] = [], bows = Array.from({ length: n }, (_, i) => ({ c: (i + 0.5) * d, foot: 6.4, from: 10.3, r: 0.95, rise: 0.95 }))
  for (let i = 0; i < n; i++) { const c = (i + 0.5) * d, g = Math.max(low(c - 1.2), low(c + 1.2)); open.push(i % 3 === 1 ? [c - 1.25, c + 1.25, g + 0.04, 3] : [c - 0.8, c + 0.8, g + 1.35, 3.1]) }
  plain(s, 0, long, foot, base, open, COURSES); open.forEach((h, i) => { reveal(s, h, 0, 0.3, PLASTER); if (i % 3 === 1) { glazed(s, h, -0.26, own(seed + i), 4, [0.78], 0.07, INK); block(s, h[0] - 0.2, h[1] + 0.2, h[3] + 0.1, h[3] + 0.3, 0.9, STEEL) } else { glazed(s, h, -0.26, own(seed + i), 2, [0.6], 0.05, STEEL); block(s, h[0] - 0.12, h[1] + 0.12, h[2] - 0.12, h[2], 0.09) } })
  moulding(s, 0, long, [[0, base], [0.12, base + 0.04], [0.12, base + 0.18], [0.24, base + 0.28], [0.24, base + 0.38], [0, base + 0.46]], CREAM, 0, 0, '')
  pierced(s, 0, long, base, top - 2.1, bows, BRICK, 0.3, PLASTER); bows.forEach((h, i) => { arched(s, h, -0.24, seed + 30 + i, [-0.34, 0.34]); ring(s, h.c, h.r, h.from, 0.24, 0, 0.07, CREAM, fine(14)); both((e) => block(s, h.c + e * h.r, h.c + e * (h.r + 0.24), h.foot, h.from, 0.07, CREAM, 'ktb')); block(s, h.c - 1.3, h.c + 1.3, h.foot - 0.16, h.foot, 0.14); if (!small) { quad(s, h.c - 1.15, h.c + 1.15, 12.05, 13.45, 0.006, DEEP); block(s, h.c - 0.3, h.c + 0.3, 12.5, 13, 0.08) } })
  for (let i = 0; i <= n; i++) { const a = Math.max(0, i * d - 0.36), b = Math.min(long, i * d + 0.36); block(s, a, b, base + 0.4, top - 2.5, 0.16, CREAM, 'ktb'); block(s, a - 0.06, b + 0.06, top - 2.5, top - 2.1, 0.22, CREAM, 'k') }
  crest(s, 0, long)
}
function crest(s: Shape, u0: number, u1: number) { const top = HEIGHTS.hall; moulding(s, u0, u1, [[0, top - 2.1], [0.14, top - 2.06], [0.14, top - 1.6], [0.24, top - 1.5], [0.24, top - 1.36], [0.5, top - 1.16], [0.54, top - 1], [0.1, top - 0.94], [0.1, top - 0.12], [0.18, top - 0.08], [0.18, top], [-0.3, top]], CREAM, 0, 0, ''); if (!small) teeth(s, u0, u1, top - 1.52, top - 1.38, 0.2, 0.42, 0.32, CREAM) }
/** Its round end, all of stone: a door on the corner, the shield high over it. */
export function end(s: Shape, half: number, low: number) {
  const top = HEIGHTS.hall, door = { c: 0, foot: low + 0.04, from: 2.5, r: 1.05, rise: 1.05 }; pierced(s, -half, half, low - 0.8, 4.5, [door], COURSES, 0.35, PLASTER); arched(s, door, -0.3, 977, [0], INK); ring(s, 0, 1.05, 2.5, 0.22, 0, 0.07, CREAM, fine(16)); moulding(s, -half, half, [[0, 4.5], [0.12, 4.54], [0.12, 4.68], [0.24, 4.78], [0.24, 4.88], [0, 4.96]], CREAM, 0, 0, '')
  const holes = [-2.35, 0, 2.35].filter((c) => Math.abs(c) < half - 0.9).map((c) => ({ c, foot: 5.9, from: 7.9, r: 0.72, rise: 0.72 })); pierced(s, -half, half, 4.5, top - 2.1, holes, CREAM, 0.3, PLASTER); holes.forEach((h, i) => { arched(s, h, -0.24, 981 + i, [0]); block(s, h.c - 0.95, h.c + 0.95, h.foot - 0.14, h.foot, 0.12) }); moulding(s, -half, half, [[0, 9.3], [0.1, 9.34], [0.1, 9.46], [0, 9.5]], CREAM, 0, 0, ''); shield(s, 0, 11.8, 0, 1.55); crest(s, -half, half)
}

/** All of it. low: how the ground lies at a place of the map, over the pavement before the tower. */
export function behind(s: Shape, low: (p: Spot) => number, turn: { from: Spot; to: Spot }) {
  const { hall, wing, step, core, tower } = HEIGHTS, inner: Spot[] = [[-290.1, -290.6], [-285.5, -286.4], [-277, -279.8]], under = (a: Spot, b: Spot) => (u: number) => { const l = laid(a, b).half * 2; return low([a[0] + ((b[0] - a[0]) * u) / l, a[1] + ((b[1] - a[1]) * u) / l]) }
  // The hall: both long sides, down to the street.
  side(s, wall(s, HALL[0], turn.from), under(HALL[0], turn.from), 800); side(s, wall(s, turn.to, NORTH), under(turn.to, NORTH), 850)
  // The back of the wing and of the storeys on it.
  const row = [NORTH, ...inner]; for (let i = 0; i + 1 < row.length; i++) rear(s, wall(s, row[i], row[i + 1]), hall - 0.4, i ? step : wing, 700 + i * 40)
  attic(s, wall(s, STEP[0], STEP[1]), RAILING - 1, step, 610); attic(s, wall(s, STEP[1], STEP[2]), RAILING - 1, step, 620); rear(s, wall(s, [-290.1, -290.6], [-294.5, -296.1]), wing - 0.6, step, 630); rear(s, wall(s, [-294.5, -296.1], STEP[0]), wing - 0.6, step, 640)
  // The core.
  const heart: Spot[] = [[-277, -279.8], [-285.5, -286.4], [-289.9, -281.4], [-288.7, -276]]; for (let i = 0; i + 1 < heart.length; i++) rear(s, wall(s, heart[i], heart[i + 1]), step - 0.6, core, 650 + i * 12, 2.7)
  // The tower towards the wing, over its roof, and at its back.
  return { side: low, roofs: () => roofs(s), high: (from: Spot) => { const long = laid(HIGH[0], from).half * 2; wall(s, HIGH[0], from); s.stand(...([...middle(HIGH[0], from)] as [number, number, number, number])); const h = long / 2; plain(s, -h, h, wing - 1, 40.2, [], BRICK); for (const c of [-2.4, 0, 2.4]) { const q = [c - 0.6, c + 0.6, 37.3, 39.3]; block(s, q[0] - 0.14, q[1] + 0.14, q[2] - 0.14, q[3] + 0.14, 0.05); light(s, c, 0.6, q[2], q[3], 0.055, 570 + Math.round(c), 2) } strings(s, -h, h); upper(s, h, 0.82, 580) }, last: () => { const line = [BACK, ...REAR, HIGH[0]]; for (let i = 1; i + 1 < line.length; i++) rear(s, wall(s, line[i], line[i + 1]), i === 3 ? core - 0.5 : hall - 0.4, tower, 500 + i * 60, 2.9) } }
}
const middle = (a: Spot, b: Spot) => { const m = laid(a, b); return [m.x, 17.2, m.z, m.turn] }
/** Flat roofs with what stands on them: huts of the lifts, machines, a mast. */
function roofs(s: Shape) {
  const { hall, wing, step, core, tower } = HEIGHTS; on(s, 0, 0)
  lid(s, [[-277, -279.8], [-268.6, -279.1], [-268.3, -283.8], [-265.9, -317], [-267.9, -319.6], [-270.8, -319.4], [-296.9, -299.1], [-290.1, -290.6], [-285.5, -286.4]], hall - 0.6, ROOF); lid(s, [[-311.4, -287.1], [-288.6, -267.1], [-284, -266.7], [-277, -279.8], [-285.5, -286.4], [-290.1, -290.6], [-296.9, -299.1], [-311.2, -287.9]], wing - 1.1, ROOF)
  lid(s, [[-305.3, -287], [-289.1, -273.2], [-277, -279.8], [-285.5, -286.4], [-290.1, -290.6], [-294.5, -296.1], [-300, -291.9]], step - 0.75, ROOF); lid(s, [[-288.7, -276], [-281.5, -276], [-277, -279.8], [-285.5, -286.4], [-289.9, -281.4]], core - 0.05, ROOF); lid(s, [[-289.4, -278.2], [-289.4, -267.2], [-270, -265.6], [-268.7, -284.6], [-276.5, -284.4], [-277, -279.6]], tower - 1.25, ROOF)
  // Long skylights on the hall, boxes of the machines.
  for (const [x, z, a, b, v, h, t] of [[-279, -300, 6, 2.4, hall - 0.6, 1.5, 0.92], [-272, -300, 1.6, 6, hall - 0.6, 1.1, 0], [-284, -296, 1.5, 1.5, hall - 0.6, 1.8, 0.92], [-297, -284.5, 2.4, 1, step - 0.75, 1.5, 0.7], [-284.5, -282, 2.2, 1.6, core - 0.05, 1.9, 0], [-279, -274, 3, 2.2, tower - 1.25, 2.6, 0.08]] as const) { on(s, x, z, -t); s.box(-a, v, -b, a, v + h, b, h > 2 ? BRICK : ZINC, 'b').box(-a - 0.08, v + h, -b - 0.08, a + 0.08, v + h + 0.1, b + 0.08, h > 2 ? CREAM : ZINC, 'b') }
  on(s, -274, -272); s.lathe([[0.07, tower - 1.25], [0.05, tower + 3], [0.02, tower + 6.5]], 6, STEEL); for (const v of [3.4, 4.2, 5]) s.bar([-0.7, tower + v, 0], [0.7, tower + v, 0], 0.03, 0.03, STEEL)
}
