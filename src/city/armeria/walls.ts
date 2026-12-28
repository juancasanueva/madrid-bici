/** What the low wings of the palace are put together from: grey granite in deep courses, pale bands, windows on brackets, a cornice with a balustrade, lamps on arms of iron and gold. */
import { small } from '../../core/small'
import { ancon } from './brackets'
import { lantern } from '../oriente/lamps'
import { balusters, framed, glazed, moulding, reveal } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { lit } from '../mayor/arcades'
import { along, GOLD, IRON, PALE } from './iron'

/** The same granite where it is dressed smooth, in blocks: behind the arches. */
export const INNER = lit(paint([0.36, 0.355, 0.34], 'blocks', { rough: 0.85 }))
export const GREY = lit(paint([0.335, 0.33, 0.315], 'stone', { rough: 0.84 })), SHADE = lit(paint([0.2, 0.195, 0.185], 'stone', { rough: 0.88, shade: 0.3 })), WHITE = paint([0.62, 0.615, 0.59], 'plain', { rough: 0.5 })
/** Up to where the pale foot goes, from where to where the band, up to the cornice, over it, and over the balustrade; one course after the other. */
export const FOOT = 1, BAND = [5.45, 5.85] as const, EAVES = 9.1, CORNICE = 10, RAIL = 11.3, COURSE = 0.47
type Gap = (v0: number, v1: number) => [number, number][]

/** Courses with deep joints from u0 to u1; gaps: what is left out of a course that lies between two heights; high: how much higher they are than others, where one sees them from far away. */
export function courses(s: Shape, u0: number, u1: number, v0: number, v1: number, gaps: Gap = () => [], w = 0, what = GREY, high = 1) {
  const n = Math.max(1, Math.round((v1 - v0) / COURSE / (small ? 1.5 : 1) / high)), h = (v1 - v0) / n, d = 0.045
  for (let i = 0; i < n; i++) {
    const a = v0 + i * h, b = a + h, cuts = gaps(a, b).filter(([p, q]) => q > u0 && p < u1).sort((p, q) => p[0] - q[0]); let from = u0
    const put = (p: number, q: number) => { if (q - p > 0.03) s.flat([[p, a, w - d], [q, a, w - d], [q, a + d, w], [p, a + d, w]], SHADE).flat([[p, a + d, w], [q, a + d, w], [q, b - 0.03, w], [p, b - 0.03, w]], what).flat([[p, b - 0.03, w], [q, b - 0.03, w], [q, b, w - d], [p, b, w - d]], SHADE) }
    for (const [p, q] of cuts) { put(from, Math.max(p, from)); from = Math.max(from, q) }
    put(from, u1)
  }
}
/** A moulding along a wall that stands at w: `form` metres before it, and up; closed at an end that meets nothing. */
export function edged(s: Shape, u0: number, u1: number, w: number, form: readonly (readonly [number, number])[], what: Paint, l = 0, r = 0, ends = 'lr') {
  moulding(s, u0, u1, form.map(([o, v]) => [w + o, v] as const), what, l, r, '')
  for (const [u, e, name] of [[u0, l, 'l'], [u1, r, 'r']] as const) if (!e && ends.includes(name)) for (let i = 0; i + 1 < form.length; i++) { const [[a, v0], [b, v1]] = [form[i], form[i + 1]]; if (v1 - v0 < 1e-4 || a + b < 1e-3) continue; const f: P3[] = [[u, v0, w + a], [u, v0, w], [u, v1, w], [u, v1, w + b]]; s.flat(name === 'r' ? f : f.reverse(), what) }
}
/** The foot of a wall: pale blocks with a round on top, down into the ground. */
export const footed = (s: Shape, u0: number, u1: number, w = 0, l = 0, r = 0, deep = -0.5) => edged(s, u0, u1, w, [[0.13, deep], [0.13, 0.62], [0.1, 0.7], [0.14, 0.78], [0.1, 0.88], [0.02, 0.92], [0, FOOT]], PALE, l, r)
export const banded = (s: Shape, u0: number, u1: number, w = 0, l = 0, r = 0, ends = 'lr') => edged(s, u0, u1, w, [[0, BAND[0]], [0.07, BAND[0] + 0.03], [0.07, BAND[0] + 0.24], [0.14, BAND[1] - 0.08], [0.14, BAND[1] - 0.02], [0, BAND[1]]], PALE, l, r, ends)
export const crowned = (s: Shape, u0: number, u1: number, w = 0, l = 0, r = 0) => edged(s, u0, u1, w, [[0, EAVES - 0.32], [0.05, EAVES - 0.3], [0.05, EAVES], [0.16, EAVES + 0.1], [0.2, EAVES + 0.3], [0.46, EAVES + 0.42], [0.48, EAVES + 0.66], [0.6, EAVES + 0.82], [0.6, CORNICE - 0.02], [0, CORNICE + 0.04]], PALE, l, r)
/** The balustrade over a stretch that begins and ends in the middle of a pillar: two openings between low blocks; far: seen from the park only. */
export function parapet(s: Shape, u0: number, u1: number, w = 0.1, far = false) {
  const m = (u0 + u1) / 2, half = 0.24, end = 0.85
  s.box(u0, CORNICE, w - 0.24, u1, CORNICE + 0.2, w + 0.24, PALE, 'lrb')
  for (const [a, b] of [[u0, u0 + end], [m - half, m + half], [u1 - end, u1]]) s.box(a, CORNICE + 0.2, w - 0.21, b, RAIL - 0.16, w + 0.21, PALE, 'tb')
  s.box(u0, RAIL - 0.17, w - 0.27, u1, RAIL, w + 0.27, PALE, 'lr')
  for (const [a, b] of [[u0 + end, m - half], [m + half, u1 - end]]) balusters(s, a, b, CORNICE + 0.16, w, RAIL - CORNICE - 0.14, PALE, small || far ? 0.6 : 0.36, far ? 4 : 5)
}
/** A tall window over a panel, on two brackets and under a hood, and a small square one over it. c: its middle. */
export const WINDOW = { half: 0.78, foot: 2.05, head: 4.95, small: [0.55, 6.75, 7.95] } as const
export function window_(s: Shape, c: number, seed: number, w = 0, far = false) {
  const { half, foot, head, small: [side, low, high] } = WINDOW, tall = [c - half, c + half, foot, head], less = [c - side, c + side, low, high], deep = 0.3
  reveal(s, tall, w, deep, PALE); glazed(s, tall, w - deep, seed, 2, far ? [0.42] : [0.22, 0.42, 0.62, 0.82], 0.045, WHITE)
  framed(s, tall, w, 0.24, 0.13, PALE); s.box(c - half - 0.42, foot - 0.2, w, c + half + 0.42, foot, w + 0.34, PALE, 'k').box(c - half - 0.24, FOOT - 0.05, w, c + half + 0.24, foot - 0.2, w + 0.08, PALE, 'ktb')
  if (!far) for (const e of [-1, 1]) ancon(s, c + e * (half + 0.12), foot - 0.2, w + 0.08, 0.95)
  edged(s, c - half - 0.36, c + half + 0.36, w, [[0.12, head + 0.24], [0.16, head + 0.3], [0.16, head + 0.46], [0.4, head + 0.62], [0.44, head + 0.76], [0, head + 0.84]], PALE)
  reveal(s, less, w, deep, GREY); glazed(s, less, w - deep, (seed * 7.3) % 1, 2, small || far ? [] : [0.5], 0.045, WHITE)
}
/** What the courses leave free for such windows. */
export const spared = (list: number[]): Gap => (v0, v1) => list.flatMap((c): [number, number][] => { const { half, foot, head, small: [side, low, high] } = WINDOW; return [...(v1 > foot - 0.15 && v0 < head + 0.2 ? [[c - half - 0.02, c + half + 0.02] as [number, number]] : []), ...(v1 > low + 0.02 && v0 < high - 0.02 ? [[c - side, c + side] as [number, number]] : [])] })
/** Two lanterns on an arm of iron and gold, from a rod on the wall. */
export const SCONCE = { high: 3.25, out: 0.78, side: 0.36, k: 0.82 }
export function sconce(s: Shape, u: number, w = 0) {
  const { high, out, side, k } = SCONCE
  s.box(u - 0.05, high - 0.65, w, u + 0.05, high + 0.75, w + 0.05, IRON, 'k').lathe([[0, high + 0.72], [0.06, high + 0.8], [0.03, high + 0.88], [0.05, high + 0.96], [0, high + 1.05]], 6, GOLD, u, w + 0.05).lathe([[0, high - 0.85], [0.05, high - 0.74], [0.07, high - 0.66], [0.03, high - 0.6]], 6, GOLD, u, w + 0.05)
  s.tube([[u, high - 0.4, w + 0.05], [u, high - 0.5, w + 0.3], [u, high - 0.3, w + 0.52], [u, high - 0.24, w + out]], [0.05, 0.045, 0.04, 0.035], IRON, 5).tube(along(small ? 6 : 10, (t): P3 => { const a = -Math.PI / 2 + t * Math.PI * 2.4, r = 0.17 * (1 - t * 0.7); return [u, high + 0.02 + Math.sin(a) * r, w + 0.3 + Math.cos(a) * r] }), 0.026, GOLD, 4)
  for (const e of [-1, 1]) { s.tube([[u, high - 0.24, w + out], [u + e * side * 0.6, high - 0.3, w + out], [u + e * side, high - 0.16, w + out]], 0.03, GOLD, 5); lantern(s, u + e * side, high, w + out, k, GOLD) }
}
/** A blind wall behind something: seen in the shade only. */
export const blank = (s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, what = GREY) => s.flat([[u0, v0, w], [u1, v0, w], [u1, v1, w], [u0, v1, w]], what)
