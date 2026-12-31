/** The four brick walls of CaixaForum: the front to the square with its three rows of walled-up windows and two dark ones cut in later, the gables to the small square behind and to the Calle del Gobernador, the plain wall of the back street. They end three metres and more over the ground. */
import { small } from '../../core/small'
import { along } from '../armeria/iron'
import { hoop } from '../almudena/body'
import { dragged, low } from '../cibeles/masonry'
import { fine } from '../encarnacion/plan'
import { slab } from '../espana/mould'
import { plain } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { BLACK, blind, block, both, BRICK, CORNICE, CAP, DEEP, FILLED, GABLE, JOINT, RED, ROWS, RUST, STEP, STONE, wall } from './plan'
import { OUTLINE } from './places'

const [A, B, C, D] = OUTLINE, [FOOT, CROWN] = CORNICE
/** The cornice from below: each place its height and how far it stands out. */
const FORM = [[-0.1, 0], [-0.1, 0.05], [0.06, 0.09], [0.16, 0.05], [0.42, 0.05], [0.42, 0.1], [0.72, 0.13], [0.72, 0.34], [0.96, 0.38], [1.08, 0.46]] as const, LID = [[1.08, 0.47], [1.2, 0.49], [1.22, 0]] as const
/** The cornice along a line on the wall, small blocks in two rows below its edge, copper on top. */
function cornice(s: Shape, line: Spot[]) {
  dragged(s, line, FORM, RED); dragged(s, line, LID, CAP)
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, v], [b, y]] = [line[i], line[i + 1]], l = b - a, n = Math.max(1, Math.round(Math.abs(l) / (small ? 0.96 : 0.48)))
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, u = a + l * t, h = v + (y - v) * t; block(s, u - 0.12, u + 0.12, h + 0.46, h + 0.73, 0.27, RED, 'kt'); if (!small) block(s, u + 0.12, u + 0.36, h + 0.18, h + 0.4, 0.13, DEEP, 'kt') }
  }
}
/** A hole cut through the brick long after, lined with rusty steel that narrows towards the glass. */
function cut(s: Shape, [a, b, c, d]: readonly [number, number, number, number], lean = 0.28) {
  const w = -0.75, out: P3[] = [[a, c, 0.05], [b, c, 0.05], [b, d, 0.05], [a, d, 0.05]], far: P3[] = [[a + 0.1, c + lean, w], [b - lean * 1.4, c + 0.12, w], [b - 0.12, d - lean, w], [a + lean, d - 0.1, w]]
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; s.flat([out[i], out[j], far[j], far[i]], RUST[i]) }
  s.flat(far, BLACK)
  for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) s.bar(out[i], out[j], 0.07, 0.1, RUST[2])
  const n = Math.max(1, Math.round((b - a) / 1.3)); for (let i = 1; i < n; i++) { const t = i / n, p = far.map((q): P3 => [q[0], q[1], w + 0.03]); s.bar([p[0][0] + (p[1][0] - p[0][0]) * t, p[0][1] + (p[1][1] - p[0][1]) * t, w + 0.03], [p[3][0] + (p[2][0] - p[3][0]) * t, p[3][1] + (p[2][1] - p[3][1]) * t, w + 0.03], 0.05, 0.05, JOINT) }
}
/** A flat strip of brick, as at the corners. */
const strip = (s: Shape, u0: number, u1: number, v0: number, v1: number, out = 0.11) => { block(s, u0, u1, v0, v1, out, BRICK); block(s, u0 - 0.04, u1 + 0.04, v1 - 0.42, v1, out + 0.05, RED) }

/** The front to the Paseo: windows every three metres and a third; two of them gave way to dark ones. */
export function front(s: Shape) {
  const long = wall(s, A, B), first = [3.9, 5.35, 5.85, 8.8] as const, second = [12.45, 16.3, 2.09, 4.8] as const, n = 12
  plain(s, 0, long, 0, FOOT, [[...first], [...second]], BRICK, 0)
  for (let k = 0; k < n; k++) {
    const c = 4.38 + 3.33 * k; if (c + 1.1 > long) break
    ROWS.forEach((_, r) => {
      if (k === 0 && r) { if (r === 1) blind(s, c, r, { arch: false, fill: false }); return }
      if (k === 3 && r < 2) { if (!r) blind(s, c, r, { arch: false, fill: false }); else blind(s, c, r, { sill: false, fill: false }); return }
      blind(s, c, r)
    })
  }
  cut(s, first); cut(s, second, 0.42); strip(s, 0, 1.02, 0, FOOT); strip(s, long - 1.02, long, 0, FOOT)
  cornice(s, [[0, FOOT], [long, FOOT]])
  // Over the corner it steps out once more.
  block(s, -0.1, 1.12, CROWN - 0.86, CROWN - 0.1, 0.5, RED); block(s, -0.16, 1.18, CROWN - 0.1, CROWN + 0.04, 0.56, CAP)
}

/** A front of two gables side by side: where their feet are, what its lower edge does, the round window high up in them. */
function gables(s: Shape, long: number, middle: number, bottom: (u: number) => number, step?: number) {
  const tops = [middle / 2, (middle + long) / 2], rise = GABLE - CROWN, line: Spot[] = [[0, FOOT], [tops[0], FOOT + rise], [middle, FOOT], [tops[1], FOOT + rise], [long, FOOT]]
  const foot: P3[] = step === undefined ? [[0, bottom(0), 0], [long, bottom(long), 0]] : [[0, bottom(0), 0], [step, bottom(0), 0], [step, bottom(long), 0], [long, bottom(long), 0]]
  // Cut at the valley, for each half has no dent but the step.
  const half = (a: number, b: number, peak: number) => { const low_ = foot.filter(([u]) => u > a + 0.01 && u < b - 0.01), at = (u: number) => bottom(u); s.flat([[a, at(a + 0.01), 0], ...low_, [b, at(b - 0.01), 0], [b, FOOT, 0], [peak, FOOT + rise, 0], [a, FOOT, 0]], BRICK) }
  if (step === undefined) { half(0, middle, tops[0]); half(middle, long, tops[1]) } else {
    s.flat([[0, 0, 0], [step, 0, 0], [step, FOOT, 0], [0, FOOT, 0]], BRICK).flat([[step, bottom(long), 0], [middle, bottom(long), 0], [middle, FOOT, 0], [step, FOOT, 0]], BRICK).flat([[0, FOOT, 0], [middle, FOOT, 0], [tops[0], FOOT + rise, 0]], BRICK).flat([[middle, bottom(long), 0], [long, bottom(long), 0], [long, FOOT, 0], [tops[1], FOOT + rise, 0], [middle, FOOT, 0]], BRICK)
  }
  cornice(s, line.slice(0, 3)); cornice(s, line.slice(2))
  // Brackets where the gables stand on the wall, a flat strip under the valley.
  strip(s, 0, 0.95, bottom(0), FOOT - 0.1); strip(s, long - 0.95, long, bottom(long), FOOT - 0.1); strip(s, middle - 0.48, middle + 0.48, bottom(middle), FOOT - 0.1)
  for (const u of [0.05, middle - 0.62, long - 1.29]) { block(s, u, u + 1.24, FOOT - 0.1, FOOT + 0.42, 0.34, RED); block(s, u - 0.08, u + 1.32, FOOT + 0.42, FOOT + 0.62, 0.46, CAP) }
  return tops
}
/** The round window that was walled up in a gable. */
const round = (s: Shape, u: number) => { const v = 11.3, r = 1, n = fine(24); s.flat(along(n - 1, (t): P3 => { const a = t * 2 * Math.PI * (1 - 1 / n); return [u + Math.cos(a) * r, v + Math.sin(a) * r, 0.014] }), FILLED); hoop(s, u, v, r, 0, 0.3, 0.1, RED, true, n); both((e) => block(s, u + e * 1.12, u + e * 1.62, v - 0.16, v + 0.16, 0.12, RED)) }

/** To the small square behind: one gable with its windows, the other plain. From the middle of the first the wall ends higher. */
export function north(s: Shape) {
  const long = wall(s, B, C), [left] = gables(s, long, 18.9, (u) => (u < STEP.from ? 0 : STEP.up), STEP.from)
  round(s, left)
  for (const [u, rows] of [[4.7, [2, 1]], [left, [2, 1, 0]], [14.9, [2, 1]]] as const) for (const r of rows) blind(s, u, r, { sill: r > 0 })
  blind(s, 14.9, 0, { sill: false, fill: false })
}
/** To the Calle del Gobernador: both gables alike, in the middle of each the arch of a door whose foot was cut off. */
export function south(s: Shape) {
  const long = wall(s, D, A), middle = 18.8
  for (const c of gables(s, long, middle, () => 0)) {
    round(s, c); for (const e of [-1, 1]) for (const r of [1, 2]) blind(s, c + e * 4.9, r); blind(s, c, 2); blind(s, c + 4.9, 0); blind(s, c - 4.9, 0)
    // White blocks round the door, long and short in turn, and its low arch.
    const n = 7, h = 0.5, half = 1.45, top = n * h
    both((e) => { for (let i = 0; i < n; i++) block(s, c + e * half, c + e * (half + (i % 2 ? 0.42 : 0.68)), i * h + 0.012, (i + 1) * h - 0.012, 0.09, STONE) })
    const over = low(c, top + 0.55, half + 0.62, 0.5, fine(10)), under = low(c, top + 0.02, half, 0.42, fine(10))
    slab(s, [...over, ...[...under].reverse()], 0, 0.1, STONE, false, 'k'); block(s, c - 0.24, c + 0.24, top + 0.3, top + 1.2, 0.17, STONE)
    s.flat([[c - half, 0, 0.014], [c + half, 0, 0.014], ...[...under].reverse().map(([u, v]): P3 => [u, v, 0.014])], FILLED)
  }
}
/** To the back street: a window every three metres, all walled up. */
export function west(s: Shape) {
  const long = wall(s, C, D), n = 12
  s.flat([[0, 0, 0], [long, 0, 0], [long, FOOT, 0], [0, FOOT, 0]], BRICK); cornice(s, [[0, FOOT], [long, FOOT]]); strip(s, 0, 0.95, 0, FOOT); strip(s, long - 0.95, long, 0, FOOT)
  along(n - 1, (t) => blind(s, 2.3 + (long - 4.6) * t, 1)); along(n - 1, (t) => blind(s, 2.3 + (long - 4.6) * t, 2, { sill: !small }))
}
export const walls = (s: Shape) => { front(s); north(s); south(s); west(s) }
