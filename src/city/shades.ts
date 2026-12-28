/**
 * What the people of an old house keep the sun out with: shutters of slats, a blind of slats let down over the rail of the
 * balcony, an awning of cloth on two arms.
 */
import { face, type Spot } from './carve'
import { B, h, hole, o, ONLY, P, type Piece, R, T, type X, type Y, z, type Z } from './piece'

/** Seen from before and from behind. */
const both = (p: Piece, part: number, at: Spot[], n: number[]) => { face(p, at, part, n); face(p, at, part, n.map((v) => -v)) }

/** An opening with its shutters closed. The cell says (`ONLY.solid`) whether both leaves are to or one is ajar. */
export function shut(p: Piece, fine: boolean) {
  hole(p)
  // Between the frame and a leaf that is ajar one looks into a dark room.
  p.only = ONLY.open
  p.quad([o(0), B, z(-0.1, 0)], [R, B, z(-0.1, 0)], [R, T, z(-0.1, 0)], [o(0), T, z(-0.1, 0)], [0, 0, 1], P.glass)
  const free = o(AJAR.to), out = z(AJAR.out), hinge = o(1, -0.012), at = z(-0.01), low = h(0, 0.02), high = h(1, -0.02)
  both(p, P.louvre, [[free, low, out], [hinge, low, at], [hinge, high, at], [free, high, out]], [-0.55, 0, 0.83])
  if (fine) face(p, [[free, low, out], [o(AJAR.to, 0.024), low, z(AJAR.out + 0.034)], [o(AJAR.to, 0.024), high, z(AJAR.out + 0.034)], [free, high, out]], P.frame, [-1, 0, -0.3])
  p.only = ONLY.solid
  p.quad([o(0, 0.004), low, z(-0.03)], [o(1, -0.01), low, z(-0.03)], [o(1, -0.01), high, z(-0.03)], [o(0, 0.004), high, z(-0.03)], [0, 0, 1], P.louvre)
  p.only = ONLY.always
  p.quad([o(-1, 0.01), low, z(-0.03)], [o(0, -0.004), low, z(-0.03)], [o(0, -0.004), high, z(-0.03)], [o(-1, 0.01), high, z(-0.03)], [0, 0, 1], P.louvre)
}
/** Where the free edge of a leaf ajar stands: share of half the opening, and metres out of the wall. The shader goes by it too. */
export const AJAR = { to: 0.22, out: 0.3 }

/** Down to where a blind hangs before the rail, metres over the floor of the balcony. */
const END = 0.46
/** A blind of slats on two cords, over the rail and down before it; where the cell has no reach it hangs straight before the door. */
export function drape(p: Piece, fine: boolean) {
  const l = o(-1, -0.05), r = o(1, 0.05), over = 1.055, lip = (m: number): Z => z(m, 0, 1)
  // It sags a little between the lintel and the rail.
  const ways: [Y, Z][] = (fine ? [[0, 0], [0.4, 0.05], [0.75, 0.045], [1, 0]] : [[0, 0], [1, 0]]).map(([t, sag]) => [[1 - t, 0, 1, 0.05 * (1 - t) + over * t - sag], z(0.05 * (1 - t) + 0.03 * t, 0, t)])
  ways.push([h(0, END), lip(0.04)])
  const strip = (part: number, y0: Y, z0: Z, y1: Y, z1: Z, n: number[]) => both(p, part, [[l, y1, z1], [r, y1, z1], [r, y0, z0], [l, y0, z0]], n)
  for (let i = 1; i < ways.length; i++) strip(P.awning, ...ways[i - 1], ...ways[i], i === ways.length - 1 ? [0, 0.1, 1] : [0, 0.75, 0.65])
  // What is left of it is rolled up below.
  p.box(l, r, h(0, END - 0.07), h(0, END), lip(0), lip(0.075), P.awning, fine ? 'ftblr' : 'fb')
}

/** A sunblind let out over the balcony; the cell says whether its hem is cut into waves. */
export function toldo(p: Piece, fine: boolean) {
  const l = o(-1, -0.2), r = o(1, 0.2), top = h(1, 0.1), low = h(1, -0.62), hem = h(1, -0.82), out = z(0.2, 0, 1), wall = z(0.05), waves = fine ? 9 : 0
  both(p, P.awning, [[l, low, out], [r, low, out], [r, top, wall], [l, top, wall]], [0, 0.8, 0.6])
  if (waves) p.only = ONLY.open
  both(p, P.awning, [[l, hem, out], [r, hem, out], [r, low, out], [l, low, out]], [0, 0, 1])
  p.only = ONLY.solid
  if (waves) both(p, P.awning, [[l, h(1, -0.7), out], [r, h(1, -0.7), out], [r, low, out], [l, low, out]], [0, 0, 1])
  for (let i = 0; i < waves; i++) {
    const x = (t: number): X => { const s = ((i + t) / waves) * 2 - 1; return o(s, s * 0.2) }
    both(p, P.awning, [[x(0.24), h(1, -0.82), out], [x(0.76), h(1, -0.82), out], [x(1), h(1, -0.7), out], [x(0), h(1, -0.7), out]], [0, 0, 1])
  }
  p.only = ONLY.always
  p.box(o(-1, -0.2), o(1, 0.2), h(1, 0.06), h(1, 0.2), z(), z(0.13), P.awning, 'ftblr')
  for (const s of [-1, 1]) both(p, P.iron, [[o(s, s * 0.188), h(1, -1.02), z(0.01)], [o(s, s * 0.188), h(1, -0.65), z(0.19, 0, 1)], [o(s, s * 0.188), h(1, -0.625), z(0.19, 0, 1)], [o(s, s * 0.188), h(1, -0.99), z(0.01)]], [s, 0, 0])
}
