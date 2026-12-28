/** The great hotel on the Plaza de Cánovas del Castillo, between two streets that meet behind it. Outlines of the street map. */
import type { Spot } from '../thing'

/** Its fronts, each from left to right as seen from the street: to the square, to the Carrera de San Jerónimo, to the street behind, to the southern street, and the short end where both meet. */
export const FRONTS = {
  east: [[644, 353.9], [635.5, 321]], north: [[627.3, 311.5], [574.8, 292.4]], west: [[566.7, 299], [580.2, 406.9]], south: [[618.4, 381.8], [640.1, 364.8]], back: [[584, 408.5], [618.4, 381.8]],
} as Record<string, [Spot, Spot]>
/** The round corners: their middles, and how far they reach. */
export const TOWERS: Spot[] = [[640.7, 359.2], [630.4, 317.4], [571.3, 296.2]], ROUND = 4.6
/** The dome of glass in the yard. */
export const DOME = { x: 607, z: 348, r: 8.6 }
