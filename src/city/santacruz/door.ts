/** The doorway of Santa Cruz: white stone, three columns on either side, pointed arches that step inwards with leaves between them, a steep gable with buds along its slopes, a door in two halves. Over the door the raising of the cross, in a composition of its own: a cross among rays, two angels on their knees. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { fine, orb } from '../encarnacion/plan'
import { slab } from '../espana/mould'
import { reveal } from '../oriente/opera/plan'
import type { P3, Paint, Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { BLOCKS, block, both, carve, DARK, DEEP, foil, GRANITE, high, INK, IRON, OAK, on, roll, SHADED, STONE, WHITE } from './plan'

/** The arches: where they spring, the outer one and the inner one by half their width and their point; the plane of the gable. */
export const DOOR = { spring: 5.65, outer: [3.4, 10.86], inner: [1.85, 8.95], face: 0.78, wall: -0.55, lintel: 6.27, head: 5.35 } as const
/** The gable: half as wide, where its slopes begin, its tip, the tip of the bud on it. The number of the house in the street. */
export const GABLE = { half: 3.42, foot: 9, tip: 16.3, bud: 17.8 } as const
/** From the wall behind the door out to the gable, in three steps: how far from the inner arch to the outer one, how deep. */
const STEP: Spot[] = [[0, -0.55], [0, -0.3], [0.16, -0.24], [0.33, -0.24], [0.33, 0.02], [0.5, 0.08], [0.66, 0.08], [0.66, 0.36], [0.82, 0.42], [0.92, 0.42], [0.92, 0.7], [1, DOOR.face]]
/** The columns by the same measure, and their rolls over them. */
const SHAFTS: Spot[] = [[0.2, -0.04], [0.53, 0.28], [0.84, 0.58]]

const half = (t: number) => DOOR.inner[0] + t * (DOOR.outer[0] - DOOR.inner[0]), apex = (t: number) => DOOR.inner[1] + t * (DOOR.outer[1] - DOOR.inner[1])
const arch = (t: number, n: number): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const x = -Math.cos((i / n) * Math.PI) * half(t); return [x, high(x, half(t), DOOR.spring, apex(t))] })

function arches(s: Shape) {
  const n = fine(20), D = DOOR, lines = STEP.map(([t]) => arch(t, n))
  for (let k = 0; k + 1 < STEP.length; k++) {
    const [w0, w1] = [STEP[k][1], STEP[k + 1][1]], what: Paint = k === 2 || k === 5 || k === 8 ? SHADED : STONE
    for (let i = 0; i < n; i++) { const [a, b, c, d] = [lines[k][i], lines[k][i + 1], lines[k + 1][i + 1], lines[k + 1][i]]; s.flat([[a[0], a[1], w0], [b[0], b[1], w0], [c[0], c[1], w1], [d[0], d[1], w1]], what) }
    both((e) => { const [a, b] = [e * half(STEP[k][0]), e * half(STEP[k + 1][0])], q: P3[] = [[a, DEEP, w0], [b, DEEP, w1], [b, D.spring, w1], [a, D.spring, w0]]; s.flat(e > 0 ? q : q.reverse(), STONE) })
  }
  for (const [t, w] of SHAFTS) roll(s, arch(t - 0.02, n), w + 0.08, 0.1, WHITE, 6); roll(s, arch(1, n), D.face, 0.09, WHITE)
  // Leaves in the two hollows between the arches.
  if (!small) for (const [t, w] of [[0.27, -0.22], [0.6, 0.1]]) { const line = arch(t, 46); line.forEach(([u, v], i) => { if (i > 1 && i < 45) s.box(u - 0.055, v - 0.055, w - 0.05, u + 0.055, v + 0.055, w + 0.06 + (i % 2) * 0.05, WHITE, 'k') }) }
  // The columns with their feet and their heads of leaves on a common foot.
  both((e) => {
    const plinth = SHAFTS.map(([t, w]): Spot => [e * half(t), w]); plinth.forEach(([u, w], i) => {
      const r = 0.155; s.lathe([[r + 0.09, 1.58], [r + 0.1, 1.66], [r + 0.02, 1.74], [r + 0.05, 1.82], [r, 1.88], [r, 5.12], [r + 0.04, 5.15], [r + 0.04, 5.2], [r, 5.22], [r + 0.03, 5.36], [r + 0.13, 5.5]], small ? 6 : 12, WHITE, u, w)
      if (!small) for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; for (const [v, o] of [[5.32, 0.06], [5.48, 0.12]]) s.box(u + Math.sin(a) * (r + o) - 0.045, v - 0.06, w + Math.cos(a) * (r + o) - 0.045, u + Math.sin(a) * (r + o) + 0.045, v + 0.05, w + Math.cos(a) * (r + o) + 0.045, WHITE) }
      s.box(u - 0.26, 5.5, w - 0.3, u + 0.26, D.spring, w + 0.26, WHITE, 'k').box(u - 0.27, DEEP, w - 0.4, u + 0.27, 1.38, w + 0.27, BLOCKS, 'kb').box(u - 0.3, 1.38, w - 0.4, u + 0.3, 1.58, w + 0.3, WHITE, 'k'); if (i === 0) block(s, e * half(0), u, DEEP, 1.5, -0.1, BLOCKS, 'k', -0.55)
    })
  })
}
/** The wall of the gable over the arch, its sunk shapes, the buds along its slopes. */
function gable(s: Shape) {
  const { half: g, foot, tip, bud } = GABLE, w = DOOR.face, n = fine(20), line = arch(1, n), slope = (u: number) => tip - ((tip - foot) * Math.abs(u)) / g
  slab(s, [[-g - 0.02, DOOR.spring - 0.02], ...line, [g + 0.02, DOOR.spring - 0.02], [g + 0.02, foot], [0, tip], [-g - 0.02, foot]], w - 0.5, w, STONE, false, 'k')
  both((e) => { s.bar([e * (g + 0.06), foot - 0.05, w - 0.2], [0, tip + 0.08, w - 0.2], 0.56, 0.17, WHITE, [0, 1, 0], true); s.bar([e * (g - 0.16), foot + 0.05, w + 0.03], [0, tip - 0.28, w + 0.03], 0.08, 0.1, WHITE, [0, 1, 0]) })
  foil(s, 0, 12.55, w, 0.86, 4); foil(s, 0, 14.5, w, 0.42, 3); both((e) => foil(s, e * 1.62, 11.25, w, 0.44, 3))
  // Buds: a stem that bends outwards, three small leaves at its end.
  const many = small ? 6 : 10, a = Math.atan2(tip - foot, g), [x, y] = [Math.sin(a), Math.cos(a)]; both((e) => { for (let i = 0; i < many; i++) { const u = g * (0.95 - (i * 0.88) / (many - 1)), v = slope(u) + 0.12, p = (d: number, up = 0): Spot => [e * (u + x * d), v + y * d + up]; const m = p(0.3, 0.05); orb(s, m[0], m[1], w - 0.18, 0.13, WHITE); if (!small) { const [q, r] = [p(0.36, 0.2), p(0.42, -0.06)]; orb(s, q[0], q[1], w - 0.18, 0.09, WHITE); orb(s, r[0], r[1], w - 0.18, 0.09, WHITE) } s.bar([e * u, v, w - 0.18], [m[0], m[1], w - 0.18], 0.1, 0.1, WHITE) } })
  s.lathe([[0.2, tip - 0.2], [0.15, tip + 0.35], [0.2, tip + 0.4], [0.1, tip + 0.5], [0.09, tip + 0.72], [0.2, tip + 0.9], [0.2, tip + 1], [0.08, tip + 1.12], [0.12, tip + 1.28], [0, bud]], small ? 6 : 10, WHITE, 0, w - 0.2); for (let k = 0; k < 4; k++) { const b = (k * Math.PI) / 2; orb(s, Math.cos(b) * 0.3, tip + 0.95, w - 0.2 + Math.sin(b) * 0.3, 0.13, WHITE) }
}
/** The door between its posts, the lintel with the name, the field over it. */
function within(s: Shape) {
  const D = DOOR, w = D.wall, g = D.inner[0], n = fine(20), line = arch(0, n)
  for (let i = 0; i < n; i++) { const [a, b] = [line[i], line[i + 1]]; if (Math.min(a[1], b[1]) > D.lintel) s.flat([[a[0], D.lintel, w], [b[0], D.lintel, w], [b[0], b[1], w], [a[0], a[1], w]], STONE); else s.flat([[a[0], D.lintel - 0.02, w], [b[0], D.lintel - 0.02, w], [b[0], Math.max(b[1], D.lintel), w], [a[0], Math.max(a[1], D.lintel), w]], STONE) }
  block(s, -g, g, D.head, D.lintel, w + 0.12, WHITE, 'k', w - 0.3); block(s, -g, g, D.lintel, D.lintel + 0.1, w + 0.24, WHITE, 'k', w); write(s, 'PARROQVIA DE SANTA CRVZ', 0, 5.95, w + 0.12, 0.17, 0.028, INK, 0.006, false, 0.14)
  s.box(-0.15, 1.5, w - 0.3, 0.15, 4.9, w + 0.02, WHITE, 'kb').box(-0.22, DEEP, w - 0.3, 0.22, 1.5, w + 0.08, BLOCKS, 'kb').box(-0.2, 4.9, w - 0.3, 0.2, 5.02, w + 0.07, WHITE, 'k').box(-0.27, 5.02, w - 0.3, 0.27, D.head, w + 0.1, WHITE, 'k'); quad(s, -g, g, DEEP, D.head, w - 0.31, DARK)
  both((e) => { const [a, b] = e > 0 ? [0.15, g] : [-g, -0.15]; reveal(s, [a, b, 0, D.head], w, 0.3, STONE); slab(s, [[a, D.head], [b, D.head], [b, D.head - 0.3], [b - 0.2, D.head - 0.12], [a + 0.2, D.head - 0.12], [a, D.head - 0.3]].reverse() as Spot[], w - 0.3, w - 0.02, WHITE, false, 'k')
    // Planks with long hinges of iron.
    const m = small ? 3 : 7, p = (b - a) / m; for (let i = 0; i < m; i++) s.box(a + i * p + 0.012, 0.03, w - 0.31, a + (i + 1) * p - 0.012, D.head - 0.05, w - 0.24, OAK, 'kb')
    for (const v of [1.1, 2.7, 4.2]) { const h = e > 0 ? b : a, t = (d: number, up: number): P3 => [h - e * d, v + up, w - 0.225]; s.bar(t(0.02, 0), t(1.1, 0), 0.075, 0.03, IRON, [0, 0, 1]); if (!small) for (const [d, l] of [[0.45, 0.2], [0.8, 0.16]]) for (const k of [-1, 1]) s.tube([t(d, 0), t(d + l * 0.6, k * l * 0.6), t(d + l, k * l), t(d + l * 0.75, k * l * 1.3)], 0.017, IRON, 4) }
    s.box(a, 0, w - 0.3, b, 0.09, 0.1, GRANITE, 'kb') })
  // The field: rays about a cross on a hill, an angel on its knees at either side.
  const f = w + 0.02, c = 7.55; for (let k = 0; k < (small ? 12 : 24); k++) { const a = (k / (small ? 12 : 24)) * Math.PI * 2 + 0.13, l = k % 2 ? 0.62 : 0.82, p = (d: number): P3 => [Math.cos(a) * d, c + Math.sin(a) * d, f]; s.bar(p(0.2), p(l), 0.045, 0.05, WHITE, [0, 0, 1]) }
  s.box(-0.075, D.lintel + 0.3, w, 0.075, 8.35, w + 0.17, WHITE, 'k').box(-0.4, 7.62, w, 0.4, 7.77, w + 0.17, WHITE, 'k'); s.tube([[-1.1, D.lintel + 0.2, f], [-0.5, D.lintel + 0.36, f + 0.06], [0, D.lintel + 0.42, f + 0.1], [0.5, D.lintel + 0.36, f + 0.06], [1.1, D.lintel + 0.2, f]], [0.1, 0.16, 0.2, 0.16, 0.1], STONE, 8); both((e) => { on(s, e * 0.95, w + 0.22, -e * 1.15); carve(s, 'adoring', 0, D.lintel + 0.1, 0, 0.62) }); on(s, 0, 0)
}
export function door(s: Shape) { on(s, 0, 0); arches(s); gable(s); within(s); if (!small) write(s, 'VI', 4.02, 3.06, 1.24, 0.2, 0.035, INK) }
