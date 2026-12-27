/** What stands in the Plaza de Cibeles and nowhere else. */
import type { Thing } from '../thing'
import { fountain } from './fountain'
import { linares } from './linares'
import { shining, square } from './square'

/** land: how high the ground lies, before anything is laid on it. */
export const cibeles = (land: (x: number, z: number) => number): Thing[] => [fountain, { ...square, halos: shining((x, z) => land(x, z) + 0.13) }, linares]
