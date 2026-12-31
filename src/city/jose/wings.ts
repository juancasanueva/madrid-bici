/** The houses beside the gabled front, red with white corner stones: three floors of tall windows in pale frames over a door in an arch of granite; to the right one that stands forward, with a carved portal about a caged window, a balustrade on its roof. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { along, whorl } from '../armeria/iron'
import { boss } from '../calatravas/plan'
import { dragged } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { barred } from '../encarnacion/plan'
import { own } from '../espana/houses/plan'
import { lid, run, slab } from '../espana/mould'
import { balusters, framed, glazed, plain, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { porch } from './front'
import { BELT, block, both, BRICK, carve, DARK, DARKER, DOWN, DULL, EAVES, fine, FOOTING, GRANITE, GREY, HALF, IRON, ledge, mirrored, on, PLINTH, quoins, RAIL, SHADED, shutter, STRING, vase, wall, WHITE, WOOD } from './plan'

/** The middle of the windows over one another in both wings, and in the house that stands forward, there counted from its corner. */
export const BAY = 8.25, FORE = 3.75
/** The windows of the three floors: half as wide, from where to where; the doors of the wings; the caged window of the portal, the door under it. */
export const FLOORS = [[0.78, 8, 11.05], [0.72, 12.62, 14.75], [0.63, 16.05, 18.12]] as const, ARCH = { half: 1.08, floor: 0.9, from: 4.25, deep: 1.5 }, CAGE = [0.82, 3.4, 4.75] as const, ENTRY = [1.12, 2.62] as const

/** One window: glass in brown wood behind shutters that stand open, or closed ones. */
function sash(s: Shape, hole: number[], seed: number, shut = false) {
  const [a, b, c, d] = hole; reveal(s, hole, 0, 0.42, WHITE); const wide = (b - a) * 0.29
  if (shut) { block(s, a, b, c, d, -0.2, WOOD, 'k', -0.3); if (!small) for (const u of [a + (b - a) * 0.25, a + (b - a) * 0.75]) for (let v = c + 0.12; v < d - 0.3; v += 0.62) quad(s, u - 0.24, u + 0.24, v, v + 0.5, -0.196, DARK); block(s, (a + b) / 2 - 0.012, (a + b) / 2 + 0.012, c, d, -0.192, DARK, 'k', -0.2); return }
  glazed(s, hole, -0.36, own(71, seed), 2, small ? [0.5] : [0.25, 0.5, 0.75], 0.05, WOOD); if (!small) for (const q of [0.25, 0.75]) quad(s, a + (b - a) * q - 0.014, a + (b - a) * q + 0.014, c, d, -0.31, WOOD); shutter(s, a + 0.02, wide, c + 0.03, d - 0.03, -0.3, 0.72); shutter(s, b - 0.02, -wide, c + 0.03, d - 0.03, -0.3, 0.72)
}
/** A low rail of iron with a row of rings. */
function rail(s: Shape, a: number, b: number, v: number, high: number, w: number) {
  for (const y of [v + 0.02, v + high * 0.66, v + high]) s.box(a, y, w - 0.014, b, y + 0.022, w + 0.014, IRON, 'lr'); const n = Math.max(3, Math.round((b - a) / (small ? 0.3 : 0.13)))
  for (let i = 0; i <= n; i++) { const u = a + ((b - a) * i) / n; s.box(u - 0.009, v, w - 0.009, u + 0.009, v + high * 0.66, w + 0.009, IRON, 'tb') } if (small) return
  for (let i = 0; i < n; i++) hoop(s, a + ((b - a) * (i + 0.5)) / n, v + high * 0.84, high * 0.13, w - 0.01, 0.014, 0.02, IRON, true, 6)
}
/** The windows of one bay over the string: a tall one under a carved head, a ledge and an apron that carry the next, a smaller one under the cornice. split: its sill makes way for the point of the portal. */
function bay(s: Shape, c: number, seed: number, shut = false, split = false) {
  const [one, two, three] = FLOORS.map(([half, a, b]) => [c - half, c + half, a, b])
  // The first: a frame with ears, its head stepped, a drop in the middle.
  sash(s, one, seed, shut); framed(s, one, 0, 0.26, 0.1, WHITE); if (!shut) rail(s, one[0], one[1], one[2] + 0.02, 0.62, 0.02)
  slab(s, ([[-1.04, 11.04], [1.04, 11.04], [1.24, 11.04], [1.24, 11.42], [1.08, 11.5], [0.98, 11.8], [0.62, 11.8], [0.54, 11.6], [0.36, 11.6], [0.36, 11.88], [-0.36, 11.88], [-0.36, 11.6], [-0.54, 11.6], [-0.62, 11.8], [-0.98, 11.8], [-1.08, 11.5], [-1.24, 11.42], [-1.24, 11.04]] as Spot[]).map(([x, y]): Spot => [c + x, y]), 0, 0.13, WHITE, false, 'k')
  slab(s, [[-0.26, 11.84], [-0.2, 11.4], [-0.1, 11.36], [0, 11.2], [0.1, 11.36], [0.2, 11.4], [0.26, 11.84]].map(([x, y]): Spot => [c + x, y]), 0.13, 0.24, DULL, false, 'k'); boss(s, c, 11.66, 0.24, 0.1, WHITE); ledge(s, c - 1.42, c + 1.42, [11.86, 12.14], GREY, { l: 1, r: 1, out: 0.34, w: 0.04 })
  // Its sill, two tongues of stone under it.
  for (const [a, b] of split ? [[-1.12, -0.42], [0.42, 1.12]] : [[-1.14, 1.14]]) { ledge(s, c + a, c + b, [one[2] - 0.17, one[2]], WHITE, { l: 1, r: 1, out: 0.16, w: 0.04 }); for (const m of split ? [(a + b) / 2] : [-0.7, 0, 0.7]) { slab(s, ([[-0.3, 7.84], [-0.3, 7.36], [-0.21, 7.36], [-0.21, 7.46], [-0.13, 7.46], [-0.11, 7.3], [0, 7.24], [0.11, 7.3], [0.13, 7.46], [0.21, 7.46], [0.21, 7.36], [0.3, 7.36], [0.3, 7.84]] as Spot[]).map(([x, y]): Spot => [c + m + x, y]), 0, 0.09, WHITE, false, 'k'); if (!small) boss(s, c + m, 7.62, 0.09, 0.11, WHITE) } }
  // The second, on an apron that widens to its foot.
  sash(s, two, seed + 5); framed(s, two, 0, 0.16, 0.08, WHITE); rail(s, two[0] - 0.04, two[1] + 0.04, two[2] + 0.02, 0.36, 0.12); slab(s, ([[-1.24, 12.12], [1.24, 12.12], [1.08, 12.24], [1, 12.46], [1.02, 12.6], [-1.02, 12.6], [-1, 12.46], [-1.08, 12.24]] as Spot[]).map(([x, y]): Spot => [c + x, y]), 0, 0.16, WHITE, false, 'k')
  if (!small) { for (const e of [-1, 1]) quad(s, c + e * 0.62 - 0.24, c + e * 0.62 + 0.24, 12.24, 12.5, 0.163, DULL); block(s, c - 0.24, c + 0.24, 12.2, 12.56, 0.22, WHITE, 'k', 0.16); boss(s, c, 12.34, 0.22, 0.1, DULL) }
  // The third, that stands on the string.
  sash(s, three, seed + 9); framed(s, three, 0, 0.17, 0.09, WHITE); both((e) => { block(s, c + e * 0.76, c + e * 0.94, 17.72, 18.34, 0.11, WHITE); block(s, c + e * 0.76, c + e * 0.92, STRING[1], 16.2, 0.12, WHITE) }); rail(s, three[0], three[1], three[2] + 0.02, 0.6, 0.03)
}
const lights = (c: number) => FLOORS.map(([half, a, b]) => [c - half, c + half, a, b])
/** Brick, strings and cornice of one house over its ground floor. */
function floors(s: Shape, u0: number, u1: number, c: number, { l = 0, r = 0 } = {}) {
  const holes = lights(c); ledge(s, u0, u1, BELT, DARKER, { l, r, out: 0.2 }); plain(s, u0, u1, BELT[1] - 0.02, STRING[0] + 0.02, holes.slice(0, 2), BRICK); ledge(s, u0, u1, STRING, GREY, { l, r, out: 0.26 }); plain(s, u0, u1, STRING[1] - 0.02, EAVES[0] + 0.02, holes.slice(2), BRICK)
  // Bands of white plaster about the fields under the cornice.
  for (const [a, b] of [[u0, c - 0.94], [c + 0.94, u1]]) { block(s, a, b, STRING[1], STRING[1] + 0.2, 0.03, WHITE); block(s, a, b, 18, EAVES[0], 0.03, WHITE) } block(s, c - 0.94, c + 0.94, 18.3, EAVES[0], 0.03, WHITE); block(s, u0, u0 + 0.5, STRING[1], EAVES[0], 0.05, WHITE); block(s, u1 - 0.5, u1, STRING[1], EAVES[0], 0.05, WHITE); ledge(s, u0, u1, EAVES, GREY, { l, r, out: 0.56 })
}
/** One wing: the door under its granite arch, the bay over it, a rail of iron along its edge. */
function wing(s: Shape, e: 1 | -1) {
  const [u0, u1] = e > 0 ? [HALF, 11] : [-11, -HALF], c = e * BAY, { half: r, from, deep } = ARCH, w = 0.1, [a, b, top] = [c - 1.66, c + 1.66, 5.95], low = e > 0 ? 0.4 : 0.3; on(s, 0, 0)
  cell(s, a, b, DOWN, top, w, arched(c, r, DOWN, from), deep, GRANITE, SHADED, fine(16)); s.flat([[a, DOWN, 0], [a, DOWN, w], [a, top, w], [a, top, 0]], GRANITE).flat([[b, DOWN, w], [b, DOWN, 0], [b, top, 0], [b, top, w]], GRANITE).flat([[a, top, w], [b, top, w], [b, top, 0], [a, top, 0]], DARKER); porch(s, c, ARCH, w, low)
  for (const [p, q] of [[u0, a], [b, u1]]) { quad(s, p, q, PLINTH, BELT[0], 0, BRICK); s.box(p, DOWN, 0, q, PLINTH - 0.08, 0.14, FOOTING, 'kbt'); s.flat([[p, PLINTH - 0.08, 0.14], [q, PLINTH - 0.08, 0.14], [q, PLINTH, 0], [p, PLINTH, 0]], GRANITE) } quad(s, a, b, top - 0.02, BELT[0], 0, BRICK)
  // A round moulding, ears, a cartouche on the key of the arch.
  hoop(s, c, from, r, w, 0.24, 0.1, GRANITE, false, fine(24)); both((k) => { block(s, c + k * r, c + k * (r + 0.24), PLINTH, from, w + 0.09, GRANITE, 'k', w); block(s, c + k * 1.6, c + k * 1.86, 5.1, top + 0.02, w + 0.02); block(s, c + k * 1.3, c + k * 1.7, DOWN, PLINTH + 0.1, w + 0.12, GRANITE, 'kb', 0); dragged(s, k > 0 ? [[c + 0.5, 6.2], [c + 0.72, top], [c + 1.9, top]] : [[c - 1.9, top], [c - 0.72, top], [c - 0.5, 6.2]], [[0, 0], [0, w + 0.06], [0.05, w + 0.1], [0.1, 0]], DARKER); if (!small) whorl(s, c + k * 0.4, 5.86, w + 0.12, 0.17, Math.PI / 2, -k * 1.4, 0.06, GRANITE) })
  slab(s, [[-0.22, 5.3], [0.22, 5.3], [0.34, 5.66], [0.56, 6], [0.44, 6.36], [0, 6.5], [-0.44, 6.36], [-0.56, 6], [-0.34, 5.66]].map(([x, y]): Spot => [c + x, y]), 0, w + 0.18, GRANITE, false, 'k'); boss(s, c, 6.02, w + 0.18, 0.2, GRANITE)
  floors(s, u0, u1, c); bay(s, c, e > 0 ? 3 : 12, e < 0)
  // Corner stones: white where the wing ends, granite by the pillars of the front, white teeth in the corner of the house before it.
  if (e < 0) { quoins(s, u0, 1, PLINTH, BELT[0]); quoins(s, u0, 1, BELT[1], STRING[0], WHITE); quoins(s, u1, -1, PLINTH, BELT[0], GRANITE, [0.24, 0.5]); quoins(s, u1, -1, BELT[1], STRING[0], GRANITE, [0.24, 0.5]) }
  else { quoins(s, u0, 1, PLINTH, BELT[0], GRANITE, [0.24, 0.5]); quoins(s, u0, 1, BELT[1], STRING[0], GRANITE, [0.24, 0.5]); quoins(s, u1, -1, PLINTH, BELT[0], GRANITE, [0.12, 0.36]); quoins(s, u1, -1, BELT[1], STRING[0], WHITE, [0.12, 0.36]) }
  block(s, u0, u1, EAVES[1], EAVES[1] + 0.12, 0.16, GREY, 'b', -0.2); barred(s, [u0 + 0.05, u1 - 0.05, EAVES[1] + 0.12, RAIL], 0, 0.15); if (e < 0) { block(s, u0 - 0.02, u0 + 0.62, EAVES[1], RAIL + 0.1, 0.2, WHITE, 'b', -0.42); block(s, u0 - 0.1, u0 + 0.7, RAIL + 0.1, RAIL + 0.26, 0.28, GREY, '', -0.5); vase(s, u0 + 0.3, RAIL + 0.26, -0.11, 1.6, GREY, true) }
  // The steps before the door on the right, that swing round to the house beside it.
  if (e > 0) for (let i = 0; i < 4; i++) { const far = 1.75 - i * 0.36, line = along(fine(12), (t): Spot => [11 - t * (4.9 - i * 0.3), Math.min(far, far * Math.sqrt(Math.max(1 - Math.max(0, t * 1.25 - 0.25) ** 2.4, 0)) + 0.02)]).reverse(), v = -0.42 + i * 0.2; run(s, line, [[0, v - (i ? 0.2 : 1.4)], [0, v - 0.03], [0.03, v - 0.03], [0.03, v]], GRANITE, false); lid(s, [...line.map(([u, z]): Spot => [u, z + 0.03]), [11, 0], [11 - 4.9 + i * 0.3, 0]], v, GRANITE) }
}

/** The portal of the house that stands forward: a dark entry, a caged window over it in a frame that rolls up to a shield between wings, half gables with vases beside it, a hood over all. */
function portal(s: Shape) {
  const c = FORE, [half, v0, v1] = CAGE, hole = [c - half, c + half, v0, v1], [wide, head] = ENTRY, entry = [c - wide, c + wide, DOWN, head], floor = -0.72
  reveal(s, entry, 0.14, 0.75, SHADED); quad(s, ...[c - wide, c + wide, floor, head] as [number, number, number, number], -0.6, DARK); glazed(s, [c - wide, c + wide, floor + 0.12, head], -0.55, own(77, 2), 4, [0.32, 0.76], 0.06, WOOD); s.box(c - wide, DOWN, -0.62, c + wide, floor + 0.12, 0.2, GRANITE, 'klrb'); framed(s, [c - wide, c + wide, PLINTH, head], 0, 0.14, 0.18, GRANITE)
  reveal(s, hole, 0, 0.36, WHITE); glazed(s, hole, -0.32, own(77, 5), 2, [0.5], 0.06, WOOD); framed(s, hole, 0, 0.2, 0.07, WHITE); barred(s, [hole[0] + 0.02, hole[1] - 0.02, v0, v1 - 0.03], 0.02, 0.17); if (!small) for (let u = hole[0] + 0.1; u < hole[1]; u += 0.17) s.lathe([[0, 4.04], [0.04, 4.1], [0, 4.16]], 4, IRON, u, 0.02)
  ledge(s, c - 1.08, c + 1.08, [v0 - 0.16, v0], WHITE, { l: 1, r: 1, out: 0.2, w: 0.04 }); slab(s, ([[-1.2, 2.78], [1.2, 2.78], [1.02, 2.96], [0.98, 3.26], [-0.98, 3.26], [-1.02, 2.96]] as Spot[]).map(([x, y]): Spot => [c + x, y]), 0, 0.16, WHITE, false, 'k'); ledge(s, c - 1.24, c + 1.24, [2.66, 2.8], WHITE, { l: 1, r: 1, out: 0.24, w: 0.04 })
  // The frame of granite, from the foot up and over the window.
  const at = (line: readonly (readonly [number, number])[]) => line.map(([x, y]): Spot => [c + x, y])
  slab(s, at([[-1.86, 4.6], [-1.24, 4.6], [-1.16, 4.9], [-0.92, 5.04], [0.92, 5.04], [1.16, 4.9], [1.24, 4.6], [1.86, 4.6], [1.82, 5.12], [1.55, 5.52], [1.1, 5.72], [0.84, 5.98], [0.82, 6.9], [-0.82, 6.9], [-0.84, 5.98], [-1.1, 5.72], [-1.55, 5.52], [-1.82, 5.12]]), 0, 0.17, GRANITE, false, 'k')
  both((e) => { block(s, c + e * 1.24, c + e * 1.6, PLINTH, 4.62, 0.17); block(s, c + e * 1.6, c + e * 1.86, PLINTH, 4.62, 0.09); block(s, c + e * 1.18, c + e * 1.9, DOWN, PLINTH + 0.12, 0.26, FOOTING, 'kb'); block(s, c + e * 1.28, c + e * 1.74, 4.12, 4.4, 0.3)
    // A thick round moulding that climbs, bends in over the window and meets the one from the other side under a keystone; another further out, that rolls up beside the string.
    s.tube((small ? [[1.46, 1.7], [1.46, 4.5], [1.2, 5.2], [0.8, 5.28], [0.5, 5.1], [0, 5.12]] : [[1.46, 1.7], [1.46, 4.14], [1.46, 4.55], [1.38, 4.92], [1.18, 5.18], [0.98, 5.3], [0.84, 5.18], [0.7, 5.34], [0.5, 5.2], [0.26, 5.1], [0, 5.08]]).map(([x, y]): P3 => [c + e * x, y, 0.19]), 0.1, GRANITE, small ? 4 : 7); if (!small) { s.tube([[1.72, 4.5], [1.7, 4.95], [1.54, 5.3], [1.28, 5.54], [0.98, 5.66], [0.86, 5.9]].map(([x, y]): P3 => [c + e * x, y, 0.17]), 0.055, GRANITE, 5); whorl(s, c + e * 1.98, 4.34, 0.08, 0.12, e > 0 ? Math.PI : 0, -e * 1.4, 0.05, GRANITE) }
    // Half a gable that leans out, a vase on its back.
    const horn = mirrored(e, along(fine(9), (t): Spot => { const a = t * 1.25; return [2.12 - 1.08 * Math.sin(a), 5.36 + 0.95 * (1 - Math.cos(a)) + 0.12 * Math.sin(a)] }).reverse()); dragged(s, horn.map(([x, y]): Spot => [c + x, y]), [[0, 0], [0, 0.2], [0.07, 0.24], [0.1, 0.42], [0.2, 0.46], [0.26, 0.5], [0.3, 0]], GRANITE); slab(s, mirrored(e, [[1.1, 5.6], [1.95, 5.2], [2.04, 5.4], [1.6, 5.62], [1.24, 5.98], [1.08, 6]]).map(([x, y]): Spot => [c + x, y]), 0, 0.16, GRANITE, false, 'k'); block(s, c + e * 1.36, c + e * 1.68, 5.8, 6.14, 0.42); vase(s, c + e * 1.52, 6.12, 0.24, 0.98, GRANITE) })
  block(s, c - 0.26, c + 0.26, 4.96, 5.24, 0.36); block(s, c - 0.16, c + 0.16, 4.84, 5, 0.26); if (!small) for (const x of [-0.14, 0, 0.14]) block(s, c + x - 0.04, c + x + 0.04, 5, 5.2, 0.42, DARKER, 'k', 0.35)
  carve(s, 'escudo', c, 5.24, 0.16, 0.82)
  // The hood: two slopes over a row of teeth, broken forward at its ends.
  dragged(s, at([[-1.04, 6.88], [-0.72, 6.94], [0, 7.34], [0.72, 6.94], [1.04, 6.88]]), [[-0.16, 0], [-0.14, 0.2], [0, 0.24], [0.03, 0.42], [0.13, 0.46], [0.17, 0.62], [0.27, 0.64], [0.31, 0]], DARKER); slab(s, at([[-0.8, 6.86], [0.8, 6.86], [0.66, 6.96], [0, 7.32], [-0.66, 6.96]]), 0, 0.16, GRANITE, false, 'k')
  if (!small) for (let i = -5; i <= 5; i++) if (i) { const x = i * 0.13, y = 7.34 - Math.abs(x) * 0.555; block(s, c + x - 0.04, c + x + 0.04, y - 0.12, y + 0.02, 0.4, GRANITE, 'k', 0.2) } both((e) => block(s, c + e * 0.76, c + e * 1.1, 6.5, 6.8, 0.32)); block(s, c - 0.16, c + 0.16, 7.56, 7.7, 0.4); vase(s, c, 7.66, 0.22, 0.62, GRANITE)
}
/** The house that stands forward beside the right wing. */
function house(s: Shape) {
  const long = wall(s, [11, 2.1], [17.1, 2]), c = FORE, [half, v0, v1] = CAGE, [wide, head] = ENTRY, entry = [c - wide, c + wide, DOWN, head]
  s.box(0, DOWN, 0, c - wide, PLINTH - 0.08, 0.14, FOOTING, 'kbt').box(c + wide, DOWN, 0, long, PLINTH - 0.08, 0.14, FOOTING, 'kbt'); for (const [a, b] of [[0, c - wide], [c + wide, long]]) s.flat([[a, PLINTH - 0.08, 0.14], [b, PLINTH - 0.08, 0.14], [b, PLINTH, 0], [a, PLINTH, 0]], GRANITE)
  plain(s, 0, long, PLINTH, BELT[0], [entry, [c - half, c + half, v0, v1]], BRICK); quoins(s, 0, 1, PLINTH, BELT[0]); quoins(s, long, -1, PLINTH, BELT[0], GRANITE, [0.24, 0.5]); portal(s); floors(s, 0, long, c, { l: 1 }); bay(s, c, 21, false, true); quoins(s, 0, 1, BELT[1], STRING[0], WHITE, [0.98, 1.4]); quoins(s, long, -1, BELT[1], STRING[0], WHITE, [0.24, 0.5]); block(s, 0.5, 1.02, STRING[1], EAVES[0], 0.05, WHITE)
  crown(s, long, [[0, 1.05], [long - 0.5, long]]); if (!small) both((e) => whorl(s, 0.52 + e * 0.2, 19.72, 0.2, 0.16, Math.PI / 2, -e * 1.5, 0.05, GREY))
  // Its side over the steps.
  const deep = wall(s, [11, 0], [11, 2.1]); quad(s, 0, deep, DOWN, BELT[0], 0, BRICK); quad(s, 0, deep, BELT[0], EAVES[0], 0, BRICK); s.box(0, DOWN, 0, deep, PLINTH - 0.08, 0.14, FOOTING, 'kbt'); for (const [v, w] of [[BELT, 0.2], [STRING, 0.26], [EAVES, 0.56]] as const) ledge(s, 0, deep, v, v === BELT ? DARKER : GREY, { r: 1, out: w, ends: '' })
  quoins(s, deep, -1, PLINTH, BELT[0]); quoins(s, deep, -1, BELT[1], STRING[0], WHITE); block(s, 0, deep, STRING[1], STRING[1] + 0.2, 0.03, WHITE); block(s, 0, deep, 18, EAVES[0], 0.03, WHITE); block(s, deep - 0.5, deep, STRING[1], EAVES[0], 0.05, WHITE); crown(s, deep, [[deep - 0.62, deep]])
}
/** The balustrade on its roof between square posts. */
function crown(s: Shape, long: number, posts: number[][]) {
  const [v, top] = [EAVES[1], RAIL + 0.12], cuts = [0, ...posts.flat(), long]; block(s, 0, long, v, v + 0.2, 0.18, GREY, 'b', -0.24); block(s, 0, long, top - 0.16, top, 0.22, WHITE, '', -0.24)
  for (let i = 0; i < cuts.length; i += 2) if (cuts[i + 1] - cuts[i] > 0.3) balusters(s, cuts[i] + 0.06, cuts[i + 1] - 0.06, v + 0.2, 0, top - 0.16 - v - 0.2, WHITE, small ? 0.5 : 0.27)
  for (const [a, b] of posts) { block(s, a - 0.02, b + 0.02, v, top + 0.02, 0.2, WHITE, 'b', -0.4); block(s, a - 0.08, b + 0.08, top + 0.02, top + 0.16, 0.28, GREY, '', -0.46); if (!small && b - a > 0.5) quad(s, a + 0.12, b - 0.12, v + 0.24, top - 0.24, 0.206, DULL) }
}
export function wings(s: Shape) { wing(s, -1); wing(s, 1); house(s) }
