/** What stands in the Plaza de Oriente and nowhere else. */
import { small } from '../../core/small'
import type { Thing } from '../thing'
import { basins } from './basins'
import { benches } from './benches'
import { curve, pansies } from './curve'
import { garden } from './garden'
import { kings } from './kings'
import { lamps } from './lamps'
import { monument } from './monument'
import { operaFront } from './opera/front'
import { operaHall, operaRoof } from './opera/hall'
import { palace } from './palace'
import { sides } from './sides'
import { ways } from './ways'

export const oriente: Thing[] = [...garden, monument, kings, basins, benches, ...lamps, curve, pansies(small ? 300 : 1500), ways, ...sides, operaFront, operaHall, operaRoof, palace]
