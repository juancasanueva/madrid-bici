/** The gabled front of San José on the Calle de Alcalá: the great door under its arch between banded pillars, the shield of the order over it, Our Lady in her niche between two lanterns, vases and scrolls about the window over her, a shell on that, a white gable bowed up in its middle and an iron cross. */
import { small } from '../../core/small'
import { arched, cell, hoop, type Opening } from '../almudena/body'
import { cross } from '../almudena/towers'
import { along, whorl } from '../armeria/iron'
import { boss, niche, round } from '../calatravas/plan'
import { dragged } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { barred } from '../encarnacion/plan'
import { own } from '../espana/houses/plan'
import { slab } from '../espana/mould'
import { bowed, lantern } from '../navy/plan'
import { glazed, plain, reveal } from '../oriente/opera/plan'
import type { P3, Paint, Shape } from '../shape'
import type { Spot } from '../thing'
import { BAND, banded, BELT, block, both, BRICK, brim, carve, CORNICE, CREST, CROSS, DARK, DARKER, DOWN, DULL, fine, FOOTING, FRIEZE, GILT, GRANITE, GREY, HALF, IRON, ledge, mirrored, on, PIER, PLINTH, quoins, RISE, roll, scallop, SHADED, TIP, vase, wall, WHITE, WOOD } from './plan'

/** The great door: half as wide, its floor, where its arch begins, how deep it lies; the barred windows and the oval ones beside it; the niche; the window over it; the hole in the gable. */
export const DOOR = { half: 1.25, floor: 0.9, from: 4.2, deep: 1.6 }, SIDE = { u: 3.32, half: 0.47, foot: 1.1, head: 3.4 }, OVAL = { v: 5.2, half: 0.33, high: 0.52 }, NICHE = { half: 0.85, foot: 8.35, from: 10.72 }, LIGHT = [-0.8, 0.8, 13.6, 17] as const, EYE = [-0.45, 0.45, 22.85, 23.75] as const

/** The way into the church: steps up through the deep arch to a gate of iron, dark leaves behind it. */
export function porch(s: Shape, c: number, { half: r, floor, from, deep }: { half: number; floor: number; from: number; deep: number }, w: number, low: number) {
  const n = Math.max(1, Math.round((floor - low) / 0.17)), h = (floor - low) / n, d = small ? 0.3 : 0.28
  for (let i = 0; i < n; i++) { const [a, b] = [w - 0.12 - i * d, w - 0.12 - (i + 1) * d]; s.box(c - r, low + i * h - (i ? 0 : 1.2), b, c + r, low + (i + 1) * h, a, GRANITE, 'klrb') }
  quad(s, c - r, c + r, floor - 0.02, from + r, w - deep + 0.02, DARK); const gate = w - deep + 0.14, end = w - 0.12 - n * d
  if (end > w - deep) s.flat([[c - r, floor, end], [c + r, floor, end], [c + r, floor, w - deep], [c - r, floor, w - deep]], GRANITE)
  // Leaves of wood that stand half open, the gate before them: bars, two rails, a fan in the round.
  both((e) => block(s, c + e * r * 0.56, c + e * r, floor, from, w - deep + 0.07, WOOD, 'k', w - deep)); const step = small ? 0.3 : 0.15
  for (let u = c - r + step * 0.7; u < c + r - 0.04; u += step) s.box(u - 0.014, floor, gate - 0.014, u + 0.014, from, gate + 0.014, IRON, 'tb')
  for (const v of [floor + 0.08, floor + (from - floor) * 0.42, from - 0.04]) s.box(c - r, v, gate - 0.03, c + r, v + 0.06, gate + 0.03, IRON, 'lr')
  for (let i = 1; i < (small ? 6 : 12); i++) { const a = (i / (small ? 6 : 12)) * Math.PI; s.bar([c + Math.cos(a) * r * 0.3, from + Math.sin(a) * r * 0.3, gate], [c + Math.cos(a) * r, from + Math.sin(a) * r, gate], 0.028, 0.028, IRON, [0, 0, 1]) }
  if (!small) s.tube(along(10, (t): P3 => [c + Math.cos(t * Math.PI) * r * 0.3, from + Math.sin(t * Math.PI) * r * 0.3, gate]), 0.02, IRON, 4)
}
const oval = (c: number, v: number, a: number, b: number): Opening => ({ c, half: a, low: (x) => v - b * Math.sqrt(Math.max(1 - (x / a) ** 2, 0)), high: (x) => v + b * Math.sqrt(Math.max(1 - (x / a) ** 2, 0)) })
const ring = (c: number, v: number, a: number, b: number, n: number): Spot[] => along(n, (t): Spot => { const q = Math.PI - t * Math.PI * 2; return [c + Math.cos(q) * a, v + Math.sin(q) * b] })
/** A round moulding along such a ring. */
const girdle = (s: Shape, line: Spot[], w: number, wide: number, out: number, what: Paint) => dragged(s, line, [[0, w - 0.01], [0, w + out * 0.7], [wide * 0.3, w + out], [wide * 0.75, w + out], [wide, w]], what, false)

/** One side of the ground floor: a caged window under a carved panel, an oval one in a field of brick over it. */
function flank(s: Shape, e: 1 | -1) {
  const { u, half, foot, head } = SIDE, c = e * u, w = 0.1, [a, b] = e > 0 ? [2.55, PIER] : [-PIER, -2.55], [p, q, f, t] = [c - 0.63, c + 0.63, 4.18, 6.15], { v, half: x, high: y } = OVAL
  cell(s, a, b, PLINTH, f, w, bowed(c, half, PLINTH, head - 0.16, 0.16), 0.5, GRANITE, SHADED, fine(8)); s.box(c - half, foot - 0.02, -0.4, c + half, PLINTH, w + 0.02, GRANITE, 'kb'); quad(s, c - half, c + half, foot, head, -0.38, DARK); barred(s, [c - half, c + half, PLINTH, head - 0.02], w - 0.12, 0.13)
  for (const [k, l] of [[a, p], [q, b]]) quad(s, k, l, f, BELT[0], w, GRANITE); quad(s, p, q, t, BELT[0], w, GRANITE); reveal(s, [p, q, f, t], w, w, GRANITE)
  // The panel: a shelf on drops.
  block(s, c - 0.66, c + 0.66, 3.96, 4.08, w + 0.26, DARKER, 'k', w); block(s, c - 0.58, c + 0.58, 3.88, 3.96, w + 0.16, GRANITE, 'k', w); slab(s, [[-0.42, 3.9], [-0.42, 3.66], [-0.3, 3.58], [-0.14, 3.66], [0, 3.5], [0.14, 3.66], [0.3, 3.58], [0.42, 3.66], [0.42, 3.9]].map(([x_, y_]): Spot => [c + x_, y_]), w, w + 0.1, GRANITE, false, 'k')
  // The oval: a thick ring with a stone on every side, a scrolled cap, bars that meet in its middle.
  cell(s, p, q, f, t, 0, oval(c, v, x, y), 0.4, BRICK, SHADED, fine(16)); quad(s, c - x, c + x, v - y, v + y, -0.3, DARK); girdle(s, ring(c, v, x, y, fine(24)), 0, 0.17, 0.12, GRANITE)
  for (const k of [-1, 1]) { block(s, c + k * 0.36, c + k * 0.62, v - 0.13, v + 0.15, 0.17); if (!small) whorl(s, c + k * 0.4, v + 0.6, 0.06, 0.1, k > 0 ? Math.PI : 0, -k * 1.4, 0.035, GRANITE) }
  slab(s, [[-0.18, 0.62], [-0.15, 0.86], [-0.3, 0.98], [-0.2, 1.06], [0, 1.1], [0.2, 1.06], [0.3, 0.98], [0.15, 0.86], [0.18, 0.62]].map(([x_, y_]): Spot => [c + x_, v - 0.18 + y_]), 0, 0.12, GRANITE, false, 'k'); block(s, c - 0.12, c + 0.12, v + 0.42, v + 0.66, 0.2)
  slab(s, [[-0.34, 4.18], [0.34, 4.18], [0.2, 4.42], [0.16, 4.62], [-0.16, 4.62], [-0.2, 4.42]].map(([x_, y_]): Spot => [c + x_, y_]), 0, 0.15, GRANITE, false, 'k')
  if (small) return
  for (let i = 0; i < 10; i++) { const g = (i / 10) * Math.PI * 2 + 0.15; s.bar([c + Math.cos(g) * 0.07, v + Math.sin(g) * 0.1, -0.12], [c + Math.cos(g) * x, v + Math.sin(g) * y, -0.12], 0.026, 0.026, IRON, [0, 0, 1]) } hoop(s, c, v, 0.06, -0.14, 0.03, 0.04, IRON, true, 10)
}
/** The great door with all that stands about it, up to the string over the ground floor. */
function ground(s: Shape) {
  const { half: r, floor, from, deep } = DOOR, w = 0.1
  cell(s, -2.55, 2.55, DOWN, BELT[0], w, arched(0, r, DOWN, from), deep, GRANITE, SHADED, fine(18)); porch(s, 0, { half: r, floor, from, deep }, w, -0.1); hoop(s, 0, from, r, w, 0.3, 0.13, GRANITE, false, fine(28)); both((e) => { block(s, e * r, e * (r + 0.3), PLINTH, from, w + 0.12, GRANITE, 'k', w); block(s, e * (r - 0.04), e * (r + 0.36), from - 0.14, from + 0.03, w + 0.2, DARKER, 'k', w)
    flank(s, e); quad(s, Math.min(e * PIER, e * HALF), Math.max(e * PIER, e * HALF), PLINTH, BELT[0], 0.1, GRANITE); s.box(Math.min(e * 2.55, e * PIER), DOWN, 0, Math.max(e * 2.55, e * PIER), PLINTH, w + 0.06, FOOTING, 'kb')
    // Pillars banded with blocks: two by the door, two at the corners, each on a foot of its own.
    for (const [a, b, top, out, foot] of [[1.68, 2.46, 5.5, 0.32, 0.44], [PIER + 0.36, HALF - 0.04, BELT[0], 0.3, 0.42]] as const) { block(s, e * (a - 0.1), e * (b + 0.1), DOWN, PLINTH - 0.14, foot, FOOTING, 'kb'); slab(s, [[0, 0], [foot, 0], [foot + 0.05, 0.05], [out, 0.16], [0, 0.16]].map(([x, y]): Spot => [x, PLINTH - 0.14 + y]), Math.min(e * (a - 0.13), e * (b + 0.13)), Math.max(e * (a - 0.13), e * (b + 0.13)), GRANITE, true); banded(s, Math.min(e * a, e * b), Math.max(e * a, e * b), PLINTH, top, out) }
    quoins(s, e * PIER, e > 0 ? 1 : -1, PLINTH, BELT[0], GRANITE, [0.32, 0.42], 0.2)
    // Its head: three ledges, a block with drops, the string broken forward over it.
    const [a, b] = e > 0 ? [1.62, 2.52] : [-2.52, -1.62]; ledge(s, a, b, [5.5, 5.72], GRANITE, { l: 1, r: 1, out: 0.16, w: 0.24 }); block(s, a + 0.05, b - 0.05, 5.7, 5.86, 0.3); ledge(s, a - 0.02, b + 0.02, [5.86, 6.2], DARKER, { l: 1, r: 1, out: 0.24, w: 0.26 }); block(s, a + 0.02, b - 0.02, 6.2, BELT[0], 0.34); for (const x of small ? [0] : [-0.2, 0, 0.2]) block(s, (a + b) / 2 + x - 0.05, (a + b) / 2 + x + 0.05, 6.42, 6.84, 0.42, GRANITE, 'k', 0.33)
    ledge(s, a - 0.06, b + 0.06, BELT, DARKER, { l: 1, r: 1, out: 0.34, w: 0.36 })
    // A scroll beside the shield.
    if (!small) whorl(s, e * 0.86, 6.1, 0.14, 0.17, e > 0 ? Math.PI * 0.5 : Math.PI * 0.5, e * -1.5, 0.06, GRANITE); slab(s, mirrored(e, [[0.42, 5.98], [0.78, 5.9], [1.12, 5.74], [1.4, 5.98], [1.5, 6.5], [1.1, 6.52], [0.92, 6.3], [0.74, 6.62], [0.8, 7.1], [0.52, 7.1]]), 0.1, 0.17, GRANITE, false, 'k') })
  // The shield of the order in an oval, and the string that rises over it in a round.
  const c = 6.52; s.flat(ring(0, c, 0.34, 0.52, fine(24)).slice(0, -1).reverse().map(([x, y]): P3 => [x, y, 0.2]), WHITE); girdle(s, ring(0, c, 0.34, 0.52, fine(26)), 0.1, 0.15, 0.2, GRANITE); s.flat([[-0.24, c - 0.36, 0.206], [0, c - 0.49, 0.206], [0.24, c - 0.36, 0.206], [0, c - 0.02, 0.206]], WOOD); block(s, -0.018, 0.018, c - 0.05, c + 0.34, 0.215, IRON, 'k', 0.2); block(s, -0.09, 0.09, c + 0.17, c + 0.205, 0.215, IRON, 'k', 0.2)
  const arch = along(fine(18), (t): Spot => [-Math.cos(t * Math.PI) * 1.02, BELT[0] + 0.08 + Math.sin(t * Math.PI) * 0.98]); dragged(s, arch, [[0, 0.1], [0, 0.3], [0.1, 0.36], [0.14, 0.52], [0.26, 0.56], [0.33, 0.62], [0.36, 0.1]], DARKER); block(s, -0.17, 0.17, 7.72, 7.98, 0.5, GRANITE, 'k', 0.1); boss(s, 0, 7.6, 0.3, 0.13, GRANITE)
  quad(s, -1.6, 1.6, BELT[0], BELT[1] + 0.02, 0.1, GRANITE)
  // The string itself, left out where the shield breaks it.
  for (const [a, b, l, r_] of [[-HALF, -1.5, 1, 0], [1.5, HALF, 0, 1]]) ledge(s, a, b, BELT, DARKER, { l, r: r_, out: 0.26, w: 0.08 }); both((e) => ledge(s, Math.min(e * (PIER + 0.3), e * HALF), Math.max(e * (PIER + 0.3), e * HALF), BELT, DARKER, { l: e < 0 ? 1 : 0, r: e > 0 ? 1 : 0, out: 0.28, w: 0.24 }))
}
/** The gilded crown over her head. */
function crown(s: Shape, v: number, w: number, k: number) {
  s.lathe([[0.15, 0], [0.17, 0.03], [0.165, 0.1], [0.15, 0.12]].map(([r, y]) => [r * k, v + y * k] as const), small ? 6 : 12, GILT, 0, w); const n = small ? 4 : 8
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, at = (r: number, y: number): P3 => [Math.sin(a) * r * k, v + y * k, w + Math.cos(a) * r * k]; s.tube([at(0.16, 0.1), at(0.23, 0.22), at(0.2, 0.34), at(0.08, 0.4), at(0, 0.39)], 0.016 * k, GILT, 4) }
  s.lathe([[0, 0.38], [0.04, 0.43], [0, 0.48]].map(([r, y]) => [r * k, v + y * k] as const), 6, GILT, 0, w); s.box(-0.01 * k, v + 0.47 * k, w - 0.01, 0.01 * k, v + 0.6 * k, w + 0.01, GILT).box(-0.04 * k, v + 0.53 * k, w - 0.01, 0.04 * k, v + 0.55 * k, w + 0.01, GILT)
}
/** Our Lady of Mount Carmel in her niche, between flat pillars; a lantern on an iron arm on either side; a ledge over her with half shells and vases on it. */
function lady(s: Shape) {
  const { half: r, foot, from } = NICHE, w = 0.16, top = 12.1
  round(s, -1.9, 1.9, foot, top, 0, r, from, foot, w, GRANITE); niche(s, 0, r, foot, from, w, 0.78, SHADED); hoop(s, 0, from, r, w, 0.16, 0.06, GRANITE, false, fine(20)); block(s, -1.9, 1.9, BELT[1], foot, w, GRANITE, 'kb'); ledge(s, -2, 2, [foot - 0.2, foot], DARKER, { l: 1, r: 1, out: 0.16, w: w - 0.02 })
  s.flat([[-1.9, foot, 0], [-1.9, foot, w], [-1.9, top, w], [-1.9, top, 0]], GRANITE).flat([[1.9, foot, w], [1.9, foot, 0], [1.9, top, 0], [1.9, top, w]], GRANITE); carve(s, 'carmen', 0, foot + 0.51, -0.12, 1.2); crown(s, foot + 0.49 + 1.86 * 1.2, -0.07, 0.95)
  const h = top - foot
  both((e) => {
    // Pillars with a sunk panel, their heads with drops; triangles beside the arch.
    const [a, b] = e > 0 ? [1.18, 1.82] : [-1.82, -1.18]; block(s, a, b, foot, foot + 0.55, w + 0.2, GRANITE, 'k', w); block(s, a + 0.04, b - 0.04, foot + 0.55, top - 0.42, w + 0.13, GRANITE, 'k', w); block(s, a, b, top - 0.72, top - 0.6, w + 0.19, DARKER, 'k', w); block(s, a - 0.02, b + 0.02, top - 0.44, top, w + 0.2, GRANITE, 'k', w)
    if (!small) { quad(s, a + 0.17, b - 0.17, foot + 0.75, foot + 0.75 + h * 0.42, w + 0.134, SHADED); quad(s, a + 0.17, b - 0.17, foot + 0.9 + h * 0.45, top - 0.86, w + 0.134, SHADED); for (const x of [-0.12, 0, 0.12]) block(s, (a + b) / 2 + x - 0.035, (a + b) / 2 + x + 0.035, top - 0.38, top - 0.08, w + 0.24, GRANITE, 'k', w + 0.19); s.flat((e > 0 ? [[0.42, 11.76, 0], [1.08, 11.02, 0], [1.08, 11.76, 0]] : [[-1.08, 11.76, 0], [-1.08, 11.02, 0], [-0.42, 11.76, 0]]).map(([x, y]): P3 => [x, y, w + 0.012]), SHADED) }
    // The lantern: an arm of scrolls, a chain, six panes.
    const u = e * 1.5, at = w + 0.14; s.tube([[u, 10.2, at], [u, 11, at + 0.06], [u, 11.3, at + 0.34], [u, 11.34, at + 0.62]], 0.03, IRON, 5).tube([[u, 10.2, at], [u, 10.75, at + 0.34], [u, 11.3, at + 0.6]], 0.022, IRON, 4); if (!small) for (const [y, z, k] of [[10.62, 0.12, 0.09], [10.86, 0.24, 0.1], [11.1, 0.3, 0.1]]) s.tube(along(8, (t): P3 => [u, y + Math.sin(t * 6) * k * (1 - t * 0.5), at + z + Math.cos(t * 6) * k * (1 - t * 0.5)]), 0.014, IRON, 4)
    s.box(u - 0.01, 10.92, at + 0.6, u + 0.01, 11.34, at + 0.62, IRON, 'tb'); lantern(s, u, 10.08, at + 0.61, 0.82)
    // The foot of the niche swings out to a scroll under a cap.
    slab(s, mirrored(e, [[1.9, BELT[1]], [PIER + 0.1, BELT[1]], [PIER + 0.1, 7.62], [2.44, 7.62], ...along(fine(6), (t): Spot => { const q = t * Math.PI * 0.5; return [2.44 - Math.sin(q) * 0.54, 8.2 - Math.cos(q) * 0.58] })]), 0, 0.09, GRANITE, false, 'k'); if (!small) s.tube([[e * 2.46, 7.66, 0.09], [e * 2.18, 7.74, 0.1], [e * 1.98, 7.96, 0.1], [e * 1.92, 8.2, 0.1]], 0.05, GRANITE, 5)
    roll(s, e * 3, 7.86, 0.42, 0.05, 0.38, -e, GRANITE); block(s, e * 2.72, e * 3.28, 8.18, 8.38, 0.26); block(s, e * 2.55, e * 3.45, 8.38, 8.5, 0.38, DARKER)
    // Half of a broken gable: a horn that rolls in, a half shell under it, a vase on its back.
    const c = e * 2.12, horn = along(fine(12), (t): Spot => { const q = t * Math.PI * 0.62; return [2.3 - 0.98 * Math.sin(q) * 0.92, 12.56 + 1.02 * (1 - Math.cos(q)) * 0.82] }), line = mirrored(-e, horn.map(([x, y]): Spot => [-x, y])); dragged(s, e > 0 ? line : line, [[0, 0.05], [0, 0.42], [0.06, 0.52], [0.16, 0.56], [0.2, 0.05]], GRANITE)
    scallop(s, c - e * 0.12, 12.56, [0.74, 0.66], 0.08, 0.3, SHADED, 7, e > 0 ? [Math.PI * 0.42, Math.PI] : [0, Math.PI * 0.58]); if (!small) { whorl(s, e * 1.42, 13.2, 0.3, 0.16, e > 0 ? Math.PI * 0.5 : Math.PI * 0.5, e * 1.5, 0.07, GRANITE); whorl(s, e * 1.42, 13.2, 0.44, 0.13, Math.PI * 0.5, e * 1.5, 0.05, GRANITE) } block(s, e * 1.72, e * 2.04, 13.1, 13.42, 0.44, GRANITE, 'k', 0.12); vase(s, e * 1.88, 13.4, 0.28, 1.2, GRANITE)
  })
  ledge(s, -1.92, 1.92, [top - 0.1, top], GRANITE, { l: 1, r: 1, out: 0.08, w }); ledge(s, -1.95, 1.95, [top + 0.1, 12.54], DARKER, { l: 1, r: 1, out: 0.36, w: w + 0.06 }); both((e) => ledge(s, Math.min(e * 1.14, e * 1.98), Math.max(e * 1.14, e * 1.98), [top + 0.1, 12.54], DARKER, { l: 1, r: 1, out: 0.36, w: w + 0.2 })); quad(s, -1.9, 1.9, top - 0.02, top + 0.14, w, GRANITE)
}
/** What stands before the foot of the window: a block hung with leaves of stone, a great vase on it. */
function crest(s: Shape) {
  const w = 0.1; slab(s, [[-1.3, 12.5], [1.3, 12.5], [1.3, 13.5], [0.9, 13.62], [0.62, 13.5], [0.42, 13.92], [-0.42, 13.92], [-0.62, 13.5], [-0.9, 13.62], [-1.3, 13.5]], 0, w + 0.06, GRANITE, false, 'k')
  slab(s, [[-0.3, 12.7], [0.3, 12.7], [0.24, 13.2], [0.34, 13.78], [-0.34, 13.78], [-0.24, 13.2]], w, w + 0.3, GRANITE, false, 'k'); block(s, -0.5, 0.5, 13.78, 13.96, w + 0.42, DARKER); block(s, -0.36, 0.36, 13.96, 14.1, w + 0.34); vase(s, 0, 14.08, w + 0.14, 1.5, GRANITE, true)
  both((e) => { dragged(s, mirrored(e, [[-1.32, 13.5], [-0.95, 13.62], [-0.7, 13.5], [-0.5, 13.78]]).map(([x, y]): Spot => [x, y]), [[0, 0.1], [0, 0.24], [0.1, 0.28], [0.14, 0.1]], DARKER); if (!small) { whorl(s, e * 0.6, 12.78, w + 0.08, 0.15, e > 0 ? 0 : Math.PI, e * 1.4, 0.05, GRANITE); s.tube([[e * 0.46, 13.66, w + 0.16], [e * 0.5, 13.3, w + 0.14], [e * 0.72, 13, w + 0.12], [e * 0.98, 12.72, w + 0.1]], [0.07, 0.09, 0.07, 0.04], GRANITE, 5); boss(s, e * 0.14, 13.3, w + 0.3, 0.1, GRANITE) } })
}
/** The window over her with its lead, eared granite about it, a small crowned shield on it, the great shell under a little vase. */
function window_(s: Shape) {
  const [a, b, c, d] = LIGHT, hole = [a, b, c, d], w = 0.12; reveal(s, hole, 0, 0.45, SHADED); glazed(s, hole, -0.4, own(61, 3), 3, [0.2, 0.4, 0.6, 0.8], 0.035, WOOD)
  both((e) => { block(s, e * b, e * 1.34, 13.4, d + 0.08, w); block(s, e * (b + 0.02), e * (b + 0.16), 13.5, d + 0.1, w + 0.08, GRANITE, 'k', w); block(s, e * 1.24, e * 1.5, 16.5, 17.72, w + 0.03); slab(s, mirrored(e, [[0.5, d + 0.06], [1.42, d + 0.06], [1.42, 17.78], [1.16, 17.98], [0.92, 17.7], [0.62, 17.94], [0.5, 17.94]]), 0, w + 0.05, GRANITE, false, 'k') })
  block(s, -0.96, 0.96, d, d + 0.16, w + 0.08); block(s, -0.55, 0.55, d + 0.1, 18.05, w + 0.02); carve(s, 'blazon', 0, 16.96, w + 0.02, 0.56)
  // The shell: a dark hollow under its rim, two rolls at its hinge.
  scallop(s, 0, 18, [1.24, 1.32], 0.02, 0.62, GREY, 13); both((e) => { roll(s, e * 0.98, 18.02, 0.28, 0.02, 0.5, e, GREY); block(s, e * 0.84, e * 1.3, 17.66, 17.8, 0.3, GREY) }); hoop(s, 0, 18.02, 1.36, 0, 0.12, 0.24, WHITE, false, fine(24)); block(s, -0.32, 0.32, 19.4, 19.66, 0.42, GREY); block(s, -0.42, 0.42, 19.66, 19.76, 0.5, WHITE); vase(s, 0, 19.74, 0.2, 1.05, GREY)
}
/** The bow of the great cornice over the shell. */
export const bow = (u: number) => { const t = 1 - Math.min(Math.abs(u) / 2.35, 1); return RISE * Math.sin(Math.min(t * 1.12, 1) * Math.PI * 0.5) ** 2 }
/** How high the edge of the gable lies. */
const rake = (u: number) => CORNICE[1] + 0.06 + (TIP - CORNICE[1]) * (1 - Math.abs(u) / (HALF + 0.6))
/** The brick field between its pillars, the grey frieze, the bowed cornice; the gable with its hole, pinnacles, crest and cross. */
function upper(s: Shape) {
  const [a, b, c, d] = LIGHT, top = CORNICE[0] + 0.1
  plain(s, -PIER, PIER, BELT[1], FRIEZE, [[-1.9, 1.9, BELT[1], 12.12], [a, b, c, d]], BRICK); quad(s, -1.9, 1.9, 12.1, 12.6, 0, BRICK); both((e) => { const [p, q] = e > 0 ? [1.36, PIER + 0.02] : [-PIER - 0.02, -1.36]; block(s, p, q, BAND[0], BAND[1], 0.035, WHITE); quoins(s, e * PIER, e > 0 ? 1 : -1, BELT[1], FRIEZE, GRANITE, [0.32, 0.42], 0.12); banded(s, Math.min(e * (PIER + 0.36), e * (HALF - 0.04)), Math.max(e * (PIER + 0.36), e * (HALF - 0.04)), BELT[1], FRIEZE, 0.28); quad(s, Math.min(e * PIER, e * HALF), Math.max(e * PIER, e * HALF), BELT[1], FRIEZE, 0.02, GRANITE)
    block(s, e * (PIER + 0.3), e * HALF, FRIEZE, FRIEZE + 0.14, 0.32, GREY); block(s, e * (PIER + 0.36), e * HALF, FRIEZE + 0.14, top, 0.26, GREY) })
  ledge(s, -PIER, PIER, [FRIEZE, FRIEZE + 0.2], WHITE, { out: 0.12 }); const n = fine(16), xs = along(n, (t) => -2.35 + t * 4.7); quad(s, -HALF, -2.35, FRIEZE + 0.18, top, 0.03, GREY); quad(s, 2.35, HALF, FRIEZE + 0.18, top, 0.03, GREY); for (let i = 0; i < n; i++) s.flat([[xs[i], FRIEZE + 0.18, 0.03], [xs[i + 1], FRIEZE + 0.18, 0.03], [xs[i + 1], top + bow(xs[i + 1]), 0.03], [xs[i], top + bow(xs[i]), 0.03]], GREY)
  // The cornice: straight over the pillars, bowed between them.
  const form = brim(CORNICE, 0.7, 0.03), rise = form.map(([out, v]): readonly [number, number] => [v - CORNICE[0], out]); ledge(s, -HALF, -2.35, CORNICE, GREY, { l: 1, out: 0.7, w: 0.03 }); ledge(s, 2.35, HALF, CORNICE, GREY, { r: 1, out: 0.7, w: 0.03 }); dragged(s, xs.map((u): Spot => [u, CORNICE[0] + bow(u)]), rise, GREY, false); both((e) => ledge(s, Math.min(e * (PIER + 0.3), e * HALF), Math.max(e * (PIER + 0.3), e * HALF), CORNICE, GREY, { l: e < 0 ? 1 : 0, r: e > 0 ? 1 : 0, out: 0.7, w: 0.26 }))
  // The gable: brick, a hole in a frame that widens to its foot.
  const [p, q, v0, v1] = EYE, us = [...new Set([-HALF, -4.4, -3.3, ...xs, 3.3, 4.4, HALF, p, q])].sort((x, y) => x - y), foot = (u: number) => CORNICE[1] + bow(u) - 0.05
  for (let i = 0; i + 1 < us.length; i++) { const [x, y] = [us[i], us[i + 1]], hole = x >= p - 1e-6 && y <= q + 1e-6; if (hole) { s.flat([[x, foot(x), 0], [y, foot(y), 0], [y, v0, 0], [x, v0, 0]], BRICK).flat([[x, v1, 0], [y, v1, 0], [y, rake(y) + 0.2, 0], [x, rake(x) + 0.2, 0]], BRICK) } else s.flat([[x, foot(x), 0], [y, foot(y), 0], [y, rake(y) + 0.2, 0], [x, rake(x) + 0.2, 0]], BRICK) }
  reveal(s, [p, q, v0, v1], 0, 0.6, GREY); quad(s, p, q, v0, v1, -0.58, DARK); both((e) => slab(s, mirrored(e, [[0.45, 22.75], [1, 22.4], [0.98, 22.62], [0.78, 22.9], [0.7, 23.5], [0.86, 24], [0.45, 24]]), 0, 0.12, WHITE, false, 'k')); block(s, p - 0.02, q + 0.02, v1, 24, 0.12, WHITE); block(s, -0.9, 0.9, 23.98, 24.1, 0.2, WHITE); block(s, p, q, v0 - 0.12, v0, 0.16, WHITE)
  // Its sloping edges, that hump over the crest; the ends set forward as gables of their own.
  const far = HALF + 0.62, hump: Spot[] = small ? [[-1, 24.78], [-0.5, 25.32], [0, 25.44], [0.5, 25.32], [1, 24.78]] : [[-1.02, 24.76], [-0.92, 25.02], [-0.72, 25.26], [-0.4, 25.42], [0, 25.47], [0.4, 25.42], [0.72, 25.26], [0.92, 25.02], [1.02, 24.76]], coping = (w: number): [number, number][] => [[0, 0], [0.03, w + 0.2], [0.18, w + 0.26], [0.24, w + 0.46], [0.42, w + 0.5], [0.5, w + 0.62], [0.68, w + 0.66], [0.74, -0.3]]
  const line: Spot[] = [[-far, rake(-far) - 0.02], ...hump, [far, rake(far) - 0.02]]; s.flat([...line.map(([x, y]): P3 => [x, y + 0.1, 0.004])].filter(([x]) => Math.abs(x) < 1.2), GREY); dragged(s, line, coping(0), GREY)
  both((e) => { const l = mirrored(e, [[-far - 0.12, rake(far) - 0.05], [-4.35, rake(4.35) + 0.02]].map(([x, y]): Spot => [x, y])); dragged(s, (e > 0 ? l.map(([x, y]): Spot => [x, y]) : l), coping(0.2).map(([o, w]): [number, number] => [o + 0.08, w]), WHITE)
    // A shell on its back that carries an obelisk.
    const u = e * 5.05, v = rake(5.05) + 0.72; block(s, u - 0.42, u + 0.42, v - 0.5, v + 0.16, 0.36, GREY, 'b', -0.2); s.lathe(([[0.2, 0.14], [0.52, 0.34], [0.6, 0.56], [0.44, 0.72], [0.14, 0.78], [0.2, 0.92], [0.2, 1.1], [0.1, 1.55], [0.16, 1.62], [0.15, 1.74], [0, 1.86]] as const).filter((_, i) => !small || i % 2 === 0).map(([r, y]) => [r, v + y] as const), small ? 6 : 12, GREY, u, 0.1); if (!small) for (let i = 0; i < 8; i++) { const g = (i / 8) * Math.PI * 2, [x, z] = [Math.sin(g), Math.cos(g)]; s.tube([[0.24, 0.16], [0.5, 0.34], [0.6, 0.54], [0.5, 0.72], [0.24, 0.78]].map(([r, y]): P3 => [u + x * r, v + y, 0.1 + z * r]), [0.05, 0.12, 0.15, 0.12, 0.05], GREY, 5) } })
  // The crest: two rolls, a worn face hung with drops, the iron cross on its foot.
  const v = 26.05; slab(s, [[-0.92, v], [0.92, v], [0.62, v + 0.44], [0.42, v + 1], [-0.42, v + 1], [-0.62, v + 0.44]], -0.2, 0.4, WHITE); both((e) => { roll(s, e * 0.92, v + 0.38, 0.36, -0.1, 0.62, e, GREY); block(s, e * 0.12, e * 0.34, v + 0.44, v + 0.62, 0.52, GREY, 'k', 0.38); block(s, e * 0.1, e * 0.3, v - 0.04, v + 0.3, 0.5, GREY, 'k', 0.38) }); block(s, -0.12, 0.12, v - 0.24, v + 0.44, 0.56, GREY, 'k', 0.38); block(s, -0.52, 0.52, v + 0.98, CREST, 0.48, WHITE, 'b', -0.26)
  on(s, 0, 0.1); cross(s, CREST - 0.02, CROSS, 0.75, false); const sun = CREST + (CROSS - CREST) * 0.66; if (!small) for (let i = 0; i < 16; i++) { const g = (i / 16) * Math.PI * 2, k = i % 2 ? 0.42 : 0.34; s.bar([Math.cos(g) * 0.16, sun + Math.sin(g) * 0.16, 0], [Math.cos(g) * k, sun + Math.sin(g) * k, 0], 0.024, 0.024, IRON, [0, 0, 1]) } hoop(s, 0, sun, 0.15, -0.02, 0.05, 0.04, IRON, true, small ? 8 : 14); on(s, 0, 0)
}
export function front(s: Shape) {
  on(s, 0, 0); ground(s); lady(s); crest(s); window_(s); upper(s)
  // Its sides over the wings, back to the roof of the nave.
  for (const [a, b, l] of [[[HALF, 0], [HALF, -1.5], 1], [[-HALF, -1.5], [-HALF, 0], 0]] as [Spot, Spot, number][]) { const long = wall(s, a, b), base = 18.8; quad(s, 0, long, base, CORNICE[0] + 0.1, 0, DULL); ledge(s, 0, long, CORNICE, GREY, { l, r: 1 - l, out: 0.7, w: 0.03, ends: '' }) }
  on(s, 0, 0, Math.PI); const r = (u: number) => rake(u) + 0.1; s.flat([[-HALF, 18.8, 1.5], [HALF, 18.8, 1.5], [HALF, r(HALF), 1.5], [0, r(0) - 0.1, 1.5], [-HALF, r(HALF), 1.5]], DULL); on(s, 0, 0)
  // What lies on top between the edge of the gable and that wall.
  both((e) => { const p: P3[] = [[e * (HALF + 0.62), rake(HALF + 0.62) + 0.72, -0.3], [e * (HALF + 0.62), rake(HALF + 0.62) + 0.1, -1.6], [0, TIP + 0.1, -1.6], [0, TIP + 0.72, -0.3]]; s.flat(e > 0 ? p : p.reverse(), GREY) })
}
