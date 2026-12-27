/** The Palacio de Buenavista, 1777 and later, over the trees of its garden: a storey of white stone, red walls with windows framed in stone, two cornices, an attic between them, a gable on four half columns, a hipped roof of grey slate round two courts. */
import { small } from '../../core/small'
import { bracket, opened, own, street } from '../espana/houses/plan'
import { grown } from '../espana/mould'
import { lit } from '../mayor/arcades'
import { balusters, column, entablature, framed, grille, moulding, plain, strip, type Wall } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { ahead, grooved, pediment, SHUTTER } from './masonry'

/** Its corners, from the south-west round as seen from outside, left to right; its courts. */
export const HULL: Spot[] = [[642.2, -248.5], [709.2, -250], [710.2, -378.7], [639.6, -378.5]]
const COURTS: Spot[][] = [[[657.1, -270.2], [690.6, -271], [690.6, -286.9], [657.4, -286.9]], [[653.7, -306], [693, -306], [693.4, -360.2], [653.2, -360]]]
/** Metres over the ground before it: the storey of stone, the lower cornice from and to, the attic, the upper cornice, the edge and the ridge of the roof. */
export const FOOT = 13.45, STONE = 5, FIRST = 14.3, CORNICE = 16.4, ATTIC = 19.2, UPPER = 19.9, EAVES = 20.8, RIDGE = 25
const RED = lit(paint([0.33, 0.118, 0.075], 'brick', { rough: 0.85 })), PALE = lit(paint([0.56, 0.54, 0.495], 'stone', { rough: 0.78 })), COURSES = lit(paint([0.5, 0.485, 0.445], 'stone', { rough: 0.8 })), JOINT = lit(paint([0.32, 0.31, 0.28], 'stone', { rough: 0.85, shade: 0.3 })), SLATES = paint([0.25, 0.25, 0.245], 'slate', { rough: 0.7 }), TIN = paint([0.4, 0.4, 0.39], 'plain', { rough: 0.6 })

/** How many windows each side has; the garden front has a portico over the middle three. */
export const SIDES = [17, 24, 14, 24] as const
const PORTICO = { bays: 3, out: 0.7 }

function side(s: Shape, wall: Wall, y: number, many: number, k: number) {
  const { long, l, r } = wall, bay = (long - 2) / many, front = k === 0, plainly = k > 1
  ahead(s, wall, y)
  const holes: number[][] = [], open = (h: number[], seed: number, rows: number[]) => { holes.push(h); opened(s, h, 0.3, own(seed, k), PALE, SHUTTER, 2, rows) }
  for (let i = 0; i < many; i++) {
    const c = 1 + bay * (i + 0.5), mid = front && Math.abs(i - (many - 1) / 2) <= 1, seed = k * 1000 + i * 7
    open([c - 0.68, c + 0.68, 1.1, 4], seed, [0.7]); framed(s, holes[holes.length - 1], 0, 0.2, 0.1, PALE, 0.14)
    const a = [c - 0.68, c + 0.68, 5.75, 8.85], b = [c - 0.66, c + 0.66, 10.35, 12.75], t = [c - 0.58, c + 0.58, CORNICE + 0.55, 18.6]
    open(a, seed + 1, [0.72]); framed(s, a, 0, 0.22, 0.09, PALE); open(b, seed + 2, [0.68]); framed(s, b, 0, 0.2, 0.08, PALE, 0.14); open(t, seed + 3, [0.6]); framed(s, t, 0, 0.17, 0.07, PALE)
    if (plainly) continue
    // A ledge or a gable over the windows of the first floor, a balcony of iron before them.
    if (front && !mid && i % 2) pediment(s, c, 9.15, 1.08, 0.72, 0.3, PALE); else s.box(c - 1, 9.16, 0, c + 1, 9.32, 0.26, PALE, 'k')
    if (front) { s.box(c - 1.05, 5.52, 0, c + 1.05, 5.68, 0.62, PALE, 'k'); if (!mid) { grille(s, c - 1, c + 1, 5.68, 6.62, 0.56, 0.16); for (const e of [-1, 1]) bracket(s, c + e * 0.8, 5.52, 0.18, 0.4, 0.5, PALE) } }
  }
  const between = (v0: number, v1: number) => holes.filter((h) => h[2] < v1 && h[3] > v0)
  plain(s, 0, long, -4, STONE, between(-4, STONE), COURSES); plain(s, 0, long, STONE, EAVES, between(STONE, EAVES), RED)
  // Joints between the courses of the storey of stone.
  for (let v = 0.55; v < STONE; v += small ? 1.1 : 0.55) { let u = 0; for (const h of [...between(v - 0.05, v + 0.05).sort((p, q) => p[0] - q[0]), [long, long]]) { const end = h[0] - (h[0] < long ? 0.22 : 0); if (end > u) s.box(u, v - 0.035, 0, end, v + 0.035, 0.004, JOINT, 'klrtb'); u = h[1] + 0.22 } }
  moulding(s, 0, long, [[0.16, -4], [0.16, 0.75], [0, 0.85]], COURSES, l, r, ''); moulding(s, 0, long, strip(STONE - 0.1, STONE + 0.4, 0.2), PALE, l, r, ''); if (!plainly) moulding(s, 0, long, strip(9.7, 9.95, 0.08), PALE, l, r, '')
  moulding(s, 0, long, entablature(FIRST, CORNICE, 0.85), PALE, l, r, ''); moulding(s, 0, long, entablature(ATTIC, UPPER, 0.5), PALE, l, r, '')
  for (let i = 0, n = Math.round(long / (small ? 1.4 : 0.7)); i < n; i++) { const u = ((i + 0.5) * long) / n; s.box(u - 0.13, CORNICE - 0.62, 0, u + 0.13, CORNICE - 0.42, 0.6, PALE, 'kt') }
  // The corners, and on the garden front the edges of its middle.
  for (const u of [0.12, long - 0.12]) { const [a, b] = u < 1 ? [u, u + 0.9] : [u - 0.9, u]; grooved(s, a, b, STONE + 0.45, FIRST - 0.05, 0.1, PALE, JOINT, u < 1 ? 0.22 : -0.22, 0.6); grooved(s, a, b, CORNICE + 0.1, ATTIC - 0.05, 0.1, PALE, JOINT, u < 1 ? 0.22 : -0.22, 0.6) }
  // The edge of the roof, and its slope up to the ridge.
  moulding(s, 0, long, [[0, EAVES - 0.12], [1.1, EAVES - 0.05], [1.2, EAVES + 0.08], [1.05, EAVES + 0.12]], TIN, l, r, '')
  if (front) portico(s, long / 2, bay)
}
/** Half columns over the storey of stone, a gable on them, a balcony across. */
function portico(s: Shape, c: number, bay: number) {
  const half = bay * PORTICO.bays / 2 + 0.55, { out } = PORTICO
  s.box(c - half, -2, 0, c + half, STONE - 0.1, 0.12, COURSES, 'kbr'); s.box(c - half - 0.15, STONE - 0.15, 0, c + half + 0.15, STONE + 0.35, out + 0.35, PALE, 'k')
  for (let i = 0; i <= PORTICO.bays; i++) column(s, c + (i - PORTICO.bays / 2) * bay, 0.1, STONE + 0.35, FIRST, 0.42, 'rolled', PALE, small ? 8 : 14)
  balusters(s, c - half + 0.4, c + half - 0.4, STONE + 0.35, out + 0.1, 1, PALE)
  s.box(c - half - 0.1, FIRST, 0, c + half + 0.1, CORNICE, out, PALE, 'k'); moulding(s, c - half - 0.1, c + half + 0.1, entablature(FIRST, CORNICE, 0.85, out), PALE)
  pediment(s, c, CORNICE, half + 1.3, 2.5, out + 0.95, PALE)
}

/** Four slopes up to the ridge, down again to the courts. */
function roof(s: Shape, y: number) {
  s.stand(0, y, 0)
  const outer = grown(HULL, 1.1), ridge = grown(HULL, -8.4), at = ([x, z]: Spot, v: number): P3 => [x, v, z]
  outer.forEach((a, i) => { const j = (i + 1) % 4; s.flat([at(a, EAVES + 0.1), at(outer[j], EAVES + 0.1), at(ridge[j], RIDGE), at(ridge[i], RIDGE)], SLATES) })
  // Between the courts lies one more wing.
  const mid = -296.4, [sw, se, ne, nw] = ridge, west: Spot = [sw[0] + (nw[0] - sw[0]) * 0.4, mid], east: Spot = [se[0] + (ne[0] - se[0]) * 0.4, mid]
  for (const [ring, court] of [[[sw, se, east, west], COURTS[0]], [[west, east, ne, nw], [...COURTS[1]]]] as const) ring.forEach((a, i) => { const j = (i + 1) % 4; s.flat([at(a, RIDGE), at(ring[j], RIDGE), at(court[j], EAVES), at(court[i], EAVES)], SLATES) })
  for (let i = 0; i < 4; i++) s.bar(at(ridge[i], RIDGE), at(ridge[(i + 1) % 4], RIDGE), 0.3, 0.14, TIN)
}
export const buenavista: Thing = {
  name: 'Palacio de Buenavista', holes: [], lamps: [], room: [], posts: [],
  build(s) { street(HULL, true).forEach((wall, k) => side(s, wall, FOOT, SIDES[k], k)); roof(s, FOOT); s.stand(0, 0, 0) },
}
