/** The round corner of the Casa de Allende: shops and a low storey between blocks of stone, two storeys with bays of wood between tall columns, a storey with bears and two people of stone, then a drum of brick full of shells, and ten round windows under coloured tiles and a deep cornice. */
import { small } from '../../../core/small'
import { whorl } from '../../armeria/iron'
import { pediment } from '../../cibeles/masonry'
import { glass, pierced } from '../../jeronimos/gothic'
import { ring } from '../../mayor/arcades'
import { vase } from '../../jose/plan'
import { coursed, square } from '../../row/plan'
import type { P3, Paint, Shape } from '../../shape'
import { ENDS } from '../places'
import { ball, between, block, both, carve, coin, curl, fine, GRANITE, guard, JOINT, LOW, own, plain, quad, reveal, sash, shells, shop, slab, voussoirs, type Hole } from '../plan'
import { ARCH, AXIS, AZURE, BRICK, brackets, CAPS, CORNICE, DEEP, deg, DRUM, EDGE, ENAMEL, EVEN, frieze, garlands, HEAD, ledge, LOWER, NECK, OCHRE, order, oriel, OUT, pedestal, PLINTH, RAIL, SASH, SECOND, SHADED, shellsOf, SHOPS, SKY, SLAB, SPRING, STONE, STRING, TEAL, THIRD, TILED, TOP, WHITE, WING } from './plan'

const [A, B] = ENDS
/** The street: two shops with a low storey over them, a half round pillar of blocks between, a bear on a stump of a column at either side. */
export function street(s: Shape, low: (u: number) => number) {
  const holes = [-1, 1].flatMap((e): Hole[] => [between(e * AXIS, 0.98, LOW, HEAD), between(e * AXIS, 0.8, ...LOWER)]); plain(s, A, B, LOW, CAPS[1], holes, JOINT)
  coursed(s, A, B, PLINTH, CAPS[0], [-1, 1].flatMap((e) => [square(e * AXIS, 0.98, LOW, HEAD), square(e * AXIS, 0.94, LOWER[0] - 0.14, LOWER[1] + 0.14)]), 0.09, 0.5, STONE, 0.05)
  for (const [a, b] of [[A, -AXIS - 0.98], [-AXIS + 0.98, AXIS - 0.98], [AXIS + 0.98, B]]) { block(s, a, b, LOW, PLINTH - 0.1, 0.18, GRANITE, 'kb'); block(s, a, b, PLINTH - 0.1, PLINTH, 0.14, GRANITE) }
  both((e) => { const c = e * AXIS; shop(s, c, 0.98, HEAD, low(c), SHOPS[e < 0 ? 0 : 1], e < 0 ? AZURE : EDGE, { side: SHADED, door: e as 1 | -1 }); const h = between(c, 0.8, ...LOWER); sash(s, h, 0.3, 2, [0.72], STONE, SASH); block(s, c - 0.94, c + 0.94, LOWER[0] - 0.14, LOWER[0], 0.17, STONE); for (const x of [-1, 1]) block(s, c + x * 0.8, c + x * 0.94, ...LOWER, 0.12, STONE, 'kt'); block(s, c - 0.94, c + 0.94, LOWER[1], LOWER[1] + 0.14, 0.14, STONE) })
  // The pillar in the middle, drum upon drum, and the stumps with the bears.
  const drums = (r: number, v0: number, v1: number): [number, number][] => { const n = Math.round((v1 - v0) / 0.5), h = (v1 - v0) / n; return Array.from({ length: n }, (_, i): [number, number][] => [[r - 0.03, v0 + i * h], [r, v0 + i * h + 0.03], [r, v0 + (i + 1) * h - 0.08], [r - 0.03, v0 + (i + 1) * h - 0.04]]).flat() }, half = [0.42, 1.08] as const
  block(s, -0.48, 0.48, LOW, PLINTH, 0.56, GRANITE, 'kb'); s.lathe(drums(0.36, PLINTH, CAPS[0]), fine(14), STONE, 0, 0.12, 1, half).lathe([[0.36, CAPS[0]], [0.44, CAPS[0] + 0.1], [0.5, CAPS[1] - 0.04], [0.5, CAPS[1]], [0, CAPS[1]]], fine(14), STONE, 0, 0.12, 1, half)
  both((e) => { const u = e * deg(50); block(s, u - 0.33, u + 0.33, LOW, PLINTH, 0.48, GRANITE, 'kb'); s.lathe([...drums(0.25, PLINTH, 4.5), [0.3, 4.56], [0.34, 4.66], [0.34, 4.72], [0, 4.72]], fine(12), STONE, u, 0.16, 1, half); carve(s, 'osa', u, 4.72, 0.16, 0.95) })
  ledge(s, A, B, CAPS, 0.2); quad(s, A, B, CAPS[1], SLAB[0], 0.1, STONE); frieze(s, A, B, [7.15, 7.7]); ledge(s, A, B, SLAB, OUT)
}
/** Two storeys between the columns. */
export function middle(s: Shape) {
  const holes = [-1, 1].map((e) => between(e * AXIS, 0.84, SLAB[1], 14.72)); plain(s, A, B, SLAB[1], NECK, holes, EVEN); for (const h of holes) { reveal(s, h, 0, 0.12, STONE); quad(s, h[0], h[1], h[2], h[3], -0.12, SHADED) }
  for (const u of [-deg(59), 0, deg(59)]) order(s, u); both((e) => { oriel(s, e * AXIS, 0.82); const u = e * deg(45.5); flat(s, u, 0.26, 8.3, NECK); guard(s, [[e * (e > 0 ? 0.44 : 3.5), OUT - 0.1], [e * (e > 0 ? 3.5 : 0.44), OUT - 0.1]], SLAB[1], RAIL, [0.03, 0.5, 0.97], [0.26, 0.74]) })
  // The beam, the second balcony on it.
  block(s, A, B, NECK, SECOND[0], 0.16, STONE, 'kt'); frieze(s, A, B, [NECK + 0.1, SECOND[0]], 0.16, 0.66); ledge(s, A, B, SECOND, OUT + 0.06)
}
/** A flat pillar with upright hollows, a scrolled head and a small coat of arms. */
export function flat(s: Shape, u: number, half: number, v0: number, v1: number, out = 0.14) {
  block(s, u - half - 0.05, u + half + 0.05, v0, v0 + 0.34, out + 0.06, STONE); block(s, u - half, u + half, v0 + 0.34, v1 - 0.42, out, STONE, 'ktb'); block(s, u - half - 0.06, u + half + 0.06, v1 - 0.12, v1, out + 0.08, STONE); block(s, u - half, u + half, v1 - 0.42, v1 - 0.12, out + 0.04, STONE)
  both((e) => { const r = Math.min(0.13, half * 0.5); coin(s, u + e * (half - 0.02), v1 - 0.27, out + 0.09, r, STONE, 8); if (!small) coin(s, u + e * (half - 0.02), v1 - 0.27, out + 0.095, r * 0.5, SHADED, 6) })
  if (small) return; const n = half > 0.2 ? 4 : 3, d = (half * 2 - 0.1) / n; for (let i = 0; i < n; i++) { const x = u - half + 0.05 + (i + 0.28) * d; block(s, x, x + d * 0.45, v0 + 0.5, v1 - 0.55, out + 0.004, SHADED) }
}
/** The storey over them: two windows, a bear on a pedestal between, garlands, two people of stone on the columns. */
export function third(s: Shape) {
  const [v0, v1] = THIRD, holes = [-1, 1].map((e) => between(e * AXIS, 0.52, v0, v1)); plain(s, A, B, SECOND[1], TOP[0], holes, STONE)
  holes.forEach((h) => { const c = (h[0] + h[1]) / 2; sash(s, h, 0.3, 2, [0.74], STONE, SASH); for (const [d, w] of [[0.1, 0.05], [0.24, 0.1]]) { block(s, h[0] - d, h[1] + d, v1, v1 + d, w, STONE, 'kb'); both((e) => block(s, c + e * 0.52, c + e * (0.52 + d), v0, v1, w, STONE, 'kb')) } })
  both((e) => { for (const u of [e * 0.72, e * 2.68]) { curl(s, u, TOP[0] - 0.02, 0.9, 0.44, 0.24, 0, STONE); carve(s, 'drop', u, TOP[0] - 0.94, 0.02, 0.62) } const u = e * deg(54); pedestal(s, u, 0.33, SECOND[1], SECOND[1] + 0.95, OUT - 0.02); carve(s, e < 0 ? 'paje_a' : 'paje_b', u, SECOND[1] + 0.95, OUT - 0.34, 1); guard(s, [[e * (e > 0 ? 0.38 : 3.2), OUT - 0.08], [e * (e > 0 ? 3.2 : 0.38), OUT - 0.08]], SECOND[1], RAIL, [0.03, 0.5, 0.97], [0.3, 0.72]) })
  pedestal(s, 0, 0.32, SECOND[1], SECOND[1] + 0.95, OUT); carve(s, 'osa', 0, SECOND[1] + 0.95, OUT - 0.34, 1.05); block(s, -0.42, 0.42, 16.9, 18.3, 0.06, STONE)
  garlands(s, -AXIS - 0.9, -AXIS + 0.9, 18.66, 0.02); garlands(s, AXIS - 0.9, AXIS + 0.9, 18.66, 0.02); garlands(s, -0.5, 0.5, 18.66, 0.02); ledge(s, A, B, TOP, 0.52); brackets(s, [-0.72, 0.72], TOP[0], 0.3, 0.4, 0.3)
}
/** The drum of brick: two windows under flat arches, between them a shield under a pediment; shells, urns, heads in frames. */
export function drum(s: Shape) {
  const [v0, v1] = DRUM, holes = [-1, 1].map((e) => between(e * AXIS, 0.65, v0, v1)), all = deg(180); plain(s, A, B, TOP[1], STRING[0], holes, BRICK); for (const e of [-1, 1]) quad(s, Math.min(e * WING, e * all), Math.max(e * WING, e * all), 20.5, STRING[0], 0, BRICK)
  holes.forEach((h) => { const c = (h[0] + h[1]) / 2; sash(s, h, 0.34, 2, [0.7], EDGE, SASH); voussoirs(s, c, v1 - 1.9, [v1, v1 + 0.95], 0.66, 0.012, [EDGE, DEEP], 15); curl(s, c, v1 + 1, 0.95, 0.24, 0.3, 0, STONE); guard(s, [[c - 0.66, 0.06], [c + 0.66, 0.06]], v0 - 0.02, 0.5, [], [0.5], 0.13); block(s, c - 0.8, c + 0.8, TOP[1], v0, 0.14, STONE) })
  // The shield in the middle.
  block(s, -0.98, 0.98, TOP[1], 21.32, 0.12, STONE); both((e) => { flat(s, e * 0.72, 0.17, TOP[1] + 0.05, 21.3, 0.24); whorl(s, e * 1.12, 19.66, 0.12, 0.2, e > 0 ? Math.PI : 0, e * 1.4, 0.06, STONE) }); coin(s, 0, 20.3, 0.15, 0.5, SHADED, fine(18)); ring(s, 0, 0.5, 20.3, 0.08, 0.12, 0.08, STONE, fine(12)); ringBelow(s, 0, 20.3, 0.5, 0.58, 0.2); carve(s, 'aguila', 0, 20.3, 0.16, 0.46)
  block(s, -1, 1, 21.32, 21.62, 0.28, STONE); pediment(s, 0, 21.62, 1.1, 0.82, 0.42, STONE); vase(s, 0, 22.5, 0.2, 0.95, STONE); both((e) => ball(s, e * 0.72, 22.12, 0.2, 0.17, STONE))
  both((e) => { const u = e * deg(39); pedestal(s, u, 0.24, TOP[1], TOP[1] + 0.5, 0.44); ball(s, u, TOP[1] + 0.5, 0.2, 0.23, STONE) })
  shells(s, shellsOf('drum'), 0.19, STONE)
  // Under every round window a head in a frame, a console under every pier between them.
  for (let k = -4; k <= 5; k++) { const c = deg(36 * k); block(s, c - 0.46, c + 0.46, 24.02, 24.98, 0.05, STONE); carve(s, k % 2 ? 'medal_a' : 'medal_b', c, 24.5, 0.05, 0.5) }
  for (let k = -5; k < 5; k++) { const c = deg(36 * k + 18); block(s, c - 0.25, c + 0.25, 23.98, 24.98, 0.07, STONE); if (Math.abs(k + 0.5) < 3.6) carve(s, 'arms', c, 24.5, 0.07, 0.42); block(s, c - 0.34, c + 0.34, 23.78, 23.98, 0.3, STONE); curl(s, c, 23.78, 0.55, 0.26, 0.5, 0, STONE) }
  ledge(s, -all, all, STRING, 0.24, STONE, '')
}
/** The lower half of a ring, which `ring` only draws over its middle. */
function ringBelow(s: Shape, c: number, v: number, r0: number, r1: number, w: number) { const n = fine(12); for (let i = 0; i < n; i++) { const [a, b] = [Math.PI + (i / n) * Math.PI, Math.PI + ((i + 1) / n) * Math.PI], at = (q: number, r: number): P3 => [c + Math.cos(q) * r, v + Math.sin(q) * r, w]; s.flat([at(a, r1), at(b, r1), at(b, r0), at(a, r0)], STONE) } }

/** Ten round windows with white shutters, brick set on end about them, glazed tiles between, brackets and the cornice. */
export function lookout(s: Shape) {
  const half = deg(18), r = ARCH, foot = STRING[1] + 0.05, top = SPRING + r
  for (let k = -5; k < 5; k++) {
    const c = deg(36 * k), seen = Math.abs(k) < 4, h = { c, foot, from: SPRING, r, rise: r }; pierced(s, c - half, c + half, STRING[1], CORNICE[0], [h], BRICK, 0.26, EDGE)
    // Shutters, a dark gap where one leaf stands open.
    const back = -0.24; quad(s, c - r, c + r, foot, top, back - 0.03, WHITE); glass(s, { c, foot, from: SPRING - 0.5, r: 0.26, rise: 0.001 }, back + 0.005, own()); if (!small) { const n = 15; for (let i = 0; i < n; i++) { const v = foot + 0.12 + (i * (top - foot - 0.2)) / n, x = v > SPRING ? Math.sqrt(Math.max(r * r - (v - SPRING) ** 2, 0)) : r; both((e) => { const a = v > SPRING - 0.55 ? 0.03 : 0.3; if (x - a > 0.1) block(s, c + e * a, c + e * (x - 0.05), v, v + 0.05, back + 0.02, WHITE, 'k', back - 0.03) }) } }
    for (const x of [-0.3, 0, 0.3]) if (x || !small) block(s, c + x - 0.03, c + x + 0.03, foot, x ? SPRING - 0.5 : top, back + 0.03, WHITE, 'k', back - 0.03); block(s, c - r, c + r, SPRING - 0.5, SPRING - 0.42, back + 0.03, WHITE, 'k', back - 0.03)
    voussoirs(s, c, SPRING, [SPRING + r, SPRING + r + 0.4], Math.PI / 2, 0.03, [EDGE, DEEP], 21, true); block(s, c - 0.17, c + 0.17, top + 0.3, TILED - 0.14, 0.1, STONE); coin(s, c, top + 0.72, 0.12, 0.1, SHADED, 8)
    if (seen) { const w = 0.42, [a, b] = [c - 0.9, c + 0.9]; block(s, a - 0.03, b + 0.03, foot - 0.1, foot, w + 0.05, STONE); guard(s, [[a, 0.02], [a, w], [b, w], [b, 0.02]], foot, 0.98, [0.16, 0.84], [0.5], 0.14) }
    tiles(s, c, half)
  }
  for (let k = -5; k < 5; k++) pier(s, deg(36 * k + 18))
  // A thin string, panels with dark shells between brackets, the cornice.
  const all = deg(180); ledge(s, -all, all, [TILED, TILED + 0.12], 0.08, STONE, ''); for (let k = -10; k < 10; k++) { const u = deg(18 * k + 9); block(s, u - 0.2, u + 0.2, TILED + 0.14, 30.9, 0.1, STONE, 'kt'); curl(s, u, 30.9, 0.72, 0.5, 0.34, 0, STONE); block(s, u - 0.24, u + 0.24, 30.5, 30.66, 0.56, STONE); const m = deg(18 * k); block(s, m - 0.22, m + 0.22, TILED + 0.22, TILED + 0.66, 0.04, TEAL); const ribs = small ? 3 : 5; for (let i = 0; i < ribs; i++) { const at = (j: number, r: number, w: number): P3 => { const a = Math.PI * (0.06 + (0.88 * j) / ribs); return [m + Math.cos(a) * r, TILED + 0.27 + Math.sin(a) * r, w] }; s.flat([at(i + 0.5, 0.02, 0.05), at(i, 0.27, 0.05), at(i + 0.5, 0.33, 0.1)], TEAL).flat([at(i + 0.5, 0.02, 0.05), at(i + 0.5, 0.33, 0.1), at(i + 1, 0.27, 0.05)], TEAL) } }
  ledge(s, -all, all, CORNICE, 0.72, STONE, '')
}
/** Glazed tiles over and between two arches: a blue ground, a white head in a round of blue at either end, tendrils of ochre and green. */
function tiles(s: Shape, c: number, half: number) {
  const R = ARCH + 0.38, low = 27.92, n = small ? 4 : 9, over = (x: number) => Math.max(low, SPRING + Math.sqrt(Math.max(R * R - x * x, 0)))
  for (let i = 0; i < n; i++) both((e) => { const [a, b] = [(i / n) * half, ((i + 1) / n) * half]; s.flat(e > 0 ? [[c + a, over(a), 0.015], [c + b, over(b), 0.015], [c + b, TILED, 0.015], [c + a, TILED, 0.015]] : [[c - b, over(b), 0.015], [c - a, over(a), 0.015], [c - a, TILED, 0.015], [c - b, TILED, 0.015]], SKY) })
  if (small) return
  both((e) => { for (const [x, y, r, turn, of] of [[0.42, 29.16, 0.15, 1.2, OCHRE], [0.72, 29.24, 0.13, -1.2, TEAL], [0.96, 28.5, 0.13, 1, OCHRE], [0.62, 28.96, 0.09, -1, ENAMEL]] as [number, number, number, number, Paint][]) tendril(s, c + e * x, y, r, e > 0 ? Math.PI : 0, e * turn, of) })
}
/** A painted tendril that rolls up, flat as the tile it lies on. */
function tendril(s: Shape, u: number, v: number, r: number, from: number, turns: number, what: Paint) {
  const n = 10, at = (i: number, side: number): P3 => { const t = i / n, a = from + t * turns * Math.PI * 2, q = r * (1 - t * 0.78) + side * 0.03 * (1 - t * 0.5); return [u + Math.cos(a) * q, v + Math.sin(a) * q, 0.03] }
  for (let i = 0; i < n; i++) s.flat(turns > 0 ? [at(i, -1), at(i, 1), at(i + 1, 1), at(i + 1, -1)] : [at(i, 1), at(i, -1), at(i + 1, -1), at(i + 1, 1)], what)
}
/** Between two arches: the head in its round, a small capital of tiles, fruit that hangs from it. */
function pier(s: Shape, u: number) {
  coin(s, u, 28.95, 0.05, 0.36, ENAMEL, fine(16)); coin(s, u, 28.95, 0.06, 0.29, AZURE, fine(16)); coin(s, u, 29.02, 0.075, 0.1, ENAMEL, 8); s.flat([[u - 0.17, 28.74, 0.07], [u + 0.17, 28.74, 0.07], [u + 0.1, 28.92, 0.07], [u - 0.1, 28.92, 0.07]], ENAMEL)
  slab(s, [[u - 0.26, 27.2], [u + 0.26, 27.2], [u + 0.42, 27.42], [u - 0.42, 27.42]], 0, 0.1, AZURE, false, 'k'); block(s, u - 0.44, u + 0.44, 27.42, 27.5, 0.14, ENAMEL); both((e) => coin(s, u + e * 0.3, 27.33, 0.11, 0.08, OCHRE, 6))
  for (const [v, r, of] of [[27.08, 0.1, TEAL], [26.92, 0.12, OCHRE], [26.74, 0.11, TEAL], [26.58, 0.09, AZURE], [26.44, 0.06, OCHRE]] as [number, number, Paint][]) if (!small || of !== OCHRE) s.lathe([[0, v - r], [r, v], [0, v + r]], 5, of, u, 0.02)
}
