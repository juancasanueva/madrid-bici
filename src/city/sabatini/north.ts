/** Where the gardens meet the square before them in the north: four flights of low steps between cheeks of stone, and between each two of them a youth who holds his horse, on a great block of granite. */
import type { Figure } from '../oriente/figures'
import type { Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { at, FLIGHTS, LEVEL, ORIGIN, SQUARE, STEPS } from './places'
import { GRANITE, here, kept, PALE } from './stone'

const UP = SQUARE - LEVEL, MANY = 10
/** The two blocks: from u to u, between the flights. */
export const PLINTHS: Spot[] = [[FLIGHTS[0][1], FLIGHTS[1][0]], [FLIGHTS[2][1], FLIGHTS[3][0]]]
/** How high the wide part of a block is, the narrow one over it, and the slab at its top; how deep they are, from w to w. */
export const BLOCK = { wide: 2, narrow: 3.35, top: 3.6, north: -43.6, south: -40, half: 1.75, deep: 0.92 }
const mid = (BLOCK.north + BLOCK.south) / 2
/** The ends of the niches, where the wall along the square goes on. */
const CHEEKS = [FLIGHTS[0][0], FLIGHTS[1][1], FLIGHTS[2][0], FLIGHTS[3][1]].map((u, i): Spot => (i % 2 ? [u, u + 0.5] : [u - 0.5, u]))

function steps(s: Shape, u0: number, u1: number) {
  const run = (STEPS.foot - STEPS.head) / MANY, rise = UP / MANY
  for (let k = 0; k < MANY; k++) s.box(u0, k * rise - 0.4, STEPS.head, u1, (k + 1) * rise + 0.005, STEPS.foot - k * run, GRANITE, 'klrb')
}
/** Stones side by side, a joint between each two. */
function course(s: Shape, u0: number, u1: number, w0: number, w1: number, v0: number, v1: number, many: number) {
  for (let i = 0; i < many; i++) { const a = u0 + ((u1 - u0) * i) / many, b = u0 + ((u1 - u0) * (i + 1)) / many, g = 0.011; s.box(a + (i ? g : 0), v0, w0, b - (i < many - 1 ? g : 0), v1, w1, GRANITE, 'b') }
}
function plinth(s: Shape, a: number, b: number) {
  const c = (a + b) / 2, { wide, narrow, top, north, south, half, deep } = BLOCK, step = (narrow - wide) / 2
  course(s, a, b, north, south, -0.4, wide * 0.55, 4); course(s, a, b, north, south, wide * 0.55 + 0.018, wide, 3)
  course(s, c - half, c + half, mid - deep, mid + deep, wide, wide + step, 3); course(s, c - half, c + half, mid - deep, mid + deep, wide + step + 0.018, narrow, 2)
  course(s, c - half + 0.14, c + half - 0.14, mid - deep + 0.12, mid + deep - 0.12, narrow, top, 2)
}
const middles = PLINTHS.map(([a, b]) => (a + b) / 2)

export const north: Thing = {
  name: 'northern steps', holes: [], lamps: [],
  posts: [...PLINTHS.flatMap(([a, b]) => kept([[a + 0.4, BLOCK.north + 0.4], [b - 0.4, BLOCK.north + 0.4], [b - 0.4, BLOCK.south - 0.4], [a + 0.4, BLOCK.south - 0.4]], 0.42, true)), ...CHEEKS.flatMap(([a, b]) => kept([[(a + b) / 2, STEPS.head - 0.1], [(a + b) / 2, -40.1]], 0.3))],
  room: middles.map((u) => { const [x, z] = at(u, mid); return { x, z, r: 3 } }),
  build(s) {
    here(s, 0, 0, LEVEL)
    for (const [a, b] of FLIGHTS) steps(s, a, b)
    for (const [a, b] of PLINTHS) plinth(s, a, b)
    for (const [a, b] of CHEEKS) s.box(a, -0.4, STEPS.head - 0.2, b, UP + 0.24, -40, GRANITE, 'b').box(a - 0.08, UP + 0.24, STEPS.head - 0.3, b + 0.08, UP + 0.46, -39.86, PALE)
    s.stand(0, 0, 0)
  },
  // They look at those who come from the Plaza de España, their horses towards each other.
  figures: () => middles.map((u, i): Figure => { const [x, z] = at(u, mid); return { name: i ? 'groom_a' : 'groom_b', x, y: LEVEL + BLOCK.top, z, turn: ORIGIN.turn + (i ? 1 : -1) * (Math.PI / 2), of: 'weathered' } }),
}
