/** The Monasterio de las Descalzas Reales: the long front with the church in it, the houses and courts behind, the kitchen garden, the bed on the plaza. */
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import { fence, type Thing } from '../thing'
import { walled } from '../villa'
import { beds, behind, growth, LAMP, REACH, type Ground } from './behind'
import { church } from './church'
import { front, LANTERNS, OUT } from './front'
import { at, BED, CONVENT, HOUSES, ISLE } from './places'
import { carved } from './plan'

let list: Figure[] = []
const over = (ground: (x: number, z: number) => number): Ground => (u, w) => ground(...at(u, w))
const build = (s: Shape, ground: (x: number, z: number) => number) => { carved.list = []; front(s); church(s); behind(s, over(ground)); beds(s, over(ground)); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: 'granite', lit: true })) }
export const convent: Thing = {
  name: 'Descalzas Reales', holes: [], room: Object.values(HOUSES).flatMap(({ ring }) => walled(CONVENT, ring)), posts: [ISLE, BED].flatMap((line) => fence(line.map(([u, w]) => at(u, w)), 0.4, true)),
  lamps: [...LANTERNS.map(([u, v]) => ({ at: at(u, OUT), v })), { at: at(-35.35 - REACH, LAMP[0]), v: LAMP[1] }].map(({ at: [x, z], v }) => ({ x, z, high: v + 0.4, power: 0.42, reach: 12, tone: [1, 0.8, 0.54] })),
  build, leafy: (s, ground) => growth(s, over(ground)), figures: (ground) => { if (!list.length) build(new Shape(), ground); return list },
}
export const descalzas: Thing[] = [convent]
