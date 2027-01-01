/** The bell tower of San Manuel y San Benito on the corner of the Calle de Alcalá: a foot as high as the church, a slim shaft with sunk fields and slits one over another, a gallery under open arches with the bells, a stepped spire of brown stone with an iron cross. */
import { small } from '../../core/small'
import { cross } from '../almudena/towers'
import { bell } from '../encarnacion/plan'
import { run } from '../espana/mould'
import { balusters, DARK } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { along, BRONZE, brim, corbels, CORNICE, CREST, crest, DEEP, DOWN, edge, EDGE, fine, glass, GRANITE, hood, IRON, leaf, LIGHT, LOWER, MIDDLE, on, panel, pinnacle, PLINTH, pointed, quad, risen, round, sides, SMOOTH, SPIRED, star, starred, STONE, type Lancet } from './plan'

const AXIS: Spot = [0, -2.7], BODY = 2.7, SHAFT = 2.32
/** The stage of the bells: where it begins, half as wide, its openings, its edge. */
export const BELFRY = { foot: 28.65, half: 2.1, from: 31.75, open: 1.12, edge: 34.9 }
/** The spire: from where to where, the top of its cross. */
export const SPIRE = { foot: 35.3, tip: 41.5, cross: 45 }
/** The slits of the shaft: their sills. */
const SLITS = [15.9, 19.1, 22.3]
const square = (half: number): Spot[] => [[-half, half], [half, half], [half, -half], [-half, -half]]
const belt = (s: Shape, half: number, form: Spot[], what = LIGHT) => { on(s, ...AXIS); run(s, square(half), form, what) }

function foot(s: Shape) {
  sides(s, AXIS, BODY, (k) => {
    const h = BODY, slit: Lancet = { c: 0, half: 0.26, sill: 4.95, from: 5.85, rise: 0.46 }, high: Lancet = { c: 0, half: 0.3, sill: 12.15, from: 13.1, rise: 0.5 }
    if (k === 2) { quad(s, -h, h, CORNICE[0] - 2, CORNICE[1], 0, STONE); return }
    risen(s, -h, h, DOWN, () => LOWER[0] + 0.1, 0, STONE, pointed(slit), 0.3, DEEP, 2); glass(s, slit, -0.3, DARK); hood(s, edge(slit, small ? 4 : 8), 0.14, 0, 0.1)
    // The string climbs over the little window.
    hood(s, [[-h, 4.7], [-0.75, 4.7], [-0.75, 6.42], [0.75, 6.42], [0.75, 4.7], [h, 4.7]], 0.12, 0, 0.09)
    // Thin rods up its foot, with rings.
    for (const u of [-1.4, 1.4]) { s.lathe([[0.06, 2.5], [0.06, 4.7]], small ? 4 : 6, LIGHT, u, 0.02); if (!small) for (const v of [2.7, 3.3, 3.9, 4.5]) for (const c of [u, Math.sign(u) * (h - 0.02)]) s.box(c - 0.16, v, 0, c + 0.16, v + 0.07, 0.12, LIGHT, 'k') }
    quad(s, -h, h, LOWER[0], MIDDLE[0] + 0.1, 0, STONE); starred(s, -0.78, 0.78, 7.15, 8.75, 1); for (const e of [-1, 1]) { panel(s, e * 1.55 - 0.3, e * 1.55 + 0.3, 7.25, 8.65); s.lathe([[0.12, 2.5], [0.12, LOWER[0]]], small ? 5 : 8, LIGHT, e * (h - 0.02), 0.02); s.lathe([[0.12, LOWER[1]], [0.12, MIDDLE[0]]], small ? 5 : 8, LIGHT, e * (h - 0.02), 0.02) }
    // Three blind arches over the gallery, a slit in the middle one.
    risen(s, -h, h, MIDDLE[0], () => CORNICE[1], 0, STONE, pointed(high), 0.3, DEEP, 2); glass(s, high, -0.3, DARK); for (const e of [-1, 0, 1]) hood(s, edge({ c: e * 1.14, half: 0.42, sill: 11, from: 12.9, rise: 0.66 }, small ? 4 : 10), 0.13, 0, 0.11); if (!small) for (const u of [-1.71, -0.57, 0.57, 1.71]) s.lathe([[0.1, 10.9], [0.06, 11.05], [0.06, 12.7], [0.11, 12.9]], 7, LIGHT, u, 0.06)
    for (const e of [-1, 1]) panel(s, e * 2.2 - 0.2, e * 2.2 + 0.2, 10.9, 13.3)
    corbels(s, -h, h, CORNICE[0] - 0.2, 0.26, 0.24); corbels(s, -h, h, MIDDLE[0] - 0.2, 0.24, 0.18)
    // The gallery on the cornice half way up: posts, a gabled stone at each corner and in the middle, arches between them.
    const w = 0.12, v0 = MIDDLE[1], v1 = 10.5; s.box(-h - 0.12, v0, w - 0.1, h + 0.12, v0 + 0.16, w + 0.08, LIGHT, 'b').box(-h - 0.12, v1 - 0.16, w - 0.1, h + 0.12, v1, w + 0.08, LIGHT, ''); along(-h + 0.5, h - 0.5, 0.4, (u) => s.box(u - 0.05, v0 + 0.16, w - 0.04, u + 0.05, v1 - 0.16, w + 0.05, LIGHT, 'tbk'))
    for (const u of [-h, -1.1, 1.1, h]) { const far = Math.abs(u) > 2, r = far ? 0.24 : 0.15; s.box(u - r, v0, w - 0.14, u + r, far ? 10.95 : 10.7, w + 0.14, LIGHT, 'b'); if (far) leaf(s, u, 10.95, 0.5, 0.6, w - 0.1, w + 0.1); else pinnacle(s, u, 10.7, w, 0.5, 0.09) }
  })
  belt(s, BODY, [[0.3, DOWN], [0.3, PLINTH - 0.14], [0.14, PLINTH], [0.14, 2.3], [0.02, 2.5]], GRANITE); belt(s, BODY, brim([PLINTH + 0.42, PLINTH + 0.6], 0.24)); belt(s, BODY, brim(LOWER, 0.24)); belt(s, BODY, brim([MIDDLE[0], MIDDLE[1]], 0.3, 0.1)); belt(s, BODY, brim(CORNICE, 0.36, 0.5))
  sides(s, AXIS, BODY, () => { crest(s, -BODY + 0.3, BODY - 0.3, CORNICE[1] - 0.02, CREST, 0.3, 0.44, 0.16); for (const e of [-1, 1]) leaf(s, e * (BODY + 0.1), CORNICE[1], 0.62, 1.55, 0.02, 0.2) })
}
function shaft(s: Shape) {
  const h = SHAFT, top = 27.5, f = 1.34; sides(s, AXIS, h, () => {
    for (const e of [-1, 1]) quad(s, ...([e * h, e * f].sort((a, b) => a - b) as [number, number]), CORNICE[1] - 0.1, top, 0, SMOOTH); quad(s, -f, f, 24.3, top, 0, SMOOTH)
    // The sunk field: three tall blind arches that cross one another at their heads, slits in the middle.
    const back = -0.16; for (const e of [-1, 1]) s.flat(e < 0 ? [[-f, 14.4, 0], [-f, 14.4, back], [-f, 24.3, back], [-f, 24.3, 0]] : [[f, 14.4, back], [f, 14.4, 0], [f, 24.3, 0], [f, 24.3, back]], DEEP); s.flat([[-f, 24.3, back], [f, 24.3, back], [f, 24.3, 0], [-f, 24.3, 0]], DEEP)
    const cuts = [14.4, ...SLITS.slice(1).map((v) => v - 1.2), 24.3]; SLITS.forEach((v, i) => { const l: Lancet = { c: 0, half: 0.3, sill: v, from: v + 0.72, rise: 0.46 }, clear = f; risen(s, -clear, clear, cuts[i], () => cuts[i + 1], back, STONE, pointed(l), 0.26, DEEP, 2); glass(s, l, back - 0.26, DARK); s.box(-0.36, v - 0.12, back, 0.36, v, back + 0.1, LIGHT, 'k') })
    for (const u of [-0.47, 0.47]) s.box(u - 0.075, 14.5, back, u + 0.075, 22.9, 0.02, LIGHT, 'kb'); for (const u of [-f + 0.05, f - 0.05]) s.box(u - 0.05, 14.5, back, u + 0.05, 22.9, 0.03, LIGHT, 'kb')
    for (const c of [-0.9, 0, 0.9]) hood(s, edge({ c, half: 0.42, sill: 22.9, from: 22.9, rise: 0.9 }, small ? 4 : 10, false), 0.11, back, 0.05); if (!small) for (const c of [-0.45, 0.45]) hood(s, edge({ c, half: 0.42, sill: 22.9, from: 23.15, rise: 1 }, 10, false), 0.09, back, 0)
    for (const e of [-1, 0, 1]) panel(s, e * 0.9 - 0.38, e * 0.9 + 0.38, 24.45, 24.95)
    // Three little arches under the gallery: the middle one open, lattice in the others.
    hood(s, [[-h, 25.1], [h, 25.1]], 0.16, 0, 0.14, LIGHT, true); for (const e of [-1, 0, 1]) { const l: Lancet = { c: e * 1.12, half: 0.36, sill: 25.42, from: 26.15, rise: 0.56 }; s.flat([...edge(l, 8)].reverse().map(([u, v]) => [u, v, 0.016]), e ? DEEP : IRON); hood(s, edge(l, small ? 4 : 10), 0.12, 0, 0.13); if (e) star(s, l.c, 25.9, 0.28) } for (const u of [-1.68, -0.56, 0.56, 1.68]) s.lathe([[0.13, 25.34], [0.07, 25.46], [0.07, 26.04], [0.13, 26.2]], small ? 5 : 8, LIGHT, u, 0.08)
    if (!small) for (const e of [-1, 1]) s.lathe([[0.09, 14.5], [0.09, 27]], 7, LIGHT, e * (h - 0.02), -0.02)
    corbels(s, -h, h, 27.65, 0.34, 0.34, 0.36)
  })
  belt(s, SHAFT, [[0, 26.95], [0.06, 27], [0.06, 27.2], [0, 27.26]]); belt(s, SHAFT, [[0, 27.3], [0.1, 27.4], [0.1, 27.6], [0.34, 28], [0.36, 28.14], [0.52, 28.24], [0.54, 28.55], [0.3, BELFRY.foot], [-0.4, BELFRY.foot + 0.02]])
  // The gallery round the bells.
  sides(s, AXIS, SHAFT + 0.34, () => { const g = SHAFT + 0.34; balusters(s, -g, g, BELFRY.foot, 0, 1.06, LIGHT, small ? 0.5 : 0.27, small ? 4 : 6); for (const u of [-g, -g / 3, g / 3]) s.box(u - 0.17, BELFRY.foot, -0.2, u + 0.17, BELFRY.foot + 1.14, 0.2, LIGHT, 'b') })
}
function bells(s: Shape) {
  const { foot: v0, half: h, from, open, edge: end } = BELFRY, arch: Lancet = { c: 0, half: open, sill: v0, from, rise: 1.5 }; on(s, ...AXIS); s.flat([[-h, v0 + 0.03, h], [h, v0 + 0.03, h], [h, v0 + 0.03, -h], [-h, v0 + 0.03, -h]], SMOOTH).flat([[-h, 34.4, -h], [h, 34.4, -h], [h, 34.4, h], [-h, 34.4, h]], DEEP)
  const tip = (u: number) => Math.max(end, 36.35 - Math.abs(u) * 1.3); sides(s, AXIS, h, () => {
    risen(s, -h, h, v0, tip, 0, SMOOTH, pointed(arch), 0.72, SMOOTH, small ? 4 : 10, [-1.115, 0, 1.115])
    // Seen from within: the back of the same wall.
    const o = pointed(arch), xs = Array.from({ length: 9 }, (_, i) => -Math.cos((i / 8) * Math.PI) * open); xs.slice(1).forEach((x, i) => s.flat([[x, o.high(x), -0.72], [xs[i], o.high(xs[i]), -0.72], [xs[i], 34.4, -0.72], [x, 34.4, -0.72]], DEEP))
    // Three rows of stones over the arch, the lowest with small leaves that hang into it; a carved round, a steep gable.
    for (const [by, out] of [[0, 0.1], [0.3, 0.18]] as const) hood(s, edge({ ...arch, half: open + by, rise: 1.5 + by * 1.2 }, small ? 5 : 12, false), 0.22, 0, out); if (!small) for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI, x = -Math.cos(a) * open; round(s, x * 0.9, o.high(x) - 0.13, 0.12, 0.035, -0.2, -0.05, LIGHT, 8) }
    round(s, 0, 34.55, 0.34, 0.05, 0, 0.1, LIGHT); star(s, 0, 34.55, 0.24); hood(s, [[-1.5, 34.5], [-0.75, 35.35], [0, 36.5], [0.75, 35.35], [1.5, 34.5]], 0.18, -0.3, 0.2, LIGHT, true); leaf(s, 0, 36.45, 0.5, 0.7, -0.12, 0.1); if (!small) for (const e of [-1, 1]) for (const t of [0.25, 0.5, 0.75]) leaf(s, e * 1.45 * (1 - t), 34.75 + 1.75 * t, 0.22, 0.32, -0.05, 0.1)
    // At each corner three little columns with rings, a point on top.
    for (const e of [-1, 1]) for (const [u, w] of [[h - 0.02, -0.02], [h - 0.46, 0.05], [open + 0.1, 0.03]]) s.lathe([[0.16, v0 + 1], [0.16, v0 + 1.14], [0.1, v0 + 1.24], [0.1, 31.3], [0.17, 31.42], [0.12, 31.56], [0.19, 31.86], [0.1, 31.95], [0.1, 32.7], [0.16, 32.8]], small ? 5 : 9, LIGHT, e * u, w)
    for (const e of [-1, 1]) { panel(s, e * (h - 0.25) - 0.16, e * (h - 0.25) + 0.16, 33.2, 34.3); pinnacle(s, e * (h - 0.16), end + 0.24, -0.14, 1.9, 0.2) } crest(s, -h + 0.3, -0.95, end, 35.55, 0.06, 0.4, 0.14); crest(s, 0.95, h - 0.3, end, 35.55, 0.06, 0.4, 0.14)
  })
  belt(s, h, [[0, end - 0.3], [0.2, end - 0.16], [0.24, end], [-0.5, end + 0.04]])
  // A frame of iron holds the two bells.
  on(s, ...AXIS); for (const [u, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.box(u * 0.98 - 0.06, v0, w * 0.98 - 0.06, u * 0.98 + 0.06, 32.6, w * 0.98 + 0.06, IRON, 'b'); for (const v of [30.1, 32.55]) for (const e of [-1, 1]) s.box(-0.98, v, e * 0.98 - 0.05, 0.98, v + 0.12, e * 0.98 + 0.05, IRON, 'lr').box(e * 0.98 - 0.05, v, -0.98, e * 0.98 + 0.05, v + 0.12, 0.98, IRON, 'fk'); s.box(-0.98, 32.5, -0.07, 0.98, 32.66, 0.07, IRON, 'lr')
  for (const e of [-1, 1]) { bell(s, e * 0.48, 31.1, 0, 0.66, BRONZE); s.box(e * 0.48 - 0.07, 31.85, -0.36, e * 0.48 + 0.07, 32.5, 0.36, IRON); s.lathe([[0.05, 30.9], [0.09, 31], [0.02, 31.15]], 6, IRON, e * 0.48) }
}
function spire(s: Shape) {
  // Every stage flares a little over the one below and draws in as it goes up.
  const stages: Spot[][] = [[[1.72, SPIRE.foot - 0.3], [1.72, SPIRE.foot], [1.4, 36.4], [1.18, 37.3], [1.04, 38.25]], [[1.12, 38.2], [1.1, 38.34], [0.86, 39], [0.7, 39.78]], [[0.78, 39.74], [0.76, 39.86], [0.54, 40.6], [0.42, 41.2]], [[0.48, 41.16], [0.46, 41.26], [0.2, SPIRE.tip], [0.16, 41.9]]]; on(s, ...AXIS)
  for (const [i, line] of stages.entries()) { run(s, square(0.1), line.map(([r, v]): Spot => [r - 0.1, v]), i > 2 ? EDGE : SPIRED); for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) s.tube(line.map(([r, v]) => [a * r, v, b * r] as const), 0.06, EDGE, small ? 4 : 5); run(s, square(line[1][0] - 0.02), [[0, line[1][1] - 0.1], [0.05, line[1][1] - 0.06], [0.05, line[1][1] + 0.02], [0, line[1][1] + 0.05]], EDGE) }
  // Little gables in iron-brown look out of its first two stages.
  if (!small) sides(s, AXIS, 0, () => { for (const [r, v, k] of [[1.42, 36.3, 1], [0.94, 38.75, 0.7]]) { s.box(-0.2 * k, v, r - 0.5 * k, 0.2 * k, v + 0.5 * k, r + 0.05, EDGE, 'kb'); s.flat([[-0.28 * k, v + 0.5 * k, r + 0.1], [0.28 * k, v + 0.5 * k, r + 0.1], [0, v + 0.95 * k, r + 0.1]], EDGE).flat([[0.28 * k, v + 0.5 * k, r + 0.1], [0.28 * k, v + 0.5 * k, r - 0.6 * k], [0, v + 0.95 * k, r - 0.6 * k], [0, v + 0.95 * k, r + 0.1]], SPIRED).flat([[-0.28 * k, v + 0.5 * k, r - 0.6 * k], [-0.28 * k, v + 0.5 * k, r + 0.1], [0, v + 0.95 * k, r + 0.1], [0, v + 0.95 * k, r - 0.6 * k]], SPIRED); quad(s, -0.11 * k, 0.11 * k, v + 0.1 * k, v + 0.44 * k, r + 0.056, IRON) } })
  on(s, ...AXIS); const n = fine(14); s.lathe([[0.16, 41.85], [0.24, 42], [0.12, 42.12], [0.28, 42.22], [0.33, 42.42], [0.24, 42.6], [0.08, 42.7], [0.07, 42.78]], n, IRON); cross(s, 42.7, SPIRE.cross, 1.25, false)
}
export function tower(s: Shape) { foot(s); shaft(s); bells(s); spire(s) }
