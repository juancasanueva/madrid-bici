/** The long front of the convent beside its church: on the left the old palace, brick and flint with few windows, all in cages, and the doorway of the treasurer; on the right the house with two rows of balconies and a great door. Granite at the foot, roofs of round tiles. */
import { small } from '../../core/small'
import { finial, hoop } from '../almudena/body'
import { grooved } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { barred, brim, DARK, pipe } from '../encarnacion/plan'
import { bracket, opened, own } from '../espana/houses/plan'
import { framed, grille, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import { chimney, light, OLD, ridged, roofed, studded } from '../villa/brickwork'
import { arm } from '../villa/plan'
import { BLOCKS, block, both, BRICK, bricks, EAVES, fields, footed, GRANITE, OAK, on, PALE, PLINTH, RED } from './plan'

/** The old doorway: the middle of it, how wide and high its door is, where its blind arch springs, how wide that is. */
export const GATE = { u: -24.35, half: 1.05, high: 2.9, spring: 3.75, r: 1.5 } as const
/** The second door beside it, the great door on the right: from u to u, how high. */
export const SECOND = [-19.55, -17.9, 2.46] as const, GREAT = [23.13, 25.47, 3.96] as const
/** The windows of the left wing in their cages, the low ones of the parlour; those of the right wing by their middles, both rows. */
export const CAGED = [[-33.43, -32.57, 5.2, 6.15], [-25.05, -23.75, 7.45, 8.95], [-15.95, -14.65, 7.5, 9], [-10.3, -9, 7.6, 9.05], [-13, -11.65, 2.5, 4.2], [-10.27, -8.92, 2.5, 4.2]], VENTS = [[-12.5, -11.9, 1.35, 2.1], [-9.8, -9.05, 1.27, 2.3], [-16.6, -16.2, 3.3, 3.65]]
export const TALL = [9.2, 13.6, 18.8, 24.15, 29.7], HALF = 0.58, LOWER = [5, 7.23] as const, UPPER = [8.08, 9.98] as const
/** Where lanterns stand out from the wall on iron arms: u, height. */
export const LANTERNS = [[-8.8, 4.5], [-30.8, 4.9], [27, 4.85]] as const, OUT = 0.95

/** What the weather has left of the crest over the blind arch: scrolls that climb its rim, a bud where they meet. */
function worn(s: Shape, u: number, v: number, r: number) {
  const turns = small ? 6 : 14; both((e) => {
    for (const [angle, k] of [[1.13, 0.27], [0.72, 0.2], [0.36, 0.15]]) {
      const c = [u + e * Math.cos(angle) * (r + k * 0.72), v + Math.sin(angle) * (r + k * 0.72)], at = (i: number): P3 => { const t = i / turns, a = angle - 2.6 + t * 6.4, q = k * (1 - 0.72 * t); return [c[0] + e * Math.cos(a) * q, c[1] + Math.sin(a) * q, 0.1] }
      for (let i = 0; i < turns; i++) s.bar(at(i), at(i + 1), 0.085, 0.22 - (i / turns) * 0.06, GRANITE, [0, 0, 1], i === 0 || i === turns - 1)
    }
  })
  s.lathe([[0.1, v + r - 0.05], [0.2, v + r + 0.12], [0.24, v + r + 0.3], [0.15, v + r + 0.46], [0.2, v + r + 0.52], [0.1, v + r + 0.66], [0, v + r + 0.76]], small ? 6 : 10, GRANITE, u, 0.12, 1, [0.5, 1])
}
/** The doorway of the palace: a door with studs between half columns, a ledge on brackets, a blind arch over it with what the weather has left of its carvings. */
function gate(s: Shape) {
  const { u, half, high, spring, r } = GATE, hole = [u - half, u + half, 0, high]; reveal(s, hole, 0, 0.5, GRANITE); studded(s, hole, -0.5, OAK)
  both((e) => {
    block(s, u + e * half, u + e * (half + 0.62), -0.4, high, 0.1, GRANITE, 'kb'); block(s, u + e * (half + 0.12), u + e * (half + 0.5), -0.4, 0.55, 0.26, GRANITE, 'kb')
    s.lathe([[0.13, 0.55], [0.15, 0.62], [0.11, 0.7], [0.105, 2.2], [0.14, 2.28], [0.15, 2.36], [0.12, 2.42]], small ? 6 : 10, GRANITE, u + e * (half + 0.31), 0.16, 1, [0.5, 1]); block(s, u + e * (half + 0.14), u + e * (half + 0.48), 2.42, 2.58, 0.3)
    bracket(s, u + e * (half + 0.31), 3.36, 0.3, 0.72, 0.34, GRANITE)
  })
  block(s, u - 2, u + 2, high, 3.36, 0.12, GRANITE, 'k'); block(s, u - 2.12, u + 2.12, 3.36, 3.5, 0.4); block(s, u - 2.22, u + 2.22, 3.5, 3.66, 0.5)
  // The blind arch: its field, its rim, a crest of scrolls on it, a candle of stone at either side.
  const n = small ? 8 : 16, bend = (k: number, w: number): P3[] => Array.from({ length: n + 1 }, (_, i): P3 => { const a = (i / n) * Math.PI; return [u + Math.cos(a) * k, spring + Math.sin(a) * k, w] })
  s.flat([[u - r, 3.66, 0.03], [u + r, 3.66, 0.03], [u + r, spring, 0.03], [u - r, spring, 0.03]], PALE).flat(bend(r, 0.03), PALE); block(s, u - r - 0.34, u + r + 0.34, 3.66, spring, 0.14); hoop(s, u, spring, r, 0, 0.35, 0.16, GRANITE, false); hoop(s, u, spring, r - 0.5, 0.03, 0.07, 0.04, GRANITE, false)
  worn(s, u, spring, r + 0.35); both((e) => { block(s, u + e * 1.72, u + e * 2.12, 3.66, 4, 0.3); s.box(u + e * 1.92 - 0.1, 4, 0.04, u + e * 1.92 + 0.1, 4.5, 0.24, GRANITE, 'b'); finial(s, u + e * 1.92, 4.5, 0.14, 0.42, GRANITE) })
}

function left(s: Shape) {
  on(s, 0, 0); const top = EAVES, door = [GATE.u - GATE.half, GATE.u + GATE.half, 0, GATE.high], second = [SECOND[0], SECOND[1], 0.05, SECOND[2]], slit = [-19.05, -18.6, 3, 3.87], holes = [...CAGED, ...VENTS, door, second, slit]
  bricks(s, -35.3, -7.9, -0.8, top, holes)
  for (const [i, h] of CAGED.entries()) { light(s, h, own(511, i), { cage: true, cols: 2, deep: 0.36, stone: BRICK, sill: i > 3 }); if (i > 3) block(s, h[0] - 0.14, h[1] + 0.14, h[2] - 0.34, h[2] - 0.14, 0.2) }
  for (const h of [...VENTS, slit]) { reveal(s, h, 0, 0.3, BRICK); quad(s, h[0], h[1], h[2], h[3], -0.3, DARK); if (h[1] - h[0] > 0.42) barred(s, h, -0.08, 0.13) }
  gate(s); reveal(s, second, 0, 0.4, GRANITE); studded(s, second, -0.4, OAK); framed(s, second, 0, 0.45, 0.06, GRANITE)
  footed(s, -35.3, -7.9, -0.8, PLINTH, [[GATE.u - 1.67, GATE.u + 1.67], [SECOND[0] - 0.45, SECOND[1] + 0.45]])
  // Fields of flint between piers of brick; over the doorway they begin above its arch.
  const kept = [...holes.map((h) => (h === door ? [-26.2, -22.5, 0, 6.3] : h === second ? [-20.2, -17.65, 0, 2.7] : h))], from = PLINTH + 0.12, to = top - 0.78
  for (const [a, b] of [[-34.1, -31.45], [-30.45, -27.15], [-25.9, -22.4], [-21.3, -17.8], [-16.5, -13.6], [-12.75, -8.75]]) fields(s, a, b, from, to, kept)
  for (const u of [-26.85, -13.3]) pipe(s, u, 0, top); for (const [u, v] of LANTERNS) if (u < 0) arm(s, u, v, 0, OUT)
  brim(s, [[-35.3, 0], [-7.9, 0]], top, false, GRANITE)
}
/** Its roof slopes down to both sides, three small houses of brick with hipped tiles look out of it. */
function over(s: Shape) {
  on(s, 0, 0); ridged(s, [-34.9, -10.1, -6, 0], EAVES + 0.02, EAVES + 1.95, 'u', 0.5, [0, 0])
  for (const u of [-28, -18, -8.8]) { s.box(u - 0.72, EAVES + 0.1, -3.4, u + 0.72, EAVES + 1.42, -1.15, OLD, 'bk'); quad(s, u - 0.42, u + 0.42, EAVES + 0.72, EAVES + 1.24, -1.14, DARK); roofed(s, [[u - 0.72, -1.15], [u + 0.72, -1.15], [u + 0.72, -3.4], [u - 0.72, -3.4]], EAVES + 1.42, 0.42, 0.7, 0.3) }
}

function right(s: Shape) {
  on(s, 0, 0); const top = EAVES, door = [GREAT[0], GREAT[1], 0, GREAT[2]], at = (row: readonly [number, number]) => TALL.map((c) => [c - HALF, c + HALF, ...row]), low = at(LOWER), high = at(UPPER)
  bricks(s, 7.9, 31.6, -0.8, top, [...low, ...high, door])
  for (const [i, h] of low.entries()) light(s, h, own(521, i), { rail: true, deep: 0.26, cols: 2, stone: BRICK }); for (const [i, h] of high.entries()) { opened(s, h, 0.26, own(523, i), BRICK, RED, 2, [0.7]); grille(s, h[0], h[1], h[2], h[2] + 0.9, -0.05, 0.13) }
  // The great door in its frame of granite: small panels, a wicket in one of its leaves.
  reveal(s, door, 0, 0.5, GRANITE); studded(s, door, -0.5, OAK); framed(s, door, 0, 0.42, 0.12, GRANITE); block(s, GREAT[0] - 0.5, GREAT[1] + 0.5, GREAT[2] + 0.42, GREAT[2] + 0.54, 0.2); if (!small) framed(s, [23.42, 24.12, 0.1, 1.95], -0.47, 0.05, 0.05, OAK)
  footed(s, 7.9, 31.6, -0.8, PLINTH, [[GREAT[0] - 0.42, GREAT[1] + 0.42]])
  // Flint under the windows, plaster of the colour of sand between the upper ones.
  const holes = [...low.map(([a, b, c, d]) => [a - 0.1, b + 0.1, c - 0.55, d]), ...high], from = PLINTH + 0.12, to = top - 0.72
  for (const [a, b] of [[8.75, 12.1], [14.35, 16.7], [17.75, 21.3], [27.1, 31]]) fields(s, a, b, from, to, holes, { ochre: 6.3 })
  for (const u of [17.05, 21.65]) pipe(s, u, 0.4, top); for (const [u, v] of LANTERNS) if (u > 0) arm(s, u, v, 0, OUT)
  brim(s, [[7.9, 0], [31.6, 0]], top)
  ridged(s, [6.2, -4.3, 31.6, 0], top + 0.02, top + 1.45, 'u', 0.5, [0, 0]); for (const u of [27, 14.9]) { on(s, u, -2.6); chimney(s, 0, 0, top + 0.9, 1.35) }
}

/** Smooth blocks at the corner to the lane. */
const corner = (s: Shape) => { on(s, -35.3, 0); grooved(s, -0.02, 0.75, -0.8, 1.02, 0.12, BLOCKS, GRANITE) }
export function front(s: Shape) { left(s); corner(s); over(s); right(s); on(s, 0, 0) }
