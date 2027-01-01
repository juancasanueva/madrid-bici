/** What stands on the cornice of La Gran Peña: a tower with two arches on every pavilion, a round storey set back behind the terrace on the corner, stone rails with points, the shield of the club, iron lights, cypresses in pots and dark umbrellas. */
import { small } from '../../../core/small'
import { dragged, pediment, posts } from '../../cibeles/masonry'
import { glass, pierced, type Opening } from '../../jeronimos/gothic'
import { paint, type Shape } from '../../shape'
import { write } from '../../strokes'
import type { Spot } from '../../thing'
import { block, both, carve, fine, IRON, moulding, own, quad, run } from '../../canalejas/plan'
import { ARCHES, BLIND, CORNICE, CREAM, CROWN, FLOOR, FRAME, GOLD, HALF, LID, PARAPET, point, rail, TOP, WHITE } from './plan'

const LEAVES = paint([0.022, 0.045, 0.02], 'cloth', { rough: 1 }), POT = paint([0.2, 0.19, 0.17], 'plain', { rough: 0.9 }), CANVAS = paint([0.02, 0.02, 0.022], 'cloth', { rough: 0.95 })
/** The rail on the terrace: a low wall, turned posts on it, a point on every block; `w`: how far out. */
export function parapet(s: Shape, a: number, b: number, blocks: readonly number[], points: boolean) {
  const v = CORNICE[1], w = 0.16; s.box(a, v, w - 0.2, b, v + 0.3, w + 0.2, WHITE, 'blr'); rail(s, a, b, v + 0.3, PARAPET - v - 0.3, w, blocks.map((u): Spot => [u, 0.26])); for (const u of blocks) { s.box(u - 0.26, v, w - 0.22, u + 0.26, v + 0.3, w + 0.22, WHITE, 'b'); if (points) point(s, u, PARAPET + 0.03, w) }
}
const round = (c: number, r: number, from: number, rise = r, n = fine(14)): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const t = Math.PI * (1 - i / n); return [c + Math.cos(t) * r, from + Math.sin(t) * rise] })
/** A round arch with a pane in it and a moulding round it on two small ledges. */
function arch(s: Shape, h: Opening, w: number, pane: boolean) {
  const q = h.r + 0.09; if (pane) { glass(s, h, w - 0.3, own()); block(s, h.c - 0.035, h.c + 0.035, h.foot, h.from + h.rise - 0.02, w - 0.24, FRAME, 'ktb', w - 0.3); block(s, h.c - h.r, h.c + h.r, h.from - 0.1, h.from, w - 0.22, FRAME, 'klr', w - 0.3) } else quad(s, h.c - h.r, h.c + h.r, h.foot, h.from + h.rise, w - 0.12, BLIND)
  dragged(s, round(h.c, q, h.from, h.rise + 0.09), [[-0.09, w], [-0.09, w + 0.07], [0.04, w + 0.1], [0.07, w + 0.16], [0.16, w + 0.16], [0.16, w]], WHITE); both((e) => block(s, h.c + e * (h.r - 0.02), h.c + e * (h.r + 0.25), h.from - 0.16, h.from, w + 0.1, WHITE, 'k', w))
}
/** The tower on a pavilion: a bow of stone before it, two arches under a cornice, a rail all round; drawn on the wall of the small window under it. */
export function turret(s: Shape, c: number, deep: number) {
  const k = HALF - 0.26, w = -0.12, [v0, v1] = [LID[1], TOP[0]], pair: Opening[] = [-1, 1].map((e) => ({ c: c + e * 0.8, foot: ARCHES[0], from: ARCHES[1], r: 0.54, rise: 0.54 })); pediment(s, c, LID[1] - 0.22, 1.24, 0.98, 0.42, WHITE, true); carve(s, 'hojas', c, LID[1] + 0.2, 0.1, 0.36)
  s.box(c - k, v0 - 0.1, -deep, c + k, v1 + 0.1, w, CREAM, 'fb'); pierced(s, c - k, c + k, v0 - 0.1, v1 + 0.1, pair, CREAM, 0.3, WHITE, w); for (const h of pair) arch(s, h, w, true); block(s, c - 0.24, c + 0.24, ARCHES[1] - 0.16, ARCHES[1], w + 0.1, WHITE, 'k', w)
  const line: Spot[] = [[c - k, -deep], [c - k, w], [c + k, w], [c + k, -deep]], [y0, y1] = TOP; run(s, line, [[0, y0 - 0.2], [0.07, y0 - 0.18], [0.09, y0], [0.34, y0 + 0.06], [0.38, y0 + 0.28], [0.5, y0 + 0.34], [0.56, y1 - 0.07], [0.56, y1], [-0.7, y1 + 0.02]], WHITE, true); s.flat([[c - k, y1 + 0.01, w], [c + k, y1 + 0.01, w], [c + k, y1 + 0.01, -deep], [c - k, y1 + 0.01, -deep]], FLOOR)
  const q = k + 0.16, edge: Spot[] = [[c - q, -deep - 0.16], [c - q, w + 0.16], [c + q, w + 0.16], [c + q, -deep - 0.16]]; posts(s, [...edge, edge[0]], y1, CROWN - y1, WHITE, small ? 0.9 : 0.42, 0.13); for (const [u, z] of [...edge, [c, w + 0.16] as Spot]) { s.box(u - 0.24, y1, z - 0.24, u + 0.24, CROWN + 0.03, z + 0.24, WHITE, 'b'); point(s, u, CROWN + 0.03, z, 1.15) }
}
/** The round storey behind the terrace on the corner, drawn on its own wall; `all`: how far that goes to either side. */
export function rotunda(s: Shape, all: number) {
  const r = 4.79, at = (a: number) => (a * Math.PI * r) / 180, v0 = CORNICE[1], [y0, y1] = [29.5, 30.15], doors: Opening[] = [-120, -80, -40, 0, 40, 80, 120].map((a) => ({ c: at(a), foot: v0 + 0.02, from: 27.55, r: 0.68, rise: 0.68 })), blind: Opening[] = [-100, -60, -20, 20, 60, 100].map((a) => ({ c: at(a), foot: 26.5, from: 27.55, r: 0.36, rise: 0.36 }))
  pierced(s, -all, all, v0 - 0.05, y0 + 0.05, [...doors, ...blind].sort((p, q) => p.c - q.c), CREAM, 0.3, WHITE); for (const h of doors) arch(s, h, 0, true); for (const h of blind) arch(s, h, 0, false)
  moulding(s, -all, all, [[0, y0 - 0.2], [0.07, y0 - 0.18], [0.09, y0], [0.3, y0 + 0.06], [0.34, y0 + 0.26], [0.46, y0 + 0.32], [0.5, y1 - 0.06], [0.5, y1], [-0.4, y1 + 0.02]], WHITE, 0, 0, ''); s.flat([[-all, y1 + 0.01, 0], [all, y1 + 0.01, 0], [all, y1 + 0.01, -4.75], [-all, y1 + 0.01, -4.75]], FLOOR)
  const blocks = [-110, -66, -22, 22, 66, 110].map((a): Spot => [at(a), 0.24]); rail(s, -all, all, y1, 1.1, 0.2, blocks, 0.4); for (const [u] of blocks) point(s, u, y1 + 1.12, 0.2, 1)
}
/** What stands on the terrace of the corner: the shield of the club over its rail, trees in pots, umbrellas. */
export function terrace(s: Shape, half: number) {
  s.flat([[-half, CORNICE[1] + 0.03, 0.4], [half, CORNICE[1] + 0.03, 0.4], [half, CORNICE[1] + 0.03, -2.4], [-half, CORNICE[1] + 0.03, -2.4]], FLOOR); carve(s, 'cartela', 0, 27, 0.4, 1.12); write(s, 'GP', 0, 26.84, 0.62, 0.34, 0.06, GOLD, 0.03)
  for (const u of [-7.1, -3.1, 3.1, 7.1]) cypress(s, u, -0.55); for (const u of [-5.2, 5.2]) umbrella(s, u, -0.95)
}
export function cypress(s: Shape, u: number, w: number, high = 2.3) { const v = CORNICE[1] + 0.03; s.lathe([[0.2, v], [0.27, v + 0.48], [0.22, v + 0.48], [0, v + 0.46]], fine(8), POT, u, w).lathe([[0.1, v + 0.46], [0.25, v + 0.8], [0.28, v + 1.25], [0.2, v + high * 0.8], [0, v + high + 0.3]], fine(9), LEAVES, u, w) }
export function umbrella(s: Shape, u: number, w: number) { const v = CORNICE[1] + 0.03; s.lathe([[0.025, v], [0.025, v + 2.5]], 4, IRON, u, w).lathe([[1.15, v + 2.02], [1.15, v + 2.1], [0, v + 2.55]], 8, CANVAS, u, w).lathe([[0, v + 2.42], [1.14, v + 2.02]], 8, CANVAS, u, w) }
/** An iron post with five lights on the rail of a terrace. */
export function candelabra(s: Shape, u: number, lamp: ReturnType<typeof paint>) {
  const v = PARAPET, w = 0.16; s.lathe([[0.13, v], [0.11, v + 0.12], [0.045, v + 0.2], [0.06, v + 0.5], [0.03, v + 0.7], [0.03, v + 1.35]], fine(8), IRON, u, w); const n = 5
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, [x, z] = i < n ? [Math.cos(a) * 0.36, Math.sin(a) * 0.36] : [0, 0], y = i < n ? v + 1.02 : v + 1.35; if (i < n) s.bar([u, v + 0.72, w], [u + x, y, w + z], 0.03, 0.03, IRON); s.lathe([[0.05, y], [0.05, y + 0.03], [0, y + 0.03]], 6, IRON, u + x, w + z).lathe([[0.02, y + 0.03], [0.06, y + 0.1], [0.065, y + 0.16], [0, y + 0.24]], fine(6), lamp, u + x, w + z) }
}
