/** The Bolsa de Madrid over the Plaza de la Lealtad, and the garden beside it. */
import type { Figure } from '../oriente/figures'
import type { Pole } from '../props'
import { Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { garden } from './garden'
import { at, BODY, OPEN, ORIGIN } from './places'
import { BASE, carved } from './plan'
import { MAST, porch, STEPS } from './porch'
import { roofs } from './roof'
import { ARCH, CEILING, walls } from './walls'

type Ground = (x: number, z: number) => number
/** The leaves on the columns are white, the shells on the hoods green like these, the rest is of the cream stone of the house. */
const MADE: Partial<Record<Figure['name'], Pick<Figure, 'of' | 'lit'>>> = { corinth: { of: 'colmenar', lit: true }, shell: { of: 'verdigris', lit: true } }
/** Where wheels stop: before the steps. */
const END = STEPS.start + (STEPS.many - 1) * STEPS.deep, FOOT: Spot[] = [[-STEPS.half - 0.4, -3.4], [-STEPS.half - 0.4, END], [STEPS.half + 0.4, END], [STEPS.half + 0.4, -3.4]]
/** Nothing of the street stands in its walls. */
const ROOM = BODY.flatMap(([u, w], i): Pole[] => {
  const [U, W] = BODY[(i + 1) % BODY.length], n = Math.ceil(Math.hypot(U - u, W - w) / 2.4)
  return Array.from({ length: n }, (_, k) => { const [x, z] = at(u + ((U - u) * k) / n, w + ((W - w) * k) / n); return { x, z, r: 1.5 } })
})

function build(s: Shape, ground: Ground) {
  carved.list = []; walls(s, ground); porch(s, (u, w) => ground(...at(u, w))); roofs(s); s.stand(0, 0, 0)
}
const house: Thing = {
  name: 'Bolsa de Madrid', holes: [], room: ROOM,
  posts: fence(FOOT.map(([u, w]) => at(u, w)), 0.4), shut: [FOOT.map(([u, w]) => at(u, w))],
  // Behind the columns, and in the walk behind the arches.
  lamps: [...[-7.88, 0, 7.88].map((u) => ({ u, w: -2.2, high: 7.4, power: 0.75, reach: 13 })), ...[-22.1, -17.4, -12.7, 12.7, 17.4, 22.1].map((u) => ({ u, w: (OPEN - 3.6 - ARCH.deep) / 2, high: CEILING + 1, power: 0.5, reach: 11 }))].map(({ u, w, ...l }) => { const [x, z] = at(u, w); return { x, z, ...l, tone: [1, 0.82, 0.56] } }),
  build,
  figures: (ground) => { if (!carved.list.length) build(new Shape(), ground); return carved.list.map((f): Figure => ({ ...f, of: 'cream', lit: true, ...MADE[f.name] })) },
  flags: () => { const [x, z] = at(0, MAST.w); return [{ x, y: BASE + MAST.top - 0.15, z, way: [Math.cos(ORIGIN.turn), Math.sin(ORIGIN.turn)], long: 3.6 }] },
}
export const bolsa: Thing[] = [house, ...garden]
