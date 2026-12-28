/** What stands in the Plaza de la Lealtad and nowhere else. */
import type { Thing } from '../thing'
import { garden, glowing } from './garden'
import { glowing as doors, hotel } from './hotel'
import { memorial } from './memorial'
import { glowing as tables, terrace } from './terrace'

/** land: how high the ground lies, before anything is laid on it. */
export const lealtad = (land: (x: number, z: number) => number): Thing[] => {
  const ground = (x: number, z: number) => land(x, z) + 0.13
  Object.assign(hotel, { halos: doors(ground) }); Object.assign(terrace, { halos: tables(ground) })
  return [memorial, { ...garden, halos: glowing(ground) }, hotel, terrace]
}
