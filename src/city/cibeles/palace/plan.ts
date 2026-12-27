/** The Palacio de Cibeles, 1919, once the palace of the post: where its parts stand, how high they go, and the pieces all of them are made of. */
import { small } from '../../../core/small'
import { lit } from '../../mayor/arcades'
import { entablature, moulding } from '../../oriente/opera/plan'
import type { Figure } from '../../oriente/figures'
import { paint, type P3, type Paint, type Shape } from '../../shape'
import { turned, type Spot } from '../../thing'
import { Carver, dragged } from '../masonry'
import { run } from '../../espana/mould'

/** Its corners from the south-west round, left to right as seen from outside. */
export const HULL: Spot[] = [[842.5, -17.6], [922, -12], [921.5, -137.5], [890.6, -132], [891, -114], [861.5, -77], [844.8, -74], [845, -66], [839.4, -30]]
/** What all heights are counted from: the top of the granite, more or less. The same as FOOT in tools/city/marks.py. */
export const FOOT = 7.75
/** The lower cornice from and to, the upper one, the parapet; the attic of the middle, its cornice, the drum, the tower and the end of its points. */
export const FIRST = 9.4, BELT = 10.6, SECOND = 19.2, EAVES = 20.8, RAIL = 22, ATTIC = 28, TERRACE = 30.2, DRUM = 38.2, TOP = 66.4
export interface Place { x: number; z: number; turn: number }
/** The middle of its front, on the wall; the three square corners and the two towers with eight sides, by their axes. */
export const MIDDLE: Place = { x: 876.25, z: -95.5, turn: Math.atan2(0.782, -0.624) }
export const CORNERS: Place[] = [{ x: 896.1, z: -127.5, turn: Math.atan2(0.1, -0.995) }, { x: 850.2, z: -70.1, turn: Math.atan2(0.12, -0.993) }, { x: 845, z: -23.6, turn: Math.atan2(0.995, 0.1) }]
export const TOWERS: Place[] = [{ x: 891.7, z: -119.3, turn: MIDDLE.turn }, { x: 857, z: -76.4, turn: MIDDLE.turn }]
/** Half as wide as a corner is, and from the axis of a tower to its sides. */
export const HALF = 5.7, SIDE = 4.3

export const STONE = lit(paint([0.585, 0.555, 0.49], 'blocks', { rough: 0.8 })), PALE = lit(paint([0.63, 0.6, 0.535], 'stone', { rough: 0.76 })), GROOVE = lit(paint([0.4, 0.375, 0.325], 'stone', { rough: 0.85, shade: 0.3 }))
export const GRANITE = lit(paint([0.27, 0.268, 0.264], 'blocks', { rough: 0.82 })), SMOOTH = lit(paint([0.31, 0.307, 0.302], 'stone', { rough: 0.78 })), STEEL = paint([0.06, 0.066, 0.072], 'plain', { rough: 0.45, metal: 0.3 }), IRON = paint([0.03, 0.029, 0.027], 'plain', { rough: 0.5, metal: 0.35 }), BLACK = paint([0.012, 0.013, 0.015], 'plain', { rough: 0.25 }), TIN = paint([0.3, 0.305, 0.31], 'plain', { rough: 0.6, metal: 0.2 }), GLASS = paint([0.055, 0.075, 0.085], 'plain', { rough: 0.12, metal: 0.4 })

/** What is carved on it, and what is cast in iron over its doors. */
export const carved = new Carver(), cast = new Carver()
export const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)
/** From here on a side is built of what stands about a place: so far out, a quarter round to the right for every q. */
export const onto = (s: Shape, m: Place, u: number, w: number, q = 0) => { const [x, z] = turned(m, u, w); return s.stand(x, FOOT, z, m.turn - (q * Math.PI) / 2) }

/** Square corners rounded off, and eight sides: outlines about an axis, from the left round by the front. */
export const cushion = (half: number, r: number, n = small ? 2 : 5): Spot[] => ([[-1, 1], [1, 1], [1, -1], [-1, -1]] as const).flatMap(([e, f], k) => Array.from({ length: n + 1 }, (_, i): Spot => { const a = (k + i / n) * Math.PI / 2; return [e * (half - r) - Math.cos(a) * r, f * (half - r) + Math.sin(a) * r] }))
export const eight = (d: number): Spot[] => Array.from({ length: 8 }, (_, k): Spot => { const a = Math.PI / 8 + (k * Math.PI) / 4, r = d / Math.cos(Math.PI / 8); return [-Math.cos(a) * r, Math.sin(a) * r] })

/** The granite foot, further out under what carries more. */
export const footing = (by = 0) => [[0.34 + by, -7.5], [0.34 + by, -2.4], [0.24 + by, -2.28], [0.24 + by, -0.62], [0.36 + by, -0.5], [0.42 + by, -0.14], [0.36 + by, 0.18], [0.2 + by * 0.6, 0.4], [0, BASE]] as const
export const BASE = 0.6
/** Low points of leaves in a row along a frieze, buds along a line: carving that is only seen from afar. */
export function leaves(s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what = PALE, step = 0.44) {
  if (small) return
  const n = Math.max(1, Math.round((u1 - u0) / step)), d = (u1 - u0) / n, m = (v0 + v1) / 2
  for (let i = 0; i < n; i++) { const a = u0 + i * d, c = a + d / 2, b = a + d, top: P3 = [c, m + (i % 2 ? 0.05 : -0.05), w + 0.13]; s.flat([[a, m, w], [c, v0, w], top], what).flat([[c, v0, w], [b, m, w], top], what).flat([[b, m, w], [c, v1, w], top], what).flat([[c, v1, w], [a, m, w], top], what) }
}
export function buds(s: Shape, line: P3[], r: (t: number) => number, what = PALE) {
  line.forEach(([u, v, w], i) => { if (small && i % 2) return; const q = r(i / Math.max(line.length - 1, 1)) * (0.85 + 0.3 * Math.abs(Math.sin(i * 2.3))), rim = [0, 1, 2, 3, 4].map((k): P3 => { const a = (k / 5) * Math.PI * 2 + i; return [u + Math.cos(a) * q, v + Math.sin(a) * q, w] }), top: P3 = [u, v, w + q * 1.15]; rim.forEach((p, k) => s.flat([p, rim[(k + 1) % 5], top], what)) })
}

/** A pier flat on the wall, from foot to head, with channels down its shaft and drops under its head. */
export function pilaster(s: Shape, a: number, b: number, v0: number, v1: number, out: number, channels = 2, drops = true) {
  const foot = Math.min(0.85, (v1 - v0) * 0.1), head = Math.min(0.95, (v1 - v0) * 0.12)
  s.box(a - 0.09, v0, 0, b + 0.09, v0 + foot * 0.62, out + 0.12, PALE, 'kb').box(a - 0.04, v0 + foot * 0.62, 0, b + 0.04, v0 + foot, out + 0.06, PALE, 'kb')
  s.box(a, v0 + foot, 0, b, v1 - head, out, STONE, 'ktb')
  if (!small) for (let i = 0; i < channels; i++) { const c = a + ((b - a) * (i + 1)) / (channels + 1); s.flat([[c - 0.045, v0 + foot + 0.35, out + 0.004], [c + 0.045, v0 + foot + 0.35, out + 0.004], [c + 0.045, v1 - head - 0.35, out + 0.004], [c - 0.045, v1 - head - 0.35, out + 0.004]], GROOVE) }
  s.box(a - 0.04, v1 - head, 0, b + 0.04, v1 - head * 0.36, out + 0.07, PALE, 'kt').box(a - 0.12, v1 - head * 0.36, 0, b + 0.12, v1, out + 0.17, PALE, 'k')
  if (drops && !small) for (const e of [-1, 0, 1]) { const c = (a + b) / 2 + e * Math.min(0.24, (b - a) * 0.27); s.box(c - 0.07, v1 - head * 1.35, out, c + 0.07, v1 - head * 0.4, out + 0.13, PALE, 'kt') }
}
/** A slim column high up, foot and head only hinted at. */
export const slim = (s: Shape, u: number, w: number, v0: number, v1: number, r: number) => s.lathe([[r * 1.5, v0], [r * 1.5, v0 + r], [r, v0 + r * 1.6], [r * 0.9, v1 - r * 2.2], [r * 1.6, v1 - r * 0.7], [r * 1.6, v1]], small ? 4 : 6, PALE, u, w, 1, [0.5, 1])
/** A point of stone in many tiers, with leaves that curl out of it. */
export function spire(s: Shape, u: number, w: number, v: number, high: number, r: number, what: Paint = PALE, n = 8) {
  s.lathe(([[1, 0], [1, 0.1], [0.72, 0.13], [0.78, 0.27], [1.12, 0.33], [0.62, 0.39], [0.52, 0.56], [0.86, 0.62], [0.44, 0.69], [0.26, 0.84], [0.42, 0.88], [0.26, 0.95], [0.001, 1]] as const).map(([q, p]) => [q * r, v + p * high] as const), small ? 4 : n, what, u, w)
  if (small || n < 6) return
  for (const [p, q] of [[0.17, 0.78], [0.43, 0.56], [0.72, 0.4]]) for (let i = 0; i < 4; i++) { const a = (i / 4 + 0.125) * Math.PI * 2, on = (b: number, k: number, y: number): P3 => [u + Math.cos(b) * k * r, v + (p + y) * high, w + Math.sin(b) * k * r]; s.flat([on(a - 0.35, q * 0.95, 0), on(a + 0.35, q * 0.95, 0), on(a, q + 0.62, 0.11)], what, true) }
}
/** A frame of stone pierced by round holes, as a parapet: along a line on the plan. */
export function pierced(s: Shape, line: Spot[], v: number, high: number, closed = false) {
  run(s, line, [[-0.14, v], [0.14, v], [0.14, v + 0.18], [-0.14, v + 0.18]], PALE, closed); run(s, line, [[-0.14, v + high - 0.2], [0.14, v + high - 0.2], [0.2, v + high - 0.12], [0.2, v + high], [-0.2, v + high], [-0.2, v + high - 0.12], [-0.14, v + high - 0.2]], PALE, closed)
  const from = v + 0.18, tall = high - 0.38, m = from + tall / 2
  for (let i = 0; i + (closed ? 0 : 1) < line.length; i++) {
    const a = line[i], b = line[(i + 1) % line.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / (tall * (small ? 1.9 : 1.05)))), at = (d: number, y: number): P3 => [a[0] + ((b[0] - a[0]) * d) / l, y, a[1] + ((b[1] - a[1]) * d) / l], step = l / n
    if (l < 0.3) continue
    for (let k = 0; k < n; k++) {
      const c = (k + 0.5) * step, r = Math.min(step, tall) / 2, sides = small ? 4 : 8, on = (j: number, q: number) => { const t = (j / sides) * Math.PI * 2; return at(c + Math.cos(t) * q, m + Math.sin(t) * q) }
      for (let j = 0; j < sides; j++) s.flat([on(j, r * 0.6), on(j, r), on(j + 1, r), on(j + 1, r * 0.6)], PALE, true)
      s.bar(at(k * step, from), at(k * step, from + tall), 0.1, 0.1, PALE, [1, 0, 0])
    }
  }
}
/** Lines of an opening under a low or a round arch: from left to right over c. */
export const bent = (c: number, r: number, from: number, rise: number, n: number): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * r, from + Math.sin(a) * rise] })
/** The wall over such a line up to `top`, the line itself as deep as told, and a moulding along it. */
export function overhead(s: Shape, line: Spot[], top: number, w: number, deep: number, what: Paint, rim?: readonly (readonly [number, number])[]) {
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; s.flat([[a[0], a[1], w], [b[0], b[1], w], [b[0], top, w], [a[0], top, w]], what).flat([[a[0], a[1], w - deep], [b[0], b[1], w - deep], [b[0], b[1], w], [a[0], a[1], w]], what) }
  if (rim) dragged(s, line, rim.map(([a, b]) => [a, w + b] as const), PALE)
}
/** The great cornices with what is carved on them: blocks under the ledge, leaves along the frieze. */
export function cornice(s: Shape, u0: number, u1: number, v0: number, v1: number, out: number, l = 0, r = 0, { rich = true, ends = '' } = {}) {
  moulding(s, u0, u1, entablature(v0, v1, out), PALE, l, r, ends)
  const h = v1 - v0, n = Math.max(1, Math.round((u1 - u0) / (small ? 1.5 : 0.62)))
  for (let i = 0; i < n; i++) { const u = u0 + ((i + 0.5) * (u1 - u0)) / n; s.box(u - 0.13, v0 + h * 0.66, 0.1, u + 0.13, v0 + h * 0.785, out * 0.7, PALE, 'kt') }
  if (rich) leaves(s, u0, u1, v0 + h * 0.38, v0 + h * 0.62, 0.055)
}
