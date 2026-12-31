/** The Real Jardín Botánico beside the Prado Museum. */
import type { Town } from '../data'
import type { Thing } from '../thing'
import { basins, ponds, statues } from './basins'
import { murillo, royal } from './gates'
import { houses, long, palms } from './glasshouses'
import { pavilion } from './pavilion'
import type { Ground } from './plan'
import { railing, scrollwork } from './railing'
import { terraces } from './terraces'
import { vines } from './vines'
import { furniture, hedges } from './walks'

export const botanico = ({ garden }: Town, lies: Ground): Thing[] => [terraces(garden), railing(garden), scrollwork(garden), royal, murillo(lies), basins(garden), ponds(garden), statues, furniture(garden, lies), hedges(garden), pavilion(lies), vines, palms, long, houses]
