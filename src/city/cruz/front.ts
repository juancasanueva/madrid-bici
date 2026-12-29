/** The walls of the old palace, from 1629: brick between corners of granite, two floors of windows, a tower at either end of the front; plainer sides that go down with their streets. */
import { small } from '../../core/small'
import { holed } from '../villa/brickwork'
import { LEAD } from '../villa/plan'
import { quad } from '../cortes/plan'
import { run } from '../espana/mould'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { at, BACK, BRIDGE, HALF, HOUSE, TOWER } from './places'
import { BAND, BASE, belts, BRICK, cellar, DEEP, EAVES, GRANITE, light, on, own, SILL, SMOOTH, SOCLE, stones, strip, wall, type Light, type Wall } from './plan'
import { WIDE } from './portal'

type Ground = (x: number, z: number) => number
/** The windows of the front to one side of the door: three, and that of the tower, which is wider; those of a side, metres from its corner on the square. */
export const AXES = [10, 15.05, 19.8, 26.7], SIDE = [4.45, 11, 15.9, 20.8, 25.7, 30.6], TALL = 0.875, GREAT = 1.02
/** Feet and heads of the windows of both floors. */
export const LOW = [0.42, 3.9] as const, HIGH = [6.75, 10.4] as const
/** The pipes that lead the rain down, across from the middle of the front, and along the sides. */
const PIPES = [7.86, HALF - TOWER], SPOUTS = [9.35, 28.2]

/** A wall of brick over granite with its windows; socle: up to where granite goes at a place. */
function storeys(s: Shape, { long, lower, upper, low, seed, socle = () => SILL, half = () => TALL }: Wall, above: Light, cuts: number[] = []) {
  const all = [...lower.map((c) => [c - half(c), c + half(c), LOW[0], LOW[1]]), ...upper.map((c) => [c - half(c), c + half(c), HIGH[0], HIGH[1]])], edges = [0, ...cuts, long]
  const vents = lower.filter((c) => low(c) < -0.55).map((c) => [c - 0.62, c + 0.62, Math.max(low(c) + 0.22, -1.3), Math.max(low(c) + 0.22, -1.3) + 0.62])
  for (let i = 0; i + 1 < edges.length; i++) { const [a, b] = [edges[i], edges[i + 1]], v = socle((a + b) / 2); holed(s, a, b, DEEP, v, [...all, ...vents], GRANITE); holed(s, a, b, v, EAVES[0] + 0.1, all, BRICK) }
  for (const [a, b, c, d] of vents) cellar(s, (a + b) / 2, c, d, (b - a) / 2)
  for (const c of lower) light(s, c, ...LOW, own(c, seed), { half: half(c), bars: true, from: Math.max(socle(c), LOW[0]) })
  for (const c of upper) light(s, c, ...HIGH, own(c, seed + 1), { half: half(c), ...above })
}
const pipe = (s: Shape, u: number, v0: number, v1: number, w = 0.13) => { s.tube([[u, v0, w], [u, v1, w], [u, v1 + 0.25, w + 0.28]], 0.06, LEAD, 6); for (let v = v0 + 1; v < v1; v += small ? 5 : 2.4) s.box(u - 0.09, v, 0, u + 0.09, v + 0.06, w + 0.08, LEAD, 'k') }

export function body(s: Shape, ground: Ground) {
  const low = (u: number, w: number) => ground(...at(u, w)) - BASE
  // The front, from its left corner to the door and from there to the right one.
  for (const e of [-1, 1]) {
    const near = WIDE - 0.1, long = HALF - near; on(s, e < 0 ? -HALF : near, 0)
    const mine = AXES.map((u) => (e < 0 ? HALF - u : u - near)), edge = e < 0 ? TOWER : long - TOWER
    storeys(s, { long, lower: mine, upper: mine, low: (u) => low((e < 0 ? -HALF : near) + u, 0.6), seed: e * 7, socle: () => SOCLE, half: (c) => (Math.abs(c - mine[3]) < 0.1 ? GREAT : TALL) }, { rail: 'balcony' })
    // Corner stones at the end of the front and to both sides of the pipe where the tower ends.
    for (const [v0, v1] of [[SOCLE, BAND[0]], [BAND[1], EAVES[0]]]) { stones(s, e < 0 ? 0 : long, v0, v1, e < 0 ? -1 : 1); stones(s, edge, v0, v1, -1, 0.8); stones(s, edge, v0, v1, 1, 0.8) }
    for (const u of PIPES) pipe(s, e < 0 ? HALF - u : u - near, -0.6, EAVES[0] - 0.05)
  }
  // The two sides: granite only over the cellar, but under the tower as high as on the front.
  for (const e of [1, -1]) {
    const [a, b] = e > 0 ? [HOUSE[1], HOUSE[2]] : [HOUSE[3], HOUSE[0]], long = wall(s, a, b), from = (d: number) => (e > 0 ? d : long - d), windows = SIDE.map(from).sort((p, q) => p - q)
    storeys(s, { long, lower: windows, upper: windows, low: (u) => low(e * (HALF + 0.6), -from(u)), seed: e * 13, socle: (u) => (from(u) < TOWER ? SOCLE : SILL) }, { rail: 'flush' }, [from(TOWER)])
    for (const [v0, v1] of [[0, BAND[0]], [BAND[1], EAVES[0]]]) for (const [u, k] of [[0, -1], [long, 1]] as const) stones(s, u, Math.max(v0, from(u) < 1 ? SOCLE : SILL), v1, k)
    for (const d of SPOUTS) pipe(s, from(d), -3, EAVES[0] - 0.05)
  }
  // The back, on the lane: the bridge to the younger house goes out from it.
  const long = wall(s, HOUSE[2], HOUSE[3]), back = Array.from({ length: 11 }, (_, i) => 3 + (i * (long - 6)) / 10), clear = back.filter((u) => HALF - u < BRIDGE[0] - 1 || HALF - u > BRIDGE[1] + 1)
  storeys(s, { long, lower: clear, upper: clear, low: (u) => low(HALF - u, BACK - 0.6), seed: 29 }, { rail: 'flush', arch: false }); for (const [v0, v1] of [[SILL, BAND[0]], [BAND[1], EAVES[0]]]) for (const [u, k] of [[0, -1], [long, 1]] as const) stones(s, u, v0, v1, k)
  // What goes round it, from the right side of the door to the left one.
  on(s, 0, 0); const line: Spot[] = [[WIDE - 0.05, 0], HOUSE[1], HOUSE[2], HOUSE[3], HOUSE[0], [-WIDE + 0.05, 0]]; belts(s, line, false)
  const foot: Spot[] = [[HALF, -TOWER], HOUSE[2], HOUSE[3], [-HALF, -TOWER]]; run(s, foot, [[0.06, DEEP], [0.06, SILL - 0.12]], GRANITE, false); run(s, foot, [[0.06, SILL - 0.12], [0.1, SILL - 0.08], [0.1, SILL], [0, SILL + 0.03]], SMOOTH, false)
  // The name of the square, white on blue, beside the door.
  s.box(-8.95, 3.2, 0, -8.35, 3.72, 0.03, SMOOTH, 'k')
  // Behind the middle of the gable the wall goes on.
  quad(s, -WIDE, WIDE, 12, EAVES[0] + 0.1, 0, BRICK); run(s, [[-WIDE, 0], [WIDE, 0]], strip([EAVES[0], EAVES[1]], 0.2), SMOOTH, false)
}
