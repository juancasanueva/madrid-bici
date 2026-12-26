/** Where one stands under the houses of the Plaza Mayor: seen from above there is a roof, and still there is air below. */
import { min, vec2, type Node } from '../../look/tsl'
import { DEEP, FLOOR, OPEN, SIDES } from './places'

/** Up to this height it is open there. */
export const CEILING = FLOOR + 5
/** Metres a place lies inside the four fronts, less than nothing behind one of them. */
const inside = (xz: Node): Node => SIDES.map((s) => xz.sub(vec2(s.x, s.z)).dot(vec2(-Math.sin(s.turn), Math.cos(s.turn)))).reduce((a, b) => min(a, b))
/** True under the arcades. */
export const under = (xz: Node): Node => { const w = inside(xz).toVar(); return w.lessThan(-0.05).and(w.greaterThan(-OPEN)) }
/** True in the square, under the arcades and in the ways out of them: no house there hides anything that stands on the ground. */
export const clear = (xz: Node): Node => inside(xz).greaterThan(-DEEP - 0.2)
/** Places a metre apart that have a roof over them and are open all the same. */
export function* roofed() { for (const s of SIDES) for (let u = -DEEP; u < s.long + DEEP; u++) for (let w = 0.5; w < DEEP + 0.5; w++) yield s.at(u, -w) }
