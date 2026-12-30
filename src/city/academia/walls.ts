/** The four walls of the Academia: red brick on a white course and a foot of granite, two floors of windows in white stone, the cream top floor with carved fields between its windows; the door on the Calle de Felipe IV under its balcony. */
import { small } from '../../core/small'
import { along, coin, quad, teeth } from '../cortes/plan'
import { orb } from '../encarnacion/plan'
import { bracket } from '../espana/houses/plan'
import { run } from '../espana/mould'
import type { Flag } from '../flag'
import { framed, glazed, moulding, reveal } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { holed } from '../villa/brickwork'
import { at, HOUSES } from './places'
import { BASE, block, both, BRICK, BRONZE, CARVED, cellar, CORNICE, COURSE, DEEP, DOOR, field, GLAZE, GRANITE, HIGH, high, INK, IRON, LEAD, LOW, low, MAIN, main, OCHRE, on, PLINTH, RED, SHADED, SMOOTH, STONE, TILES, TOP, wall } from './plan'

const [EAST, WEST, SOUTH, BACK] = HOUSES.main.ring as Spot[]
/** The windows along the street, from the middle; the fields between them; what the top floor has towards the Prado; half of the frame of the door. */
export const BAYS = Array.from({ length: 11 }, (_, i) => (i - 5) * 3.75), FIELDS = Array.from({ length: 12 }, (_, i) => (i - 5.5) * 3.75), PRADO = [-11.1, -9.3, -3.55, 0, 3.55, 9.3, 11.1], PANELS = [-12.95, -7.5, -5.35, -1.77, 1.77, 5.35, 7.5, 12.95]
export const GATE = 2.05, WAY = { half: 1.02, head: 5.3, lattice: 4.05 } as const, BALCONY = { floor: 7.22, rail: 8.24, half: 2.1, out: 1.12 } as const

interface Face { lows?: number[]; mains?: number[]; highs?: number[]; fields?: number[]; bare?: number[][]; cellars?: [number, number][]; seed: number; foot?: number }
/** One stretch of wall from its granite to its gutter. */
export function face(s: Shape, u0: number, u1: number, { lows = [], mains = [], highs = [], fields = [], bare = [], cellars = [], seed, foot = DEEP }: Face) {
  const cut = ([half, sill, head]: readonly number[]) => (c: number) => [c - half, c + half, sill, head], holes = [...lows.map(cut(LOW)), ...mains.map(cut(MAIN)), ...highs.map(cut(HIGH)), ...bare]
  holed(s, u0, u1, foot, PLINTH, [...bare, ...cellars.map(([c, v]) => [c - 0.55, c + 0.55, v + 0.32, Math.min(PLINTH - 0.2, v + 1.05)])], GRANITE); holed(s, u0, u1, PLINTH, COURSE[2], holes, STONE); holed(s, u0, u1, COURSE[2], TILES[0], holes, BRICK); quad(s, u0, u1, TILES[0], TILES[1], 0.02, OCHRE); holed(s, u0, u1, TILES[1], TOP, holes, STONE)
  lows.forEach((c, i) => low(s, c, seed + i)); mains.forEach((c, i) => main(s, c, seed + 30 + i)); highs.forEach((c, i) => high(s, c, seed + 60 + i)); fields.forEach((c, i) => field(s, c, i)); cellars.forEach(([c, v]) => cellar(s, c, v))
  // Bricks let into the white course between the windows; discs of dark tile in the band; flat pillars beside the windows of the top floor.
  const stops = [u0 - 0.55, ...[...lows, ...bare.map(([a, b]) => (a + b) / 2)].sort((a, b) => a - b), u1 + 0.55]; for (let i = 0; i + 1 < stops.length; i++) if (stops[i + 1] - stops[i] > 2.5) block(s, stops[i] + 1.05, stops[i + 1] - 1.05, 1.52, 2, 0.02, RED)
  along(u0, u1, 0.46, (u) => { const v = (TILES[0] + TILES[1]) / 2; coin(s, u, v, 0.032, 0.175, GLAZE, small ? 6 : 10); if (small) return; coin(s, u, v, 0.038, 0.05, OCHRE, 6); for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 4, [x, y] = [Math.cos(a) * 0.16, Math.sin(a) * 0.16]; s.bar([u - x, v - y, 0.036], [u + x, v + y, 0.036], 0.022, 0.006, OCHRE, [0, 0, 1]) } })
  for (const c of highs) both((e) => { const u = c + e * (HIGH[0] + 0.3); if (u > u0 + 0.12 && u < u1 - 0.12) block(s, u - 0.12, u + 0.12, 12.86, CORNICE[0], 0.045) })
  studs(s, u0, u1)
}
/** What runs along the walls, whatever their outline: the edge of the granite, the white course, the edges of the band of tiles, the cornice, the gutter of lead. */
export function courses(s: Shape, line: Spot[], closed = false, foot = DEEP) {
  run(s, line, [[0.1, foot], [0.1, PLINTH - 0.07], [0.03, PLINTH]], GRANITE, closed); run(s, line, [[0.03, PLINTH], [0.12, 1.02], [0.12, 1.2], [0.05, 1.31], [0, COURSE[0]]], STONE, closed); run(s, line, [[0, COURSE[1]], [0.06, 2.13], [0.07, 2.28], [0.13, 2.33], [0.14, 2.41], [0, COURSE[2]]], STONE, closed)
  above(s, line, closed)
}
export function above(s: Shape, line: Spot[], closed = false) {
  run(s, line, [[0, TILES[0] - 0.06], [0.05, TILES[0] - 0.05], [0.05, TILES[0]], [0, TILES[0] + 0.01]], STONE, closed); run(s, line, [[0, TILES[1] - 0.01], [0.06, TILES[1]], [0.09, 12.8], [0.09, 12.86], [0, 12.92]], STONE, closed); crown(s, line, closed)
}
/** The cornice and the gutter alone. */
export function crown(s: Shape, line: Spot[], closed = false) {
  run(s, line, [[0, CORNICE[0]], [0.05, 15.42], [0.06, 15.52], [0.12, 15.58], [0.12, 15.83], [0.67, 15.84], [0.69, 15.99], [0.77, CORNICE[1]]], STONE, closed); run(s, line, [[0.77, CORNICE[1]], [0.84, 16.07], [0.86, 16.34], [0.82, TOP], [0.5, TOP - 0.02]], LEAD, closed)
}
/** Under it, along one wall: the blocks that carry it, the lions' heads on the gutter. */
export function studs(s: Shape, u0: number, u1: number) { teeth(s, u0, u1, 15.62, 15.83, 0.1, 0.62, 0.62, STONE); if (!small) along(u0, u1, 1.875, (u) => orb(s, u, 16.1, 0.86, 0.11, LEAD)) }

/** The door: two leaves of red-brown wood under a lattice, flat pillars, the name on the beam, the balcony on two curls. */
function door(s: Shape) {
  const { half, head, lattice } = WAY, hole = [-half, half, -0.02, head], { floor, rail, half: h, out } = BALCONY; reveal(s, hole, 0, 0.7, SHADED); framed(s, hole, 0, 0.36, 0.12, STONE); framed(s, hole, 0.12, 0.13, 0.05, SMOOTH)
  s.box(-half, DEEP, -0.7, half, 0.02, 0.12, GRANITE, 'kb'); quad(s, -half, half, lattice, head, -0.68, GLAZE); s.box(-half, lattice - 0.12, -0.7, half, lattice + 0.05, -0.5, DOOR, 'k')
  for (let i = 1; i < 14; i++) { const u = -half + (i * half) / 7; s.bar([u, lattice, -0.6], [u, head, -0.6], 0.02, 0.02, BRONZE); if (i < 9) s.box(-half, lattice + i * 0.14, -0.61, half, lattice + i * 0.14 + 0.02, -0.59, BRONZE, 'kblr') }
  both((e) => {
    const [a, b] = e < 0 ? [-half, -0.01] : [0.01, half]; quad(s, a, b, 0.02, lattice, -0.62, CARVED); block(s, a, a + 0.12, 0.02, lattice, -0.52, DOOR, 'k', -0.62); block(s, b - 0.12, b, 0.02, lattice, -0.52, DOOR, 'k', -0.62)
    for (const [v0, v1] of [[0.02, 0.24], [0.95, 1.12], [2.9, 3.02], [lattice - 0.14, lattice]]) s.box(a, v0, -0.62, b, v1, -0.55, DOOR, 'k'); if (!small) for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) orb(s, a + 0.22 + i * 0.19, 1.24 + j * 0.2, -0.6, 0.035, BRONZE)
    // The flat pillar with its foot and its head, the lamp on its arm.
    block(s, e * 1.5, e * GATE, DEEP, 0.95, 0.3, GRANITE); block(s, e * 1.52, e * (GATE - 0.02), 0.95, 5.55, 0.2); block(s, e * 1.47, e * (GATE + 0.03), 0.95, 1.15, 0.26); block(s, e * 1.47, e * (GATE + 0.04), 5.55, 5.68, 0.27); block(s, e * 1.43, e * (GATE + 0.09), 5.68, 5.8, 0.33); if (!small) for (const d of [-0.14, 0.14]) coin(s, e * 1.78 + d, 5.36, 0.21, 0.09, SHADED)
    bracket(s, e * 1.74, 6.95, 0.46, 0.92, 0.95, STONE); s.tube([[e * (GATE + 0.2), 4.1, 0], [e * (GATE + 0.24), 4.05, 0.4], [e * (GATE + 0.3), 4.3, 0.55]], 0.025, IRON, 5); s.box(e * (GATE + 0.3) - 0.07, 4.28, 0.48, e * (GATE + 0.3) + 0.07, 4.33, 0.62, IRON)
  })
  block(s, -GATE, GATE, 5.8, 6.95, 0.22); moulding(s, -GATE, GATE, [[0.22, 5.8], [0.27, 5.81], [0.27, 5.95], [0.33, 6.0], [0.33, 6.08], [0.22, 6.1]], STONE, 0, 0); write(s, 'REAL ACADEMIA ESPAÑOLA', 0, 6.38, 0.23, 0.205, 0.036, INK, 0.012)
  // The balcony: a slab, seven openings with leaves in them, a rail.
  block(s, -h, h, 6.95, floor, out, STONE, ''); moulding(s, -h, h, [[out, 6.98], [out + 0.05, 7.02], [out + 0.07, 7.16], [out, floor]], STONE, 0, 0, ''); both((e) => { block(s, e * (h - 0.42), e * h, floor, rail, 0.2, STONE, 'b', out - 0.2); block(s, e * (h - 0.15), e * h, floor, rail, out - 0.3, STONE, 'b') }); block(s, -h - 0.05, h + 0.05, rail - 0.13, rail, out + 0.04, STONE, '', out - 0.26); both((e) => block(s, e * (h - 0.21), e * (h + 0.05), rail - 0.13, rail, out - 0.26, STONE, '')); block(s, -h, h, floor, floor + 0.16, 0.18, STONE, 'b', out - 0.19)
  const w = out - 0.1, wide = (2 * (h - 0.42)) / 7; for (let i = 0; i < 7; i++) {
    const c = -h + 0.42 + (i + 0.5) * wide, v = floor + 0.16, t = rail - 0.13 - v; if (small) { block(s, c - 0.09, c + 0.09, v, v + t, 0.06, STONE, 'tb', w - 0.03); continue }
    s.tube([[c, v, w], [c, v + t, w]], [0.05, 0.03], SMOOTH, 5); both((e) => { s.tube([[c, v + 0.02, w], [c + e * 0.11, v + t * 0.35, w], [c + e * 0.2, v + t * 0.7, w], [c + e * 0.13, v + t * 0.95, w], [c + e * 0.07, v + t * 0.78, w]], [0.05, 0.045, 0.045, 0.035, 0.025], SMOOTH, 5); s.tube([[c + e * 0.23, v, w], [c + e * 0.23, v + t, w]], 0.022, SMOOTH, 4) })
  }
  // The window over it reaches down to its floor and has a small gable.
  const tall = [-0.68, 0.68, floor + 0.02, 10.6]; reveal(s, tall, 0, 0.36, SHADED); glazed(s, tall, -0.36, 0.789, 2, [0.72], 0.06, DOOR); framed(s, tall, 0, 0.32, 0.1, STONE); block(s, -1.1, 1.1, 10.92, 11.2, 0.08); both((e) => bracket(s, e * 1.14, 11.2, 0.2, 0.75, 0.26, STONE))
  moulding(s, -1.25, 1.25, [[0, 11.18], [0.28, 11.2], [0.3, 11.3], [0.4, 11.38], [0, 11.42]], STONE, 0.3, 0.3); s.flat([[-1.2, 11.4, 0.12], [1.2, 11.4, 0.12], [0, 11.95, 0.12]], SMOOTH); both((e) => s.bar([e * 1.42, 11.42, 0.2], [0, 12.1, 0.2], 0.4, 0.13, STONE, [0, 1, 0]))
}
/** Where the two white globes hang beside it: along the street, how high, how far out. */
export const GLOBES = [-1, 1].map((e) => [e * (GATE + 0.3), 4.55, 0.55] as const)
/** The flag that leans out over the balcony. */
const POLE = { foot: [0.15, 9.1, 0.1], head: [0.3, 11.1, 1.9] } as const
export const hung: Flag = (() => { const [u, v, w] = POLE.head, [x, z] = at(u, w), [px, pz] = at(u + 1, w + 0.35); return { x, y: BASE + v - 0.05, z, way: [px - x, pz - z], long: 1.35 } })()

export function walls(s: Shape) {
  // How high the street lies along the front, over the pavement before the door.
  const street = (u: number) => -u * 0.043; on(s, 0, 0)
  face(s, EAST[0], WEST[0], { lows: BAYS.filter((c) => c), mains: BAYS.filter((c) => c), highs: BAYS, fields: FIELDS, bare: [[-WAY.half, WAY.half, -0.02, WAY.head], [-0.68, 0.68, BALCONY.floor + 0.02, 10.6]], cellars: BAYS.filter((c) => c > 2).map((c) => [c, street(c)]), seed: 10 })
  door(s); s.tube([[...POLE.foot], [...POLE.head]], [0.03, 0.02], IRON, small ? 4 : 6)
  // Towards the Prado the brick is bare but for a window with a gable on either side of the porch.
  const l = wall(s, WEST, SOUTH), m = l / 2, sides = [m - 10.1, m + 10.1]; face(s, 0, l, { highs: PRADO.map((c) => m + c), fields: PANELS.map((c) => m + c), lows: sides, seed: 110 }); for (const c of sides) { s.flat([[c - 1.1, 6.04, 0.2], [c + 1.1, 6.04, 0.2], [c, 6.55, 0.2]], SMOOTH); both((e) => s.bar([c + e * 1.24, 6.05, 0.2], [c, 6.66, 0.2], 0.36, 0.1, STONE, [0, 1, 0])) }
  const back = wall(s, SOUTH, BACK), row = (list: number[]) => list.map((c) => back / 2 - c); face(s, 0, back, { lows: row(BAYS), mains: row(BAYS), highs: row(BAYS), fields: row(FIELDS), seed: 210 })
  // Round the corner by the hall a bay on either side of it.
  const east = wall(s, BACK, EAST), [h0, h1] = [6.8, 22.85]; face(s, 0, h0, { lows: [4.3], mains: [4.3], highs: [3.4, 5.2], fields: [1.4], seed: 310 }); face(s, h1, east, { lows: [h1 + 2.6], mains: [h1 + 2.6], highs: [h1 + 1.6, h1 + 3.4], fields: [h1 + 5.4], seed: 340 })
  on(s, 0, 0); courses(s, [[GATE, 0], WEST, SOUTH, BACK, EAST, [-GATE, 0]]); above(s, [[-GATE, 0], [GATE, 0]])
}
