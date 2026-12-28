/** The northern front, towards the monument to Goya: the two arms of the block, between them a porch with two Ionic columns high over the street, a terrace before it on a storey with three doors, and a double flight of stairs with railings of iron. */
import { small } from '../../../core/small'
import { bent, jambs, overhead } from '../../cibeles/bank/plan'
import { eye, rounded } from '../../espana/houses/plan'
import { glazed, ledge } from '../../oriente/opera/plan'
import type { P3, Paint, Shape } from '../../shape'
import type { Spot } from '../../thing'
import { attic, barred, BLACK, BRICK, carve, cast, cornice, DARK, dragged, EAST, EAVES, FLOOR, FOOT, FRIEZE, IRON, LEAD, lettered, moulding, NORTH, NORTHWARD, on, own, PALE, pane, plain, reveal, SASH, SHADED, shaft, side, SMOOTH, STONE, teeth, TABLET, WEST, WOOD, type Form } from './plan'

/** Each arm of the block; how deep the porch lies between them; from its plane on outwards: the block's front, the edge of the terrace, the foot of the stairs. */
export const ARM = 13.3, DEPTH = 4.1, PLANE = NORTH.u0 + DEPTH, EDGE = 9.6, FOOTING = 13.3
const WIDE = NORTH.w1 - NORTH.w0 - 2 * ARM, C = WIDE / 2, HALL = 5
/** From the middle: half the terrace, the end of the upper flight, of the lower one, of the landing; how high the landing lies. */
export const STAIRS = { terrace: 6.95, turn: 13, flight: 16.5, end: 19, landing: 3.62 } as const
const ENTABLATURE: Form = [[0, FRIEZE], [0, 15.12], [0.04, 15.14], [0.04, 15.4], [0.12, 15.46], [0, 15.5], [0, 16.3], [0.08, 16.34], [0.08, 16.52], [0.2, 16.58], [0.7, 16.62], [0.72, 16.88], [0.8, 16.94], [0.92, 17.3], [0.92, EAVES], [-2.6, EAVES + 0.1]]

/** The granite bays beside the porch: a barred window under an arch, a square one over it. */
function bay(s: Shape, u0: number, u1: number, ground: number, seed: number) {
  const c = (u0 + u1) / 2, r = 0.66, from = 7.75, spring = 10.55, top = [c - 0.62, c + 0.62, 13.0, 14.25]
  plain(s, u0, c - r, ground - 0.5, 12.1, [], STONE); plain(s, c + r, u1, ground - 0.5, 12.1, [], STONE); plain(s, c - r, c + r, ground - 0.5, from, [], STONE); overhead(s, bent(c, r, spring, r, small ? 6 : 14), 12.1, 0, 0.35, STONE, [[0, 0], [0, 0.06], [0.24, 0.08], [0.24, 0]], SMOOTH); jambs(s, [c - r, c + r, from, spring], 0, 0.35, SMOOTH); rounded(s, c, from, spring, r, -0.35, own(seed, 1), SASH, 4); barred(s, [c - r, c + r, from, spring + r * 0.6], -0.12, 0.14)
  s.box(c - r - 0.3, from - 0.2, 0, c + r + 0.3, from, 0.14, SMOOTH, 'k'); for (const e of [-1, 1]) s.box(c + e * (r + 0.12) - 0.12, from, 0, c + e * (r + 0.12) + 0.12, spring, 0.07, SMOOTH, 'ktb')
  plain(s, u0, u1, 12.1, FRIEZE + 0.05, [top], STONE); reveal(s, top, 0, 0.3, SMOOTH); pane(s, top, -0.3, own(seed, 2)); barred(s, top, -0.1, 0.15, [0.5]); dragged(s, [[top[0], top[2]], [top[0], top[3]], [top[1], top[3]], [top[1], top[2]], [top[0], top[2]]], [[0, 0], [0, 0.05], [0.16, 0.05], [0.16, 0]], SMOOTH, false)
  moulding(s, u0, u1, [[0, 12.02], [0.06, 12.04], [0.06, 12.34], [0.14, 12.4], [0.18, 12.54], [0, 12.6]], SMOOTH, 0, 0, '')
}
/** The room behind the columns: the great door under a fan of iron, two vases in niches, tablets, a ceiling. */
function hall(s: Shape, a: number, b: number) {
  const w = -HALL, r = 1.2, spring = 10.6, niches = [-3.1, 3.1].map((d) => C + d), slits = niches.map((m) => [m - 0.75, m + 0.75, 12.55, 13.15])
  plain(s, a, C - r, FLOOR, FRIEZE, slits.slice(0, 1), SMOOTH, w); plain(s, C + r, b, FLOOR, FRIEZE, slits.slice(1), SMOOTH, w); overhead(s, bent(C, r, spring, r, small ? 7 : 18), FRIEZE, w, 0.5, SMOOTH, [[0, 0], [0, 0.1], [0.34, 0.12], [0.34, 0]], SMOOTH); jambs(s, [C - r, C + r, FLOOR, spring], w, 0.5, SMOOTH); rounded(s, C, spring - 0.05, spring, r, w - 0.4, 0.789, IRON, 9)
  s.box(C - r, spring - 0.2, w - 0.45, C + r, spring + 0.02, w - 0.2, WOOD, 'klr'); for (const e of [0, 1]) { const u = C - r + e * r; s.box(u + 0.03, FLOOR, w - 0.45, u + r - 0.03, spring - 0.2, w - 0.36, WOOD, 'k'); for (const [p, q] of [[7.1, 7.9], [8.1, 9.3], [9.5, 10.25]]) s.box(u + 0.16, p, w - 0.36, u + r - 0.16, q, w - 0.31, WOOD, 'k') }
  niches.forEach((m, i) => {
    s.box(m - 1.3, FLOOR + 0.55, w, m + 1.3, 11.4, w + 0.04, PALE, 'k'); const n = small ? 5 : 10, line = bent(m, 0.7, 9.9, 0.7, n)
    s.flat([[m + 0.7, 7.9, w + 0.045], ...line.slice().reverse().map(([u, v]): P3 => [u, v, w + 0.045]), [m - 0.7, 7.9, w + 0.045]], SHADED); dragged(s, [[m - 0.7, 7.9], ...line, [m + 0.7, 7.9]], [[0, w + 0.03], [0, w + 0.1], [0.14, w + 0.1], [0.14, w + 0.03]], PALE, false); s.box(m - 0.45, 7.7, w, m + 0.45, 7.95, w + 0.5, PALE, 'k'); carve(s, 'vase', m, 7.95, w + 0.3, 0.86)
    const h = slits[i]; reveal(s, h, w, 0.3, SMOOTH); s.flat([[h[0], h[2], w - 0.3], [h[1], h[2], w - 0.3], [h[1], h[3], w - 0.3], [h[0], h[3], w - 0.3]], DARK); barred(s, h, w - 0.05, 0.15, [0.5]); dragged(s, [[h[0], h[2]], [h[0], h[3]], [h[1], h[3]], [h[1], h[2]], [h[0], h[2]]], [[0.05, w], [0.05, w + 0.05], [0.4, w + 0.05], [0.4, w]], TABLET, false)
  })
  s.box(a, 11.7, w, C - r - 0.35, 11.95, w + 0.12, SMOOTH, 'klr').box(C + r + 0.35, 11.7, w, b, 11.95, w + 0.12, SMOOTH, 'klr')
  // The side walls with their oval stones, floor and ceiling.
  s.flat([[a, FLOOR, w], [a, FLOOR, 0], [a, FRIEZE, 0], [a, FRIEZE, w]], SMOOTH).flat([[b, FLOOR, 0], [b, FLOOR, w], [b, FRIEZE, w], [b, FRIEZE, 0]], SMOOTH)
  for (const [u, e] of [[a, 1], [b, -1]] as const) { const n = small ? 10 : 24, ring = Array.from({ length: n }, (_, i): P3 => { const t = (i / n) * Math.PI * 2; return [u + e * 0.03, 9.9 + Math.sin(t) * 1.5, w / 2 - e * Math.cos(t) * 1.1] }); s.flat(ring, PALE) }
  s.flat([[a, FLOOR, 0.6], [b, FLOOR, 0.6], [b, FLOOR, w - 0.4], [a, FLOOR, w - 0.4]], SMOOTH).flat([[a, FRIEZE, w], [b, FRIEZE, w], [b, FRIEZE, 0], [a, FRIEZE, 0]], SHADED); if (!small) for (const q of [0.25, 0.5, 0.75]) s.box(a, FRIEZE - 0.12, w * q - 0.12, b, FRIEZE, w * q + 0.12, SMOOTH, 'tlr')
}

/** On either side of the middle alike: `e` tells which. */
class Pair {
  constructor(private s: Shape, private e: number) {}
  x(d: number) { return C + this.e * d }
  box(d0: number, v0: number, w0: number, d1: number, v1: number, w1: number, what: Paint, skip = '') { const [a, b] = [this.x(d0), this.x(d1)]; this.s.box(Math.min(a, b), v0, w0, Math.max(a, b), v1, w1, what, this.e < 0 ? skip.replace(/[lr]/g, (k) => (k === 'l' ? 'r' : 'l')) : skip); return this }
  flat(points: P3[], what: Paint) { const p = points.map(([d, v, w]): P3 => [this.x(d), v, w]); this.s.flat(this.e < 0 ? p.reverse() : p, what); return this }
  bar(a: P3, b: P3, wide: number, high: number, what: Paint) { this.s.bar([this.x(a[0]), a[1], a[2]], [this.x(b[0]), b[1], b[2]], wide, high, what); return this }
}
/** A railing of iron from place to place, straight up on whatever slope. */
function rail(p: Pair, a: P3, b: P3, high = 0.95) {
  const long = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(long / (small ? 0.4 : 0.15))), at = (t: number, v: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + v, a[2] + (b[2] - a[2]) * t]
  p.bar(at(0, high), at(1, high), 0.05, 0.05, IRON).bar(at(0, 0.08), at(1, 0.08), 0.04, 0.03, IRON); if (!small) p.bar(at(0, high - 0.14), at(1, high - 0.14), 0.025, 0.02, IRON)
  for (let i = 0; i <= n; i++) { const [d, v, w] = at(i / n, 0), k = i % n ? 0.011 : 0.022; p.box(d - k, v, w - k, d + k, v + high, w + k, IRON, 'tb') }
}
function stairs(s: Shape, e: number, ground: number) {
  const p = new Pair(s, e), { terrace: T, turn, flight, end, landing: L } = STAIRS, wall = DEPTH, wide = 0.5, up = small ? 11 : 21, down = Math.round((L - ground) / (small ? 0.32 : 0.155)), low = ground - 0.8
  // The upper flight along the block, its parapet over a triangle of brick with a round hole.
  for (let i = 0; i < up; i++) { const d0 = turn - ((turn - T) * i) / up, d1 = turn - ((turn - T) * (i + 1)) / up, v0 = L + ((FLOOR - L) * i) / up, v1 = L + ((FLOOR - L) * (i + 1)) / up; p.flat([[d0, v0, EDGE - wide], [d0, v0, wall], [d0, v1, wall], [d0, v1, EDGE - wide]], SMOOTH).flat([[d1, v1, EDGE - wide], [d0, v1, EDGE - wide], [d0, v1, wall], [d1, v1, wall]], SMOOTH) }
  const top = (d: number, more = 0) => L + ((FLOOR - L) * (turn - d)) / (turn - T) + more
  p.flat([[T, low, EDGE], [turn, low, EDGE], [turn, top(turn, -0.35), EDGE], [T, top(T, -0.35), EDGE]], BRICK).flat([[T, top(T, -0.35), EDGE + 0.05], [turn, top(turn, -0.35), EDGE + 0.05], [turn, top(turn, 0.42), EDGE + 0.05], [T, top(T, 0.42), EDGE + 0.05]], SMOOTH).flat([[T, top(T, 0.42), EDGE + 0.05], [turn, top(turn, 0.42), EDGE + 0.05], [turn, top(turn, 0.42), EDGE - wide], [T, top(T, 0.42), EDGE - wide]], SMOOTH).flat([[turn, top(turn, -0.2), EDGE - wide], [T, top(T, -0.2), EDGE - wide], [T, top(T, 0.42), EDGE - wide], [turn, top(turn, 0.42), EDGE - wide]], SMOOTH).flat([[turn, top(turn, -0.35), EDGE], [T, top(T, -0.35), EDGE], [T, top(T, -0.35), EDGE + 0.05], [turn, top(turn, -0.35), EDGE + 0.05]], SMOOTH)
  if (!small) for (let i = 0; i < 26; i++) { const d = T + ((turn - T) * (i + 0.5)) / 26; p.flat([[d - 0.095, top(d - 0.095, -0.6), EDGE + 0.012], [d + 0.095, top(d + 0.095, -0.6), EDGE + 0.012], [d + 0.095, top(d + 0.095, -0.35), EDGE + 0.012], [d - 0.095, top(d - 0.095, -0.35), EDGE + 0.012]], i % 2 ? BRICK : TABLET) }
  p.box(T, low, EDGE, turn, ground + 0.45, EDGE + 0.07, STONE, 'kb'); eye(s, p.x(T + 1.9), ground + 1.55, EDGE, 0.44, 0.24, 0.05, BRICK, DARK); if (!small) for (const q of [-0.25, 0, 0.25]) s.box(p.x(T + 1.9) + q - 0.012, ground + 1.15, EDGE + 0.01, p.x(T + 1.9) + q + 0.012, ground + 1.95, EDGE + 0.03, IRON, 'ktb').box(p.x(T + 1.9) - 0.4, ground + 1.55 + q - 0.012, EDGE + 0.01, p.x(T + 1.9) + 0.4, ground + 1.55 + q + 0.012, EDGE + 0.03, IRON, 'klr')
  rail(p, [T + 0.1, top(T + 0.1, 0.42), EDGE - 0.22], [turn - 0.35, top(turn - 0.35, 0.42), EDGE - 0.22], 0.85)
  // The landing at the corner: brick below, a railing on it.
  p.flat([[turn, L, EDGE], [end, L, EDGE], [end, L, wall], [turn, L, wall]], SMOOTH).flat([[flight, low, EDGE], [end, low, EDGE], [end, L - 0.2, EDGE], [flight, L - 0.2, EDGE]], BRICK).flat([[end, low, EDGE], [end, low, wall], [end, L - 0.2, wall], [end, L - 0.2, EDGE]], BRICK)
  p.box(flight, L - 0.25, wall, end + 0.08, L + 0.42, EDGE + 0.08, SMOOTH, 'kt'); p.box(flight, L + 0.4, EDGE - 0.4, end + 0.08, L + 0.42, EDGE + 0.08, SMOOTH, 'k').box(end - 0.4, L + 0.4, wall, end + 0.08, L + 0.42, EDGE - 0.4, SMOOTH, 'k').box(flight, L, wall + 0.05, end - 0.4, L + 0.02, EDGE - 0.4, SMOOTH, 'b').box(flight, L, EDGE - 0.42, end - 0.4, L + 0.42, EDGE - 0.4, SMOOTH, 'tb').box(end - 0.42, L, wall, end - 0.4, L + 0.42, EDGE - 0.4, SMOOTH, 'tb')
  p.box(flight, low, EDGE, end + 0.06, ground + 0.45, EDGE + 0.07, STONE, 'kb').box(end, low, wall, end + 0.07, ground + 0.45, EDGE + 0.07, STONE, 'kb'); for (const d of [flight + 0.02, end - 0.42]) p.box(d, ground, EDGE, d + 0.44, L, EDGE + 0.06, SMOOTH, 'kb')
  const m = (flight + end) / 2; eye(s, p.x(m), ground + 1, EDGE, 0.36, 0.2, 0.05, BRICK, DARK); rail(p, [flight + 0.5, L + 0.42, EDGE - 0.16], [end - 0.16, L + 0.42, EDGE - 0.16], 0.8); rail(p, [end - 0.16, L + 0.42, EDGE - 0.16], [end - 0.16, L + 0.42, wall + 0.1], 0.8)
  // The lower flight down to the street, between two sloping walls that end in blocks.
  const run = FOOTING - EDGE, at = (i: number) => EDGE + (run * i) / down
  for (let i = 0; i < down; i++) { const v1 = L - ((L - ground) * i) / down, v0 = L - ((L - ground) * (i + 1)) / down; p.flat([[turn, v0, at(i)], [flight, v0, at(i)], [flight, v1, at(i)], [turn, v1, at(i)]], SMOOTH).flat([[turn, v0, at(i + 1)], [flight, v0, at(i + 1)], [flight, v0, at(i)], [turn, v0, at(i)]], SMOOTH) }
  for (const [d0, d1] of [[turn - 0.5, turn + 0.05], [flight - 0.05, flight + 0.5]]) {
    const a = L + 0.42, b = ground + 0.75
    p.flat([[d0, a, EDGE], [d0, b, FOOTING], [d1, b, FOOTING], [d1, a, EDGE]], SMOOTH).flat([[d1, low, FOOTING], [d1, low, EDGE], [d1, a, EDGE], [d1, b, FOOTING]], SMOOTH).flat([[d0, low, EDGE], [d0, low, FOOTING], [d0, b, FOOTING], [d0, a, EDGE]], SMOOTH)
    p.box(d0 - 0.12, low, FOOTING - 0.15, d1 + 0.12, ground + 0.95, FOOTING + 0.75, SMOOTH, 'b').box(d0 - 0.17, ground + 0.95, FOOTING - 0.2, d1 + 0.17, ground + 1.08, FOOTING + 0.8, SMOOTH).box(d0 - 0.1, low, EDGE - 0.35, d1 + 0.1, L + 0.95, EDGE + 0.5, SMOOTH, 'b').box(d0 - 0.15, L + 0.95, EDGE - 0.4, d1 + 0.15, L + 1.07, EDGE + 0.55, SMOOTH)
    rail(p, [(d0 + d1) / 2, a - 0.1, EDGE + 0.55], [(d0 + d1) / 2, b + 0.06, FOOTING - 0.2], 0.85)
  }
}
/** The storey under the terrace with its three doors. */
export const DOORS = [-4.3, 0, 4.3]
function under(s: Shape, ground: number) {
  const T = STAIRS.terrace, top = 4.6, holes = DOORS.map((d) => [C + d - 1.15, C + d + 1.15, ground, top])
  plain(s, C - T, C + T, ground - 0.8, 6.1, holes, STONE, EDGE)
  holes.forEach((h, i) => { reveal(s, h, EDGE, 0.35, SMOOTH); s.box(h[0], ground, EDGE - 0.35, h[0] + 0.16, top, EDGE - 0.1, BLACK, 'kbt').box(h[1] - 0.16, ground, EDGE - 0.35, h[1], top, EDGE - 0.1, BLACK, 'kbt').box(h[0], top - 0.8, EDGE - 0.35, h[1], top, EDGE - 0.12, BLACK, 'klr'); glazed(s, [h[0] + 0.16, h[1] - 0.16, ground + 0.02, top - 0.8], EDGE - 0.35, 0.789 + i * 0.0001, 4, [0.5], 0.035, BLACK); s.box(h[0] - 0.2, 5, EDGE, h[1] + 0.2, 5.62, EDGE + 0.1, BLACK, 'k') })
  for (const d of [-6.45, -2.15, 2.15, 6.45]) s.box(C + d - (Math.abs(d) > 5 ? 0.5 : 0.62), ground - 0.8, EDGE, C + d + (Math.abs(d) > 5 ? 0.5 : 0.62), 6.1, EDGE + 0.1, STONE, 'ktb')
  if (!small) for (const e of [-1, 1]) { const u = C + e * 6.42; s.box(u - 0.4, ground + 1.1, EDGE + 0.1, u + 0.4, ground + 2.9, EDGE + 0.16, BLACK, 'k'); for (let k = 0; k < 9; k++) for (const d of [-0.18, 0.18]) s.flat([[u + d - 0.13, ground + 1.3 + k * 0.16, EDGE + 0.164], [u + d + 0.13, ground + 1.3 + k * 0.16, EDGE + 0.164], [u + d + 0.13, ground + 1.35 + k * 0.16, EDGE + 0.164], [u + d - 0.13, ground + 1.35 + k * 0.16, EDGE + 0.164]], SASH) }
  moulding(s, C - T, C + T, [[EDGE, 6.08], [EDGE + 0.08, 6.12], [EDGE + 0.08, 6.4], [EDGE + 0.18, 6.46], [EDGE + 0.26, 6.6], [EDGE + 0.26, 6.8], [EDGE + 0.12, 6.86], [EDGE + 0.12, FLOOR], [EDGE - 0.5, FLOOR]], SMOOTH, 0, 0, '')
  // The terrace: blocks of stone with railings between them.
  s.flat([[0, FLOOR, EDGE], [WIDE, FLOOR, EDGE], [WIDE, FLOOR, 0], [0, FLOOR, 0]].map(([u, v, w]): P3 => [w > DEPTH ? Math.max(Math.min(u, C + T), C - T) : u, v, w]), SMOOTH)
  s.flat([[0, FLOOR, DEPTH], [WIDE, FLOOR, DEPTH], [WIDE, FLOOR, 0], [0, FLOOR, 0]], SMOOTH)
  const blocks = [-6.3, -2.15, 2.15, 6.3]; for (const d of blocks) { const k = Math.abs(d) > 5 ? 0.65 : 0.42; s.box(C + d - k, FLOOR, EDGE - 0.5, C + d + k, FLOOR + 0.72, EDGE + 0.12, SMOOTH, 'b').box(C + d - k - 0.05, FLOOR + 0.72, EDGE - 0.55, C + d + k + 0.05, FLOOR + 0.86, EDGE + 0.17, SMOOTH) }
  for (const [a, b] of [[-5.6, -2.6], [-1.7, 1.7], [2.6, 5.6]]) cast(s, C + a, C + b, FLOOR, EDGE - 0.2, 0.92)
}

export function north(s: Shape, ground: (u: number, w: number) => number) {
  const { u0, w0, w1 } = NORTH, low = (w: number) => ground(u0 - 0.8, w) - FOOT, street = Math.max(ground(u0 - 12.4, (w0 + w1) / 2), ground(PLANE - EDGE - 0.4, (w0 + w1) / 2)) - FOOT, foot = Math.min(low(w0), low(w1))
  let mark = s.corners
  // The arms, and their short sides towards the porch.
  for (const e of [0, 1]) { on(s, u0, e ? w1 - ARM : w0, NORTHWARD); side(s, { long: ARM, l: 1, r: 1, windows: [ARM / 2], ground: foot, tall: false, seed: 500 + e * 9 }) }
  on(s, u0, w0 + ARM, WEST); side(s, { long: DEPTH, l: 1, r: -1, windows: [], ground: foot, tall: false, seed: 520 }); on(s, PLANE, w1 - ARM, EAST); side(s, { long: DEPTH, l: -1, r: 1, windows: [], ground: foot, tall: false, seed: 521 })
  on(s, PLANE, w0 + ARM, NORTHWARD); const a = 4.35, b = WIDE - a
  bay(s, 0, a, foot, 530); bay(s, b, WIDE, foot, 540); cornice(s, 0, a, -1, 0); cornice(s, b, WIDE, 0, -1); on(s, PLANE, w0 + ARM, NORTHWARD); attic(s, a, -1, 0, [a / 2 - 0.2], 551); on(s, PLANE, w0 + ARM + b, NORTHWARD); attic(s, a, 0, -1, [a / 2 + 0.2], 552)
  on(s, PLANE, w0 + ARM, NORTHWARD); hall(s, a, b)
  // Two columns between two flat piers; the beam with the name; the small storey stands far behind it.
  for (const d of [-1.75, 1.75]) { shaft(s, C + d, -0.55, FLOOR, 14.12, 0.47, small ? 10 : 26); carve(s, 'ionic', C + d, 14.12, -0.55, 0.97) }
  for (const e of [0, 1]) { const [p, q] = e ? [b - 0.42, b + 0.35] : [a - 0.35, a + 0.42]; s.box(p, FLOOR, -1, q, 14.2, 0.12, SMOOTH, 'tb').box(p - 0.05, 14.2, -1.05, q + 0.05, FRIEZE, 0.18, PALE, 't').box(p - 0.08, FLOOR, -1.05, q + 0.08, FLOOR + 0.42, 0.2, PALE, 'b') }
  moulding(s, a - 0.36, b + 0.36, ENTABLATURE.map(([o, v]) => [o + 0.06, v] as const), SMOOTH, 0, 0, 'lr'); teeth(s, a, b, 16.36, 16.5, 0.12, 0.24, 0.2); lettered(s, 'MUSEO DEL PRADO', C, 15.6, 0.07, 0.56, 0.07, 0.24); s.flat([[a, FRIEZE, -1.05], [b, FRIEZE, -1.05], [b, EAVES, -1.05], [a, EAVES, -1.05]].map(([u, v, w]): P3 => [u, v, w]).reverse(), SMOOTH)
  on(s, PLANE + 1.6, w0 + ARM + a, NORTHWARD); attic(s, b - a, 0, 0, [(b - a) / 2], 555); on(s, PLANE, w0 + ARM, NORTHWARD); for (const [u, m] of [[a, 1], [b, -1]]) s.flat((m > 0 ? [[u, EAVES, -2.5], [u, EAVES, -0.9], [u, 19.2, -0.9], [u, 19.2, -2.5]] : [[u, EAVES, -0.9], [u, EAVES, -2.5], [u, 19.2, -2.5], [u, 19.2, -0.9]]).map(([p, q, r]): P3 => [p, q, r]), BRICK)
  s.flat([[a, EAVES + 0.08, -0.4], [b, EAVES + 0.08, -0.4], [b, EAVES + 0.12, -2.6], [a, EAVES + 0.12, -2.6]], LEAD); ledge(s, mark, FOOT, FLOOR); mark = s.corners
  under(s, street); for (const e of [-1, 1]) stairs(s, e, ground(PLANE - FOOTING - 1.2, (w0 + w1) / 2 + e * 14.7) - FOOT)
  ledge(s, mark, FOOT, street)
}
export { type Spot }
