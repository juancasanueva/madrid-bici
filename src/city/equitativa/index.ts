/** The Palacio de la Equitativa on the corner of the Calle de Alcalá and the Calle de Sevilla. */
import type { Lamp } from '../../light/lamps'
import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import type { Halo, Spot, Thing } from '../thing'
import { walled } from '../villa'
import { corner } from './corner'
import { ALCALA, arms, front, laid, SEVILLA } from './fronts'
import { lantern } from './lantern'
import { at, EQUITATIVA, HOUSES, ROUND } from './places'
import { ARM, BASE, carved } from './plan'
import { roofs } from './roofs'

type Ground = (x: number, z: number) => number
let list: Figure[] = []
/** A place along one of its fronts: so far from its left end, so far out. */
export const along = ({ line: [a, b] }: typeof SEVILLA, u: number, w: number): Spot => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), [x, y] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return at(a[0] + x * u - y * w, a[1] + y * u + x * w) }
const build = (s: Shape, ground: Ground) => {
  carved.list = []; [SEVILLA, ALCALA].forEach((f, i) => front(s, f, (u, w) => ground(...along(f, u, w)) - BASE, 1200 + i * 130)); corner(s, Math.min(ground(...at(0, ROUND + 0.8)) - BASE, 0), 1460); lantern(s); roofs(s); s.stand(0, 0, 0)
  list = carved.list.map((f): Figure => ({ ...f, of: f.name === 'fortuna' ? 'gilt' : f.name === 'cartouche' ? 'cannon' : 'sandy', lit: f.y > BASE + 20 ? 'ledge' : true }))
}
const TONE: [number, number, number] = [1, 0.8, 0.52]
const lamp = ([x, z]: Spot, high: number, power: number, reach = 14): Lamp => ({ x, z, high, power, reach, tone: TONE })
export const palace: Thing = {
  name: 'Palacio de la Equitativa', holes: [], posts: [], room: walled(EQUITATIVA, HOUSES.house.ring as Spot[]),
  lamps: [SEVILLA, ALCALA].flatMap((f) => { const { long } = laid(f); return [0.2, 0.5, 0.8].map((t) => lamp(along(f, long * t, 1.3), 3.8, 0.4)) }),
  halos: [SEVILLA, ALCALA].flatMap((f) => arms(laid(f)).map((u): Halo => { const [x, z] = along(f, u, ARM.out); return { x, y: BASE + ARM.globe, z, r: 0.55, tone: TONE } })),
  build, figures: (ground) => { if (!list.length) build(new Shape(), ground); return list },
}
export const equitativa: Thing[] = [palace]
