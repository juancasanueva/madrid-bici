/** The front of the Casón towards the Retiro: a centre of white stone with three arches behind iron, six columns before a yellow loggia and its name over them; wings of brick beside it; steps along all of it. */
import { small } from '../../core/small'
import { jambs } from '../academia/plan'
import { quad } from '../cortes/plan'
import { fine } from '../encarnacion/plan'
import { lid, run } from '../espana/mould'
import { framed, glazed, moulding, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { holed } from '../villa/brickwork'
import { HOUSES } from './places'
import { block, both, box, BRICK, DEEP, FLOOR, GLAZE, GRANITE, INK, ionic, IRON, LEDGE, on, PALE, SHADED, SHUT, SLAB, SMOOTH, wall, WHITE, window, WOOD, YELLOW, ZINC } from './plan'
import { BAND, EAVES, eaves, loft, LOFT, LOWER, teeth } from './sides'

/** The middle of the centre, its plane; its axes: U to the right as one looks at it from the Retiro, W out to it. */
export const MID = { u: -0.1, w: -68.3, half: 6.75, deep: 3.4 } as const
export const from = (u: number, w: number): Spot => [MID.u - u, MID.w - w]
/** The three arches: their middles, half as wide, where they spring, the ledge over them. The loggia: half as wide, its columns, from their foot to the beam, how deep it is. */
export const ARCH = { at: [-3.8, 0, 3.8], r: 1.465, spring: FLOOR + 4, ledge: FLOOR + 6.45 } as const, LOGGIA = { half: 5.5, u: [-4.7, -2.82, -0.94, 0.94, 2.82, 4.7], r: 0.32, w: -0.42, foot: FLOOR + 7.1, head: FLOOR + 12.75, deep: 2.6 } as const
/** The steps: how many, how high and how deep each; the platform before the arches. */
export const STEPS = { many: 6, high: 0.167, deep: 0.42, out: 0.85, half: 11.9 } as const
const LIFT = 0.35, TOP = LOGGIA.head

const bow = (x: number, r: number) => ARCH.spring + Math.sqrt(Math.max(r * r - x * x, 0))
function arches(s: Shape) {
  const { at, r, spring, ledge } = ARCH, h = MID.half, n = fine(14), x = (i: number, k: number = r) => -Math.cos((i / n) * Math.PI) * k
  // Piers, what lies over the arches, their inner faces.
  let u = -h; for (const c of [...at, h + r]) { quad(s, u, c - r, DEEP, ledge, 0, WHITE); u = c + r }
  for (const c of at) {
    for (let i = 0; i < n; i++) {
      const [p, q] = [x(i), x(i + 1)], [P, Q] = [bow(p, r), bow(q, r)]; s.flat([[c + p, P, 0], [c + q, Q, 0], [c + q, ledge, 0], [c + p, ledge, 0]], WHITE); s.flat([[c + p, P, -0.8], [c + q, Q, -0.8], [c + q, Q, 0], [c + p, P, 0]], PALE)
      // The ring of stone round the arch.
      const ring = (k: number, t: number, w: number): P3 => [c + x(i + t, k), spring + Math.sin(((i + t) / n) * Math.PI) * k, w], [a, b, o] = [r, r + 0.6, 0.1]; s.flat([ring(a, 0, o), ring(a, 1, o), ring(b, 1, o), ring(b, 0, o)], PALE); s.flat([ring(b, 0, o), ring(b, 1, o), ring(b + 0.06, 1, 0), ring(b + 0.06, 0, 0)], PALE); s.flat([ring(a, 0, 0), ring(a, 1, 0), ring(a, 1, o), ring(a, 0, o)], PALE); if (!small) s.flat([ring(a + 0.2, 0, o + 0.02), ring(a + 0.2, 1, o + 0.02), ring(a + 0.25, 1, o + 0.02), ring(a + 0.25, 0, o + 0.02)], SHADED)
    }
    jambs(s, [c - r, c + r, FLOOR, spring], 0, 0.8, PALE); block(s, c - r, c + r, DEEP, FLOOR + 0.02, 0.02, SLAB, 'kb', -0.8)
    // The gate: dark behind it, bars crossed in squares, a fan of them under the arch.
    const w = -0.62; s.flat([[c - r, FLOOR, -0.8], [c + r, FLOOR, -0.8], [c + r, spring, -0.8], ...Array.from({ length: n - 1 }, (_, i): P3 => { const a = ((i + 1) / n) * Math.PI; return [c + Math.cos(a) * r, spring + Math.sin(a) * r, -0.8] }), [c - r, spring, -0.8]], GLAZE)
    for (const v of [FLOOR + 0.05, FLOOR + 1.05, FLOOR + 1.2, spring - 0.1, spring + 0.08]) s.box(c - r, v, w - 0.04, c + r, v + 0.07, w + 0.04, IRON, 'lr'); for (const p of [-r, -0.05, r - 0.1]) s.box(c + p, FLOOR, w - 0.05, c + p + 0.1, spring, w + 0.05, IRON, 'tb')
    const step = small ? 0.5 : 0.25, m = Math.round((2 * r) / step); for (let i = 1; i < m; i++) { const p = -r + (i * 2 * r) / m; s.box(c + p - 0.013, FLOOR, w - 0.013, c + p + 0.013, bow(p, r) - 0.02, w + 0.013, IRON, 'tb') }
    if (!small) { for (let v = FLOOR + 1.27; v < spring - 0.2; v += (2 * r) / m) for (let i = 0; i < m; i++) { const [p, q] = [-r + (i * 2 * r) / m, -r + ((i + 1) * 2 * r) / m], e = (2 * r) / m; s.bar([c + p, v, w], [c + q, v + e, w], 0.016, 0.016, IRON).bar([c + p, v + e, w], [c + q, v, w], 0.016, 0.016, IRON) } for (const k of [0.5, 1]) for (let i = 0; i < n; i++) s.bar([c + x(i, k), spring + Math.sin((i / n) * Math.PI) * k, w], [c + x(i + 1, k), spring + Math.sin(((i + 1) / n) * Math.PI) * k, w], 0.035, 0.03, IRON) }
  }
  // Heads of the piers at the foot of the arches; the ledge over them, round the three sides.
  let v = -h; for (const c of [...at, h + r]) { const [a, b] = [v, c - r], e = [a > -h ? 1 : 0, b < h ? 1 : 0]; moulding(s, a, b, [[0, spring - 0.3], [0.07, spring - 0.28], [0.08, spring - 0.14], [0.15, spring - 0.1], [0.16, spring], [0, spring + 0.03]], PALE, e[0] * 0.7, e[1] * 0.7, ''); block(s, a, b, FLOOR - 1.2, FLOOR + 0.42, 0.08, SLAB); v = c + r }
}
/** The columns before the loggia, its back wall with three windows, the beam with the name. */
function upper(s: Shape) {
  const { half, u: at, r, w, foot, head, deep } = LOGGIA, h = MID.half, { ledge } = ARCH, top = EAVES.cornice + LIFT; both((e) => { quad(s, e < 0 ? -h : half, e < 0 ? -half : h, ledge, head, 0, WHITE); block(s, e * (half + 0.1), e * (h + 0.05), foot, foot + 0.35, 0.1, PALE); block(s, e * (half + 0.1), e * (h + 0.05), head - 0.4, head - 0.02, 0.09, PALE); block(s, e * (half + 0.22), e * (h - 0.08), foot + 0.35, head - 0.4, 0.05, WHITE) })
  quad(s, -half, half, ledge, foot, 0, WHITE); s.flat([[-half, foot, 0], [half, foot, 0], [half, foot, -deep], [-half, foot, -deep]], SLAB); s.flat([[half, head, 0], [-half, head, 0], [-half, head, -deep], [half, head, -deep]], YELLOW); both((e) => s.flat(e < 0 ? [[-half, foot, 0], [-half, foot, -deep], [-half, head, -deep], [-half, head, 0]] : [[half, foot, -deep], [half, foot, 0], [half, head, 0], [half, head, -deep]], YELLOW))
  const holes = [-3.76, 0, 3.76].map((c) => [c - 0.58, c + 0.58, foot + 0.15, foot + 2.9]); holed(s, -half, half, foot, head, holes, YELLOW, -deep); holes.forEach((q, i) => { reveal(s, q, -deep, 0.25, SHADED); glazed(s, q, -deep - 0.25, [0.92, 0.3, 0.86][i], 2, [0.72], 0.07, WOOD); framed(s, q, -deep, 0.15, 0.05, YELLOW) }); block(s, -half, half, head - 0.75, head - 0.55, -deep + 0.1, YELLOW, 'k', -deep)
  for (const c of at) ionic(s, c, w, foot, head, r, PALE)
  // The beam, a board with two lines of letters let into it.
  moulding(s, -h, h, [[0, head], [0.06, head + 0.01], [0.06, head + 0.2], [0.1, head + 0.22], [0.1, head + 0.36], [0.17, head + 0.4], [0, head + 0.44]], PALE, 0, 0, ''); quad(s, -h, h, head, top, 0, WHITE); const [b, y0, y1] = [4.75, head + 0.62, top - 0.12]
  for (const [a, c, d, e] of [[-b, b, y0, y0 + 0.07], [-b, b, y1 - 0.07, y1], [-b, -b + 0.07, y0, y1], [b - 0.07, b, y0, y1]]) block(s, a, c, d, e, 0.06, PALE); write(s, 'MUSEO   DEL   PRADO', 0, y0 + 0.82, 0.004, 0.5, 0.075, INK, 0.014); write(s, 'CASON DEL BUEN RETIRO', 0, y0 + 0.27, 0.004, 0.36, 0.055, INK, 0.014)
  both((e) => block(s, e * 5.05, e * (h - 0.12), y0, y1, 0.05, WHITE))
}
/** One of the brick wings: a square window below, one with a round head in a frame with a gable above, a small one under the cornice. */
function flank(s: Shape, a: number, b: number) {
  const c = (a + b) / 2, half = 0.74, sill = 11.95, spring = 14.7, n = fine(10), k = 1.2, stone = 16.05; quad(s, a, b, DEEP, LEDGE[0], 0, GRANITE); holed(s, a, b, LEDGE[1], LOFT.ledge, [[c - LOWER[0], c + LOWER[0], LOWER[1], LOWER[2]], [c - k, c + k, sill - 0.12, stone]], BRICK); window(s, c, [LOWER[0], LOWER[1], LOWER[2]], 7 + a, PALE, { shut: 2 })
  moulding(s, a, b, [[0, BAND[0]], [0.06, BAND[0] + 0.02], [0.08, BAND[0] + 0.16], [0.17, BAND[0] + 0.22], [0.18, BAND[1] - 0.06], [0, BAND[1]]], PALE, 0, 0, '')
  const at = (i: number, r: number = half): Spot => [c - Math.cos((i / n) * Math.PI) * r, spring + Math.sin((i / n) * Math.PI) * r]; quad(s, c - k, c - half, sill - 0.12, stone, 0.05, PALE); quad(s, c + half, c + k, sill - 0.12, stone, 0.05, PALE); quad(s, c - half, c + half, sill - 0.12, sill, 0.05, PALE)
  for (let i = 0; i < n; i++) { const [p, q] = [at(i), at(i + 1)], [P, Q] = [at(i, half + 0.17), at(i + 1, half + 0.17)]; s.flat([[p[0], p[1], 0.05], [q[0], q[1], 0.05], [q[0], stone, 0.05], [p[0], stone, 0.05]], PALE); s.flat([[p[0], p[1], -0.3], [q[0], q[1], -0.3], [q[0], q[1], 0.05], [p[0], p[1], 0.05]], SHADED); s.flat([[p[0], p[1], 0.1], [q[0], q[1], 0.1], [Q[0], Q[1], 0.1], [P[0], P[1], 0.1]], SMOOTH) }
  jambs(s, [c - half, c + half, sill, spring], 0.05, 0.35, SHADED); s.flat([[c - half, sill, -0.3], [c + half, sill, -0.3], ...Array.from({ length: n + 1 }, (_, i): P3 => { const [u, v] = at(n - i); return [u, v, -0.3] })], SHUT); block(s, c - 0.03, c + 0.03, sill, spring + half, -0.26, WOOD, 'k', -0.3); block(s, c - half, c + half, spring - 0.05, spring + 0.05, -0.26, WOOD, 'k', -0.3); if (!small) for (let v = sill + 0.15; v < spring - 0.1; v += 0.14) for (const [x0, x1] of [[c - half + 0.1, c - 0.08], [c + 0.08, c + half - 0.1]]) block(s, x0, x1, v, v + 0.05, -0.28, WOOD, 'k', -0.3)
  both((e) => { block(s, c + e * (k - 0.02), c + e * (k - 0.3), sill, stone - 0.3, 0.13, PALE); block(s, c + e * (k + 0.03), c + e * (k - 0.35), stone - 0.3, stone, 0.2, PALE) }); moulding(s, c - k - 0.1, c + k + 0.1, [[0, stone], [0.16, stone + 0.01], [0.18, stone + 0.1], [0.32, stone + 0.15], [0.34, stone + 0.26], [0, stone + 0.3]], PALE, 0.3, 0.3, ''); moulding(s, c - k - 0.06, c + k + 0.06, [[0, sill - 0.24], [0.14, sill - 0.22], [0.17, sill - 0.04], [0, sill]], PALE, 0.3, 0.3, '')
  const y = stone + 0.28; s.flat([[c - k, y, 0.12], [c + k, y, 0.12], [c, y + 0.58, 0.12]], PALE); both((e) => s.bar([c + e * (k + 0.26), y + 0.03, 0.17], [c, y + 0.68, 0.17], 0.34, 0.13, PALE, [0, 1, 0]))
  loft(s, a, b, [c], 0.44); teeth(s, a + 0.3, b - 0.3)
}
/** The platform and the steps that go round it. */
function stairs(s: Shape) {
  const { many, high, deep, out, half } = STEPS; for (let i = 0; i < many; i++) { const o = i * deep, y = FLOOR - i * high; s.box(-half - o, y - high * 1.02, -MID.deep, half + o, y, out + o, SLAB, 'kb') } s.box(-half - many * deep, FLOOR - many * high - 0.9, -MID.deep, half + many * deep, FLOOR - many * high, out + many * deep, SLAB, 'kb')
}
export function east(s: Shape) {
  const [, , c, d] = HOUSES.east.ring as Spot[], l = wall(s, c, d), a = c[0] - (MID.u + MID.half), b = a + 2 * MID.half; flank(s, 0, a); flank(s, b, l)
  on(s, MID.u, MID.w, Math.PI); stairs(s); arches(s); upper(s); const { deep, half } = MID, { ledge } = ARCH, ring = box(-half, -deep - 0.3, half, 0), top = EAVES.cornice + LIFT
  // Its short sides, what goes round all three.
  both((e) => { on(s, MID.u - e * half, MID.w + deep / 2, Math.PI + (e * Math.PI) / 2); quad(s, -deep / 2 - 0.05, deep / 2 + 0.05, DEEP, top, 0, WHITE); for (const v of [ARCH.spring - 0.3]) moulding(s, -deep / 2, deep / 2, [[0, v], [0.07, v + 0.02], [0.08, v + 0.16], [0.15, v + 0.2], [0.16, v + 0.3], [0, v + 0.33]], PALE, 1, 1, ''); block(s, -deep / 2, deep / 2, TOP + 0.62, top - 0.12, 0.05, WHITE); teeth(s, -deep / 2, deep / 2, LIFT) })
  on(s, MID.u, MID.w, Math.PI); teeth(s, -half, half, LIFT); const open = [ring[3], ring[0], ring[1], ring[2]]; run(s, open, [[0, ledge - 0.02], [0.06, ledge], [0.08, ledge + 0.12], [0.22, ledge + 0.2], [0.24, ledge + 0.36], [0, ledge + 0.42]], PALE, false)
  on(s, 0, 0); eaves(s, open.map(([u, w]) => from(u, w)), false, LIFT); lid(s, open.map(([u, w]) => from(u, w)), EAVES.top + LIFT + 0.02, ZINC)
}
