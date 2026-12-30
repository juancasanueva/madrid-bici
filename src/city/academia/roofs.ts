/** The roofs of the Academia: low slopes of round tiles behind the gutter, the raised block over the great hall with a pyramid of glass on it, the court closed by zinc and glass, chimneys of brick with white caps. */
import { quad } from '../cortes/plan'
import { lid, run } from '../espana/mould'
import { paint, type P3, type Paint, type Shape } from '../shape'
import type { Spot } from '../thing'
import { CLAY, tiled } from '../villa/brickwork'
import { slope } from '../villa/far'
import { HOUSES } from './places'
import { BRICK, on, RED, STONE, TOP, wall, ZINC } from './plan'

/** How high the slopes begin and end; the walls of the raised block, its ridge, the top of the glass on it. */
export const FOOT = TOP + 0.03, RIDGE = 19.9, UP = { eaves: 21, ridge: 22.4, glass: 24.9 } as const
const OVER = 0.6, GLASS = paint([0.1, 0.125, 0.135], 'glass', { rough: 0.2, metal: 0.2 })
/** The court inside them, from the corner next to the street and the Prado on. */
export const COURT: Spot[] = [[14.9, -7.5], [15.1, -21.4], [-3.8, -22], [-4.1, -7.3]]
/** Each chimney: where it stands. */
export const CHIMNEYS: Spot[] = [[21.2, -1.5], [-1.9, -1.4], [-20.9, -1.3], [15, -6], [21.4, -8.2], [18.9, -13], [19.7, -18.8], [21.6, -22.4], [13, -26.2], [2, -28], [-5.2, -25.6], [-11.9, -26.8], [-21, -27.6]]
const p = ([u, w]: Spot, v: number): P3 => [u, v, w]
/** How high the tiles of the main body lie at a place: they rise from the gutter on all sides alike. */
export const over = ([u, w]: Spot) => FOOT + Math.min((RIDGE - FOOT) * (Math.min(-w, 22.6 - u, w + 29) / 7.5), RIDGE - FOOT)

function stack(s: Shape, at: Spot) {
  const [u, w] = at, v = over(at), low = v - 0.5, high = v + 1.35, box = (o: number, a: number, b: number, what: Paint, skip = 'b') => s.box(u - 0.42 - o, a, w - 0.34 - o, u + 0.42 + o, b, w + 0.34 + o, what, skip)
  box(0, low, high, BRICK); box(0.05, v + 0.02, v + 0.24, STONE, ''); box(0.07, high, high + 0.14, STONE, ''); box(0.02, high + 0.14, high + 0.3, RED); box(0.1, high + 0.3, high + 0.4, STONE, '')
}
/** A pyramid of glass between bars of zinc over a square on the plan; long: how long its ridge is. */
function glazed(s: Shape, [u0, w0, u1, w1]: readonly [number, number, number, number], v: number, top: number, long: number) {
  const m = (w0 + w1) / 2, c = (u0 + u1) / 2, [a, b, d, e]: P3[] = [[u0, v, w1], [u1, v, w1], [u1, v, w0], [u0, v, w0]], [l, r]: P3[] = [[c - long / 2, top, m], [c + long / 2, top, m]]
  s.box(u0 - 0.15, v - 1.2, w0 - 0.15, u1 + 0.15, v, w1 + 0.15, ZINC, 'b'); s.flat([a, b, r, l], GLASS).flat([d, e, l, r], GLASS).flat([b, d, r], GLASS).flat([e, a, l], GLASS); for (const [f, t] of [[a, l], [b, r], [d, r], [e, l], [l, r]]) s.bar(f, t, 0.16, 0.1, ZINC)
  const mix = (f: P3, t: P3, k: number): P3 => [f[0] + (t[0] - f[0]) * k, f[1] + (t[1] - f[1]) * k + 0.03, f[2] + (t[2] - f[2]) * k]; for (let i = 1; i < 12; i++) { const k = i / 12; s.bar(mix(a, b, k), mix(l, r, k), 0.05, 0.05, ZINC).bar(mix(e, d, k), mix(l, r, k), 0.05, 0.05, ZINC) } for (let i = 1; i < 6; i++) { const k = i / 6; s.bar(mix(b, d, k), r, 0.05, 0.05, ZINC).bar(mix(a, e, k), l, 0.05, 0.05, ZINC) }
}
export function roofs(s: Shape) {
  const [EAST, WEST, SOUTH, BACK] = HOUSES.main.ring as Spot[], [ne, nw, sw, se] = HOUSES.raised.ring as Spot[], [a, b] = COURT, o = OVER, hip: Spot = [-14.9, -7.35]; on(s, 0, 0)
  // Round the court: along the street, towards the Prado, along the back; at the corner of the two streets a short slope up to the raised block.
  tiled(s, p([EAST[0] - o, o], FOOT), p([WEST[0] + o, o], FOOT), p(a, RIDGE), p(hip, RIDGE)); tiled(s, p([WEST[0] + o, o], FOOT), p([SOUTH[0] + o, SOUTH[1] - o], FOOT), p(b, RIDGE), p(a, RIDGE)); slope(s, p([SOUTH[0] + o, SOUTH[1] - o], FOOT), p([BACK[0] - o, BACK[1] - o], FOOT), p(se, RIDGE), p(b, RIDGE))
  tiled(s, p([EAST[0] - o, -7.35], FOOT), p([EAST[0] - o, o], FOOT), p(hip, RIDGE - 0.01), p(hip, RIDGE)); s.flat([p([se[0] - 0.42, se[1]], FOOT - 0.1), p([BACK[0], BACK[1]], FOOT - 0.1), p([se[0] - 0.42, se[1]], RIDGE)], BRICK, true); s.flat([p(se, RIDGE), p([BACK[0] - 0.3, BACK[1] - o], FOOT), p([se[0] - 0.5, se[1]], FOOT - 0.2), p([se[0] - 0.5, se[1]], RIDGE)], STONE, true)
  for (const [f, t] of [[[WEST[0] + o, o], a], [[SOUTH[0] + o, SOUTH[1] - o], b], [[EAST[0] - o, o], hip]] as [Spot, Spot][]) s.bar(p(f, FOOT + 0.06), p(t, RIDGE + 0.06), 0.24, 0.15, CLAY)
  lid(s, [EAST, WEST, SOUTH, BACK], FOOT - 0.02, ZINC)
  // The court: a white parapet round it, a floor of zinc lower down, the two lights in it.
  run(s, [nw, a, b, sw], [[0.5, RIDGE - 0.4], [0.5, RIDGE + 0.42], [0.62, RIDGE + 0.44], [0.62, RIDGE + 0.56], [-0.1, RIDGE + 0.56], [-0.1, 18]], STONE, false); lid(s, COURT, 18.3, ZINC); glazed(s, [4.8, -19, 11.6, -12.2], 19.1, 21, 0.2); glazed(s, [-3, -18, 2.4, -12], 19, 19.7, 3)
  // The raised block: brick, a white cornice, its own low roof.
  for (const [f, t, low] of [[ne, nw, RIDGE - 0.4], [nw, sw, 18], [sw, se, RIDGE - 0.4], [se, ne, TOP]] as [Spot, Spot, number][]) { const l = wall(s, f, t); quad(s, 0, l, low, UP.eaves - 0.6, 0, BRICK) }
  on(s, 0, 0); run(s, [ne, nw, sw, se], [[0, UP.eaves - 0.9], [0.05, UP.eaves - 0.88], [0.06, UP.eaves - 0.5], [0.14, UP.eaves - 0.44], [0.16, UP.eaves - 0.34], [0.42, UP.eaves - 0.2], [0.46, UP.eaves - 0.06], [0.5, UP.eaves], [0, UP.eaves + 0.02]], STONE)
  const [u0, w0, u1, w1] = [-19.3, -19.3, -7.1, -10.6], e = 0.45, inner: Spot[] = [[u0, w1], [u1, w1], [u1, w0], [u0, w0]], rim: Spot[] = [[ne[0] - e, ne[1] + e], [nw[0] + e, nw[1] + e], [sw[0] + e, sw[1] - e], [se[0] - e, se[1] - e]]
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; tiled(s, p(rim[i], UP.eaves), p(rim[j], UP.eaves), p(inner[j], UP.ridge), p(inner[i], UP.ridge)); s.bar(p(rim[i], UP.eaves + 0.05), p(inner[i], UP.ridge + 0.05), 0.22, 0.14, CLAY) }
  glazed(s, [u0, w0, u1, w1], UP.ridge + 0.35, UP.glass, 4)
  // The hall on the Calle de Moreto: three slopes up to that block.
  const [near, inn, out, far] = HOUSES.hall.ring as Spot[], top = 19.7, l: P3 = [ne[0], top, -11.7], r: P3 = [se[0], top, -17.4]; const [A, B, C, D] = [[near[0] - o, near[1] + o], [inn[0], inn[1] + o], [out[0], out[1] - o], [far[0] - o, far[1] - o]] as Spot[]
  tiled(s, p(D, FOOT), p(A, FOOT), l, r); tiled(s, p(A, FOOT), p(B, FOOT), [l[0], top - 0.01, l[2]], l); tiled(s, p(C, FOOT), p(D, FOOT), r, [r[0], top - 0.01, r[2]]); s.bar(p(A, FOOT + 0.06), [l[0], top + 0.06, l[2]], 0.24, 0.15, CLAY).bar(p(D, FOOT + 0.06), [r[0], top + 0.06, r[2]], 0.24, 0.15, CLAY); lid(s, [near, inn, out, far], FOOT - 0.02, ZINC)
  for (const c of CHIMNEYS) stack(s, c)
}
