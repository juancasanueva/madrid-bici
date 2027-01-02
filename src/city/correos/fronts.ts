/** The fronts of the Casa de Correos: pieces of pale stone at the corners, between them walls of brick panels in bands of stone, stucco behind; the round corners; the cornice and the wall before the roof. */
import { small } from '../../core/small'
import { block, both, carve, fine, glazed, own, plain, reveal, shelf, stack, type Hole } from '../canalejas/plan'
import { lit } from '../mayor/arcades'
import { paint, type Paint, type Shape } from '../shape'
import { ASHLAR, BANDS, barred, BEAM, BRICK, cellar, CORNICE, DOWN, FRAME, frame, GRANITE, GROUND, IRON, JOINT, LITTLE, little, MAIN, PARAPET, PLINTH, side, STONE, STRING, STUCCO, tall } from './plan'
import { BACKWARD, WING } from './places'

type Low = (u: number) => number
/** Of a front: where its windows stand between the pieces at the corners, where its middle lies, which is built apart. */
export interface Row { long: number; windows: readonly number[]; gap?: readonly [number, number]; tablets?: readonly number[] }
const even = (from: number, step: number, n: number) => Array.from({ length: n }, (_, i) => from + step * i)
export const FIRST = 3.57
export const SQUARE: Row = { long: 67.301, windows: [...even(9.17, 3.98, 5), ...even(42.21, 3.98, 5)], gap: [27.13, 40.18], tablets: [19.12, 23.1, 44.2, 48.18] }, LANE: Row = { long: 47.68, windows: even(9.24, 4.17, 8) }, STREET: Row = { long: 47.786, windows: even(9.24, 4.187, 8) }, REAR: Row = { long: 67.213, windows: even(9.17, 4.072, 13) }
const holes = (c: number): Hole[] => [[c - 0.65, c + 0.65, ...GROUND], [c - 0.62, c + 0.62, ...LITTLE], [c - 0.75, c + 0.75, ...MAIN]]

/** The granite at the foot, with the openings of the cellar where it is high enough. */
function foot(s: Shape, a: number, b: number, w: number, windows: readonly number[], low: Low) {
  block(s, a, b, DOWN, PLINTH - 0.1, w + 0.1, GRANITE, 'kb', w - 0.1); block(s, a, b, PLINTH - 0.1, PLINTH, w + 0.13, GRANITE, 'k', w - 0.1)
  for (const c of windows) { const v = low(c) + 0.3; if (v < PLINTH - 0.6) cellar(s, c, v, w + 0.104) }
}
/** String, beam and cornice, and the wall before the roof on them: blocks over the piers, sunk panels over the windows. */
function head(s: Shape, a: number, b: number, w: number, sunk: readonly (readonly [number, number])[], brick: boolean, ends = 'lr') {
  shelf(s, a, b, [STRING[0] + 0.25, STRING[1]], 0.26, STONE, ends, w); shelf(s, a, b, [STRING[0], STRING[0] + 0.2], 0.1, STONE, ends, w); shelf(s, a, b, BEAM, 0.14, STONE, ends, w); shelf(s, a, b, [CORNICE[0], CORNICE[1]], 0.62, STONE, ends, w)
  attic(s, a, b, w, sunk, brick)
}
export function attic(s: Shape, a: number, b: number, w: number, sunk: readonly (readonly [number, number])[], brick: boolean) {
  const v = CORNICE[1] - 0.02, top = PARAPET - 0.16, z = w - 0.08; s.box(a, v, z - 0.42, b, top, z, STONE, 'bt'); s.box(a - 0.02, top, z - 0.47, b + 0.02, PARAPET - 0.04, z + 0.06, STONE, 'b')
  let from = a; for (const [p, q] of [...sunk, [b, b] as const]) { if (p - from > 0.1) { block(s, from, p, v, top, z + 0.09, STONE, 'kb', z); block(s, from - 0.03, p + 0.03, top, PARAPET, z + 0.15, STONE, 'kb', z - 0.4) } from = q; if (q > p) block(s, p + 0.1, q - 0.1, v + 0.22, v + 0.72, z + 0.02, brick ? BRICK : STONE, 'k', z) }
}
/** A piece of stone at a corner: smooth blocks with deep joints beside the edge and where the wall begins, in the middle one window over the other, a garland over the tallest. */
export function wing(s: Shape, a: number, flip: boolean, low: Low) {
  const b = a + WING, c = flip ? b - FIRST : a + FIRST, [p, q] = flip ? [a + 1.15, b - 1.25] : [a + 1.25, b - 1.15]; foot(s, a, b, 0, [c], low); plain(s, a, b, PLINTH, CORNICE[1], holes(c), ASHLAR)
  for (const [u0, u1] of [[a, p], [q, b]]) stack(s, u0, u1, PLINTH, STRING[0], 0.07, STONE, JOINT, 0.545); for (const [u0, u1] of [[a, c - 1.45], [c + 1.45, b]]) block(s, u0, u1, STRING[1], BEAM[0], 0.05, ASHLAR, 'ktb')
  barred(s, c, 0); little(s, c, 0); tall(s, c, 0); garland(s, c); head(s, a, b, 0, [[a + 2.45, a + 4.75]], false); both((e) => side(s, e > 0 ? b : a, DOWN, PARAPET, e > 0 === flip ? -0.5 : -BACKWARD - 0.05, 0, e, STONE))
}
/** A garland between two ribbons in a sunk field. */
export function garland(s: Shape, c: number, w = 0) { const [v0, v1] = [22.2, 23.12]; for (const [x0, x1, y0, y1] of [[c - 1.2, c + 1.2, v0, v0 + 0.05], [c - 1.2, c + 1.2, v1 - 0.05, v1], [c - 1.2, c - 1.15, v0, v1], [c + 1.15, c + 1.2, v0, v1]]) block(s, x0, x1, y0, y1, w + 0.05, STONE, 'k', w); carve(s, 'guirnalda', c, 22.66, w, 1) }

/** A tablet of marble on the brick. What it says cannot be read from the street. */
const MARBLE = lit(paint([0.66, 0.65, 0.61], 'stone', { rough: 0.5 })), CUTS = paint([0.3, 0.28, 0.25], 'plain', { rough: 0.7 })
function tablet(s: Shape, u: number, w: number) {
  block(s, u - 0.5, u + 0.5, 11.15, 13.15, w + 0.09, MARBLE, 'k', w); block(s, u - 0.58, u + 0.58, 11.03, 11.15, w + 0.13, MARBLE, 'k', w); block(s, u - 0.58, u + 0.58, 13.15, 13.25, w + 0.14, MARBLE, 'k', w); s.flat([[u - 0.56, 13.25, w + 0.1], [u + 0.56, 13.25, w + 0.1], [u, 13.5, w + 0.1]], MARBLE)
  if (!small) for (let i = 0; i < 9; i++) { const half = [0.16, 0.34, 0.38, 0.3, 0.38, 0.36, 0.38, 0.28, 0.2][i]; block(s, u - half, u + half, 12.88 - i * 0.18, 12.93 - i * 0.18, w + 0.093, CUTS, 'klrtb', w) }
}
/** A wall between two pieces: brick, before it bands of stone and a frame of stone about every window, which goes up to the beam. */
export function wall(s: Shape, a: number, b: number, windows: readonly number[], low: Low, tablets: readonly number[] = []) {
  const w = -BACKWARD, z = w + 0.05; foot(s, a, b, w, windows, low); plain(s, a, b, PLINTH, CORNICE[1], windows.flatMap(holes), BRICK, w)
  for (const [v0, v1] of BANDS) { let from = a; for (const c of [...windows, b + 2]) { const hole = holes(c).find(([, , f, h]) => f < v1 && h > v0), to = Math.min(b, c > b ? b : hole ? hole[0] : b); if (!hole || c > b) { if (c > b) block(s, from, b, v0, v1, z, STONE, 'klr', w); continue } block(s, from, to, v0, v1, z, STONE, 'klr', w); for (const [f, h] of [[v0, hole[2]], [hole[3], v1]]) if (h - f > 0.01) block(s, hole[0], hole[1], f, h, z, STONE, 'klr', w); from = hole[1] } }
  for (const c of windows) {
    for (const [v0, v1, half, hole] of [[10.55, 13.85, 1.35, 0.65], [15.05, 16.8, 1.27, 0.62], [18.55, MAIN[1], 1.45, 0.75]] as const) both((e) => block(s, c + e * hole, c + e * half, v0, v1, z, STONE, 'ktb', w)); block(s, c - 1.45, c + 1.45, MAIN[1], 22.5, z, STONE, 'kt', w); both((e) => block(s, c + e * 1.12, c + e * 1.45, 22.5, 23.1, z, STONE, 'ktb', w))
    block(s, c - 0.65, c + 0.65, GROUND[1], 13.85, z, STONE, 'klr', w); block(s, c - 0.62, c + 0.62, LITTLE[1], 16.8, z, STONE, 'klr', w); barred(s, c, z); little(s, c, z); tall(s, c, z)
  }
  for (const u of tablets) if (u > a && u < b) tablet(s, u, w)
  head(s, a, b, w, windows.map((c) => [c - 1.05, c + 1.05] as const), true, '')
}
/** Behind: stucco, every window in a plain frame, low rails of iron before the two upper rows. */
export function stucco(s: Shape, a: number, b: number, windows: readonly number[], low: Low) {
  const w = -BACKWARD, rows = [[0.55, ...GROUND], [0.5, 15, 16.5], [0.62, 18.35, 21.5]] as const, all = windows.flatMap((c) => rows.map(([r, v0, v1]): Hole => [c - r, c + r, v0, v1])); foot(s, a, b, w, windows, low); plain(s, a, b, PLINTH, CORNICE[1], all, STUCCO, w)
  all.forEach((h, i) => { reveal(s, h, w, 0.3, STONE); glazed(s, h, w - 0.28, own(), 2, small ? [] : i % 3 === 1 ? [] : [0.72], 0.07, FRAME); frame(s, h, 0.2, w, 0.04); block(s, h[0] - 0.2, h[1] + 0.2, h[2] - 0.16, h[2], w + 0.07, STONE, 'k', w)
    const top = i % 3 === 0 ? h[3] : h[2] + 0.75, n = fine(8); for (let k = 0; k < n; k++) { const u = h[0] + ((k + 0.5) * (h[1] - h[0])) / n; s.box(u - 0.012, h[2], w - 0.06, u + 0.012, top, w - 0.036, IRON, 'tbk') } for (const v of i % 3 === 0 ? [0.25, 0.5, 0.75].map((t) => h[2] + (h[3] - h[2]) * t) : [h[2] + 0.06, top]) s.box(h[0], v - 0.02, w - 0.07, h[1], v + 0.02, w - 0.026, IRON, 'klr') })
  head(s, a, b, w, [], false, '')
}
/** One of the round corners: joints all the way up. */
export function bend(s: Shape, half: number) {
  const [a, b] = [-half, half]; block(s, a, b, DOWN, PLINTH - 0.1, 0.12, GRANITE, 'kblr'); block(s, a, b, PLINTH - 0.1, PLINTH, 0.15, GRANITE, 'klr');
  const ring = (v0: number, v1: number, what: Paint) => stack(s, a, b, v0, v1, 0.05, what, JOINT, 0.545); ring(PLINTH, STRING[0], STONE); ring(STRING[1], BEAM[0], STONE); block(s, a, b, BEAM[1], CORNICE[0], 0.05, STONE, 'klr')
  shelf(s, a, b, [STRING[0] + 0.25, STRING[1]], 0.26, STONE, ''); shelf(s, a, b, [STRING[0], STRING[0] + 0.2], 0.1, STONE, ''); shelf(s, a, b, BEAM, 0.14, STONE, ''); shelf(s, a, b, [CORNICE[0], CORNICE[1]], 0.62, STONE, ''); block(s, a, b, CORNICE[1] - 0.02, PARAPET - 0.16, 0, STONE, 'klr', -0.3); block(s, a, b, PARAPET - 0.16, PARAPET, 0.08, STONE, 'klr', -0.4)
}
