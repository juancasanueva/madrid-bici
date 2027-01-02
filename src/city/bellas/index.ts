/** The Círculo de Bellas Artes, the house of the artists on the Calle de Alcalá. */
import { house, lamp, low } from '../canalejas/house'
import { on } from '../canalejas/plan'
import { ledge as above } from '../oriente/opera/plan'
import { piers, rear, stairs as bay, wing } from './corners'
import { ALCALA, CUT, REAR, RIERA } from './places'
import { arcade, cornice, EAST, lower, NORTH, order } from './plan'
import { alcala, balcony, banners, lowEast, lowNorth, porch, riera } from './street'
import { behind, blank, bow, BOW, front, hall, roof, SHARED, side, SIDE, south, SOUTH, terrace, WEST } from './terraces'
import { crown, side as wall, SIDES, stairs } from './tower'

/** From here on its lights shine up from the balcony; from there on from the terrace, and from the dark ledges of the tower. */
const LIT = 15.3, HIGH = 35, TOP = 50.7
export const bellas = house('Círculo de Bellas Artes', CUT, 0, (s, ground) => {
  const north = low(ground, ALCALA, 0), east = low(ground, RIERA, 0); on(s, ALCALA, 0, (f) => { alcala(f, north); porch(f, north(1)); lowNorth(f); balcony(f) }); on(s, RIERA, 0, (f) => { riera(f, east); lowEast(f) })
  const first = s.corners; on(s, ALCALA, 0, (f) => { order(f, NORTH, ['pintura', 'concierto', 'escultura']); cornice(f, NORTH.from, NORTH.to, 'lr'); banners(f); lower(f, NORTH); piers(f); arcade(f, NORTH, 3.1, 26.1) }); on(s, RIERA, 0, (f) => { order(f, EAST, undefined); cornice(f, EAST.from, EAST.to, 'lr'); lower(f, EAST); arcade(f, EAST); bay(f); wing(f) }); on(s, REAR, 0, rear); above(s, first, 0, LIT)
  const second = s.corners; on(s, ALCALA, 0, (f) => { front(f); hall(f) }); on(s, SIDE, 0, side); on(s, BOW, 0, bow, 0.8); on(s, WEST, 0, behind); on(s, SOUTH, 0, south); above(s, second, 0, HIGH); for (const [kind, face] of Object.entries(SIDES)) on(s, face, 0, (f) => wall(f, kind as keyof typeof SIDES)); on(s, ALCALA, 0, stairs); above(s, second, 0, HIGH); const third = s.corners; on(s, ALCALA, 0, crown); above(s, third, 0, TOP)
  for (const one of SHARED) on(s, one, 0, (f) => blank(f, one.long)); terrace(s); roof(s)
}, (f) => (f.name === 'atenea' ? 'umber' : f.y > 50 ? 'patina' : f.y > 33 ? 'chalk' : 'sandstone'), LIT, {
  lamps: [5.8, 14.6, 23.3].map((u) => lamp(ALCALA, u, 1.6, 10, 0.5, 10)).concat([lamp(ALCALA, 1.3, -1.4, 9.6, 0.4, 7), lamp(RIERA, 24, 1.2, 8.4, 0.5, 9)]),
})
