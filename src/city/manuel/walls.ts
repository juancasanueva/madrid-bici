/** The walls of San Manuel y San Benito: on either side of the tower a door under a pointed arch and a great window over it, narrow windows in the sides, the slanting walls between the turrets, the arm with the cross of stone on its gable, the two chapels behind; and the roofs over them. */
import { small } from '../../core/small'
import { grown, lid, run } from '../espana/mould'
import { DARK, LIVELY } from '../oriente/opera/plan'
import type { Paint, Shape } from '../shape'
import type { Spot } from '../thing'
import { CHAPEL, HOUSES, ROUND } from './places'
import { ARM, BLACK, BLUE, brim, corbels, CORNICE, CREST, crest, crossed, DECK, DEEP, DOWN, edge, EDGE, fine, frieze, glass, GRANITE, hood, laid, LANCETS, lancet, LAP, leaf, LIGHT, LOWER, MARBLE, MIDDLE, on, panel, pinnacle, PLINTH, pointed, quad, ringed, risen, round, SMOOTH, starred, STONE, tall, TILE, twins, wall, wider, WOOD, ZINC, type Lancet } from './plan'

/** The two doors: in the middle of which wall, how wide, and the windows over them. */
const [TL, TR, PR, BR, BL, PL] = HOUSES.porches.ring as Spot[]
export const DOORS: [Spot, Spot][] = [[PL, TL], [TR, PR]]
const DOOR: Lancet = { c: 0, half: 1.02, sill: 0.05, from: 5.55, rise: 1.75 }, GREAT: Lancet = { c: 0, half: 0.76, sill: 10.5, from: 14.1, rise: 1.6 }, GABLE = { r: 2.02, from: 14.93 }
const SLANT: Lancet = { c: 0, half: 0.8, sill: 10.3, from: 13.6, rise: 1.65 }, NARROW: Lancet = { c: 0, half: 0.37, sill: 10.4, from: 12.2, rise: 0.72 }
/** The chapel at the end, as far as it stands free of the church. */
const back = HOUSES.core.ring[3][1], open = Math.acos((back - CHAPEL[1]) / ROUND), SIDED = fine(14)
const APSE: Spot[] = Array.from({ length: SIDED + 1 }, (_, i): Spot => { const a = open + (i / SIDED) * (Math.PI * 2 - 2 * open); return [CHAPEL[0] + Math.sin(a) * ROUND, CHAPEL[1] + Math.cos(a) * ROUND] })
const C = HOUSES.core.ring as Spot[], A = HOUSES.arm.ring as Spot[], W = HOUSES.apse.ring as Spot[]
/** All the way round from the tower to the tower: up to the arm, and on behind it. */
const EAST: Spot[] = [TR, PR, BR, C[1], A[0]], REST: Spot[] = [A[3], C[2], C[3], ...APSE, C[4], C[5], W[5], W[4], W[3], W[2], W[1], W[0], C[6], C[7], PL, TL]

/** A door: three steps of stone back into the wall, little columns in them, a carved field over two leaves of wood. */
function door(s: Shape, l: number) {
  const c = l / 2, at = (by: number): Lancet => wider({ ...DOOR, c }, by), n = small ? 5 : 12
  risen(s, 0, l, DOWN, () => MIDDLE[0] + 0.1, 0, STONE, pointed(at(0.5)), 0.24, SMOOTH); for (const [i, by] of [0.25, 0].entries()) risen(s, c - 1.6, c + 1.6, 0, () => MIDDLE[0] - 0.2, -0.24 * (i + 1), SMOOTH, pointed(at(by)), i ? 0.55 : 0.24, i ? DEEP : SMOOTH, 2)
  hood(s, edge(at(0.52), n, false), 0.34, 0, 0.16); if (!small) for (const by of [0.27, 0.02]) hood(s, edge(at(by), n, false), 0.12, by > 0.1 ? -0.24 : -0.48, by > 0.1 ? -0.14 : -0.38, MARBLE)
  for (const e of [-1, 1]) for (const [by, w] of [[0.38, -0.12], [0.13, -0.36]]) { const u = c + e * (DOOR.half + by), v = DOOR.from; s.lathe([[0.13, 0], [0.13, 0.5], [0.16, 0.56], [0.09, 0.68], [0.085, v - 0.5], [0.12, v - 0.46], [0.1, v - 0.38], [0.17, v - 0.06], [0.18, v]], small ? 6 : 10, LIGHT, u, w) }
  // A leafy point over the arch, between panels of marble.
  leaf(s, c, DOOR.from + at(0.86).rise - 0.1, 0.5, 0.75, 0, 0.16); if (!small) for (const e of [-1, 1]) starred(s, c + e * 1.84 - 0.34, c + e * 1.84 + 0.34, 7.2, 8.7)
  const w = -1, lintel = 5.1; s.box(c - 1.1, lintel, w - 0.3, c + 1.1, lintel + 0.36, w + 0.2, LIGHT, 'klr'); quad(s, c - 1.1, c + 1.1, lintel + 0.36, DOOR.from + DOOR.rise + 0.1, w, SMOOTH)
  // In its field a round with a cross, leaves to both sides.
  round(s, c, 6.2, 0.4, 0.05, w, w + 0.12, LIGHT); crossed(s, c, 5.87, w + 0.05, 0.64, 0.08); if (!small) for (const e of [-1, 1]) for (const [d, k] of [[0.55, 0.42], [0.8, 0.28]]) leaf(s, c + e * d, lintel + 0.38, k * 0.7, k, w, w + 0.08, LIGHT, 'k')
  // Two leaves, one a little open on the dark.
  quad(s, c - 1.1, c + 1.1, 0, lintel, w - 0.28, BLACK); for (const e of [-1, 1]) { const [a, b] = [c + e * 1.02, c + e * 0.02].sort((x, y) => x - y), z = w - 0.1 - (e > 0 ? 0.06 : 0); s.box(a, 0.15, z - 0.06, b, lintel, z, WOOD, 'kb'); if (!small) for (let i = 0; i < 5; i++) for (const q of [0.28, 0.72]) { const u = a + (b - a) * q, v = 0.4 + i * 0.94; s.box(u - 0.17, v, z, u + 0.17, v + 0.76, z + 0.035, WOOD, 'kb') } }
  for (let i = 0; i < 2; i++) s.box(c - 1.75 + i * 0.25, DOWN, -0.6, c + 1.75 - i * 0.25, -0.02 + i * 0.07, 0.62 - i * 0.34, GRANITE, 'kb')
}
/** The great window over it, under a gable with a round head and a cross. */
function bay(s: Shape, l: number, seed: number) {
  const c = l / 2, o = { ...GREAT, c }, { r, from } = GABLE, up = (u: number) => Math.max(CORNICE[1] + 0.05, Math.abs(u - c) < r ? from + Math.sqrt(r * r - (u - c) ** 2) : 0), n = small ? 10 : 24
  risen(s, 0, l, MIDDLE[0], up, 0, STONE, pointed(o), 0.45, DEEP, n, [c - r, c + r]); twins(s, o, -0.45, seed); hood(s, edge(o, small ? 5 : 12), 0.2, 0, 0.12); hood(s, edge(wider(o, 0.34), small ? 5 : 12), 0.1, 0, 0.07, SMOOTH); s.box(c - 1.2, o.sill - 0.2, 0, c + 1.2, o.sill, 0.24, LIGHT, 'k')
  const bow = Array.from({ length: n + 1 }, (_, i): Spot => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * (r - 0.22), from + Math.sin(a) * (r - 0.22)] })
  hood(s, [[c - r + 0.22, 13.2], ...bow, [c + r - 0.22, 13.2]], 0.34, -0.55, 0.3, LIGHT, true); if (!small) for (let i = 0; i < 15; i++) { const a = Math.PI * (0.06 + (0.88 * i) / 14), q = r - 0.3; s.box(c + Math.cos(a) * q - 0.05, from + Math.sin(a) * q - 0.07, 0, c + Math.cos(a) * q + 0.05, from + Math.sin(a) * q + 0.07, 0.2, LIGHT, 'k') }
  // From behind it is seen over the roofs of the street.
  for (let i = 0; i + 1 < bow.length; i++) s.flat([[bow[i + 1][0], CORNICE[1], -0.5], [bow[i][0], CORNICE[1], -0.5], [bow[i][0], bow[i][1], -0.5], [bow[i + 1][0], bow[i + 1][1], -0.5]], STONE)
  crossed(s, c, from + r + 0.1, -0.1, 1.05, 0.14); for (const e of [-1, 1]) pinnacle(s, c + e * (r + 0.02), 14.5, -0.12, 1.3, 0.13)
}
/** A side of the front part: three narrow windows, stars of marble under and between them. */
function flank(s: Shape, l: number, at: (w: number) => number, seed: number) {
  const us = LANCETS.map(at).sort((a, b) => a - b), cuts = [0, (us[0] + us[1]) / 2, (us[1] + us[2]) / 2, l]; quad(s, 0, l, DOWN, MIDDLE[0] + 0.1, 0, STONE)
  us.forEach((c, i) => { lancet(s, cuts[i], cuts[i + 1], MIDDLE[0], CORNICE[1], { ...NARROW, c }, i === seed ? LIVELY : DARK); if (i < 2) tall(s, cuts[i + 1] - 0.43, cuts[i + 1] + 0.43, 9.8, 13.3) })
  frieze(s, 0.35, l - 0.35, 7.2, 8.8); for (const [a, b] of [[0.3, us[0] - 0.6], [us[2] + 0.6, l - 0.3]]) { if (b - a < 0.6) continue; const n = Math.max(1, Math.floor((b - a) / 0.9)), step = (b - a) / n; for (let i = 0; i < n; i++) tall(s, a + i * step + 0.06, a + (i + 1) * step - 0.06, 9.8, 13.3) }
}
/** A slanting wall between two turrets: a great window under a steep gable with a cross. */
function slant(s: Shape, a: Spot, b: Spot, seed: number) {
  const l = wall(s, a, b), c = l / 2, o = { ...SLANT, c }, up = (u: number) => Math.max(CORNICE[1] + 0.05, 17 - Math.abs(u - c) * 1.75), edge_ = 2.45 / 1.75
  quad(s, 0, l, DOWN, MIDDLE[0] + 0.1, 0, STONE); risen(s, 0, l, MIDDLE[0], up, 0, STONE, pointed(o), 0.5, DEEP, 4, [c - edge_, c, c + edge_]); twins(s, o, -0.5, seed); hood(s, edge(o, small ? 5 : 12), 0.24, 0, 0.14); s.box(c - 1.15, o.sill - 0.2, 0, c + 1.15, o.sill, 0.22, LIGHT, 'k')
  hood(s, [[c - edge_ - 0.1, 14.4], [c, 17.02], [c + edge_ + 0.1, 14.4]], 0.22, -0.5, 0.2, LIGHT, true); s.flat([[c + edge_, 14.45, -0.45], [c - edge_, 14.45, -0.45], [c, 17, -0.45]], STONE); crossed(s, c, 17.1, -0.1, 1, 0.12); frieze(s, 0.7, l - 0.7, 7.2, 8.8)
}
/** Ledges along an outline: the granite foot with a round edge and the string over it stop at the doors, the cornice half way up goes on. */
function belts(s: Shape) {
  const beside = ([a, b]: [Spot, Spot], e: number): Spot => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = 0.5 + (e * 1.66) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] }, [left, right] = DOORS
  on(s, 0, 0); for (const line of [[TR, beside(right, -1)], [beside(right, 1), ...EAST.slice(1)], [...REST.slice(0, -1), beside(left, -1)], [beside(left, 1), TL]]) { run(s, line, [[0.14, DOWN], [0.14, PLINTH - 0.1], [0.05, PLINTH], [0, PLINTH + 0.02]], GRANITE, false); run(s, line, brim([PLINTH + 0.42, PLINTH + 0.58], 0.1), LIGHT, false) }
  for (const line of [EAST, REST]) run(s, line, brim(MIDDLE, 0.26), LIGHT, false); for (const line of [EAST.slice(1), REST.slice(0, -1)]) run(s, line, brim(LOWER, 0.2), LIGHT, false)
}
/** The main cornice with its little blocks and its leaves, wherever no gable breaks it; leaves: between which places. */
function crown(s: Shape, line: Spot[], skip: readonly [number, number] = [0, 0]) {
  on(s, 0, 0); run(s, line, brim(CORNICE, 0.42, 0.4), LIGHT, false)
  for (let i = 0; i + 1 < line.length; i++) { const l = wall(s, line[i], line[i + 1]); corbels(s, 0.05, l - 0.05, CORNICE[0] - 0.2, 0.26, 0.24); if (l > 0.5) crest(s, i ? 0 : skip[0], i + 2 < line.length ? l : l - skip[1], CORNICE[1] - 0.02, CREST, 0.3) }
}
/** The gable of the arm: marble laid in lozenges, before it a great cross of stone on its pedestal. */
function gable(s: Shape) {
  const { half, eaves, tip } = ARM, l = wall(s, A[1], A[2]), c = l / 2, rise = (tip - eaves) / half, up = (u: number) => tip - Math.abs(u - c) * rise
  risen(s, 0, l, DOWN, up, 0, STONE, undefined, 0, DEEP, 2, [c]); hood(s, [[-0.35, eaves - 0.45], [c, tip - 0.2], [l + 0.35, eaves - 0.45]], 0.5, -0.6, 0.42, LIGHT, true)
  for (const e of [-1, 1]) for (let i = 0, n = small ? 7 : 11; i < n; i++) { const t = (i + 0.6) / n, u = c + e * half * (1 - t) * 1.04; leaf(s, u, up(u) + 0.36, 0.5, 0.82, 0.12, 0.34) } pinnacle(s, c, tip + 0.25, 0, 1.5, 0.2); for (const e of [-1, 1]) pinnacle(s, c + e * (half + 0.1), eaves + 0.1, 0, 1.3, 0.2)
  const shape: Spot[] = [[c - 3.2, 7.4], [c + 3.2, 7.4], [c + 3.2, 14], [c, 16.35], [c - 3.2, 14]], within = (by: number): Spot[] => [[c - 3.2 + by, 7.4 + by], [c + 3.2 - by, 7.4 + by], [c + 3.2 - by, 14 - by * 0.55], [c, 16.35 - by * 1.25], [c - 3.2 + by, 14 - by * 0.55]], inner = within(0.42)
  s.flat(shape.map(([u, v]) => [u, v, 0.02]), MARBLE); ringed(s, within(0.08), 0.05, 0.036); ringed(s, inner, 0.05, 0.036); ringed(s, within(0.3), 0.02, 0.036)
  for (const k of [-1, 1]) for (let j = -9; j < 12; j += small ? 2 : 1) { const cut = clipped(inner, [c, 7.4 + j * 1.06 + 0.5], [1, k * 0.72]); if (cut) laid(s, ...cut, 0.035, 0.032, BLUE) }
  const six = (r: number): Spot[] => Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 + Math.PI / 6; return [c + Math.cos(a) * r, 12.8 + Math.sin(a) * r] }); s.flat(six(1.45).map(([u, v]) => [u, v, 0.045]), MARBLE); for (const r of [1.42, 1.2]) ringed(s, six(r), 0.05, 0.06)
  // The pedestal goes down to the ground: blocks that draw in, a table, a foot with scrolls.
  for (const [wide, out, v0, v1] of [[2, 1.07, DOWN, 1], [1.82, 0.92, 1, 6.6], [2, 1.07, 6.6, 7], [1.4, 0.8, 7, 7.9], [1.55, 0.92, 7.9, 8.15], [0.62, 0.62, 8.15, 9.1], [0.78, 0.74, 9.1, 9.35]]) s.box(c - wide, v0, 0, c + wide, v1, out, v1 === 1 ? GRANITE : LIGHT, 'k')
  for (const e of [-1, 1]) if (!small) { panel(s, c + e * 0.92 - 0.7, c + e * 0.92 + 0.7, 1.6, 6.1, 0.92); s.tube(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [c + e * (0.62 + 0.6 * (1 - t) ** 2), 8.2 + 0.85 * t, 0.36] as const }), 0.13, LIGHT, 6) }
  const mid = 12.75, W0 = 0.24, W1 = 0.52; s.flat([[c - 0.42, 9.35, W1], [c + 0.42, 9.35, W1], [c + 0.24, mid, W1], [c - 0.24, mid, W1]], LIGHT).flat([[c - 0.42, 9.35, 0], [c - 0.42, 9.35, W1], [c - 0.24, mid, W1], [c - 0.24, mid, 0]], LIGHT).flat([[c + 0.42, 9.35, W1], [c + 0.42, 9.35, 0], [c + 0.24, mid, 0], [c + 0.24, mid, W1]], LIGHT)
  const arm = (p: number, q: number): Spot[] => [[-0.17, 0], [-0.17, 0.4], [-0.3, 0.84], [0.3, 0.84], [0.17, 0.4], [0.17, 0]].map(([a, b]): Spot => [c + a * q + b * p, mid + b * q - a * p]); for (const [p, q] of [[0, 1], [1, 0], [-1, 0]]) { const a = arm(p, q).reverse(); s.flat(a.map(([u, v]) => [u, v, W1]), LIGHT); a.forEach(([u, v], i) => { const [x, y] = a[(i + 1) % a.length]; s.flat([[u, v, W1], [u, v, 0], [x, y, 0], [x, y, W1]], LIGHT) }) }
  round(s, c, mid, 0.5, 0.08, W0, W1 - 0.05, LIGHT); round(s, c, mid, 0.17, 0.05, W0, W1 + 0.07, LIGHT, 10)
}
/** The part of a line that lies within an outline that bulges everywhere. */
function clipped(line: Spot[], [x, y]: Spot, [dx, dy]: Spot): [Spot, Spot] | undefined {
  let from = -Infinity, to = Infinity
  line.forEach(([a, b], i) => { const [p, q] = line[(i + 1) % line.length], nx = -(q - b), ny = p - a, over = nx * (x - a) + ny * (y - b), way = nx * dx + ny * dy; if (Math.abs(way) < 1e-9) { if (over < 0) from = Infinity; return } const t = -over / way; if (way > 0) from = Math.max(from, t); else to = Math.min(to, t) })
  return to - from > 0.05 ? [[x + dx * from, y + dy * from], [x + dx * to, y + dy * to]] : undefined
}
/** A roof over its eaves that rises to a point or a ridge; seams run up it. */
function slope(s: Shape, [a, b]: readonly [Spot, Spot], v: number, [p, q]: readonly [Spot, Spot], top: number, what: Paint, seam: Paint, gap: number) {
  s.flat(Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01 ? [[a[0], v, a[1]], [b[0], v, b[1]], [q[0], top, q[1]]] : [[a[0], v, a[1]], [b[0], v, b[1]], [q[0], top, q[1]], [p[0], top, p[1]]], what); if (small) return
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap)), on_ = (x: Spot, y: Spot, t: number): Spot => [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t]; for (let i = 0; i <= n; i++) { const e = on_(a, b, i / n), f = on_(p, q, i / n); s.bar([e[0], v + 0.02, e[1]], [f[0], top + 0.02, f[1]], 0.06, 0.07, seam) }
}
function roofs(s: Shape) {
  on(s, 0, 0); const flat = CORNICE[1] - 0.12, outline: Spot[] = [...EAST, [A[0][0] - 2.4, A[0][1]], [A[3][0] - 2.4, A[3][1]], ...REST]; lid(s, grown(outline, -0.55), flat, DECK)
  // It ends behind the windows, which reach up over it.
  // Zinc over the front part, from a ridge that runs from the dome towards the tower.
  const r0: Spot = [0, -16.4], r1: Spot = [0, -11], high = 19.4, eave: Spot[] = [[6.1, -16.4], [6.1, -6.7], [2.9, -4.6], [-2.9, -4.6], [-6.1, -6.7], [-6.1, -16.4]]
  slope(s, [eave[1], eave[0]], flat + 0.1, [r1, r0], high, ZINC, LAP, 0.75); slope(s, [eave[5], eave[4]], flat + 0.1, [r0, r1], high, ZINC, LAP, 0.75); for (const [a, b] of [[2, 1], [3, 2], [4, 3]]) slope(s, [eave[a], eave[b]], flat + 0.1, [r1, r1], high, ZINC, LAP, 0.75)
  // Tiles over the arm, its ridge behind the gable; a low point of tiles over the chapel to the south-west, and over the one at the end.
  const { u, w, half, eaves, tip } = ARM; slope(s, [[u - 5.6, w + half + 0.1], [u - 0.4, w + half + 0.1]], eaves - 0.1, [[u - 5.6, w], [u - 0.4, w]], tip - 0.25, TILE, EDGE, 1.2); slope(s, [[u - 0.4, w - half - 0.1], [u - 5.6, w - half - 0.1]], eaves - 0.1, [[u - 0.4, w], [u - 5.6, w]], tip - 0.25, TILE, EDGE, 1.2)
  const peak: Spot = [-10.9, -25.4], ring = [W[5], W[4], W[3], W[2], W[1], W[0]]; for (let i = 0; i + 1 < ring.length; i++) slope(s, [ring[i], ring[i + 1]], CORNICE[1] + 0.1, [peak, peak], 18.2, TILE, EDGE, 9)
  for (let i = 0; i + 1 < APSE.length; i++) slope(s, [APSE[i], APSE[i + 1]], CORNICE[1] + 0.1, [CHAPEL, CHAPEL], 17.4, TILE, EDGE, 9)
}
export function walls(s: Shape) {
  DOORS.forEach(([a, b], i) => { const l = wall(s, a, b); door(s, l); bay(s, l, DARK + i * 0.02) })
  flank(s, wall(s, PR, BR), (w) => PR[1] - w, 1); flank(s, wall(s, BL, PL), (w) => w - BL[1], 2)
  slant(s, C[0], C[1], DARK); slant(s, C[2], C[3], DARK); slant(s, C[4], C[5], DARK); slant(s, C[6], C[7], LIVELY)
  const plain = (a: Spot, b: Spot, top: number = CORNICE[1]) => { const l = wall(s, a, b); quad(s, 0, l, DOWN, top, 0, STONE); return l }
  plain(C[1], A[0]); plain(A[3], C[2]); plain(C[3], APSE[0]); plain(APSE[APSE.length - 1], C[4]); plain(C[5], W[5]); plain(W[0], C[6]); plain(A[0], A[1], ARM.eaves); plain(A[2], A[3], ARM.eaves); gable(s)
  // The chapels: a narrow window in some sides, marble everywhere.
  const sided = (line: Spot[], light: (i: number) => boolean) => line.slice(1).forEach((b, i) => {
    const l = wall(s, line[i], b), c = l / 2, shut = !light(i); quad(s, 0, l, DOWN, MIDDLE[0] + 0.1, 0, STONE); if (shut) quad(s, 0, l, MIDDLE[0], CORNICE[1], 0, STONE); else lancet(s, 0, l, MIDDLE[0], CORNICE[1], { ...NARROW, c }); if (l < 1) return
    frieze(s, 0.12, l - 0.12, 7.2, 8.8); if (shut) tall(s, c - Math.min(0.55, c - 0.2), c + Math.min(0.55, c - 0.2), 9.8, 13.3); else if (l > 2.6) for (const e of [-1, 1]) tall(s, c + e * (0.6 + (c - 0.6) / 2) - 0.48, c + e * (0.6 + (c - 0.6) / 2) + 0.48, 9.8, 13.3)
  })
  sided(APSE, (i) => i % 2 === 1); sided([W[5], W[4], W[3], W[2], W[1], W[0]], (i) => i > 0 && i < 4)
  belts(s); crown(s, [PR, BR], [0.4, 1]); crown(s, [BL, PL], [1, 0.4]); crown(s, [C[3], ...APSE, C[4]], [1, 1]); crown(s, [C[5], W[5], W[4], W[3], W[2], W[1], W[0], C[6]], [0.9, 0.9])
  // The low house that links it to the convent: plain walls under a flat roof.
  const [, L1, L2, L3, L4, L5] = HOUSES.link.ring as Spot[], K = [L5, L4, L3, L2, L1], high = HOUSES.link.eaves; K.slice(1).forEach((b, i) => lone(s, plain(K[i], b, high))); on(s, 0, 0); lid(s, K, high - 0.05, DECK); run(s, K, brim([high - 0.42, high], 0.24, 0.3), LIGHT, false)
  roofs(s)
}
/** One small window in the middle of a plain wall. */
const lone = (s: Shape, l: number) => { if (l > 3) { const o: Lancet = { c: l / 2, half: 0.3, sill: 3, from: 4.4, rise: 0.5 }; hood(s, edge(o, small ? 4 : 8), 0.14, 0, 0.08); glass(s, o, 0.015) } }
