/** The Puerta de Alcalá as one thing: what is built, what is carved on it, the light in its arches, and where nobody rides or walks. */
import { Shape } from '../../shape'
import { fence, turned, type Spot, type Thing } from '../../thing'
import { GATE } from '../places'
import { attic } from './attic'
import { orders, PEDESTALS } from './orders'
import { ARCHES, carved, EAST, WEST } from './plan'
import { walls } from './walls'

/** Its six piers on the plan, from one opening to the next: the east side from left to right, then the west side. */
export const FEET: Spot[][] = PEDESTALS.filter((p) => !p.west).map(({ line }) => {
  const from = Math.min(...line.map((p) => p[0])), back = PEDESTALS.find((p) => p.west && Math.abs(Math.max(...p.line.map((q) => -q[0])) - Math.max(...line.map((q) => q[0]))) < 0.01 && Math.abs(Math.min(...p.line.map((q) => -q[0])) - from) < 0.01)!
  return [...line, ...back.line.map(([u, w]): Spot => [-u, -w])]
})
const placed = FEET.map((foot) => foot.map(([u, w]) => turned(GATE, u, w)))
const middle = turned(GATE, 0, 0)

function build(s: Shape, ground: (x: number, z: number) => number) {
  carved.list = []
  const y = ground(...middle)
  walls(s, y); orders(s, y); attic(s, y); s.stand(0, 0, 0)
}
export const gate: Thing = {
  name: 'Puerta de Alcalá', holes: [], posts: placed.flatMap((foot) => fence(foot, 0.3, true)), shut: placed, room: placed.flatMap((foot) => fence(foot, 0.5, true)),
  lamps: ARCHES.map((u) => { const [x, z] = turned(GATE, u, u ? (EAST.side - WEST.side) / 2 : 0); return { x, z, high: 6.6, power: 1.2, tone: [1, 0.82, 0.58] as const, reach: 14 } }),
  build,
  figures: (ground) => { if (!carved.list.length) build(new Shape(), ground); return carved.list.map((f) => ({ ...f, of: 'colmenar' as const, lit: 'ledge' as const })) },
}
