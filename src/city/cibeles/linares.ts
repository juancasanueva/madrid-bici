/** The Palacio de Linares, 1877: cream stone over a storey of granite, corners of grooved blocks, and between its two streets a round middle with paired columns, a balcony on women's heads, three arched doors, and the arms of the house between two winged women on the roof. Its garden side is of brick. */
import type { Lamp } from '../../light/lamps'
import { small } from '../../core/small'
import { arch, lit } from '../mayor/arcades'
import { arc, lid, run } from '../espana/mould'
import { bracket, opened, own, street } from '../espana/houses/plan'
import { column, entablature, framed, IRON, ledge, moulding, plain, strip, type Wall } from '../oriente/opera/plan'
import type { Figure } from '../oriente/figures'
import { paint, Shape, type Paint } from '../shape'
import { fence, turned, type Spot, type Thing } from '../thing'
import { ahead, Carver, course, GRANITE, grooved, pediment, portal, posts, SHUTTER, shutters, SMOOTH, type Part } from './masonry'

/** Corners from left to right as seen from the square: the front on the Paseo de Recoletos, a slant, the round middle, a slant, the front on the Calle de Alcalá; then the sides of the garden. */
export const HULL: Spot[] = [[876.5, -215.7], [868.5, -192.2], [872, -187.7], [879.6, -178.7], [884.2, -173.5], [908.6, -177.7], [907.9, -189.8], [903.3, -189.2], [901.3, -200.3], [900.3, -203.2], [897.7, -205.1], [898.3, -207.8]]
/** Metres over the pavement at its door: the base, the balcony, the upper storey, frieze, cornice, the rail over it. */
export const FOOT = 4.65, BASE = 2.6, BALCONY = 7.85, UPPER = 13.95, FRIEZE = 17.45, EAVES = 18.35, TERRACE = 19.2, TOP = 20.25
/** The round middle: where its circle lies, which way its door looks, half the angle it takes. */
export const MIDDLE = { x: 879.56, z: -186.4, r: 7.7, turn: 0.867, half: 0.8735 }
/** The whole outline, the middle as round as it is. */
export const OUTLINE: Spot[] = [...HULL.slice(0, 3), ...arc(MIDDLE.r, 0, MIDDLE.half, 12).slice(1, -1).map(([u, w]) => turned(MIDDLE, u, w)), ...HULL.slice(3)]
/** The iron railing before the doors. */
export const RAILING: Spot[] = [[868.6, -192.1], [868.2, -190.5], [867.6, -188.3], [867.3, -185.9], [867.2, -183.7], [867.5, -181.5], [867.9, -180], [868.6, -178.3], [869.6, -176.8], [870.9, -175.6], [872.7, -174.6], [874.4, -173.8], [875.8, -173.5], [877.7, -173.2], [879.7, -173], [882.3, -173], [884.3, -173.4]]
const BAY: Spot[] = [[891.1, -210.8], [891.4, -211.6], [890.2, -214.3], [887, -215.6], [884, -214.4], [883.4, -213.6]]

const CREAM = lit(paint([0.59, 0.505, 0.345], 'stone', { rough: 0.8 })), PALE = lit(paint([0.63, 0.545, 0.385], 'stone', { rough: 0.76 })), DARK = lit(paint([0.4, 0.335, 0.22], 'stone', { rough: 0.85, shade: 0.35 })), BRICK = lit(paint([0.27, 0.112, 0.068], 'brick', { rough: 0.88 }))
const JOINT = lit(paint([0.17, 0.17, 0.175], 'stone', { rough: 0.85, shade: 0.35 })), GRAVEL = paint([0.3, 0.28, 0.25], 'plain', { rough: 0.95 }), POT = paint([0.05, 0.05, 0.052], 'plain', { rough: 0.7 }), FLAME = paint([1, 0.82, 0.58], 'lamp', { glow: 2 })
/** Cornice and balustrade go all round it. */
const CORNICE = [[0, EAVES], [0.08, EAVES], [0.1, EAVES + 0.1], [0.2, EAVES + 0.14], [0.24, EAVES + 0.34], [0.66, EAVES + 0.36], [0.68, EAVES + 0.56], [0.86, EAVES + 0.7], [0.92, TERRACE - 0.06], [0.92, TERRACE], [-0.5, TERRACE + 0.03]] as const
const BELT = [[0, 6.9], [0.08, 6.93], [0.1, 7.05], [0.06, 7.1], [0.06, 7.42], [0.16, 7.5], [0.3, 7.56], [0.34, 7.66], [0.34, BALCONY], [0, BALCONY + 0.02]] as const
const SILL = [[0, UPPER - 0.1], [0.08, UPPER - 0.06], [0.2, UPPER + 0.06], [0.24, UPPER + 0.24], [0.24, UPPER + 0.3], [0, UPPER + 0.34]] as const, ARCHITRAVE = [[0, FRIEZE - 0.28], [0.07, FRIEZE - 0.26], [0.07, FRIEZE - 0.1], [0.13, FRIEZE - 0.04], [0.13, FRIEZE], [0, FRIEZE + 0.02]] as const
const FOUNDATION = [[0.24, -2], [0.24, 0.5], [0.16, 0.6], [0.16, BASE - 0.24], [0.24, BASE - 0.18], [0.24, BASE - 0.04], [0, BASE]] as const

/** Which window a stretch of wall has: a pavilion's, with a balcony and a bow over it, or one of the row between. */
interface Axis { at: number; kind: 'proud' | 'row' }
interface Stretch extends Part { axes: Axis[]; quoins: boolean }
export const FLANK: Stretch[] = [
  { from: 0, to: 6.2, by: 0.16, quoins: true, axes: [{ at: 3.1, kind: 'proud' }] },
  { from: 6.2, to: 18.6, by: 0, quoins: false, axes: [8.4, 12.4, 16.4].map((at) => ({ at, kind: 'row' })) },
  { from: 18.6, to: 24.79, by: 0.16, quoins: true, axes: [{ at: 21.7, kind: 'proud' }] },
]
/** What is carved on it. */
const carved = new Carver()
const carve = (s: Shape, name: Figure['name'], u: number, v: number, w: number, size = 1) => carved.put(s, name, u, v, w, size)

/** All openings of one axis, floor over floor. */
function axis(s: Shape, { at: c, kind }: Axis, seed: number, garden = false) {
  const proud = kind === 'proud', below = [c - 0.64, c + 0.64, 3.3, 6.05], main = [c - 0.68, c + 0.68, BALCONY + 0.12, 11.55], upper = [c - 0.56, c + 0.56, UPPER + 0.62, 16.4]
  // The storey of granite: a frame of cream stone, a ledge under it, in the pavilions posts between block and ledge, and brackets up to the balcony.
  opened(s, below, 0.34, own(seed, 1), PALE, SHUTTER, 2, [0.7]); framed(s, below, 0, 0.26, 0.09, PALE, 0.16)
  if (!garden) {
    s.box(c - 0.98, 6.31, 0, c + 0.98, 6.46, 0.17, PALE, 'k'); s.box(c - 1.02, BASE, 0, c - 0.72, 3.14, 0.14, PALE, 'k').box(c + 0.72, BASE, 0, c + 1.02, 3.14, 0.14, PALE, 'k')
    if (proud) posts(s, [[c - 0.72, 0], [c + 0.72, 0]], BASE + 0.02, 0.5, PALE, 0.28, 0.1)
    // A grating in the base.
    s.box(c - 0.5, 1.1, -0.1, c + 0.5, 1.95, 0.165, IRON, 'klrtb'); for (let i = 1; i < 5; i++) s.box(c - 0.5 + i * 0.2 - 0.02, 1.1, 0.165, c - 0.5 + i * 0.2 + 0.02, 1.95, 0.19, SMOOTH, 'k')
  }
  // The great window.
  opened(s, main, 0.32, own(seed, 2), CREAM, SHUTTER, 2, [0.72]); if (own(seed, 9) < 0.62) shutters(s, main, -0.24)
  framed(s, main, 0, 0.2, 0.08, PALE); s.box(c - 1.05, main[2], 0, c - 0.86, 12.3, 0.05, PALE, 'kb').box(c + 0.86, main[2], 0, c + 1.05, 12.3, 0.05, PALE, 'kb')
  for (const e of [-1, 1]) bracket(s, c + e * 1.03, 12.42, 0.2, proud ? 0.95 : 0.6, proud ? 0.42 : 0.28, PALE)
  carve(s, 'scrolls', c, 12.02, 0.02, 0.68)
  pediment(s, c, 12.42, proud ? 1.52 : 1.36, proud ? 1.42 : 1.16, 0.5, PALE, proud); carve(s, 'shell', c, proud ? 12.88 : 12.78, 0.05, proud ? 0.92 : 0.5)
  if (proud) {
    const half = 1.75, out = 0.92
    s.box(c - half - 0.1, BALCONY - 0.36, 0, c + half + 0.1, BALCONY - 0.18, out - 0.08, PALE, 'k').box(c - half - 0.2, BALCONY - 0.18, 0, c + half + 0.2, BALCONY + 0.03, out + 0.06, PALE, 'k')
    for (const e of [-1, 1]) { bracket(s, c + e * 1.12, BALCONY - 0.36, 0.34, 1.15, out - 0.2, PALE); s.box(c + e * half - 0.16, BALCONY, out - 0.34, c + e * half + 0.16, 8.88, out - 0.02, PALE, 'b'); posts(s, e < 0 ? [[c - half, 0.06], [c - half, out - 0.34]] : [[c + half, out - 0.34], [c + half, 0.06]], BALCONY + 0.02, 0.94, PALE, 0.28, 0.11) }
    posts(s, [[c - half + 0.16, out - 0.18], [c + half - 0.16, out - 0.18]], BALCONY + 0.02, 0.94, PALE, 0.28, 0.13)
  } else { posts(s, [[c - 0.92, 0.18], [c + 0.92, 0.18]], BALCONY + 0.02, 0.94, PALE, 0.28, 0.11); for (const e of [-1, 1]) s.box(c + e * 1.1 - 0.18, BALCONY, 0, c + e * 1.1 + 0.18, 8.84, 0.34, PALE, 'kb') }
  // The upper one: ears on its frame, a hood over it.
  opened(s, upper, 0.3, own(seed, 3), CREAM, SHUTTER, 2, [0.68]); framed(s, upper, 0, 0.19, 0.08, PALE); if (own(seed, 7) < 0.4) shutters(s, upper, 0.08, true)
  for (const e of [-1, 1]) s.box(c + e * 0.83 - 0.09, UPPER + 0.32, 0, c + e * 0.83 + 0.09, 16.75, 0.05, PALE, 'k')
  pediment(s, c, 16.66, 1.02, 0.52, 0.27, PALE, proud)
}

/** One wall with all its stretches. */
function front(s: Shape, wall: Wall, y: number, parts: Stretch[], seed: number, body: { low: Paint; high: Paint; garden?: boolean }) {
  const { garden = false } = body
  parts.forEach((p, k) => {
    ahead(s, wall, y, p.by)
    const holes = p.axes.flatMap(({ at: c }) => [[c - 0.64, c + 0.64, 3.3, 6.05], [c - 0.68, c + 0.68, BALCONY + 0.12, 11.55], [c - 0.56, c + 0.56, UPPER + 0.62, 16.4]]), cut = (v0: number, v1: number) => holes.filter((h) => h[2] < v1 && h[3] > v0)
    // Its flat sides, where it stands before its neighbours, and the wall itself, longer where it meets the next one at a corner.
    const u0 = p.from <= 0 ? p.from - wall.l * p.by : p.from, u1 = p.to >= wall.long ? p.to + wall.r * p.by : p.to
    if (p.by > 0) for (const [u, e] of [[p.from, -1], [p.to, 1]] as const) if (u > 0 && u < wall.long) for (const [v0, v1, what] of [[-2, BALCONY, body.low], [BALCONY, TERRACE, body.high]] as const) s.flat(e < 0 ? [[u, v0, -p.by], [u, v0, 0], [u, v1, 0], [u, v1, -p.by]] : [[u, v0, 0], [u, v0, -p.by], [u, v1, -p.by], [u, v1, 0]], what)
    plain(s, u0, u1, -2, BALCONY, cut(-2, BALCONY), body.low); const from = s.corners
    plain(s, u0, u1, BALCONY, TERRACE, cut(BALCONY, TERRACE), body.high)
    for (const [form, what] of [[FOUNDATION, GRANITE], [BELT, PALE], [SILL, PALE], [ARCHITRAVE, PALE], [CORNICE, PALE]] as const) course(s, wall, p, form, what)
    course(s, wall, p, strip(8.66, 8.86, 0.1), PALE)
    if (p.quoins) for (const [u, at] of [[u0 + 0.12, -1], [u1 - 0.12, 1]] as const) for (const [v0, v1, what] of [[BASE + 0.06, 6.85, garden ? PALE : GRANITE], [8.9, UPPER - 0.12, PALE], [UPPER + 0.36, FRIEZE - 0.3, PALE]] as const) grooved(s, at < 0 ? u : u - 0.95, at < 0 ? u + 0.95 : u, v0, v1, 0.1, what, what === GRANITE ? JOINT : DARK, garden ? -at * 0.24 : 0)
    p.axes.forEach((a, i) => { axis(s, a, seed + k * 10 + i, garden); if (!garden) carve(s, 'scrolls', a.at, (FRIEZE + EAVES) / 2 + 0.01, 0.02, a.kind === 'proud' ? 1.5 : 1.3) })
    // Blocks under the cornice, a rose over every pier.
    const n = Math.round((u1 - u0) / (small ? 1.2 : 0.62)); for (let i = 0; i < n; i++) { const u = u0 + ((i + 0.5) * (u1 - u0)) / n; s.box(u - 0.11, EAVES + 0.14, 0.2, u + 0.11, EAVES + 0.35, 0.62, PALE, 'kt') }
    rail(s, p, u0, u1, garden)
    ledge(s, from, y, BALCONY)
  })
}
/** The balustrade on the roof: posts of stone, turned ones between them, an urn on some. */
function rail(s: Shape, p: Stretch, u0: number, u1: number, blind = false) {
  const n = p.axes.length > 1 ? p.axes.length : 1, w = 0.28, stops = Array.from({ length: n + 1 }, (_, i) => p.from + ((p.to - p.from) * i) / n)
  stops.forEach((u, i) => { const a = i ? u - 0.42 : u0, b = i < n ? u + 0.42 : u1; s.box(a, TERRACE, -0.12, b, TOP + 0.06, w + 0.2, PALE, 'b').box(a - 0.05, TOP + 0.06, -0.17, b + 0.05, TOP + 0.2, w + 0.25, PALE) })
  for (let i = 0; i < n; i++) if (blind) s.box(stops[i] + 0.42, TERRACE, -0.02, stops[i + 1] - 0.42, TOP, w, CREAM, 'blr'); else posts(s, [[stops[i] + 0.42, w - 0.12], [stops[i + 1] - 0.42, w - 0.12]], TERRACE + 0.02, TOP - TERRACE, PALE, small ? 0.7 : 0.36)
}

// The round middle. Its parts by the angle about its own axis, as they come from left to right: pairs of columns and what lies between.
const DEG = Math.PI / 180, PIER = 5.3 * DEG, THIRD = 30 * DEG, BAYS = [-THIRD, 0, THIRD], PIERS = [-MIDDLE.half + PIER, -THIRD / 2, THIRD / 2, MIDDLE.half - PIER]
/** A place on it for the wall at an angle: a flat piece that wide. */
function facet(s: Shape, y: number, a: number, half: number, more = 0) { const t = MIDDLE.turn - a, d = MIDDLE.r * Math.cos(half) + more; s.stand(MIDDLE.x - Math.sin(t) * d, y, MIDDLE.z + Math.cos(t) * d, t); return MIDDLE.r * Math.sin(half) }
/** Its outline so far out, further where the columns stand; its ends run into the walls beside it. */
function bow(out: number, over: number): Spot[] {
  const line: Spot[] = [], end = MIDDLE.half + 0.13, on = (a0: number, a1: number, r: number, n: number) => { for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; line.push([Math.sin(a) * r, Math.cos(a) * r]) } }
  let from = -end
  for (const [i, a] of PIERS.entries()) { if (i) on(from, a - PIER, MIDDLE.r + out, small ? 4 : 8); on(i ? a - PIER : -end, i < 3 ? a + PIER : end, MIDDLE.r + out + over, small ? 1 : 3); from = a + PIER }
  return over ? line : arc(MIDDLE.r + out, 0, end, small ? 14 : 30)
}
function middle(s: Shape, y: number) {
  const centre = () => s.stand(MIDDLE.x, y, MIDDLE.z, MIDDLE.turn), DOOR = 11.7 * DEG
  // Granite below: three doors under low arches.
  BAYS.forEach((a, i) => {
    const half = facet(s, y, a, DOOR), n = small ? 8 : 16, from = 4.62, r = 1.2, rise = 0.5
    arch(s, { c: 0, r, from, rise, u0: -half, u1: half, top: BALCONY, w0: -0.55, w1: 0 }, GRANITE, n, 'f'); s.flat([[-half, -2, 0], [half, -2, 0], [half, 0, 0], [-half, 0, 0]], GRANITE)
    for (const [wide, out] of [[0.34, 0.14], [0.2, 0.2]] as const) { const line: Spot[] = Array.from({ length: n + 1 }, (_, k): Spot => { const t = Math.PI * (1 - k / n); return [Math.cos(t) * r, from + Math.sin(t) * rise] }); for (let k = 0; k < n; k++) { const [p, q] = [line[k], line[k + 1]], g = ([u, v]: Spot): Spot => [u * (1 + wide / r), from + (v - from) * (1 + wide / rise)], [P, Q] = [g(p), g(q)]; s.flat([[...p, out], [...q, out], [...Q, out], [...P, out]], PALE).flat([[...P, out], [...Q, out], [...Q, 0], [...P, 0]], PALE).flat([[...q, out], [...p, out], [...p, 0], [...q, 0]], PALE) } for (const e of [-1, 1]) s.box(Math.min(e * r, e * (r + wide)), 0.6, 0, Math.max(e * r, e * (r + wide)), from, out, PALE, 'kt') }
    s.box(-0.24, from + rise - 0.04, 0, 0.24, 6.1, 0.32, PALE, 'k').box(-0.16, from + rise + 0.1, 0.3, 0.16, 5.95, 0.37, PALE, 'k')
    portal(s, 0, 0.6, from, r, rise, -0.42, IRON, i % 2 ? 0.7 : 0.71)
  })
  for (const [a, h] of [[-MIDDLE.half + 4.2 * DEG, 4.2 * DEG], [-THIRD / 2, THIRD / 2 - DOOR], [THIRD / 2, THIRD / 2 - DOOR], [MIDDLE.half - 4.2 * DEG, 4.2 * DEG]] as const) { const half = facet(s, y, a, h); plain(s, -half, half, -2, BALCONY, [], GRANITE); moulding(s, -half, half, [...FOUNDATION], GRANITE) }
  // Two heads side by side under every pair of columns.
  for (const a of PIERS) for (const e of [-1, 1]) { const b = a + e * 3 * DEG; facet(s, y, b, 0); carve(s, 'bracket', 0, BALCONY - 0.52, -0.02) }
  // The steps.
  centre(); for (let i = 0; i < 4; i++) run(s, arc(MIDDLE.r + 0.35 + 0.32 * (3 - i), 0, MIDDLE.half - 0.05, small ? 10 : 20), [[0, -0.6], [0, 0.15 * (i + 1)], [-1.2, 0.15 * (i + 1) + 0.005]], SMOOTH, false)
  const from = s.corners
  // The balcony.
  run(s, bow(1.05, 0.22), [[-1.5, BALCONY - 0.5], [-0.16, BALCONY - 0.5], [-0.1, BALCONY - 0.4], [-0.06, BALCONY - 0.24], [0.06, BALCONY - 0.16], [0.08, BALCONY], [-1.5, BALCONY + 0.02]], PALE, false)
  const end = MIDDLE.half + 0.07
  for (const a of PIERS) { facet(s, y, a, 0, 1.02); s.box(-0.66, BALCONY, -0.17, 0.66, 8.84, 0.2, PALE, 'b'); s.box(-0.5, BALCONY + 0.2, 0.2, 0.5, 8.6, 0.225, DARK, 'k') }
  centre(); for (const a of BAYS) posts(s, arc(MIDDLE.r + 1.02, 0, THIRD / 2 - 4.3 * DEG, small ? 3 : 7).map(([u, w]): Spot => [u * Math.cos(a) + w * Math.sin(a), w * Math.cos(a) - u * Math.sin(a)]), BALCONY + 0.01, 0.97, PALE, small ? 0.62 : 0.3)
  // Two storeys of flat pieces of wall, columns before those between the windows.
  const w1 = 13.12
  BAYS.forEach((a, i) => {
    const half = facet(s, y, a, THIRD / 2 - PIER), main = [-0.8, 0.8, BALCONY + 0.05, 11.5], upper = [-0.62, 0.62, UPPER + 0.75, 16.45]
    plain(s, -half, half, BALCONY, TERRACE, [main, upper], CREAM)
    opened(s, main, 0.34, own(700 + i, 2), CREAM, SHUTTER, 2, [0.74]); if (i !== 1) shutters(s, main, -0.26); framed(s, main, 0, 0.22, 0.1, PALE)
    for (const e of [-1, 1]) s.box(e * 1.13 - 0.1, BALCONY, 0, e * 1.13 + 0.1, 11.9, 0.06, PALE, 'k')
    carve(s, 'cartouche', 0, 12.28, 0.03, 1.02)
    opened(s, upper, 0.32, own(700 + i, 3), CREAM, SHUTTER, 2, [0.68]); framed(s, upper, 0, 0.2, 0.09, PALE)
    // A hood in two pieces, a shield with a shell between them.
    for (const e of [-1, 1]) { s.box(e * 0.95 - 0.09, UPPER + 0.4, 0, e * 0.95 + 0.09, 16.55, 0.07, PALE, 'k'); bracket(s, e * 0.95, 16.95, 0.2, 0.42, 0.3, PALE); const line: Spot[] = e < 0 ? [[-1.2, 16.95], [-0.8, 17.0], [-0.42, 17.2]] : [[0.42, 17.2], [0.8, 17.0], [1.2, 16.95]]; for (let k = 0; k < 2; k++) s.bar([...line[k], 0.17], [...line[k + 1], 0.17], 0.36, 0.14, PALE, [0, 1, 0], true) }
    carve(s, 'cartouche', 0, 16.98, 0.05, 0.62)
    carve(s, 'scrolls', 0, 13.52, 0.03, 1.02); carve(s, 'scrolls', 0, (FRIEZE + EAVES) / 2 + 0.01, 0.03, 1.2)
  })
  for (const a of PIERS) {
    const half = facet(s, y, a, PIER), o = 0.42
    plain(s, -half, half, BALCONY, TERRACE, [], CREAM)
    s.box(-half, BALCONY, 0, half, BALCONY + 0.55, 0.42, PALE, 'kb')
    for (const e of [-1, 1]) {
      column(s, e * o, 0.13, BALCONY + 0.55, w1, 0.225, 'leaves', PALE, small ? 7 : 12)
      // Fluted pillars over them, and scrolls that carry the cornice.
      const u = e * o, v0 = UPPER + 0.62, v1 = FRIEZE - 0.3
      s.box(u - 0.27, UPPER + 0.34, 0, u + 0.27, v0, 0.24, PALE, 'kb').box(u - 0.21, v0, 0, u + 0.21, v1 - 0.42, 0.14, PALE, 'k'); if (!small) for (const d of [-0.125, 0, 0.125]) s.box(u + d - 0.026, v0 + 0.75, 0.14, u + d + 0.026, v1 - 0.55, 0.142, DARK, 'klrtb')
      s.box(u - 0.24, v1 - 0.42, 0, u + 0.24, v1 - 0.34, 0.19, PALE, 'k').box(u - 0.27, v1 - 0.1, 0, u + 0.27, v1, 0.26, PALE, 'k').box(u - 0.2, v1 - 0.34, 0, u + 0.2, v1 - 0.1, 0.18, PALE, 'ktb')
      bracket(s, u, EAVES + 0.14, 0.3, 0.95, 0.52, PALE)
    }
  }
  centre()
  run(s, bow(0.02, 0.34), [...entablature(w1, UPPER + 0.3, 0.62)], PALE, false); run(s, bow(0, 0.16), [...ARCHITRAVE], PALE, false); run(s, bow(0.02, 0.18), [...CORNICE], PALE, false)
  for (let i = 0, n = small ? 11 : 22; i < n; i++) { const a = -end + ((i + 0.5) * 2 * end) / n; facet(s, y, a, 0, 0.05); s.box(-0.11, EAVES + 0.14, 0.2, 0.11, EAVES + 0.35, 0.62, PALE, 'kt') }
  // On the roof: posts, and the pedestal of the arms, that climbs from both sides.
  centre(); for (const a of [-THIRD, THIRD]) posts(s, arc(MIDDLE.r + 0.2, 0, THIRD / 2 - 4 * DEG, small ? 3 : 7).map(([u, w]): Spot => [u * Math.cos(a) + w * Math.sin(a), w * Math.cos(a) - u * Math.sin(a)]), TERRACE + 0.02, TOP - TERRACE, PALE, small ? 0.7 : 0.36)
  for (const a of PIERS) { facet(s, y, a, 0, 0.2); s.box(-0.7, TERRACE, -0.25, 0.7, TOP + 0.06, 0.24, PALE, 'b').box(-0.75, TOP + 0.06, -0.3, 0.75, TOP + 0.2, 0.29, PALE) }
  facet(s, y, 0, 0); s.box(-4.1, TERRACE, -1.9, 4.1, TOP, 0.02, PALE, 'b')
  for (const e of [-1, 1]) for (let i = 0; i < 3; i++) s.tube([[e * (3.75 + i * 0.75), TOP + 0.5 - i * 0.32, -0.3], [e * (4.2 + i * 0.75), TOP + 0.55 - i * 0.32, -0.2], [e * (4.5 + i * 0.75), TOP + 0.2 - i * 0.32, -0.2], [e * (4.2 + i * 0.75), TOP + 0.02 - i * 0.32, -0.15], [e * (4.05 + i * 0.75), TOP + 0.25 - i * 0.32, -0.1]], [0.14, 0.17, 0.15, 0.11, 0.06], PALE, 6)
  carve(s, 'mantle', 0, TERRACE + 0.05, -0.05); carve(s, 'victory_a', -2.75, TOP - 0.02, -0.98); carve(s, 'victory_b', 2.75, TOP - 0.02, -0.98)
  ledge(s, from, y, BALCONY)
}

/** The railing before the doors: a foot of granite, spears, lanterns on its posts. Its gate stands open to the round of the door. */
const GATES = [1, 4, 7, 10, 13, 15]
function railing(s: Shape, ground: (x: number, z: number) => number) {
  s.stand(0, 0, 0)
  RAILING.slice(1).forEach((b, i) => {
    const a = RAILING[i], long = Math.hypot(b[0] - a[0], b[1] - a[1]), y0 = ground(...a), y1 = ground(...b), n = Math.max(2, Math.round(long / (small ? 0.42 : 0.2)))
    s.bar([a[0], y0 + 0.2, a[1]], [b[0], y1 + 0.2, b[1]], 0.36, 0.8, GRANITE); for (const v of [0.78, 1.02, 2.35, 2.6]) s.bar([a[0], y0 + v, a[1]], [b[0], y1 + v, b[1]], 0.05, 0.055, IRON)
    for (let k = 0; k <= n; k++) {
      const t = k / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, y = y0 + (y1 - y0) * t, high = k % 2 ? 2.78 : 3
      s.box(x - 0.016, y + 0.55, z - 0.016, x + 0.016, y + high, z + 0.016, IRON, 'tb'); if (!small) s.lathe([[0.02, y + high], [0.042, y + high + 0.06], [0.001, y + high + 0.2]], 4, IRON, x, z)
    }
  })
  for (const i of GATES) {
    const [x, z] = RAILING[i], y = ground(x, z)
    s.lathe([[0.2, y - 0.2], [0.2, y + 0.75], [0.13, y + 0.8], [0.09, y + 0.95], [0.07, y + 1.2], [0.062, y + 3], [0.12, y + 3.06], [0.08, y + 3.16], [0.05, y + 3.3], [0.09, y + 3.42], [0.1, y + 3.48]], small ? 7 : 10, IRON, x, z)
    s.lathe([[0.1, y + 3.48], [0.2, y + 3.98]], 6, FLAME, x, z).lathe([[0.22, y + 3.98], [0.25, y + 4.02], [0.14, y + 4.16], [0.05, y + 4.24], [0.05, y + 4.32], [0, y + 4.44]], 6, IRON, x, z)
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2, c = Math.sin(a), d = Math.cos(a); s.bar([x + c * 0.105, y + 3.47, z + d * 0.105], [x + c * 0.208, y + 3.99, z + d * 0.208], 0.02, 0.02, IRON) }
  }
}

/** A cluster of pots on a chimney. */
const chimney = (s: Shape, u: number, w: number, many: number) => { s.box(u - many * 0.21 - 0.1, TERRACE, w - 0.45, u + many * 0.21 + 0.1, TOP + 0.95, w + 0.45, CREAM, 'b').box(u - many * 0.21 - 0.18, TOP + 0.95, w - 0.53, u + many * 0.21 + 0.18, TOP + 1.1, w + 0.53, PALE); for (let i = 0; i < many; i++) for (const d of [-0.2, 0.2]) s.lathe([[0.13, TOP + 1.1], [0.1, TOP + 1.9], [0.15, TOP + 1.95], [0.15, TOP + 2.1], [0.09, TOP + 2.3]], small ? 5 : 7, POT, u + (i - (many - 1) / 2) * 0.42, w + d) }

function build(s: Shape, ground: (x: number, z: number) => number) {
  const y = FOOT, all = street(HULL, true), street_ = { low: GRANITE, high: CREAM }, garden = { low: BRICK, high: BRICK, garden: true }
  carved.list = []
  const whole = (wall: Wall, ats: number[], by = 0.16): Stretch[] => [{ from: 0, to: wall.long, by, quoins: true, axes: ats.map((at) => ({ at, kind: by ? 'proud' : 'row' })) }]
  front(s, all[0], y, FLANK, 0, street_); front(s, all[4], y, FLANK, 100, street_)
  front(s, all[1], y, whole(all[1], [all[1].long / 2 - 0.15]), 200, street_); front(s, all[3], y, whole(all[3], [all[3].long / 2 + 0.15]), 210, street_)
  middle(s, y)
  // The sides towards the garden: brick between corners of cream stone, and a bay with its own terrace.
  front(s, all[5], y, whole(all[5], [2.6, 6.1, 9.6], 0), 300, garden); front(s, all[7], y, whole(all[7], [2.2, 5.6, 9], 0), 310, garden); front(s, all[11], y, whole(all[11], [2.9, 19.6], 0), 320, garden)
  for (const k of [6, 8, 9, 10]) { const w = all[k]; front(s, w, y, [{ from: 0, to: w.long, by: 0, quoins: false, axes: k === 9 ? [{ at: w.long / 2, kind: 'row' }] : [] }], 330 + k * 10, garden) }
  const out = street(BAY)
  for (const w of out) {
    ahead(s, w, y); const c = w.long / 2, wide = w.long > 2.4, holes = wide ? [[c - 0.64, c + 0.64, 3.3, 6.05], [c - 0.68, c + 0.68, BALCONY + 0.12, 11.55]] : []
    plain(s, 0, w.long, -2, UPPER, holes, CREAM); holes.forEach((h, i) => { opened(s, h, 0.32, own(400 + c * 7, i), CREAM, SHUTTER, 2, [0.72]); framed(s, h, 0, 0.2, 0.08, PALE) })
    for (const form of [FOUNDATION, BELT, strip(8.66, 8.86, 0.1), entablature(UPPER - 1, UPPER, 0.6)]) moulding(s, 0, w.long, [...form], form === FOUNDATION ? GRANITE : PALE, w.l, w.r)
    if (wide) posts(s, [[0.2, 0.2], [w.long - 0.2, 0.2]], UPPER + 0.02, 1, PALE, small ? 0.7 : 0.36)
  }
  s.stand(0, y, 0); lid(s, BAY, UPPER + 0.01, GRAVEL)
  // The roof, chimneys behind its rail.
  lid(s, OUTLINE, TERRACE + 0.04, GRAVEL)
  ahead(s, all[0], y); chimney(s, 7.8, -3.2, 4); chimney(s, 17, -3.4, 4); ahead(s, all[4], y); chimney(s, 9, -3.4, 4)
  // Urns on the posts of the two fronts.
  for (const k of [0, 4]) for (const [u, by] of [[0.45, 0.2], [6.2, 0.2], [10.33, 0.08], [14.47, 0.08], [18.6, 0.2], [24.35, 0.2]]) { ahead(s, all[k], y); carve(s, 'urn', u, TOP + 0.2, by) }
  for (const [k, u] of [[1, all[1].long - 0.55], [3, 0.55]] as const) { ahead(s, all[k], y); carve(s, 'urn', u, TOP + 0.2, 0.2) }
  railing(s, ground); s.stand(0, 0, 0)
}

const lanterns: Lamp[] = GATES.filter((_, i) => i % 2 === 0).map((i) => ({ x: RAILING[i][0], z: RAILING[i][1], high: 3.7, power: 0.7, tone: [1, 0.8, 0.55], reach: 14 }))
export const linares: Thing = {
  name: 'Palacio de Linares', holes: [], room: [], lamps: lanterns, posts: fence(RAILING, 0.3), shut: [[...RAILING, HULL[4], HULL[3], HULL[2], HULL[1]]],
  build,
  figures: (ground) => { if (!carved.list.length) build(new Shape(), ground); return carved.list.map((f) => ({ ...f, of: 'cream', lit: 'ledge' })) },
}
