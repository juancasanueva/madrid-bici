/** What stands on the long balcony of the Banco de Bilbao: a storey of plain windows, a low balustrade, the tall columns with windows of bronze three rows high behind them, the same rows between flat pillars on the Calle de Sevilla; beam, cornice and the balustrade on it, a storey drawn back behind that. */
import { small } from '../../core/small'
import { ledge as lights } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import { along, ARCHITRAVE, AXES, BACKED, BASE, balusters, BAYS, BLOCKS, both, BRONZE, carve, COLUMNS, CORNICE, courses, DEEP, DOWN, fine, FLUTED, fluted, form, GILT, GREY, HALF, type Hole, INNER, LEFT, moulding, NECK, OUT, PALE, PEDESTAL, pillar, PILLARS, plain, PLINTH, RAIL, reveal, RIGHT, ROWS, SECOND, SHADED, SLAB, stack, STRING, teeth, TOP, WHITE, window } from './plan'

const SHAFT = 0.475, FLOOR = 13.2
/** A wall over the balcony with its windows, the string over it. */
function second(s: Shape, u0: number, u1: number, holes: Hole[], deep: number, cols: number, ends = '') {
  plain(s, u0, u1, SLAB[1], STRING[0] + 0.05, holes, GREY); for (const h of holes) { reveal(s, h, 0, deep, GREY); window(s, h, -deep, cols, [0.76], false, 0.06) }
  moulding(s, u0, u1, form([[0, STRING[0]], [0.24, STRING[0] + 0.18], [0.24, STRING[1]], [0, STRING[1] + 0.01]], [[0, STRING[0] - 0.02], [0.07, STRING[0] - 0.02], [0.09, STRING[0] + 0.06], [0.2, STRING[0] + 0.13], [0.24, STRING[0] + 0.18], [0.24, STRING[1] - 0.02], [0, STRING[1]]]), GREY, 0, 0, ends)
}
/** A column: a block, a turned foot, a shaft with hollows, a gilt head with two rolls, all before the wall behind it. */
function column(s: Shape, u: number, w: number) {
  const r = SHAFT, v = PEDESTAL, n = fine(20); s.box(u - 0.62, STRING[1], w - 0.55, u + 0.62, v - 0.1, w + 0.56, GREY, 'kb').box(u - 0.66, v - 0.1, w - 0.55, u + 0.66, v, w + 0.6, GREY, 'k')
  s.lathe([[r * 1.3, v], [r * 1.34, v + 0.07], [r * 1.3, v + 0.14], [r * 1.12, v + 0.18], [r * 1.1, v + 0.22], [r * 1.2, v + 0.28], [r * 1.16, v + 0.34], [r * 1.02, v + 0.38]], n, GILT, u, w); fluted(s, u, w, v + 0.38, NECK, r, GREY)
  s.lathe([[r * 0.87, NECK - 0.1], [r, NECK - 0.07], [r, NECK - 0.02], [r * 0.88, NECK + 0.02], [r * 0.88, ARCHITRAVE - 0.12]], fine(14), GILT, u, w); carve(s, 'ionic', u, NECK, w, 0.87)
}
/** What lies behind the columns: a floor, a wall with the three rows of windows, the ceiling. */
function behind(s: Shape, u0: number, u1: number, at: number[], half: number, deep: number) {
  const from = ROWS[0][0], to = ROWS[2][1]; plain(s, u0, u1, FLOOR - 0.3, ARCHITRAVE + 0.1, at.map((c): Hole => [c - half, c + half, from, to]), SHADED, -deep)
  for (const c of at) { reveal(s, [c - half, c + half, from, to], -deep, 0.16, BRONZE); stack(s, c, half, -deep - 0.14, 3) }
  s.flat([[u0, FLOOR, 0], [u1, FLOOR, 0], [u1, FLOOR, -deep], [u0, FLOOR, -deep]], GREY).flat([[u0, ARCHITRAVE, -deep], [u1, ARCHITRAVE, -deep], [u1, ARCHITRAVE, 0], [u0, ARCHITRAVE, 0]], PALE)
}
/** The beam over the columns, small blocks under the cornice, and that, out to the street; ends: where it meets nothing. */
function crown(s: Shape, u0: number, u1: number, ends = '') {
  const a = ARCHITRAVE, [c0, c1] = CORNICE, out = 0.95
  moulding(s, u0, u1, form([[0, a], [0.08, a], [0.08, 23.35], [0.02, 23.4], [0.02, c0 - 0.25], [0.3, c0], [out, c0 + 0.16], [out, c1], [-0.6, c1 + 0.03]], [[0, a], [0.03, a], [0.03, a + 0.26], [0.07, a + 0.28], [0.07, 23.2], [0.13, 23.24], [0.17, 23.36], [0.02, 23.4], [0.02, 23.95], [0.08, 23.98], [0.1, 24.06], [0.22, 24.1], [0.24, c0 - 0.06], [out - 0.16, c0], [out - 0.14, c0 + 0.16], [out - 0.04, c0 + 0.24], [out, c1 - 0.04], [-0.6, c1 + 0.03]]), GREY, 0, 0, ends)
  // Long blocks that carry the edge, teeth under them.
  along(u0 + 0.05, u1 - 0.05, 0.52, (u) => s.box(u - 0.13, c0 - 0.2, 0.2, u + 0.13, c0 + 0.01, out - 0.22, PALE, 'kt'), 1.7); teeth(s, u0, u1, 23.96, 24.08, 0.06, 0.16, 0.2, PALE)
}
/** The balustrade on the cornice: a plain course, turned posts between whole blocks; urns on some of them. */
function parapet(s: Shape, u0: number, u1: number, blocks: [number, number][], urns: number[], high = TOP) {
  const v = CORNICE[1], foot = 25.3, w = 0.12; s.box(u0, v, w - 0.24, u1, foot, w + 0.24, WHITE, 'b').box(u0, foot - 0.06, w - 0.28, u1, foot, w + 0.28, PALE, 'b'); balusters(s, u0, u1, foot, high - foot, w, PALE, blocks, 0.29)
  for (const u of urns) { s.box(u - 0.33, high + 0.03, w - 0.3, u + 0.33, high + 0.16, w + 0.3, PALE, 'b'); carve(s, 'urn', u, high + 0.16, w, 0.78) }
}
/** The storey drawn back behind it: a wall of flat fields between low piers, a ledge on top. */
function back(s: Shape, u0: number, u1: number, w: number) {
  const v = CORNICE[1] - 0.1, n = Math.max(2, Math.round((u1 - u0) / 2.6)), k = (u1 - u0) / n; plain(s, u0, u1, v, BACKED, [], WHITE, w); moulding(s, u0, u1, [[w, BACKED - 0.42], [w + 0.1, BACKED - 0.38], [w + 0.14, BACKED - 0.3], [w + 0.14, BACKED - 0.1], [w + 0.24, BACKED - 0.04], [w + 0.24, BACKED], [w - 0.5, BACKED + 0.02]], PALE, 0, 0, ''); s.box(u1 - 0.1, BACKED - 0.38, w, u1 + 0.01, BACKED, w + 0.15, PALE)
  for (let i = 0; i < n; i++) s.box(u0 + i * k + 0.3, 26.5, w, u0 + (i + 1) * k - 0.3, BACKED - 0.62, w + 0.05, PALE, 'k'); for (let i = 1; i < n; i++) s.box(u0 + i * k - 0.2, v, w, u0 + i * k + 0.2, BACKED - 0.1, w + 0.13, WHITE, 'kb')
}

/** Between the pavilions: five bays, six columns. */
export function colonnade(s: Shape) {
  let from = s.corners; second(s, -INNER, INNER, BAYS.map((c): Hole => [c - 0.96, c + 0.96, ...SECOND]), 0.36, 3); for (const c of BAYS) { s.box(c - 1.2, SECOND[1], 0, c + 1.2, SECOND[1] + 0.24, 0.07, PALE, 'k'); both((e) => s.box(c + e * 1.08 - 0.12, SLAB[1], 0, c + e * 1.08 + 0.12, SECOND[1], 0.05, GREY, 'kb')) }
  for (const u of COLUMNS) s.box(u - 0.62, SLAB[1], 0, u + 0.62, STRING[0], 0.09, GREY, 'ktb'); lights(s, from, BASE, SLAB[1])
  from = s.corners; behind(s, -INNER, INNER, BAYS, 1.5, DEEP); for (const u of COLUMNS) column(s, u, -0.49); balusters(s, -INNER, INNER, STRING[1], RAIL - STRING[1], -0.1, PALE, COLUMNS.map((u) => [u, 0.62] as const), 0.3); lights(s, from, BASE, FLOOR)
  from = s.corners; crown(s, -INNER, INNER); parapet(s, -INNER, INNER, [[-10.3, 0.42], ...COLUMNS.slice(1, -1).map((u): [number, number] => [u, 0.42]), [10.3, 0.42]], COLUMNS.slice(1, -1)); back(s, -INNER, INNER, -2.5); lights(s, from, BASE, CORNICE[1])
}
/** A pavilion, from its own middle: whole piers at its sides, two columns between them. */
export function front(s: Shape) {
  let from = s.corners; const q = 2.62; second(s, -HALF, HALF, [[-1.02, 1.02, ...SECOND]], 0.5, 3, 'lr'); s.box(-1.4, SECOND[1], 0, 1.4, SECOND[1] + 0.26, 0.09, PALE, 'k'); both((e) => { s.box(e * 1.21 - 0.17, SLAB[1], 0, e * 1.21 + 0.17, SECOND[1], 0.06, GREY, 'kb'); courses(s, Math.min(e * q, e * HALF), Math.max(e * q, e * HALF), SLAB[1], STRING[0], 0.06, 0.52); s.box(e * 2.05 - 0.6, SLAB[1], 0, e * 2.05 + 0.6, STRING[0], 0.1, GREY, 'ktb') }); lights(s, from, BASE, SLAB[1])
  from = s.corners; const deep = DEEP + OUT; behind(s, -q, q, [0], 1.6, deep)
  both((e) => { const [a, b] = e < 0 ? [-HALF, -q] : [q, HALF]; s.box(a, STRING[1], -deep, b, ARCHITRAVE, 0, BLOCKS, 'tkb').box(a - (e < 0 ? 0.08 : 0), STRING[1], 0, b + (e > 0 ? 0.08 : 0), PEDESTAL, 0.1, GREY, 'kb').box(a, ARCHITRAVE - 0.3, 0, b, ARCHITRAVE - 0.12, 0.07, GREY, 'k'); column(s, e * 2.05, -0.5) })
  balusters(s, -q, q, STRING[1], RAIL - STRING[1], -0.1, PALE, [[-2.05, 0.62], [2.05, 0.62]], 0.3); lights(s, from, BASE, FLOOR)
  from = s.corners; crown(s, -HALF, HALF, 'lr'); parapet(s, -HALF, HALF, [[-3.5, 0.78], [3.5, 0.78]], []); lights(s, from, BASE, CORNICE[1])
}
/** The sides of what stands before the rest, from the ground to the beam: left and right, so deep. */
export function flanks(s: Shape, u0: number, u1: number, deep: number) { for (const [u, a, b] of [[u0, -deep, 0], [u1, 0, -deep]]) s.flat([[u, DOWN, a], [u, DOWN, b], [u, ARCHITRAVE + 0.1, b], [u, ARCHITRAVE + 0.1, a]], BLOCKS) }
/** The narrow strip between the curve and the Calle de Sevilla, set back behind both: its ledges run through. */
export function seam(s: Shape) {
  const [a, b, w] = [LEFT - 1, LEFT + 0.1, -0.62]; plain(s, a, b, DOWN, CORNICE[1], [], BLOCKS, w)
  for (const [v0, v1, out] of [[DOWN, PLINTH[1], 0.1], [SLAB[0], SLAB[1], 0.5], [STRING[0], STRING[1], 0.2], [ARCHITRAVE, CORNICE[0] - 0.3, 0.4], [CORNICE[0] - 0.3, CORNICE[0], 0.6], [CORNICE[0], CORNICE[1], 0.75], [CORNICE[1], TOP, 0.2]] as const) s.box(a, v0, w, b, v1, w + out, v0 > 24 ? PALE : GREY, 'klr')
}
/** The Calle de Sevilla: four storeys of seven windows between flat pillars, every second of them with hollows. */
export function grid(s: Shape) {
  let from = s.corners; const a = PILLARS[0] - 0.3, b = PILLARS[7] + 0.3, d = 0.42
  second(s, LEFT, RIGHT, AXES.map((u): Hole => [u - 0.86, u + 0.86, ...SECOND]), 0.36, 3, 'lr'); for (const u of PILLARS) pillar(s, u, 0.3, SLAB[1], STRING[0], 0.07, GREY); courses(s, LEFT, a, SLAB[1], STRING[0], 0.06, 0.52); courses(s, b, RIGHT, SLAB[1], STRING[0], 0.06, 0.52); lights(s, from, BASE, SLAB[1])
  from = s.corners; plain(s, LEFT, RIGHT, STRING[1] - 0.05, ARCHITRAVE + 0.05, [[a, b, ROWS[0][0] - 0.1, ROWS[2][1] + 0.1]], BLOCKS); reveal(s, [a, b, ROWS[0][0] - 0.1, ROWS[2][1] + 0.1], 0, d + 0.02, GREY)
  for (const u of AXES) stack(s, u, 0.86, -d, 3, true); PILLARS.forEach((u, i) => pillar(s, u, 0.3, ROWS[0][0] - 0.1, ROWS[2][1] + 0.1, 0.05, GREY, FLUTED.includes(i), -d)); s.box(a, ROWS[0][0] - 0.1, -d, b, ROWS[0][0], -0.1, GREY, 'klr').box(a, ROWS[2][1], -d, b, ROWS[2][1] + 0.1, -0.1, GREY, 'klr')
  s.box(LEFT, STRING[1], 0, RIGHT, 13.55, 0.1, GREY, 'kb'); if (!small) for (const u of AXES) s.box(u - 0.78, 13.1, 0.1, u + 0.78, 13.45, 0.13, PALE, 'k'); lights(s, from, BASE, STRING[1])
  from = s.corners; crown(s, LEFT, RIGHT, 'lr'); parapet(s, LEFT, RIGHT, [[-8.9, 0.85], [-2.9, 0.45], [2.9, 0.45], [8.55, 0.86]], [], TOP - 0.15); back(s, LEFT - 0.4, 8.5, -2.3); s.box(8.2, CORNICE[1] - 0.1, -3.4, 8.5, BACKED, -2.3, WHITE, 'kfb'); lights(s, from, BASE, CORNICE[1])
}
