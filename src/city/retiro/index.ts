/** The west side of the Retiro. */
import type { Town } from '../data'
import type { Thing } from '../thing'
import { felipe } from './felipe'
import { railing } from './fence'
import { monument } from './monument'
import { parterre } from './parterre'
import type { Ground } from './plan'
import { pond } from './pond'
import { spain } from './spain'
import { walk } from './walk'

/** lies: how high the ground is at a place. */
export const retiro = (town: Town, lies: Ground): Thing[] => [spain, felipe, railing, ...walk(town, lies), ...pond(lies), monument, ...parterre(town, lies)]
