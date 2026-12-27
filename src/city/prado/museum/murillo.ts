/** The southern front, towards the botanical garden: a storey of granite with a door between two scrolls, over it six fluted columns before five tall windows, the middle one under an arch behind a balcony. */
import { small } from '../../../core/small'
import { bent, cheeks, jambs, overhead, wrapped } from '../../cibeles/bank/plan'
import { rounded } from '../../espana/houses/plan'
import { glazed, ledge } from '../../oriente/opera/plan'
import type { Shape } from '../../shape'
import { along, attic, barred, BLACK, BRICK, carve, cast, DARK, dragged, EAVES, FLOOR, FOOT, grating, lettered, moulding, on, own, PALE, plain, reveal, SASH, SHADED, shaft, side, slab, SMOOTH, SOUTH, SOUTHWARD, STONE, teeth, WOOD, type Form } from './plan'

/** From the corner: the wing with its window, the narrow strip of brick, the middle; how far that stands before the wall. */
export const WING = 11.8, STRIP = 1.7, MIDDLE = 18.2, BY = 0.35
/** The columns, from the middle of the front. */
export const COLUMNS = [-8.1, -5, -1.9, 1.9, 5, 8.1]
const CAP = 14.33, BEAM = 15.46, ROW = -0.64, DEEP = -1.3
const ENTABLATURE: Form = [[0, BEAM], [0, 15.66], [0.05, 15.68], [0.05, 15.88], [0.12, 15.94], [0, 15.98], [0, 16.56], [0.08, 16.6], [0.08, 16.74], [0.2, 16.8], [0.94, 16.86], [0.96, 17.06], [1.03, 17.1], [1.16, 17.3], [1.18, EAVES], [-0.35, EAVES + 0.06]]
export const DOOR = { half: 1, top: 2.7 }

function middle(s: Shape, ground: number) {
  const c = MIDDLE / 2, low = ground - 1.6, { half, top } = DOOR, door = [c - half, c + half, ground, top], light = [c - 0.95, c + 0.95, 3.62, 4.4], windows = [-5, 5].map((d) => [c + d - 0.6, c + d + 0.6, 1.2, 3.8])
  let mark = s.corners
  plain(s, 0, MIDDLE, low, 6.02, [door, light, ...windows], STONE); cheeks(s, 0, MIDDLE, low, FLOOR, BY, STONE)
  for (const [a, b] of [[0, c - half - 0.45], [c + half + 0.45, MIDDLE]]) moulding(s, a, b, [[0.16, low], [0.16, -0.92], [0.08, -0.78], [0, -0.76]], STONE, 0, 0, 'lr')
  wrapped(s, 0, MIDDLE, [[0, 6], [0.08, 6.03], [0.12, 6.2], [0.26, 6.28], [0.28, 6.5], [0.38, 6.58], [0.38, 6.74], [0.1, 6.8], [0.1, FLOOR], [-0.4, FLOOR]], SMOOTH, BY)
  // The door: leaves of wood in a frame of stone, a barred light over them, two scrolls that carry the balcony.
  reveal(s, door, 0, 0.55, SMOOTH); s.box(door[0], ground, -0.65, door[1], top, -0.55, WOOD, 'kb'); for (const e of [0, 1]) for (const [p, q] of [[0.06, 0.24], [0.29, 0.6], [0.65, 0.95]]) { const a = door[0] + 0.1 + e * 0.98, h = top - ground; s.box(a, ground + h * p, -0.55, a + 0.82, ground + h * q, -0.51, WOOD, 'k') } s.box(c - 0.025, ground, -0.55, c + 0.025, top, -0.53, BLACK, 'klrtb')
  dragged(s, [[c - half, ground - 0.1], [c - half, top], [c + half, top], [c + half, ground - 0.1]], [[0, 0], [0, 0.08], [0.16, 0.09], [0.17, 0.14], [0.36, 0.14], [0.36, 0]], SMOOTH, false)
  s.box(c - 1.5, 3.12, 0, c + 1.5, 3.32, 0.2, SMOOTH, 'k'); reveal(s, light, 0, 0.35, SMOOTH); s.flat([[light[0], light[2], -0.35], [light[1], light[2], -0.35], [light[1], light[3], -0.35], [light[0], light[3], -0.35]], DARK); barred(s, light, -0.1, 0.13, [0.1, 0.9]); dragged(s, [[light[0], light[2]], [light[0], light[3]], [light[1], light[3]], [light[1], light[2]], [light[0], light[2]]], [[0, 0], [0, 0.06], [0.22, 0.08], [0.22, 0]], SMOOTH, false)
  for (const e of [-1, 1]) { carve(s, 'ancon', c + e * 1.62, 5.52, 0); s.box(c + e * 1.62 - 0.4, 3, 0, c + e * 1.62 + 0.4, 3.24, 0.24, SMOOTH, 'k').box(c + e * 1.62 - 0.36, 5.52, 0, c + e * 1.62 + 0.36, 5.86, 0.92, SMOOTH, 'k') }
  s.box(c - 2.1, 5.86, 0, c + 2.1, 6.2, 1.06, SMOOTH, 'k').box(c - 2.25, 6.2, 0, c + 2.25, FLOOR, 1.2, SMOOTH, 'k')
  windows.forEach((h, i) => {
    reveal(s, h, 0, 0.35, SMOOTH); glazed(s, h, -0.35, own(431, i), 2, [0.7], 0.045, SASH); barred(s, h, -0.1, 0.14); dragged(s, [[h[0], h[2]], [h[0], h[3]], [h[1], h[3]], [h[1], h[2]]], [[0, 0], [0, 0.06], [0.24, 0.08], [0.24, 0]], SMOOTH, false); s.box(h[0] - 0.36, h[2] - 0.2, 0, h[1] + 0.36, h[2], 0.2, SMOOTH, 'k')
    grating(s, (h[0] + h[1]) / 2, Math.max(ground + 0.12, -2.1), 0.7)
  })
  // Fields sunk into the stone, over the windows and beside the door.
  if (!small) for (const [a, b, p, q] of [[c - 6.1, c - 3.9, 4.4, 5.4], [c + 3.9, c + 6.1, 4.4, 5.4], [c - 3.5, c - 2.3, 4.4, 5.4], [c + 2.3, c + 3.5, 4.4, 5.4], [c - 8.4, c - 6.7, 4.4, 5.4], [c + 6.7, c + 8.4, 4.4, 5.4]]) dragged(s, [[a, p], [a, q], [b, q], [b, p], [a, p]], [[0, 0], [0, 0.035], [0.06, 0.035], [0.06, 0]], SMOOTH, false)
  ledge(s, mark, FOOT, -1.5); mark = s.corners

  // The great floor: the wall behind the columns, its windows, fields of brick over them.
  const r = 1.05, spring = 10.7, bays = [-6.55, -3.45, 3.45, 6.55].map((d) => c + d), holes = bays.map((m) => [m - 0.82, m + 0.82, FLOOR + 0.02, 10.95])
  plain(s, 0, c - r, FLOOR, BEAM, holes.slice(0, 2), SMOOTH, DEEP); plain(s, c + r, MIDDLE, FLOOR, BEAM, holes.slice(2), SMOOTH, DEEP); overhead(s, bent(c, r, spring, r, small ? 7 : 18), BEAM, DEEP, 0.4, SMOOTH, [[0, 0], [0, 0.07], [0.12, 0.08], [0.13, 0.13], [0.3, 0.13], [0.3, 0]], SMOOTH); jambs(s, [c - r, c + r, FLOOR, spring], DEEP, 0.4, SMOOTH); rounded(s, c, FLOOR, spring, r, DEEP - 0.4, own(437, 1), SASH, 6)
  for (const e of [-1, 1]) s.box(c + e * (r + 0.16) - 0.16, FLOOR, DEEP, c + e * (r + 0.16) + 0.16, spring - 0.16, DEEP + 0.1, SMOOTH, 'ktb').box(c + e * (r + 0.18) - 0.22, spring - 0.16, DEEP, c + e * (r + 0.18) + 0.22, spring, DEEP + 0.18, SMOOTH, 'k')
  if (!small) for (const v of [8.5, 9.6]) s.box(c - r, v - 0.03, DEEP - 0.4, c + r, v + 0.03, DEEP - 0.34, SASH, 'klr')
  holes.forEach((h, i) => {
    const m = bays[i]; reveal(s, h, DEEP, 0.3, SMOOTH); glazed(s, h, DEEP - 0.3, own(439, i), 2, [0.37, 0.7], 0.06, SASH); dragged(s, [[h[0], h[2]], [h[0], h[3]], [h[1], h[3]], [h[1], h[2]]], [[0, DEEP], [0, DEEP + 0.07], [0.2, DEEP + 0.08], [0.2, DEEP]], SMOOTH, false)
    s.box(m - 0.86, 12, DEEP, m + 0.86, 13.8, DEEP + 0.03, BRICK, 'k'); dragged(s, [[m - 0.86, 12], [m - 0.86, 13.8], [m + 0.86, 13.8], [m + 0.86, 12], [m - 0.86, 12]], [[-0.02, DEEP], [-0.02, DEEP + 0.09], [0.18, DEEP + 0.09], [0.18, DEEP]], SMOOTH, false); cast(s, m - 1.05, m + 1.05, FLOOR, ROW + 0.35)
  })
  s.box(0, 11.35, DEEP, c - r - 0.3, 11.6, DEEP + 0.1, SMOOTH, 'klr').box(c + r + 0.3, 11.35, DEEP, MIDDLE, 11.6, DEEP + 0.1, SMOOTH, 'klr')
  s.flat([[0, FLOOR, DEEP], [0, FLOOR, -BY], [0, BEAM, -BY], [0, BEAM, DEEP]], SMOOTH).flat([[MIDDLE, FLOOR, -BY], [MIDDLE, FLOOR, DEEP], [MIDDLE, BEAM, DEEP], [MIDDLE, BEAM, -BY]], SMOOTH); s.flat([[0, FLOOR, 0], [MIDDLE, FLOOR, 0], [MIDDLE, FLOOR, DEEP - 0.3], [0, FLOOR, DEEP - 0.3]], SMOOTH).flat([[0, BEAM, DEEP], [MIDDLE, BEAM, DEEP], [MIDDLE, BEAM, 0], [0, BEAM, 0]], SHADED)
  for (const d of COLUMNS) { const u = c + d; shaft(s, u, ROW, FLOOR, CAP, 0.47, small ? 10 : 20, PALE, SMOOTH, 20); carve(s, 'corinth', u, CAP, ROW); s.box(u - 0.46, FLOOR, DEEP, u + 0.46, CAP, DEEP + 0.14, SMOOTH, 'ktb').box(u - 0.56, CAP, DEEP, u + 0.56, BEAM, DEEP + 0.24, PALE, 'kt') }
  // The balcony over the door.
  cast(s, c - 2.1, c + 2.1, FLOOR, 1.08, 1); for (const e of [-1, 1]) { const u = c + e * 2.1; for (const v of [0.05, 1]) s.box(u - 0.02, FLOOR + v - 0.02, 0, u + 0.02, FLOOR + v + 0.02, 1.08, IRONED, 'k'); if (!small) for (let k = 1; k < 7; k++) s.box(u - 0.01, FLOOR + 0.05, k * 0.155 - 0.01, u + 0.01, FLOOR + 1, k * 0.155 + 0.01, IRONED, 'tb') }
  wrapped(s, 0, MIDDLE, ENTABLATURE, SMOOTH, BY); teeth(s, 0, MIDDLE, 16.6, 16.72, 0.06, 0.18, 0.18); along(0.1, MIDDLE - 0.1, 0.62, (u) => { slab(s, [[0.05, 16.66], [0.5, 16.74], [0.72, 16.7], [0.78, 16.86], [0.05, 16.86]], u - 0.1, u + 0.1, SMOOTH, true) }); lettered(s, 'MUSEO DEL PRADO', c, 16.06, 0.01, 0.44, 0.06, 0.24)
  ledge(s, mark, FOOT, FLOOR)
}
const IRONED = BLACK

export function south(s: Shape, ground: (u: number, w: number) => number) {
  const { u1, w0, w1 } = SOUTH, low = (w: number) => ground(u1 + 0.8, w) - FOOT, half = WING + STRIP, foot = Math.min(low(w1), low(w0), low((w0 + w1) / 2))
  for (const e of [0, 1]) {
    on(s, u1, e ? w0 + half : w1, SOUTHWARD); side(s, { long: half, l: e ? 0 : 1, r: e ? 1 : 0, windows: [e ? half - WING / 2 : WING / 2], ground: foot, tall: true, seed: 400 + e * 7, pipes: [e ? 0.25 : half - 0.25] })
    // The strip of brick beside the middle: a pier, three small windows over one another.
    const [a, b] = e ? [0, STRIP] : [WING, half], c = (a + b) / 2; for (const [v0, v1] of [[-0.75, 5.42], [7.42, 11.65], [12.76, 14.85]]) s.box(e ? b : a - 1.4, v0, 0, e ? b + 1.4 : a, v1, 0.07, STONE, 'ktb')
    for (const [v0, v1] of [[2.6, 3.5], [8.2, 9.5], [10, 11.1], [13.2, 14.3]]) { const h = [c - 0.36, c + 0.36, v0, v1]; s.box(h[0], v0, 0, h[1], v1, 0.012, DARK, 'klrtb'); barred(s, h, 0.03, 0.16, [0.5]); s.box(h[0] - 0.08, v0 - 0.12, 0, h[1] + 0.08, v0, 0.09, SMOOTH, 'k') }
  }
  on(s, u1 + BY, w1 - half, SOUTHWARD); middle(s, low((w0 + w1) / 2)); on(s, u1, w1 - half, SOUTHWARD); attic(s, MIDDLE, 0, 0, [MIDDLE / 2 - 5.5, MIDDLE / 2, MIDDLE / 2 + 5.5], 445)
}
