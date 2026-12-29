/** The front of San Ginés on the Calle del Arenal: two blocks of brick and flint, and between them, behind a gate of iron, the courtyard with its flight of steps, the porch of three arches, the saint in his niche and the gable one looks through. */
import { small } from '../../core/small'
import { hoop } from '../almudena/body'
import { dragged } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { fields } from '../descalzas/plan'
import { barred, DARK, fine, IRON, orb } from '../encarnacion/plan'
import { moulding, plain, reveal } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import type { Spot } from '../thing'
import { light, studded, tiled } from '../villa/brickwork'
import { lantern } from '../mayor/arcades'
import { arm } from '../villa/plan'
import { slope } from '../villa/far'
import { HOUSES } from './places'
import { block, BLOCKS, both, BRICK, BRICKED, CAGE, caged, carve, CREAM, crowned, dark, DEEP, fan, FLOOR, footed, gable, GRANITE, noble, OAK, on, PALE, PLINTH, RED, TOP, wall } from './plan'

/** The windows of the blocks: on the Calle del Arenal, on the Calle de Bordadores from the corner on, on the courtyard and in the passage; those whose lower window is a small one. */
export const EAST = [-10.2], NORTH = [10.1, 16.2, 22.1], WEST = [1.9, 6.4, 10.6, 14.5], YARD = [3.6, 9.5], LOW = [2.95, 4.45] as const
/** The lanterns on their iron arms: which wall, how far along it, how high. */
export const LAMPS = [{ u: -7.35, w: 0, v: 6.1 }, { u: 24.45, w: 0, v: 6.1 }] as const, REACH = 0.95
/** The floor of the courtyard and that of the porch, how far the porch lies back, its arches by their middles, half as wide, where they spring and how high they go. */
export const COURT = 1.2, PORCH = 1.9, BACK = -11, ARCHES = [-4.72, -0.17, 4.38], SPAN = 2.03, SPRING = 4.5, CROWN = 6.05, INNER = -15
/** The gate: its two pillars, half the way between them, how high it goes. The gable: its foot, its tip, half its width, the round hole in it, the cross. */
export const GATE = { u: 2.35, half: 1.97, top: 1.97 } as const, GABLE = { foot: 15.42, tip: 18.4, half: 7.55, eye: 16.25, r: 0.36, cross: 20.15, balls: 6.3 } as const
const NICHE = { half: 0.62, foot: 11.9, spring: 13.35 } as const

/** What one wall of a block has: noble windows over cages, panels of flint beside them, granite at its foot. */
function side(s: Shape, l: number, tall: number[], seed: number, { low = [] as number[], shut = [] as number[][], doors = [] as Spot[], quoin = 0.95 } = {}) {
  const above = tall.map((c) => [c - 0.6, c + 0.6, FLOOR + 0.04, 9.85]), under = tall.filter((c) => !shut.some((h) => h[0] < c && h[1] > c && h[2] < CAGE[1])).map((c) => (low.includes(c) ? [c - 0.58, c + 0.58, LOW[0], LOW[1]] : [c - 0.72, c + 0.72, CAGE[0], CAGE[1]])), holes = [...above, ...under, ...shut]
  plain(s, 0, l, DEEP, TOP - 0.12, holes, BRICK); footed(s, 0, l, PLINTH, doors)
  tall.forEach((c, i) => { noble(s, c, seed + i); fields(s, c - 0.52, c + 0.52, CAGE[1] + 1.02, FLOOR - 0.62, [], { pitch: 0.7 }) }); under.forEach((h, i) => caged(s, h, seed + 20 + i))
  const free = [...holes.map(([a, b, c, d]) => [a - 0.12, b + 0.12, c - 0.2, d + 0.3]), ...doors.map(([a, b]) => [a, b, 0, 4.4])]; tall.forEach((c, i) => both((e) => { const next = tall[i + e], [a, b] = [c + e * 1.02, c + e * 1.97], end = next === undefined ? (e < 0 ? quoin : l - quoin) : (c + next) / 2, to = e < 0 ? Math.max(b, end) : Math.min(b, end); if (Math.abs(to - a) > 0.3) fields(s, Math.min(a, to), Math.max(a, to), PLINTH + 0.25, BRICKED - 0.25, free, { pitch: 0.96, tooth: 0.13, away: 0.2 }) }))
}

/** The block left of the courtyard, with the wall over the book stall. */
function east(s: Shape) {
  const ring = HOUSES.east.ring as Spot[]; let l = wall(s, ring[0], ring[1]); const c = -EAST[0]; side(s, l, [13.5 - c], 1); dark(s, [2.85, 3.8, 0.35, 1], 0.05, IRON)
  l = wall(s, ring[1], ring[2]); const door = [8, 9.1, COURT + 0.1, 3.7], slit = [5.5, 6.3, 5.5, 6.3]; plain(s, 0, l, DEEP, TOP - 0.12, [...YARD.map((u) => [u - 0.6, u + 0.6, FLOOR + 0.04, 9.85]), [2.7, 4.2, ...CAGE], [5.35, 6.55, 2.4, 3.6], slit, door], BRICK); footed(s, 0, l, PLINTH, [[7.7, 9.4]]); YARD.forEach((u, i) => noble(s, u, 5 + i)); caged(s, [2.7, 4.2, ...CAGE], 31); caged(s, [5.35, 6.55, 2.4, 3.6], 32); dark(s, slit)
  reveal(s, door, 0, 0.4, GRANITE); studded(s, door, -0.4, OAK); block(s, 7.78, 8, COURT, 3.95, 0.05); block(s, 9.1, 9.32, COURT, 3.95, 0.05); block(s, 7.78, 9.32, 3.7, 3.95, 0.05); block(s, 7.2, 9.9, 4.72, 4.92, 0.42); const kept = [...YARD.map((u) => [u - 0.75, u + 0.75, FLOOR, 10.2]), [2.5, 4.4, 1.9, 5.5], [5.2, 6.7, 2.2, 3.8], [5.4, 6.4, 5.4, 6.4], [7.2, 9.9, 0, 5]]
  for (const [a, b] of [[1, 2.55], [4.75, 6.95], [6.95, 8.4]] as Spot[]) fields(s, a, b, PLINTH + 0.25, BRICKED - 0.25, kept, { pitch: 0.96, tooth: 0.13, away: 0.12 })
  // In the passage: two rows of windows, the lower cage looks out over the roof of the stall.
  l = wall(s, ring[3], ring[0]); const at = (from: number) => l - from, tall = [at(3.3) - 0.6, at(3.3) + 0.6, FLOOR + 0.04, 9.85], rest = [[at(6) - 0.5, at(6) + 0.5, 8, 9.5], [at(8.85) - 0.5, at(8.85) + 0.5, 8, 9.5]], tiny = [at(5.95) - 0.42, at(5.95) + 0.42, 5.5, 6.45], bars = [at(3.4) - 0.7, at(3.4) + 0.7, 2.2, 5]
  plain(s, 0, l, DEEP, TOP - 0.12, [tall, ...rest, tiny, bars], BRICK); footed(s, 0, l, PLINTH); noble(s, at(3.3), 9); for (const [i, h] of [...rest, tiny].entries()) light(s, h, 0.31 + i * 0.17, { deep: 0.3, stone: BRICK }); caged(s, bars, 33, { rim: 0 })
  for (const [a, b] of [[at(10.2), at(7.6)], [at(7.5), at(4.4)], [at(2.2), at(1)]] as Spot[]) fields(s, a, b, 3.9, BRICKED - 0.25, [tall, ...rest, tiny, bars], { pitch: 0.96, tooth: 0.05, away: 0.3 })
  on(s, 0, 0); crowned(s, [ring[3], ring[0], ring[1], ring[2]]); arm(s, LAMPS[0].u, LAMPS[0].v, 0, REACH)
}
/** The block on the corner of the Calle de Bordadores, over the chapel with the dome. */
function west(s: Shape) {
  const ring = HOUSES.chapel.ring as Spot[]; let l = wall(s, ring[0], ring[1]); side(s, l, NORTH.map((c) => c - ring[0][0]), 11, { low: [NORTH[1] - ring[0][0]] })
  l = wall(s, ring[1], ring[2]); const door = [13.75, 15.25, 0.05, 4], over = [14, 15, 4.95, 6.15]; side(s, l, WEST, 15, { shut: [door, over], doors: [[13.45, 15.55]] }); reveal(s, door, 0, 0.4, GRANITE); studded(s, door, -0.4, OAK); block(s, 13.45, 13.75, DEEP, 4.3, 0.08); block(s, 15.25, 15.55, DEEP, 4.3, 0.08); block(s, 13.45, 15.55, 4, 4.3, 0.08); caged(s, over, 36); for (const u of [6.4, 10.4]) dark(s, [u - 0.24, u + 0.24, 0.2, 1], -0.125, IRON)
  const back: Spot = [7, BACK]; l = wall(s, back, ring[0]); side(s, l, YARD.map((u) => l - u).reverse(), 25); on(s, 0, 0); crowned(s, [back, ring[0], ring[1], ring[2]]); arm(s, LAMPS[1].u, LAMPS[1].v, 0, REACH)
}
/** The roofs behind their parapets: tiles on the left, sheets of lead about the dome on the right. The row of tiles on their cornices. */
function covered(s: Shape) {
  on(s, 0, 0); const v = BRICKED + 0.78, o = 0.56, e = HOUSES.east.ring as Spot[], c = HOUSES.chapel.ring as Spot[]
  const row = (a: Spot, b: Spot, x: Spot, y: Spot) => tiled(s, [a[0] + x[0], v, a[1] + x[1]], [b[0] + y[0], v, b[1] + y[1]], [b[0], v + 0.2, b[1]], [a[0], v + 0.2, a[1]])
  row(e[0], e[1], [-o, o], [o, o]); row(e[1], e[2], [o, o], [o, 0]); row(e[3], e[0], [-o, 0], [-o, o]); row(c[0], c[1], [-o, o], [o, o]); row(c[1], c[2], [o, o], [o, 0]); row([7, BACK], c[0], [-o, 0], [-o, o])
  slope(s, [-13.2, 11.9, -0.4], [-7.2, 11.9, -0.4], [-8.6, 12.7, -5], [-12.2, 12.7, -5]); slope(s, [-7.2, 11.9, -0.4], [-7.4, 12.7, -10.9], [-10.6, 12.9, -10.9], [-9.4, 12.8, -4.6]); slope(s, [-14.5, 12.7, -10.7], [-13.2, 11.9, -0.4], [-11.2, 12.8, -4.6], [-10.6, 12.9, -10.9])
  const tip: P3 = [15.8, 13.1, -9.4], foot: P3[] = [[7.2, 11.95, -0.35], [24.7, 11.95, -0.35], [24.2, 11.95, -16], [7.3, 11.95, -15.8]]; foot.forEach((p, i) => s.flat([p, foot[(i + 1) % 4], tip], paint([0.44, 0.45, 0.45], 'plain', { rough: 0.7 })))
}

/** Half of an oval over an opening: places from the left foot to the right one. */
const oval = (c: number, n: number, half = SPAN, spring = SPRING, rise = CROWN - SPRING): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * half, spring + Math.sin(a) * rise] })
/** The porch: three wide arches on slender columns, vaults, on its back wall a tablet with names between two boards of notices. */
function porch(s: Shape) {
  on(s, 0, BACK); const n = fine(14), [l, r] = [-7.05, 6.95], w = 0, deep = INNER - BACK, stops = [l, ...ARCHES.flatMap((c) => [c - SPAN, c + SPAN]), r]
  // The wall of pale stone over the arches, the vaults behind it.
  for (const c of ARCHES) {
    const line = oval(c, n); line.slice(0, -1).forEach((a, i) => { const b = line[i + 1]; s.flat([[a[0], a[1], w], [b[0], b[1], w], [b[0], 6.52, w], [a[0], 6.52, w]], PALE).flat([[a[0], a[1], -0.5], [b[0], b[1], -0.5], [b[0], b[1], w], [a[0], a[1], w]], PALE).flat([[a[0], a[1], deep], [b[0], b[1], deep], [b[0], b[1], -0.5], [a[0], a[1], -0.5]], CREAM) })
    dragged(s, line, [[0, 0], [0, 0.07], [0.24, 0.07], [0.27, 0]], GRANITE)
  }
  for (let i = 0; i < stops.length; i += 2) { const [a, b] = [stops[i], stops[i + 1]]; if (b - a > 0.02) { quad(s, a, b, SPRING, 6.52, w, PALE); s.flat([[a, SPRING, deep], [b, SPRING, deep], [b, SPRING, w], [a, SPRING, w]], CREAM) } }
  for (const u of [(stops[2] + stops[3]) / 2, (stops[4] + stops[5]) / 2]) { hoop(s, u, 5.86, 0.24, 0, 0.06, 0.05, GRANITE, true, fine(16)); post(s, u, -0.24) } for (const u of [l + 0.1, r - 0.1]) post(s, u, -0.24)
  moulding(s, l, r, [[0, 6.5], [0.1, 6.52], [0.1, 6.66], [0.18, 6.7], [0.24, 6.8], [0.24, 6.9], [0, 6.94]], PALE, 0, 0, '')
  // Its floor, its back and its ends.
  s.flat([[l, PORCH, 0.12], [r, PORCH, 0.12], [r, PORCH, deep], [l, PORCH, deep]], GRANITE); quad(s, l, r, PORCH, CROWN + 0.3, deep, BRICK); s.box(l, PORCH, deep, r, PORCH + 0.42, deep + 0.06, GRANITE, 'kb'); s.flat([[l, PORCH, w], [l, PORCH, deep], [l, 6.4, deep], [l, 6.4, w]], BRICK).flat([[r, PORCH, deep], [r, PORCH, w], [r, 6.4, w], [r, 6.4, deep]], BRICK)
  on(s, 0, INNER); const m = ARCHES[1]; s.box(m - 0.78, 2.7, 0, m + 0.78, 5.35, 0.05, RED, 'k').box(m - 0.62, 2.84, 0.05, m + 0.62, 5.2, 0.09, GRANITE, 'k'); if (!small) for (let i = 0; i < 11; i++) { const k = 0.5 - (i % 3) * 0.09; s.box(m - k, 5.0 - i * 0.19, 0.09, m + k, 5.05 - i * 0.19, 0.094, DARK, 'klrtb') }
  for (const c of [ARCHES[0], ARCHES[2]]) { s.box(c - 1.12, 2.72, 0, c + 1.12, 3.72, 0.1, OAK, 'k'); for (let i = 0; i < 3; i++) s.box(c - 1.04 + i * 0.7, 2.8, 0.1, c - 0.36 + i * 0.7, 3.64, 0.115, paint([[0.5, 0.42, 0.3], [0.22, 0.3, 0.36], [0.55, 0.53, 0.48]][i] as number[], 'plain', { rough: 0.8 }), 'k'); hoop(s, c, 4.7, 0.34, 0, 0.3, 0.05, RED, true, fine(20)); s.flat(Array.from({ length: fine(20) }, (_, i): P3 => { const a = (i / fine(20)) * Math.PI * 2; return [c + Math.cos(a) * 0.34, 4.7 + Math.sin(a) * 0.34, 0.02] }), DARK) }
  on(s, 0, BACK); for (const c of ARCHES) { s.bar([c, 5.35, -1.6], [c, CROWN, -1.6], 0.02, 0.02, IRON); lantern(s, c, 4.72, -1.6, 0, 0.85) }
}
/** A slender column of the porch with its foot and its head. */
function post(s: Shape, u: number, w: number) { const v = PORCH, r = 0.185, n = small ? 6 : 12; s.box(u - 0.29, v, w - 0.29, u + 0.29, v + 0.14, w + 0.29, GRANITE, 'b'); s.lathe([[0.27, v + 0.14], [0.28, v + 0.2], [0.22, v + 0.27], [r, v + 0.33], [r * 1.02, v + 1.2], [r * 0.88, 4.12], [r * 1.06, 4.15], [r * 1.06, 4.2], [r * 0.9, 4.22], [r * 1.35, 4.36]], n, GRANITE, u, w); s.box(u - 0.3, 4.36, w - 0.3, u + 0.3, SPRING, w + 0.3, GRANITE) }

/** The wall over the porch: three caged windows under stepped hoods of brick, a band of granite, the saint between his pillars, the gable. */
function front(s: Shape) {
  on(s, 0, BACK); const [l, r] = [-7.05, 6.95], great = [-4.7, -0.13, 4.46].map((c) => [c - 0.62, c + 0.62, 6.98, 9.45]), tiny = [-4.62, 4.42].map((c) => [c - 0.66, c + 0.66, 12.3, 13.3]), m = -0.13, { half, foot, spring } = NICHE, { tip, cross } = GABLE, base = GABLE.foot
  plain(s, l, r, 6.9, 15.4, [...great, ...tiny, [m - half, m + half, foot, spring]], BRICK); great.forEach((h, i) => caged(s, h, 41 + i, { rim: 0, arch: false })); tiny.forEach((h, i) => { light(s, h, 0.2 + i * 0.5, { cols: 3, deep: 0.3, stone: BRICK }); barred(s, [h[0] - 0.08, h[1] + 0.08, h[2] - 0.06, h[3] + 0.06], 0.12) })
  for (const h of great) { fan(s, h[0], h[1], h[3], 0.6, 0.12); const [a, b] = [h[0] - 0.42, h[1] + 0.42]; for (const [u0, u1, v0, v1] of [[a - 0.1, b + 0.1, 10.52, 10.68], [a - 0.1, a + 0.06, 9.98, 10.52], [b - 0.06, b + 0.1, 9.98, 10.52]]) block(s, u0, u1, v0, v1, 0.07, RED) }
  for (const [a, b] of [[-3.62, -1.21], [0.95, 3.38]]) { block(s, a, b, 9.98, 10.12, 0.07, RED); const c = (a + b) / 2; fields(s, c - 0.72, c + 0.72, 7.5, 9.8, [], { pitch: 0.78, tooth: 0.12 }); fields(s, c - 0.55, c + 0.55, 10.25, 11.05, [], { pitch: 0.7 }) }
  block(s, l, r, 11.25, 11.62, 0.1, GRANITE); block(s, m - 2.3, m + 2.3, 11.28, 11.62, 0.34); block(s, m - 1.75, m + 1.75, 11.62, 11.9, 0.24, RED)
  // The niche: a round head, pillars of brick beside it, a gable over it that the round hole breaks.
  const n = fine(12), bend = Array.from({ length: n + 1 }, (_, i): Spot => { const a = Math.PI * (1 - i / n); return [m + Math.cos(a) * half, spring + Math.sin(a) * half] }); bend.slice(0, -1).forEach((a, i) => { const b = bend[i + 1]; s.flat([[a[0], a[1], 0.012], [b[0], b[1], 0.012], [m, spring, 0.012]], DARK) })
  reveal(s, [m - half, m + half, foot, spring + 0.3], 0, 0.42, GRANITE); quad(s, m - half, m + half, foot, spring + 0.4, -0.42, GRANITE); hoop(s, m, spring, half, 0, 0.26, 0.07, GRANITE, false, fine(16)); both((e) => { block(s, m + e * half, m + e * (half + 0.24), foot, spring, 0.07); block(s, m + e * (half - 0.02), m + e * (half + 0.3), spring - 0.14, spring, 0.12); block(s, m + e * 1.08, m + e * 1.58, 11.9, 14.6, 0.16, RED); block(s, m + e * 1.02, m + e * 1.64, 14.3, 14.6, 0.24, RED) }); s.box(m - 0.18, spring + half - 0.06, 0, m + 0.18, 14.42, 0.16, GRANITE, 'k'); carve(s, 'john', m, foot, -0.1, 0.86)
  both((e) => { const [x0, x1] = [m + e * 1.95, e > 0 ? r : l]; for (const [v0, v1] of [[13.72, 13.86], [14.06, 14.2]]) block(s, x0, x1, v0, v1, 0.06, RED) })
  moulding(s, l, r, [[0, 14.6], [0.07, 14.62], [0.07, 14.86], [0.15, 14.9], [0.15, 15.04], [0.3, 15.14], [0.36, 15.3], [0.42, 15.32], [0.42, base], [-0.5, base + 0.02]], RED, 1, 1)
  // The gable stands free: one sees the sky through its eye, and its back from the tower.
  const slant = gable(s, m, GABLE, true); both((e) => { const line: Spot[] = [[m + e * 1.9, base + 0.04], [m + e * 0.72, base + 0.5]]; dragged(s, e > 0 ? line.reverse() : line, [[0, 0], [0, 0.42], [0.14, 0.5], [0.17, 0]], RED) })
  s.box(m - 0.42, tip - 0.1, -0.5, m + 0.42, tip + 0.42, 0.24, GRANITE, 'b'); s.box(m - 0.11, tip + 0.42, -0.22, m + 0.11, cross, 0, GRANITE, 'b').box(m - 0.4, tip + 1.06, -0.22, m + 0.4, tip + 1.32, 0, GRANITE); both((e) => { const u = m + e * GABLE.balls, v = slant(u) + 0.24; s.box(u - 0.4, v - 0.5, -0.5, u + 0.4, v + 0.26, 0.26, GRANITE, 'b'); orb(s, u, v + 0.26, -0.12, 0.27, GRANITE) })
  // The house behind it leans its tiles against it.
  on(s, 0, 0); slope(s, [7, 14.1, -15.8], [-7.3, 14.1, -15.5], [-7.1, 15.2, -11.5], [6.95, 15.2, -11.5])
}

/** The courtyard: a flight of steps behind the gate, its floor, the steps up to the porch, railings. */
function yard(s: Shape) {
  on(s, 0, 0); const [l, r] = [-7, 6.95], stair = 2.3, first = 7, rise = (COURT - 0.12) / first, top = -0.5 - first * 0.34
  const paved = (u0: number, u1: number, w0: number, w1: number, v: number) => s.flat([[u0, v, w1], [u1, v, w1], [u1, v, w0], [u0, v, w0]], BLOCKS); paved(l, -stair, BACK, -0.2, COURT); paved(stair, r, BACK, -0.2, COURT); paved(-stair, stair, BACK, top, COURT)
  for (let i = 0; i < first; i++) s.box(-stair, COURT - (first - i) * rise - 0.02, top - 0.02, stair, COURT - (first - 1 - i) * rise, -0.5 - i * 0.34, GRANITE, 'kblr'); both((e) => { const x = e * stair; s.flat((e < 0 ? [[x, -0.3, -0.2], [x, -0.3, top], [x, COURT, top], [x, COURT, -0.2]] : [[x, -0.3, top], [x, -0.3, -0.2], [x, COURT, -0.2], [x, COURT, top]]) as P3[], BLOCKS); railingTo(s, [[x, COURT, -0.3], [x, COURT, top]]) })
  const second = 4, high = (PORCH - COURT) / second; for (let i = 0; i < second; i++) s.box(-stair, COURT + i * high, BACK, stair, COURT + (i + 1) * high, BACK + 1.45 - i * 0.34, GRANITE, 'kb'); both((e) => { const [a, b] = e < 0 ? [l, -stair] : [stair, r]; s.box(a, COURT, BACK, b, PORCH, BACK + 0.12, BLOCKS, 'kb'); railingTo(s, [[a, PORCH, BACK + 0.08], [b, PORCH, BACK + 0.08]]); railingTo(s, [[e * stair, PORCH, BACK + 0.08], [e * stair, COURT, BACK + 1.45]]) })
  // On the street: a wall of granite with a fence on it, two pillars of brick, the gate with its two leaves.
  const { u: at, half, top: head } = GATE; both((e) => {
    const [a, b] = [e * (at + 0.38), e < 0 ? -6.9 : 6.9]; block(s, a, b, DEEP, 1.4, 0, BLOCKS, 'b'); s.box(Math.min(a, b), DEEP, -0.38, Math.max(a, b), 1.38, 0.06, BLOCKS, 'blr').box(Math.min(a, b), 1.38, -0.42, Math.max(a, b), 1.46, 0.1, GRANITE, 'lr')
    for (const [u, k] of [[at, 0.38], [6.75, 0.2]]) { const x = e * u; s.box(x - k, DEEP, -0.4, x + k, 1.38, 0.1, BLOCKS, 'b').box(x - k - 0.05, 1.38, -0.45, x + k + 0.05, 1.5, 0.15, GRANITE).box(x - k + 0.04, 1.5, -0.34, x + k - 0.04, 2.14, 0.04, BRICK, 'b').box(x - k - 0.03, 2.14, -0.42, x + k + 0.03, 2.22, 0.12, GRANITE); const p: P3 = [x, 2.34, -0.15], c = ([[-1, 1], [1, 1], [1, -1], [-1, -1]] as Spot[]).map(([i, j]): P3 => [x + i * (k + 0.03), 2.22, -0.15 + j * 0.27]); c.forEach((q, i) => s.flat([q, c[(i + 1) % 4], p], GRANITE)) }
    spears(s, Math.min(a, e * 6.55), Math.max(a, e * 6.55), 1.5, 2.06, -0.16); spears(s, e < 0 ? -half : 0.02, e < 0 ? -0.02 : half, 0.24, head, -0.1, true)
  })
}
/** Bars with points between two rails; as a gate also with a rail in its middle and curls below. */
function spears(s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, gate = false) {
  for (const v of gate ? [v0, v0 + 0.75, v1 - 0.12] : [v0 + 0.06, v1 - 0.1]) s.box(u0, v - 0.025, w - 0.025, u1, v + 0.025, w + 0.025, IRON); const n = Math.round((u1 - u0) / (small ? 0.3 : 0.15)); for (let i = 0; i <= n; i++) { const u = u0 + ((u1 - u0) * i) / n; s.box(u - 0.014, v0, w - 0.014, u + 0.014, v1, w + 0.014, IRON, 'tb'); if (!small) s.lathe([[0.03, v1 - 0.02], [0.034, v1 + 0.02], [0, v1 + 0.13]], 4, IRON, u, w) }
  if (gate) for (const u of [u0, u1]) s.box(u - 0.04, v0 - 0.12, w - 0.04, u + 0.04, v1 + 0.04, w + 0.04, IRON)
}
/** A hand rail on thin bars from place to place, also up and down steps. */
function railingTo(s: Shape, [a, b]: P3[]) { const h = 0.92, n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / (small ? 0.4 : 0.16))), at = (t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; s.bar([a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.045, 0.05, IRON); s.bar([a[0], a[1] + 0.1, a[2]], [b[0], b[1] + 0.1, b[2]], 0.03, 0.03, IRON); for (let i = 0; i <= n; i++) { const [u, v, w] = at(i / n); s.box(u - 0.012, v, w - 0.012, u + 0.012, v + h, w + 0.012, IRON, 'tb') } }

export function blocks(s: Shape) { east(s); west(s); covered(s); porch(s); front(s); yard(s); on(s, 0, 0) }

