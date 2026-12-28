/** What grows where in the planted beds of the Plaza de España: the same patches for the plants themselves and for the ground seen from afar. */
import type { Node } from '../../look/tsl'

/** Their colours: high grasses, shrubs, and what flowers. */
export const GROWTH = { tuft: [0.165, 0.17, 0.062], shrub: [0.062, 0.09, 0.034], bloom: [0.105, 0.125, 0.045] } as const

/** And those of the island of the Puerta de Alcalá: rosemary, and what stands grey between it and the gate. */
export const ROSEMARY = [0.07, 0.092, 0.042] as const, SILVER = [0.235, 0.262, 0.2] as const
/** The leaves of the blue lilies about the basin of the Jardines de Sabatini. */
export const LILY = [0.07, 0.135, 0.026] as const

/** How much of each there is at a place, for the shader. noise: chance between 0 and 1 spread over the plane. */
export function patches(noise: (p: Node) => Node, at: Node) {
  const a = noise(at.mul(0.21).add(61)), sharp = (v: Node, from: number) => v.sub(from).mul(9).clamp(0, 1)
  const first = sharp(a, 0.44), second = sharp(a, 0.6)
  return { tuft: first.oneMinus(), shrub: first.sub(second), bloom: second }
}
/** The same worked out for one place: 0 grasses, 1 shrubs, 2 flowers. */
export function growing(noiseAt: (x: number, z: number) => number, x: number, z: number): 0 | 1 | 2 {
  const a = noiseAt(x * 0.21 + 61, z * 0.21 + 61)
  return a < 0.495 ? 0 : a < 0.655 ? 1 : 2
}
