/** The wings of the monastery, brick with fields of flint in pale mortar: on the left the corner with the great door and the caged window over it, then two rows of windows round to the Calle de San Quintín; on the right the plain wall of the forecourt with its door, and the long house on the Calle de la Encarnación with its balconies. Granite at their foot, a cornice of bricks, roofs of round tiles. */
import { small } from '../../core/small'
import { arched } from '../almudena/body'
import { pediment } from '../cibeles/masonry'
import { along, quad } from '../cortes/plan'
import { bracket, opened, own } from '../espana/houses/plan'
import { outwards } from '../espana/mould'
import { framed, plain, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { chimney, CLAY, fanned, roofed, studded } from '../villa/brickwork'
import { arm, WOOD } from '../villa/plan'
import { ARCH, barred, BRICK, brim, caged, CORNERED, DARK, DOOR, field, fine, FOOT, GREY, IRON, on, pipe, PLASTER, screen, SHADED, SLAT, stack, STREETED, wall, WHITE, WINGED } from './plan'
import { DEEP, LEFT, LEVEL, RIGHT } from './places'

/** How long the corner of the left wing is, on the square, from the forecourt on. */
const CORNER = 7.18, EDGE: Spot = [-8.42 - CORNER, 14.47]
/** The walls of the left wing, left to right as one sees them: the Calle de San Quintín, the short one at the corner, the long one on the square. */
const LONG: Spot[] = [LEFT[5], LEFT[4], LEFT[3], EDGE]
/** Lanterns on the walls of the forecourt: how far out it is from the front, how high. */
export const FLAMES = [[10.4, 5.05], [2.7, 4.75]] as const, OUT = 0.95
/** The doors of the forecourt: how far out from the front their middle lies. */
export const DOORS = { left: 7.1, right: 8.2 }
const FOOTED = { corner: 2.1, long: 1.15, street: 2.35 }

/** Granite along the foot of a wall, left out where a door stands. */
function footed(s: Shape, l: number, foot: number, v: number, doors: number[][] = []) {
  let u = 0; for (const [a, b] of [...doors, [l, l]]) { if (a - u > 0.05) { s.box(u, foot, 0, a, v, 0.06, FOOT, 'kblr'); for (const x of [u, a]) if (x > 0.01 && x < l - 0.01) s.flat(x === a ? [[x, foot, 0.06], [x, foot, 0], [x, v, 0], [x, v, 0.06]] : [[x, foot, 0], [x, foot, 0.06], [x, v, 0.06], [x, v, 0]], FOOT) } u = b }
}
/** A door of the forecourt: two leaves under a light, a frame of granite with a head, scrolls and a round pediment. */
function doorway(s: Shape, c: number) {
  const hole = [c - 0.72, c + 0.72, LEVEL, 5], sash = [hole[0], hole[1], 4.25, 5]; reveal(s, hole, 0, 0.4, GREY); studded(s, [hole[0], hole[1], LEVEL, 4.2], -0.4, DOOR); s.box(hole[0], 4.18, -0.42, hole[1], 4.27, -0.34, DOOR, 'k'); quad(s, sash[0], sash[1], sash[2], sash[3], -0.4, DARK); barred(s, sash, -0.36, 0.2)
  framed(s, hole, 0, 0.3, 0.09, GREY); framed(s, [hole[0] - 0.1, hole[1] + 0.1, LEVEL, 5.1], 0.09, 0.14, 0.05, GREY); s.box(c - 1.02, 5.3, 0, c + 1.02, 5.72, 0.07, GREY, 'kb')
  pediment(s, c, 5.72, 1.42, 1.5, 0.52, GREY, true); for (const e of [-1, 1]) { s.box(c + e * 1.17 - 0.13, LEVEL, 0, c + e * 1.17 + 0.13, 5.05, 0.05, GREY, 'kb'); bracket(s, c + e * 1.17, 5.74, 0.24, 0.72, 0.3, GREY) }
}
const DOORED = (c: number): number[] => [c - 0.72, c + 0.72, LEVEL, 5]

/** The corner of the left wing: its side on the forecourt, its front with the great door. */
function corner(s: Shape) {
  const top = CORNERED, inner = wall(s, LEFT[2], LEFT[1]), at = (w: number) => inner - w * (inner / 14.5), door = at(DOORS.left)
  const holes = [1.2, 4.3, 7.4, 10.5, 13.35].map((u) => [u - 0.6, u + 0.6, 7.75, 9.3])
  plain(s, 0, inner, LEVEL - 0.2, top, [...holes, DOORED(door)], BRICK); for (const [i, h] of holes.entries()) caged(s, h, own(331, i), { arch: false }); doorway(s, door); footed(s, inner, LEVEL - 0.1, 2.35, [[door - 1.02, door + 1.02]])
  for (const [i, c] of [0.62, 2.75, 5.05, 9.6, 11.9].entries()) stack(s, c, 2.55, top - 0.9, i ? 1.35 : 0.8, i ? 0.95 : 0.5, i % 2); for (const [w, v] of FLAMES) arm(s, at(w), v, 0, OUT)
  // The front: its door in a frame of two great blocks and a lintel, over it a window in a cage that hangs out.
  const l = wall(s, EDGE, LEFT[2]), c = l - 3.54, great = [c - 1.12, c + 1.12, 1.12, 4.86], over = [c - 0.92, c + 0.92, 6.6, 9.75]
  plain(s, 0, l, 0.2, top, [great, over], BRICK); reveal(s, great, 0, 0.5, GREY); studded(s, [great[0], great[1], great[2], 4.0], -0.5, DOOR); opened(s, [great[0], great[1], 4.02, 4.86], 0.5, 0.7, GREY, DOOR, 3, []); framed(s, great, 0, 0.44, 0.1, GREY); s.box(c - 1.66, 5.3, 0, c + 1.66, 5.46, 0.18, GREY, 'k').box(great[0] - 0.1, 0.7, -0.5, great[1] + 0.1, great[2], 0.42, GREY, 'kb')
  opened(s, over, 0.36, own(337, 1), BRICK, WOOD, 2, [0.62]); screen(s, over, -0.12, 0.6); cage(s, over)
  for (const [i, u] of [1.2, l - 1.02].entries()) stack(s, u, FOOTED.corner + 0.2, top - 0.9, 1, 0.55, i); for (const e of [-1, 1]) field(s, c + e * 1.62 - 0.26, c + e * 1.62 + 0.26, 6.05, 6.85)
  footed(s, l, 0.2, FOOTED.corner, [[c - 1.56, c + 1.56]]); s.box(0.42, 4.5, 0, 1.0, 5.1, 0.03, WHITE, 'k')
  // What rises over the lower roofs beside it.
  const [u0, u1, back] = [EDGE[0], LEFT[1][0], -DEEP]; wall(s, [u0, back], EDGE); quad(s, 0, EDGE[1] - back, 7, top, 0, BRICK); const m = wall(s, LEFT[1], [u1, back]); quad(s, 0, m, 9.6, top, 0, BRICK); wall(s, [u1, back], [u0, back]); quad(s, 0, u1 - u0, 3, top, 0, BRICK)
  const round: Spot[] = [EDGE, LEFT[2], [u1, back], [u0, back]]; on(s, 0, 0); brim(s, round, top, true); roofed(s, round, top + 0.02, 1.35, 3.3, 0.5); pipeAt(s, LEFT[2], LEFT[1], 0.22, LEVEL, top)
}
const pipeAt = (s: Shape, a: Spot, b: Spot, u: number, foot: number, top: number) => { wall(s, a, b); pipe(s, u, foot, top) }
/** The cage that hangs out before the window over the great door, a balcony within it. */
function cage(s: Shape, [a, b, c, d]: number[]) {
  const o = 0.55, [x0, x1, y0, y1] = [a - 0.16, b + 0.16, c - 0.12, d + 0.12]; s.box(x0 - 0.04, y0 - 0.08, 0, x1 + 0.04, y0, o + 0.04, IRON, 'k'); along(x0, x1, 0.14, (u) => s.box(u - 0.012, y0, o - 0.012, u + 0.012, y1, o + 0.012, IRON, 'tb')); for (const u of [x0, x1]) along(0.05, o, 0.16, (w) => s.box(u - 0.012, y0, w - 0.012, u + 0.012, y1, w + 0.012, IRON, 'tb'))
  for (const q of small ? [0.4, 1] : [0.2, 0.4, 0.7, 1]) { const v = y0 + (y1 - y0) * q; s.box(x0, v - 0.022, o - 0.02, x1, v + 0.022, o + 0.02, IRON, 'lr'); for (const u of [x0, x1]) s.box(u - 0.02, v - 0.022, 0, u + 0.02, v + 0.022, o, IRON, 'k') }
  screen(s, [x0 + 0.03, x1 - 0.03, y0, y1], o - 0.06, 0.4); if (!small) along(x0, x1, 0.28, (u) => s.lathe([[0.02, y1], [0.035, y1 + 0.06], [0, y1 + 0.2]], 4, IRON, u, o))
}

/** The long part of the left wing: two rows of windows, small round ones of the cellar at its foot. */
function long(s: Shape) {
  const top = WINGED, lows = [2.65, 4.7], highs = [7.35, 9.3], from = LONG[3][0] - LONG[2][0] + CORNER
  const front = (a: Spot, b: Spot, at: number[], foot: number, stone: number, seed: number, vent: (u: number) => number) => {
    const l = wall(s, a, b), holes = at.flatMap((c) => [[c - 0.66, c + 0.66, lows[0], lows[1]], [c - 0.66, c + 0.66, highs[0], highs[1]]]); plain(s, 0, l, foot, top, holes, BRICK); for (const [i, h] of holes.entries()) caged(s, h, own(seed, i), { arch: !(i % 2) }); footed(s, l, foot, stone)
    // Fields between the windows, wide and narrow ones by turns, and one or two under each of them.
    const edges = [0, ...at, l]; for (let i = 0; i + 1 < edges.length; i++) { const c = i === 0 ? at[0] - 1.66 : i + 2 === edges.length ? at[at.length - 1] + 1.66 : (edges[i] + edges[i + 1]) / 2; if (c > 0.55 && c < l - 0.55) stack(s, c, stone + 0.22, top - 0.92, 0.95, 0.5, i % 2) }
    for (const c of at) { field(s, c - 0.42, c + 0.42, 5.62, 6.4); if (stone < 1.1) field(s, c - 0.45, c + 0.45, stone + 0.25, stone + 0.95) }
    for (const [i, c] of at.entries()) if (stone > 1.1 || i % 2) { const v = vent(c), r = 0.46, n = fine(12), o = arched(c, r, v, v + 0.12), line = Array.from({ length: n + 1 }, (_, k): P3 => { const x = -Math.cos((k / n) * Math.PI) * r; return [c + x, o.high(x), 0.075] }); s.flat([[c + r, v, 0.075], ...line.reverse(), [c - r, v, 0.075]], DARK); for (let k = 0; k + 1 < line.length; k++) { const [p, q] = [line[k + 1], line[k]], w = (z: P3): P3 => [c + (z[0] - c) * 1.32, v + (z[1] - v) * 1.32, 0.08]; s.flat([p, q, w(q), w(p)], ARCH) } if (!small) barred(s, [c - r * 0.8, c + r * 0.8, v, v + 0.4], 0.09, 0.14) }
    return l
  }
  const [q, p, n, e] = LONG; front(q, p, Array.from({ length: 8 }, (_, i) => 2 + i * 3.5), -1.1, 0.75, 341, () => -0.25)
  front(n, e, [22.5, 19.1, 15.7, 12.2, 8.8].map((x) => from - x), -0.6, 1.4, 347, (c) => 0.25 + c * 0.048)
  const l = wall(s, p, n); plain(s, 0, l, -0.8, top, [], BRICK); footed(s, l, -0.8, 1.15); for (const [i, c] of [1.15, 3.2, 5.2].entries()) stack(s, c, 1.4, top - 0.92, 1.4, 1, i % 2)
  pipeAt(s, n, e, 0.3, 0.2, top); pipeAt(s, q, p, 0.4, -0.6, top)
  // Tiles over all of it, outside and towards the cloister, mortar on the ridge.
  on(s, 0, 0); brim(s, LONG, top); const out = outwards(LONG, false), line = (by: number, v: number) => LONG.map(([u, w], i): P3 => [u + out[i][0] * by, v, w + out[i][1] * by]), foot = line(0.5, top + 0.03), ridge = line(-DEEP / 2, top + 1.6), inner = line(-DEEP - 0.35, top + 0.03)
  for (let i = 0; i < 3; i++) { fanned(s, foot[i], foot[i + 1], ridge[i + 1], ridge[i]); fanned(s, inner[i + 1], inner[i], ridge[i], ridge[i + 1]); s.bar([ridge[i][0], ridge[i][1] + 0.05, ridge[i][2]], [ridge[i + 1][0], ridge[i + 1][1] + 0.05, ridge[i + 1][2]], 0.24, 0.15, CLAY) }
  s.flat([inner[0], foot[0], ridge[0]].map(([u, v, w]): P3 => [u, v, w]), BRICK, true); const yard = line(-DEEP, 0); for (let i = 0; i < 3; i++) { const m = wall(s, [yard[i + 1][0], yard[i + 1][2]], [yard[i][0], yard[i][2]]); quad(s, 0, m, 0, top, 0, BRICK) } const m = wall(s, [yard[0][0], yard[0][2]], q); quad(s, 0, m, -1, top, 0, BRICK)
}

/** On the Calle de la Encarnación, metres from the corner at the square: tall windows with balconies, windows, barred ones below, doors, pipes. */
export const STREET = { tall: [2.05, 6.8, 11.6, 16.55, 21.85], high: [26.8, 33, 41, 47, 54, 61, 67, 75], low: [2.2, 11.6, 16.85, 22.15, 33, 41, 54], door: 6.8, second: 27.25, pipes: [4.35, 14.3, 24.4, 37.6, 58, 79], plain: 38 }
function street(s: Shape) {
  const top = STREETED, l = wall(s, RIGHT[1], RIGHT[2]), T = STREET, tall = T.tall.map((c) => [c - 0.62, c + 0.62, 7, 9.5]), high = T.high.map((c) => [c - 0.52, c + 0.52, 7.85, 9.35]), low = T.low.map((c) => [c - 0.62, c + 0.62, 3.1, 5]), door = [T.door - 1.05, T.door + 1.05, 1.4, 4.75], second = [T.second - 0.65, T.second + 0.65, 1.5, 4.3]
  // In two lengths, as the wall is far longer than a house: the farther one is plain, and all of flint.
  const all = [...tall, ...high, ...low, door, second]; for (const [a, b] of [[0, T.plain], [T.plain, l]]) plain(s, a, b, 0.8, top, all.filter((h) => h[0] >= a && h[1] <= b), BRICK)
  for (const [i, h] of tall.entries()) {
    const [a, b, c, d] = h, half = (b - a) / 2, m = (a + b) / 2; opened(s, h, 0.3, own(351, i), BRICK, WOOD, 2, [0.7]); s.box(a - 0.3, d, 0, b + 0.3, d + 0.02, 0.03, SHADED, 'k')
    // Shutters of brown slats, shut or folded back against the wall; a floor of iron on struts.
    for (const e of [-1, 1]) { const shut = i === 0 || i === 3, [x, y] = shut ? [m + (e < 0 ? -half : 0) + 0.02, m + (e < 0 ? 0 : half) - 0.02] : [e < 0 ? a - half - 0.02 : b + 0.02, e < 0 ? a - 0.02 : b + half + 0.02], w = shut ? -0.12 : 0.03; s.box(x, c + 0.05, w, y, d - 0.04, w + 0.045, SLAT, 'k'); if (!small) for (let v = c + 0.2; v < d - 0.25; v += 0.13) quad(s, x + 0.07, y - 0.07, v, v + 0.05, w + 0.05, DARK) }
    const x = half + 0.42, o = 0.62; s.box(m - x, c - 0.08, 0, m + x, c, o, IRON, 'k'); for (const e of [-1, 1]) s.tube([[m + e * (x - 0.2), c - 0.75, 0.02], [m + e * (x - 0.2), c - 0.45, 0.2], [m + e * (x - 0.2), c - 0.08, o - 0.12]], 0.022, IRON, 4)
    for (const v of [c + 0.1, c + 1.02]) { s.box(m - x, v - 0.02, o - 0.05, m + x, v + 0.02, o - 0.01, IRON, 'lr'); for (const e of [-1, 1]) s.box(m + e * x - 0.02, v - 0.02, 0, m + e * x + 0.02, v + 0.02, o - 0.01, IRON, 'k') } along(m - x, m + x, 0.125, (u) => s.box(u - 0.01, c, o - 0.04, u + 0.01, c + 1.02, o - 0.02, IRON, 'tb')); for (const e of [-1, 1]) along(0.04, o - 0.06, 0.14, (w) => s.box(m + e * x - 0.01, c, w - 0.01, m + e * x + 0.01, c + 1.02, w + 0.01, IRON, 'tb'))
  }
  for (const [i, h] of high.entries()) caged(s, h, own(353, i), { cage: i < 3, part: 0, arch: i < 3 }); for (const [i, h] of low.entries()) caged(s, h, own(359, i), { part: 0, cage: i < 5 })
  for (const [k, h] of [door, second].entries()) { const [a, b, c, d] = h; reveal(s, h, 0, 0.45, GREY); studded(s, [a, b, c, d - 0.75], -0.45, DOOR); s.box(a, d - 0.77, -0.45, b, d - 0.68, -0.38, DOOR, 'k'); quad(s, a, b, d - 0.7, d, -0.45, DARK); barred(s, [a, b, d - 0.68, d], -0.4, 0.2); framed(s, h, 0, k ? 0.24 : 0.52, 0.09, GREY); if (!k) s.box(a - 0.62, d + 0.52, 0, b + 0.62, d + 0.68, 0.2, GREY, 'k') }
  footed(s, l, 0.8, FOOTED.street, [[door[0] - 0.52, door[1] + 0.52], [second[0] - 0.24, second[1] + 0.24]]); for (const c of [2.2, 11.6, 16.85, 22.15, 33, 47]) { quad(s, c - 0.55, c + 0.55, 1.78, 2.15, 0.065, DARK); if (!small) barred(s, [c - 0.55, c + 0.55, 1.78, 2.15], 0.085, 0.16) }
  // Fields of flint between them; past the second door they fill the whole wall, under a band of plaster.
  for (const [i, c] of [0.72, 9.25, 13.35, 19.2, 24.95, 29.9, 36].entries()) stack(s, c, FOOTED.street + 0.2, top - 0.95, i ? 1.4 : 0.8, i ? 0.95 : 0.5, i % 2); for (const c of [2.05, 11.6, 16.55, 21.85, 33]) field(s, c - 0.6, c + 0.6, 5.55, 6.2)
  s.box(T.plain + 0.4, top - 1.35, 0, l, top - 0.86, 0.035, PLASTER, 'kr'); const far = [...high.slice(2), ...low.slice(5)].filter((h) => h[0] > T.plain)
  for (let c = T.plain + 1.9, i = 0; c < l - 1; c += 3.15, i++) for (let v = FOOTED.street + 0.2, k = i % 2; v < top - 1.6; v += 1.12, k++) { const half = k % 2 ? 1.3 : 1.02, h = [c - half, c + half, v, Math.min(v + 0.98, top - 1.45)]; if (h[3] - h[2] > 0.4 && !far.some((o) => o[0] - 0.25 < h[1] && o[1] + 0.25 > h[0] && o[2] - 0.25 < h[3] && o[3] + 0.45 > h[2])) field(s, h[0], h[1], h[2], h[3]) }
  for (const u of T.pipes) pipe(s, u, 1.5, top)
}
/** The right wing: its side on the forecourt, all flint and brick but for a door; its narrow end on the square; the street. */
function right(s: Shape) {
  const top = STREETED, near: Spot = [7.4, 0], inner = wall(s, near, RIGHT[0]), door = DOORS.right
  plain(s, 0, inner, LEVEL - 0.2, top, [DOORED(door)], BRICK); doorway(s, door); footed(s, inner, LEVEL - 0.1, 2.35, [[door - 1.02, door + 1.02]])
  for (const [i, c] of [0.95, 2.95, 5.15, 11.2, 13.3].entries()) stack(s, c, 2.55, top - 0.9, 1.5, 1.1, i % 2); for (const [v0, v1] of [[7.75, 8.55], [8.68, 9.5]]) field(s, door - 0.75, door + 0.75, v0, v1); for (const [w, v] of FLAMES) arm(s, w, v, 0, OUT)
  const l = wall(s, RIGHT[0], RIGHT[1]), holes = [[2.55, 3.87, 7.35, 9.3], [2.55, 3.87, 2.9, 4.8]]; plain(s, 0, l, 0.5, top, holes, BRICK); for (const [i, h] of holes.entries()) caged(s, h, own(361, i)); footed(s, l, 0.5, FOOTED.corner); for (const [i, c] of [1.15, 5.3].entries()) stack(s, c, 2.35, top - 0.9, 1.15, 0.7, i); field(s, 2.75, 3.67, 5.7, 6.5)
  street(s); const [, , far, end] = RIGHT; let m = wall(s, far, end); quad(s, 0, m, 0, top, 0, BRICK); m = wall(s, end, near); quad(s, 0, m, 3, top, 0, BRICK)
  on(s, 0, 0); brim(s, RIGHT, top, true); roofed(s, RIGHT, top + 0.02, 1.55, 3.05, 0.5); for (const [w, h] of [[9.5, 1.1], [3.4, 0.9], [-14, 1.1], [-27, 1], [-44, 1.1], [-60, 1]]) { on(s, w > 0 ? 8.9 : 10.5, w); chimney(s, 0, 0, top + (w > 0 ? 0.6 : 1.3), h) }
}
export function wings(s: Shape) { corner(s); long(s); right(s); on(s, 0, 0) }
