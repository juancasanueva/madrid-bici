/** The lamps at the feet of the great houses, which shine up at their walls after sunset. */
import { cos, exp, float, mix, smoothstep, vec3, type Node } from '../look/tsl'
import { evening } from './hour'

/** How much of it reaches a spot so high over the ground: strongest near the lamps, in cones that run into each other. along: metres along the wall; upright: 1 for a wall, 0 for what lies flat; cold: 1 where the lamps are white and stand far off. */
export function flood(over: Node, along: Node, upright: Node | number = 1, cold: Node | number = 0): Node {
  const cones = mix(1, cos(along.mul(1.05)).mul(0.5).add(0.5).pow(2).mul(1.5).add(0.2), exp(over.mul(-0.11)).mul(upright).mul(float(1).sub(cold)))
  const strong = exp(over.mul(-0.12)).mul(0.85).add(exp(over.mul(-0.03)).mul(0.34)).add(float(0.06))
  return mix(mix(vec3(1, 0.62, 0.29), vec3(1, 0.76, 0.48), smoothstep(3, 30, over)), vec3(0.78, 0.92, 1), cold).mul(evening).mul(strong).mul(cones)
}
