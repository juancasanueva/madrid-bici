/** Building in the axes of one house: u runs to the right as one looks at its front, w out of it, heights count from its own foot. */
import type { Shape } from './shape'
import type { Spot } from './thing'
import { at, type Axes } from './villa/places'

/** What stands things up in the axes of a house whose foot lies so high over the sea. */
export function inside(house: Axes, base: number) {
  /** From here on is built at a place of the house, turned by so much to its right side. */
  const on = (s: Shape, u: number, w: number, turn = 0, y = base) => { const [x, z] = at(house, u, w); return s.stand(x, y, z, house.turn - turn) }
  /** The wall from one corner to the next, left to right as one sees it from outside: what follows is built on it. Gives back how long it is. */
  const wall = (s: Shape, a: Spot, b: Spot, y = base) => { const [x, z] = at(house, ...a); s.stand(x, y, z, house.turn + Math.atan2(b[1] - a[1], b[0] - a[0])); return Math.hypot(b[0] - a[0], b[1] - a[1]) }
  /** All four sides of a square of walls, one after the other: the front, the right side, the back, the left one. */
  const sides = (s: Shape, [u, w]: Spot, half: number, side: (k: number) => void) => { for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; on(s, u + Math.sin(a) * half, w + Math.cos(a) * half, a); side(k) } }
  /** Eight sides about a middle, each as wide as told and so far out; the first looks to the front. */
  const eight = (s: Shape, [u, w]: Spot, far: number, side: (k: number) => void, from = 0) => { for (let k = 0; k < 8; k++) { const a = from + (k * Math.PI) / 4; on(s, u + Math.sin(a) * far, w + Math.cos(a) * far, a); side(k) } }
  return { on, wall, sides, eight }
}
/** The corners of eight equal sides, so far out from the middle to a side. */
export const octagon = (far: number, from = 0): Spot[] => { const r = far / Math.cos(Math.PI / 8); return Array.from({ length: 8 }, (_, k): Spot => { const a = from + ((k - 0.5) * Math.PI) / 4; return [Math.sin(a) * r, Math.cos(a) * r] }) }
/** A square with its corners cut off. */
export const cut = (half: number, by: number): Spot[] => [[-half + by, half], [half - by, half], [half, half - by], [half, -half + by], [half - by, -half], [-half + by, -half], [-half, -half + by], [-half, half - by]]
