/** What stands in and round the Plaza Mayor and nowhere else. */
import type { Town } from '../data'
import type { Thing } from '../thing'
import { fronts } from '../walls'
import { arcades } from './arcades'
import { carniceria, panaderia } from './bakery'
import { lamps } from './lamps'
import { roofs } from './roofs'

export const mayor = (town: Pick<Town, 'arches'>, walls: Float32Array): Thing[] => [...arcades(town.arches, fronts(walls)), ...roofs(town.arches), panaderia(town.arches), carniceria(town.arches), lamps]
