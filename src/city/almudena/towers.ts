/** The two towers of the cathedral: granite in deep courses, a storey with coloured windows, the belfry with its bells, a slate roof in three steps with a golden ball and a cross. */
import { small } from '../../core/small'
import { here } from '../armeria/iron'
import { dragged } from '../cibeles/masonry'
import { lid, run, slab } from '../espana/mould'
import { along } from '../armeria/iron'
import { edged } from '../armeria/walls'
import { balusters, framed, ledge, reveal, ring } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import type { Spot } from '../thing'
import { beam, carved, CROWN, DARK, FIRST, FLOOR, GOLD, GREY, HEAD, IRON, LEAD, LEDGE, PALE, plinth, PLAIN, quad, round, rusticated, SECOND, SHADOW, SLATE, square, stepped, TOWER } from './plan'
import { stained } from './porch'

/** Up to the foot of the belfry, the floor the bells hang over, the heads of its arches, its cornice, the foot of the roof, and how high the ball and the cross stand. */
const BLOCK = 33.6, BELLS = 34.6, ARCH = 37.05, EAVES = 40.2, ATTIC = 41.1, ROOF = 44.5, BALL = 55.4, CROSS = 59.4
const OPEN = 0.98, BELL = paint([0.1, 0.13, 0.105], 'plain', { rough: 0.5, metal: 0.55 }), WOOD = paint([0.09, 0.045, 0.03], 'plain', { rough: 0.8 })

/** The storey beside the lower porch: k says which side, inner is the one towards the porch, outer the one the wing leans on. */
function base(s: Shape, k: number, inner: number) {
  const h = TOWER.half, front = k === 0
  if (k === 2) { quad(s, -h, h, 11, FIRST + 0.2, 0); return }
  if (k === inner) { quad(s, -h, h, FIRST, LEDGE, -0.2); return }
  edged(s, -h, h, 0, plinth(-0.4, 1.9, 0.14), PALE, 1, 1)
  if (!front) {
    rusticated(s, -h, h, 1.5, FIRST - 0.7, 0, (v0, v1) => ([3.3, 7.4, 11.2].some((v) => v1 > v && v0 < v + 0.9) ? [[-0.16, 0.16]] : [])); for (const v of [3.3, 7.4, 11.2]) quad(s, -0.18, 0.18, v - 0.3, v + 1.3, -0.12, DARK)
    edged(s, -h, h, 0, [[0, 10.35], [0.12, 10.4], [0.12, 10.62], [0, 10.7]], PALE); edged(s, -h - 0.12, h + 0.12, 0, [[0, FIRST - 0.75], [0.12, FIRST - 0.7], [0.14, FIRST - 0.4], [0.24, FIRST - 0.25], [0.24, FIRST], [0, FIRST]], PALE); quad(s, -h, h, FIRST - 0.75, FIRST + 0.2, 0, PLAIN)
    return
  }
  // Two broad piers, and sunk between them an angel on a ledge under the arms of the chapter in a rich frame.
  const p = 1.05, w = -0.16
  for (const e of [-1, 1]) { const [a, b] = [e * h, e * (h - p)].sort((x, y) => x - y); quad(s, a, b, 1.5, FIRST - 0.75, 0); s.box(a, 1.5, w, b, FIRST - 0.7, 0, GREY, e < 0 ? 'lftbk' : 'rftbk'); edged(s, a - (e < 0 ? 0.1 : 0), b + (e > 0 ? 0.1 : 0), 0, [[0, FIRST - 0.75], [0.12, FIRST - 0.7], [0.14, FIRST - 0.4], [0.24, FIRST - 0.25], [0.24, FIRST], [0, FIRST]], PALE); quad(s, a, b, FIRST - 0.75, FIRST + 0.2, 0, PLAIN) }
  const u = h - p
  rusticated(s, -u, u, 1.5, 10.2, w); quad(s, -u, u, 10.2, FIRST + 0.2, w, PALE)
  s.box(-u, 3.3, w, u, 4.05, w + 0.42, PALE, 'klr').box(-0.75, 4.05, w, 0.75, 4.35, w + 0.5, PALE, 'k'); carved.put(s, 'victory_a', 0.35, 4.35, w + 0.12, 1.05)
  s.box(-u, 9.85, w, u, 10.25, w + 0.24, PALE, 'klr'); carved.put(s, 'royal', 0, 10.45, w + 0.06, 0.74)
  for (const [i, e] of [-1, 1].entries()) carved.put(s, i ? 'genius_b' : 'genius_a', e * 1.42, 10.5, w - 0.02, 0.92)
  for (const e of [-1, 1]) s.box(e * 1.55 - 0.22, 8.4, w, e * 1.55 + 0.22, 8.75, w + 0.3, DARK, 'k')
}
/** The storey beside the upper porch. */
function storey(s: Shape, k: number, inner: number, seed: number) {
  const h = TOWER.half - 0.05, w = -0.3, hole = [-0.72, 0.72, SECOND + 0.35, 22.5], n = small ? 12 : 24, r = 0.78, y = 24.75
  if (k === inner || k === 2) { quad(s, -h, h, LEDGE, HEAD, w); if (k === inner) return }
  // Piers at the corners, two flat ones behind each other, on blocks and under rolled heads.
  for (const e of [-1, 1]) for (const [a, b, z] of [[h, h - 0.95, 0], [h - 0.95, h - 1.35, -0.15]]) {
    const [l, q] = [e * a, e * b].sort((x, t) => x - t), skip = e < 0 ? 'lkb' : 'rkb'
    s.box(l, SECOND, w, q, HEAD - 0.62, z, PLAIN, skip + 't'); s.box(l - (e < 0 ? 0 : 0.06), LEDGE, w, q + (e < 0 ? 0.06 : 0), SECOND, z + 0.14, PALE, skip)
    s.box(l - (e < 0 ? 0.12 : 0.08), HEAD - 0.62, w, q + (e < 0 ? 0.08 : 0.12), HEAD, z + 0.14, PALE, 'kt'); if (z === 0) for (const x of [l + 0.14, q - 0.14]) s.lathe([[0, HEAD - 0.62], [0.2, HEAD - 0.42], [0.2, HEAD - 0.36], [0, HEAD - 0.16]], 8, PALE, x, z + 0.06)
  }
  if (k === 2) return
  const m = h - 1.35
  quad(s, -m, hole[0], LEDGE, HEAD, w); quad(s, hole[1], m, LEDGE, HEAD, w); quad(s, hole[0], hole[1], hole[3], HEAD, w)
  s.box(-m, LEDGE, w, hole[0] - 0.4, SECOND, w + 0.22, PALE, 'k').box(hole[1] + 0.4, LEDGE, w, m, SECOND, w + 0.22, PALE, 'k'); balusters(s, hole[0] - 0.4, hole[1] + 0.4, LEDGE + 0.3, w + 0.1, SECOND - LEDGE - 0.3, PALE, 0.3); s.box(hole[0] - 0.4, LEDGE, w, hole[1] + 0.4, LEDGE + 0.32, w + 0.28, PALE, 'klr'); quad(s, hole[0], hole[1], LEDGE, hole[2], w)
  reveal(s, hole, w, 0.3, PALE); stained(s, hole, w - 0.25, seed, 2, 4); framed(s, hole, w, 0.42, 0.12, PALE, 0.2)
  // A round field in a ring, a drop of stone under it.
  ring(s, 0, r, y, 0.2, w, 0.12, PALE, n / 2); s.flat(along(n, (t): P3 => [Math.cos(t * Math.PI * 2) * r, y + Math.sin(t * Math.PI * 2) * r, w + 0.03]).slice(0, n), PALE)
  for (let i = 0; i < n / 2; i++) { const at = (j: number, q: number): Spot => { const a = Math.PI + (j / (n / 2)) * Math.PI; return [Math.cos(a) * q, y + Math.sin(a) * q] }, [a, b, c, d] = [at(i, r), at(i + 1, r), at(i + 1, r + 0.2), at(i, r + 0.2)]; s.flat([[...d, w + 0.12], [...c, w + 0.12], [...b, w + 0.12], [...a, w + 0.12]].map((p) => p as unknown as P3), PALE).flat([[...d, w], [...c, w], [...c, w + 0.12], [...d, w + 0.12]].map((p) => p as unknown as P3), PALE) }
  s.box(-0.26, y - r - 0.62, w, 0.26, y - r + 0.05, w + 0.24, PALE, 'k'); carved.put(s, 'bracket', 0, y - r + 0.02, w + 0.1, 0.42)
}
/** The block under the belfry: a slit, pale stones at its corners. */
function block(s: Shape) {
  const h = 3.3, w = 0
  quad(s, -h, h, CROWN, BLOCK - 0.4, w); for (const e of [-1, 1]) { const [a, b] = [e * h, e * (h - 1.15)].sort((p, q) => p - q); s.box(a, CROWN, w, b, 29.9, w + 0.14, PALE, 'kb').box(a, 29.9, w, b, BLOCK - 0.4, w + 0.09, PLAIN, 'ktb') }
  s.box(-0.24, 31.1, w, 0.24, 32.1, w + 0.012, DARK, 'k').box(-0.42, 32.1, w, 0.42, 32.45, w + 0.1, PALE, 'k')
}
/** One side of the belfry: an arch between flat piers, a balustrade in it, a pediment over it. */
function belfry(s: Shape) {
  const h = 3.02, thick = 0.75, n = small ? 7 : 12, m = 1.95
  // The wall with its arch, seen from both sides.
  for (const [w, front] of [[0, true], [-thick, false]] as const) {
    const put = (f: P3[]) => s.flat(front ? f : f.reverse(), front ? GREY : SHADOW), top = EAVES + 0.1
    for (const e of [-1, 1]) { const [a, b] = [e * m, e * OPEN].sort((p, q) => p - q); put([[a, BLOCK, w], [b, BLOCK, w], [b, top, w], [a, top, w]]) }
    for (let i = 0; i < n; i++) { const p = (j: number): Spot => { const a = (j / n) * Math.PI; return [Math.cos(a) * OPEN, ARCH + Math.sin(a) * OPEN] }, a = p(i), b = p(i + 1); put([[...a, w], [a[0], top, w], [b[0], top, w], [...b, w]]); if (front) s.flat([[...a, 0], [...b, 0], [...b, -thick], [...a, -thick]], GREY) }
    put([[-OPEN, BLOCK, w], [OPEN, BLOCK, w], [OPEN, BELLS - 0.9, w], [-OPEN, BELLS - 0.9, w]])
  }
  for (const e of [-1, 1]) { const f: P3[] = [[e * OPEN, BLOCK, 0], [e * OPEN, BLOCK, -thick], [e * OPEN, ARCH, -thick], [e * OPEN, ARCH, 0]]; s.flat(e < 0 ? f : f.reverse(), GREY) }
  ring(s, 0, OPEN, ARCH, 0.2, 0, 0.1, PALE, n); balusters(s, -OPEN, OPEN, BLOCK + 0.1, -0.2, 1.05, PALE, 0.26); s.box(-0.24, ARCH + OPEN - 0.05, 0, 0.24, EAVES, 0.3, PALE, 'kt')
  // Flat piers beside it, two behind each other, brackets at their heads.
  for (const e of [-1, 1]) {
    for (const [a, b, z] of [[m + 0.5, m - 0.3, 0.2], [h, m + 0.5, -0.02]]) { const [l, q] = [e * a, e * b].sort((x, t) => x - t); s.box(l, BLOCK + 0.55, -thick, q, EAVES - 0.4, z, PLAIN, 'kbt').box(l - 0.06, BLOCK, -thick, q + 0.06, BLOCK + 0.55, z + 0.1, PALE, 'kb').box(l - 0.06, EAVES - 0.4, -thick, q + 0.06, EAVES, z + 0.1, PALE, 'kt') }
    s.box(e * (m + 0.1) - 0.19, 38.4, 0.2, e * (m + 0.1) + 0.19, EAVES - 0.35, 0.46, PALE, 'k')
  }
  // The gable breaks the cornice: a sunk field under a low roof.
  slab(s, [[-2.3, EAVES + 0.35], [2.3, EAVES + 0.35], [0.6, EAVES + 1.55], [-0.6, EAVES + 1.55]], -0.6, 0.16, GREY)
  dragged(s, [[-2.75, EAVES + 0.25], [-0.75, EAVES + 1.6], [0.75, EAVES + 1.6], [2.75, EAVES + 0.25]], [[0, -0.6], [0, 0.2], [0.14, 0.32], [0.18, 0.6], [0.34, 0.7], [0.36, -0.6]], PALE)
}
/** A bell on its beam. */
const bell = (s: Shape, u: number, w: number, v: number, k: number) => s.lathe([[0.62, 0], [0.66, 0.06], [0.5, 0.26], [0.4, 0.72], [0.34, 1], [0.17, 1.14], [0, 1.16]].map(([r, y]) => [r * k, v + y * k] as const), small ? 10 : 18, BELL, u, w).lathe([[0, v + 0.1 * k], [0.6 * k, v + 0.05 * k]], 12, DARK, u, w).lathe([[0, v - 0.16 * k], [0.09 * k, v - 0.08 * k], [0.05 * k, v + 0.04 * k], [0.03 * k, v + 0.4 * k]], 6, IRON, u, w)
/** Four sides that slope in: from half as wide at one height to another. */
const slope = (s: Shape, h0: number, v0: number, h1: number, v1: number, what = SLATE) => run(s, square(1), [[h0 - 1, v0], [h1 - 1, v1]], what)

/** The iron cross over the golden ball, points on its arms, and under it a vane like a pennant. */
export function cross(s: Shape, v0: number, v1: number, k: number, vane = true) {
  const c = v0 + (v1 - v0) * 0.66, r = (v1 - v0) * 0.3
  s.lathe([[0.05 * k, v0], [0.03 * k, v1]], 6, IRON)
  for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { const on = (d: number, q: number): P3 => [Math.cos(a) * d - Math.sin(a) * q, c + Math.sin(a) * d + Math.cos(a) * q, 0]; for (const q of [-0.09, 0.09]) s.tube([on(0.1 * k, q * k), on(r * 0.86, q * k)], 0.022 * k, IRON, 4); s.tube([on(r * 0.66, -0.2 * k), on(r * 0.86, -0.12 * k), on(r, 0), on(r * 0.86, 0.12 * k), on(r * 0.66, 0.2 * k)], 0.022 * k, IRON, 4); const d = a + Math.PI / 4; s.tube([[Math.cos(d) * 0.08, c + Math.sin(d) * 0.08, 0], [Math.cos(d) * r * 0.55, c + Math.sin(d) * r * 0.55, 0]], 0.02 * k, IRON, 4) }
  if (vane) s.flat([[-1.3 * k, v0 + 0.75 * k, 0], [0.9 * k, v0 + 0.2 * k, 0], [0.55 * k, v0 + 0.42 * k, 0], [0.9 * k, v0 + 0.55 * k, 0], [-1.25 * k, v0 + 0.98 * k, 0]], IRON, true)
}
/** A round of gold with a point. */
export const ball = (s: Shape, v: number, r: number) => s.lathe(along(small ? 8 : 12, (t): [number, number] => { const a = -Math.PI / 2 + t * Math.PI; return [Math.cos(a) * r, v + Math.sin(a) * r] }), small ? 12 : 20, GOLD)

export function tower(s: Shape, e: number) {
  const u = TOWER.u * e, w = TOWER.w, inner = e > 0 ? 3 : 1, here_ = () => here(s, u, w, FLOOR, Math.PI)
  round(s, u, w, TOWER.half, (k) => base(s, k, inner)); round(s, u, w, TOWER.half, (k) => storey(s, k, inner, 0.21 + e * 0.13 + k * 0.17))
  here_(); beam(s, stepped(TOWER.half, 1.4, 0.1), FIRST + 0.1, LEDGE, 0.85); beam(s, stepped(TOWER.half - 0.05, 1.4, 0.1), HEAD, CROWN, 0.9)
  lid(s, square(TOWER.half + 0.8), LEDGE, PALE); lid(s, square(TOWER.half + 0.8), CROWN, PALE)
  round(s, u, w, 3.3, () => block(s)); here_(); run(s, square(3.3), [[0.05, BLOCK - 0.45], [0.12, BLOCK - 0.4], [0.16, BLOCK - 0.2], [0.42, BLOCK - 0.08], [0.46, BLOCK + 0.04], [0, BLOCK + 0.1]], PALE)
  const bells = s.corners; round(s, u, w, 3.02, () => belfry(s)); here_()
  // Floor and ceiling of the belfry, and what hangs in it.
  lid(s, square(2.9), BLOCK + 0.12, SHADOW); lid(s, square(2.6), EAVES, SHADOW, true)
  for (const x of [-1, 1]) s.bar([-2.3, 38.05, x * 0.9], [2.3, 38.05, x * 0.9], 0.24, 0.3, WOOD).bar([x * 1.2, 34, x * 0.9], [x * 1.2, 38.1, x * 0.9], 0.2, 0.2, WOOD, [1, 0, 0])
  bell(s, 0, 1.1, 36.1, 1.15); bell(s, 0, -1.1, 36.1, 1.15); bell(s, -1.15, 0, 36.4, 0.85); bell(s, 1.15, 0, 36.4, 0.85)
  ledge(s, bells, FLOOR, BLOCK)
  run(s, stepped(3.05, 0.62, 0.12), [[0, EAVES - 0.02], [0.1, EAVES], [0.1, EAVES + 0.3], [0.2, EAVES + 0.36], [0.55, EAVES + 0.5], [0.6, EAVES + 0.72], [0.1, ATTIC]], PALE)
  // Spouts of stone at the corners.
  for (const a of [1, 3, 5, 7]) { const c = Math.cos((a * Math.PI) / 4), z = Math.sin((a * Math.PI) / 4); s.bar([c * 4.1, EAVES + 0.52, z * 4.1], [c * 5.35, EAVES + 0.72, z * 5.35], 0.22, 0.26, PALE, [0, 1, 0], true) }
  // The attic with its corners cut, a stretch of balusters on each side.
  const cut = (h: number, q: number): Spot[] => [[-h + q, h], [h - q, h], [h, h - q], [h, -h + q], [h - q, -h], [-h + q, -h], [-h, -h + q], [-h, h - q]]
  run(s, cut(2.75, 0.7), [[0.12, ATTIC], [0.12, ATTIC + 0.5], [0, ATTIC + 0.55], [0, ROOF - 0.7]], GREY); run(s, cut(2.75, 0.7), [[0, ROOF - 0.7], [0.1, ROOF - 0.66], [0.12, ROOF - 0.4], [0.36, ROOF - 0.24], [0.42, ROOF - 0.05], [-0.3, ROOF]], PALE)
  round(s, u, w, 2.75, () => { balusters(s, -1.35, 1.35, 42.2, 0.12, 1, PALE, 0.3); s.box(-1.35, 42.05, 0, 1.35, 42.3, 0.32, PALE, 'k').box(-0.36, 43.45, 0, 0.36, 43.85, 0.02, DARK, 'k'); for (const x of [-1, 1]) s.box(x * 1.62 - 0.27, ATTIC + 0.5, 0, x * 1.62 + 0.27, 43.6, 0.2, PALE, 'k') })
  here_()
  // Three steps of slate, a collar of lead under each of the upper ones, and the point.
  slope(s, 3.05, ROOF - 0.05, 2.35, 46.1); slope(s, 2.35, 46.1, 1.6, 48.7); slope(s, 1.38, 49.2, 1.02, 51.2); slope(s, 0.8, 51.7, 0.42, 53.2); slope(s, 0.42, 53.2, 0.13, 54.9)
  for (const [h, v] of [[1.6, 48.65], [1.02, 51.15]]) run(s, square(h), [[0, v], [0.22, v + 0.08], [0.3, v + 0.28], [0.16, v + 0.34], [0.16, v + 0.5], [-0.35, v + 0.6]], LEAD)
  round(s, u, w, 2.62, () => { s.box(-0.4, 45.9, -0.9, 0.4, 46.5, 0.02, LEAD, 'kb').flat([[-0.5, 46.5, 0.08], [0.5, 46.5, 0.08], [0, 46.95, 0.08]], LEAD).flat([[0.5, 46.5, 0.08], [0.5, 46.5, -0.9], [0, 46.95, -0.9], [0, 46.95, 0.08]], LEAD).flat([[-0.5, 46.5, -0.9], [-0.5, 46.5, 0.08], [0, 46.95, 0.08], [0, 46.95, -0.9]], LEAD).box(-0.24, 46, 0.02, 0.24, 46.4, 0.03, DARK, 'k') })
  here_(); ball(s, BALL, 0.62); cross(s, BALL + 0.55, CROSS, 1)
}

