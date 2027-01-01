/** The corner where the Gran Vía leaves the Calle de Alcalá: the Edificio Metrópolis, La Gran Peña, the priest's house of San José. */
import { house, lamp, low } from '../canalejas/house'
import { ledge as above } from '../oriente/opera/plan'
import { before, on } from '../canalejas/plan'
import type { Shape } from '../shape'
import type { Straight } from '../wound'
import { ALCALA, BAY, CUT, FRONT, GRACIA, LOW, MARQUES, SIDE, TOWER, VIA } from './places'
import { build as buildPena, made } from './pena'
import { build as buildParroco, made as grey } from './parroco'
import { attic as loft, flank, gables, SET } from './metropolis/attic'
import { dome } from './metropolis/dome'
import { cast, CORNICE, deg, DRUM, gilded, OUT, TERRACE } from './metropolis/plan'
import { attic, beam, columns, storeys, street } from './metropolis/tower'
import { CALLE, GRAN_VIA, wing, type Wing } from './metropolis/wing'

/** A wall about the axis of the tower, so far from it. */
const ring = (r: number) => ({ ...TOWER, r }), M = LOW.metropolis, STEP = 0.66
/** A wall so far behind a front. */
const behind = (front: Straight, d: number): Straight => ({ ...front, from: before(front, 0, -d) })
function long(s: Shape, front: Straight, w: Wing, ground: (x: number, z: number) => number) {
  on(s, front, M, (f) => { wing(f, w, low(ground, front, M)); flank(f, w) }); const over = s.corners
  on(s, behind(front, SET.attic), M, (f) => loft(f, w)); on(s, behind(front, SET.gable), M, (f) => gables(f, w)); above(s, over, M, CORNICE[1])
}
/** The roof over what lies between the backs of the long fronts and the tower. */
const yard = (s: Shape) => { s.stand(0, M, 0); s.flat([[437.7, 25.35, -79], [437.7, 25.35, -72.4], [441.84, 25.35, -72.1], [444, 25.35, -77], [440.3, 25.35, -81.2]], TERRACE); s.stand(0, 0, 0) }
export const metropolis = house('Edificio Metrópolis', CUT.metropolis, M, (s, ground) => {
  on(s, TOWER, M, (f) => street(f, low(ground, TOWER, M)), STEP)
  for (const [front, w] of [[GRACIA, GRAN_VIA], [ALCALA, CALLE]] as const) long(s, front, w, ground)
  const upper = s.corners; on(s, ring(OUT.wall), M, (f) => { storeys(f); beam(f) }, STEP); on(s, ring(OUT.order), M, columns, STEP); above(s, upper, M, 8.3)
  const over = s.corners; on(s, ring(OUT.attic), M, attic, STEP); above(s, over, M, CORNICE[1]); const top = s.corners; dome(s); yard(s); above(s, top, M, DRUM[1])
}, (f) => (gilded.has(f) ? 'gilt' : cast.has(f) ? 'umber' : 'chalk'), 9, {
  lamps: [-45, 0, 45].map((a) => lamp(TOWER, deg(a, TOWER.r), 1.7, 3.4, 0.5, 12)),
})
export const pena = house('La Gran Peña', CUT.pena, LOW.pena, buildPena, made, 20, {
  lamps: [lamp(VIA, 2.9, 1.6, 3.2, 0.5, 10), lamp(MARQUES, 2.75, 1.6, 3.2, 0.5, 10)],
})
export const parroco = house('Casa del párroco de San José', CUT.parroco, LOW.parroco, buildParroco, grey, 20, {
  lamps: [lamp(BAY, 0, 1.6, 3, 0.45, 9), lamp(FRONT, 6.9, 1.4, 3, 0.4, 9), lamp(SIDE, 7.8, 1.4, 3, 0.4, 9)],
})
export const granvia = [metropolis, pena, parroco]
