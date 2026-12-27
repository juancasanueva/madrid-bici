/** The way into the Retiro from the Plaza de la Independencia. */
import type { Thing } from '../../thing'
import { court, lamps } from './court'
import { gate } from './gate'
import type { Ground } from './plan'
import { railing } from './railing'

export const retiro = (land: Ground): Thing[] => [gate, railing, court, lamps(land)]
