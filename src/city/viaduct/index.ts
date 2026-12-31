/** The Viaducto de Segovia: the Calle de Bailén goes over the valley on three arches of concrete with four ribs each, built from 1934 to 1942 to a design by Francisco Javier Ferrero and the engineers Aldaz and Juan-Aracil. */
import type { Lamp } from '../../light/lamps'
import type { Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { arches, ends } from './arches'
import { HALOS, lamps, PLACES, SOLID } from './lamps'
import { at, OPEN } from './places'
import { parapets } from './rail'
import { towers } from './towers'

/** At the feet of the arches lamps look up into them. */
const LOW: Spot[] = [[-12.6, -11], [-12.6, 11], [13.6, -11], [13.6, 11], [-24, 11], [25.5, 11]]
export const bridge: Thing = {
  name: 'Viaducto de Segovia', holes: [], room: [],
  posts: PLACES.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 0.26, ...(u > OPEN[0] && u < OPEN[1] && { at: 1 as const }) } }),
  lamps: [...SOLID, ...LOW.map(([u, w]): Lamp => { const [x, z] = at(u, w); return { x, z, high: 2.6, power: 0.42, reach: 17, tone: [1, 0.86, 0.66] } })],
  halos: HALOS,
  build(s: Shape, ground) { arches(s, ground); ends(s); towers(s); const panes = parapets(s); lamps(s); s.stand(0, 0, 0); return panes },
}
export const viaduct: Thing[] = [bridge]
