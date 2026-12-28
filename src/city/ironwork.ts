/**
 * Balconies as Madrid has them: a thin slab under a moulding, slim forged bars with a knot in the middle, a band of cast
 * lace at their foot. Bars and knots are wedges with two sides each, the lace is painted on by the shader (`P.lace`), so
 * that a balcony costs the graphics card little although there are thousands of them.
 */
import { face, type Spot } from './carve'
import { c, h, o, ONLY, P, type Piece, type X, z, type Z } from './piece'

/** Metres over the floor of the balcony: the lace from `foot` to `band`, the rail up to `top`. The shader paints the lace by the first two. */
export const RAIL = { foot: 0.075, band: 0.225, knot: 0.62, top: 1.02 }
/** Between two bars, metres, on a balcony of usual width. */
const GAP = 0.122
/** Half the width of an upright, near by and farther off, where fewer of them stand for all. */
const BAR = 0.0085, FAR = 0.0155

/** Slab and railing before one opening, or, wide, from cell to cell and shut where the row ends. */
export function balcony(p: Piece, fine: boolean, wide: boolean, scrolls = true) {
  const l = wide ? c(-1) : o(-1, -0.28), r = wide ? c(1) : o(1, 0.28), move = (x: X, m: number): X => [x[0], x[1], x[2] + m]
  const at = (t: number, m = 0): X => [l[0] + (r[0] - l[0]) * t, l[1] + (r[1] - l[1]) * t, l[2] + (r[2] - l[2]) * t + m]
  const lip = (m = 0): Z => z(m, 0, 1), wall = z(), out = (n: number[], ...at: Spot[]) => face(p, at, P.slab, n)
  // The slab: a rounded edge no thicker than a hand is wide, a hollow under it, drawn in at the sides.
  const inner = wide ? 0 : 0.1, low = -0.15
  p.box(move(l, wide ? 0 : -0.03), move(r, wide ? 0 : 0.03), h(0, -0.075), h(0, -0.005), z(), lip(0.035), P.slab, wide ? 'ft' : 'ftlr')
  if (fine) {
    out([0, -0.8, 0.6], [move(l, wide ? 0 : -0.03), h(0, -0.075), lip(0.035)], [move(r, wide ? 0 : 0.03), h(0, -0.075), lip(0.035)], [move(r, -inner), h(0, low), lip(-0.1)], [move(l, inner), h(0, low), lip(-0.1)])
    out([0, -1, 0], [move(l, inner), h(0, low), wall], [move(r, -inner), h(0, low), wall], [move(r, -inner), h(0, low), lip(-0.1)], [move(l, inner), h(0, low), lip(-0.1)])
    if (!wide) for (const [x, s] of [[l, -1], [r, 1]] as const) out([s * 0.6, -0.8, 0], [move(x, s * 0.03), h(0, -0.075), wall], [move(x, s * 0.03), h(0, -0.075), lip(0.035)], [move(x, -s * inner), h(0, low), lip(-0.1)], [move(x, -s * inner), h(0, low), wall])
  } else out([0, -1, 0.2], [l, h(0, -0.075), lip(0.035)], [r, h(0, -0.075), lip(0.035)], [r, h(0, low), wall], [l, h(0, low), wall])

  const { foot, band, knot, top } = RAIL, g = fine ? BAR : FAR, before = -0.024
  /** An upright seen from the street: two sides that meet in an edge. */
  const bar = (x: X, y0: number, y1: number) => {
    if (!fine) { p.quad([move(x, -g), h(0, y0), lip(before)], [move(x, g), h(0, y0), lip(before)], [move(x, g), h(0, y1), lip(before)], [move(x, -g), h(0, y1), lip(before)], [0, 0, 1], P.iron); return }
    for (const s of [-1, 1]) face(p, [[move(x, s * g), h(0, y0), lip(before - g)], [x, h(0, y0), lip(before + g)], [x, h(0, y1), lip(before + g)], [move(x, s * g), h(0, y1), lip(before - g)]], P.iron, [s, 0, 1])
  }
  /** Its knot, like two hats put together. */
  const bead = (x: X, y: number, w = 0.021, tall = 0.042) => { for (const s of [-1, 1]) face(p, [[x, h(0, y - tall), lip(before)], [move(x, s * w), h(0, y), lip(before - 0.004)], [x, h(0, y + tall), lip(before)], [x, h(0, y), lip(before + w)]], P.iron, [s, 0, 1]) }
  // Rails: the one for the hand is broad and flat.
  p.box(move(l, -0.006), move(r, 0.006), h(0, top - 0.03), h(0, top), lip(-0.046), lip(-0.002), P.iron, fine ? 'ftbk' : 'ft')
  if (fine) p.box(l, r, h(0, band), h(0, band + 0.016), lip(-0.032), lip(-0.014), P.iron, 'ftb')
  p.quad([l, h(0, foot), lip(before)], [r, h(0, foot), lip(before)], [r, h(0, band), lip(before)], [l, h(0, band), lip(before)], [0, 0, 1], P.lace)
  if (fine) p.box(l, r, h(0, foot - 0.016), h(0, foot), lip(-0.032), lip(-0.014), P.iron, 'ftb')
  const many = fine ? Math.round((wide ? 2.85 : 1.76) / GAP) : wide ? 11 : 8
  for (let i = wide ? 0.5 : 0; i <= many; i++) { bar(at(i / many), fine ? band : foot, top - 0.03); if (fine && (wide || (i > 0 && i < many))) bead(at(i / many), knot) }

  /** The rail at one side (s: which), from the wall to the front. */
  const side = (x: X, s: number) => {
    // Seen from outside, and near by through the bars from within.
    const plate = (y0: number, y1: number, part: number, both = true) => { for (const e of both ? [s, -s] : [s]) face(p, [[x, h(0, y0), z(0.01)], [x, h(0, y0), lip(before)], [x, h(0, y1), lip(before)], [x, h(0, y1), z(0.01)]], part, [e, 0, 0]) }
    plate(foot, band, P.lace, fine || !wide); plate(top - 0.03, top, P.iron, fine)
    if (!fine) {
      const many = wide ? 1 : 2
      for (let i = 1; i <= many; i++) for (const e of [-1, 1]) face(p, [[x, h(0, band), z(-g, 0, i / (many + 1))], [x, h(0, band), z(g, 0, i / (many + 1))], [x, h(0, top - 0.03), z(g, 0, i / (many + 1))], [x, h(0, top - 0.03), z(-g, 0, i / (many + 1))]], P.iron, [e, 0, 0])
      return
    }
    p.box(move(x, -0.022), move(x, 0.022), h(0, top - 0.03), h(0, top), z(), lip(-0.002), P.iron, 'tb')
    for (let i = 1; i < 4; i++) {
      p.box(move(x, -g), move(x, g), h(0, band), h(0, top - 0.03), z(-g, 0, i / 4), z(g, 0, i / 4), P.iron, 'flr')
      if (!wide) for (const e of [-1, 1]) face(p, [[x, h(0, knot - 0.042), z(0, 0, i / 4)], [x, h(0, knot), z(-0.021, 0, i / 4)], [x, h(0, knot + 0.042), z(0, 0, i / 4)], [move(x, e * 0.021), h(0, knot), z(0.004, 0, i / 4)]], P.iron, [e, 0, 0.3])
    }
    // The corner stands a little higher and ends in a ball.
    p.box(move(x, -0.013), move(x, 0.013), h(0, foot - 0.07), h(0, top + 0.035), lip(before - 0.013), lip(before + 0.013), P.iron, 'flr')
    bead(x, top + 0.06, 0.026, 0.032)
  }
  if (!wide) { side(l, -1); side(r, 1) } else {
    p.only = ONLY.left; side(move(l, 0.03), -1)
    p.only = ONLY.right; side(move(r, -0.03), 1)
    p.only = ONLY.always
  }
  if (!fine || !scrolls) return
  // Scrolls of plaster under the main floor of some houses; the cell says where.
  p.only = ONLY.open
  const line: [number, number, number][] = [[0, -0.42, 0], [0.05, -0.42, 0], [0.09, -0.36, 0.05], [0.07, -0.28, 0.24], [0.03, -0.235, 0.6], [-0.02, -0.19, 0.78], [-0.02, low, 0.78]]
  for (const t of [0.13, 0.87]) {
    const a = at(t, -0.05), b = at(t, 0.05)
    for (let i = 1; i < line.length; i++) {
      const [m0, y0, k0] = line[i - 1], [m1, y1, k1] = line[i], z0 = z(m0, 0, k0), z1 = z(m1, 0, k1)
      face(p, [[a, h(0, y0), z0], [b, h(0, y0), z0], [b, h(0, y1), z1], [a, h(0, y1), z1]], P.trim, [0, -0.7, 0.7])
      if (y1 > y0) for (const [x, e] of [[a, -1], [b, 1]] as const) face(p, [[x, h(0, y0), wall], [x, h(0, y0), z0], [x, h(0, y1), z1], [x, h(0, y1), wall]], P.trim, [e, 0, 0])
    }
  }
  p.only = ONLY.always
}
