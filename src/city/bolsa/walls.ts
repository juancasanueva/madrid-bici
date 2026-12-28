/** The walls of the Bolsa: arcades of granite on both sides of the porch, the two wings, the long sides with their great round windows, the hall at the back; cream stone over a foot of granite that grows as the street falls. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { ancon } from '../armeria/brackets'
import { courses, edged } from '../armeria/walls'
import { dragged } from '../cibeles/masonry'
import { coin, curl, quad, teeth } from '../cortes/plan'
import { before, own, rounded } from '../espana/houses/plan'
import { slab } from '../espana/mould'
import { lantern } from '../mayor/arcades'
import { balusters, column, glazed, grille, moulding, plain, reveal, type Wall } from '../oriente/opera/plan'
import { barred } from '../prado/museum/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { bud, BASE, carve, CORNICE, COURSE, CREAM, crown, DEEP, DIM, edge, FOOTING, FRONT, GREEN, GREY, HALL, INNER, LEDGE, LEFT, on, OVER, PALE, PARAPET, PLAIN, RIGHT, ROUNDED, SASH, SHADED, SIDES, STRING, TOP, VAULT, WALLS, type Form } from './plan'
import { at, OPEN } from './places'

/** The great windows of the upper floor: half as wide, their foot, where the round begins. The small ones over them. */
export const HIGH = { r: 0.82, foot: 7.1, spring: 10.75 }, TINY = { half: 0.56, foot: 15.45, head: 16.4 }
/** The arches beside the porch: half as wide, where the round begins, how thick the wall is; the ceiling behind them. */
export const ARCH = { at: [12.7, 17.4, 22.1], r: 1.65, spring: 4.35, deep: 1 }, CEILING = 6.25
const RECESS = 0.34, N = small ? 6 : 12
/** How a great window is dressed: under a flat ledge, plainly behind the columns of the porch, or between two small columns, with carving on top or a hood of copper. */
type Dress = 'ledge' | 'bare' | 'carved' | 'hood'

/** A round hood of copper over a window: it bulges a little, and bears a shell. */
function hood(s: Shape, c: number, v: number, half: number, high: number) {
  const n = small ? 8 : 18, bow = (k: number, h: number): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const a = (i / n) * Math.PI; return [c + Math.cos(a) * half * k, v + Math.sin(a) ** 0.85 * high * h] })
  slab(s, bow(1, 1), 0, 0.3, GREEN, false, 'k'); if (!small) slab(s, bow(0.93, 0.9), 0.28, 0.4, GREEN, false, 'k'); slab(s, bow(0.82, 0.76), 0.28, 0.47, GREEN, false, 'k')
  carve(s, 'shell', c, v + 0.1, 0.42, 0.72)
}
/** A great window with the stretch of wall it stands in. */
export function great(s: Shape, c: number, u0: number, u1: number, seed: number, dress: Dress) {
  const { r, foot, spring } = HIGH, wide = 0.28, rich = dress === 'carved' || dress === 'hood'
  cell(s, u0, u1, STRING[1] - 0.04, OVER[0][1] + 0.02, 0, arched(c, r, foot, spring), RECESS, CREAM, PALE, N); rounded(s, c, foot, spring, r, -RECESS, seed, SASH, 1)
  if (!small) for (const v of [9.2]) s.box(c - r, v, -RECESS, c + r, v + 0.07, -RECESS + 0.045, SASH, 'klr')
  // Turned posts before its foot, between two blocks that bear the jambs.
  balusters(s, c - r, c + r, STRING[1], 0.03, 1.25, PALE, small ? 0.54 : 0.3)
  const block = rich ? 0.72 : 0.44
  for (const e of [-1, 1]) {
    const a = e > 0 ? c + r : c - r - block, b = a + block, m = c + e * (r + wide / 2)
    s.box(a, STRING[1], 0, b, 8.16, 0.2, PALE, 'kbt').box(a - 0.03, 8.16, 0, b + 0.03, 8.3, 0.27, PALE, 'k')
    s.box(m - wide / 2, 8.3, 0, m + wide / 2, spring - 0.3, 0.07, PALE, 'kbt').box(m - wide / 2 - 0.04, spring - 0.3, 0, m + wide / 2 + 0.05, spring - 0.08, 0.15, PALE, 'k')
  }
  hoop(s, c, spring - 0.08, r, 0, wide, 0.1, PALE, false, small ? 10 : 18)
  if (rich) {
    // Two slender columns on the blocks bear beam, frieze and ledge.
    for (const e of [-1, 1]) column(s, c + e * (r + 0.47), 0.08, 8.3, 12.05, 0.155, small ? 'plain' : 'leaves', PALE, small ? 5 : 8)
    const half = r + 0.68
    edged(s, c - half, c + half, 0, [[0.2, 12.05], [0.23, 12.06], [0.23, 12.2], [0.27, 12.24], [0.2, 12.28], [0.2, 12.52], [0.27, 12.58], [0.5, 12.64], [0.52, 12.74], [0.6, 12.84], [0, 12.9]], PALE); s.flat([[c - half, 12.05, 0], [c + half, 12.05, 0], [c + half, 12.05, 0.2], [c - half, 12.05, 0.2]], SHADED)
    if (dress === 'hood') hood(s, c, 12.88, half + 0.02, 0.9); else carve(s, 'wealth', c, 12.86, 0.22, 0.26)
    teeth(s, c - half + 0.05, c + half - 0.05, 12.54, 12.62, 0.2, 0.32, 0.13, PALE)
  } else {
    // A square frame about the round, with small round shields in its corners.
    dragged(s, [[c - r - 0.5, spring - 0.08], [c - r - 0.5, 12.02], [c + r + 0.5, 12.02], [c + r + 0.5, spring - 0.08]], small ? [[0, 0], [0, 0.06], [0.09, 0.06], [0.09, 0]] : [[0, 0], [0.02, 0.05], [0.08, 0.06], [0.1, 0]], PALE, false)
    if (!small) for (const e of [-1, 1]) { coin(s, c + e * (r + 0.24), 11.72, 0.02, 0.17, SHADED); coin(s, c + e * (r + 0.24), 11.72, 0.035, 0.12, PALE); coin(s, c + e * (r + 0.24), 11.72, 0.045, 0.05, SHADED, 6) }
    if (dress === 'ledge') { edged(s, c - 1.62, c + 1.62, 0, [[0, 12.6], [0.07, 12.62], [0.07, 12.8], [0.13, 12.85], [0.33, 12.92], [0.35, 13.04], [0.43, 13.14], [0, 13.2]], PALE); teeth(s, c - 1.52, c + 1.52, 12.8, 12.9, 0.07, 0.17, 0.14, PALE) }
  }
}
/** The small windows under the cornice, with the wall between u0 and u1: a flat frame, a bracket on either side of its head. */
export function attic(s: Shape, u0: number, u1: number, at: number[], seed: number, half = TINY.half) {
  const { foot, head } = TINY, holes = at.map((c) => [c - half, c + half, foot, head])
  plain(s, u0, u1, LEDGE[1], CORNICE[0][1] + 0.02, holes, CREAM)
  holes.forEach((h, i) => {
    reveal(s, h, 0, 0.28, PALE); glazed(s, h, -0.28, own(seed + 9, i), 3, [], 0.035, SASH)
    for (const [e, u] of [[-1, h[0]], [1, h[1]]] as const) { const m = u + e * 0.17; s.box(m - 0.15, foot - 0.06, 0, m + 0.15, head - 0.1, 0.05, PALE, 'k'); curl(s, m, head + 0.2, 0.42, 0.17, 0.25, 0, PALE) }
    s.box(h[0] - 0.02, foot - 0.12, 0, h[1] + 0.02, foot, 0.12, PALE, 'k').box(h[0] - 0.34, head + 0.2, 0, h[1] + 0.34, head + 0.31, 0.2, PALE, 'k')
  })
}
/** The ground floor of the sides and the wings: courses of granite, a round window behind bars under a key stone. */
function low(s: Shape, c: number, u0: number, u1: number, r: number, foot: number, spring: number, seed: number) {
  const wide = 0.42, w = small ? 0 : -0.05, top = COURSE[0][1] + 0.02, cut = (v: number) => (v < spring ? r : Math.sqrt(Math.max(r * r - (v - spring) ** 2, 0))), what = small ? GREY : DIM
  cell(s, u0, u1, 0, top, w, arched(c, r, foot, spring), 0.42, what, PLAIN, N); rounded(s, c, foot, spring, r, w - 0.42, seed, SASH, 3)
  if (!small) courses(s, u0, u1, 0, top, (v0, v1) => (v1 > foot - 0.12 && v0 < spring + r ? [[c - cut(v0) - 0.14, c + cut(v0) + 0.14]] : []), 0, PLAIN)
  hoop(s, c, spring, r, w, wide, 0.12 - w, PLAIN, false, small ? 10 : 18)
  for (const e of [-1, 1]) { const m = c + e * (r + wide / 2); s.box(m - wide / 2, foot, w, m + wide / 2, spring - 0.02, 0.09, PLAIN, 'kbt') }
  s.box(c - r - wide - 0.1, foot - 0.24, w, c + r + wide + 0.1, foot, 0.24, PLAIN, 'k').box(c - 0.26, spring + r - 0.06, w, c + 0.26, spring + r + 0.62, 0.24, PLAIN, 'kb'); ancon(s, c, spring + r + 0.6, 0.2, 0.62, 0.17, PLAIN)
  barred(s, [c - r, c + r, foot + 0.05, spring], w - 0.2, small ? 0.4 : 0.17, [0.5])
}
/** The foot under the floor of the porch, down into the ground. */
function foot(s: Shape, { long, l, r }: Wall, ground: (u: number) => number) {
  const deep = Math.min(ground(0), ground(long / 2), ground(long)) - DEEP
  moulding(s, 0, long, FOOTING, PLAIN, l, r, ''); if (deep < -0.45) courses(s, -0.12 * l, long + 0.12 * r, deep, -0.4, () => [], 0.12, PLAIN, 1.2)
}
/** What goes round the whole house over the ground floor. */
function belts(s: Shape, { long, l, r }: Pick<Wall, 'long' | 'l' | 'r'>, from = 0, to = long) {
  const a = from ? 0 : l, b = to < long ? 0 : r
  // The lowest ends at the flat pillars behind the columns.
  for (const form of [COURSE, OVER, CORNICE, PARAPET]) { const less = form === COURSE ? 0.58 : 0; moulding(s, from ? from + less : from, to < long ? to - less : to, form, PALE, a, b, '') }
}

type Ground = (u: number, w: number) => number
export function walls(s: Shape, ground: (x: number, z: number) => number) {
  const under = ({ left: [x, z], turn }: Wall) => (u: number) => { const c = Math.cos(turn), n = Math.sin(turn); return ground(x + u * c - n, z + u * n + c) - BASE }
  for (const i of [...SIDES, LEFT, RIGHT]) {
    const wall = WALLS[i], { long } = wall, wing = i === LEFT || i === RIGHT, n = wing ? 1 : Math.max(1, Math.round(long / 5)), step = long / n, [r, sill, spring] = wing ? [0.92, 1.2, 4.05] : [1.18, 1.3, 3.9]
    before(s, wall, BASE); foot(s, wall, under(wall))
    for (let k = 0; k < n; k++) { const [a, b] = [k * step, (k + 1) * step], c = (a + b) / 2; low(s, c, a, b, r, sill, spring, own(500 + i, k)); great(s, c, a, b, own(520 + i, k), wing ? 'carved' : 'hood') }
    attic(s, 0, long, wing ? [long / 2 - 0.72, long / 2 + 0.72] : Array.from({ length: n }, (_, k) => (k + 0.5) * step), 540 + i, wing ? 0.42 : TINY.half); belts(s, wall)
    // Broad flat pillars at both corners, but where the walls meet inwards.
    for (const e of [-1, 1] as const) if ((e < 0 ? wall.l : wall.r) > 0.05) { edge(s, wall, e, STRING[1], OVER[0][1] + 0.02, wing ? 1.05 : 0.9, 0.1, CREAM); edge(s, wall, e, LEDGE[1], CORNICE[0][1] + 0.02, wing ? 1.05 : 0.9, 0.08, CREAM) }
    if (wing) { for (const e of [-1, 1]) { ancon(s, long / 2 + e * 1.2, STRING[0] + 0.32, 0.05, 0.85, 0.24, PALE); crown(s, long / 2 + e * (long / 2 - 0.55)) } bud(s, long / 2) }
    else for (let k = 1; k < n; k++) if (n < 4 || k * 2 !== n) bud(s, k * step); else carve(s, 'wealth', k * step, TOP, -0.2, 0.3)
  }
  // The short walls between the wings and the front.
  for (const i of [1, 3]) { const wall = WALLS[i], { long } = wall; before(s, wall, BASE); foot(s, wall, under(wall)); if (small) quad(s, 0, long, 0, COURSE[0][1] + 0.02, 0, GREY); else courses(s, i === 1 ? 0 : -0.06, long + (i === 1 ? 0.06 : 0), 0, COURSE[0][1] + 0.02, () => [], 0, PLAIN); quad(s, 0, long, STRING[1] - 0.04, OVER[0][1] + 0.02, 0, CREAM); quad(s, 0, long, LEDGE[1], CORNICE[0][1] + 0.02, 0, CREAM); belts(s, wall) }
  arcades(s, (u, w) => ground(...at(u, w)) - BASE); hall(s, under)
}

/** Half as wide as the wall behind the porch: to both sides of it the arcades begin. */
export const WITHIN = 10.35
/** The front between the wings but for the wall behind the columns: three arches on either side, one walk behind all of them. */
function arcades(s: Shape, land: Ground) {
  const wall = WALLS[FRONT], face = -3.6, end = wall.long / 2, { at: mids, r, spring, deep } = ARCH, top = COURSE[0][1] + 0.02
  before(s, wall, BASE); foot(s, wall, (u) => land(u - end, face + 1))
  on(s, 0, face)
  for (const e of [-1, 1]) {
    mids.forEach((m, i) => {
      const c = e * m, sides = [i ? (mids[i - 1] + m) / 2 : WITHIN, i < 2 ? (m + mids[i + 1]) / 2 : end].map((v) => v * e).sort((a, b) => a - b), [a, b] = sides
      cell(s, a, b, 0, top, 0, arched(c, r, 0, spring), deep, GREY, PLAIN, small ? 8 : 16)
      hoop(s, c, spring, r, 0, 0.26, 0.1, PLAIN, false, small ? 12 : 32); if (!small) hoop(s, c, spring, r + 0.24, 0, 0.26, 0.16, PLAIN, false, 32)
      // Where the round begins a moulding goes round the pillars, and in between them.
      for (const [p, q] of [[a, c - r], [c + r, b]]) { edged(s, p, q, 0, [[0, spring - 0.34], [0.06, spring - 0.32], [0.06, spring - 0.2], [0.15, spring - 0.13], [0.16, spring - 0.02], [0, spring]], PLAIN, 0, 0, ''); s.box(p, 0, 0, q, 0.42, 0.07, PLAIN, 'kb') }
      for (const [u, k] of [[c - r, 1], [c + r, -1]]) s.box(Math.min(u, u + k * 0.09), spring - 0.3, -deep, Math.max(u, u + k * 0.09), spring - 0.02, 0.1, PLAIN, k > 0 ? 'l' : 'r')
      grille(s, c - r, c + r, 0.02, 1.1, -0.4, 0.13)
      great(s, c, a, b, own(560 + e, i), 'ledge')
    })
    const [a, b] = [e * WITHIN, e * end].sort((p, q) => p - q); attic(s, a, b, mids.map((m) => m * e), 570 + e); before(s, wall, BASE); belts(s, wall, e < 0 ? 0 : end + WITHIN - 0.6, e < 0 ? end - WITHIN + 0.6 : wall.long); on(s, 0, face)
    for (const u of [15.05, 19.75]) bud(s, e * u)
  }
  walk(s, end)
}
/** The walk behind the arches: its floor, a pale ceiling between ribs, round doors in the wall at the back, lanterns. */
function walk(s: Shape, end: number) {
  const back = OPEN + 3.6, front = -ARCH.deep, wall = INNER, doors = [...ARCH.at.flatMap((m) => [-m, m]), ...DOORS.at]
  quad(s, -end, end, 0, CEILING, back, wall); s.flat([[-end, 0, 0], [end, 0, 0], [end, 0, back], [-end, 0, back]], PLAIN).flat([[-end, CEILING, back], [end, CEILING, back], [end, CEILING, front], [-end, CEILING, front]], VAULT)
  s.flat([[-end, 0, front], [-end, 0, back], [-end, CEILING, back], [-end, CEILING, front]], wall).flat([[end, 0, back], [end, 0, front], [end, CEILING, front], [end, CEILING, back]], wall)
  for (const c of doors) {
    const r = 0.95, from = 3.5; rounded(s, c, 0.02, from, r, back + 0.02, own(580, Math.round(c * 3)), SASH, 4); hoop(s, c, from, r, back, 0.26, 0.1, PLAIN, false, small ? 8 : 14); for (const e of [-1, 1]) s.box(c + e * (r + 0.13) - 0.13, 0, back, c + e * (r + 0.13) + 0.13, from, back + 0.08, PLAIN, 'kbt')
    s.box(c - r, 0.02, back + 0.02, c + r, 1.05, back + 0.08, SASH, 'kb'); if (!small) for (const e of [-1, 1]) s.box(c + e * r * 0.5 - 0.34, 0.2, back + 0.08, c + e * r * 0.5 + 0.34, 0.9, back + 0.115, SASH, 'k')
  }
  for (const u of [WITHIN, 15.05, 19.75, 5.91, 1.97].flatMap((v) => [-v, v])) { s.box(u - 0.32, 0, back, u + 0.32, CEILING, back + 0.16, PLAIN, 'kbt').box(u - 0.32, CEILING - 0.42, back + 0.16, u + 0.32, CEILING, front, VAULT, 'kft') }
  for (const c of doors) lantern(s, c, 4.75, (back + front) / 2, CEILING - 4.75, 1.15)
}
/** The five doors behind the columns: where, half as wide, where their round begins. */
export const DOORS = { at: [-7.88, -3.94, 0, 3.94, 7.88], r: 1, spring: 4.15 }

/** The hall behind, lower than the house and round at its end: two rows of plain windows. */
function hall(s: Shape, under: (wall: Wall) => (u: number) => number) {
  const { eaves, top } = HALL, crest: Form = [[0, eaves - 0.25], [0.06, eaves - 0.23], [0.06, eaves], [0.14, eaves + 0.08], [0.4, eaves + 0.14], [0.42, eaves + 0.3], [0.5, eaves + 0.42], [-0.02, eaves + 0.46], [-0.02, top - 0.12], [0.06, top - 0.08], [0.06, top], [-0.4, top + 0.02]]
  for (const i of ROUNDED) {
    const wall = WALLS[i], { long, l, r } = wall, c = long / 2; before(s, wall, BASE); foot(s, wall, under(wall))
    if (long < 4) { quad(s, 0, long, 0, COURSE[0][1] + 0.02, 0, GREY); quad(s, 0, long, STRING[1] - 0.04, eaves - 0.23, 0, CREAM) }
    else {
      cell(s, 0, long, 0, COURSE[0][1] + 0.02, 0, arched(c, 0.95, 1.4, 3.9), 0.3, GREY, PLAIN, N); rounded(s, c, 1.4, 3.9, 0.95, -0.3, own(600, i), SASH, 3); hoop(s, c, 3.9, 0.95, 0, 0.3, 0.1, PLAIN, false, small ? 8 : 14); barred(s, [c - 0.95, c + 0.95, 1.45, 3.9], -0.12, small ? 0.4 : 0.19, [0.5])
      cell(s, 0, long, STRING[1] - 0.04, eaves - 0.23, 0, arched(c, 0.82, 7.7, 10.2), 0.3, CREAM, PALE, N); rounded(s, c, 7.7, 10.2, 0.82, -0.3, own(610, i), SASH, 1); hoop(s, c, 10.2, 0.82, 0, 0.28, 0.1, PALE, false, small ? 8 : 14); s.box(c - 1.1, 7.5, 0, c + 1.1, 7.7, 0.2, PALE, 'k')
    }
    moulding(s, 0, long, COURSE, PALE, l, r, ''); moulding(s, 0, long, crest, PALE, l, r, '')
  }
}
