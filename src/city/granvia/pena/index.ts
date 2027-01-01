/** La Gran Peña put together: its front on the Gran Vía, the round corner, the front on the Calle del Marqués de Valdeiglesias, what stands on their roofs. */
import type { Figure } from '../../oriente/figures'
import { paint, type Shape } from '../../shape'
import type { Straight } from '../../wound'
import { before, block, on } from '../../canalejas/plan'
import { low, type Ground } from '../../canalejas/house'
import { lid } from '../../espana/mould'
import { ledge as above } from '../../oriente/opera/plan'
import { CORNER, CUT, LOW, MARQUES, VIA } from '../places'
import { crown, gallery, ledge, pavilion, sill, storeys, street } from './front'
import { CORNICE, CREAM, DOWN, FLOOR, FORWARD, gaps, GRAN_VIA, GREY, HALF, LEDGE, LID, PROUD, rail, RAIL, ROUND, SIDE, TAN, TERRACE, vase, type Front } from './plan'
import { candelabra, parapet, rotunda, terrace, turret } from './top'

/** How far the round corner goes to either side: on into the ends of both fronts, that no slit stays open between them. */
const B = LOW.pena, END = 11, STEP = 0.66, LAMP = paint([1, 0.8, 0.52], 'lamp', { glow: 1.4 })
/** So far behind the front stands the wall of the small window over each pavilion; how deep the towers are. */
const SET = PROUD - 0.5, DEEP = 4.9

function front(s: Shape, f: Front, ground: (u: number) => number) {
  const { long, towers, axes, corner } = f, [a, b] = [towers[0] + HALF, towers[1] - HALF], between = gaps(axes), [door, window] = corner ? towers : [towers[0], towers[1]]
  street(s, 0, long, [...axes.map((x) => [x, 0.95] as [number, number]), [window, 1.1]], [[door, 1.05]], [...between, door - 1.75, door + 1.75, window - 1.8, window + 1.8].filter((u) => u > 0.3 && u < long - 0.3), ground)
  ledge(s, corner ? 0 : -1.6, corner ? long + 1.6 : long); gallery(s, between, f === GRAN_VIA); block(s, a - 0.05, between[0] - 0.2, LEDGE[1] - 0.05, TERRACE[0] + 0.05, FORWARD, TAN, 'kb'); block(s, between[4] + 0.2, b + 0.05, LEDGE[1] - 0.05, TERRACE[0] + 0.05, FORWARD, TAN, 'kb')
  sill(s, [...(corner ? [] : [[0, -0.9] as [number, number]]), [0, PROUD], [a, PROUD], [a, FORWARD], [b, FORWARD], [b, PROUD], [long, PROUD], ...(corner ? [[long, -0.9] as [number, number]] : [])])
  // The rail of the terrace, a vase on every block of it; a short one before either pavilion.
  rail(s, a - 0.1, b + 0.1, TERRACE[1], RAIL - TERRACE[1], FORWARD + 0.12, between.map((u) => [u, 0.22])); for (const u of between) vase(s, u, RAIL + 0.03, FORWARD + 0.12); for (const c of towers) rail(s, c - 1.25, c + 1.25, TERRACE[1], RAIL - TERRACE[1], PROUD + 0.06, [])
  storeys(s, a - 0.1, b + 0.1, axes, [axes[0] - 1.3, axes[3] + 1.3]); crown(s, [[a - 0.1, 0], [b + 0.1, 0]]); const posts = between.slice(1, 4); parapet(s, a, b, [a + 0.3, ...posts, b - 0.3], false); for (const u of [a + 0.3, ...posts, b - 0.3]) candelabra(s, u, LAMP)
  s.flat([[a - 0.1, CORNICE[1] + 0.03, 0], [b + 0.1, CORNICE[1] + 0.03, 0], [b + 0.1, CORNICE[1] + 0.03, -5.8], [a - 0.1, CORNICE[1] + 0.03, -5.8]], TAN); for (const c of towers) pavilion(s, c, 1)
  // The ends of the house, towards its neighbours and where the round corner begins.
  for (const [v0, v1, what] of [[DOWN, LEDGE[0], GREY], [LEDGE[0], TERRACE[0], TAN], [TERRACE[0], LID[0], CREAM]] as const) s.flat([[0, v0, -5.9], [0, v0, 0], [0, v1, 0], [0, v1, -5.9]], what).flat([[long, v0, 0], [long, v0, -5.9], [long, v1, -5.9], [long, v1, 0]], what)
  for (const [p, q] of [[0, towers[0] - HALF], [towers[1] + HALF, long]]) s.flat([[p, LEDGE[1], 0.01], [q, LEDGE[1], 0.01], [q, LID[1], 0.01], [p, LID[1], 0.01]], CREAM)
}
/** A wall so far before a front, or behind it. */
const moved = (f: Straight, d: number): Straight => ({ ...f, from: before(f, 0, d) })
export function build(s: Shape, ground: Ground) {
  const fronts = [[VIA, GRAN_VIA], [MARQUES, SIDE]] as const
  for (const [wall, f] of fronts) on(s, wall, B, (q) => front(q, f, low(ground, wall, B)))
  on(s, CORNER, B, (q) => {
    const props = [-8.9, -5.38, -1.8, 1.8, 5.38, 8.9]; street(q, -END, END, ROUND.map((x) => [x, 1.02]), [], props, low(ground, CORNER, B)); ledge(q, -END, END); gallery(q, [-9.1, -5.38, -1.8, 1.8, 5.38, 9.1], false); for (const e of [-1, 1]) block(q, e * 9.25, e * END, LEDGE[1] - 0.05, TERRACE[0] + 0.05, FORWARD, TAN, 'kb'); sill(q, [[-END, FORWARD], [END, FORWARD]])
    rail(q, -END, END, TERRACE[1], RAIL - TERRACE[1], FORWARD + 0.12, props.map((u) => [u, 0.2])); for (const u of props.slice(1, 5)) vase(q, u, RAIL + 0.03, FORWARD + 0.12); storeys(q, -END, END, ROUND, [-4.85, 4.85]); crown(q, [[-END, 0], [END, 0]]); parapet(q, -END, END, props, true); terrace(q, END)
  }, STEP)
  const upper = s.corners; on(s, { x: 453.64, z: -121.67, r: 4.79, turn: CORNER.turn }, B, (q) => rotunda(q, Math.PI * 4.789), STEP); s.stand(0, B, 0); lid(s, CUT.pena, CORNICE[1] - 0.05, FLOOR); s.stand(0, 0, 0)
  for (const [wall, f] of fronts) on(s, moved(wall, SET), B, (q) => { for (const c of f.towers) turret(q, c, DEEP) }); above(s, upper, B, CORNICE[1])
}
/** Everything carved on it is as white as its frames. */
export const made = (_: Omit<Figure, 'of' | 'lit'>) => 'chalk' as const
