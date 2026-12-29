/** The long front of the Hospicio on the Calle de Fuencarral: red plaster over a plinth of granite, windows in frames of toothed stones, cages of iron below and balconies above, the arms of the king over every one of them; two side doors under balconies of stone. */
import { low as bow, dragged } from '../cibeles/masonry'
import { bracket, railing } from '../espana/houses/plan'
import { run, slab } from '../espana/mould'
import { framed } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { studded } from '../villa/brickwork'
import { BODY, MIDDLE } from './places'
import { along, both, carve, DARK, FLOOR, IRON, joints, LOWER, OAK, on, PIPE, plain, PLAIN, PLINTH, small, STONE, TOP, UPPER, WALL, window } from './plan'

/** Middles of its windows to both sides of the portal; which of the bays has a door. */
export const RIGHT = [11, 15.7, 20.4, 25.1, 29.8, 34.4], LEFT = [-3.1, -7.6, -12.2, -17, -21.5, -26, -30.5, -34.7], DOORS = [25.1, -17] as const
export const HALF = 0.98
/** Pipes that bring the rain down; how far to each side the portal takes up the wall. */
const PIPES = [-6.2, -15, -24.5, -33.2, 12.8, 22.6, 32.1]
export const TAKEN = 4.7
const VIOLET = paint([0.075, 0.05, 0.16], 'cloth', { rough: 0.85 }), LETTER = paint([0.6, 0.6, 0.62], 'plain', { rough: 0.8 })
const [FROM, TO] = [BODY[0][0], BODY[1][0]]
export const door = (c: number) => (DOORS as readonly number[]).includes(c)

/** Stones round an opening, long and short by turns. */
function toothed(s: Shape, [a, b, c, d]: number[], lintel = 0.52) {
  if (small) { framed(s, [a, b, c, d], 0, 0.46, 0.045, STONE); return }
  const n = Math.round((d - c) / 0.44), h = (d - c) / n; for (let i = 0; i < n; i++) { const wide = i % 2 ? 0.66 : 0.4, v = c + i * h; s.box(a - wide, v, 0, a, v + h - 0.012, 0.045, STONE, 'kr').box(b, v, 0, b + wide, v + h - 0.012, 0.045, STONE, 'kl') }
  s.box(a - 0.52, d, 0, b + 0.52, d + lintel, 0.05, STONE, 'k')
}
/** A cage of iron that stands out before a window. */
function cage(s: Shape, [a, b, c, d]: number[]) {
  const o = 0.3, [x0, x1, y0, y1] = [a - 0.12, b + 0.12, c - 0.1, d + 0.12]; along(x0, x1, 0.15, (u) => s.box(u - 0.012, y0, o - 0.012, u + 0.012, y1, o + 0.012, IRON, 'tb')); s.box(x0 - 0.05, y0 - 0.06, 0, x1 + 0.05, y0, o + 0.05, IRON, 'k')
  for (const q of small ? [0.5, 1] : [0.2, 0.4, 0.6, 0.8, 1]) { const v = y0 + (y1 - y0) * q; s.box(x0, v - 0.018, 0, x1, v + 0.018, o + 0.018, IRON, 'k') }
  for (const u of [x0, x1]) for (const w of small ? [o] : [0.1, 0.2, o]) s.box(u - 0.013, y0, w - 0.013, u + 0.013, y1, w + 0.013, IRON, 'tb')
}
/** A balcony of iron on braces, a ball on each corner. */
function balcony(s: Shape, c: number, half: number, v: number, out = 0.62) {
  s.box(c - half, v - 0.09, 0, c + half, v, out, IRON, 'k'); for (const e of [-1, 0, 1]) if (e || !small) s.tube([[c + e * (half - 0.15), v - 0.62, 0.01], [c + e * (half - 0.15), v - 0.5, 0.16], [c + e * (half - 0.15), v - 0.3, 0.2], [c + e * (half - 0.15), v - 0.09, out - 0.08]], 0.02, IRON, 4)
  railing(s, [[c - half, 0], [c - half, out - 0.03], [c + half, out - 0.03], [c + half, 0]], v, 1, small ? 0.26 : 0.14); both((e) => s.lathe([[0.03, v + 0.98], [0.02, v + 1.04], [0.045, v + 1.09], [0.03, v + 1.14], [0, v + 1.15]], 6, IRON, c + e * half, out - 0.03))
}
/** What every bay has but those of the doors. */
function bay(s: Shape, c: number, i: number) {
  const low = [c - HALF, c + HALF, ...LOWER], high = [c - HALF, c + HALF, ...UPPER]; toothed(s, low); toothed(s, high); window(s, low, 10 + i * 3); window(s, high, 11 + i * 3); cage(s, low); balcony(s, c, 1.42, UPPER[0]); carve(s, 'blazon', c, 9.44, 0.02)
  s.box(c - 0.62, 0.22, 0.02, c + 0.62, 0.72, 0.075, DARK, 'k'); along(c - 0.6, c + 0.6, 0.12, (u) => s.box(u - 0.012, 0.22, 0.075, u + 0.012, 0.72, 0.1, IRON, 'ktb'))
}
/** A door between stones that stand out in steps, a balcony of stone on four curls over it, a window under a shell with the arms in its middle, a small spire to each side. */
function gate(s: Shape, c: number, i: number) {
  const hole = [c - 0.98, c + 0.98, -0.6, 3.5]; studded(s, [hole[0], hole[1], 0.05, 3.5], -0.4, OAK); s.box(hole[0], -0.6, -0.5, hole[1], 0.12, 0.35, STONE, 'kb'); for (const e of [-1, 1]) s.flat(e < 0 ? [[hole[0], 0.1, 0], [hole[0], 0.1, -0.4], [hole[0], 3.5, -0.4], [hole[0], 3.5, 0]] : [[hole[1], 0.1, -0.4], [hole[1], 0.1, 0], [hole[1], 3.5, 0], [hole[1], 3.5, -0.4]], STONE); s.flat([[hole[0], 3.5, -0.4], [hole[1], 3.5, -0.4], [hole[1], 3.5, 0], [hole[0], 3.5, 0]], STONE)
  both((e) => { const at = (a: number, b: number): [number, number] => (e > 0 ? [c + a, c + b] : [c - b, c - a]); for (let k = 0; k < (small ? 1 : 8); k++) { const [p, q] = at(0.98, small ? 1.75 : k % 2 ? 1.95 : 1.6), v = small ? 0 : k * 0.44; s.box(p, v, 0, q, small ? 3.5 : v + 0.42, 0.11, STONE, 'k') } const [p, q] = at(0.98, 1.22); s.box(p, 0, 0, q, 3.5, 0.17, STONE, 'kb') })
  s.box(c - 1.75, 3.5, 0, c + 1.75, 4.05, 0.17, STONE, 'k').box(c - 0.22, 3.42, 0, c + 0.22, 4.1, 0.27, STONE, 'k').box(c - 2, 4.05, 0, c + 2, 4.2, 0.3, STONE, 'k').box(c - 1.85, 4.2, 0, c + 1.85, 4.62, 0.12, STONE, 'ktb')
  // The balcony and its curls.
  for (const u of [-1.9, -0.72, 0.72, 1.9]) bracket(s, c + u, 5.28, 0.42, 0.86, 0.74, STONE); s.box(c - 2.45, 5.24, 0, c + 2.45, 5.42, 0.92, STONE, 'k').box(c - 2.58, 5.42, 0, c + 2.58, 5.62, 1.05, STONE, 'k'); railing(s, [[c - 2.5, 0], [c - 2.5, 0.96], [c + 2.5, 0.96], [c + 2.5, 0]], 5.62, 1.02, small ? 0.26 : 0.14)
  // The window over it.
  const w = [c - 1.02, c + 1.02, 5.62, 8.66]; window(s, w, 80 + i); framed(s, w, 0, 0.24, 0.16, STONE); framed(s, [w[0] - 0.24, w[1] + 0.24, w[2], w[3] + 0.24], 0, 0.2, 0.08, STONE); both((e) => s.box(c + e * 1.54 - 0.12, 8.3, 0, c + e * 1.54 + 0.12, 9.1, 0.12, STONE, 'k')); carve(s, 'cherub', c, 8.86, 0.16, 0.62)
  s.box(c - 1.72, 9.1, 0, c + 1.72, 9.2, 0.16, STONE, 'k').box(c - 1.95, 9.2, 0, c + 1.95, 9.36, 0.38, STONE, 'k')
  const n = small ? 8 : 16, arc = bow(c, 9.36, 1.72, 1.12, n); slab(s, arc, 0, 0.05, STONE, false, 'k'); dragged(s, arc, [[-0.1, 0], [-0.1, 0.34], [0.02, 0.4], [0.1, 0.4], [0.12, 0]], STONE)
  // The ribs of the shell in it.
  if (!small) for (let k = 1; k < 14; k++) { if (Math.abs(k - 7) < 2) continue; const a = (k / 14) * Math.PI, far = 0.9; s.tube([[c + Math.cos(a) * 0.35, 9.42 + Math.sin(a) * 0.2, 0.08], [c + Math.cos(a) * 1.05, 9.42 + Math.sin(a) * 0.62 * far, 0.2], [c + Math.cos(a) * 1.5, 9.42 + Math.sin(a) * 0.95 * far, 0.24]], [0.05, 0.085, 0.1], STONE, 5) }
  carve(s, 'blazon', c, 9.5, 0.2, 0.96)
  both((e) => { const u = c + e * 2.08; s.box(u - 0.26, 5.62, 0, u + 0.26, 5.9, 0.34, STONE, 'kb'); s.tube(Array.from({ length: 9 }, (_, k): P3 => { const a = (k / 8) * Math.PI * 1.7 - 0.4, r = 0.23 - k * 0.014; return [u + e * Math.cos(a) * r, 6.14 + Math.sin(a) * r, 0.16] }), 0.075, STONE, 5); s.lathe([[0.2, 6.32], [0.24, 6.4], [0.12, 6.5], [0.1, 6.62], [0.16, 6.72], [0.08, 7.08], [0.05, 7.12], [0.09, 7.2], [0.05, 7.3], [0, 7.32]], small ? 5 : 8, STONE, u, 0.16) })
}
/** The blocks of a corner. */
const corner = (s: Shape, a: number, e: 1 | -1) => { for (let k = 0, v = PLINTH; v < 10.9; k++, v += 0.49) { const wide = k % 2 ? 1.05 : 0.66; s.box(e > 0 ? a : a - wide, v, -0.02, e > 0 ? a + wide : a, Math.min(v + 0.478, 10.95), 0.05, STONE, 'k') } }

/** The cornice of stone under the eaves, along any part of a line. */
export const crown = (s: Shape, line: Spot[]) => run(s, line, [[0.05, 10.92], [0.05, 11.26], [0.13, 11.3], [0.15, 11.42], [0.1, 11.46], [0.1, 11.62], [0.3, 11.72], [0.42, 11.86], [0.48, 11.98], [0.5, 12.12], [-0.1, 12.16]], STONE, false)

export function front(s: Shape) {
  on(s, 0, 0)
  for (const [u0, u1, at] of [[FROM, MIDDLE - TAKEN, LEFT], [MIDDLE + TAKEN, TO, RIGHT]] as const) {
    const plains = at.filter((c) => !door(c)), doors = at.filter(door), holes = [...at.flatMap((c) => [...(door(c) ? [[c - 0.98, c + 0.98, -0.5999, 3.5], [c - 1.02, c + 1.02, 5.62, 8.66]] : [[c - HALF, c + HALF, ...LOWER], [c - HALF, c + HALF, ...UPPER]])])]
    plain(s, u0, u1, -0.6, TOP - 0.1, holes, WALL); { let from: number = u0; for (const c of [...doors, 99]) { const to = Math.min(c - 0.98, u1); s.box(from, -0.6, 0, to, PLINTH - 0.08, 0.075, PLAIN, 'kb').box(from, PLINTH - 0.08, 0, to, PLINTH, 0.11, STONE, 'k'); from = c + 0.98; if (from > u1) break } }
    joints(s, u0, u1, PLINTH, FLOOR - 0.2, [...at.map((c): Spot => [c - (door(c) ? 1.95 : 1.64), c + (door(c) ? 1.95 : 1.64)])]); joints(s, u0, u1, FLOOR, 10.9, at.map((c): Spot => [c - (door(c) ? 1.7 : 1.64), c + (door(c) ? 1.7 : 1.64)]))
    let from: number = u0; for (const c of [...doors, 99]) { const to = Math.min(c - 2.45, u1); s.box(from, FLOOR - 0.1, 0, to, FLOOR + 0.1, 0.06, STONE, 'k'); from = c + 2.45; if (from > u1) break }
    plains.forEach((c, i) => bay(s, c, i + (u0 > 0 ? 40 : 0))); doors.forEach((c) => gate(s, c, c > 0 ? 1 : 2))
    crown(s, [[u0, 0], [u1, 0]])
  }
  corner(s, FROM, 1); corner(s, TO, -1)
  // A gutter along the eaves, pipes down to the pavement.
  for (const [a, b] of [[FROM - 0.4, MIDDLE - TAKEN], [MIDDLE + TAKEN, TO + 0.4]]) s.tube([[a, 12.1, 0.72], [b, 12.1, 0.72]], 0.085, IRON, small ? 4 : 7)
  for (const u of PIPES) s.tube([[u, 12.05, 0.72], [u, 11.75, 0.62], [u, 11.35, 0.2], [u, 11, 0.13], [u, 0, 0.13]], 0.062, PIPE, small ? 4 : 7)
  // The name of the museum on a banner between two windows.
  s.box(12.95, 1.7, 0.34, 14, 5.6, 0.36, VIOLET).tube([[12.85, 5.64, 0.35], [14.1, 5.64, 0.35]], 0.025, IRON, 4); for (const v of [5.6, 1.72]) s.bar([13.47, v, 0], [13.47, v, 0.35], 0.03, 0.03, IRON); ['MUSEO', 'DE', 'HISTORIA', 'DE', 'MADRID'].forEach((word, i) => write(s, word, 13.475, 4.86 - i * 0.44, 0.362, 0.185, 0.03, LETTER))
}
