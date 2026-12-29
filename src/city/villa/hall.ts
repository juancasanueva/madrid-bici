/** The old town hall of Madrid, begun in 1644: a granite ground floor with barred windows, a first floor of brick between pillars of granite, two doors under the arms of the town, a loggia over the Calle Mayor, slate over all of it. */
import { small } from '../../core/small'
import { arched, cell } from '../almudena/body'
import { pediment } from '../cibeles/masonry'
import { along, quad } from '../cortes/plan'
import { balcony, before, bracket, own, rounded } from '../espana/houses/plan'
import { grown, lid, run } from '../espana/mould'
import { ring } from '../mayor/arcades'
import { framed, glazed, grille, moulding, plain, reveal } from '../oriente/opera/plan'
import { barred, shaft } from '../prado/museum/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import type { Spot } from '../thing'
import { lettered } from '../letters'
import { at, BODY, HALL, SPIRE } from './places'
import { arm, around, BAND, BASE, BEAM, BRICK, carve, CORNICE, DARK, DEEP, drops, EAVES, FLOOR, GRANITE, INK, LEAD, LOGGIA, noble, OCHRE, on, pier, SHADED, shield, SLATE, SMOOTH, TALL, WALLS, WHITE, WOOD, ZINC } from './plan'
import { dormer, SLIM, WIDE } from './spires'

type Ground = (x: number, z: number) => number
const HALF = BODY[1][0], BAY = 5.07, RIM = HALF - SPIRE * 2
/** The middle of a tower's window: its pillars are not of one width. */
const END = HALF - (WIDE + SPIRE * 2 - SLIM) / 2
/** The windows of the first floor along the front, the two doors, the barred windows of the ground floor. */
export const NOBLE = [-END, -3 * BAY, -BAY, 0, BAY, 3 * BAY, END], PORTALS = [-10.15, 10.15], WINDOWS = [-END, -3 * BAY, -BAY, 0, BAY, 3 * BAY, END]
/** The columns of the loggia, metres from the corner of the house along the Calle Mayor; how deep it is. */
export const COLUMNS = Array.from({ length: 6 }, (_, i) => LOGGIA[0] + ((LOGGIA[1] - LOGGIA[0]) * (i + 0.5)) / 6), DEPTH = 2.3
/** A door: half as wide, its head, how far its piers stand out. */
export const GATE = { half: 1.35, head: 4.05, out: 0.5, deep: 1.7 } as const
/** Lanterns on the front, across from its middle. */
export const ARMS = [-HALF + 0.6, -12.67, -7.6, 7.6, 12.67, HALF - 0.6]

/** The ground floor of a wall: windows behind bars, grilles of the cellar close over the ground, doors left open. low: the ground before it. */
function ground0(s: Shape, long: number, windows: number[], doors: number[], low: (u: number) => number, seed: number) {
  const holes = windows.flatMap((c) => { const v = Math.max(low(c), DEEP + 0.4) + 0.16; return [[c - 0.58, c + 0.58, 0.95, 3], ...(v < 0.4 ? [[c - 0.55, c + 0.55, v, v + 0.42]] : [])] }), open = doors.map((c) => [c - GATE.half, c + GATE.half, DEEP, GATE.head])
  plain(s, 0, long, DEEP, BAND[0][1] + 0.02, [...holes, ...open.map(([a, b, c]) => [a, b, c, BAND[0][1] + 0.02])], GRANITE)
  for (const h of holes) {
    const cellar = h[3] - h[2] < 1; reveal(s, h, 0, cellar ? 0.2 : 0.34, SHADED)
    if (cellar) quad(s, ...(h as [number, number, number, number]), -0.2, DARK); else { glazed(s, h, -0.34, own(h[0], seed), 2, [0.7], 0.05, WOOD); framed(s, h, 0, 0.2, 0.05, SMOOTH, 0.14) }
    barred(s, h, cellar ? -0.06 : 0.07, cellar ? 0.13 : 0.15, cellar ? [0.5] : [0.03, 0.26, 0.5, 0.74, 0.97])
  }
  // A ledge along the foot of the windows, broken by the doors.
  const cuts = [0, ...doors.flatMap((c) => [c - 2.3, c + 2.3]), long]
  for (let i = 0; i < cuts.length; i += 2) moulding(s, cuts[i], cuts[i + 1], [[0, 0.62], [0.07, 0.64], [0.07, 0.76], [0, 0.81]], SMOOTH, 0, 0, '')
}
/** The first floor of a wall between two places: brick, with an opening for each window. */
const upper = (s: Shape, u0: number, u1: number, windows: number[]) => plain(s, u0, u1, FLOOR - 0.04, BEAM + 0.03, windows.filter((c) => c > u0 && c < u1).map((c) => [c - TALL.half, c + TALL.half, FLOOR, TALL.head]), BRICK)

/** A door of the town hall: piers with a beam on them, a round window over it under a bow, and there the arms of the town between two smaller shields on curls of stone. */
function portal(s: Shape, c: number) {
  const { half, head, out, deep } = GATE, side = half + 0.92
  for (const e of [-1, 1]) {
    const a = e < 0 ? c - side : c + half, b = a + side - half, m = (a + b) / 2
    s.box(a, DEEP, 0, b, head, out, GRANITE, 'ktb').box(a - 0.06, DEEP, 0, b + 0.06, 0.34, out + 0.08, SMOOTH, 'kb').box(a + 0.16, 0.62, out, b - 0.16, head - 0.75, out + 0.05, SMOOTH, 'k').box(a - 0.05, head - 0.5, 0, b + 0.05, head - 0.36, out + 0.06, SMOOTH, 'k')
    bracket(s, m, head + 0.02, 0.34, 0.62, out + 0.36, SMOOTH)
    // The sides of the way in.
    const u = c + e * half, p: P3[] = [[u, DEEP, 0], [u, DEEP, -deep], [u, head, -deep], [u, head, 0]]; s.flat(e < 0 ? p : p.reverse(), SMOOTH)
  }
  s.flat([[c - half, head, -deep], [c + half, head, -deep], [c + half, head, out], [c - half, head, out]], SHADED)
  run(s, [[c - side, 0], [c - side, out], [c + side, out], [c + side, 0]], [[-0.02, head], [0.04, head + 0.02], [0.04, head + 0.26], [0.1, head + 0.32], [0.04, head + 0.36], [0.04, head + 0.6], [0.14, head + 0.68], [0.34, head + 0.76], [0.36, head + 0.9], [0.44, head + 1.02], [-0.1, head + 1.08]], SMOOTH, false); lid(s, [[c - side, 0], [c - side, out + 0.02], [c + side, out + 0.02], [c + side, 0]].map(([u, w]): Spot => [u, w]), head + 1.06, SMOOTH)
  // Bars of iron from side to side, a leaf of them open; behind them a hall, a door of glass at its end.
  barred(s, [c - half, c, DEEP + 1.6, head], -0.75, 0.14, [0.03, 0.35, 0.5, 0.65, 0.97]); s.box(c - half, head - 0.62, -0.78, c + half, head - 0.54, -0.72, DARK); if (!small) barred(s, [c, c + half, head - 0.56, head], -0.75, 0.14, [0.03, 0.97])
  if (!small) for (const v of [0.4, 1.2, 2, 2.8, 3.4]) s.bar([c + half - 0.03, v, -0.75], [c + half - 0.03, v, -deep + 0.1], 0.03, 0.03, DARK); along(0, deep - 0.85, 0.14, (d) => s.box(c + half - 0.045, DEEP + 1.6, -0.75 - d - 0.013, c + half - 0.019, head - 0.6, -0.75 - d + 0.013, DARK, 'tb'))
  glazed(s, [c - half, c + half, DEEP + 1.2, head], -deep, 0.31, 4, [0.5, 0.72], 0.07, WOOD)
  // The window over the beam, in a ring of stone.
  const v = head + 1.05, r = 0.88
  cell(s, c - 1.5, c + 1.5, v - 0.02, v + 1.3, 0.12, arched(c, r, v, v + 0.12), 0.34, SMOOTH, SHADED); rounded(s, c, v, v + 0.12, r, -0.2, 0.62, WOOD, 4); ring(s, c, r, v + 0.1, 0.26, 0.12, 0.14, SMOOTH, small ? 8 : 16); barred(s, [c - r, c + r, v, v + 0.8], -0.02, 0.17, [0.5])
  pediment(s, c, v + 1.18, 1.72, 0.62, 0.4, SMOOTH, true)
  for (const e of [-1, 1]) s.flat(e > 0 ? [[c + 1.5, v, 0.12], [c + 1.5, v, 0], [c + 1.5, v + 1.3, 0], [c + 1.5, v + 1.3, 0.12]] : [[c - 1.5, v, 0], [c - 1.5, v, 0.12], [c - 1.5, v + 1.3, 0.12], [c - 1.5, v + 1.3, 0]], SMOOTH)
  // The great arms on their slab, which curls out at its foot; beside them the shields that stand on brackets.
  const foot = v + 1.42; s.box(c - 0.98, foot - 0.3, 0, c + 0.98, BEAM + 0.1, 0.17, OCHRE, 'kt'); carve(s, 'royal', c, foot + 0.02, 0.2, 0.84)
  for (const e of [-1, 1]) {
    s.tube([[c + e * 0.98, foot + 1.35, 0.1], [c + e * 1.2, foot + 0.9, 0.14], [c + e * 1.12, foot + 0.4, 0.16], [c + e * 1.36, foot + 0.02, 0.16]], [0.08, 0.12, 0.14, 0.1], OCHRE, 6)
    s.box(c + e * 1.78 - 0.42, foot + 0.12, 0, c + e * 1.78 + 0.42, foot + 0.26, 0.42, SMOOTH, 'k'); bracket(s, c + e * 1.78, foot + 0.12, 0.42, 0.62, 0.36, OCHRE); shield(s, c + e * 1.78, foot + 0.88, 0.04, 0.84)
  }
}

/** The front to the square, u from its middle. */
function front(s: Shape, ground: Ground) {
  before(s, WALLS[0], BASE); ground0(s, HALF * 2, WINDOWS.map((c) => c + HALF), PORTALS.map((c) => c + HALF), (u) => ground(...at(HALL, u - HALF, 0.6)) - BASE, 3)
  on(s, HALL, BASE); upper(s, -HALF, -PORTALS[1] - 1.5, NOBLE); for (const [a, b] of [[-PORTALS[1] + 1.5, PORTALS[1] - 1.5], [PORTALS[1] + 1.5, HALF]]) upper(s, a, b, NOBLE); for (const c of PORTALS) quad(s, c - 1.5, c + 1.5, 6.38, BEAM + 0.03, 0, BRICK)
  for (const e of [-1, 1]) { const p = (a: number, b: number) => pier(s, Math.min(e * a, e * b), Math.max(e * a, e * b), FLOOR, BEAM); p(HALF, HALF - WIDE); p(RIM + SLIM, RIM); for (const k of [0.5, 1.5, 2.5]) p(k * BAY - 0.375, k * BAY + 0.375) }
  for (const u of [0.5, 1.5, 2.5].flatMap((k) => [-k * BAY, k * BAY])) drops(s, u, EAVES[0] + 0.04, 0.62, 0.34, 0.2); for (const e of [-1, 1]) { drops(s, e * (HALF - WIDE / 2), EAVES[0] + 0.04, 0.62, 0.34, 0.34); drops(s, e * (RIM + SLIM / 2), EAVES[0] + 0.04, 0.62, 0.34, 0.26) }
  for (const c of NOBLE) noble(s, c, FLOOR, { rail: Math.abs(c) < 6 ? 0 : Math.abs(c) > 20 ? 2.15 : 1.75 })
  // One balcony before the three windows in the middle.
  balcony(s, 0, 7.25, FLOOR, 0.95, SMOOTH, 1.02, 0.14); for (let i = 1; i < 9; i++) bracket(s, -7.25 + 0.28 + (i * (14.5 - 0.56)) / 9, FLOOR - 0.24, 0.2, 0.62, 0.79, SMOOTH)
  for (const c of PORTALS) portal(s, c)
  for (const u of ARMS) arm(s, u, undefined, 0.14)
  // The name of the square on white tiles.
  const [a, v] = [HALF - 1.22, 2.2]; s.box(a - 0.46, v, 0, a + 0.46, v + 0.7, 0.03, WHITE, 'k'); framed(s, [a - 0.41, a + 0.41, v + 0.05, v + 0.65], 0.03, 0.025, 0.004, INK); if (!small) { lettered(s, 'PLAZA', a, v + 0.44, 0.032, 0.11, 0.004, 0.13, INK); lettered(s, 'DE LA VILLA', a, v + 0.2, 0.032, 0.11, 0.004, 0.1, INK) }
}

/** The side on the Calle Mayor: a tower at either end, between them a loggia behind a long balcony. */
function mayor(s: Shape, ground: Ground) {
  const wall = WALLS[1], [a, b] = LOGGIA, long = wall.long, first = (WIDE + a - SLIM) / 2, last = long - first, way = (u: number): Spot => [wall.left[0] + ((wall.right[0] - wall.left[0]) * u) / long, wall.left[1] + ((wall.right[1] - wall.left[1]) * u) / long]
  before(s, wall, BASE); ground0(s, long, [first, ...COLUMNS, last], [], (u) => ground(...way(u)) - BASE, 11)
  upper(s, 0, a, [first]); upper(s, b, long, [last]); noble(s, first, FLOOR, { rail: 2 }); noble(s, last, FLOOR, { rail: 2 })
  pier(s, 0, WIDE, FLOOR, BEAM); pier(s, a - SLIM, a, FLOOR, BEAM); pier(s, b, b + SLIM, FLOOR, BEAM); pier(s, long - WIDE, long, FLOOR, BEAM)
  // Behind the columns: a floor, a wall with doors of glass, a ceiling, the sides of the towers.
  s.flat([[a, FLOOR, 0], [b, FLOOR, 0], [b, FLOOR, -DEPTH], [a, FLOOR, -DEPTH]], SMOOTH).flat([[a, BEAM, -DEPTH], [b, BEAM, -DEPTH], [b, BEAM, 0], [a, BEAM, 0]], SHADED)
  s.flat([[a, FLOOR, 0], [a, FLOOR, -DEPTH], [a, BEAM, -DEPTH], [a, BEAM, 0]], SMOOTH).flat([[b, FLOOR, -DEPTH], [b, FLOOR, 0], [b, BEAM, 0], [b, BEAM, -DEPTH]], SMOOTH)
  const mids = COLUMNS.slice(1).map((u, i) => (u + COLUMNS[i]) / 2), holes = mids.map((c) => [c - 0.72, c + 0.72, FLOOR, 6.9]); plain(s, a, b, FLOOR, BEAM, holes, BRICK, -DEPTH)
  holes.forEach((h, i) => { reveal(s, h, -DEPTH, 0.2, SMOOTH); glazed(s, h, -DEPTH - 0.2, own(i, 77), 2, [0.74], 0.05, WOOD); framed(s, h, -DEPTH, 0.3, 0.08, SMOOTH) })
  for (const c of COLUMNS) { shaft(s, c, -0.36, FLOOR, BEAM - 0.36, 0.3, small ? 8 : 16, SMOOTH, SMOOTH); s.lathe([[0.27, BEAM - 0.42], [0.33, BEAM - 0.38], [0.29, BEAM - 0.33], [0.42, BEAM - 0.16]], small ? 8 : 16, SMOOTH, c, -0.36).box(c - 0.43, BEAM - 0.16, -0.79, c + 0.43, BEAM + 0.02, 0.07, SMOOTH, 't') }
  balcony(s, (a + b) / 2, (b - a) / 2 - 0.05, FLOOR, 0.92, SMOOTH, 1.02, 0.14); for (let i = 1; i < 9; i++) bracket(s, a + 0.33 + (i * (b - a - 0.66)) / 9, FLOOR - 0.24, 0.2, 0.62, 0.76, SMOOTH)
  for (const c of [WIDE / 2, a - SLIM / 2, b + SLIM / 2, long - WIDE / 2]) drops(s, c, EAVES[0] + 0.04, 0.62, 0.34, 0.24)
  arm(s, WIDE / 2, undefined, 0.14)
}

/** The sides fewer people see: windows in plain frames, one over the other; the storey of the south tower has its pillars. */
function rest(s: Shape, ground: Ground) {
  for (const [k, windows] of [[2, [3.6, 9.5, 14.5, 19.5, 24.5, 29.5, 34.5, 39.5, 44]], [3, [2.6, 6.2]], [4, [2.6, 7.65, 12.7]], [5, [SPIRE * 2 - (WIDE + SPIRE * 2 - SLIM) / 2]]] as const) {
    const wall = WALLS[k], way = (u: number): Spot => [wall.left[0] + ((wall.right[0] - wall.left[0]) * u) / wall.long, wall.left[1] + ((wall.right[1] - wall.left[1]) * u) / wall.long]
    before(s, wall, BASE); ground0(s, wall.long, [...windows], [], (u) => ground(...way(u)) - BASE, k * 7); upper(s, 0, wall.long, [...windows])
    if (k === 5) { noble(s, windows[0], FLOOR, { rail: 2 }); pier(s, 0, SLIM, FLOOR, BEAM); pier(s, wall.long - WIDE, wall.long, FLOOR, BEAM) }
    else { for (const c of windows) { const h = [c - TALL.half, c + TALL.half, FLOOR, TALL.head]; reveal(s, h, 0, 0.3, SMOOTH); glazed(s, h, -0.3, own(c, k), 2, [0.72], 0.05, WOOD); framed(s, h, 0, 0.26, 0.07, SMOOTH); if (k > 2) grille(s, c - TALL.half, c + TALL.half, FLOOR, FLOOR + 1, 0.05, 0.14) } if (k === 3) pier(s, 0, 0.9, FLOOR, BEAM) }
  }
}

/** Slate from every side up to a ridge, down again on the inner side; a flat roof in the middle with glass over the old court. */
const RIDGE = 5.7, TOP = 14.1, INNER = 9.3
function roof(s: Shape, court: Spot[]) {
  on(s, HALL, BASE); around(s, BODY, CORNICE)
  // The band under the balconies stops at the doors.
  const door = PORTALS[1], half = GATE.half + 0.3; around(s, [[door + half, 0], ...BODY.slice(1), BODY[0], [-door - half, 0]], BAND, SMOOTH, false); around(s, [[-door + half, 0], [door - half, 0]], BAND, SMOOTH, false)
  run(s, BODY, [[0.8, EAVES[1] + 0.02], [0.9, EAVES[1] + 0.05], [0.88, EAVES[1] + 0.13], [-RIDGE, TOP]], SLATE); run(s, BODY, [[-RIDGE + 0.18, TOP - 0.05], [-RIDGE, TOP + 0.08], [-RIDGE - 0.18, TOP - 0.05]], LEAD); run(s, BODY, [[-2.7, 12.33], [-2.72, 12.41], [-2.86, 12.43]], LEAD)
  run(s, BODY, [[-RIDGE, TOP], [-INNER, 11.6]], SLATE); lid(s, grown(BODY, -INNER), 11.6, ZINC)
  // The glass: a low hip over the court, bars between its panes.
  const n = court.length, mid = court.reduce((a, p): Spot => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0] as Spot), pane = paint([0.17, 0.215, 0.235], 'plain', { rough: 0.18, metal: 0.15 }); run(s, court, [[0, 11.5], [0, 12], [0.1, 12.02], [0.1, 12.1]], LEAD)
  court.forEach((a, i) => { const b = court[(i + 1) % n], rise = 13.3; s.flat([[a[0], 12.08, a[1]], [b[0], 12.08, b[1]], [mid[0], rise, mid[1]]], pane); if (!small) for (let k = 0; k < 6; k++) { const t = k / 6, p: P3 = [a[0] + (b[0] - a[0]) * t, 12.11, a[1] + (b[1] - a[1]) * t]; s.bar(p, [mid[0], rise + 0.03, mid[1]], 0.07, 0.07, LEAD) } })
  // One small window in the roof over every bay, on the south side as well.
  for (let k = -3; k <= 3; k++) { on(s, HALL, BASE); dormer(s, k * BAY, 11.55, -1.15, 0.62, 1.3, 3.2, own(k, 5)) }
  for (const [i, list] of [[3, [4.4]], [4, [2.6, 7.65, 12.7]], [2, [14.5, 24.5, 34.5]]] as const) for (const c of list) { before(s, WALLS[i], BASE); dormer(s, c, 11.55, -1.15, 0.62, 1.3, 3.2, own(c, i)) }
  before(s, WALLS[1], BASE); for (const c of [COLUMNS[0], (COLUMNS[2] + COLUMNS[3]) / 2, COLUMNS[5]]) dormer(s, c, 11.55, -1.15, 0.62, 1.3, 3.2, own(c, 8))
}

/** Cloth that hangs from a pole which leans out over the balcony: red with white stars, the flag of the country, dark crimson. */
export const BANNERS: { u: number; kind: 'red' | 'spain' | 'crimson' }[] = [{ u: -0.75, kind: 'red' }, { u: 0, kind: 'spain' }, { u: 0.75, kind: 'crimson' }]
const RED = paint([0.42, 0.01, 0.018], 'cloth', { rough: 0.85 }), GOLD = paint([0.78, 0.43, 0.02], 'cloth', { rough: 0.85 }), CRIMSON = paint([0.2, 0.008, 0.05], 'cloth', { rough: 0.85 }), STAR = paint([0.7, 0.7, 0.68], 'cloth', { rough: 0.85 })
function banners(s: Shape) {
  on(s, HALL, BASE, -2.55)
  BANNERS.forEach(({ u, kind }, i) => {
    const foot: P3 = [u, FLOOR + 0.75, 0.9], tip: P3 = [u + (i - 1) * 0.28, FLOOR + 3.45, 2.25]; s.tube([foot, tip], 0.026, WHITE, 5)
    const cols = small ? 8 : 18, rows = small ? 4 : 8, high = 2.35, on1 = (t: number, q: number): P3 => { const fold = Math.sin(t * 9.5 + i * 2 + q * 1.1) * 0.13 * (0.35 + q * 0.65), k = 1 - t * 0.62, p: P3 = [foot[0] + (tip[0] - foot[0]) * k, foot[1] + (tip[1] - foot[1]) * k, foot[2] + (tip[2] - foot[2]) * k]; return [p[0] + fold, p[1] - q * high * (1 - t * 0.12), p[2] + Math.cos(t * 9.5 + i) * 0.05 * q] }
    const strip = (t0: number, t1: number, what: Paint) => { const n = Math.max(2, Math.round(cols * (t1 - t0))); s.sheet(Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, c) => on1(t0 + ((t1 - t0) * c) / n, 1 - j / rows))), what) }
    if (kind === 'spain') { strip(0, 0.25, RED); strip(0.25, 0.75, GOLD); strip(0.75, 1, RED) } else strip(0, 1, kind === 'red' ? RED : CRIMSON)
    if (kind !== 'spain' && !small) for (let k = 0; k < (kind === 'red' ? 7 : 1); k++) { const [x, y, z] = on1(0.3 + (k % 4) * 0.12 + (k > 3 ? 0.06 : 0), 0.42 + (k > 3 ? 0.16 : 0)), r = kind === 'red' ? 0.075 : 0.2; for (const e of [-1, 1]) s.flat(Array.from({ length: 10 }, (_, j): P3 => { const a = (j / 10) * Math.PI * 2, d = j % 2 && kind === 'red' ? r * 0.42 : r; return [x + e * 0.03, y + Math.cos(a) * d, z + e * Math.sin(a) * d] }), STAR) }
  })
}

export function hall(s: Shape, ground: Ground, court: Spot[]) { front(s, ground); mayor(s, ground); rest(s, ground); roof(s, court); banners(s) }
