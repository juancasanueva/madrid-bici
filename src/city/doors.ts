/**
 * The doors of old houses, tall enough for a carriage once: two leaves of wood with raised panels under a fan of iron, the
 * same with glass behind iron in their upper half, or all of iron and glass. The cell says which of the first two (`ONLY.solid`).
 */
import { face, type Spot } from './carve'
import { B, h, hole, L, o, ONLY, P, type Piece, R, surround, T, type X, z } from './piece'

/** Where the leaves end and the light over them begins, as a share of the opening. */
const HEAD = 0.765
/** Metres before the back of the reveal. */
const back = (m: number) => z(m, -1)
/** A point given by shares of half the opening and of its height, and metres from there. */
type At = [number, number, number, number]
const spot = ([x, y, mx, my]: At, m: number): Spot => [o(x, mx), h(y, my), back(m)]

/** A flat bar of iron through some points, w wide. */
function strip(p: Piece, points: [At, number, number][], w: number, m: number) {
  for (let i = 1; i < points.length; i++) {
    const [a, ax, ay] = points[i - 1], [b, bx, by] = points[i], side = ([x, y, mx, my]: At, nx: number, ny: number, s: number): At => [x, y, mx + nx * w * s, my + ny * w * s]
    face(p, [spot(side(a, ax, ay, -1), m), spot(side(b, bx, by, -1), m), spot(side(b, bx, by, 1), m), spot(side(a, ax, ay, 1), m)], P.iron, [0, 0, 1])
  }
}
/** A ring, or a part of one (in turns), r metres wide, round a point given by shares. */
const ring = (p: Piece, x: number, y: number, r: number, m = 0.07, n = 12, from = 0, to = 1) => strip(p, Array.from({ length: n + 1 }, (_, i) => { const a = (from + ((to - from) * i) / n) * Math.PI * 2; return [[x, y, Math.cos(a) * r, Math.sin(a) * r], Math.cos(a), Math.sin(a)] }), 0.0065, m)
const upright = (p: Piece, x: number, y0: number, y1: number, m = 0.066) => strip(p, [[[x, y0, 0, 0], 1, 0], [[x, y1, 0, 0], 1, 0]], 0.0075, m)

/** Rays that rise from the middle of the beam, held by two arches. */
function fan(p: Piece, fine: boolean) {
  const foot = HEAD + 0.015, high = 0.97 - foot, wide = 0.9, at = (a: number, r: number): At => [Math.cos(a) * r * wide, foot + Math.sin(a) * r * high, 0, 0], n = fine ? 8 : 6
  for (let i = 1; i < n; i++) { const a = (Math.PI * i) / n; strip(p, [[at(a, fine ? 0.24 : 0), -Math.sin(a), Math.cos(a)], [at(a, 1), -Math.sin(a), Math.cos(a)]], fine ? 0.0075 : 0.012, 0.066) }
  if (fine) for (const [r, m] of [[0.24, 8], [0.62, 12], [1, 16]]) strip(p, Array.from({ length: m + 1 }, (_, i) => { const a = (Math.PI * i) / m; return [at(a, r), Math.cos(a), Math.sin(a)] }), 0.008, 0.07)
}
/** Uprights with a row of rings between them. */
function grate(p: Piece, fine: boolean) {
  const n = 6
  for (let i = fine ? 0 : 1; i <= (fine ? n : n - 1); i++) upright(p, -0.94 + (1.88 * i) / n, HEAD + 0.015, 1)
  if (fine) for (let i = 0; i < n; i++) ring(p, -0.94 + (1.88 * (i + 0.5)) / n, (HEAD + 1) / 2, 0.095)
}

/** A field with a moulding round it, raised again in its middle. */
function panel(p: Piece, x0: number, x1: number, y0: number, y1: number, part: number, from = 0.03) {
  const rim = (inset: number, m: number): Spot[] => [[o(x0, inset), h(y0, inset), back(m)], [o(x1, -inset), h(y0, inset), back(m)], [o(x1, -inset), h(y1, -inset), back(m)], [o(x0, inset), h(y1, -inset), back(m)]]
  const steps = [rim(0, from), rim(0.012, from + 0.022), rim(0.045, from + 0.004)], ways = [[0, -1, 1], [1, 0, 1], [0, 1, 1], [-1, 0, 1]]
  for (let i = 1; i < steps.length; i++) for (let k = 0; k < 4; k++) face(p, [steps[i - 1][k], steps[i - 1][(k + 1) % 4], steps[i][(k + 1) % 4], steps[i][k]], part, ways[k].map((v, a) => (a < 2 && i === 2 ? -v : v)))
  const field = rim(0.085, from + 0.016)
  for (let k = 0; k < 4; k++) face(p, [steps[2][k], steps[2][(k + 1) % 4], field[(k + 1) % 4], field[k]], part, ways[k].map((v, a) => (a < 2 ? v * 0.4 : v)))
  face(p, field, part, [0, 0, 1])
}

/** Jambs and lintel of plain granite. */
function granite(p: Piece, fine: boolean) {
  const w = 0.26, d = z(0.07), sides = fine ? 'flr' : 'f'
  p.box(o(-1, -w), L, B, h(1), z(), d, P.base, sides).box(R, o(1, w), B, h(1), z(), d, P.base, sides).box(o(-1, -w - 0.05), o(1, w + 0.05), h(1), h(1, 0.36), z(), z(0.09), P.base, fine ? 'flrtb' : 'fb')
}
/** The light over the door, the beam under it and, hung from it, both leaves. */
function light(p: Piece, part: number) {
  p.quad([L, h(HEAD), back(0.02)], [R, h(HEAD), back(0.02)], [R, T, back(0.02)], [L, T, back(0.02)], [0, 0, 1], P.glass)
  p.box(L, R, h(HEAD, -0.045), h(HEAD, 0.035), back(0.02), back(0.09), part, 'ftb')
}
/** What one takes hold of, before both leaves; the shader makes brass of what stands out this far. */
export const BRASS = 0.1
function knob(p: Piece, x: X, y: number, r: number) { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) face(p, [[[x[0], x[1], x[2] + a * r], h(0, y), back(BRASS + 0.004)], [[x[0], x[1], x[2]], h(0, y + b * r), back(BRASS + 0.004)], [x, h(0, y), back(BRASS + r)], [x, h(0, y), back(BRASS + r)]], P.door, [a, b, 1]) }

export function door(p: Piece, fine: boolean) {
  hole(p, P.trim)
  light(p, P.door)
  p.quad([L, B, back(0.03)], [R, B, back(0.03)], [R, h(HEAD), back(0.03)], [L, h(HEAD), back(0.03)], [0, 0, 1], P.door)
  p.box(o(0, -0.03), o(0, 0.03), B, h(HEAD), back(0.03), back(0.07), P.door, fine ? 'flr' : 'f')
  if (fine) for (const s of [-1, 1]) { panel(p, s < 0 ? -0.9 : 0.12, s < 0 ? -0.12 : 0.9, 0.035, 0.2, P.door); knob(p, o(0, s * 0.1), 1.12, 0.03) }
  // Panels to the top under a fan, within mouldings.
  p.only = ONLY.open
  surround(p, fine, true); fan(p, fine)
  if (fine) for (const s of [-1, 1]) for (const [a, b] of [[0.225, 0.47], [0.495, 0.735]]) panel(p, s < 0 ? -0.9 : 0.12, s < 0 ? -0.12 : 0.9, a, b, P.door)
  // Glass behind iron from the breast up, within granite.
  p.only = ONLY.solid
  granite(p, fine); grate(p, fine)
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -0.86 : 0.16, x1 = s < 0 ? -0.16 : 0.86
    p.quad([o(x0), h(0.25), back(0.036)], [o(x1), h(0.25), back(0.036)], [o(x1), h(0.73), back(0.036)], [o(x0), h(0.73), back(0.036)], [0, 0, 1], P.glass)
    if (!fine) continue
    for (const t of [0, 1 / 3, 2 / 3, 1]) upright(p, x0 + (x1 - x0) * t, 0.25, 0.73)
    for (const y of [0.32, 0.49, 0.66]) ring(p, (x0 + x1) / 2, y, 0.13, 0.072)
  }
  p.only = ONLY.always
}

/** A door of iron and glass: a hall is seen through it. */
export function forged(p: Piece, fine: boolean) {
  hole(p, P.base)
  granite(p, fine); light(p, P.iron); fan(p, fine)
  p.quad([L, B, back(0.02)], [R, B, back(0.02)], [R, h(HEAD), back(0.02)], [L, h(HEAD), back(0.02)], [0, 0, 1], P.glass)
  p.quad([L, B, back(0.045)], [R, B, back(0.045)], [R, h(0.2), back(0.045)], [L, h(0.2), back(0.045)], [0, 0, 1], P.iron)
  for (const [x, a, b] of [[-1, 0, 0.07], [0, -0.05, 0.05], [1, -0.07, 0]]) p.box(o(x, a), o(x, b), B, h(HEAD), back(0.02), back(0.075), P.iron, fine ? 'flr' : 'f')
  p.box(L, R, h(0.2), h(0.2, 0.05), back(0.02), back(0.075), P.iron, fine ? 'ft' : 'f')
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -0.9 : 0.08, x1 = s < 0 ? -0.08 : 0.9, middle = (x0 + x1) / 2
    for (const t of fine ? [0.25, 0.5, 0.75] : [0.33, 0.67]) upright(p, x0 + (x1 - x0) * t, 0.2, HEAD)
    if (!fine) continue
    panel(p, x0 + 0.05, x1 - 0.05, 0.03, 0.18, P.iron, 0.045)
    // Scrolls turned towards each other, a ring between them.
    for (const y of [0.33, 0.62]) { ring(p, middle, y, 0.1, 0.072); for (const t of [-1, 1]) ring(p, middle, y, 0.17, 0.07, 6, t < 0 ? 0.3 : 0.8, t < 0 ? 0.7 : 1.2) }
  }
}

/** A flat frame that widens into ears beside the lintel, a small boss over the middle, a thin ledge on top. */
export function eared(p: Piece, fine: boolean) {
  const w = 0.14, d = z(0.045), ear = 0.075
  for (const s of [-1, 1]) {
    const a = (m: number): X => o(s, s * m), box = (from: number, to: number, y0: ReturnType<typeof h>, y1: ReturnType<typeof h>, faces: string) => p.box(s < 0 ? a(to) : a(from), s < 0 ? a(from) : a(to), y0, y1, z(), d, P.trim, faces)
    box(0, w, B, h(1), fine ? 'flr' : 'f')
    box(w, w + ear, h(1, -0.24), h(1, w), fine ? (s < 0 ? 'flb' : 'frb') : 'f')
  }
  p.box(o(-1, -w), o(1, w), h(1), h(1, w), z(), d, P.trim, fine ? 'fb' : 'f')
  p.box(o(-1, -w - ear - 0.03), o(1, w + ear + 0.03), h(1, w), h(1, w + 0.055), z(), z(0.1), P.trim, fine ? 'flrtb' : 'fb')
  if (fine) p.box(o(0, -0.09), o(0, 0.09), h(1, -0.02), h(1, w), z(), z(0.085), P.trim, 'flrb')
}
