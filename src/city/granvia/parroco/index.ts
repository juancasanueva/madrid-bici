/** The priest's house of San José put together: its front on the Calle de Alcalá, the one on the Calle del Marqués de Valdeiglesias, between them the bay and the turret, what stands on its roofs. */
import type { Figure } from '../../oriente/figures'
import type { Shape } from '../../shape'
import type { Spot } from '../../thing'
import type { Straight } from '../../wound'
import { on } from '../../canalejas/plan'
import { low, type Ground } from '../../canalejas/house'
import { lid } from '../../espana/mould'
import { ledge as above } from '../../oriente/opera/plan'
import { BAY, CUT, LOW } from '../places'
import { body, middle, side, street as corner } from './corner'
import { bow, crown, deck, ends, shell, storeys, street } from './front'
import { AXIS, CORNICE, FLAT, FLOOR, FRONTS, LID, RETURN, swung, TURRET } from './plan'
import { face, gable, parapet, roof, turret } from './top'
import { turned } from '../../thing'

const B = LOW.parroco
/** A wall so far before the axis of the bay, u told from its middle. */
const ahead = (w: number): Straight => ({ from: turned({ x: BAY.x, z: BAY.z, turn: BAY.turn }, 0, w) as Spot, turn: BAY.turn })
/** What the roof covers: all that is cut out of the plot but the bay, whose floor lies open before the turret. */
const round = CUT.parroco.map(([x, z]) => Math.hypot(x - BAY.x, z - BAY.z) < BAY.r + 0.03), inner = ([-1, 1] as const).map((e) => turned({ x: BAY.x, z: BAY.z, turn: BAY.turn }, e * RETURN[0], RETURN[1]) as Spot)
const COVER: Spot[] = [...CUT.parroco.slice(0, round.indexOf(true)), ...inner, ...CUT.parroco.slice(round.lastIndexOf(true) + 1)]
export function build(s: Shape, ground: Ground) {
  for (const [wall, f] of FRONTS) {
    on(s, wall, B, (q) => { street(q, f, low(ground, wall, B)); storeys(q, f); shell(q, f.bow); deck(q, f.bow); ends(q, f) }); on(s, swung(wall, f.bow), B, bow)
    const over = s.corners; on(s, wall, B, (q) => crown(q, f)); above(s, over, B, CORNICE[1]); const top = s.corners; on(s, wall, B, (q) => { parapet(q, f); if (f.corner) roof(q, 4.3, 14.4, 2.4, 4.9); else roof(q, 3.4, 14.2, 2.3, 4.2) }); above(s, top, B, CORNICE[1])
  }
  on(s, AXIS, B, (q) => { corner(q, low(ground, AXIS, B)); body(q) }); on(s, BAY, B, (q) => { side(q, -1); side(q, 1) }); on(s, ahead(FLAT.w), B, middle); s.stand(0, B, 0); lid(s, COVER, CORNICE[1] - 0.04, FLOOR); s.stand(0, 0, 0)
  const upper = s.corners; on(s, ahead(TURRET.front), B, (q) => { face(q); gable(q) }); on(s, AXIS, B, turret); above(s, upper, B, LID[1])
}
/** What is carved on it is of the same grey stone. */
export const made = (_: Omit<Figure, 'of' | 'lit'>) => 'granite' as const
