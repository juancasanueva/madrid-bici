/** What stands in the great court of the Royal Palace and on the square before the cathedral, and nowhere else. */
import type { Thing } from '../thing'
import { gate } from './gate'
import { lamps } from './lamps'
import { railing } from './railing'

export const armeria: Thing[] = [railing, gate, ...lamps]
