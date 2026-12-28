/** The porch of the Congreso: six fluted columns with leaves on their heads, a ceiling in sunk fields, the marble with the name, the pediment, and the steps down to the street between the pedestals of the lions. */
import { small } from '../../core/small'
import { lid, run } from '../espana/mould'
import { lettered } from '../letters'
import { ledge } from '../oriente/opera/plan'
import { edged } from '../armeria/walls'
import { shaft } from '../prado/museum/plan'
import type { P3, Paint, Shape } from '../shape'
import type { Spot } from '../thing'
import { door, DOOR } from './doors'
import { along, BASE, carve, curl, EAST, EAVES, GREY, JOINT, MARBLE, on, PALE, PLAIN, quad, SHADED, SIDES, SOUTH, STAIR, STEP, STRING, teeth, WEST, ZINC, SEAM, type Form } from './plan'
import { attic, stretch } from './walls'

/** The columns across, how far they stand before the axes' zero, how thick they are; where their shafts end and the beam begins. */
export const COLUMNS = [-8.33, -5, -1.66, 1.66, 5, 8.33], ROW = 0.1, R = 0.4, CAP = 6.53, BEAM = 7.5
/** The wall behind them, as far as the plain bays; the beam: half as wide as it is, its front. */
const WALL = SIDES.front - STEP, BAY = 9.6, BLOCK = 14.6, HALF = 8.75, FRONT = 0.48, OUT = 1.06
/** The steps: from the edge of the floor to the street, how many, how high and how deep; the pedestals beside them, from and to. */
export const STEPS = { half: 7.25, start: 0.95, many: 14, high: 0.16, deep: 0.3, end: 0.95 + 13 * 0.3 }, PEDESTAL = { from: 7.25, to: 9.45, front: 4.72 }
/** The name on its slab of marble: its foot, how high its letters are, the face of the slab. */
export const NAME = { text: 'CONGRESO DE LOS DIPUTADOS', v: 8.02, high: 0.41, w: FRONT + 0.13 }
/** The pediment: its point, how much it falls to a metre, the wall of its field. */
export const PEDIMENT = { apex: 13.15, fall: 0.367, field: 0.28 }
/** The pole behind it. */
export const MAST = { w: -9.5, top: 20.4 }

const ENTABLATURE: Form = [[0, BEAM], [0, 7.65], [0.03, 7.66], [0.03, 7.83], [0.06, 7.84], [0.06, 7.98], [0.13, 8.04], [0.02, 8.07], [0.02, 8.58], [0.08, 8.62], [0.1, 8.7], [0.1, 8.86], [0.24, 8.9], [0.24, 9.1], [0.92, 9.13], [0.92, 9.3], [0.98, 9.36], [1.04, 9.46], [OUT, EAVES[1]]]
/** The leaning cornices: how far across, from their lower edge, and how far out. */
const RAKE: Form = [[0, PEDIMENT.field], [0.02, PEDIMENT.field + 0.07], [0.1, PEDIMENT.field + 0.1], [0.12, PEDIMENT.field + 0.16], [0.26, PEDIMENT.field + 0.2], [0.3, PEDIMENT.field + 0.3], [0.46, PEDIMENT.field + 0.3], [0.48, FRONT + 0.92], [0.64, FRONT + 0.92], [0.68, FRONT + 0.98], [0.78, FRONT + 1.04], [0.82, FRONT + OUT]], HIGH = 0.82

/** Fields sunk into the ceiling between the beams, each a frame within a frame. */
function coffers(s: Shape) {
  const top = 8.2, back = WALL, front = FRONT - 0.76
  s.flat([[-HALF, top, back], [HALF, top, back], [HALF, top, front], [-HALF, top, front]], SHADED)
  s.flat([[HALF, BEAM, front], [-HALF, BEAM, front], [-HALF, top, front], [HALF, top, front]], PALE).flat([[-HALF, BEAM, front], [HALF, BEAM, front], [HALF, BEAM, FRONT], [-HALF, BEAM, FRONT]], PALE)
  for (const u of COLUMNS) { const k = Math.abs(u) > 8 ? 0.42 : 0.33; s.box(u - k, BEAM, back, u + k, top, front, PALE, 'ktf'); quad(s, u - k, u + k, BEAM, top, back + 0.005, PALE) }
  if (small) return
  for (let i = 0; i + 1 < COLUMNS.length; i++) {
    const a = COLUMNS[i] + (i ? 0.33 : 0.42), b = COLUMNS[i + 1] - (i < 4 ? 0.33 : 0.42)
    for (const [d, v, what] of [[0, 7.98, PALE], [0.3, 8.08, PALE], [0.62, 8.14, JOINT]] as const) {
      const [u0, u1, w0, w1] = [a + d, b - d, back + d * 0.8, front - d * 0.8], k = d ? 0.16 : 0.2
      for (const [p, q, y, z] of [[u0, u1, w0, w0 + k], [u0, u1, w1 - k, w1], [u0, u0 + k, w0 + k, w1 - k], [u1 - k, u1, w0 + k, w1 - k]]) s.box(p, v, y, q, top, z, what, 't')
    }
    // A flower in the middle of each.
    const c = (a + b) / 2, m = (back + front) / 2; s.lathe([[0.02, 8.06], [0.1, 8.1], [0.17, 8.12], [0.17, 8.16], [0.06, 8.2]], 8, PALE, c, m)
  }
}

/** The wall behind the columns: four flat fluted pillars, the string course between them, the door. */
function inside(s: Shape) {
  on(s, 0, WALL, SOUTH); const { half, top } = DOOR
  for (const [a, b] of [[-BAY, -half], [half, BAY]]) quad(s, a, b, -0.1, EAVES[1], 0, GREY)
  quad(s, -half, half, top, EAVES[1], 0, GREY); door(s)
  const at = [-8.33, -5, 5, 8.33], k = 0.36
  for (const [a, b] of [[-BAY, at[0] - k], [at[0] + k, at[1] - k], [at[1] + k, -1.95], [1.95, at[2] - k], [at[2] + k, at[3] - k], [at[3] + k, BAY]]) edged(s, a, b, 0, [[0, STRING[0] + 0.1], [0.05, STRING[0] + 0.12], [0.05, STRING[0] + 0.34], [0.12, STRING[0] + 0.42], [0.14, STRING[1] - 0.08], [0, STRING[1]]], PALE, 0, 0, '')
  for (const u of at) {
    s.box(u - k * 1.35, 0, 0, u + k * 1.35, 0.14, 0.34, PALE, 'kb').box(u - k * 1.28, 0.14, 0, u + k * 1.28, 0.26, 0.31, PALE, 'k').box(u - k * 1.12, 0.26, 0, u + k * 1.12, 0.38, 0.24, PALE, 'k')
    s.box(u - k, 0.38, 0, u + k, CAP, 0.17, PLAIN, 'ktb'); if (!small) for (let i = 0; i < 7; i++) { const c = u + (i - 3) * 0.096; s.flat([[c - 0.03, 0.55, 0.172], [c + 0.03, 0.55, 0.172], [c + 0.03, CAP - 0.12, 0.172], [c - 0.03, CAP - 0.12, 0.172]], SHADED) }
    carve(s, 'corinth', u, CAP, -0.14, 0.86)
  }
}

/** A strip of a leaning cornice, cut off level where it meets the lying one. */
function rake(s: Shape, [o0, w0]: readonly [number, number], [o1, w1]: readonly [number, number], what: Paint) {
  const { apex, fall } = PEDIMENT, k = Math.hypot(1, fall), foot = EAVES[1], peak = (o: number) => apex - (HIGH - o) * k, end = (o: number) => (peak(o) - foot) / fall
  s.flat([[-end(o0), foot, w0], [0, peak(o0), w0], [0, peak(o1), w1], [-end(o1), foot, w1]], what).flat([[0, peak(o0), w0], [end(o0), foot, w0], [end(o1), foot, w1], [0, peak(o1), w1]], what)
}
function pediment(s: Shape) {
  const { apex, fall, field } = PEDIMENT, k = Math.hypot(1, fall), foot = EAVES[1], inner = apex - HIGH * k, ends = (inner - foot) / fall, [c, n] = [1 / k, fall / k]
  on(s, 0, 0, SOUTH)
  s.flat([[-ends, foot, field], [ends, foot, field], [0, inner, field]], MARBLE); s.flat([[-HALF - OUT, foot, FRONT + OUT], [HALF + OUT, foot, FRONT + OUT], [HALF + OUT, foot, field], [-HALF - OUT, foot, field]], PALE)
  for (let i = 0; i + 1 < RAKE.length; i++) rake(s, RAKE[i], RAKE[i + 1], PALE)
  // Blocks that carry the ledge, and small teeth under them, square to the slope.
  const place = (e: number, d: number, o: number, w: number): P3 => [e * (d * c - n * (HIGH - o)), apex - d * n - c * (HIGH - o), w], from = (o: number) => (n * (HIGH - o)) / c, to = (o: number) => (apex - foot - c * (HIGH - o)) / n
  for (const e of [-1, 1]) {
    const up: P3 = [e * n, c, 0]
    along(from(0.39) + 0.03, to(0.39) - 0.2, 0.43, (d) => s.bar(place(e, d, 0.39, field + 0.28), place(e, d, 0.39, FRONT + 0.8), 0.2, 0.15, PALE, up, true)); if (!small) along(from(0.19), to(0.19) - 0.15, 0.2, (d) => s.bar(place(e, d, 0.19, field + 0.15), place(e, d, 0.19, field + 0.27), 0.12, 0.12, PALE, up, true))
  }
  // The roof of zinc behind it, as far as the ridge of the house.
  const end = HALF + OUT, back = -9
  for (const e of [-1, 1]) {
    const roof: P3[] = [[0, apex, FRONT + OUT], [e * end, foot, FRONT + OUT], [e * end, foot, back], [0, apex, back]]; s.flat(e < 0 ? roof : roof.reverse(), ZINC)
    if (!small) along(0.3, end - 0.2, 0.62, (u) => s.bar([e * u, apex - u * fall + 0.02, FRONT + OUT - 0.02], [e * u, apex - u * fall + 0.02, back], 0.04, 0.05, SEAM))
  }
  s.flat([[end, foot, back], [-end, foot, back], [0, apex, back]], ZINC); s.lathe([[0.16, apex - 0.05], [0.12, apex + 0.12], [0.2, apex + 0.2], [0.17, apex + 0.34], [0.02, apex + 0.44]], 8, ZINC, 0, FRONT + OUT - 0.25)
  s.lathe([[0.1, 11], [0.05, MAST.top], [0.09, MAST.top + 0.05], [0.001, MAST.top + 0.2]], 6, ZINC, 0, MAST.w)
}

/** The steps and their cheeks, the floor of the porch, the pedestals. */
function stairs(s: Shape, ground: (u: number, w: number) => number) {
  const { half, start, many, high, deep } = STEPS, { from, to, front } = PEDESTAL, low = (u: number, w: number) => ground(u, w) - BASE - 0.6
  on(s, 0, 0, SOUTH); s.flat([[-to, 0, start], [to, 0, start], [to, 0, WALL], [-to, 0, WALL]], STAIR)
  for (let i = 0; i < many; i++) {
    const v = -i * high, w = start + i * deep, last = i + 1 === many
    s.flat([[-half, v - high - (last ? 1 : 0), w], [half, v - high - (last ? 1 : 0), w], [half, v, w], [-half, v, w]], STAIR); if (!last) s.flat([[-half, v - high, w + deep], [half, v - high, w + deep], [half, v - high, w], [-half, v - high, w]], STAIR)
  }
  const slab: Form = [[0, -0.34], [0.05, -0.32], [0.07, -0.24], [0.13, -0.2], [0.14, -0.05], [0.12, 0]]
  for (const e of [-1, 1]) {
    // The pedestal, and the side of the porch behind it.
    const [a, b] = e > 0 ? [from, to] : [-to, -from], v = low(e * to, front), ring: Spot[] = [[a, front], [b, front], [b, start - 0.02], [a, start - 0.02]]
    s.box(a, v, start, b, -0.3, front, GREY, 'ktb'); run(s, ring, slab, PALE); lid(s, [[a - 0.12, front + 0.12], [b + 0.12, front + 0.12], [b + 0.12, start], [a - 0.12, start]], 0.001, STAIR)
    on(s, e * (to - 0.35), e > 0 ? start : WALL, e > 0 ? EAST : WEST); quad(s, 0, start - WALL, v, 0, 0, GREY); edged(s, 0, start - WALL, 0, [[0, -0.36], [0.07, -0.3], [0.07, -0.08], [0, 0]], PALE, 0, 0, ''); on(s, 0, 0, SOUTH)
    // And the foot of the wall between it and the bay beside.
    const [c, d] = e > 0 ? [to - 0.4, BAY] : [-BAY, 0.4 - to]; quad(s, c, d, low(e * BAY, 0), 0.02, WALL, GREY); edged(s, c, d, WALL, [[0, -0.36], [0.07, -0.3], [0.07, -0.08], [0, 0]], PALE, 0, 0, '')
  }
}

export function porch(s: Shape, ground: (u: number, w: number) => number) {
  // The plain bays to both sides, and the wall between them over the ceiling.
  for (const a of [-BLOCK, BAY]) { on(s, a, WALL, SOUTH); stretch(s, { long: BLOCK - BAY, l: 0, r: 0, bays: [(BLOCK - BAY) / 2], of: 'plain', seed: a > 0 ? 742 : 738, ground: (d) => ground(a + d, WALL + 1) - BASE }) }
  on(s, -BAY, WALL, SOUTH); attic(s, { long: BAY * 2, l: 0, r: 0, bays: [], of: 'plain', seed: 0, ground: () => 0 })
  stairs(s, ground); let mark = s.corners
  inside(s); on(s, 0, 0, SOUTH)
  for (const u of COLUMNS) { shaft(s, u, ROW, 0, CAP, R, small ? 12 : 20, PALE, PLAIN, 22); carve(s, 'corinth', u, CAP, ROW, 0.86) }
  coffers(s); ledge(s, mark, BASE, -2.2); mark = s.corners
  // The beam goes round three sides, its cornice on blocks.
  const line: Spot[] = [[-HALF, WALL], [-HALF, FRONT], [HALF, FRONT], [HALF, WALL]]; run(s, line, ENTABLATURE, PALE, false); lid(s, [[-HALF - OUT, WALL], [-HALF - OUT, FRONT + 0.1], [HALF + OUT, FRONT + 0.1], [HALF + OUT, WALL]], EAVES[1] - 0.005, ZINC)
  const under = (n: number) => { teeth(s, -0.08, n + 0.08, 8.71, 8.84, 0.09, 0.2, 0.2); along(-0.1, n + 0.1, 0.43, (u) => curl(s, u, 9.12, 0.2, 0.6, 0.2, 0.23)) }
  on(s, -HALF, FRONT, SOUTH); under(HALF * 2); on(s, HALF, FRONT, EAST); under(FRONT - WALL - 0.3); on(s, -HALF, WALL + 0.3, WEST); under(FRONT - WALL - 0.3)
  // The marble with the name.
  on(s, 0, 0, SOUTH); s.box(-5.15, 7.72, FRONT, 5.15, 8.74, FRONT + 0.1, PALE, 'k').box(-5.05, 7.8, FRONT + 0.1, 5.05, 8.66, NAME.w, MARBLE, 'k'); lettered(s, NAME.text, 0, NAME.v, NAME.w, NAME.high, 0.045, 0.2)
  pediment(s); ledge(s, mark, BASE, 7)
  // The relief, and the lions on their pedestals, each with a paw on a ball to the outside.
  on(s, 0, 0, SOUTH); carve(s, 'cortes', 0, EAVES[1] + 0.01, PEDIMENT.field)
  for (const e of [-1, 1]) carve(s, e > 0 ? 'leon_a' : 'leon_b', e * (PEDESTAL.from + PEDESTAL.to) / 2, 0.17, 3.42)
}
