/** What a house built by hand gives the city: its walls, what is carved on it, lamps and lights before it. */
import type { Lamp } from '../../light/lamps'
import type { Figure, Stuff } from '../oriente/figures'
import { Shape } from '../shape'
import type { Halo, Spot, Thing } from '../thing'
import { walled } from '../villa'
import { about } from '../wound'
import { afresh, before, carved, type Front } from './plan'

type Tone = [number, number, number]
export type Ground = (x: number, z: number) => number
export const WARM: Tone = [1, 0.8, 0.54], MILD: Tone = [1, 0.88, 0.68]
export const spot = (front: Front, u: number, w: number): Spot => { if (!('r' in front)) return before(front, u, w); const [x, z] = about(front, u, w); return [x, z] }
export const lamp = (front: Front, u: number, w: number, high: number, power: number, reach: number, tone = WARM): Lamp => { const [x, z] = spot(front, u, w); return { x, z, high, power, reach, tone } }
export const halo = (front: Front, base: number, u: number, v: number, w: number, r: number, tone = MILD): Halo => { const [x, z] = spot(front, u, w); return { x, y: base + v, z, r, tone } }
/** How high the pavement lies before a wall, over the foot of its house. */
export const low = (ground: Ground, front: Front, base: number) => (u: number) => ground(...spot(front, u, 0.6)) - base
/** A house: what builds it, what its carvings are made of, from which height on they are lit from a ledge, and whether by warm lamps or white ones; below: whether lamps in the ground shine at those further down. */
export function house(name: string, cut: Spot[], base: number, draw: (s: Shape, ground: Ground) => void, of: (f: Omit<Figure, 'of' | 'lit'>) => Stuff, ledges: number, rest: Partial<Thing>, lamps: 'ledge' | 'white' = 'ledge', below = true): Thing {
  let list: Figure[] = []
  const build = (s: Shape, ground: Ground) => { afresh(); draw(s, ground); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: of(f), lit: f.y > base + ledges ? lamps : below })) }
  return { name, holes: [], posts: [], room: walled({ x: 0, z: 0, turn: 0 }, cut), lamps: [], build, figures: (ground) => { if (!list.length) build(new Shape(), ground); return list }, ...rest }
}
