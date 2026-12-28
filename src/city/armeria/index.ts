/** What stands in the great court of the Royal Palace and on the square before the cathedral, and nowhere else. */
import type { Thing } from '../thing'
import { arcades } from './arcades'
import { clock } from './clock'
import { garden } from './garden'
import { gate } from './gate'
import { lamps } from './lamps'
import { railing } from './railing'
import { parapet } from './square'
import { visitors } from './visitors'
import { wings } from './wings'

export const armeria: Thing[] = [railing, gate, ...lamps, ...arcades, ...wings, parapet, clock, garden, visitors]
