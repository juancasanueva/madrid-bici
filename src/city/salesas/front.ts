/** The front of the church of the Salesas: great flat pillars with heads of leaves on their blocks, a porch behind three arches, the round relief of the Visitation over the middle one, marble panels, two saints in their niches; a storey with a gable on it, two angels and a cross. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { dragged, low } from '../cibeles/masonry'
import { along, quad } from '../cortes/plan'
import { bracket, opened, own } from '../espana/houses/plan'
import { lid, run, slab } from '../espana/mould'
import { framed, plain, reveal } from '../oriente/opera/plan'
import { barred } from '../prado/museum/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { ATTIC, BEAM, BLOCKS, carve, CORNICE, DEEP, DOOR, fine, flat, FRIEZE, GABLE, GRANITE, HEADS, IRON, MARBLE, on, PORCH, SHADED, SMOOTH, tablet, WOOD, ZINC, type Form } from './plan'
import { BODY } from './places'

/** The ends of the front; how far the pillars stand out, and how far the middle lies back; the pillars from u to u, the same on both sides. */
export const LEFT = BODY[0][0], RIGHT = BODY[1][0], OUT = 0.34, BACK = -0.24, PILLARS: Spot[] = [[2.7, 3.94], [6.9, 8.1], [11.55, 12.85], [14.4, 15.5]]
/** The arch in the middle and those beside it: half as wide, from where they are round; where the middle of the side ones is. */
export const GATE = { half: 1.79, spring: 3.77 }, ARCH = { at: 5.6, half: 1.15, spring: 4.18 }, NICHE = { at: 10.15, half: 0.76, foot: 6.35, spring: 9.09 }, MEDAL = { v: 8.92, r: 1.5 }
/** How deep the porch is, how high; half as wide as the storey over the cornice. */
export const DEPTH = 4.1, CEILING = 5.95, HALF = 7.85, SET = -0.35
/** The angels on the gable, and the blocks with vases at its ends. */
export const ANGEL = 3.15, VASE = 6.85
const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }, order = (a: number, b: number): Spot => (a < b ? [a, b] : [b, a])

/** The bays from the middle out. */
function middle(s: Shape) {
  on(s, 0, BACK); const { half, spring } = GATE, [m] = PILLARS[0]
  cell(s, -m, m, 0, 5.72, 0, arched(0, half, 0, spring), 0.9, GRANITE, SMOOTH, fine(20)); quad(s, -m, m, 5.72, BEAM, 0, GRANITE)
  // A ledge over the arch, on a flat pillar at either side.
  s.box(-2.62, 5.72, 0, 2.62, 5.9, 0.2, SMOOTH, 'k').box(-2.7, 5.9, 0, 2.7, 6.1, 0.34, SMOOTH, 'k'); hoop(s, 0, spring, half, 0, 0.16, 0.06, SMOOTH, false, fine(32))
  both((e) => { const c = e * 2.3; s.box(c - 0.24, 0, 0, c + 0.24, 0.5, 0.18, SMOOTH, 'kb').box(c - 0.18, 0.5, 0, c + 0.18, 5.2, 0.12, GRANITE, 'kbt').box(c - 0.22, 5.2, 0, c + 0.22, 5.72, 0.18, SMOOTH, 'k') })
  // The Visitation in its round frame, a bow with a cherub over it, a chain of leaves under it.
  const { v, r } = MEDAL; hoop(s, 0, v, r, 0, 0.24, 0.16, SMOOTH, true, fine(48)); s.flat(Array.from({ length: fine(40) }, (_, i): P3 => { const a = (i / fine(40)) * Math.PI * 2; return [Math.cos(a) * r, v + Math.sin(a) * r, 0.05] }), MARBLE); carve(s, 'visitation', 0, v, 0.05)
  const bow: Spot[] = [[-2.05, 10.42], [-1.55, 10.42], ...low(0, 10.42, 1.32, 0.56, fine(12)), [1.55, 10.42], [2.05, 10.42]]; dragged(s, bow, [[0, 0], [0, 0.16], [0.1, 0.2], [0.14, 0.34], [0.26, 0.38], [0.3, 0]], SMOOTH)
  carve(s, 'cherub', 0, 10.62, 0.12, 0.85); carve(s, 'festoon', 0, 6.95, 0.02, 0.9); both((e) => slab(s, [[e * 1.62, 10.36], [e * 1.86, 10.36], [e * 1.82, 9.9], [e * 1.7, 9.5], [e * 1.52, 9.62]], 0, 0.1, SMOOTH, false, 'k'))
}
/** The porch behind the arches: its walls and ceiling, the great door, a board with the hours of mass beside it. */
function porch(s: Shape) {
  on(s, 0, 0); const [a, b, w] = [-7.6, 7.6, -DEPTH], t = BACK - 0.9
  s.flat([[a, 0, 0], [b, 0, 0], [b, 0, w], [a, 0, w]], SMOOTH).flat([[a, CEILING, w], [b, CEILING, w], [b, CEILING, t], [a, CEILING, t]], PORCH).flat([[a, 0, t], [a, 0, w], [a, CEILING, w], [a, CEILING, t]], PORCH).flat([[b, 0, w], [b, 0, t], [b, CEILING, t], [b, CEILING, w]], PORCH)
  plain(s, a, b, 0, CEILING, [[-1.62, 1.62, 0, 4.3]], PORCH, w); s.box(a, 3.62, w, b, 3.82, w + 0.12, SMOOTH, 'klr')
  on(s, 0, w); reveal(s, [-1.62, 1.62, 0, 4.3], 0, 0.3, SHADED); framed(s, [-1.62, 1.62, 0, 4.3], 0, 0.3, 0.12, SMOOTH)
  // Two leaves with rows of small panels, and a shield in a round field on each.
  both((e) => {
    const [x0, x1] = order(e * 0.02, e * 1.62), c = e * 0.82; s.box(x0, 0, -0.3, x1, 4.3, -0.22, DOOR, 'kb')
    for (let j = 0, n = small ? 4 : 9; j < n; j++) for (let i = 0; i < (small ? 1 : 3); i++) { const h = 4.1 / n, u = c + (small ? 0 : (i - 1) * 0.5), k = small ? 0.6 : 0.2; if (j !== Math.floor(n * 0.7) || i !== 1) s.box(u - k, 0.1 + j * h + 0.05, -0.22, u + k, 0.1 + (j + 1) * h - 0.05, -0.18, j % 2 ? DEEP : DOOR, 'k') }
    s.flat(Array.from({ length: fine(16) }, (_, i): P3 => { const q = (i / fine(16)) * Math.PI * 2; return [c + Math.cos(q) * 0.3, 2.98 + Math.sin(q) * 0.36, -0.16] }), DEEP)
    s.box(e * 5.6 - 0.62, 1.1, 0.02, e * 5.6 + 0.62, 2.25, 0.09, IRON, 'k'); for (const [x, y, q] of [[-0.3, 1.72, 0.22], [0.26, 1.86, 0.2], [0.24, 1.42, 0.2]]) s.box(e * 5.6 + x - q * 0.8, y - q, 0.09, e * 5.6 + x + q * 0.8, y + q, 0.095, MARBLE, 'k')
  })
}
function aside(s: Shape, e: 1 | -1) {
  on(s, 0, 0); const [, near] = PILLARS[0], [far] = PILLARS[1], c = e * ARCH.at, [a, b] = order(e * near, e * far)
  cell(s, a, b, 0, 6, 0, arched(c, ARCH.half, 0, ARCH.spring), 0.75, GRANITE, SMOOTH, fine(16)); quad(s, a, b, 6, BEAM, 0, GRANITE); hoop(s, c, ARCH.spring, ARCH.half, 0, 0.24, 0.09, SMOOTH, false, fine(28))
  both((k) => s.box(c + k * (ARCH.half + 0.13) - 0.16, ARCH.spring - 0.2, 0, c + k * (ARCH.half + 0.13) + 0.16, ARCH.spring, 0.14, SMOOTH, 'k')); bracket(s, c, 5.98, 0.3, 0.72, 0.26, SMOOTH)
  s.box(a, 5.98, 0, b, 6.2, 0.16, SMOOTH, 'klr')
  // Marble: a vase of flowers, and over it a small one with what the priest wears and holds.
  tablet(s, c - 1.2, c + 1.2, 6.64, 9.5); carve(s, 'posy', c, 6.7, 0.05); tablet(s, c - 1.2, c + 1.2, 10.06, 10.82); carve(s, 'wreath', c, 10.46, 0.05, 0.82)
}
function outer(s: Shape, e: 1 | -1) {
  on(s, 0, 0); const [, near] = PILLARS[1], [far, past] = PILLARS[2], end = e < 0 ? -LEFT : RIGHT, c = e * NICHE.at, [a, b] = order(e * near, e * far), n = NICHE
  cell(s, a, b, 5.98, BEAM, 0, arched(c, n.half, n.foot, n.spring), 0.62, GRANITE, SHADED, fine(14)); quad(s, a, b, -0.6, 5.98, 0, GRANITE); quad(s, c - n.half, c + n.half, n.foot, n.spring + n.half, -0.62, SHADED); s.flat([[c - n.half, n.foot, 0], [c + n.half, n.foot, 0], [c + n.half, n.foot, -0.62], [c - n.half, n.foot, -0.62]], SMOOTH)
  hoop(s, c, n.spring, n.half, 0, 0.14, 0.06, SMOOTH, false, fine(24)); both((k) => s.box(c + k * 1.12 - 0.14, 6.35, 0, c + k * 1.12 + 0.14, 9.9, 0.1, SMOOTH, 'kb'))
  dragged(s, [[c - 1.42, 9.96], [c - 1.02, 9.96], ...low(c, 9.98, 0.92, 0.42, fine(10)), [c + 1.02, 9.96], [c + 1.42, 9.96]], [[0, 0], [0, 0.14], [0.1, 0.2], [0.13, 0.3], [0.22, 0.32], [0.25, 0]], SMOOTH)
  s.box(c - 1.4, 6.1, 0, c + 1.4, 6.35, 0.34, SMOOTH, 'k'); s.box(c - 0.42, n.foot, -0.55, c + 0.42, n.foot + 0.36, 0.04, MARBLE, 'kb'); carve(s, e < 0 ? 'teresa' : 'john', c, n.foot + 0.36, -0.26, 1.28)
  // Under it an inscription, and children with the tables of the law among clouds.
  s.box(c - 1.12, 5.02, 0, c + 1.12, 5.68, 0.05, DEEP, 'k'); if (!small) for (const y of [5.2, 5.36, 5.52]) s.box(c - 0.96, y - 0.035, 0, c + 0.96, y + 0.035, 0.056, SHADED, 'k')
  s.box(c - 1.3, 4.72, 0, c + 1.3, 4.92, 0.18, SMOOTH, 'k'); tablet(s, c - 0.98, c + 0.98, 0.7, 4.55); carve(s, 'tables', c, 0.74, 0.05)
  // The narrow bay at the corner, with two windows behind bars.
  const [p, q] = order(e * past, e * end), m = e * 13.62, holes = [[m - 0.3, m + 0.3, 7.3, 9.3], [m - 0.3, m + 0.3, 2.9, 4.9]]; plain(s, p, q, -0.9, BEAM, holes, GRANITE)
  holes.forEach((h, i) => { opened(s, h, 0.4, own(17 + i, e), SHADED, WOOD, 1, [0.5]); barred(s, h, -0.12, 0.13); framed(s, h, 0, 0.14, 0.05, SMOOTH) })
}

/** Beam, frieze and cornice, which stand out over every pillar. */
const CROWN: Form = [[-0.7, BEAM], [0.04, BEAM], [0.04, BEAM + 0.22], [0.08, BEAM + 0.24], [0.08, BEAM + 0.46], [0.15, BEAM + 0.54], [0.18, BEAM + 0.64], [0.02, FRIEZE], [0.02, CORNICE[0] - 0.24], [0.1, CORNICE[0] - 0.16], [0.13, CORNICE[0]], [0.15, CORNICE[0] + 0.24], [0.52, CORNICE[0] + 0.28], [0.55, CORNICE[0] + 0.52], [0.68, CORNICE[0] + 0.6], [0.8, CORNICE[0] + 0.82], [0.84, CORNICE[1]], [-0.5, CORNICE[1] + 0.05]]
/** The line it follows, from the corner at the left to where the right side ends against the court. */
export const LINE: Spot[] = (() => {
  const right: Spot[] = PILLARS.flatMap(([a, b], i): Spot[] => { const w = i ? 0 : BACK; return [[a - 0.12, w], [a - 0.12, OUT], ...(i < 3 ? [[b + 0.12, OUT], [b + 0.12, 0]] as Spot[] : [])] }), end = (u: number): Spot[] => [[u, OUT]]
  return [...end(LEFT), ...right.map(([u, w]): Spot => [-u, w]).reverse(), ...right, ...end(RIGHT)]
})()
function crown(s: Shape) {
  on(s, 0, 0); run(s, LINE, CROWN, SMOOTH, false)
  // Small blocks in a row under the cornice.
  if (!small) for (let i = 0; i + 1 < LINE.length; i++) { const [[a, w], [b, z]] = [LINE[i], LINE[i + 1]]; if (w === z && b - a > 0.3) along(a, b, 0.27, (u) => s.box(u - 0.085, CORNICE[0] + 0.02, w + 0.13, u + 0.085, CORNICE[0] + 0.23, w + 0.36, SMOOTH, 'kt')) }
  // The flat roof that the storey in the middle and the towers stand on.
  lid(s, [[LEFT, 0.3], [RIGHT, 0.3], [RIGHT, -7], [LEFT, -7]], CORNICE[1] + 0.04, SHADED)
}

/** The storey over the cornice: four pillars with drops, a window with bars, children with garlands; the gable, broken in the middle by a bow for the arms of the king and the queen. */
function storey(s: Shape) {
  on(s, 0, SET); const v0 = CORNICE[1], [v1, v2] = ATTIC, hole = [-0.94, 0.94, 13.86, 16.25], end = GABLE - 0.5
  plain(s, -HALF, HALF, v0, v1, [hole], GRANITE); opened(s, hole, 0.5, own(23, 1), SHADED, WOOD, 3, [0.33, 0.66]); barred(s, hole, -0.15, 0.3, [0.03, 0.27, 0.5, 0.74, 0.97]); framed(s, hole, 0, 0.22, 0.08, SMOOTH)
  s.box(-HALF, v0, 0, HALF, v0 + 0.5, 0.1, SMOOTH, 'kb')
  both((e) => {
    for (const [a, b] of [[2.68, 3.5], [6.7, 7.4]]) { const [p, q] = order(e * a, e * b), c = (p + q) / 2; s.box(p - 0.08, v0, 0, q + 0.08, v0 + 0.95, 0.3, SMOOTH, 'kb').box(p, v0 + 0.95, 0, q, v1 - 0.55, 0.22, GRANITE, 'kbt').box(p - 0.06, v1 - 0.55, 0, q + 0.06, v1, 0.28, SMOOTH, 'kt'); carve(s, 'drop', c, v1 - 0.12, 0.22, small ? 0.8 : 0.92) }
    const c = e * 5.1; tablet(s, c - 1.05, c + 1.05, 14.92, 16.1); carve(s, 'garland', c, 14.96, 0.05)
    // The bow over the window, rolled up at its ends, and the slope of the gable.
    const roll: P3[] = Array.from({ length: fine(14) + 1 }, (_, i): P3 => { const t = i / fine(14); return [e * (2.5 - 1.55 * t), v1 + 0.15 + 1.35 * Math.sin(t * Math.PI * 0.62), 0.32] }); s.tube(roll, 0.15, SMOOTH, 6)
    const [u, v] = [roll[roll.length - 1][0], roll[roll.length - 1][1]]; s.tube([[u, v, 0], [u, v, 0.55]], 0.27, SMOOTH, 10).flat(Array.from({ length: 10 }, (_, i): P3 => { const q = (i / 10) * Math.PI * 2; return [u + Math.cos(q) * 0.27, v + Math.sin(q) * 0.27, 0.55] }), SMOOTH)
    slab(s, [[e * 2.6, v1], [e * 1.1, v1], [e * 1.1, v1 + 0.9], [e * 1.6, v1 + 1.05], [e * 2.1, v1 + 0.75]], 0, 0.22, SMOOTH, false, 'k'); if (!small) { const f = e * 4.05; s.box(f - 0.42, 18.1, 0, f + 0.42, 18.9, 0.08, SMOOTH, 'k'); for (const x of [-0.24, 0, 0.24]) s.box(f + x - 0.06, 18.2, 0.08, f + x + 0.06, 18.85, 0.14, SMOOTH, 'k') }
  })
  // The field, the level cornice to both sides of the bow, and the one that climbs over it.
  s.flat([[-HALF, v1, 0], [HALF, v1, 0], [HALF, v2, 0], [0, end, 0], [-HALF, v2, 0]], GRANITE); carve(s, 'royal', 0, 17.05, 0.16, 0.66)
  const level: Form = [[0, v1 - 0.02], [0.14, v1 + 0.02], [0.18, v1 + 0.16], [0.52, v1 + 0.2], [0.6, v1 + 0.4], [0.66, v2], [0, v2 + 0.05]]
  for (const line of [[[-HALF, -7.4], [-HALF, 0], [-2.45, 0]], [[2.45, 0], [HALF, 0], [HALF, -7.4]]] as Spot[][]) run(s, line, level, SMOOTH, false)
  s.flat([[-2.45, v1, 0], [-2.45, v1, 0.6], [-2.45, v2, 0.66], [-2.45, v2, 0]], SMOOTH, true).flat([[2.45, v1, 0], [2.45, v1, 0.6], [2.45, v2, 0.66], [2.45, v2, 0]], SMOOTH, true)
  dragged(s, [[-HALF - 0.72, v2 - 0.02], [0, end], [HALF + 0.72, v2 - 0.02]], [[0, -0.9], [0, 0.2], [0.08, 0.3], [0.12, 0.62], [0.34, 0.7], [0.42, 0.78], [0.46, -0.9]], SMOOTH)
  // Its sides and back, where the roof of the nave begins.
  s.flat([[-HALF, v0, -7.4], [-HALF, v0, 0], [-HALF, v1, 0], [-HALF, v1, -7.4]], GRANITE).flat([[HALF, v0, 0], [HALF, v0, -7.4], [HALF, v1, -7.4], [HALF, v1, 0]], GRANITE)
  s.flat([[HALF + 0.7, v2, -0.88], [-HALF - 0.7, v2, -0.88], [0, end + 0.4, -0.88]], ZINC)
  // Cross and angels, and vases with flames on their blocks.
  const top = end + 0.42, rake = (u: number) => end + 0.4 - (Math.abs(u) / (HALF + 0.72)) * (end - v2 + 0.02)
  s.box(-0.72, top - 0.5, -0.35, 0.72, top + 0.3, 0.55, SMOOTH, 'b').box(-0.9, top + 0.3, -0.5, 0.9, top + 0.46, 0.7, SMOOTH, ''); s.lathe([[0.5, top + 0.46], [0.26, top + 0.62], [0.17, top + 0.86]], 4, SMOOTH, 0, 0.1).box(-0.13, top + 0.8, -0.03, 0.13, top + 2.05, 0.23, SMOOTH, 'b').box(-0.42, top + 1.36, -0.03, 0.42, top + 1.62, 0.23, SMOOTH, '')
  both((e) => { on(s, e * ANGEL, SET + 0.1, -e * 1.05); carve(s, 'adoring', 0, rake(ANGEL) - 0.32, 0); on(s, 0, SET); const u = e * VASE, v = rake(VASE); s.box(u - 0.42, v - 0.5, -0.4, u + 0.42, v + 0.42, 0.44, SMOOTH, 'b').box(u - 0.5, v + 0.42, -0.48, u + 0.5, v + 0.54, 0.52, SMOOTH, ''); flame(s, u, v + 0.54, 0.02) })
}
/** A tall vase of stone with a flame: on the gable, and on the pillars about the roof of the court. */
export const flame = (s: Shape, u: number, v: number, w: number, k = 1, what = SMOOTH) => s.lathe([[0.3, 0], [0.16, 0.16], [0.14, 0.26], [0.27, 0.6], [0.3, 0.8], [0.21, 1.1], [0.14, 1.36], [0.2, 1.44], [0.24, 1.62], [0.25, 1.78], [0.16, 1.98], [0, 2.1]].map(([r, y]) => [r * k, v + y * k] as const), small ? 6 : 10, what, u, w)

export function front(s: Shape) {
  porch(s); middle(s); both((e) => { aside(s, e); outer(s, e) }); on(s, 0, 0); both((e) => { for (const [a, b] of PILLARS) flat(s, ...order(e * a, e * b), OUT, a > 11 ? -0.8 : 0) })
  // Beside the inner pillars a narrow strip stands back to the middle.
  both((e) => { const [a, b] = order(e * 2.45, e * PILLARS[0][0]); s.box(a, BLOCKS + 0.42, BACK, b, HEADS, 0.1, GRANITE, 'kbt').box(a, 0, BACK, b, BLOCKS + 0.42, 0.18, SMOOTH, 'kb').box(a, HEADS, BACK, b, BEAM, 0.16, SMOOTH, 'kt') })
  crown(s); storey(s)
}
