/** Gran Vía 1, the house with the round tower and the two little temples on it. */
import { house, lamp, low } from '../canalejas/house'
import { on } from '../canalejas/plan'
import { ledge as above } from '../oriente/opera/plan'
import { gracia, HIGHER, LOWER } from './gracia'
import { BACK, CUT, from, GRACIA, TOWER, UPPER, VIA } from './places'
import { attics, blank, corner, roofs } from './roof'
import { door, oriel } from './portal'
import { body, middle, street, temples } from './tower'
import { floors, street as shops } from './via'

/** Into strips of what width the round wall is bent. */
const STRIP = 0.72
/** From here on its lights shine up from a ledge. */
const LIT = 17.9, NEIGHBOUR = [from(CUT[15], CUT[16]), from(CUT[16], CUT[0])]
export const laredo = house('Gran Vía, 1', CUT, 0, (s, ground) => {
  on(s, TOWER, 0, (f) => street(f, low(ground, TOWER, 0)), STRIP); on(s, VIA, 0, (f) => { shops(f, low(ground, VIA, 0)); door(f, low(ground, VIA, 0)) })
  const over = s.corners; on(s, TOWER, 0, (f) => { middle(f); body(f) }, STRIP); on(s, VIA, 0, (f) => { floors(f); oriel(f) }); above(s, over, 0, LIT); const top = s.corners; temples(s); above(s, top, 0, 32.5)
  for (const [front, row] of [[GRACIA, LOWER], [UPPER, HIGHER]] as const) on(s, front, 0, (f) => gracia(f, row, low(ground, front, 0)))
  BACK.forEach((front, i) => on(s, front, 0, (f) => corner(f, front.long, i > 0))); for (const wall of NEIGHBOUR) on(s, wall, 0, (f) => blank(f, wall.long, 33.5)); roofs(s); on(s, VIA, 0, attics)
}, () => 'chalk', LIT, {
  lamps: [lamp(TOWER, 0, 1.6, 12.9, 0.5, 12), lamp(VIA, 9.75, 1.4, 13.2, 0.45, 10), lamp(VIA, 22.75, 1.2, 14, 0.4, 9), lamp(VIA, 36, 1.5, 14.2, 0.45, 11)],
})
