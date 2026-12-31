/** What CaixaForum wears on its brick: two storeys of cast-iron plates left to rust, stepped like the roofs around, in many places cut through all over so that light comes out. The holes and which plates have them are not those of the house itself. */
import type { P3, Paint, Shape } from '../shape'
import { paint } from '../shape'
import type { Spot } from '../thing'
import { CORNICE, LACE, on, own, plated, RUST, rusty, SALMON, sheeted, wall } from './plan'
import { HOUSES, OUTLINE } from './places'

const [A, B, C, D] = OUTLINE, FROM = CORNICE[1] + 0.03
const ROOF = paint([0.2, 0.185, 0.17], 'plain', { rough: 0.95 })
/** Its blocks: how high they go over the lower edge of the brick. The outer plates stand higher than the flat roofs behind them. */
const TALL = 22.3, SLANT = 22.25, NOTCH = 16.5, SIDE = 19.3, NORTH = 22.7, BACK = 17.2
type Piece = [from: number, to: number, high: number, there?: number]

/** Plates cut through: from this height on, in steps of a few metres that nobody could foretell. */
const above = (v0: number, seed: number, step = 1.6) => (u: number, v: number) => v > v0 + (own(Math.floor(u / 2.1) + seed, 3) - 0.5) * 2 * step
/** Pieces of a front side by side, each with an even edge on top. */
const edged = (s: Shape, pieces: Piece[], lace: (u: number, v: number) => boolean, seed: number) => pieces.forEach(([a, b, high, there = high], i) => plated(s, a, b, FROM, high, there, lace, seed + i * 13))

/** A wall between a high roof and a low one, from one place to the next, left and right as one looks at it from the low one. */
function inner(s: Shape, a: Spot, b: Spot, v0: number, v1: number, seed: number, cut = false) {
  const long = wall(s, a, b), n = Math.max(1, Math.round(long / 1.1)), m = Math.max(1, Math.round((v1 - v0) / 1))
  sheeted(s, [[0, v0, 0], [long, v0, 0], [long, v1, 0], [0, v1, 0]], n, m, (i, j) => (cut && own(i + seed, j) > 0.24 ? LACE : RUST)[rusty(i, j, seed)])
}
const roof = (s: Shape, ring: Spot[], v: number, what: Paint = ROOF) => on(s, 0, 0).flat(ring.map(([u, w]): P3 => [u, v, w]), what)

export function iron(s: Shape) {
  // To the square: the high block at the corner, a gap, a block that leans back from it, a lower stretch behind the house next door, the last high one.
  wall(s, A, B)
  const tongue = above(15.4, 41, 1.9), high = above(17.6, 5, 1.7), front = (u: number, v: number) => (u < 9 ? high(u, v) : u < 20.2 ? tongue(u, v) : v > 17 && own(Math.floor(u / 3), 9) > 0.4)
  edged(s, [[0, 9, TALL], [9, 10.96, NOTCH], [10.96, 14.08, NOTCH, SLANT], [14.08, 20.2, SLANT], [20.2, 33.2, SIDE], [33.2, 44.2, NORTH]], front, 1)
  // To the small square behind, to the back street, to the Calle del Gobernador.
  wall(s, B, C); edged(s, [[0, 13.1, NORTH], [13.1, 17, 17.9], [17, 28.6, 20], [28.6, 36.1, 22.4, 19.55]], above(18.2, 71), 101)
  const west = wall(s, C, D); edged(s, [[0, 9.5, 19.55], [9.5, 13, 17.6], [13, west, 20, 17.6]], above(18.4, 23), 201)
  const south = wall(s, D, A); edged(s, [[0, 9, 17.5, 18.9], [9, south - 14.3, 18.9, 20.4], [south - 14.3, south, TALL]], above(18, 57), 301)

  // The rooms for the machines behind the plates, plastered.
  wall(s, B, C); s.box(17.2, BACK, -4.5, 28.4, 20.75, -1.4, SALMON)

  // The gap: its floor, the wall at its back, the side of the high block, the leaning face.
  const { tall, slant, side, north, notch, middle, west: back } = HOUSES
  roof(s, notch.ring, NOTCH - 0.05); roof(s, tall.ring, TALL - 0.3); roof(s, slant.ring, SLANT - 0.3); roof(s, side.ring, SIDE - 0.5); roof(s, north.ring, NORTH - 0.4); roof(s, middle.ring, BACK); roof(s, back.ring, BACK)
  inner(s, [9, -5.2], [12, -5.2], NOTCH - 0.05, 18.7, 11, true)
  inner(s, [9, 0], [9, -14], NOTCH - 0.05, TALL, 17, true)
  const x = 10.96, y = 14.08
  on(s, 0, 0); sheeted(s, [[x, NOTCH, -9.9], [x, NOTCH, -0.12], [y, SLANT, -0.12], [y, SLANT, -9.9]], 10, 6, (i, j) => (own(i + 3, j + 5) > 0.35 ? LACE : RUST)[rusty(i, j, 29)])
  // What the other blocks show to the lower roofs.
  inner(s, [20.2, 0], [20.2, -10], SIDE - 0.5, SLANT, 31, true); inner(s, [33.2, -13], [33.2, 0], SIDE - 0.5, NORTH, 37, true)
  inner(s, [9, -14], [3, -14], BACK, TALL, 43); inner(s, [20.2, -10], [x, -10], BACK, SLANT, 47); inner(s, [33.2, -13], [20.2, -13], BACK, SIDE, 53); inner(s, [44.3, -13], [33.2, -13], BACK, NORTH, 59)
}
