/** The porch of San Francisco el Grande: gates of iron in its three arches, the middle one open, and behind them seven doors of American walnut, carved all over, in frames of granite. */
import { small } from '../../core/small'
import { hoop } from '../almudena/body'
import { dragged, pediment } from '../cibeles/masonry'
import { along, quad } from '../cortes/plan'
import { lantern } from '../mayor/arcades'
import { grille } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import { ARCH, BAYS, END } from './front'
import { belt, bent, carve, FLOOR, face as wall, HOLLOW, IRON, level, on, PLAIN, SHADED, WALL as PAINTED, WALNUT, type Form } from './plan'
import { BOW } from './places'

/** The wall with the doors, so far behind the front; the ceiling before it. */
export const WALL = -6.6, CEILING = 8.7
/** The doors: where along the bow of the front they stand, half as wide, how high. The great ones face the arches. */
export interface Door { d: number; half: number; high: number }
export const DOORS: Door[] = [[-11.4, 0.82, 3.3], [-7.6, 1.32, 4.7], [-3.8, 0.82, 3.3], [0, 1.32, 4.7], [3.8, 0.82, 3.3], [7.6, 1.32, 4.7], [11.4, 0.82, 3.3]].map(([d, half, high]) => ({ d, half, high }))
/** Knobs of brass. */
const BRASS = paint([0.46, 0.31, 0.11], 'plain', { rough: 0.34, metal: 0.8 })
/** On the wall all is closer together than on the front, for both have one middle. */
const NEAR = (BOW.r + WALL) / BOW.r
/** Lanterns that hang in the porch: along the wall of the doors, before it, how high. */
export const HUNG: [number, number, number][] = [[-7.4, -3.7, 5.6], [0, -3.7, 5.6], [7.4, -3.7, 5.6]]

/** A panel sunk in a frame with a rounded edge. */
function panel(t: Shape, [a, b, c, d]: number[], w: number) {
  quad(t, a, b, c, d, w - 0.045, HOLLOW)
  const form: Form = small ? [[0, w - 0.05], [0, w + 0.03], [0.07, w]] : [[-0.02, w - 0.05], [0, w + 0.02], [0.03, w + 0.045], [0.06, w + 0.03], [0.08, w]]
  dragged(t, [[a, c], [a, d], [b, d], [b, c], [a, c]], form, WALNUT, false)
}
/** A twisted staff between two leaves or beside them. */
function staff(t: Shape, u: number, v0: number, v1: number, w: number, r: number) {
  const n = small ? 1 : 3, turns = (v1 - v0) * 1.5
  t.lathe([[r * 1.5, v0 - 0.12], [r * 1.5, v0 - 0.04], [r * 0.9, v0], [r * 0.9, v1], [r * 1.5, v1 + 0.04], [r * 1.5, v1 + 0.12]], small ? 5 : 8, WALNUT, u, w)
  if (!small) for (let k = 0; k < n; k++) { const m = Math.round(turns * 5.5); t.tube(Array.from({ length: m + 1 }, (_, i): P3 => { const a = (i / m) * turns * Math.PI * 2 + (k / n) * Math.PI * 2; return [u + Math.cos(a) * r * 0.75, v0 + ((v1 - v0) * i) / m, w + Math.sin(a) * r * 0.75] }), r * 0.42, WALNUT, 4) }
}
/** One door of two leaves: scenes in relief below and above, on the great ones a figure between them under a small arch, staves about it, a frieze on top. */
function door(t: Shape, { d, half, high }: Door) {
  const c = d * NEAR, v = FLOOR, great = high > 4, top = v + high, w = 0.02, frieze = great ? 0.62 : 0.42, leaf = half - 0.05
  t.box(c - half, v, w - 0.1, c + half, top, w, WALNUT, 'kb').box(c - half, top - frieze, w, c + half, top - frieze + 0.1, w + 0.12, WALNUT, 'k').box(c - half, top - 0.1, w, c + half, top, w + 0.14, WALNUT, 'k')
  for (const k of small ? [0] : [-1, 1]) carve(t, 'scrolls', c + k * half * 0.5, top - frieze * 0.44, w + 0.01, half / 1.2 * (small ? 0.9 : 0.46))
  for (const e of [-1, 1]) {
    const [a, b] = [c + e * 0.1, c + e * leaf].sort((p, q) => p - q), m = (a + b) / 2, wide = b - a, one = Math.min(0.66, wide / 1.62), foot = v + 0.22, head = top - frieze - 0.08
    t.box(a, v + 0.02, w, b, foot - 0.06, w + 0.05, WALNUT, 'k')
    if (great) {
      const rows = [foot, foot + 0.86, head - 0.86, head] as const
      panel(t, [a, b, rows[0], rows[1] - 0.08], w + 0.05); carve(t, e > 0 ? 'relief_a' : 'relief_b', m, rows[0] + 0.06, w, one)
      panel(t, [a, b, rows[2] + 0.08, rows[3]], w + 0.05); carve(t, e > 0 ? 'relief_b' : 'relief_a', m, rows[2] + 0.12, w, one)
      const r = wide * 0.4, spring = rows[2] - 0.12 - r; panel(t, [a, b, rows[1], rows[2]], w + 0.05); hoop(t, m, spring, r, w, 0.07, 0.09, WALNUT, false, small ? 8 : 18); t.box(m - r, rows[1] + 0.06, w, m + r, rows[1] + 0.16, w + 0.16, WALNUT, 'k')
      carve(t, c < -1 ? (e < 0 ? 'peter' : 'angel') : c > 1 ? (e < 0 ? 'angel' : 'paul') : e < 0 ? 'peter' : 'paul', m, rows[1] + 0.17, w + 0.08, (spring + r * 0.9 - rows[1] - 0.17) / 2.02)
    } else for (const [k, name] of [[0, 'relief_b'], [1, 'relief_a'], [2, 'relief_b']] as const) { const h = (head - foot) / 3, y = foot + k * h; panel(t, [a, b, y, y + h - 0.09], w + 0.05); if (!small || k === 1) carve(t, name, m, y + 0.08, w, Math.min(one, (h - 0.22) / 1.0)); if (!small) hoop(t, m, y + h - 0.15 - wide * 0.4, wide * 0.4, w, 0.05, 0.07, WALNUT, false, 12) }
    staff(t, c + e * (half - 0.02), v + 0.3, top - frieze - 0.14, w + 0.08, 0.05)
    t.lathe([[0, -0.05], [0.05, -0.02], [0.05, 0.02], [0, 0.05]].map(([r, y]) => [r, v + 1.18 + y] as const), 8, BRASS, c + e * 0.2, w + 0.12)
  }
  staff(t, c, v + 0.3, top - frieze - 0.14, w + 0.09, 0.055)
  // Its frame of granite, a low gable over the great ones, a ledge over the small.
  const f = great ? 0.34 : 0.24; for (const e of [-1, 1]) { const [a, b] = [c + e * half, c + e * (half + f)].sort((p, q) => p - q); t.box(a, v, 0, b, top, 0.24, PLAIN, 'kb') } t.box(c - half - f, top, 0, c + half + f, top + f, 0.24, PLAIN, 'k')
  const h = half + f + 0.16, y = top + f; if (great) { t.box(c - h + 0.1, y, 0, c + h - 0.1, y + 0.34, 0.2, PLAIN, 'k'); t.stand(0, 0, 0); pediment(t, c, y + 0.34, h, 0.95, 0.5, PLAIN) } else t.box(c - h, y, 0, c + h, y + 0.1, 0.34, PLAIN, 'k').box(c - h - 0.06, y + 0.1, 0, c + h + 0.06, y + 0.2, 0.42, PLAIN, 'k')
}
/** The wall of the doors with its flat pillars, bent about the middle of the front. */
function inside(t: Shape) {
  const half = (END - 0.9) * NEAR, open = DOORS.map(({ d, half: h, high }) => [d * NEAR - h - 0.1, d * NEAR + h + 0.1, FLOOR + high + 0.1])
  // The leaves are straight and the wall is bent, so it is left open behind them.
  open.forEach(([a, b, top], i) => { const from = i ? open[i - 1][1] : -half; wall(t, from, a, FLOOR, CEILING, 0, PAINTED); wall(t, a, b, top, CEILING, 0, PAINTED); belt(t, from, a, [[0.05, FLOOR], [0.05, FLOOR + 0.5], [0, FLOOR + 0.54]], PLAIN) })
  const last = open[open.length - 1][1]; wall(t, last, half, FLOOR, CEILING, 0, PAINTED); belt(t, last, half, [[0.05, FLOOR], [0.05, FLOOR + 0.5], [0, FLOOR + 0.54]], PLAIN)
  for (const one of DOORS) door(t, one)
  belt(t, -half, half, [[0, 7.7], [0.1, 7.76], [0.1, 8], [0.22, 8.08], [0.36, 8.3], [0.38, 8.44], [0, 8.5]], PLAIN)
  for (const u of [-9.5, -5.7, -1.9, 1.9, 5.7, 9.5].map((d) => d * NEAR)) t.box(u - 0.17, FLOOR, 0, u + 0.17, 7.7, 0.1, PLAIN, 'kbt')
}

/** The round over a gate: bars like rays about a small wheel, bows across them. */
function fan(t: Shape, c: number, w: number) {
  const { r, spring } = ARCH, n = small ? 11 : 23, at = (k: number, q: number): P3 => [c + Math.cos(k * Math.PI) * r * q, spring + Math.sin(k * Math.PI) * r * q, w]
  for (let i = 1; i < n; i++) t.bar(at(i / n, 0.17), at(i / n, 0.995), 0.022, 0.022, IRON, [0, 0, 1])
  for (const q of small ? [0.17, 0.97] : [0.08, 0.17, 0.46, 0.76, 0.97]) { const m = small ? 8 : 18; for (let i = 0; i < m; i++) t.bar(at(i / m, q), at((i + 1) / m, q), 0.026, 0.026, IRON, [0, 0, 1]) }
  if (!small) for (let i = 0; i < 5; i++) t.bar(at(i / 4, 0.02), at(i / 4, 0.17), 0.018, 0.018, IRON, [0, 0, 1])
  t.box(c - r, spring - 0.24, w - 0.05, c + r, spring - 0.16, w + 0.05, IRON, 'lr').box(c - r, spring - 0.04, w - 0.05, c + r, spring + 0.04, w + 0.05, IRON, 'lr'); along(c - r, c + r, 0.17, (u) => t.box(u - 0.012, spring - 0.17, w - 0.012, u + 0.012, spring - 0.03, w + 0.012, IRON, 'tb'))
}
function gates(t: Shape) {
  const { r, spring } = ARCH, w = -0.62, top = spring - 0.2
  /** A leaf of the gate from its hinge at nought on. */
  const leaf = (a: number, b: number) => { grille(t, a, b, FLOOR + 0.06, top, 0, 0.13); for (const v of [FLOOR + 1.1, FLOOR + 1.28, 4.4]) t.box(a, v - 0.022, -0.022, b, v + 0.022, 0.022, IRON, 'lr'); for (const u of [a, b]) t.box(u - 0.035, FLOOR + 0.04, -0.035, u + 0.035, top, 0.035, IRON, 'b') }
  for (const c of BAYS) {
    fan(t, c, w)
    if (c) { t.stand(0, 0, w); leaf(c - r, c); leaf(c, c + r) } else for (const e of [-1, 1]) { t.stand(e * (r - 0.12), 0, w, Math.PI / 2 + e * 0.06); leaf(-r + 0.04, 0) }
    t.stand(0, 0, 0)
  }
}

export function porch(s: Shape) {
  bent(s, { ...BOW, r: BOW.r + WALL }, inside)
  bent(s, BOW, (t) => {
    const half = END - 0.9; gates(t); level(t, -half, half, FLOOR, WALL, -1.3, SHADED); level(t, -half, half, CEILING, WALL, -1.2, PAINTED, true)
    // The back of the front, seen from the doors, and the ends of the porch.
    wall(t, -half, half, ARCH.spring + ARCH.r + 0.02, CEILING, -ARCH.deep, PAINTED)
    for (const e of [-1, 1]) { const f: P3[] = [[e * half, FLOOR, WALL], [e * half, FLOOR, -1.3], [e * half, CEILING, -1.3], [e * half, CEILING, WALL]]; t.flat(e < 0 ? f : f.reverse(), PAINTED) }
    if (!small) for (const [d, w, v] of HUNG) lantern(t, d, v, w, CEILING - v, 1.7)
  })
  on(s, 0, 0)
}
