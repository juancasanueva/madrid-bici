/** The street storey of the Banco de Bilbao: pillars of granite blocks on a plinth, between them bays of bronze from wall to wall, gratings below and windows over them; three doorways in the middle, the long balcony on brackets, its parapet of rings. */
import { small } from '../../core/small'
import { DARK, LIVELY } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import { curl } from '../cortes/plan'
import { along, AXES, BEAM, BLACK, both, BRONZE, carve, courses, DOWN, form, GATE, GILT, glazed, GREY, HALF, type Hole, INNER, JOINT, lattice, LEDGE, LEFT, MARBLE, MEZZANINE, moulding, own, PALE, PILLARS, pillar, plain, PLINTH, railing, reveal, RIGHT, RINGS, rings, RUBBED, SHADED, SLAB, teeth } from './plan'

/** The three bays of the middle: the one with the great door, and the two beside it with their doors. */
export const MIDDLE = 1.55, SIDE = { c: 6.05, half: 3.35 }, DOOR = { half: 1.25, head: 4.7 }, GATEWAY = { half: 1.4, head: 4.77, wide: 2.18, top: 5.5 }
/** Half a bay of a pavilion, where its bars of bronze stand. */
export const BAY = 2.82, BARS = 1.25
const DEEP = 0.34

/** A wall with openings, its plinth, the joints between its blocks. */
function wall(s: Shape, u0: number, u1: number, bays: Hole[], cellar: Hole[], ends = 'lr') {
  plain(s, u0, u1, DOWN, SLAB[0] + 0.1, [...bays, ...cellar], JOINT); for (const h of bays) reveal(s, h, 0, DEEP + 0.1, GREY)
  const stops = [u0, ...bays.flatMap((h) => [h[0], h[1]]), u1]
  for (let i = 0; i < stops.length; i += 2) { const [a, b] = [stops[i], stops[i + 1]]; if (b - a < 0.1) continue; courses(s, a, b, PLINTH[1], MEZZANINE, 0.07, 0.6); moulding(s, a, b, form([[0, MEZZANINE], [0.16, MEZZANINE + 0.1], [0.16, MEZZANINE + 0.28], [0, MEZZANINE + 0.3]], [[0.05, MEZZANINE], [0.08, MEZZANINE], [0.1, MEZZANINE + 0.1], [0.17, MEZZANINE + 0.14], [0.17, MEZZANINE + 0.26], [0, MEZZANINE + 0.29]]), GREY, 0, 0, ends) }
  // The plinth: a smooth course under a ledge, barred windows of the cellar in it; it stops where a door goes through it.
  const doors = bays.filter((h) => h[2] < 1), at = [u0, ...doors.flatMap((h) => [h[0], h[1]]), u1]
  for (let i = 0; i < at.length; i += 2) {
    const [a, b] = [at[i], at[i + 1]], own = cellar.filter((h) => h[0] > a && h[1] < b); if (b - a < 0.1) continue
    plain(s, a, b, DOWN, PLINTH[0], own, GREY, 0.1); s.flat([[a, DOWN, 0], [a, DOWN, 0.1], [a, PLINTH[0], 0.1], [a, PLINTH[0], 0]], GREY).flat([[b, DOWN, 0.1], [b, DOWN, 0], [b, PLINTH[0], 0], [b, PLINTH[0], 0.1]], GREY)
    moulding(s, a, b, form([[0.1, PLINTH[0]], [0.19, PLINTH[0] + 0.06], [0.19, PLINTH[1] - 0.03], [0, PLINTH[1]]], [[0.1, PLINTH[0]], [0.13, PLINTH[0] + 0.03], [0.19, PLINTH[0] + 0.06], [0.19, PLINTH[1] - 0.03], [0, PLINTH[1]]]), GREY, 0, 0, ends)
    for (const h of own) { reveal(s, h, 0.1, 0.4, GREY); s.flat([[h[0], h[2], -0.2], [h[1], h[2], -0.2], [h[1], h[3], -0.2], [h[0], h[3], -0.2]], BLACK); along(h[0], h[1], 0.15, (u) => s.box(u - 0.014, h[2], -0.03, u + 0.014, h[3], 0, BRONZE, 'tbk')); for (const t of [0.12, 0.5, 0.88]) { const v = h[2] + (h[3] - h[2]) * t; s.box(h[0], v - 0.014, -0.02, h[1], v + 0.014, 0.01, BRONZE, 'klr') } }
  }
}
/** The beam of bronze across a bay and the windows over it between bars. */
function over(s: Shape, a: number, b: number, bars: number[]) {
  const w = -DEEP, z = w + 0.2; s.box(a, GATE, w, b, BEAM, z, BRONZE, 'klr').box(a, BEAM - 0.1, z, b, BEAM, z + 0.1, BRONZE, 'klr').box(a, GATE + 0.17, z, b, GATE + 0.24, z + 0.05, RUBBED, 'klr'); teeth(s, a, b, GATE + 0.26, GATE + 0.34, z, z + 0.05, 0.14, RUBBED)
  const at = [a, ...bars, b]; for (let i = 0; i + 1 < at.length; i++) { const [p, q] = [at[i] + (i ? 0.15 : 0), at[i + 1] - (i + 2 < at.length ? 0.15 : 0)]; glazed(s, [p, q, BEAM, MEZZANINE], w - 0.02, own(), Math.max(1, Math.round((q - p) / 0.75)), [0.72], 0.06, BRONZE); railing(s, p, q, BEAM + 0.02, BEAM + 0.84, w + 0.2) }
}
/** A bar of bronze up the whole height, its face panelled. */
function bar(s: Shape, u: number, v0: number, v1: number) { s.box(u - 0.15, v0, -DEEP, u + 0.15, v1, -0.06, BRONZE, 'ktb'); if (!small) { s.box(u - 0.08, v0 + 0.15, -0.06, u + 0.08, v1 - 0.15, -0.045, RUBBED, 'k'); along(v0 + 0.25, v1 - 0.25, 0.3, (v) => s.lathe([[0, v - 0.05], [0.045, v], [0, v + 0.05]], 4, BRONZE, u, -0.045)) } }
/** A grating from post to post, the lit hall behind it. */
function grate(s: Shape, h: Hole, seed: number) { glazed(s, h, -DEEP - 0.02, seed, 1, [], 0.05, BRONZE); lattice(s, h, -0.2) }
/** Two leaves of bronze, each with square panels and a stud in every one. */
function leaves(s: Shape, c: number, half: number, v1: number, w: number) {
  s.box(c - half, 0, w - 0.05, c + half, v1, w, BRONZE, 'klrtb'); const rows = small ? 4 : 8, cols = small ? 1 : 3, h = (v1 - 0.34) / rows, k = (half - 0.16) / cols
  both((e) => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const u = c + e * (0.08 + (i + 0.5) * k), v = 0.26 + (j + 0.5) * h; s.box(u - k * 0.42, v - h * 0.42, w, u + k * 0.42, v + h * 0.42, w + 0.035, RUBBED, 'k'); if (!small) s.box(u - k * 0.28, v - h * 0.28, w + 0.035, u + k * 0.28, v + h * 0.28, w + 0.05, BRONZE, 'k').lathe([[0, v - 0.045], [0.045, v], [0, v + 0.045]], 4, RUBBED, u, w + 0.055) } })
  s.box(c - 0.03, 0, w, c + 0.03, v1, w + 0.06, BRONZE, 'ktb'); both((e) => s.lathe([[0.02, 1], [0.02, 1.5]], 5, GILT, c + e * 0.14, w + 0.1))
}
/** One of the doorways at the sides: a frame of stone in the middle of a bay of bronze, a grating to its left and its right. */
function gateway(s: Shape, c: number) {
  const { half, head, wide, top } = GATEWAY, [a, b] = [c - SIDE.half, c + SIDE.half]; over(s, a, b, [c - 1.95, c + 1.95]); both((e) => bar(s, c + e * 1.95, BEAM, MEZZANINE))
  both((e) => { const h: Hole = e < 0 ? [a, c - wide, PLINTH[1], GATE] : [c + wide, b, PLINTH[1], GATE]; grate(s, h, e < 0 ? DARK : LIVELY); s.box(h[0], DOWN, -DEEP, h[1], PLINTH[0], 0.02, GREY, 'klr').box(h[0], PLINTH[0], -DEEP, h[1], PLINTH[1], 0.1, GREY, 'klrb'); both((k) => { const u = c + e * (half + wide) / 2 + k * (wide - half) * 0.5; if (k === e) s.box(u - 0.03, 0, 0.12, u + 0.03, head + 0.1, 0.16, PALE, 'ktb') }) })
  for (const [p, q] of [[c - wide, c - half], [c + half, c + wide]]) s.box(p, DOWN, -0.7, q, top, 0.12, GREY, 'kb'); s.box(c - half, head, -0.7, c + half, top, 0.12, GREY, 'klr')
  moulding(s, c - wide - 0.04, c + wide + 0.04, form([[0.12, top - 0.22], [0.26, top - 0.06], [0.26, top + 0.02], [0, top + 0.03]], [[0.12, top - 0.24], [0.15, top - 0.2], [0.17, top - 0.12], [0.26, top - 0.06], [0.26, top + 0.02], [0, top + 0.03]]), GREY); leaves(s, c, half, head, -0.62)
}
/** The great doorway: pillars of marble with rolled heads, a beam with a gilt number, a ledge on small brackets, a winged head over it; glass doors stand open to the hall. */
function portal(s: Shape) {
  const { half, head } = DOOR, w = -DEEP, e0 = 5.62, e1 = 6.02, wide = 2.22
  glazed(s, [-MIDDLE - 0.1, MIDDLE + 0.1, e1 - 0.1, MEZZANINE], w - 0.02, LIVELY, 4, [0.74], 0.06, BRONZE)
  both((e) => { const [a, b] = e < 0 ? [-MIDDLE - 0.1, -half] : [half, MIDDLE + 0.1]; s.box(a, DOWN, -0.8, b, 0.62, 0.34, MARBLE, 'kb').box(a + 0.04, 0.62, -0.8, b - 0.04, head - 0.42, 0.26, MARBLE, 'kb'); const c = (a + b) / 2; s.flat([[a, DOWN, -0.4], [b, DOWN, -0.4], [b, head, -0.4], [a, head, -0.4]], SHADED).box(a + 0.06, head - 0.42, -0.8, b - 0.06, head - 0.12, 0.22, MARBLE, 'ktb').box(a, head - 0.12, -0.8, b, head, 0.36, PALE, 'k'); both((k) => s.tube([[c + k * 0.17, head - 0.24, 0.1], [c + k * 0.17, head - 0.24, 0.35]], 0.105, PALE, 8)); if (!small) for (let i = 0; i < 4; i++) s.box(a + 0.06 + i * 0.1, head - 0.8, 0.26, a + 0.11 + i * 0.1, head - 0.36, 0.275, PALE, 'k') })
  s.box(-MIDDLE - 0.12, head, -0.8, MIDDLE + 0.12, e0, 0.28, MARBLE, 'k').box(-MIDDLE - 0.14, head + 0.16, 0.28, MIDDLE + 0.14, head + 0.22, 0.32, PALE, 'k')
  moulding(s, -wide, wide, form([[0, e0], [0.3, e0], [0.66, e0 + 0.2], [0.72, e1 - 0.03], [0, e1]], [[0, e0], [0.32, e0], [0.34, e0 + 0.06], [0.62, e0 + 0.16], [0.62, e0 + 0.24], [0.68, e0 + 0.28], [0.74, e1 - 0.03], [0, e1]]), PALE); along(-wide + 0.1, wide - 0.1, 0.46, (u) => curl(s, u, e0 + 0.12, 0.26, 0.28, 0.16, 0.3, PALE))
  // One and six, gilt.
  const v = (head + e0) / 2 + 0.02; s.tube([[-0.15, v + 0.1, 0.3], [-0.09, v + 0.17, 0.3], [-0.09, v - 0.17, 0.3]], 0.016, GILT, 4).tube([[0.16, v + 0.17, 0.3], [0.05, v + 0.04, 0.3], [0.03, v - 0.09, 0.3], [0.1, v - 0.17, 0.3], [0.17, v - 0.09, 0.3], [0.1, v - 0.01, 0.3], [0.04, v - 0.07, 0.3]], 0.016, GILT, 4)
  carve(s, 'medusa', 0, e1, 0.14, 0.62); both((e) => { carve(s, 'flor', e * 0.92, e1 + 0.66, 0.4, 0.66); s.tube([[e * 0.92, e1 + 0.5, 0.32], [e * 1.12, e1 + 0.28, 0.32], [e * 1.45, e1 + 0.2, 0.32], [e * 1.72, e1 + 0.2, 0.32]], [0.12, 0.15, 0.13, 0.1], PALE, 6).tube([[e * 1.6, e1 + 0.18, 0.32], [e * 2.05, e1 + 0.18, 0.32]], 0.16, PALE, 8) })
  // The hall behind it: dark bronze, panes, light.
  s.flat([[-half, 0, -0.8], [half, 0, -0.8], [half, 0, 0.3], [-half, 0, 0.3]], GREY); glazed(s, [-half, half, 0, head], -0.8, LIVELY, 4, [0.6, 0.72], 0.08, BRONZE); both((e) => s.box(e < 0 ? -half : half - 0.06, 0, -0.78, e < 0 ? -half + 0.06 : half, head - 0.5, -0.05, BRONZE, 'kb'))
}
/** The long balcony from u0 to u1 on brackets; its parapet of rings between blocks. */
export function balcony(s: Shape, u0: number, u1: number, out: number, blocks: [number, number][], bare: number[]) {
  const [v0, v1] = SLAB; moulding(s, u0, u1, form([[0, v0 - 0.02], [out * 0.55, v0], [out, v0 + 0.2], [out, v1], [0, v1 + 0.01]], [[0.1, v0 - 0.02], [out * 0.62, v0 - 0.02], [out * 0.66, v0 + 0.1], [out * 0.9, v0 + 0.16], [out * 0.92, v0 + 0.26], [out, v0 + 0.3], [out, v1 - 0.04], [out - 0.05, v1], [0, v1 + 0.01]]), GREY)
  along(u0 + 0.1, u1 - 0.1, 0.66, (u) => { if (!bare.some((b) => Math.abs(b - u) < 0.5)) curl(s, u, v0 + 0.02, 0.42, out * 0.58, 0.24, 0, PALE) }, 1.5); rings(s, u0, u1, v1, RINGS, out - 0.22, blocks)
}
const shields = (s: Shape, at: number[]) => { for (const u of at) { carve(s, 'cartela', u, 7.98, 0.1, 0.94); s.box(u - 0.46, SLAB[0] - 0.14, 0, u + 0.46, SLAB[0] + 0.02, 0.62, PALE, 'k') } }

/** The middle of the curve between the pavilions. */
export function middle(s: Shape) {
  const { c, half } = SIDE, bays: Hole[] = [[-c - half, -c + half, DOWN, MEZZANINE], [-MIDDLE - 0.1, MIDDLE + 0.1, DOWN, MEZZANINE], [c - half, c + half, DOWN, MEZZANINE]]
  wall(s, -INNER, INNER, bays, [], ''); both((e) => gateway(s, e * c)); portal(s); const at = [-10.05, -2.13, 2.13, 10.05]; shields(s, at)
  balcony(s, -INNER, INNER, LEDGE.front, [[-10.3, 0.42], [-2.05, 0.5], [2.05, 0.5], [10.3, 0.42]], at)
}
/** A pavilion, from its own middle. */
export function pavilion(s: Shape) {
  const cellar: Hole[] = [[-2.66, -1.66, 0.63, 1.6], [-0.78, 0.78, 0.63, 1.6], [1.66, 2.66, 0.63, 1.6]]; wall(s, -HALF, HALF, [[-BAY, BAY, PLINTH[1], MEZZANINE]], cellar)
  over(s, -BAY, BAY, [-BARS, BARS]); both((e) => bar(s, e * BARS, PLINTH[1], MEZZANINE)); grate(s, [-BAY, -BARS - 0.15, PLINTH[1], GATE], LIVELY); grate(s, [-BARS + 0.15, BARS - 0.15, PLINTH[1], GATE], DARK); grate(s, [BARS + 0.15, BAY, PLINTH[1], GATE], LIVELY)
  shields(s, [-3.56, 3.56]); balcony(s, -HALF, HALF, LEDGE.front, [[-3.55, 0.73], [3.55, 0.73]], [-3.56, 3.56])
}
/** The Calle de Sevilla: seven bays between flat pillars. */
export function wing(s: Shape) {
  const ends = [PILLARS[0] - 0.3, PILLARS[7] + 0.3]; wall(s, LEFT, RIGHT, [[ends[0], ends[1], PLINTH[1], MEZZANINE]], AXES.map((u): Hole => [u - 0.62, u + 0.62, 0.55, 1.5]))
  over(s, ends[0], ends[1], PILLARS.slice(1, -1)); AXES.forEach((u, i) => grate(s, [u - 0.86, u + 0.86, PLINTH[1], GATE], i % 3 ? LIVELY : DARK)); for (const u of PILLARS) { pillar(s, u, 0.3, PLINTH[1], MEZZANINE, 0.02, GREY, false, -DEEP - 0.05); s.box(u - 0.34, MEZZANINE - 0.14, -DEEP, u + 0.34, MEZZANINE, 0.07, GREY, 'k') }
  s.box(ends[0], MEZZANINE - 0.01, -DEEP, ends[1], MEZZANINE + 0.3, 0, SHADED, 'klr'); shields(s, [-9.08, 8.92]); balcony(s, LEFT, RIGHT, LEDGE.wing, [[-9.25, 0.5], [8.95, 0.46]], [-9.08, 8.92])
}
