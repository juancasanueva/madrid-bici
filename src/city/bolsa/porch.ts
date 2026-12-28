/** The porch of the Bolsa: six fluted columns of granite with white leaves on their heads, the name of the house on the beam, over it a low storey with the clock and four white heads, the year it was finished, its arms and the flag; the steps down to the street. */
import { small } from '../../core/small'
import { ancon } from '../armeria/brackets'
import { edged } from '../armeria/walls'
import { arched, cell, hoop } from '../almudena/body'
import { dragged } from '../cibeles/masonry'
import { along, curl, quad, teeth } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { lid, run, slab } from '../espana/mould'
import { lettered } from '../letters'
import { grille } from '../oriente/opera/plan'
import { shaft } from '../prado/museum/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { BASE, bud, carve, COURSE, CREAM, DARK, DEEP, GOLD, GREY, LEDGE, on, PALE, PLAIN, SHADED, STAIR, WHITE, ZINC, type Form } from './plan'
import { ARCH, DOORS, great, WITHIN } from './walls'

/** The columns across, how far they stand before the axes' zero, how thick they are; where their shafts end and the beam begins. */
export const COLUMNS = [-9.85, -5.91, -1.97, 1.97, 5.91, 9.85], ROW = -0.9, R = 0.55, CAP = 10.87, BEAM = 12.2
/** The wall behind them; the beam: half as wide as it is, its front, how far its cornice stands out. */
const WALL = -3.6, HALF = 10.32, FACE = -0.43, OUT = 1.12
/** The steps: half as wide, from the edge of the floor to the street, how many, how high and how deep. */
export const STEPS = { half: 14.6, start: 0.3, many: 17, high: 0.16, deep: 0.34 }
export const NAME = { text: 'BOLSA DE MADRID', v: 13.16, high: 0.5 }, YEAR = 'MDCCCXCIII'
/** The low storey over the beam: half as wide, its front, its cornice, the edge of its parapet; the block with the year. */
const UPPER = { half: 10.2, face: -0.55, eaves: 18.1, top: 18.95 }, BLOCK = { half: 2.3, top: 19.45 }
/** The clock: its middle, how large. */
export const CLOCK = { v: 16.14, r: 0.64 }
export const MAST = { w: -2.4, top: 26.6 }

const BEAMS: Form = [[0, BEAM], [0, 12.44], [0.03, 12.45], [0.03, 12.7], [0.06, 12.71], [0.06, 12.9], [0.12, 12.94], [0.16, 13.02], [0.02, 13.06], [0.02, 13.78], [0.07, 13.82], [0.1, 13.88], [0.1, 14.1], [0.26, 14.13], [0.26, 14.42], [0.98, 14.44], [0.98, 14.62], [1.03, 14.68], [1.1, 14.84], [OUT, LEDGE[1]]]
const CROWN: Form = [[0, 17.3], [0.05, 17.31], [0.05, 17.5], [0.12, 17.56], [0.15, 17.66], [0.48, 17.72], [0.5, 17.9], [0.62, 18], [0.7, UPPER.eaves], [-0.05, 18.14]], EDGE: Form = [[0.05, 18.12], [0.05, 18.32], [-0.03, 18.36], [-0.03, 18.74], [0.06, 18.78], [0.09, 18.9], [0.09, UPPER.top], [-0.4, UPPER.top + 0.02]]

/** The wall behind the columns: five doors behind iron, garlands over them, flat fluted pillars, the windows of the upper floor. */
function inside(s: Shape) {
  on(s, 0, WALL); const { at, r, spring } = DOORS, sides = [-WITHIN, -5.91, -1.97, 1.97, 5.91, WITHIN], k = 0.48
  at.forEach((c, i) => {
    const [a, b] = [sides[i], sides[i + 1]], [p, q] = [Math.max(a + k, c - 1.5), Math.min(b - k, c + 1.5)]
    cell(s, a, b, 0, 5.72, 0, arched(c, r, 0, spring), ARCH.deep, GREY, PLAIN, small ? 6 : 14); hoop(s, c, spring, r, 0, 0.3, 0.12, PLAIN, false, small ? 10 : 18)
    for (const [x0, x1] of [[p, c - r], [c + r, q]]) edged(s, x0, x1, 0, [[0, spring - 0.28], [0.06, spring - 0.26], [0.13, spring - 0.12], [0.14, spring - 0.02], [0, spring]], PLAIN, 0, 0, '')
    quad(s, a, b, 5.72, COURSE[0][1] + 0.02, 0, PALE); edged(s, p, q, 0, [[0, 5.68], [0.08, 5.7], [0.1, 5.8], [0, 5.84]], PALE, 0, 0, ''); carve(s, 'swag', c, 6.25, 0.03, 0.74); ancon(s, c, 5.98, 0.02, 0.84, 0.19, PALE)
    edged(s, p, q, 0, COURSE, PALE, 0, 0, ''); great(s, c, a, b, own(590, i), 'bare')
    // The gates stand open by day: two leaves folded back into the wall.
    for (const e of [-1, 1]) grille(s, e < 0 ? c - r : c + r - 0.36, e < 0 ? c - r + 0.36 : c + r, 0.03, spring - 0.1, -0.55, 0.12)
  })
  for (const u of COLUMNS) {
    s.box(u - k * 1.35, 0, 0, u + k * 1.35, 0.2, 0.4, PLAIN, 'kb').box(u - k * 1.24, 0.2, 0, u + k * 1.24, 0.42, 0.34, PALE, 'k').box(u - k * 1.1, 0.42, 0, u + k * 1.1, 0.58, 0.27, PALE, 'k').box(u - k, 0.58, 0, u + k, CAP, 0.2, PLAIN, 'ktb')
    if (!small) for (let i = 0; i < 7; i++) { const c = u + (i - 3) * 0.128; quad(s, c - 0.042, c + 0.042, 0.8, CAP - 0.16, 0.202, DARK_) }
    carve(s, 'corinth', u, CAP, -0.2, 1.18)
  }
}
/** The ground of the white heads, in the shade of a hundred years. */
const SHIELD = { ...WHITE, tone: WHITE.tone.map((v) => v * 0.52) }, DARK_ = { ...PLAIN, tone: PLAIN.tone.map((v) => v * 0.72) }

/** The beam on the columns with the ceiling behind it in sunk fields. */
function beam(s: Shape) {
  on(s, 0, 0); const line: Spot[] = [[-HALF, WALL], [-HALF, FACE], [HALF, FACE], [HALF, WALL]], back = FACE - 0.94, top = 13.05
  run(s, line, BEAMS, PALE, false); lid(s, [[-HALF - OUT, WALL], [-HALF - OUT, FACE + OUT], [HALF + OUT, FACE + OUT], [HALF + OUT, WALL]], LEDGE[1] - 0.005, ZINC)
  s.flat([[-HALF, BEAM, back], [HALF, BEAM, back], [HALF, BEAM, FACE], [-HALF, BEAM, FACE]], PALE).flat([[HALF, BEAM, back], [-HALF, BEAM, back], [-HALF, top, back], [HALF, top, back]], PALE).flat([[-HALF, top, WALL], [HALF, top, WALL], [HALF, top, back], [-HALF, top, back]], SHADED)
  for (const u of COLUMNS) s.box(u - 0.47, BEAM, WALL, u + 0.47, top, back, PALE, 'ktf')
  if (!small) for (const c of DOORS.at) for (const [d, v, what] of [[0, 12.78, PALE], [0.34, 12.92, SHADED]] as const) {
    const [u0, u1, w0, w1] = [c - 1.5 + d, c + 1.5 - d, WALL + d * 0.7, back - d * 0.7], k = 0.2
    for (const [p, q, y, z] of [[u0, u1, w0, w0 + k], [u0, u1, w1 - k, w1], [u0, u0 + k, w0 + k, w1 - k], [u1 - k, u1, w0 + k, w1 - k]]) s.box(p, v, y, q, top, z, what, 't'); if (d) s.lathe([[0.02, 12.86], [0.14, 12.9], [0.24, 12.94], [0.24, 13], [0.08, 13.04]], 8, PALE, c, (WALL + back) / 2)
  }
  // Teeth and curls under the cornice, on all three sides.
  const under = (n: number) => { teeth(s, -0.08, n + 0.08, 13.92, 14.08, 0.09, 0.22, 0.2, PALE); along(-0.12, n + 0.12, 0.62, (u) => curl(s, u, 14.42, 0.24, 0.64, 0.26, 0.24, PALE)) }
  on(s, -HALF, FACE); under(HALF * 2); on(s, HALF, FACE, 1); under(FACE - WALL - 0.55); on(s, -HALF, WALL + 0.55, 3); under(FACE - WALL - 0.55)
  on(s, 0, 0); lettered(s, NAME.text, 0, NAME.v, FACE + 0.02, NAME.high, 0.05, 0.72, GOLD)
}

/** The numbers of the dial, each made of strokes: a, b, c, d run from a, b at its foot to c, d at its head. */
const STROKES: Record<string, [wide: number, strokes: number[][]]> = { I: [0.34, [[0.17, 0, 0.17, 1]]], V: [0.6, [[0.3, 0, 0.06, 1], [0.3, 0, 0.54, 1]]], X: [0.6, [[0.06, 0, 0.54, 1], [0.54, 0, 0.06, 1]]] }
const HOURS = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
function clock(s: Shape, f: number) {
  const { v, r } = CLOCK, n = small ? 16 : 32, ink = DARK, on = (a: number, d: number, z: number): P3 => [Math.sin(a) * d, v + Math.cos(a) * d, f + z], disc = (d: number, z: number, what = WHITE) => s.flat(Array.from({ length: n }, (_, i) => on(-(i / n) * Math.PI * 2, d, z)), what)
  hoop(s, 0, v, r, f, 0.13, 0.13, PALE); disc(r, 0.03)
  for (let i = 0; i < 60; i++) if (!small || !(i % 5)) { const a = (i / 60) * Math.PI * 2, k = i % 5 ? 0.004 : 0.012, x = Math.cos(a) * k, y = -Math.sin(a) * k, p = on(a, r * 0.9, 0.036), q = on(a, r * 0.97, 0.036); s.flat([[p[0] - x, p[1] - y, p[2]], [p[0] + x, p[1] + y, p[2]], [q[0] + x, q[1] + y, q[2]], [q[0] - x, q[1] - y, q[2]]], ink, true) }
  HOURS.forEach((text, h) => {
    const a = (h / 12) * Math.PI * 2, high = r * 0.23, wide = [...text].reduce((m, c) => m + STROKES[c][0], 0); let x = -wide / 2
    const at = (p: number, q: number): P3 => { const d = r * 0.63 + q * high, e = p * high * 0.8; return [Math.sin(a) * d + Math.cos(a) * e, v + Math.cos(a) * d - Math.sin(a) * e, f + 0.036] }
    for (const c of text) { for (const [x0, y0, x1, y1] of STROKES[c][1]) s.flat([at(x + x0 - 0.06, y0), at(x + x0 + 0.06, y0), at(x + x1 + 0.06, y1), at(x + x1 - 0.06, y1)], ink, true); x += STROKES[c][0] }
  })
  // Twenty past seven, as on the clock of the palace.
  for (const [a, long, wide] of [[(4 / 12) * Math.PI * 2, 0.86, 0.02], [(7.33 / 12) * Math.PI * 2, 0.56, 0.028]] as const) { const x = Math.cos(a) * wide, y = -Math.sin(a) * wide, tail = on(a, -r * 0.16, 0.05), m = on(a, r * long * 0.7, 0.05), tip = on(a, r * long, 0.05); s.flat([[tail[0] - x, tail[1] - y, tail[2]], [tail[0] + x, tail[1] + y, tail[2]], [m[0] + x, m[1] + y, m[2]], tip, [m[0] - x, m[1] - y, m[2]]], ink, true) }
  // Rays like open fans on both sides of its foot, a leaf over them.
  if (!small) for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const a = Math.PI * (0.02 - i * 0.065), d = r + 0.17, p = (k: number, z: number, t = 0): P3 => [e * (Math.cos(a + t) * k), v + Math.sin(a + t) * k * 0.94, f + z]; s.tube([p(d, 0.02), p(d + 0.24, 0.05), p(d + 0.44, 0.02)], [0.02, 0.05, 0.03], PALE, 4) }
  for (const e of [-1, 1]) s.tube([[e * 0.5, v + 0.66, f + 0.03], [e * 0.78, v + 0.72, f + 0.07], [e * 0.98, v + 0.54, f + 0.06], [e * 0.86, v + 0.4, f + 0.05]], [0.03, 0.07, 0.06, 0.02], PALE, 5)
}
/** Heads in profile, as large as a round of one metre: one looks to the left under a winged helmet, one has its hair tied up. */
const FACE_: Spot[] = [[0.42, -0.78], [0.3, -0.5], [0.4, -0.3], [0.38, -0.12], [0.5, 0.05], [0.54, 0.3], [0.42, 0.58], [0.15, 0.74], [-0.15, 0.72], [-0.42, 0.52], [-0.52, 0.34], [-0.42, 0.29], [-0.43, 0.2], [-0.58, 0], [-0.44, -0.06], [-0.43, -0.12], [-0.47, -0.18], [-0.4, -0.24], [-0.42, -0.36], [-0.28, -0.46], [-0.06, -0.5], [-0.1, -0.78]]
const HAIR: Spot[] = [[0.42, -0.78], [0.24, -0.5], [0.3, -0.16], [0.56, -0.14], [0.74, 0.04], [0.66, 0.26], [0.5, 0.3], [0.42, 0.52], [0.18, 0.68], [-0.12, 0.66], [-0.34, 0.5], [-0.42, 0.3], [-0.43, 0.2], [-0.56, 0], [-0.44, -0.06], [-0.43, -0.12], [-0.47, -0.18], [-0.4, -0.24], [-0.42, -0.36], [-0.28, -0.46], [-0.06, -0.5], [-0.14, -0.78]]
function head(s: Shape, c: number, v: number, w: number, k: number, helmet: boolean, way: 1 | -1) {
  const at = (line: Spot[]) => line.map(([x, y]): Spot => [c + x * k * way, v + y * k]), line = at(helmet ? FACE_ : HAIR); slab(s, line, w, w + 0.035, WHITE, false, 'k')
  if (small) return
  // Fuller towards the middle, with an ear, a brow and what it wears.
  slab(s, line.map(([x, y]): Spot => [c + (x - c) * 0.84 + 0.02 * way, v + (y - v) * 0.88]), w + 0.03, w + 0.06, WHITE, false, 'k')
  const p = (x: number, y: number, z: number): P3 => [c + x * k * way, v + y * k, w + z]
  s.tube([p(-0.4, 0.2, 0.05), p(-0.28, 0.23, 0.065), p(-0.16, 0.17, 0.06)], 0.014, WHITE, 4).tube([p(0.1, 0.1, 0.06), p(0.18, 0.02, 0.075), p(0.12, -0.1, 0.06)], 0.02, WHITE, 5)
  if (helmet) { s.tube([p(-0.54, 0.33, 0.05), p(-0.2, 0.3, 0.075), p(0.16, 0.2, 0.075), p(0.48, 0.06, 0.05)], 0.02, WHITE, 4); for (const i of [0, 1, 2, 3]) s.tube([p(0.02 + i * 0.05, 0.3 - i * 0.03, 0.07), p(0.2 + i * 0.08, 0.52 - i * 0.08, 0.085), p(0.42 + i * 0.1, 0.72 - i * 0.16, 0.05)], [0.03, 0.034, 0.012], WHITE, 4) }
  else for (const i of [0, 1, 2, 3, 4]) s.tube([p(-0.36 + i * 0.05, 0.36 + i * 0.07, 0.055), p(-0.02 + i * 0.05, 0.3 + i * 0.08, 0.08), p(0.34 + i * 0.03, 0.06 + i * 0.09, 0.065), p(0.62, 0.02 + i * 0.05, 0.05)], 0.022, WHITE, 4)
}
/** Two scrolls one over the other, on one side of a round shield. */
function scroll(s: Shape, c: number, v: number, w: number, e: number) {
  if (small) return
  const roll = (y: number, r: number, from: number, turns: number): P3[] => Array.from({ length: 10 }, (_, i): P3 => { const t = i / 9, a = from + turns * t * Math.PI * 2, d = r * (1 - t * 0.78); return [c + e * Math.cos(a) * d, v + y + Math.sin(a) * d, w + 0.02 + 0.03 * Math.sin(t * Math.PI)] })
  for (const k of [-1, 1]) { s.tube([[c - e * 0.1, v, w + 0.02], [c + e * 0.1, v + k * 0.12, w + 0.05], ...roll(k * 0.36, 0.2, -k * 0.6, k * 1.2)], 0.03, PALE, 4); s.tube([[c + e * 0.12, v + k * 0.62, w + 0.02], [c - e * 0.02, v + k * 0.68, w + 0.05], [c - e * 0.16, v + k * 0.6, w + 0.02]], [0.02, 0.045, 0.012], PALE, 4) }
  s.lathe([[0.001, -0.05], [0.06, 0], [0.001, 0.05]].map(([r, y]) => [r, v + y] as const), 6, PALE, c - e * 0.1, w + 0.02)
}
/** The low storey over the beam. */
function upper(s: Shape) {
  on(s, 0, 0); const { half, face, eaves, top } = UPPER, line: Spot[] = [[-half, WALL], [-half, face], [half, face], [half, WALL]], fields = [-7.88, -3.94, 0, 3.94, 7.88]
  run(s, line, [[0.12, LEDGE[1] - 0.02], [0.12, 15.1], [0.04, 15.16], [0, 15.18], [0, 17.32]], CREAM, false); run(s, line, CROWN, PALE, false); run(s, line, EDGE, PALE, false); lid(s, [[-half + 0.3, WALL - 1], [-half + 0.3, face - 0.3], [half - 0.3, face - 0.3], [half - 0.3, WALL - 1]], eaves + 0.3, ZINC)
  s.box(-half, eaves - 0.6, WALL - 1.2, half, top, WALL - 0.8, SHADED, 'b')
  for (const u of COLUMNS) { s.box(u - 0.44, 15.02, face, u + 0.44, 17.3, face + 0.1, PALE, 'kbt').box(u - 0.5, 15.02, face, u + 0.5, 15.26, face + 0.17, PALE, 'kb'); ancon(s, u, 17.34, face + 0.08, 0.78, 0.24, PALE) }
  fields.forEach((c, i) => {
    const a = c - 1.36, b = c + 1.36, v0 = 15.36, v1 = 17.04, frame: Form = small ? [[0, face], [0, face + 0.06], [0.09, face + 0.06], [0.09, face]] : [[0, face], [0.02, face + 0.06], [0.07, face + 0.07], [0.11, face]]
    dragged(s, [[a, v0], [a, v1], [b, v1], [b, v0], [a, v0]], frame, PALE, false)
    if (i === 2) return clock(s, face + 0.01)
    // A white head on a round shield between scrolls.
    const n = small ? 14 : 28, r = 0.68; hoop(s, c, 16.2, r, face, 0.07, 0.09, PALE); s.flat(Array.from({ length: n }, (_, k): P3 => { const t = (k / n) * Math.PI * 2; return [c + Math.cos(t) * r, 16.2 + Math.sin(t) * r, face + 0.05] }), SHIELD)
    head(s, c, 16.2, face + 0.05, r * 0.92, i === 0 || i === 4, i < 2 ? 1 : -1); for (const e of [-1, 1]) scroll(s, c + e * 1.02, 16.2, face, e)
  })
  for (const u of [-9.75, -6.2, 6.2, 9.75]) { s.box(u - 0.4, eaves + 0.02, face - 0.5, u + 0.4, top + 0.12, face + 0.14, PALE, 'b'); on(s, u, face); bud(s, 0, -0.18, top + 0.1, 1.05); on(s, 0, 0) }
  // The year, and the arms with the pole of the flag behind them.
  const b = BLOCK, f = face + 0.1; s.box(-b.half, eaves + 0.02, face - 0.8, b.half, b.top, f, PALE, 'b')
  edged(s, -b.half, b.half, f, [[0, b.top - 0.3], [0.07, b.top - 0.24], [0.1, b.top - 0.1], [0.16, b.top - 0.04], [0.16, b.top], [-0.9, b.top + 0.02]], PALE); for (const e of [-1, 1]) s.box(e * 2 - 0.3, eaves + 0.02, f, e * 2 + 0.3, b.top - 0.28, f + 0.08, PALE, 'kb')
  lettered(s, YEAR, 0, 18.56, f, 0.3, 0.03, 0.34, GOLD); carve(s, 'wealth', 0, b.top, face - 0.32, 0.46)
  s.lathe([[0.1, 17.8], [0.085, 21], [0.05, MAST.top], [0.1, MAST.top + 0.06], [0.001, MAST.top + 0.22]], 6, WHITE, 0, MAST.w)
}

/** The steps, as wide as the porch and the first arch on either side; to the south the street rises and swallows the lowest. */
function stairs(s: Shape, ground: (u: number, w: number) => number) {
  const { half, start, many, high, deep } = STEPS, end = start + (many - 1) * deep; on(s, 0, 0)
  s.flat([[-half, 0, start], [half, 0, start], [half, 0, WALL], [-half, 0, WALL]], STAIR)
  for (let i = 0; i < many; i++) {
    const v = -i * high, w = start + i * deep, last = i + 1 === many, foot = v - high - (last ? 1.4 : 0)
    s.flat([[-half, foot, w], [half, foot, w], [half, v, w], [-half, v, w]], STAIR); if (!last) s.flat([[-half, foot, w + deep], [half, foot, w + deep], [half, foot, w], [-half, foot, w]], STAIR)
  }
  // Their ends, a cheek of granite in steps on either side.
  const low = Math.min(ground(-half, end), ground(half, end)) - BASE - DEEP, side: Spot[] = [[WALL, low], [end + 0.12, low], ...Array.from({ length: many }, (_, k): Spot[] => { const i = many - 1 - k; return [[start + i * deep + 0.12, -(i + 1) * high + 0.16], [start + i * deep + 0.12, -i * high + 0.16]] }).flat(), [WALL, 0.16]]
  for (const e of [-1, 1]) slab(s, side, e > 0 ? half : -half - 0.4, e > 0 ? half + 0.4 : -half, PLAIN, true)
}

export function porch(s: Shape, ground: (u: number, w: number) => number) {
  stairs(s, ground); inside(s); on(s, 0, 0)
  for (const u of COLUMNS) { shaft(s, u, ROW, 0, CAP, R, small ? 12 : 22, PALE, PLAIN, 24); carve(s, 'corinth', u, CAP, ROW, 1.18) }
  beam(s); upper(s)
}
