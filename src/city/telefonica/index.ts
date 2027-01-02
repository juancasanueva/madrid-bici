/** The Edificio Telefónica, the first tall house of the Gran Vía. */
import { halo, house, lamp, low, spot } from '../canalejas/house'
import { on } from '../canalejas/plan'
import { europe } from '../correos'
import type { Cloth, Flag } from '../flag'
import { ledge as above } from '../oriente/opera/plan'
import { aedicule, gateway, POLES, TIP } from './door'
import { CUT, HIGH, VIA } from './places'
import { AXIS, grow, LEDGE, STREET } from './plan'
import { FEET, ledge, street } from './street'
import { DIAL, FACES, tower } from './tower'
import { walls } from './walls'

/** The light of the four clocks. */
const BLUE: [number, number, number] = [0.035, 0.09, 0.5]
/** Which way the wind blows along the Gran Vía. */
const [HERE, THERE] = [spot(VIA, 0, 0), spot(VIA, 0.9, 0.35)], flag = (u: number, cloth?: Cloth): Flag => { const [x, z] = spot(VIA, u, TIP.w); return { x, y: TIP.v - 0.1, z, way: [THERE[0] - HERE[0], THERE[1] - HERE[1]], long: 2.2, cloth } }

export const telefonica = house('Edificio Telefónica', CUT, 0, (s, ground) => {
  STREET.forEach((f, i) => on(s, f, 0, (g) => street(g, FEET[i], f.long, low(ground, f, 0), i ? grow(STREET[i - 1], f) : 0, i < 4 ? grow(f, STREET[i + 1]) : 0))); ledge(s)
  // White light rises from every ledge.
  const rises = (first: number, v: number) => above(s, first, 0, v, true); walls(s, rises); on(s, VIA, 0, (f) => gateway(f, low(ground, VIA, 0))); let first = s.corners; on(s, VIA, 0, aedicule); rises(first, LEDGE[1]); first = s.corners; tower(s); rises(first, HIGH)
}, () => 'weathered', LEDGE[1], {
  lamps: [lamp(VIA, AXIS, 1.6, 6.2, 0.6, 12), lamp(VIA, 7.8, 1.6, 3.6, 0.35, 8), lamp(VIA, 33.8, 1.6, 3.6, 0.35, 8)],
  halos: FACES.flatMap((f) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2; return halo(f, 0, f.long / 2 + Math.sin(a) * DIAL.r, DIAL.v + Math.cos(a) * DIAL.r, -0.1, 1.3, BLUE) })),
  flags: () => [flag(POLES[0]), flag(POLES[1], europe)],
}, 'white', false)
