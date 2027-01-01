/** What stands on the cornice of the priest's house: a stone rail with little houses that carry urns, a roof of tiles behind it, and the turret on the corner, flat before and round behind, with a gable of scrolls. */
import { small } from '../../../core/small'
import { dragged, posts } from '../../cibeles/masonry'
import { pierced, type Opening } from '../../jeronimos/gothic'
import type { P3, Shape } from '../../shape'
import type { Spot } from '../../thing'
import { ball, block, both, carve, fine, moulding, plain, quad, run, slab, tendril } from '../../canalejas/plan'
import { lid } from '../../espana/mould'
import { arched, CORNICE, CREAM, DRUM, FLOOR, GREY, RAIL, SHADE, TILES, TURRET as T, urn, wider, type Row } from './plan'

/** How far out the rail stands. */
const W = 0.14
/** A little house of stone with a pointed roof, scrolls at its foot, an urn on it. */
export function pinnacle(s: Shape, u: number, w = W) {
  const v = CORNICE[1], q = RAIL[1]; s.box(u - 0.5, v, w - 0.34, u + 0.5, v + 0.32, w + 0.34, CREAM, 'b').box(u - 0.46, v + 0.32, w - 0.3, u + 0.46, q, w + 0.3, GREY, 'bt').box(u - 0.53, q, w - 0.37, u + 0.53, q + 0.12, w + 0.37, GREY)
  const sides: Spot[] = [[0.44, q + 0.12], [0.42, q + 0.26], [0.33, q + 0.42], [0.31, q + 1.25]], front = [...sides.map(([x, y]): Spot => [u + x, y]), ...sides.map(([x, y]): Spot => [u - x, y]).reverse()]; slab(s, front, w - 0.3, w + 0.3, GREY)
  // Its roof, the same way before and behind; under the gable a plate with a drop.
  slab(s, [[u - 0.47, q + 1.2], [u + 0.47, q + 1.2], [u + 0.49, q + 1.34], [u, q + 1.72], [u - 0.49, q + 1.34]], w - 0.38, w + 0.4, GREY); const plate: Spot[] = [[-0.2, 1.24], [-0.2, 0.86], [-0.1, 0.72], [0.1, 0.72], [0.2, 0.86], [0.2, 1.24]]; slab(s, plate.map(([x, y]): Spot => [u + x, q + y]), w + 0.3, w + 0.37, GREY, false, 'k'); slab(s, plate.map(([x, y]): Spot => [u + x * 1.1, v + 0.1 + (y - 0.72) * 1.3 + 0.32]), w + 0.3, w + 0.36, GREY, false, 'k')
  both((e) => { const n = fine(12); slab(s, Array.from({ length: n }, (_, i): Spot => { const a = (i / n) * Math.PI * 2; return [u + e * 0.46 + Math.cos(a) * 0.15, q + 0.27 + Math.sin(a) * 0.15] }), w - 0.2, w + 0.26, GREY) }); s.box(u - 0.2, q + 1.5, w - 0.2, u + 0.2, q + 1.86, w + 0.2, GREY, 'b'); urn(s, u, q + 1.84, w, 1.08)
}
/** The rail of a front and what stands on it. */
export function parapet(s: Shape, f: Row) {
  const [a, b] = RAIL, v = CORNICE[1], line = wider(f.top, W), all = [...f.pins, ...f.knobs].sort((p, q) => p - q); run(s, line, [[0.2, v], [0.2, a], [-0.18, a], [-0.18, v]], CREAM, false); posts(s, line, a, b - a, GREY, small ? 0.5 : 0.3, 0.14)
  for (const u of f.pins) pinnacle(s, u); for (const u of f.knobs) { s.box(u - 0.27, v, W - 0.24, u + 0.27, b + 0.03, W + 0.24, GREY, 'b'); ball(s, u, b + 0.03, W, 0.16, GREY) }
  for (let i = 0; i + 1 < all.length; i++) { const [p, q] = [all[i], all[i + 1]], m = (p + q) / 2; if (q - p > 2.6) s.box(m - 0.3, a, W - 0.19, m + 0.3, b, W + 0.19, GREY, 'bt') }
}
/** The walls and the roof of tiles behind the rail, from one place on the front to another, so far behind it. */
export function roof(s: Shape, a: number, b: number, back: number, deep: number) {
  const v = CORNICE[1] - 0.1, eaves = 21.95, top = 22.95, w = -back, z = -deep, hip = 1.1, edge: Spot[] = [[a, z], [a, w], [b, w], [b, z]]; run(s, edge, [[0, v], [0, eaves - 0.3], [0.1, eaves - 0.28], [0.12, eaves - 0.14], [0.32, eaves - 0.08], [0.36, eaves + 0.06], [0.3, eaves + 0.1]], CREAM, false)
  const o = 0.34; s.flat([[a - o, eaves + 0.06, w + o], [b + o, eaves + 0.06, w + o], [b - hip, top, z], [a + hip, top, z]], TILES).flat([[b + o, eaves + 0.06, w + o], [b + o, eaves + 0.06, z], [b - hip, top, z]], TILES).flat([[a - o, eaves + 0.06, z], [a - o, eaves + 0.06, w + o], [a + hip, top, z]], TILES); s.flat([[b, v, z], [a, v, z], [a, eaves, z], [a - o, eaves + 0.06, z], [a + hip, top, z], [b - hip, top, z], [b + o, eaves + 0.06, z], [b, eaves, z]], CREAM)
  if (small) return; const n = Math.round((b - a) / 0.3); for (let i = 1; i < n; i++) { const u = a + ((b - a) * i) / n, t = u < a + hip ? (u - a + o) / (hip + o) : u > b - hip ? (b + o - u) / (hip + o) : 1, y = eaves + 0.06 + (top - eaves - 0.06) * t, d = w + o + (z - w - o) * t; s.bar([u, eaves + 0.07, w + o], [u, y, d], 0.15, 0.07, TILES) }
}

/** The turret, told from the axis of the bay. Its flat front, drawn on its own wall, u from the middle. */
export function face(s: Shape) {
  const k = T.half, v0 = T.floor, h: Opening = { c: 0, foot: v0 + 0.05, from: T.arch, r: 0.68, rise: 0.52 }, eye: Opening = { c: 0, foot: T.eye - 0.48, from: T.eye, r: 0.48, rise: 0.48 }, [l0, l1] = T.shelf
  pierced(s, -k, k, v0, l1, [h], CREAM, 0.3, GREY); arched(s, h, -0.3, [-0.22, 0.22], 5); dragged(s, [[-0.68, v0], ...ring(0, T.arch, 0.68, 0.52, 0, Math.PI), [0.68, v0]], [[0, 0], [0, 0.09], [0.15, 0.09], [0.18, 0.15], [0.27, 0.15], [0.27, 0]], GREY, false); s.box(-0.68, 19, -0.3, 0.68, 19.16, -0.1, GREY, 'klr')
  // A keystone that steps up to the ledge; under the round window a low panel on that.
  slab(s, [[-0.72, 20.42], [-0.42, 20.42], [-0.42, 20.6], [-0.2, 20.6], [-0.14, 20.1], [0.14, 20.1], [0.2, 20.6], [0.42, 20.6], [0.42, 20.42], [0.72, 20.42], [0.72, l0], [-0.72, l0]], 0, 0.13, GREY, false, 'k'); slab(s, [[-0.1, 20.05], [0.1, 20.05], [0.17, 20.75], [-0.17, 20.75]], 0.13, 0.24, GREY, false, 'k'); moulding(s, -0.98, 0.98, [[0, l0 - 0.02], [0.14, l0], [0.18, l0 + 0.1], [0.32, l0 + 0.14], [0.34, l1 - 0.03], [0, l1 + 0.02]], GREY)
  slab(s, [[-0.74, l1], [0.74, l1], [0.62, l1 + 0.18], [0.56, l1 + 0.5], [-0.56, l1 + 0.5], [-0.62, l1 + 0.18]], 0, 0.1, GREY, false, 'k'); if (!small) both((e) => tendril(s, e * 0.2, l1 + 0.24, 0.105, 0.1, e > 0 ? 0 : Math.PI, e * 1.1, SHADE, 0.022, 7))
  round(s, k, l1, T.cornice[0] + 0.05, eye); arched(s, eye, -0.34, [], 1); dragged(s, closed(0.48), [[0, 0], [0, 0.1], [0.1, 0.1], [0.12, 0.17], [0.24, 0.17], [0.24, 0]], GREY, false)
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 2, [x, y] = [Math.cos(a) * 0.72, T.eye + Math.sin(a) * 0.72]; slab(s, Array.from({ length: fine(10) }, (_, j): Spot => { const b = (j / fine(10)) * Math.PI * 2; return [x + Math.cos(b) * 0.17, y + Math.sin(b) * 0.17] }), 0, 0.24, GREY, false, 'k'); if (!small) tendril(s, x, y, 0.245, 0.13, a, 1.2, SHADE, 0.02, 7) }
  // Pillars with a hollow field at both sides, a foot and a head to each.
  both((e) => { const u = e * (k - 0.22); block(s, u - 0.22, u + 0.22, 20.3, 20.62, 0.16, GREY, 'k'); block(s, u - 0.17, u + 0.17, 20.62, T.neck - 0.35, 0.1, GREY, 'ktb'); if (!small) { quad(s, u - 0.09, u + 0.09, 20.85, T.neck - 0.6, 0.105, SHADE); slab(s, [[u - 0.1, T.neck - 0.7], [u, T.neck - 0.85], [u + 0.1, T.neck - 0.7], [u + 0.1, T.neck - 0.35], [u - 0.1, T.neck - 0.35]], 0.1, 0.17, GREY, false, 'k') } block(s, u - 0.22, u + 0.22, T.neck - 0.35, T.neck - 0.18, 0.17, GREY, 'k'); block(s, u - 0.2, u + 0.2, T.neck - 0.18, T.neck, 0.13, GREY, 'kt'); brace(s, e * (k - 0.34)) })
}
const ring = (c: number, v: number, r: number, rise: number, from: number, to: number, n = small ? 8 : 16): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const t = Math.PI - from - ((to - from) * i) / n; return [c + Math.cos(t) * r, v + Math.sin(t) * rise] })
const closed = (r: number, n = small ? 10 : 20): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const t = -Math.PI / 2 - (i / n) * Math.PI * 2; return [Math.cos(t) * r, T.eye + Math.sin(t) * r] })
/** A wall with a round hole in it. */
function round(s: Shape, k: number, v0: number, v1: number, { c, from, r }: Opening) {
  plain(s, -k, k, v0, v1, [[c - r, c + r, from - r, from + r]], CREAM); const n = small ? 3 : 6
  for (const [x, y] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((j): Spot => { const t = (j / n) * Math.PI * 0.5; return [c + x * Math.cos(t) * r, from + y * Math.sin(t) * r] }), tip: P3 = [c + x * r, from + y * r, 0], p: P3 = [a[0], a[1], 0], q: P3 = [b[0], b[1], 0], deep = -0.34; s.flat(x * y > 0 ? [tip, q, p] : [tip, p, q], CREAM); s.flat(x * y > 0 ? [[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], deep], [a[0], a[1], deep]] : [[b[0], b[1], 0], [a[0], a[1], 0], [a[0], a[1], deep], [b[0], b[1], deep]], GREY) }
}
/** A great bracket before the turret: it rolls in at the wall, swings out and rolls up again on a post of the rail. */
function brace(s: Shape, u: number) {
  const line: Spot[] = [[0, 20.3], [0.2, 20.34], [0.34, 20.24], [0.36, 20.08], [0.26, 19.96], [0.3, 19.7], [0.44, 19.46], [0.62, 19.4], [0.78, 19.28], [0.86, 19.08], [0.8, 18.88], [0.62, 18.8], [0.44, 18.86], [0.3, 18.7], [0.2, 18.3], [0, 18]], half = 0.2; slab(s, line, u - half, u + half, GREY, true); if (!small) for (const d of [-0.13, 0, 0.13]) slab(s, line.slice(1, 12).map(([w, v], i, l): Spot => [w + 0.03 + (i > 4 && i < 9 ? 0.02 : 0), v + (i < 3 ? 0.03 : 0.015)]).concat(line.slice(1, 12).map(([w, v]): Spot => [w * 0.9, v - 0.03]).reverse()), u + d - 0.04, u + d + 0.04, GREY, true)
  s.box(u - 0.19, T.floor, 0.34, u + 0.19, 18.82, 0.76, GREY, 'b').box(u - 0.23, 18.0, 0.3, u + 0.23, 18.14, 0.8, GREY); block(s, u - 0.12, u + 0.12, 18.24, 18.7, 0.8, GREY, 'k', 0.76)
}
/** Its other walls, its cornice, what stands on that; told from the axis of the bay. */
export function turret(s: Shape) {
  const line: Spot[] = [[-T.half, T.front], ...DRUM.slice(0, -1)], [c0, c1] = T.cornice, top = T.rail; run(s, DRUM, [[0, T.floor - 0.1], [0, c0 + 0.05]], CREAM, false); both((e) => { const k = T.half; for (const [p, q] of [[T.front - 0.34, T.front]]) s.box(e > 0 ? k : -k - 0.08, 20.3, p, e > 0 ? k + 0.08 : -k, T.neck, q, GREY, e > 0 ? 'l' : 'r') })
  run(s, line, [[0, T.neck], [0.14, T.neck], [0.14, T.neck + 0.2], [0.18, T.neck + 0.22], [0.2, T.neck + 0.34], [0.07, T.neck + 0.38], [0.07, c0 - 0.06], [0.16, c0], [0.2, c0 + 0.14], [0.4, c0 + 0.2], [0.44, c0 + 0.4], [0.52, c0 + 0.46], [0.56, c1 - 0.06], [0.56, c1], [-0.9, c1 + 0.03]], GREY, true); lid(s, line, c1 + 0.01, FLOOR)
  // The rail stands on the round part; posts with urns where the gable ends, at its sides and behind.
  const r = T.r + 0.2, spot = (a: number, far = r): Spot => [Math.sin(a) * far, T.w + Math.cos(a) * far], from = 0.92, n = small ? 12 : 26; posts(s, Array.from({ length: n + 1 }, (_, i) => spot(from + ((Math.PI * 2 - from * 2) * i) / n)), c1, top - c1, GREY, small ? 0.5 : 0.28, 0.13)
  for (const [u, w] of [[-T.half + 0.02, T.front + 0.1], [T.half - 0.02, T.front + 0.1], spot(-0.95), spot(0.95), spot(-1.95), spot(1.95), spot(2.9)] as Spot[]) { s.box(u - 0.21, c1, w - 0.21, u + 0.21, top + 0.1, w + 0.21, GREY, 'b').box(u - 0.27, top + 0.1, w - 0.27, u + 0.27, top + 0.22, w + 0.27, GREY); urn(s, u, top + 0.2, w, 1.1) }
}
/** The gable of the turret, drawn on the wall of its front: two scrolls that roll up towards a little house in the middle. */
export function gable(s: Shape) {
  const v = T.cornice[1], line: Spot[] = [[1.98, 0], [1.9, 0.14], [1.55, 0.42], [1.25, 0.72], [1.08, 0.98], [0.9, 1.1], [0.7, 1.04], [0.62, 0.86], [0.72, 0.7], [0.84, 0.66], [0.9, 0.4], [0.8, 0]]
  both((e) => { const at = line.map(([x, y]): Spot => [e * x, v + y]); slab(s, e > 0 ? at : at.reverse(), 0.06, 0.5, GREY); if (!small) tendril(s, e * 0.86, v + 0.88, 0.505, 0.2, e > 0 ? Math.PI : 0, e * 1.5, SHADE, 0.03, 10); dragged(s, (e > 0 ? line.slice(0, 7).reverse() : line.slice(0, 7)).map(([x, y]): Spot => [e * x, v + y]), [[0, 0.5], [0, 0.56], [0.09, 0.56], [0.09, 0.02], [0, 0.02]], GREY) })
  slab(s, [[-0.44, v], [0.44, v], [0.38, v + 0.3], [0.38, v + 1.05], [-0.38, v + 1.05], [-0.38, v + 0.3]], 0, 0.5, GREY); slab(s, [[-0.56, v + 1.02], [0.56, v + 1.02], [0.58, v + 1.16], [0, v + 1.56], [-0.58, v + 1.16]], -0.06, 0.6, GREY); slab(s, [[-0.2, v + 1.05], [-0.2, v + 0.62], [-0.09, v + 0.46], [0.09, v + 0.46], [0.2, v + 0.62], [0.2, v + 1.05]], 0.5, 0.58, GREY, false, 'k'); carve(s, 'shell', 0, v + 0.22, 0.52, 0.28)
}
