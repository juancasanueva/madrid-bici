/** The Real Monasterio de la Encarnación: the church behind its forecourt, the wings of brick and flint, what rises over them. */
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Thing } from '../thing'
import { walled } from '../villa'
import { ARM } from '../villa/plan'
import { court, kept } from './court'
import { crown } from './crown'
import { FLAME, front } from './front'
import { at, CHURCH, LEFT, LEVEL, NAVE, RIGHT } from './places'
import { carved } from './plan'
import { square } from './square'
import { FLAMES, wings } from './wings'

let list: Figure[] = []
const build = (s: Shape, ground: (x: number, z: number) => number) => { carved.list = []; front(s); wings(s); crown(s); court(s, (u, w) => ground(...at(u, w))); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: 'marble', lit: true })) }
const convent: Thing = {
  name: 'Monasterio de la Encarnación', holes: [], room: [NAVE, LEFT, RIGHT].flatMap((line) => walled(CHURCH, line)), posts: kept(),
  lamps: [...FLAMES.flatMap(([w, v]) => [-8.38 + ARM.out, 7.45 - ARM.out].map((u) => ({ u, w, high: v + 0.4 - LEVEL, power: 0.42, reach: 13 }))), { u: 0, w: FLAME.w, high: FLAME.v - LEVEL, power: 0.4, reach: 9 }].map(({ u, w, high, ...l }) => { const [x, z] = at(u, w); return { x, z, high, ...l, tone: [1, 0.8, 0.54] } }),
  build, figures: (ground) => { if (!list.length) build(new Shape(), ground); return list },
}
export const encarnacion: Thing[] = [convent, ...square]
