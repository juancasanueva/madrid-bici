/** The walls that hold the Jardines de Sabatini between the street above and the one below, and the court of the palace beside them: brick between piers of granite, a coping on top, and iron along the Calle de Bailén. */
import { small } from '../../core/small'
import { scrolls } from '../armeria/iron'
import type { P3, Paint, Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { at, CORNER, COURT, FRONT, GARDEN, GATE, LEVEL, RAMP, SQUARE, TERRACE } from './places'
import { BLOCKS, BRICK, GRANITE, here, IRON, kept, PALE, rail } from './stone'

type Ground = (x: number, z: number) => number
/** A height over the gardens so many metres along a wall. */
type High = (d: number) => number
export interface Wall { /** Where its two sides stand; a side that nobody sees is left out. */ front?: High; back?: High; top: High; thick?: number; bay?: number; /** Where its bays end, instead of all alike. */ cuts?: number[]; stone?: boolean }

export const long = (a: Spot, b: Spot) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** A wall from place to place, its front to the right of the way: a foot of granite, brick between flat piers, a coping. All its lines may climb. */
export function wall(s: Shape, a: Spot, b: Spot, { front, back, top, thick = 0.5, bay = 5.4, cuts, stone = false }: Wall) {
  const l = long(a, b), n = cuts ? cuts.length - 1 : Math.max(1, Math.round(l / bay)), field = stone ? BLOCKS : BRICK
  here(s, a[0], a[1], LEVEL, Math.atan2(b[1] - a[1], b[0] - a[0]))
  for (let i = 0; i < n; i++) {
    const x0 = cuts ? cuts[i] : (l * i) / n, x1 = cuts ? cuts[i + 1] : (l * (i + 1)) / n, slope = (f: High, u: number) => f(x0) + ((f(x1) - f(x0)) * (u - x0)) / (x1 - x0)
    const quad = (u0: number, u1: number, low: High, high: High, w: number, what: Paint, behind: boolean) => {
      if (Math.max(high(u0) - low(u0), high(u1) - low(u1)) < 0.02) return
      const p: P3[] = [[u0, Math.min(low(u0), high(u0)), w], [u1, Math.min(low(u1), high(u1)), w], [u1, high(u1), w], [u0, high(u0), w]]; s.flat(behind ? p.reverse() : p, what)
    }
    const t = (u: number) => slope(top, u), half = Math.min(0.48, (x1 - x0) * 0.16)
    for (const [f, e, base] of [[front, 1, 0], [back, -1, -thick]] as const) {
      if (!f) continue
      const w = (d: number) => base + e * d, foot = (u: number) => slope(f, u) - 0.35, sill = (u: number) => slope(f, u) + 0.5, under = (u: number) => t(u) - 0.24, behind = e < 0
      quad(x0, x1, foot, (u) => Math.min(sill(u), under(u)), w(0.09), GRANITE, behind); 
      const ledge: P3[] = [[x0, sill(x0), w(0.09)], [x1, sill(x1), w(0.09)], [x1, sill(x1), w(0)], [x0, sill(x0), w(0)]]; s.flat(behind ? ledge.reverse() : ledge, GRANITE)
      quad(x0 + half, x1 - half, sill, under, w(0), field, behind)
      for (const [u0, u1, in_] of [[x0, x0 + half, 1], [x1 - half, x1, -1]] as const) {
        quad(u0, u1, sill, under, w(0.06), GRANITE, behind)
        const u = in_ > 0 ? u1 : u0, side: P3[] = [[u, sill(u), w(0.06)], [u, sill(u), w(0)], [u, under(u), w(0)], [u, under(u), w(0.06)]]; s.flat((in_ > 0) === (e > 0) ? side : side.reverse(), GRANITE)
      }
      // A high wall has a band of granite half way up.
      const tall = (u: number) => under(u) - sill(u)
      if (Math.min(tall(x0), tall(x1)) > 3.4) { const m = (u: number) => sill(u) + tall(u) * 0.52; quad(x0 + half, x1 - half, m, (u) => m(u) + 0.42, w(0.04), GRANITE, behind) }
    }
    // The coping lies over both sides.
    const f = 0.15, k = -thick - 0.12, c = (u: number) => t(u) - 0.24
    quad(x0, x1, c, t, f, PALE, false); quad(x0, x1, c, t, k, PALE, true); s.flat([[x0, t(x0), f], [x1, t(x1), f], [x1, t(x1), k], [x0, t(x0), k]], PALE)
    if (front) s.flat([[x0, c(x0), 0], [x1, c(x1), 0], [x1, c(x1), f], [x0, c(x0), f]], PALE)
    if (back) s.flat([[x0, c(x0), k], [x1, c(x1), k], [x1, c(x1), -thick], [x0, c(x0), -thick]], PALE)
  }
}
/** A pillar where a wall turns or ends, over the place itself; the wall lies behind its front. */
export function pier(s: Shape, [u, w]: Spot, foot: number, top: number, half = 0.44, turn = 0, what = GRANITE) {
  here(s, u, w, LEVEL, turn); s.box(-half, foot - 0.35, -half, half, top, half, what, 'tb').box(-half - 0.09, top, -half - 0.09, half + 0.09, top + 0.2, half + 0.09, PALE).box(-half * 0.72, top + 0.2, -half * 0.72, half * 0.72, top + 0.3, half * 0.72, PALE, 'b')
}
/** Iron on a low wall, over the same way: bars between two rails, and every few metres a scroll that holds it from behind. */
export function iron(s: Shape, a: Spot, b: Spot, foot: High, off = -0.25, high = 0.98) {
  const l = long(a, b), many = Math.max(1, Math.round(l / 2.7)), y = (u: number) => foot(0) + ((foot(l) - foot(0)) * u) / l
  here(s, a[0], a[1], LEVEL, Math.atan2(b[1] - a[1], b[0] - a[0]))
  for (const v of [0.1, high - 0.16, high]) s.bar([0, y(0) + v, off], [l, y(l) + v, off], v === high ? 0.05 : 0.03, v === high ? 0.03 : 0.02, IRON, [0, 0, 1], true)
  for (let i = 0; i <= many; i++) {
    const u = (l * i) / many; s.box(u - 0.025, y(u), off - 0.025, u + 0.025, y(u) + high + 0.05, off + 0.025, IRON, 'b')
    if (!small && i < many) scrolls(s, u + l / many / 2, y(u + l / many / 2) + high - 0.02, 0.5, 0.13, off, IRON, true)
    const n = i === many ? 0 : Math.round(l / many / (small ? 0.34 : 0.15)); for (let k = 1; k < n; k++) { const x = u + (l / many) * (k / n); s.box(x - 0.008, y(x) + 0.1, off - 0.008, x + 0.008, y(x) + high - 0.16, off + 0.008, IRON, 'tb') }
  }
}

/** How high the pavement lies over the gardens, so far to the left of a wall or, less than nothing, to its right. */
export const beside = (ground: Ground, a: Spot, b: Spot, off: number): High => { const l = long(a, b), du = (b[0] - a[0]) / l, dw = (b[1] - a[1]) / l; return (d) => ground(...at(a[0] + du * d + dw * off, a[1] + dw * d - du * off)) - LEVEL }

/** The wall under the Calle de Bailén, from the north to the south. */
export const STREET: Spot[] = [GARDEN[12], GARDEN[13], [77.38, -8.4], GARDEN[14], [77.56, 10.6], GARDEN[15], GARDEN[16], [77.77, 58], [77.83, 74], COURT[2]]
/** Over the garden, over the street, in the north where the ground climbs to it, and the pieces of wall along the square. */
const BELOW: Spot[] = [CORNER[3], [-53.2, -81.4], [-63.2, -70.9], CORNER[2], CORNER[1], CORNER[0], [-71.33, -20], [-70.8, 0], [-70.2, 21.5], GARDEN[18], COURT[0], COURT[8], COURT[7], COURT[6], COURT[5], COURT[4], COURT[3]]
const UP = SQUARE - LEVEL, DECK = TERRACE - LEVEL
export const LEDGES: [Spot, Spot][] = [[[-71.9, -40], [RAMP.west, -40]], [[RAMP.east, -40], [-31.3, -40]], [[-14.3, -40], [15.4, -40]], [[31.3, -40], [46.7, -40.15]], [[46.7, -40.15], GARDEN[10]]]
const NORTH: Spot[] = [GARDEN[10], GARDEN[11], GARDEN[12]]
const SIDES: [Spot, Spot][] = [[[RAMP.west, RAMP.foot], [RAMP.west, RAMP.head]], [[RAMP.east, RAMP.head], [RAMP.east, RAMP.foot]]]
/** How far the terrace reaches to the south beside the palace. */
const SOUTH = 108

export const walls: Thing = {
  name: 'walls of the gardens', holes: [], room: [], lamps: [],
  posts: [
    ...kept(STREET.map(([u, w]): Spot => [u + 0.3, w]), 0.5), ...kept(BELOW.map(([u, w], i): Spot => [u + (i < 3 ? 0.4 : 0.35), w + (i < 3 ? 0.4 : 0)]), 0.45), ...kept([COURT[3], [FRONT.west, FRONT.w]], 0.45),
    ...SIDES.flatMap((l) => kept(l.map(([u, w]): Spot => [u + (u < -65 ? -0.25 : 0.25), w]), 0.4)),
    ...LEDGES.flatMap((l) => kept(l.map(([u, w]): Spot => [u, w - 0.3]), 0.4)), ...kept(NORTH.map(([u, w]): Spot => [u, w - 0.3]), 0.45), ...kept([[COURT[2][0], FRONT.w + 0.25], [FRONT.east + 0.3, FRONT.w + 0.25], [FRONT.east + 0.3, SOUTH], [64.5, SOUTH]], 0.45), ...kept([[FRONT.west - 0.2, FRONT.w], [FRONT.west - 0.2, SOUTH], [-66, SOUTH]], 0.45),
  ],
  build(s, ground) {
    const zero: High = () => 0
    for (let i = 0; i + 1 < STREET.length; i++) {
      const [a, b] = [STREET[i], STREET[i + 1]], street = beside(ground, a, b, 1.3), top = (d: number) => street(d) + 0.36
      // The stairs lie before it, see bailen.ts.
      const parts: [Spot, Spot][] = a[1] < GATE.from && b[1] > GATE.from ? [[a, [a[0], GATE.from]]] : a[1] < GATE.to && b[1] > GATE.to ? [[[b[0], GATE.to], b]] : [[a, b]]
      for (const [p, q] of parts) { const o = p[1] - a[1]; wall(s, p, q, { front: zero, back: (d) => street(d + o), top: (d) => top(d + o) }); iron(s, p, q, (d) => top(d + o)) }
      if (i) pier(s, [a[0] + 0.25, a[1]], 0, top(0) + 0.8, 0.42)
    }
    for (let i = 0; i + 1 < BELOW.length; i++) {
      const [a, b] = [BELOW[i], BELOW[i + 1]], floor = i < 5 ? UP : 0
      wall(s, a, b, { front: beside(ground, a, b, -0.9), back: () => floor, top: () => floor + 0.92 })
      if (i && i !== 5 && i !== 10) pier(s, [a[0] + 0.2, a[1]], Math.min(beside(ground, a, b, -0.9)(0), 0), floor + 0.95, 0.42, i < 4 ? 0.75 : 0)
    }
    // The way round the court ends over the slope to the river.
    { const a = COURT[3], b: Spot = [FRONT.west, FRONT.w], out = beside(ground, a, b, -0.9); wall(s, a, b, { front: out, back: zero, top: (d) => Math.max(0.92, out(d) + 0.6) }); pier(s, a, out(0), 1, 0.45) }
    for (const [a, b] of LEDGES) { const up = beside(ground, a, b, 1); wall(s, a, b, { front: zero, back: up, top: (d) => Math.max(up(d), UP) + 0.46, bay: 4.6 }) }
    // Beside the way down, its floor on one side and the square on the other.
    for (const [a, b] of SIDES) { const l = long(a, b), down: High = (d) => UP * Math.min(1, (a[1] < b[1] ? l - d : d) / l); wall(s, a, b, { front: down, back: () => UP, top: () => UP + 0.95, bay: 4.6 }); pier(s, a[1] > b[1] ? a : b, 0, UP + 1, 0.4) }
    for (let i = 0; i + 1 < NORTH.length; i++) { const [a, b] = [NORTH[i], NORTH[i + 1]], up = beside(ground, a, b, 1); wall(s, a, b, { front: zero, back: up, top: (d) => up(d) + 0.8 }); pier(s, [a[0], a[1] - 0.2], 0, up(0) + 1, 0.42) }
    // About the terrace of the palace: over the slope in the west, under the square in the east.
    { const a: Spot = [FRONT.west, FRONT.w], b: Spot = [FRONT.west, SOUTH], c: Spot = [-65.4, SOUTH]; for (const [p, q] of [[a, b], [b, c]]) { wall(s, p, q, { front: beside(ground, p, q, -0.9), top: () => DECK + 0.02, stone: true }); rail(s, [0.3, DECK], [long(p, q) - 0.3, DECK], -0.2, PALE, 1, small ? 0.6 : 0.36) } pier(s, [a[0] + 0.2, a[1] + 0.2], 0, DECK + 1.05, 0.3, 0, PALE); pier(s, [b[0] + 0.2, b[1] - 0.2], 0, DECK + 1.05, 0.3, 0, PALE) }
    { const a = COURT[2], b: Spot = [FRONT.east, FRONT.w], c: Spot = [FRONT.east, SOUTH], d: Spot = [63.6, SOUTH]
      for (const [p, q, foot] of [[a, b, 0], [b, c, DECK]] as [Spot, Spot, number][]) { const [m, n] = foot ? [p, q] : [q, p]; if (foot) { const up = beside(ground, m, n, 1.3); wall(s, m, n, { front: () => foot, back: up, top: (t) => up(t) + 0.36, stone: true }); iron(s, m, n, (t) => up(t) + 0.36) } else { const up = beside(ground, p, q, 1.3); wall(s, p, q, { front: () => foot, back: up, top: (t) => up(t) + 0.36, stone: true }); iron(s, p, q, (t) => up(t) + 0.36) } }
      const up = beside(ground, c, d, 1.3); wall(s, c, d, { front: () => DECK, back: up, top: (t) => up(t) + 0.36, stone: true }); iron(s, c, d, (t) => up(t) + 0.36)
      for (const p of [b, c]) pier(s, [p[0] + 0.25, p[1] + (p === b ? 0.25 : -0.05)], 0, beside(ground, b, c, 1.3)(p === b ? 1 : SOUTH - FRONT.w) + 1.1, 0.42) }
    s.stand(0, 0, 0)
  },
}
