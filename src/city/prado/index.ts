/** What stands round Neptuno and before the Prado Museum, and nowhere else. */
import type { Thing } from '../thing'
import { fountain } from './fountain'
import { shining, square } from './square'

/** land: how high the ground lies, before anything is laid on it. */
export const prado = (land: (x: number, z: number) => number): Thing[] => [fountain, { ...square, halos: shining((x, z) => land(x, z) + 0.13) }]
