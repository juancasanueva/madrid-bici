/** The Congreso de los Diputados and the square before it. */
import type { Figure } from '../oriente/figures'
import type { Pole } from '../props'
import { Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { at, BODY, ORIGIN } from './places'
import { BASE, carved } from './plan'
import { COLUMNS, MAST, PEDESTAL, porch, ROW, STEPS } from './porch'
import { roofs } from './roof'
import { plaza } from './square'
import { walls } from './walls'

type Ground = (x: number, z: number) => number
/** The relief is of white marble, the lions of dark bronze, waxed. */
const MADE: Partial<Record<Figure['name'], Pick<Figure, 'of' | 'lit'>>> = { cortes: { of: 'marble', lit: 'ledge' }, leon_a: { of: 'cannon', lit: 'ledge' }, leon_b: { of: 'cannon', lit: 'ledge' } }
/** Where wheels stop: before the steps, and about the pedestals. */
const FOOT: Spot[] = [[-PEDESTAL.to, 0.4], [-PEDESTAL.to, PEDESTAL.front - 0.3], [-STEPS.half, PEDESTAL.front - 0.3], [-STEPS.half, 1.6], [STEPS.half, 3.4], [STEPS.half, PEDESTAL.front - 0.3], [PEDESTAL.to, PEDESTAL.front - 0.3], [PEDESTAL.to, 0.4]]

/** Nothing of the street stands in the walls to the other three streets either. */
const SIDES = BODY.slice(5).flatMap(([u, w], i, list): Pole[] => {
  const [U, W] = list[i + 1] ?? BODY[0], n = Math.ceil(Math.hypot(U - u, W - w) / 2.4)
  return Array.from({ length: n }, (_, k) => { const [x, z] = at(u + (U - u) * k / n, w + (W - w) * k / n); return { x, z, r: 1.5 } })
})

function build(s: Shape, ground: Ground) {
  const land = (u: number, w: number) => ground(...at(u, w)); carved.list = []
  walls(s, land); porch(s, land); roofs(s); s.stand(0, 0, 0)
}
const house: Thing = {
  name: 'Congreso de los Diputados', holes: [], room: [...Array.from({ length: 19 }, (_, i) => at(-27 + i * 3, -0.6)).map(([x, z]) => ({ x, z, r: 2.4 })), ...SIDES],
  posts: [...COLUMNS.map((u) => ({ x: at(u, ROW)[0], z: at(u, ROW)[1], r: 0.7 })), ...fence(FOOT.map(([u, w]) => at(u, w)), 0.4)], shut: [FOOT.map(([u, w]) => at(u, w))],
  // Under the ceiling of the porch.
  lamps: [-6.7, -3.3, 0, 3.3, 6.7].map((u) => { const [x, z] = at(u, -1.3); return { x, z, high: 6.6, power: 0.9, reach: 11, tone: [1, 0.84, 0.6] } }),
  build,
  figures: (ground) => { if (!carved.list.length) build(new Shape(), ground); return carved.list.map((f): Figure => ({ ...f, of: 'colmenar', lit: 'ledge', ...MADE[f.name] })) },
  flags: () => { const [x, z] = at(0, MAST.w); return [{ x, y: BASE + MAST.top - 0.15, z, way: [Math.cos(ORIGIN.turn), Math.sin(ORIGIN.turn)], long: 3.3 }] },
}
export const cortes: Thing[] = [house, ...plaza]
