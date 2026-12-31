/** Where one stands under the brick of CaixaForum: seen from above there is a house, and still there is air below. The same twice: for the graphics card, which works out the light, and for the processor. */
import { float, max, min, vec2, type Node } from '../../look/tsl'
import type { Spot } from '../thing'
import { at, CAIXA, CORES, FOOT, OUTLINE, RAISED } from './places'

/** Up to this height over the sea of the map it is open there, more or less: the folds of the ceiling go up and down about it. */
export const CEILING = FOOT + RAISED + 0.3
/** The land rises from the Paseo to the street behind: its height at the corner of the house, and how much a metre to the east and to the south. */
export const LAND = { x: 755, z: 780, y: -9.42, east: -0.043, south: 0.005 } as const
/** An outline without a dent as its edges: how many metres a place lies inside of each. */
const edges = (ring: Spot[]) => {
  const [mu, mw] = [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length)
  return ring.map(([a, b], i) => { const [c, d] = ring[(i + 1) % ring.length], l = Math.hypot(c - a, d - b), n: Spot = [(b - d) / l, (c - a) / l], e = -(n[0] * a + n[1] * b), s = n[0] * mu + n[1] * mw + e < 0 ? -1 : 1; return [n[0] * s, n[1] * s, e * s] as const })
}
const { south, north, west } = CORES, [, , dent] = west, side: Spot = [(dent[1] / OUTLINE[3][1]) * OUTLINE[3][0], dent[1]]
/** What light does not pass: the rooms, those at the back as two, for they have a dent. It finds its way round the stair. */
const BLOCKS: Spot[][] = [south, north, [west[0], west[1], dent, side], [side, west[3], west[4], west[5]]]
const HOUSE = edges(OUTLINE), SHUT = BLOCKS.map(edges)

const own = (xz: Node): Node => { const d = xz.sub(vec2(CAIXA.x, CAIXA.z)), [c, s] = [Math.cos(CAIXA.turn), Math.sin(CAIXA.turn)]; return vec2(d.x.mul(c).add(d.y.mul(s)), d.y.mul(c).sub(d.x.mul(s))) }
const inside = (p: Node, of: ReturnType<typeof edges>): Node => of.map(([a, b, c]) => p.x.mul(a).add(p.y.mul(b)).add(c) as Node).reduce((a, b) => min(a, b))
/** True where one can stand under the house. */
export const under = (xz: Node): Node => { const p = own(xz).toVar(); return inside(p, HOUSE).greaterThan(0.05).and(SHUT.map((e) => inside(p, e)).reduce((a, b) => max(a, b)).lessThan(0)) }
/** True there and where the house touches the ground. */
export const clear = (xz: Node): Node => inside(own(xz), HOUSE).greaterThan(-0.6)
/** True in the floors that hang over it. */
export const aloft = (xz: Node, y: Node): Node => y.greaterThan(CEILING).and(y.lessThan(CEILING + 4)).and(under(xz))
/** The pavement there. */
export const floor = (xz: Node): Node => float(LAND.y).add(xz.x.sub(LAND.x).mul(LAND.east)).add(xz.y.sub(LAND.z).mul(LAND.south))

const deep = (u: number, w: number, of: ReturnType<typeof edges>) => Math.min(...of.map(([a, b, c]) => a * u + b * w + c))
/** `under` for the processor, in the axes of the house. */
export const open = (u: number, w: number) => deep(u, w, HOUSE) > 0.05 && SHUT.every((e) => deep(u, w, e) < 0)
/** Places a metre apart that have a roof over them and are open all the same. */
export function* roofed() { for (let u = 0.5; u < 45; u++) for (let w = -0.5; w > -37; w--) if (open(u, w)) yield at(u, w) }
