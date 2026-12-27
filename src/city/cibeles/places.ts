/** Where things stand in the Plaza de Cibeles, metres on the map: measured in the picture from the air and in a photograph from the tower of the palace laid flat on it. The same numbers as tools/city/cibeles.py. */
import type { Spot } from '../thing'

/** The middle of the fountain, and the way the lions go: to the west, towards the Calle de Alcalá. */
export const FOUNTAIN = { x: 801.2, z: -131.6, turn: Math.atan2(0.993, 0.116) }
/** How far its parts reach: the upper drum, the lower one, the pool with its rim, the bed of flowers round it. */
export const REACH = { upper: 10.3, lower: 11.9, pool: 15.2, flowers: [15.3, 16.62] } as const
/** A place on a circle about it, the angle from east towards south. */
export const about = (r: number, degrees: number): Spot => [FOUNTAIN.x + r * Math.cos((degrees * Math.PI) / 180), FOUNTAIN.z + r * Math.sin((degrees * Math.PI) / 180)]
/** Clipped box and flagpoles stand among the flowers; two steps lead through them. */
export const ON = 15.95
export const CONES = [17, 56, 130.6, 166.4, 195, 223, 258, 293] as const
export const POLES = [12.6, 29, 120, 137, 148, 157, 198, 209, 283, 299.4] as const
export const STEPS = [-7, 185] as const
/** Beds between the lanes, by a place inside them: flowers, or clipped shrubs. */
export const BEDS = { flower: [[777.5, -118.6], [754, -126.8], [861, -147]], row: [[841, -145], [736.5, -125.5], [735, -120.5]] } as const
/** The pavement before Buenavista, the point of the bus stops, the island with the memorial. */
export const PALE = [[720, -139], [748, -150], [690, -131], [770, -153], [736.6, -123.1], [818.5, -145.5]] as const
/** The strip of pavement between the two roads of the Calle de Alcalá. */
export const STRIP: readonly Spot[] = [[728, -121], [700, -116.7], [686, -113.4], [657, -106.3], [616, -96.2]]
