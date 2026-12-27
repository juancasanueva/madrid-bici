/** What stands in the Plaza de España and nowhere else. */
import type { Town } from '../data'
import type { Thing } from '../thing'
import { beds } from './beds'
import { cafe } from './cafe'
import { monument } from './monument'
import { pieces } from './pieces'
import { masts, shining } from './masts'
import { birth, cloud } from './fountains'
import { houses } from './houses'
import { tunnel } from './tunnel'

/** land: how high the ground lies, before anything is laid on it. */
export const espana = (town: Town, land: (x: number, z: number) => number): Thing[] => [beds(town.beds), { ...masts, halos: shining((x, z) => land(x, z) + 0.13) }, tunnel(town.tunnel), monument, cafe, pieces, cloud, birth, ...houses]
