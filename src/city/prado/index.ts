/** What stands round Neptuno and before the Prado Museum, and nowhere else. */
import type { Thing } from '../thing'
import { fountain } from './fountain'
import { garden, glowing } from './garden'
import { painters } from './monuments'
import { museum } from './museum'
import { shining, square } from './square'

/** land: how high the ground lies, before anything is laid on it. */
export const prado = (land: (x: number, z: number) => number): Thing[] => {
  const ground = (x: number, z: number) => land(x, z) + 0.13
  return [fountain, museum, painters, { ...garden, halos: glowing(ground) }, { ...square, halos: shining(ground) }]
}
