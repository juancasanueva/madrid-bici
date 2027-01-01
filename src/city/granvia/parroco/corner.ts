/** The corner of the priest's house, told from the axis of its bay: a door between pillars, great brackets over it, on them the bay with an arched window under a gable of scrolls and narrow windows in its round sides. */
import { small } from '../../../core/small'
import { dragged, posts } from '../../cibeles/masonry'
import { outline, pierced, type Opening } from '../../jeronimos/gothic'
import { quoins, vase } from '../../jose/plan'
import type { Shape } from '../../shape'
import type { Spot } from '../../thing'
import { facet } from '../../wound'
import { block, both, carve, coin, curl, glazed, moulding, own, plain, quad, reveal, run, slab, stack, tendril, type Hole } from '../../canalejas/plan'
import { lid } from '../../espana/mould'
import { arched, ARCHED, AROUND, bars, BLOCKS, CREAM, DOOR, DOWN, EDGE, FLAT, FLOOR, FOOT, framed, GREY, GROUND, LEDGE, LEFT, LID, light, NEAR, PANEL, RIGHT, SHADE, SHOULDER, STONE, tucked, UPPER, urn, wider, WOOD } from './plan'
import { BAY } from '../places'
import { balusters, lids } from './front'

const TOP = LEDGE[0] + 0.05, MID = 1.55
/** The wall in the street. */
export function street(s: Shape, low: (u: number) => number) {
  const [a, b, c, d] = GROUND; for (const [p, q, e] of [[a, b, -1], [c, d, 1]] as const) facet(s, p, q, (long) => {
    quad(s, 0, long, DOWN, TOP, 0, BLOCKS); block(s, 0, long, DOWN, FOOT, 0.12, BLOCKS, 'kb'); const m = long / 2 + e * 0.08; stack(s, m - 0.34, m + 0.34, FOOT, 4.62, 0.14, GREY, SHADE, 0.62); block(s, m - 0.42, m + 0.42, 4.62, 4.86, 0.24, GREY)
    // Over the ledge a strip that hangs from the shell under the round side.
    slab(s, [[m - 0.3, 5.75], [m, 5.55], [m + 0.3, 5.75], [m + 0.3, 7.1], [m - 0.3, 7.1]], 0, 0.08, GREY, false, 'k'); block(s, m - 0.38, m + 0.38, 7.1, 7.28, 0.16, GREY); cove(s, long / 2 - e * 0.12, long)
  })
  facet(s, b, c, (long) => {
    const m = long / 2, door: Hole = [m - 1.02, m + 1.02, DOWN, 4.25], over: Hole = [m - 0.64, m + 0.64, 5.75, 7]; plain(s, 0, long, DOWN, TOP, [door, over], BLOCKS); light(s, over, { rows: [] }); framed(s, over, 0.16); block(s, over[0] - 0.22, over[1] + 0.22, over[2] - 0.1, over[2], 0.2, GREY)
    // The carved door of two leaves under a light with a fan of rays.
    const step = low(0) + 0.16, back = -0.38; reveal(s, door, 0, 0.42, GREY); s.box(door[0], DOWN, -0.42, door[1], step, 0.12, BLOCKS, 'kb').box(door[0], 3.42, back, door[1], 3.56, back + 0.12, DOOR, 'klr'); glazed(s, [door[0], door[1], 3.56, door[3]], back - 0.02, own(), 1, [], 0.06, DOOR); if (!small) for (let i = 1; i < 8; i++) { const t = (i / 8) * Math.PI; s.bar([m, 3.58, back + 0.05], [m + Math.cos(t) * 0.94, 3.58 + Math.sin(t) * 0.6, back + 0.05], 0.03, 0.03, DOOR) }
    quad(s, door[0], door[1], step, 3.42, back - 0.045, WOOD); for (const [p, q] of [[door[0], m - 0.012], [m + 0.012, door[1]]]) { s.box(p, step, back - 0.04, q, 3.42, back + 0.02, DOOR, 'ktb'); for (const [v0, v1] of [[step + 0.14, step + 0.85], [step + 0.98, 2.3], [2.43, 3.3]]) { quad(s, p + 0.12, q - 0.12, v0, v1, back + 0.022, PANEL); slab(s, [[p + 0.2, v0 + 0.08], [q - 0.2, v0 + 0.08], [q - 0.2, v1 - 0.08], [p + 0.2, v1 - 0.08]], back + 0.02, back + 0.06, DOOR, false, 'k'); if (!small) coin(s, (p + q) / 2, (v0 + v1) / 2, back + 0.065, 0.13, PANEL, 8) } }
    framed(s, [door[0], door[1], FOOT, door[3]], 0.24, 0.1, 0, 0.12); both((e) => { const [p, q] = [m + e * 1.3, m + e * MID]; block(s, p, q, FOOT, 4.86, 0.06, GREY, 'kb'); block(s, m + e * 1.02, q, DOWN, FOOT, 0.16, BLOCKS, 'kb') }); slab(s, [[m - 0.16, 4.2], [m + 0.16, 4.2], [m + 0.24, 4.9], [m - 0.24, 4.9]], 0, 0.26, GREY, false, 'k')
    both((e) => { const u = m + e * 1.08; curl(s, u, LEDGE[0], 2.05, 0.9, 0.46, 0, GREY); if (!small) for (const d of [-0.13, 0.13]) curl(s, u + d, LEDGE[0], 2.1, 0.95, 0.1, 0, GREY); block(s, u - 0.29, u + 0.29, 5.5, 5.92, 0.26, GREY); block(s, u - 0.29, u + 0.29, LEDGE[0] - 0.14, LEDGE[0], 1, GREY, 'kt'); curl(s, m + e * 0.36, LEDGE[0], 0.42, 0.8, 0.26, 0, GREY) })
  })
  run(s, tucked(GROUND), [[0, 4.86], [0.06, 4.88], [0.1, 5.1], [0.28, 5.16], [0.32, 5.32], [0.4, 5.36], [0.4, 5.44], [0, 5.52]], GREY, false)
}
/** The hollow under a round side of the bay. */
function cove(s: Shape, m: number, long: number) { const n = small ? 3 : 5, k = Math.min(0.52, long / 2); for (let i = 0; i < n; i++) { const [p, q] = [i / n, (i + 1) / n].map((t): Spot => [(1 - Math.cos((t * Math.PI) / 2)) * 0.3, 7.28 + Math.sin((t * Math.PI) / 2) * (LEDGE[0] - 7.26)]), [x, y] = [0.3 + (k - 0.3) * (i / n), 0.3 + (k - 0.3) * ((i + 1) / n)]; s.flat([[m - x, p[1], p[0]], [m + x, p[1], p[0]], [m + y, q[1], q[0]], [m - y, q[1], q[0]]], GREY).flat([[m + x, p[1], p[0]], [m + x, p[1], 0], [m + y, q[1], 0], [m + y, q[1], q[0]]], GREY).flat([[m - x, p[1], 0], [m - x, p[1], p[0]], [m - y, q[1], q[0]], [m - y, q[1], 0]], GREY) } }

/** A round side of the bay, drawn on its round wall: a narrow window on either floor, under the lower one a great scroll. */
export function side(s: Shape, e: number) {
  const [n, f] = [NEAR * BAY.r, EDGE * BAY.r], [a, b] = e > 0 ? [n, f] : [-f, -n], [p, q] = e > 0 ? [n, f + 0.42] : [-f - 0.42, -n], c = e * 2.1, holes: Hole[] = [[c - 0.36, c + 0.36, ARCHED[0], 11.85], [c - 0.36, c + 0.36, ...UPPER]]; plain(s, a, b, LEDGE[1] - 0.05, LID[0] + 0.05, holes, CREAM)
  for (const h of holes) { light(s, h, { cols: 2, rows: [0.2, 0.4, 0.6, 0.8] }); framed(s, h, 0.13) } slab(s, [[c - 0.55, 12.05], [c + 0.55, 12.05], [c + 0.46, 12.5], [c - 0.46, 12.5]], 0, 0.08, GREY, false, 'k'); carve(s, 'shell', c, 12.27, 0.1, 0.34); moulding(s, p, q, [[0, 12.5], [0.06, 12.52], [0.09, 12.64], [0.24, 12.7], [0.28, 12.78], [0.28, 12.84], [0, 12.88]], GREY, 0, 0, '')
  slab(s, [[c - 0.56, 12.86], [c + 0.56, 12.86], [c + 0.5, UPPER[0] - 0.09], [c - 0.5, UPPER[0] - 0.09]], 0, 0.07, GREY, false, 'k'); block(s, c - 0.6, c + 0.6, UPPER[0] - 0.09, UPPER[0], 0.18, GREY); bars(s, c - 0.44, c + 0.44, UPPER[0], 0.36, 0.13)
  // The scroll sweeps down from the frame of the great window and rolls up under the narrow one.
  const in0 = e * (n + 0.02), at = (x: number, v: number): Spot => [in0 + e * x, v], sweep: Spot[] = [at(0, 9.75), at(0.07, 9.3), at(0.24, 8.98), at(0.5, 8.86), at(0.74, 9.02), at(1.0, 9.06), at(1.16, 8.86), at(1.1, 8.6), at(0.85, 8.45), at(0, 8.4)]; slab(s, e > 0 ? [...sweep].reverse() : sweep, 0, 0.12, GREY, false, 'k'); if (!small) tendril(s, in0 + e * 0.9, 8.76, 0.125, 0.2, e > 0 ? Math.PI : 0, -e * 1.4, SHADE, 0.03, 10); for (const v of [10.1, 10.7]) block(s, in0, in0 + e * 0.1, v, v + 0.34, 0.12, GREY)
  block(s, a, b, 11.95, 12.03, 0.05, GREY); lids(s, p, q, [])
}
/** The flat middle of the bay, drawn on its own wall, u from its middle. */
export function middle(s: Shape) {
  const k = FLAT.half, v0 = LEDGE[1] - 0.05, rail: Hole = [-1, 1, 8.5, 9.2], h: Opening = { c: 0, foot: ARCHED[0], from: 11.45, r: 1, rise: 0.4 }, up: Hole = [-0.96, 0.96, UPPER[0] + 0.05, 15.5]
  plain(s, -k, k, v0, ARCHED[0], [rail], GREY); balusters(s, rail); pierced(s, -k, k, ARCHED[0], 13, [h], CREAM, 0.3, GREY); arched(s, h, -0.3, [-0.5, 0, 0.5], 5); dragged(s, outline(h), [[0, 0], [0, 0.1], [0.13, 0.1], [0.16, 0.16], [0.24, 0.16], [0.24, 0]], GREY); both((e) => quoins(s, e * k, -e as 1 | -1, ARCHED[0], 11.6, GREY, [0.13, 0.22], 0.12))
  plain(s, -k, k, 13, LID[0] + 0.05, [up], CREAM); light(s, up, { deep: 0.26, cols: 4, rows: [0.25, 0.5, 0.75] }); block(s, -0.12, 0.12, up[2], up[3], -0.1, WOOD, 'ktb', -0.26); framed(s, up, 0.1); both((e) => { const [p, q] = [e * 1.08, e * k]; block(s, p, q, 13, 15.3, 0.1, GREY, 'kb'); block(s, p - e * 0.05, q, 15.3, 15.5, 0.17, GREY, 'k'); block(s, p - e * 0.02, q, 15.5, 15.7, 0.13, GREY, 'k'); if (!small) quad(s, Math.min(p, q) + 0.07, Math.max(p, q) - 0.07, 13.9, 15.15, 0.105, SHADE) })
  // The gable of scrolls: it swings up from both ends to a shield and carries an urn.
  const half: Spot[] = [[k + 0.08, 12.2], [k + 0.08, 12.84], [1.16, 12.92], [0.93, 13.1], [0.78, 13.4], [0.7, 13.78], [0.72, 14.05], [0.6, 14.2], [0.34, 14.16], [0.3, 14.32]], all: Spot[] = [...half, ...half.map(([x, y]): Spot => [-x, y]).reverse()]
  slab(s, all, 0, 0.16, GREY, false, 'k'); both((e) => dragged(s, (e > 0 ? half.slice(1, 7) : half.slice(1, 7).reverse()).map(([x, y]): Spot => [e * x, y]).reverse(), [[-0.02, 0.1], [-0.02, 0.28], [0.1, 0.32], [0.12, 0.1]], GREY)); both((e) => scroll(s, e * 0.62, 14.06, e))
  carve(s, 'cartela', 0, 13.42, 0.2, 0.66); block(s, -0.36, 0.36, 14.3, 14.44, 0.36, GREY, 'k', -0.02); urn(s, 0, 14.42, 0.17, 0.95); both((e) => { block(s, e * 0.98, e * 1.4, 12.86, 13.02, 0.34, GREY); vase(s, e * 1.2, 13.02, 0.17, 0.72, GREY) })
  lids(s, -k, k, [], 'lr')
}
/** The end of such a swing, rolled up. */
const scroll = (s: Shape, u: number, v: number, e: number) => { const n = small ? 8 : 14; slab(s, Array.from({ length: n }, (_, i): Spot => { const a = (i / n) * Math.PI * 2; return [u + Math.cos(a) * 0.17, v + Math.sin(a) * 0.17] }), 0.1, 0.36, GREY, false, 'k'); if (!small) tendril(s, u, v, 0.365, 0.14, e > 0 ? Math.PI : 0, e * 1.2, SHADE, 0.022, 8) }

/** What holds the bay together, drawn on its plan: the shoulders beside it, the sides of its middle, the slab under it, its floor, the stone rail. */
export function body(s: Shape) {
  const v0 = LEDGE[0], [x, w] = SHOULDER, l = LEFT[1], r = RIGHT[RIGHT.length - 2]; for (const [p, q] of [[[-x, w], l], [r, [x, w]]] as [Spot, Spot][]) run(s, [p, q], [[0, v0], [0, LID[1]]], BLOCKS, false)
  s.box(-FLAT.half, v0, FLAT.w - 0.6, FLAT.half, LID[1], FLAT.w, CREAM, 'fkbt'); lid(s, [...AROUND, [x, 2.6], [-x, 2.6]], v0 + 0.005, GREY, true); lid(s, [...AROUND, [x, 1.2], [-x, 1.2]], LID[1] + 0.005, FLOOR)
  run(s, tucked(AROUND), [[-0.05, v0], [0.1, v0], [0.14, v0 + 0.12], [0.24, v0 + 0.18], [0.26, LEDGE[1] - 0.06], [0.12, LEDGE[1]], [-0.05, LEDGE[1] + 0.01]], GREY, false); run(s, tucked(AROUND), [[0.3, LID[1] - 0.06], [0.4, LID[1] - 0.02], [0.38, LID[1] + 0.012], [-0.05, LID[1] + 0.02]], GREY, false)
  const line: Spot[] = [[-3.15, 3.1], ...wider(AROUND, 0.14), [3.15, 3.1]]; posts(s, line, LID[1], STONE - LID[1], GREY, small ? 0.5 : 0.26, 0.15); both((e) => { const u = e * (FLAT.half + 0.02); s.box(u - 0.2, LID[1], FLAT.w - 0.04, u + 0.2, STONE + 0.02, FLAT.w + 0.36, GREY, 'b') })
}
