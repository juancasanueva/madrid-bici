/** The roofs of the old house: low slopes of tiles behind the wall over its cornice, over the cross wing between its two courts and along the Calle del Reloj; the courts closed by a flat roof with a light in it. */
import { quad } from '../cortes/plan'
import { lid } from '../espana/mould'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { chimney } from '../villa/brickwork'
import { gabled, slope } from '../villa/far'
import { HOUSES } from './places'
import { on, ROSY, STEEL, TOP, wall, ZINC } from './plan'

/** Where the slopes begin, where they end. */
export const FOOT = 13.05, RIDGE = 15.6
const p = ([u, w]: Spot, v: number): P3 => [u, v, w]
/** Two slopes over a wing whose sides are not square to one another: its corners, the ends of its ridge. */
function wing(s: Shape, [a, b, c, d]: Spot[], from: Spot, to: Spot) { slope(s, p(a, FOOT), p(b, FOOT), p(to, RIDGE), p(from, RIDGE)); slope(s, p(c, FOOT), p(d, FOOT), p(from, RIDGE), p(to, RIDGE)) }

export function roofs(s: Shape) {
  on(s, 0, 0); const { side, back, cross, courts } = HOUSES, o = 0.42
  // Along the square, up the Calle del Reloj, along the back: one ridge that turns twice.
  const near: Spot = [82.2, -4.9], far: Spot = [87.6, -39], end: Spot = [2.6, -39.6]; wing(s, [[17.6, -o], [84.2, -o], [79.6, -9.7], [17.6, -9.7]], [17.6, -4.9], near); wing(s, [[84.2, -o], [94.6, -43.4], [81.5, -34.5], [79.6, -9.7]], near, far); wing(s, [[94.6, -43.4], [3.6, -43.4], [1, -34.9], [81.5, -34.5]], far, end); slope(s, p([3.6, -43.4], FOOT), p([0.4, -36], FOOT), p(end, RIDGE), p(end, RIDGE))
  // Floors under the edges of the slopes, up to the walls.
  for (const ring of [HOUSES.front.ring, side.ring, back.ring] as Spot[][]) lid(s, ring, FOOT - 0.02, ZINC); s.flat([p([17.61, -9.7], FOOT), p([17.61, -o], FOOT), p([17.61, -4.9], RIDGE)], ROSY, true)
  const [a, b, c] = cross.ring as Spot[]; gabled(s, [a[0], c[1] - 3, b[0], a[1] + 3], cross.eaves, RIDGE + 0.4, 'w', false, 0.4, ROSY)
  // The courts: walls down to a flat roof of zinc, a long light in each.
  const ring = courts.ring as Spot[], inner: [Spot, Spot][] = [[ring[1], ring[0]], [ring[3], ring[2]], [ring[2], ring[1]], [a, [a[0], c[1]]], [[b[0], c[1]], b]]; inner.forEach(([f, t]) => { const l = wall(s, f, t); quad(s, 0, l, courts.eaves - 0.2, TOP - 0.4, 0, ROSY) }); on(s, 0, 0); lid(s, ring, courts.eaves, ZINC)
  for (const [x0, x1] of [[23, 35], [63, 75]]) { const m = -22, v = courts.eaves; s.flat([[x0, v, m + 5], [x1, v, m + 5], [x1, v + 2, m], [x0, v + 2, m]], STEEL).flat([[x1, v, m - 5], [x0, v, m - 5], [x0, v + 2, m], [x1, v + 2, m]], STEEL); for (const x of [x0, x1]) s.flat([[x, v, m - 5], [x, v, m + 5], [x, v + 2, m]], ZINC, true) }
  for (const [u, w] of [[28, -6.4], [36.5, -6.2], [66, -6.3], [74, -6.5], [30, -37], [62, -37]] as Spot[]) chimney(s, u, w, RIDGE - 1, 1.6)
}
