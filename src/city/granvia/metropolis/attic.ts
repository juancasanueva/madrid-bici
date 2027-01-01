/** What stands on the cornice of the two long fronts: a low storey whose windows lie under bows of stone, a steep roof of slate with round windows of zinc, a crest of iron rings along its edge; at either end a gable with two women who rest on its arch, an urn between them. Drawn on walls of its own, which lie behind the front. */
import { small } from '../../../core/small'
import { dragged, pediment, low as arc } from '../../cibeles/masonry'
import { glass, pierced, type Opening } from '../../jeronimos/gothic'
import type { Shape } from '../../shape'
import type { Spot } from '../../thing'
import { between, block, both, carve, curl, fine, IRON, moulding, own, plain, quad, shelf, slab } from '../../canalejas/plan'
import { casement, CORNICE, DOWN, GOLD, SHADED, SLATE, STONE, TERRACE, ZINC } from './plan'
import type { Wing } from './wing'

/** So far behind the front stand the wall of the attic and the gables; how deep the house is behind that wall. */
export const SET = { attic: 0.45, gable: 0.12 }, DEEP = 5.3
/** Where the slate begins over the wall of the attic, where it ends under the crest. */
const EAVE = 22.3, TOP = 25.75, LEAN = 1.3, foot = CORNICE[1]
/** How far behind the attic's wall the slate lies at a height. */
const slope = (v: number) => -0.08 - (LEAN * (v - EAVE)) / (TOP - EAVE)
const half = (c: number, r: number, from: number, rise: number, n = fine(16)): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const t = Math.PI * (1 - i / n); return [c + Math.cos(t) * r, from + Math.sin(t) * rise] })

export function attic(s: Shape, { long, near, axes, ends }: Wing) {
  const holes = axes.map((x) => between(x, 0.55, 20.75, 22)), [a, b] = [ends[0] - 0.5, ends[1] + 0.5]
  plain(s, 0, long, foot - 0.1, EAVE, holes, STONE); moulding(s, 0, long, [[0, EAVE - 0.16], [0.12, EAVE - 0.12], [0.14, EAVE], [-0.2, EAVE + 0.04]], STONE, 0, 0, '')
  s.flat([[0, EAVE, slope(EAVE)], [long, EAVE, slope(EAVE)], [long, TOP, slope(TOP)], [0, TOP, slope(TOP)]], SLATE)
  moulding(s, 0, long, [[slope(TOP) - 0.05, TOP - 0.12], [slope(TOP) + 0.2, TOP - 0.06], [slope(TOP) + 0.26, TOP + 0.14], [slope(TOP) + 0.16, TOP + 0.2], [slope(TOP) - 0.3, TOP + 0.22]], ZINC, 0, 0, '')
  s.flat([[0, TOP + 0.22, slope(TOP) - 0.3], [long, TOP + 0.22, slope(TOP) - 0.3], [long, 25.5, -DEEP], [0, 25.5, -DEEP]], ZINC)
  for (const h of holes) window(s, (h[0] + h[1]) / 2, h); for (const x of axes) eye(s, x); crest(s, a, b, TOP + 0.2, slope(TOP) - 0.02)
  // A wall against fire at either end: what one sees of the house over its neighbours and beside the tower.
  for (const [u0, u1, tower] of [[0, 0.38, near === 0], [long - 0.38, long, near === 1]] as const) { s.box(u0, foot, -DEEP, u1, 26.85, -0.3, STONE, 'b').box(u0 - 0.04, 26.85, -DEEP, u1 + 0.04, 27, -0.24, STONE, 'kb'); if (!tower) quad(s, u0, u1, foot, EAVE, 0.01, STONE) }
}
/** The side of the house under its roof at the tower and where it meets its neighbour; drawn on the front. */
export function flank(s: Shape, { long }: Wing) {
  s.flat([[0, DOWN, -6], [0, DOWN, 0], [0, foot, 0], [0, foot, -6]], STONE).flat([[long, DOWN, 0], [long, DOWN, -6], [long, foot, -6], [long, foot, 0]], STONE)
}
/** A window of the attic between two flat pillars, over it a beam and a bow with an oval among leaves. */
function window(s: Shape, c: number, h: readonly [number, number, number, number]) {
  casement(s, [...h], 0.3); both((e) => { block(s, c + e * 0.62, c + e * 0.94, foot, 22.06, 0.14, STONE, 'kb'); block(s, c + e * 0.58, c + e * 0.98, foot, 20.6, 0.18, STONE, 'kb'); curl(s, c + e * 0.78, 22.06, 0.42, 0.2, 0.2, 0.14, STONE); if (!small) carve(s, 'drop', c + e * 0.78, 21.6, 0.15, 0.26) })
  block(s, c - 1.1, c + 1.1, 22.06, 22.56, 0.2, STONE, 'k', -0.5); slab(s, [[c + 1.3, 22.56], ...arc(c, 22.72, 1.3, 0.76, fine(12)).reverse(), [c - 1.3, 22.56]], -1, 0.04, STONE, false, 'k'); pediment(s, c, 22.56, 1.34, 1, 0.46, STONE, true); carve(s, 'cartouche', c, 23.02, 0.08, 0.36); if (!small) both((e) => carve(s, 'hojas', c + e * 0.62, 22.9, 0.06, 0.26))
}
/** A round window of zinc in the slate. */
function eye(s: Shape, c: number) {
  const from = 24.32, r = 0.4, face = slope(23.5) + 0.06, ring = half(c, r + 0.16, from, r + 0.16); slab(s, [[c + r + 0.16, 23.2], ...ring.slice().reverse(), [c - r - 0.16, 23.2]], face - 0.9, face, ZINC, false, 'k')
  glass(s, { c, foot: 23.4, from, r, rise: r }, face + 0.01, own()); dragged(s, [[c - r, 23.3], ...half(c, r, from, r), [c + r, 23.3]], [[0, face], [0, face + 0.12], [0.1, face + 0.15], [0.16, face + 0.1], [0.24, face + 0.14], [0.27, face]], ZINC, false)
  s.box(c - 0.025, 23.4, face, c + 0.025, from + r, face + 0.05, ZINC, 'ktb'); both((e) => s.lathe([[0, face - 0.1], [0.12, face - 0.08], [0.12, face + 0.16], [0, face + 0.18]].map(([x, y]) => [x, y - face + 23.6] as const), fine(8), ZINC, c + e * 0.66, face + 0.02))
}
/** Iron along the edge of the roof: rings between posts, small crowns on those. */
function crest(s: Shape, a: number, b: number, v: number, w: number) {
  const gap = small ? 1.3 : 0.72, n = Math.round((b - a) / gap), d = (b - a) / n, ring = small ? 6 : 10; for (const y of [0.06, 0.66]) s.box(a, v + y, w - 0.025, b, v + y + 0.05, w + 0.025, IRON, 'lr'); if (!small) s.box(a, v + 0.14, w - 0.02, b, v + 0.17, w + 0.02, IRON, 'lr')
  for (let i = 0; i <= n; i++) { const u = a + i * d; s.box(u - 0.035, v, w - 0.035, u + 0.035, v + 0.88, w + 0.035, IRON, 'tb').box(u - 0.11, v + 0.88, w - 0.05, u + 0.11, v + 0.98, w + 0.05, IRON, '') }
  for (let i = 0; i < n; i++) {
    const c = a + (i + 0.5) * d, m = v + 0.41, at = (k: number, r: number): [number, number, number] => { const t = (k / ring) * Math.PI * 2; return [c + Math.cos(t) * r, m + Math.sin(t) * r, w] }
    for (let k = 0; k < ring; k++) s.flat([at(k, 0.19), at(k, 0.245), at(k + 1, 0.245), at(k + 1, 0.19)], IRON, true)
    if (small) continue; s.flat([[c - 0.18, m - 0.012, w], [c + 0.18, m - 0.012, w], [c + 0.18, m + 0.012, w], [c - 0.18, m + 0.012, w]], IRON, true).flat([[c - 0.012, m - 0.18, w], [c + 0.012, m - 0.18, w], [c + 0.012, m + 0.18, w], [c - 0.012, m + 0.18, w]], IRON, true)
    for (const [x, y, k] of [[0, 0.71, 0.11], [-0.18, 0.71, 0.07], [0.18, 0.71, 0.07]]) s.flat([[c + x - k * 0.7, v + y, w], [c + x + k * 0.7, v + y, w], [c + x + k * 0.5, v + y + k * 1.2, w], [c + x, v + y + k * 2, w], [c + x - k * 0.5, v + y + k * 1.2, w]], IRON, true)
  }
}
/** A gable over either end of the front. */
export function gables(s: Shape, { ends }: Wing) {
  const wide = 1.95; for (const c of ends) {
    const lower = between(c, 0.55, 20.8, 22.15), light: Opening = { c, foot: 23.32, from: 24.5, r: 0.56, rise: 0.42 }
    s.box(c - wide, foot - 0.1, -3.2, c + wide, 25.3, 0, STONE, 'fkb'); plain(s, c - wide, c + wide, foot - 0.1, 22.95, [lower], STONE); casement(s, lower, 0.3); pierced(s, c - wide, c + wide, 22.95, 25.3, [light], STONE, 0.3, STONE); glass(s, light, -0.28, own()); s.box(c - 0.03, 23.32, -0.28, c + 0.03, 24.9, -0.2, GOLD, 'kltrb'); s.box(c - 0.05, 23.32, -0.28, c + 0.05, 24.9, -0.18, IRON, 'ktb')
    shelf(s, c - 0.86, c + 0.86, [22.95, 23.22], 0.24, STONE); dragged(s, [[c - 0.56, 23.24], ...half(c, 0.56, 24.5, 0.42), [c + 0.56, 23.24]], [[0, 0], [0, 0.08], [0.14, 0.1], [0.16, 0]], STONE, false); both((e) => block(s, c + e * 0.56, c + e * 0.72, 20.7, 22.3, 0.08, STONE, 'kb')); block(s, c - 0.72, c + 0.72, 22.15, 22.32, 0.1, STONE)
    both((e) => {
      block(s, c + e * 1.14, c + e * (wide + 0.04), foot, 22.72, 0.34, STONE, 'kb'); quad(s, c + Math.min(e * 1.24, e * 1.86), c + Math.max(e * 1.24, e * 1.86), 21.2, 22.5, 0.345, SHADED); const [l, r] = e > 0 ? [1.1, wide + 0.06] : [-wide - 0.06, -1.1]; shelf(s, c + l, c + r, [22.72, 22.95], 0.12, STONE, 'lr', 0.34); s.flat([[c + l, 22.95, 0.46], [c + r, 22.95, 0.46], [c + r, 22.95, 0], [c + l, 22.95, 0]], STONE)
      for (const d of [1.36, 1.74]) { s.lathe([[0.2, 22.95], [0.2, 23.02], [0.15, 23.12], [0.15, 23.7], [0.13, 24.6]], fine(10), STONE, c + e * d, 0.18); carve(s, 'capitel', c + e * d, 24.74, 0.18, 0.36) }
      const [p, q] = e > 0 ? [1.08, wide + 0.02] : [-wide - 0.02, -1.08]; block(s, c + p, c + q, 24.9, 25.16, 0.36, STONE, 'kt'); shelf(s, c + p - (e < 0 ? 0.3 : 0), c + q + (e > 0 ? 0.3 : 0), [25.16, 25.58], 0.3, STONE, 'lr', 0.36); s.box(c + p - (e < 0 ? 0.12 : 0), 25.2, -3.2, c + q + (e > 0 ? 0.12 : 0), 25.56, 0.36, STONE, 'kb')
      block(s, c + e * 1.5, c + e * 2.1, 25.56, 25.74, 0.3, STONE, 'kb', -0.9); carve(s, e < 0 ? 'lean_a' : 'lean_b', c + e * 0.78, 26.48, -0.28, 1.25)
    })
    // The arch, with a shell and a shield in its field, an urn on it.
    const from = 25.3, r = 1.4, bow = half(c, r, from, r); slab(s, [[c + r, from], ...bow.slice().reverse().slice(1, -1), [c - r, from]], -1.1, 0.06, STONE, false, 'k'); dragged(s, half(c, 0.98, from, 0.98), [[0, 0.06], [0, 0.14], [0.1, 0.18], [0.12, 0.26], [0.26, 0.3], [0.3, 0.44], [0.44, 0.48], [0.44, 0.06]], STONE)
    carve(s, 'shell', c, 25.86, 0.1, 0.5); carve(s, 'cartouche', c, 25.42, 0.1, 0.56); if (!small) both((e) => carve(s, 'drop', c + e * 0.8, 25.4, 0.16, 0.5))
    s.box(c - 0.4, 26.5, -0.62, c + 0.4, 27.02, 0.16, STONE, 'b').lathe([[0.3, 27.02], [0.3, 27.1], [0.17, 27.16], [0.2, 27.24], [0.38, 27.42], [0.44, 27.66], [0.42, 27.8], [0.44, 27.84], [0.34, 28], [0.2, 28.08], [0.15, 28.16], [0.19, 28.28], [0.13, 28.46], [0, 28.54]], fine(16), STONE, c, -0.23)
    s.flat([[c - wide, 25.3, 0], [c + wide, 25.3, 0], [c + wide, 25.5, -3.2], [c - wide, 25.5, -3.2]], TERRACE)
  }
}
