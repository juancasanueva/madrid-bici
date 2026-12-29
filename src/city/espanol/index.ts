/** The Teatro Español on the Plaza de Santa Ana: its front with the wing beside it, what lies behind, its lanterns. */
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Thing } from '../thing'
import { walled } from '../villa'
import { behind } from './behind'
import { front, HUNG, LANTERNS, REACH, type Ground } from './front'
import { at, HOUSES, THEATRE } from './places'
import { carved } from './plan'

let list: Figure[] = []
const build = (s: Shape, ground: (x: number, z: number) => number) => { const over: Ground = (u, w) => ground(...at(u, w)); carved.list = []; front(s, over); behind(s, over); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: 'weathered', lit: true })) }
export const theatre: Thing = {
  name: 'Teatro Español', holes: [], room: Object.values(HOUSES).flatMap(({ ring }) => walled(THEATRE, ring)), posts: [],
  lamps: LANTERNS.map((u) => { const [x, z] = at(u, REACH); return { x, z, high: HUNG + 0.4, power: 0.42, reach: 12, tone: [1, 0.8, 0.54] } }),
  build, figures: (ground) => { if (!list.length) build(new Shape(), ground); return list },
}
export const espanol: Thing[] = [theatre]
