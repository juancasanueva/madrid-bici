/** The church of San Jerónimo as one thing. */
import type { Halo, Thing } from '../../thing'
import { Shape } from '../../shape'
import { carved } from '../gothic'
import { by } from '../places'
import { front } from './front'
import { FLOOR } from './plan'
import { sides } from './sides'
import { towers } from './towers'

function build(s: Shape) { carved.list = []; front(s); sides(s); towers(s) }
/** Lamps on the floor of the porch shine at its white walls. */
const [LAMP] = [by(0, 2.2)]
export const church: Thing = {
  name: 'church of San Jerónimo', holes: [], posts: [], room: [],
  lamps: [{ x: LAMP[0], z: LAMP[1], high: 5.5, power: 1.1, tone: [1, 0.78, 0.5], reach: 16 }],
  halos: [{ x: LAMP[0], y: FLOOR + 5.6, z: LAMP[1], r: 1.2, tone: [0.5, 0.36, 0.19] }] satisfies Halo[],
  build,
  figures: () => { if (!carved.list.length) build(new Shape()); return carved.list.map((f) => ({ ...f, of: 'cream' as const, lit: f.y < 14 ? true : ('ledge' as const) })) },
}
