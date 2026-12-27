/** What stands on the Plaza de la Independencia and nowhere else. */
import type { Thing } from '../thing'
import { gate } from './gate'
import { island } from './island'
import { retiro } from './retiro'

/** land: how high the country lies at a place. */
export const alcala = (land: (x: number, z: number) => number): Thing[] => [gate, island, ...retiro(land)]
