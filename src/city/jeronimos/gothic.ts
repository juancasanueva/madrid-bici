/** What the church is put together from: walls with pointed windows, pinnacles with leaves along their edges, rows of little crosses, lace of stone under them, blind arches under the eaves. */
import { small } from '../../core/small'
import { Carver, dragged } from '../cibeles/masonry'
import { bent } from '../cibeles/palace/plan'
import { slab } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { plain } from '../oriente/opera/plan'
import { paint, STUFF, type P3, type Paint, type Shape } from '../shape'
import type { Spot } from '../thing'

/** Warm pale limestone, and the same where it is carved and where it lies in the shade; bricks with rubble between them; grey granite; the whitewash of the porch. */
export const LIME = lit(paint([0.53, 0.44, 0.33], 'stone', { rough: 0.82 })), FINE = lit(paint([0.56, 0.445, 0.31], 'stone', { rough: 0.8 })), DIM = lit(paint([0.4, 0.34, 0.265], 'stone', { rough: 0.85, shade: 0.35 })), JOINT = lit(paint([0.39, 0.325, 0.25], 'stone', { rough: 0.86, shade: 0.1 }))
export const FLINT = lit(paint([0.25, 0.145, 0.098], 'flint', { rough: 0.88 })), BRICK = lit(paint([0.21, 0.118, 0.082], 'brick', { rough: 0.88 })), GREY = lit(paint([0.36, 0.35, 0.325], 'blocks', { rough: 0.82 })), LIMEWASH = lit(paint([0.68, 0.62, 0.51], 'plain', { rough: 0.85 }))
export const TILES = paint([0.27, 0.125, 0.072], 'slate', { rough: 0.8 }), SLATE = paint([0.05, 0.056, 0.066], 'slate', { rough: 0.45 }), LEAD = paint([0.16, 0.16, 0.155], 'plain', { rough: 0.6, metal: 0.2 }), DARK = paint([0.018, 0.018, 0.02], 'plain', { rough: 0.7, shade: 0.3 }), IRON = paint([0.016, 0.018, 0.019], 'plain', { rough: 0.45, metal: 0.4 }), GILT = paint([0.5, 0.36, 0.13], 'plain', { rough: 0.4, metal: 0.6 }), STRIPS = paint([0.05, 0.05, 0.048], 'plain', { rough: 0.55 })

/** What is carved on it. */
export const carved = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)

/** An opening: its middle, its foot, where its arch begins, half as wide as it is, how high the arch rises; higher than half its width it comes to a point. */
export interface Opening { c: number; foot: number; from: number; r: number; rise: number }
const BENDS = small ? 4 : 7
/** The line of such an arch from left to right. */
export function pointed(c: number, from: number, r: number, rise: number, n = BENDS): Spot[] {
  if (rise <= r * 1.02) return bent(c, r, from, rise, n * 2)
  const far = (r * r + rise * rise) / (2 * r), end = Math.acos((r - far) / far), half = Array.from({ length: n + 1 }, (_, i): Spot => { const a = Math.PI - (i / n) * (Math.PI - end); return [far - r + Math.cos(a) * far, from + Math.sin(a) * far] })
  return [...half.map(([x, y]): Spot => [c + x, y]), ...half.slice(0, -1).reverse().map(([x, y]): Spot => [c - x, y])]
}
/** All round it, from its left foot over the arch to its right one. */
export const outline = ({ c, foot, from, r, rise }: Opening, n = BENDS): Spot[] => [[c - r, foot], ...pointed(c, from, r, rise, n), [c + r, foot]]

/** A wall with such openings in it: their sides are `deep`, of another stone. */
export function pierced(s: Shape, u0: number, u1: number, v0: number, v1: number, holes: Opening[], what: Paint, deep: number, sides: Paint, w = 0) {
  plain(s, u0, u1, v0, v1, holes.map((h) => [h.c - h.r, h.c + h.r, h.foot, h.from + h.rise]), what, w)
  for (const h of holes) {
    const top = h.from + h.rise, line = pointed(h.c, h.from, h.r, h.rise), [a, b] = [h.c - h.r, h.c + h.r]
    for (let i = 0; i + 1 < line.length; i++) { const [p, q] = [line[i], line[i + 1]]; if (top - Math.min(p[1], q[1]) > 1e-4) s.flat(top - q[1] < 1e-4 ? [[p[0], p[1], w], [q[0], q[1], w], [p[0], top, w]] : top - p[1] < 1e-4 ? [[p[0], p[1], w], [q[0], q[1], w], [q[0], top, w]] : [[p[0], p[1], w], [q[0], q[1], w], [q[0], top, w], [p[0], top, w]], what); s.flat([[p[0], p[1], w - deep], [q[0], q[1], w - deep], [q[0], q[1], w], [p[0], p[1], w]], sides) }
    s.flat([[a, h.foot, w], [a, h.foot, w - deep], [a, h.from, w - deep], [a, h.from, w]], sides).flat([[b, h.foot, w - deep], [b, h.foot, w], [b, h.from, w], [b, h.from, w - deep]], sides).flat([[a, h.foot, w], [b, h.foot, w], [b, h.foot, w - deep], [a, h.foot, w - deep]], sides)
  }
}
/** A pane that fills such an opening. */
export function glass(s: Shape, h: Opening, w: number, seed: number) {
  const top = h.from + h.rise, line = outline(h), at = ([u, v]: Spot) => s.corner([u, v, w], [0, 0, 1], { tone: [0.5 + (u - h.c) / h.r / 2, (v - h.foot) / (top - h.foot), seed], feel: [0.07, 0, 0, STUFF.glass] }), hub = at([h.c, h.from]), k = line.map(at)
  for (let i = 0; i + 1 < k.length; i++) s.idx.push(hub, k[i + 1], k[i]); s.idx.push(hub, k[0], k[k.length - 1])
}
/** A window in such an opening: the pane, a post in its middle, bars across, a small arch in each half. */
export function window_(s: Shape, h: Opening, w: number, seed: number, what: Paint = STRIPS, twin = true, bars = 3) {
  glass(s, h, w, seed)
  dragged(s, outline(h), [[-0.06, w], [-0.06, w + 0.06], [0, w + 0.06]], what, false)
  if (twin) s.box(h.c - 0.03, h.foot, w, h.c + 0.03, h.from + (h.rise > h.r * 1.02 ? 0.1 : h.rise * 0.9), w + 0.06, what, 'kb')
  if (small) return
  for (let i = 1; i <= bars; i++) { const v = h.foot + ((h.from - h.foot) * i) / bars; s.box(h.c - h.r, v - 0.02, w, h.c + h.r, v + 0.02, w + 0.04, what, 'klr') }
  if (twin) for (const e of [-1, 1]) dragged(s, pointed(h.c + e * h.r / 2, h.from - 0.1, h.r / 2 - 0.03, h.r * 0.7, 3), [[0, w], [0, w + 0.055], [0.05, w + 0.055], [0.05, w]], what, false)
}
/** Slats of wood in such an opening, as in the towers. */
export function slats(s: Shape, h: Opening, w: number, step = 0.24) {
  const top = h.from + h.rise, k = outline(h).map(([u, v]) => s.corner([u, v, w - 0.2], [0, 0, 1], DARK)), hub = s.corner([h.c, h.from, w - 0.2], [0, 0, 1], DARK); for (let i = 0; i < k.length; i++) s.idx.push(hub, k[(i + 1) % k.length], k[i])
  const n = Math.max(2, Math.round((top - h.foot) / step / (small ? 2 : 1))), d = (top - h.foot) / n, line = pointed(h.c, h.from, h.r, h.rise)
  for (let i = 0; i < n; i++) {
    const v = h.foot + d * i, half = v + d * 0.6 <= h.from ? h.r : Math.max(0, ...line.filter((p) => p[1] >= v + d * 0.6).map((p) => p[0] - h.c)); if (half < 0.08) continue
    s.flat([[h.c - half, v, w], [h.c + half, v, w], [h.c + half, v + d * 0.75, w - 0.16], [h.c - half, v + d * 0.75, w - 0.16]], STRIPS)
  }
}
/** A flat band of stone round an opening, so wide, with an edge that stands out; down: how far it goes on below the foot. */
export const band = (s: Shape, h: Opening, wide: number, out: number, what: Paint = LIME, w = 0) => dragged(s, outline(h), [[0, w - 0.02], [0, w + out], [wide - 0.12, w + out], [wide - 0.1, w + out + 0.05], [wide, w + out + 0.05], [wide, w]], what)

/** A cross with ends like clover, thick enough to throw a shadow. */
function cross(s: Shape, u: number, v: number, w: number, k: number, what: Paint) {
  const p = (x: number, y: number): Spot => [u + x * k, v + y * k]
  slab(s, small ? [p(-0.06, 0), p(0.06, 0), p(0.06, 0.4), p(0.24, 0.4), p(0.24, 0.56), p(0.06, 0.56), p(0, 0.86), p(-0.06, 0.56), p(-0.24, 0.56), p(-0.24, 0.4), p(-0.06, 0.4)]
    : [p(-0.06, 0), p(0.06, 0), p(0.05, 0.42), p(0.15, 0.42), p(0.2, 0.36), p(0.28, 0.48), p(0.2, 0.6), p(0.15, 0.54), p(0.05, 0.54), p(0.06, 0.66), p(0.12, 0.72), p(0, 0.86), p(-0.12, 0.72), p(-0.06, 0.66), p(-0.05, 0.54), p(-0.15, 0.54), p(-0.2, 0.6), p(-0.28, 0.48), p(-0.2, 0.36), p(-0.15, 0.42), p(-0.05, 0.42)], w - 0.05 * k, w + 0.05 * k, what)
}
/** A row of them along the top of a wall from one place to another, on a low wave of stone. */
export function crest(s: Shape, [u0, v0]: Spot, [u1, v1]: Spot, w: number, k = 1, gap = 0.72, what: Paint = FINE) {
  const n = Math.max(1, Math.round((u1 - u0) / gap)), d = (u1 - u0) / n, up = (v1 - v0) / (u1 - u0), h = small ? 0 : 0.24 * k
  dragged(s, [[u0, v0], [u1, v1]], [[0, w - 0.12], [0, w + 0.12], [0.1, w + 0.14], [0.14, w + 0.06], [0.14, w - 0.12]], what)
  for (let i = 0; i < n; i++) {
    const u = u0 + d * (i + 0.5), v = v0 + (u - u0) * up + 0.1
    if (h) slab(s, [[u - d / 2, v - up * d / 2], [u + d / 2, v + up * d / 2], [u + d / 2, v + up * d / 2 + h * 0.2], [u + d * 0.24, v + h * 0.35], [u + d * 0.08, v + h], [u - d * 0.08, v + h], [u - d * 0.24, v + h * 0.35], [u - d / 2, v - up * d / 2 + h * 0.2]], w - 0.045, w + 0.045, what)
    cross(s, u, v + h * 0.8, w, k, what)
  }
}
/** Lace of stone that hangs from a ledge along a line. */
export function lace(s: Shape, [u0, v0]: Spot, [u1, v1]: Spot, w: number, k = 1, what: Paint = FINE) {
  const gap = (small ? 0.62 : 0.36) * k, n = Math.max(1, Math.round((u1 - u0) / gap)), d = (u1 - u0) / n, up = (v1 - v0) / (u1 - u0)
  dragged(s, [[u0, v0], [u1, v1]], [[-0.1 * k, w], [-0.06 * k, w + 0.14 * k], [0.04 * k, w + 0.24 * k], [0.12 * k, w + 0.26 * k], [0.16 * k, w]], what)
  for (let i = 0; i < n; i++) { const a = u0 + d * i, c = a + d / 2, b = a + d, v = v0 + (c - u0) * up - 0.04 * k, h = 0.34 * k, out = w + 0.13 * k; s.flat([[a + d * 0.12, v - h * 0.45, out], [c, v - h, out + 0.02], [b - d * 0.12, v - h * 0.45, out], [b - d * 0.04, v + d * up / 2, out], [a + d * 0.04, v - d * up / 2, out]], what).flat([[a + d * 0.12, v - h * 0.45, w], [c, v - h, w], [c, v - h, out + 0.02], [a + d * 0.12, v - h * 0.45, out]], what).flat([[c, v - h, w], [b - d * 0.12, v - h * 0.45, w], [b - d * 0.12, v - h * 0.45, out], [c, v - h, out + 0.02]], what) }
}
/** Blind arches side by side under the eaves, on small piers. */
export function niches(s: Shape, u0: number, u1: number, v0: number, v1: number, out = 0.26, gap = 0.66, what: Paint = LIME) {
  const n = Math.max(1, Math.round((u1 - u0) / (small ? gap * 1.7 : gap))), d = (u1 - u0) / n, r = d * 0.34, from = v1 - r - 0.22
  for (let i = 0; i <= n; i++) { const u = u0 + d * i, a = Math.max(u - d * 0.16, u0), b = Math.min(u + d * 0.16, u1); s.box(a, v0, 0, b, v1, out, what, 'ktb').flat([[a, v0, out], [a + (b - a) / 2, v0 - 0.3, 0], [b, v0, out]], what).flat([[a, v0, 0], [a + (b - a) / 2, v0 - 0.3, 0], [a, v0, out]], what).flat([[b, v0, out], [a + (b - a) / 2, v0 - 0.3, 0], [b, v0, 0]], what) }
  for (let i = 0; i < n; i++) { const line = bent(u0 + d * (i + 0.5), r, from, r, small ? 2 : 4); for (let j = 0; j + 1 < line.length; j++) { const [p, q] = [line[j], line[j + 1]]; s.flat([[...p, out], [...q, out], [q[0], v1, out], [p[0], v1, out]] as P3[], what).flat([[...p, 0], [...q, 0], [...q, out], [...p, out]] as P3[], what) } }
}
/** Lines between the courses of large blocks. */
export function coursed(s: Shape, u0: number, u1: number, v0: number, v1: number, w = 0, step = 0.6) {
  if (small) return
  for (let v = v0 + step; v < v1 - 0.1; v += step) s.flat([[u0, v, w + 0.006], [u1, v, w + 0.006], [u1, v + 0.028, w + 0.006], [u0, v + 0.028, w + 0.006]], JOINT)
}

type Side = 'w' | 's' | 'e' | 'n'
/** From, to on the map. */
export interface Block { x0: number; z0: number; x1: number; z1: number }
/** Stands before one side of a block, u from its left end, and gives back how long it is. */
export function facing(s: Shape, { x0, z0, x1, z1 }: Block, side: Side) {
  if (side === 'w') { s.stand(x0, 0, z0, Math.PI / 2); return z1 - z0 }
  if (side === 'e') { s.stand(x1, 0, z1, -Math.PI / 2); return z1 - z0 }
  if (side === 's') { s.stand(x0, 0, z1, 0); return x1 - x0 }
  s.stand(x1, 0, z0, Math.PI); return x1 - x0
}
const SIDES: Side[] = ['w', 's', 'e', 'n']
/** A pier of ashlar with a cap of mouldings on it; its sides as they are seen. */
export function pier(s: Shape, b: Block, v0: number, v1: number, sides: Side[] = SIDES, what: Paint = LIME, out = 0.16) {
  for (const side of sides) { const long = facing(s, b, side); s.flat([[0, v0, 0], [long, v0, 0], [long, v1, 0], [0, v1, 0]], what); coursed(s, 0, long, v0, v1) }
  cap(s, b, v1, out)
}
/** The mouldings of such a cap: they lie on the block, highest in the middle. */
export function cap(s: Shape, { x0, z0, x1, z1 }: Block, v: number, out = 0.16, what: Paint = FINE) {
  s.stand(0, 0, 0)
  const ring = ([k, y]: readonly [number, number]): P3[] => [[x0 - k, y, z1 + k], [x1 + k, y, z1 + k], [x1 + k, y, z0 - k], [x0 - k, y, z0 - k]], form = [[0, v - 0.16], [out * 0.5, v - 0.1], [out, v + 0.02], [out, v + 0.14], [-0.02, v + 0.3]] as const
  for (let i = 0; i + 1 < form.length; i++) { const [a, b] = [ring(form[i]), ring(form[i + 1])]; for (let j = 0; j < 4; j++) s.flat([a[j], a[(j + 1) % 4], b[(j + 1) % 4], b[j]], what) }
  s.flat(ring([-0.02, v + 0.3]), what)
}
/** Three corners that look away from a place inside. */
function outer(s: Shape, [a, b, c]: P3[], from: P3, what: Paint) {
  const [p, q, m] = [0, 1, 2].map((i) => [b[i] - a[i], c[i] - a[i], (a[i] + b[i] + c[i]) / 3 - from[i]]).reduce((all, [x, y, z], i) => { all[0][i] = x; all[1][i] = y; all[2][i] = z; return all }, [[0, 0, 0], [0, 0, 0], [0, 0, 0]])
  s.flat((p[1] * q[2] - p[2] * q[1]) * m[0] + (p[2] * q[0] - p[0] * q[2]) * m[1] + (p[0] * q[1] - p[1] * q[0]) * m[2] > 0 ? [a, b, c] : [a, c, b], what)
}
/** A pinnacle on the map: a shaft with a slim post at each corner, a gable on each side, a spire with leaves along its edges and a cross on top. half: half as wide as the shaft. */
export function pinnacle(s: Shape, x: number, z: number, v0: number, v1: number, half: number, what: Paint = FINE, turn = 0) {
  s.stand(x, 0, z, turn)
  const mid = v0 + (v1 - v0) * 0.5, top = v1 - half * 1.1, h = half
  s.box(-h * 1.22, v0, -h * 1.22, h * 1.22, v0 + 0.16, h * 1.22, what, 'b').box(-h * 0.84, v0 + 0.16, -h * 0.84, h * 0.84, mid, h * 0.84, LIME, 'tb')
  for (const e of [-1, 1]) for (const f of [-1, 1]) { const [a, b] = [e * h * 0.82, f * h * 0.82], k = h * 0.2; s.box(a - k, v0 + 0.16, b - k, a + k, mid + h * 0.5, b + k, what, 'tb'); if (!small) s.flat([[a - k, mid + h * 0.5, b + k], [a + k, mid + h * 0.5, b + k], [a, mid + h * 1.3, b]], what).flat([[a + k, mid + h * 0.5, b + k], [a + k, mid + h * 0.5, b - k], [a, mid + h * 1.3, b]], what).flat([[a + k, mid + h * 0.5, b - k], [a - k, mid + h * 0.5, b - k], [a, mid + h * 1.3, b]], what).flat([[a - k, mid + h * 0.5, b - k], [a - k, mid + h * 0.5, b + k], [a, mid + h * 1.3, b]], what) }
  // Four gables, and the spire that grows out of them.
  for (let i = 0; i < 4; i++) { s.stand(x, 0, z, turn + (i * Math.PI) / 2); slab(s, [[-h * 0.95, mid - h * 0.1], [h * 0.95, mid - h * 0.1], [h * 0.3, mid + h * 0.75], [0, mid + h * 1.7], [-h * 0.3, mid + h * 0.75]], h * 0.8, h * 1.04, what, false, 'k'); s.flat([[-h * 0.82, mid, h * 0.82], [h * 0.82, mid, h * 0.82], [0, top, 0]], LIME) }
  s.stand(x, 0, z, turn)
  const rows = small ? 2 : 5
  for (let i = 0; i < rows; i++) for (const e of [-1, 1]) for (const f of [-1, 1]) {
    const t = 0.26 + (i / rows) * 0.68, v = mid + (top - mid) * t, r = h * 0.82 * (1 - t), k = h * (0.3 - t * 0.1), tip: P3 = [e * (r + k), v + k * 0.7, f * (r + k)], low: P3 = [e * r * 1.02, v - k * 0.6, f * r * 1.02], high: P3 = [e * r * 0.9, v + k * 0.9, f * r * 0.9], one: P3 = [e * (r - k * 0.1), v, f * (r + k * 0.75)], two: P3 = [e * (r + k * 0.75), v, f * (r - k * 0.1)]
    const on: P3 = [e * r * 0.8, v, f * r * 0.8]; for (const p of [[low, tip, one], [low, two, tip], [one, tip, high], [two, high, tip]]) outer(s, p, on, what)
  }
  s.box(-h * 0.16, top - h * 0.5, -h * 0.16, h * 0.16, top + h * 0.2, h * 0.16, what, 'b').box(-h * 0.36, top + h * 0.2, -h * 0.36, h * 0.36, top + h * 0.45, h * 0.36, what).box(-h * 0.1, top + h * 0.45, -h * 0.1, h * 0.1, v1, h * 0.1, what, 'b')
}
