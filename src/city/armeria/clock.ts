/** The front of the Royal Palace on the great court, under the clock: a porch of four granite columns with a balcony, four great columns over it, the gable with the gilded dial and the royal arms, and the bell in its iron cage; two doors with fans of iron at its sides, urns along the balustrade. The long walls are bays from Blender, see KITS in layout.ts. */
import { small } from '../../core/small'
import type { Halo, Thing } from '../thing'
import type { Lamp } from '../../light/lamps'
import { Carver, dragged, posts } from '../cibeles/masonry'
import { lid, run, slab } from '../espana/mould'
import { lit } from '../mayor/arcades'
import { balusters, column, DARK, entablature, framed, glazed, moulding, pane, plain, reveal, ring } from '../oriente/opera/plan'
import { CORNICE, FLOOR, LIME, RAIL, urn, WORN } from '../oriente/palace'
import { paint, type P3, type Shape } from '../shape'
import { turned, type Spot } from '../thing'
import { along, GOLD, GRANITE, here, IRON, PALE, scrolls } from './iron'
import { at, ORIGIN } from './places'
import { courses, edged, footed, GREY, INNER, SCONCE, sconce, SHADE, WHITE } from './walls'

/** Its middle, the plane of the long walls beside it, and half as wide as the part that steps forward; the same as the mass in tools/city/marks.py. */
export const CLOCK = { u: 0.15, w: -146.5, half: 10.2 }
/** The columns, from the middle; the doors between them; how far before the walls the columns, the edge of the balcony and the walls behind them stand. */
const COLUMNS = [-9.05, -3.2, 3.2, 9.05], DOORS = [-6.15, 0, 6.15], OUT = 1.45, EDGE = 2.55, BACK = -0.5, WALL = 0.5
const BEAM = 8.4, BALCONY = 9.6, FOOT_ = 10.4, HEAD = 27.4
/** The gable: up to its foot, its cornice, the rail over it; where the dial hangs and how large it is; where the flags fly. */
const PLINTH = 32.6, TOP = 39, DIAL = { v: 35.75, r: 1.5 }, POLES = { u: 8.7, high: 53.4 }
const WALLS = lit(paint([0.4, 0.385, 0.35], 'blocks', { rough: 0.8 })), NIGHT = paint([0.02, 0.021, 0.022], 'plain', { rough: 0.5 }), FACE = lit(paint([0.55, 0.56, 0.55], 'plain', { rough: 0.4 })), WAN = lit(paint([0.44, 0.41, 0.355], 'stone', { rough: 0.86, shade: 0.15 }))
const carved = new Carver()

/** A door under a fan of iron, in a frame of pale stone: half as wide, up to its beam, the round over it, in a wall at w. */
function fanned(s: Shape, c: number, half: number, high: number, w: number, deep: number, seed: number) {
  const n = small ? 10 : 18, wide = 0.42, from = high + 0.36, bow = (r: number): Spot[] => along(n, (t) => [c + Math.cos(Math.PI * (1 - t)) * r, from + Math.sin(Math.PI * t) * r]), back = w - deep
  // The sides, the round, and the frame before them.
  for (const e of [-1, 1]) { const a = c + e * half, f: P3[] = [[a, 0, w], [a, 0, back], [a, from, back], [a, from, w]]; s.flat(e < 0 ? f : f.reverse(), PALE); s.box(Math.min(a, a + e * wide), 0, w, Math.max(a, a + e * wide), from, w + 0.14, PALE, 'kb') }
  bow(half).slice(1).forEach((q, i) => { const p = bow(half)[i]; s.flat([[...q, w], [...p, w], [...p, back], [...q, back]].map((v) => v as unknown as P3), PALE) })
  ring(s, c, half, from, wide, w, 0.14, PALE, n)
  s.box(c - 0.24, from + half - 0.06, w, c + 0.24, from + half + wide + 0.2, w + 0.3, PALE, 'k')
  pane(s, [c - half, c + half, from, from + half], back, DARK)
  // What the pane leaves open beside the round lies behind the wall. White leaves, glazed; the beam over them.
  s.box(c - half, high, back, c + half, from, back + 0.22, PALE, 'klr')
  for (const e of [-1, 1]) { const [a, b] = [c + e * half, c + e * (half - 0.12)].sort((p, q) => p - q); s.box(a, 0, back, b, high, back + 0.1, WHITE, 'kb') }
  const cols = half > 1.7 ? 4 : 3
  glazed(s, [c - half + 0.1, c + half - 0.1, 0.12, high], back, seed, cols * 2, [0.12, 0.3, 0.48, 0.66, 0.74], 0.075, WHITE)
  for (let i = 0; i < cols; i++) { const u0 = c - half + 0.1 + (i * (half * 2 - 0.2)) / cols; s.box(u0 + 0.06, 0.1, back, u0 + (half * 2 - 0.2) / cols - 0.06, 0.95, back + 0.07, WHITE, 'kb') }
  // The fan: rays between two rounds, a bud at the end of each, a crown of gold in the middle.
  const p = (a: number, r: number): P3 => [c + Math.cos(a) * r, from + Math.sin(a) * r, back + 0.07], many = small ? 9 : 15
  for (let i = 1; i < many; i++) { const a = (i / many) * Math.PI; s.bar(p(a, half * 0.32), p(a, half * 0.86), 0.026, 0.026, IRON, [0, 0, 1]); if (!small) for (const e of [-1, 1]) s.tube([p(a, half * 0.62), p(a + e * 0.055, half * 0.74), p(a + e * 0.05, half * 0.84), p(a, half * 0.87)], 0.014, IRON, 4) }
  for (const r of [0.32, 0.88]) s.tube(along(n, (t) => p(t * Math.PI, half * r)), 0.022, IRON, 4)
  s.tube([[c - half * 0.24, from + 0.06, back + 0.1], [c + half * 0.24, from + 0.06, back + 0.1]], 0.04, GOLD, 5)
  for (const e of [-0.24, -0.12, 0, 0.12, 0.24]) s.tube([[c + e * half, from + 0.08, back + 0.1], [c + e * half * 1.25, from + 0.22, back + 0.1], [c, from + 0.4, back + 0.1]], 0.02, GOLD, 4)
  s.box(c - half - 0.3, -0.2, back, c + half + 0.3, 0.1, w + 0.45, GRANITE, 'kb')
}
/** What the courses leave free for such a door. */
const spare = (doors: { c: number; half: number; high: number }[]) => (v0: number, v1: number) => doors.flatMap(({ c, half, high }): [number, number][] => { const from = high + 0.36, r = half + 0.02, d = v1 < from ? half + 0.36 : v0 > from + r ? 0 : Math.sqrt(Math.max(r * r - Math.max(v0 - from, 0) ** 2, 0)); return d > 0.1 ? [[c - d, c + d]] : [] })

function porch(s: Shape) {
  const { half } = CLOCK, doors = DOORS.map((c) => ({ c, half: c ? 1.4 : 1.95, high: c ? 5.65 : 5.75 }))
  courses(s, -half, half, 0, 9, spare(doors), BACK)
  doors.forEach(({ c, half: h, high }, i) => fanned(s, c, h, high, BACK, 0.5, 0.2 + i * 0.23))
  footedBetween(s, doors)
  for (const e of [-1, 1]) { const f: P3[] = [[e * half, 0, 0], [e * half, 0, BACK], [e * half, BALCONY, BACK], [e * half, BALCONY, 0]]; s.flat(e < 0 ? f : f.reverse(), INNER) }
  for (const u of COLUMNS) {
    s.box(u - 0.5, 0, BACK, u + 0.5, BEAM, BACK + 0.24, GRANITE, 'kbt').box(u - 0.58, BEAM - 0.4, BACK, u + 0.58, BEAM, BACK + 0.34, PALE, 'k')
    s.box(u - 0.8, -0.3, OUT - 0.8, u + 0.8, 0.3, OUT + 0.8, PALE, 'b').box(u - 0.7, 0.3, OUT - 0.7, u + 0.7, 1.28, OUT + 0.7, PALE, 'tb').box(u - 0.8, 1.28, OUT - 0.8, u + 0.8, 1.46, OUT + 0.8, PALE)
    s.lathe([[0.8, 1.46], [0.84, 1.56], [0.8, 1.68], [0.67, 1.74], [0.72, 1.84], [0.64, 1.9]], 18, PALE, u, OUT).lathe([[0.62, 1.9], [0.62, 3.6], [0.585, 5.8], [0.53, 7.8]], 18, GRANITE, u, OUT).lathe([[0.55, 7.8], [0.6, 7.83], [0.6, 7.89], [0.54, 7.93], [0.54, 8.06], [0.74, 8.2]], 18, PALE, u, OUT).box(u - 0.76, 8.2, OUT - 0.76, u + 0.76, BEAM, OUT + 0.76, PALE, '')
  }
  // The beam from column to column, the ceiling behind it, the slab of the balcony with its moulded edge.
  const a = COLUMNS[0] - 0.62, b = -a
  s.box(a, BEAM, OUT - 0.6, b, 9.02, OUT + 0.62, PALE, 't')
  for (const u of COLUMNS) s.box(u - 0.5, BEAM, BACK, u + 0.5, 8.95, OUT - 0.55, PALE, 'kft')
  s.flat([[-half, 8.95, BACK], [half, 8.95, BACK], [half, 8.95, OUT], [-half, 8.95, OUT]], SHADE)
  const edge: Spot[] = [[-half - 0.25, 0], [-half - 0.25, EDGE - 0.35], [half + 0.25, EDGE - 0.35], [half + 0.25, 0]]
  run(s, edge, [[-0.75, 9.02], [0, 9.04], [0.04, 9.2], [0.24, 9.32], [0.3, 9.42], [0.35, 9.5], [0.35, BALCONY], [-0.4, BALCONY + 0.02]], PALE, false)
  lid(s, [[-half - 0.3, EDGE], [half + 0.3, EDGE], [half + 0.3, 0], [-half - 0.3, 0]], BALCONY, PALE); lid(s, [[-half - 0.2, EDGE - 0.4], [half + 0.2, EDGE - 0.4], [half + 0.2, 0], [-half - 0.2, 0]], 9.03, SHADE, true)
  // The balustrade: posts of stone over the columns.
  const line = [-half, ...COLUMNS.slice(1, 3), half], z = EDGE - 0.4
  for (const u of line) s.box(u - 0.42, BALCONY, z - 0.24, u + 0.42, 10.78, z + 0.24, LIME, 'b')
  for (let i = 0; i < 3; i++) balusters(s, line[i] + 0.42, line[i + 1] - 0.42, BALCONY, z, 1.14, LIME)
  for (const e of [-1, 1]) posts(s, e < 0 ? [[-half, WALL], [-half, z - 0.24]] : [[half, z - 0.24], [half, WALL]], BALCONY, 1.14, LIME)
}
/** The pale foot of the wall, but for the doors. */
function footedBetween(s: Shape, doors: { c: number; half: number }[]) { let from = -CLOCK.half; for (const { c, half } of [...doors, { c: CLOCK.half + 0.42, half: 0 }]) { const to = c - half - 0.42; if (to > from) footed(s, from, to, BACK); from = c + half + 0.42 } }

function storey(s: Shape) {
  const { half } = CLOCK, w = WALL
  const windows = DOORS.map((c) => [c - 0.92, c + 0.92, BALCONY + 0.12, 15]), highs = DOORS.map((c) => [c - 0.8, c + 0.8, c ? 23.2 : 25.4, 26.4])
  plain(s, -half, half, BALCONY, HEAD, [...windows, ...highs], WALLS, w)
  for (const e of [-1, 1]) { const f: P3[] = [[e * half, BALCONY, w], [e * half, BALCONY, 0], [e * half, HEAD, 0], [e * half, HEAD, w]]; s.flat(e < 0 ? f.reverse() : f, WALLS) }
  windows.forEach((o, i) => {
    const c = DOORS[i], n = small ? 10 : 18, from = 15.72, r = 1.22
    reveal(s, o, w, 0.4, LIME); glazed(s, o, w - 0.4, (0.31 + i * 0.29) % 1, 2, [0.22, 0.42, 0.62, 0.82], 0.06, WHITE)
    // A sunk frame that ends in a round, a blind half shell in it, a moulding round that.
    framed(s, o, w, 0.3, 0.16, LIME); s.box(c - 1.5, 15.3, w, c + 1.5, 15.72, w + 0.34, LIME, 'k')
    ring(s, c, r, from, 0.36, w, 0.2, LIME, n); s.flat(along(n, (t): P3 => [c + Math.cos(t * Math.PI) * r, from + Math.sin(t * Math.PI) * r, w + 0.012]), WAN)
    if (!small) for (let k = 1; k < 8; k++) { const a = (k / 8) * Math.PI; s.tube([[c + Math.cos(a) * 0.2, from + 0.05 + Math.sin(a) * 0.2, w + 0.05], [c + Math.cos(a) * r * 0.7, from + Math.sin(a) * r * 0.7, w + 0.12], [c + Math.cos(a) * r * 0.93, from + Math.sin(a) * r * 0.93, w + 0.03]], [0.03, 0.1, 0.05], LIME, 5) }
    for (const e of [-1, 1]) s.box(c + e * 1.66 - 0.16, BALCONY, w, c + e * 1.66 + 0.16, 15.3, w + 0.1, LIME, 'kb')
    s.box(c - 0.2, from + r - 0.05, w, c + 0.2, from + r + 0.52, w + 0.32, LIME, 'k')
  })
  highs.forEach((o, i) => { reveal(s, o, w, 0.35, LIME); glazed(s, o, w - 0.35, (0.11 + i * 0.41) % 1, 2, [0.5], 0.055, WHITE); framed(s, o, w, 0.26, 0.13, LIME, 0.2) })
  // Sunk panels with garlands between the two rows; in the middle the shield of the house in a wreath of scrolls.
  for (const c of [DOORS[0], DOORS[2]]) { const o = [c - 1.35, c + 1.35, 19.1, 21.5]; framed(s, o, w, 0.2, 0.12, LIME); s.box(o[0] + 0.2, 19.3, w, o[1] - 0.2, 21.3, w + 0.07, WAN, 'k'); carved.put(s, 'festoon', c, 19.75, w + 0.12, 0.62); carved.put(s, 'bracket', c, 21.72, w + 0.05, 0.75) }
  s.box(-1.75, 18.55, w, 1.75, 24.9, w + 0.14, LIME, 'k'); dragged(s, [[1.95, 24.8], [1.2, 25.05], [0, 25.55], [-1.2, 25.05], [-1.95, 24.8]].reverse() as Spot[], [[0, w], [0, w + 0.3], [0.2, w + 0.42], [0.3, w]], LIME)
  carved.put(s, 'crest', 0, 19.15, w + 0.16, 1.02)
  for (const u of COLUMNS) {
    // The pilaster behind, the pedestal, the column.
    s.box(u - 1.02, FOOT_, w, u + 1.02, HEAD - 0.9, w + 0.26, LIME, 'ktb').box(u - 1.12, HEAD - 0.9, w, u + 1.12, HEAD, w + 0.4, LIME, 'kt')
    s.box(u - 1.05, BALCONY, w, u + 1.05, FOOT_, w + 1.42, LIME, 'kb'); column(s, u, w + 0.52, FOOT_, HEAD, 0.68, 'leaves', LIME, 16)
  }
  moulding(s, -half + 0.1, half - 0.1, entablature(HEAD - 0.05, CORNICE, 1.3, WALL + 1.18), LIME)
  lid(s, [[-half, WALL + 2.4], [half, WALL + 2.4], [half, -2], [-half, -2]], CORNICE + 0.02, WORN)
}

/** The gable over the cornice: its middle swings up round the arms. */
function gable(s: Shape) {
  const f = WALL + 0.9, back = -2.2, wide = 9
  s.box(-wide - 0.35, CORNICE, back, wide + 0.35, PLINTH - 0.25, f + 0.32, LIME, 'b').box(-wide - 0.45, PLINTH - 0.25, back, wide + 0.45, PLINTH, f + 0.45, LIME, 'b')
  s.box(-wide, PLINTH, back, wide, TOP + 0.05, f, WALLS, 'bt')
  // The line of the cornice, from the left: level, then up in an S and round over the arms.
  const right: Spot[] = [[4.3, TOP], [3.6, TOP + 0.08], [3, TOP + 0.36], [2.55, TOP + 0.95], [2.35, TOP + 1.75], [2.05, TOP + 2.55], [1.45, TOP + 3.15], [0.7, TOP + 3.45]], swing: Spot[] = [...right.map(([u, v]): Spot => [-u, v]), [0, TOP + 3.52], ...[...right].reverse()]
  slab(s, [[-3.6, TOP], [3.6, TOP], ...[...swing].reverse().slice(1, -1)], back + 0.6, f, WALLS, false, 'k')
  const form = [[0, 0], [0, 0.14], [0.12, 0.24], [0.26, 0.3], [0.36, 0.66], [0.56, 0.84], [0.66, 0.98], [0.86, 1.02], [0.98, 0]].map(([o, z]) => [o * 1.05, f + z] as const)
  dragged(s, swing, form, LIME, false)
  for (const e of [-1, 1]) {
    const line = (e < 0 ? [[-wide, back], [-wide, f], [-4.3, f]] : [[4.3, f], [wide, f], [wide, back]]) as Spot[]
    run(s, line, form.map(([o, z]) => [z - f, TOP + o] as const), LIME, false)
    const roof: Spot[] = [[e * 2.6, f + 0.9], [e * (wide + 0.9), f + 0.9], [e * (wide + 0.9), back], [e * 2.6, back]]; lid(s, roof, TOP + 1.02, WORN)
    // The balustrade over it, with posts at its ends: an urn over the inner one, the pole of a flag out of the outer one.
    const v = TOP + 1.02, z = f + 0.45
    s.box(e * POLES.u - 0.75, v, z - 0.75, e * POLES.u + 0.75, v + 1.4, z + 0.4, LIME, 'b').box(e * POLES.u - 0.83, v + 1.4, z - 0.83, e * POLES.u + 0.83, v + 1.56, z + 0.48, LIME)
    s.box(e * 3.45 - 0.5, v, z - 0.5, e * 3.45 + 0.5, v + 1.4, z + 0.4, LIME, 'b').box(e * 3.45 - 0.57, v + 1.4, z - 0.57, e * 3.45 + 0.57, v + 1.54, z + 0.47, LIME)
    const [a, b] = [e * 3.95, e * (POLES.u - 0.75)].sort((p, q) => p - q); balusters(s, a, b, v, z, 1.4, LIME); posts(s, e < 0 ? [[-POLES.u - 0.2, back], [-POLES.u - 0.2, z - 0.75]] : [[POLES.u + 0.2, z - 0.75], [POLES.u + 0.2, back]], v, 1.4, LIME)
    vase(s, e * 3.45, v + 1.54, z, 1.95); vase(s, e * POLES.u, v + 1.56, z - 0.1, 1.9)
    s.lathe([[0.085, v + 3.2], [0.075, 47], [0.05, POLES.high]], 8, WHITE, e * POLES.u, z - 0.1).lathe([[0, POLES.high], [0.14, POLES.high + 0.14], [0, POLES.high + 0.3]], 8, GOLD, e * POLES.u, z - 0.1)
    // Panels with a sun in relief, its rays over the whole field; kings on pedestals beside them.
    const c = e * 5.95, field = [c - 1.42, c + 1.42, 33.45, 38.1]
    framed(s, field, f, 0.24, 0.16, LIME); s.box(field[0], field[2], f, field[1], field[3], f + 0.03, WAN, 'k'); sun(s, c, e, f)
    for (const [k, u] of [8.55, 3.05].entries()) { s.box(e * u - 0.72, CORNICE, f, e * u + 0.72, 33.55, f + 0.95, LIME, 'kb').box(e * u - 0.82, 33.55, f, e * u + 0.82, 33.8, f + 1.05, LIME, 'k').box(e * u - 0.62, 33.8, f, e * u + 0.62, TOP, f + 0.12, LIME, 'ktb'); carved.put(s, (['king_a', 'king_c', 'king_e', 'king_b'] as const)[k + (e > 0 ? 2 : 0)], e * u, 33.8, f + 0.55, 1.08) }
  }
  dial(s, f)
  carved.put(s, 'royal', 0, TOP - 0.55, f + 0.55, 1.42); carved.put(s, 'swag', 0, 33.55, f + 0.16, 0.7)
  bell(s, -0.4)
}
/** A tall vase of stone with a lid. */
const vase = (s: Shape, u: number, v: number, w: number, high: number) => s.lathe(([[0.26, 0], [0.26, 0.08], [0.1, 0.14], [0.09, 0.22], [0.27, 0.36], [0.31, 0.5], [0.24, 0.58], [0.13, 0.66], [0.2, 0.74], [0.18, 0.84], [0.05, 0.9], [0.07, 0.95], [0, 1]] as const).map(([r, y]) => [r * high * 0.72, v + y * high] as const), small ? 8 : 14, LIME, u, w)
function sun(s: Shape, c: number, e: number, w: number) {
  // Half a face at the lower corner next to the clock, twelve rays that run out over the panel, a belt with signs across them.
  const x = c - e * 0.75, y = 34.35, ray = (a: number, r: number, z: number): P3 => [Math.min(Math.max(x + e * Math.cos(a) * r, c - 1.36), c + 1.36), Math.min(Math.max(y + Math.sin(a) * r, 33.5), 38.05), w + z]
  for (let i = 0; i < 13; i++) { const a = -0.5 + (i / 12) * 2.6; s.tube([ray(a, 0.5, 0.05), ray(a, 1.4, 0.09), ray(a, i % 2 ? 2.3 : 3.4, 0.04)], [0.05, 0.075, 0.02], LIME, 4) }
  s.lathe([[0, 0.16], [0.24, 0.13], [0.4, 0.04]].map(([r, z]) => [r, y + z] as const), 12, LIME, x, w)
  s.lathe([[0.001, y - 0.42], [0.3, y - 0.3], [0.42, y], [0.3, y + 0.3], [0.001, y + 0.42]], 14, LIME, x, w, 0.42)
  dragged(s, along(small ? 5 : 9, (t): Spot => [c - e * 1.3 + e * t * 2.6, 36.9 - t * 1.9 + Math.sin(t * Math.PI) * 0.35]).sort((p, q) => p[0] - q[0]), [[-0.2, w], [-0.2, w + 0.12], [0.2, w + 0.12], [0.2, w]], WAN)
}
/** The dial: a gilded ring with its marks, two hands of gold on a pale field, in a square of stone. */
function dial(s: Shape, f: number) {
  const { v, r } = DIAL, n = small ? 20 : 36, on = (a: number, d: number, z: number): P3 => [Math.sin(a) * d, v + Math.cos(a) * d, f + z], full = (i: number) => (i / n) * Math.PI * 2
  framed(s, [-2, 2, v - 2, v + 2], f, 0.22, 0.2, LIME); s.box(-2, v - 2, f, 2, v + 2, f + 0.05, LIME, 'k')
  for (let i = 0; i < n; i++) {
    const [a, b] = [full(i), full(i + 1)]
    s.flat([on(a, 0, 0.1), on(b, r * 0.66, 0.1), on(a, r * 0.66, 0.1)], FACE).flat([on(a, r * 0.66, 0.1), on(b, r * 0.66, 0.1), on(b, r * 0.7, 0.2), on(a, r * 0.7, 0.2)], GOLD).flat([on(a, r * 0.7, 0.2), on(b, r * 0.7, 0.2), on(b, r * 0.98, 0.2), on(a, r * 0.98, 0.2)], GOLD).flat([on(a, r * 0.98, 0.2), on(b, r * 0.98, 0.2), on(b, r * 1.04, 0.06), on(a, r * 1.04, 0.06)], GOLD)
  }
  const dark = paint([0.05, 0.035, 0.015], 'plain', { rough: 0.5 })
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, side = (d: number, q: number): P3 => { const p = on(a, d, 0.21); return [p[0] + Math.cos(a) * q, p[1] - Math.sin(a) * q, p[2]] }, h = i % 3 ? 0.035 : 0.06; s.flat([side(r * 0.75, h), side(r * 0.93, h), side(r * 0.93, -h), side(r * 0.75, -h)], dark, true); if (!(i % 3)) s.flat([side(r * 0.75, h + 0.07), side(r * 0.93, h + 0.07), side(r * 0.93, h + 0.05), side(r * 0.75, h + 0.05)], dark, true) }
  // Twenty past seven, about when the lamps are lit.
  for (const [a, long, wide] of [[(4 / 12) * Math.PI * 2, 0.9, 0.05], [(7.33 / 12) * Math.PI * 2, 0.6, 0.07]] as const) { const tip = on(a, r * long, 0.27), tail = on(a, -r * 0.22, 0.27), x = Math.cos(a) * wide, y = -Math.sin(a) * wide, m = on(a, r * long * 0.72, 0.27); s.flat([[tail[0] - x, tail[1] - y, tail[2]], [tail[0] + x, tail[1] + y, tail[2]], [m[0] + x, m[1] + y, m[2]], tip, [m[0] - x, m[1] - y, m[2]]], GOLD, true) }
  s.lathe([[0, v - 0.1], [0.1, v], [0, v + 0.1]], 8, GOLD, 0, f + 0.27)
}
/** The bell in its cage of iron, with bows up to a spike and its vane. */
function bell(s: Shape, w: number) {
  const foot = TOP + 3.4, deep = 1.35, BRONZE = paint([0.12, 0.1, 0.055], 'plain', { rough: 0.45, metal: 0.7 })
  s.box(-1.7, TOP, w - 1.6, 1.7, foot, w + 0.9, WALLS, 'b')
  for (const x of [-1, 1]) for (const z of [-1, 1]) s.tube([[x * 1.4, foot, w + z * deep * 0.8], [x * 1.32, foot + 1.6, w + z * deep * 0.75], [x * 1.1, foot + 3, w + z * deep * 0.62], [x * 0.55, foot + 4.1, w + z * deep * 0.32], [0, foot + 4.7, w]], 0.05, IRON, 5)
  for (const [v, k] of [[foot + 1.6, 1.32], [foot + 3, 1.1]]) for (const z of [-1, 1]) { s.bar([-k, v, w + z * deep * k * 0.57], [k, v, w + z * deep * k * 0.57], 0.05, 0.05, IRON); s.bar([z * k, v, w - deep * k * 0.57], [z * k, v, w + deep * k * 0.57], 0.05, 0.05, IRON); scrolls(s, 0, v, k * 0.9, 0.5, w + z * deep * k * 0.57, IRON, z > 0, 0.05) }
  s.lathe([[0.62, foot + 0.75], [0.66, foot + 0.82], [0.52, foot + 1], [0.4, foot + 1.5], [0.34, foot + 1.85], [0.18, foot + 2], [0, foot + 2.02]], 14, BRONZE, 0, w).lathe([[0, foot + 0.86], [0.6, foot + 0.84]], 14, NIGHT, 0, w).bar([-1.3, foot + 2.1, w], [1.3, foot + 2.1, w], 0.12, 0.12, IRON)
  s.lathe([[0.05, foot + 4.6], [0.16, foot + 4.8], [0.05, foot + 5]], 8, GOLD, 0, w).lathe([[0.05, foot + 5], [0.02, foot + 8.4]], 6, IRON, 0, w).lathe([[0, foot + 6], [0.12, foot + 6.12], [0, foot + 6.24]], 8, GOLD, 0, w)
  s.flat([[-0.1, foot + 6.9, w], [-0.9, foot + 7.2, w], [-0.7, foot + 6.9, w], [-0.9, foot + 6.6, w]], IRON, true).bar([-0.9, foot + 6.9, w], [0.8, foot + 6.9, w], 0.03, 0.03, IRON)
}

/** The doors in the middle of the long walls, and where they lie. */
const ASIDE = [-23.6, 23.45]
function aside(s: Shape, u: number) {
  const half = 1.72, high = 5.5, wide = 2.68, out = 0.42
  here(s, u, CLOCK.w, FLOOR); const w = out
  courses(s, -wide, wide, 0, 8.7, spare([{ c: 0, half, high }]), w)
  for (const e of [-1, 1]) { const f: P3[] = [[e * wide, -0.3, w - 0.05], [e * wide, -0.3, 0], [e * wide, 8.7, 0], [e * wide, 8.7, w - 0.05]]; s.flat(e > 0 ? f : f.reverse(), GREY) }
  footed(s, -wide, -half - 0.42, w); footed(s, half + 0.42, wide, w)
  fanned(s, 0, half, high, w, 0.38, 0.41); edged(s, -wide - 0.05, wide + 0.05, 0, [[w, 8.4], [w + 0.1, 8.45], [w + 0.12, 8.62], [w + 0.34, 8.75], [w + 0.38, 9], [0, 9.12]], PALE)
}
/** Boxes of stone for the guards, on both sides of the porch. */
const BOXES = [-12.75, 12.95].map((u): Spot => [u, CLOCK.w + 1.7])
function box(s: Shape) {
  const h = 0.62, high = 2.5
  s.box(-h - 0.1, -0.2, -h - 0.1, h + 0.1, 0.25, h + 0.1, PALE, 'b').box(-h, 0.25, -h, h, high, h, PALE, 'b').box(-h - 0.12, high, -h - 0.12, h + 0.12, high + 0.18, h + 0.12, PALE)
  const line: Spot[] = [[-h, h], [h, h], [h, -h], [-h, -h]]
  run(s, line, [[0.02, high + 0.18], [-0.1, high + 0.42], [-0.3, high + 0.6], [-0.5, high + 0.72], [-h + 0.001, high + 0.76]], PALE); s.lathe([[0.08, high + 0.72], [0.16, high + 0.9], [0.08, high + 1.06], [0, high + 1.08]], 10, PALE)
  s.box(-0.36, 0.05, h, 0.36, 2.05, h + 0.012, NIGHT, 'k')
}

/** A little gable with scrolls at its sides and a vase on top, over the pavilions at both ends. */
function gablet(s: Shape) {
  s.box(-1.9, 0, -0.5, 1.9, 0.45, 0.42, LIME, 'b').box(-0.95, 0.45, -0.38, 0.95, 2.5, 0.3, LIME, 'b')
  slab(s, [[-1.8, 0.45], [-0.9, 0.45], [-0.9, 2.3], [-1.05, 1.5], [-1.35, 0.95]], -0.3, 0.24, LIME); slab(s, [[0.9, 0.45], [1.8, 0.45], [1.35, 0.95], [1.05, 1.5], [0.9, 2.3]], -0.3, 0.24, LIME)
  dragged(s, [[-1.15, 2.5], [-0.6, 2.72], [0, 2.82], [0.6, 2.72], [1.15, 2.5]], [[0, 0], [0, 0.5], [0.22, 0.62], [0.32, 0.62], [0.34, 0]], LIME)
  s.box(-1.1, 2.4, -0.4, 1.1, 2.75, 0.1, LIME, 'b'); carved.put(s, 'escut', 0, 1.42, 0.32, 1.1); vase(s, 0, 3.05, -0.05, 1.75)
}
/** Along the balustrade: an urn over every pilaster; on the pavilions at both ends, a little gable in the middle. */
const long = (from: number, to: number, n: number, w: number): Spot[] => Array.from({ length: n + 1 }, (_, i) => [from + ((to - from) * i) / n, w])
export const URNS: Spot[] = [...long(-36.4, -10.9 - 0.6, 5, CLOCK.w).slice(0, 5), ...long(11.7, 36.3, 5, CLOCK.w).slice(1), [-53.7, -141.5], [-41.7, -141.5], [41.8, -141.7], [54.1, -141.7]]
const GABLETS: Spot[] = [[-47.7, -141.5], [48, -141.7]]
/** Lamps on arms, on the foot of the pilasters. */
const ARMS = [-31.5, -26.2 - 2.4, -18.2, -12.9, 13.1, 18.4, 28.7, 31.4].filter((_, i) => i !== 1 && i !== 6)
const TONE: Halo['tone'] = [0.6, 0.41, 0.19], WARM: Lamp['tone'] = [1, 0.74, 0.44], mid = { x: at(CLOCK.u, CLOCK.w)[0], z: at(CLOCK.u, CLOCK.w)[1], turn: ORIGIN.turn }
const WAY = 0.72

export const clock: Thing = {
  name: 'clock front', holes: [], room: [],
  posts: [...COLUMNS.map((u) => ({ ...spot(u, OUT), r: 0.95 })), ...BOXES.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 0.75 } })],
  lamps: [...ARMS.map((u): Lamp => { const [x, z] = at(u, CLOCK.w + WAY + SCONCE.out); return { x, z, high: SCONCE.high + 0.2, power: 0.7, tone: WARM, reach: 16 } }), ...DOORS.map((u): Lamp => ({ ...spot(u, OUT - 0.6), high: 6.4, power: 0.7, tone: WARM, reach: 12 }))],
  halos: ARMS.flatMap((u) => [-1, 1].map((e): Halo => { const [x, z] = at(u + e * SCONCE.side, CLOCK.w + WAY + SCONCE.out); return { x, y: 0.13 + SCONCE.high + 0.26, z, r: 0.62, tone: TONE } })),
  build(s) {
    carved.list = []
    here(s, CLOCK.u, CLOCK.w, FLOOR); porch(s); storey(s); gable(s)
    for (const u of ASIDE) aside(s, u)
    for (const b of BOXES) { here(s, ...b, 0.13); box(s) }
    for (const [u, w] of URNS) { here(s, u, w + 0.77, FLOOR); urn(s, RAIL) }
    for (const [u, w] of GABLETS) { here(s, u, w + 0.77, FLOOR + RAIL); gablet(s) }
    for (const u of ARMS) { here(s, u, CLOCK.w + WAY, 0.13); sconce(s, 0) }
    s.stand(0, 0, 0)
  },
  figures: () => carved.list.map((f) => ({ ...f, of: 'weathered' as const, lit: true })),
  flags: () => { const [x, z] = turned(mid, -POLES.u, WALL + 1.25); return [{ x, y: FLOOR + POLES.high - 0.15, z, way: [0.94, 0.34], long: 3 }] },
}
function spot(u: number, w: number) { const [x, z] = turned(mid, u, w); return { x, z } }
