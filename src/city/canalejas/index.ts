/** Three houses about the Plaza de Canalejas: the Casa de Allende, the Edificio Meneses, the Banco Hispano Americano. */
import type { Thing } from '../thing'
import { candelabra } from '../oriente/lamps'
import { ledge as above } from '../oriente/opera/plan'
import { bay, roofs } from './allende/bay'
import { side } from './allende/side'
import { spire } from './allende/spire'
import { CORNICE, SECOND } from './allende/plan'
import { drum, lookout, middle, street, third } from './allende/tower'
import { attic, balcony, first, street as grilles, upper } from './hispano/front'
import { columns, crown, middle as porch, roof as bank } from './hispano/middle'
import { CORNICE as FRIEZE, COLUMN, EAST, LEDGE as LONG, SQUARE as BOWED, WEST } from './hispano/plan'
import { halo, house, lamp, low, MILD, spot, WARM } from './house'
import { corner, roof, temple } from './meneses/corner'
import { front, street as shops } from './meneses/front'
import { LEDGE, SHOPS, SQUARE as BAYS, STREET } from './meneses/plan'
import { BASE, BOW, CORNER, CUT, FOOT, HOLLOW, JERONIMO, PRINCIPE, SEVILLA, SIDE, SQUARE, TOWER } from './places'
import { cast, GREEN, on, PLUM } from './plan'

export const allende = house('Casa de Allende', CUT.allende, FOOT, (s, ground) => {
  on(s, TOWER, FOOT, (f) => { street(f, low(ground, TOWER, FOOT)); middle(f) }); on(s, SQUARE, FOOT, (f) => bay(f, low(ground, SQUARE, FOOT))); on(s, SIDE, FOOT, (f) => side(f, low(ground, SIDE, FOOT))); roofs(s)
  const upper = s.corners; on(s, TOWER, FOOT, (f) => { third(f); drum(f) }); above(s, upper, FOOT, SECOND[1]); const top = s.corners; on(s, TOWER, FOOT, lookout); above(s, top, FOOT, 24.5); const roof = s.corners; spire(s); above(s, roof, FOOT, CORNICE[1])
}, (f) => (cast.has(f) ? 'umber' : 'cream'), 14, {
  lamps: [...[-1.63, 1.63].map((u) => lamp(TOWER, u, 1.7, 3.6, 0.5, 12)), ...[2.55, 7, 10.4, 13.8].map((u) => lamp(SIDE, u, 1.6, 3.6, 0.45, 12)), lamp(SQUARE, 2.2, 1.5, 3.4, 0.3, 10)], halos: [halo(SQUARE, FOOT, 2.2, 3.15, 0.1, 0.5, WARM)],
})
export const meneses = house('Edificio Meneses', CUT.meneses, FOOT, (s, ground) => {
  const at = (from: number, v: number) => above(s, from, FOOT, v); on(s, HOLLOW, FOOT, (f) => { shops(f, [BAYS.a, BAYS.b], BAYS.piers, low(ground, HOLLOW, FOOT), [[SHOPS[0], PLUM, 1], [SHOPS[1], GREEN, 0], [SHOPS[2], PLUM, -1]]); front(f, BAYS) })
  on(s, PRINCIPE, FOOT, (f) => { shops(f, [STREET.a, STREET.b], STREET.piers, low(ground, PRINCIPE, FOOT), [[SHOPS[5], GREEN, 1], undefined]); front(f, STREET) }); on(s, CORNER, FOOT, (f) => corner(f, low(ground, CORNER, FOOT))); roof(s); const top = s.corners; temple(s); at(top, LEDGE[1])
}, (f) => (cast.has(f) ? 'umber' : 'chalk'), 18, {
  lamps: [...[-2.8, 0, 2.6].map((u) => lamp(HOLLOW, u, 1.6, 3.4, 0.45, 12)), ...[-1.43, 1.43].map((u) => lamp(CORNER, u, 1.6, 3.4, 0.45, 12)), lamp(PRINCIPE, 1.5, 1.6, 3.4, 0.4, 10)],
})
const WALLS = [[JERONIMO, WEST], [BOW, BOWED], [SEVILLA, EAST]] as const
export const hispano = house('Banco Hispano Americano', CUT.hispano, BASE, (s, ground) => {
  for (const [front, row] of WALLS) on(s, front, BASE, (f) => { const at = low(ground, front, BASE); grilles(f, row, at); first(f, row); if (row.middle) porch(f, at); balcony(f, row, row.middle ? [[-COLUMN, 1.02], [COLUMN, 1.02]] : []) })
  const over = s.corners; for (const [front, row] of WALLS) on(s, front, BASE, (f) => { upper(f, row, row.middle ? 0.86 : 0); if (row.middle) columns(f) }); above(s, over, BASE, LONG[1])
  const top = s.corners; for (const [front, row] of WALLS) on(s, front, BASE, (f) => { attic(f, row, !!row.middle); if (row.middle) crown(f) }); above(s, top, BASE, FRIEZE[1]); bank(s)
}, (f) => (cast.has(f) ? 'umber' : 'cream'), 10.2, {
  lamps: WALLS.flatMap(([front, row]) => row.piers.filter((_, i) => i % 2 === 0).map(({ u }) => lamp(front, u, 0.9, 4.1, 0.4, 11, MILD))), halos: WALLS.flatMap(([front, row]) => row.piers.map(({ u }) => halo(front, BASE, u, 4.05, 0.57, 0.3, WARM))),
})
/** Lanterns of three lights before its door. */
export const banked = candelabra('lanterns before the Banco Hispano Americano', [-3.4, 3.4].map((u) => { const [x, z] = spot(BOW, u, 5); return { x, z } }), BASE + 0.07, 2, BOW.turn)
export const canalejas: Thing[] = [allende, meneses, hispano, banked]
