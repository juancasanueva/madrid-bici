/** The Palacio de la Prensa on the Plaza del Callao. */
import { Carver } from '../cibeles/masonry'
import type { Lamp } from '../../light/lamps'
import { teeth } from '../cortes/plan'
import { plain } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import { fence, type Halo, type Spot, type Thing } from '../thing'
import { walled } from '../villa'
import { raised } from '../wound'
import { behind, end } from './back'
import { canopy, CANOPY, porch, SPOTS } from './base'
import { BACK, bend, END, FRONT, HALL, LEFT, NORTH, OUTLINE, PEAK, place, PRENSA, PROW, REAR, SIDE, SOFT, WING } from './places'
import { BASE, block, BRICK, CORNICE, COURSES, CREAM, DEEP, MAIN, moulding, quad, SHOP, SLAB, wall } from './plan'
import { corner, FOOT, front, rear, strings, upper } from './tower'
import { bays, ground, middles, RAILING, SHOPS } from './wing'

type Ground = (x: number, z: number) => number
/** The round end of the hall. */
export const TIP = bend(HALL[0], [-265.42, -323.6], NORTH, 3.5)
const none = new Carver()
/** A round corner of brick on a foot of stone: no window in it. ribs: how many edges stand out of it. */
function blank(s: Shape, half: number, low: number, ribs: number[]) {
  const top = CORNICE[0]; quad(s, -half, half, low - 0.8, SLAB[1], 0, COURSES); moulding(s, -half, half, [[0, SHOP[0]], [0.1, SHOP[0] + 0.03], [0.1, SHOP[0] + 0.12], [0.2, SHOP[0] + 0.18], [0.2, SHOP[1]], [0, SHOP[1] + 0.04]], CREAM, 0, 0, ''); moulding(s, -half, half, [[0, SLAB[0]], [0.16, SLAB[0] + 0.06], [0.16, SLAB[1] - 0.04], [0, SLAB[1]]], CREAM, 0, 0, ''); quad(s, -half, half, SLAB[1], top + 0.6, 0, BRICK)
  for (const u of ribs) { block(s, u - 0.4, u + 0.4, SLAB[1], top + 0.5, 0.06, DEEP, 'ktb'); block(s, u - 0.24, u + 0.24, SLAB[1], top + 0.5, 0.12, BRICK, 'ktb') }
  moulding(s, -half, half, [[0, top + 0.5], [0.12, top + 0.56], [0.12, top + 0.7], [0.2, top + 0.76], [0.2, RAILING - 0.15], [0.26, RAILING - 0.1], [0.26, RAILING + 0.05], [-0.3, RAILING + 0.05]], CREAM, 0, 0, ''); if (!ribs.length) teeth(s, -half, half, MAIN[1], MAIN[1] + 0.1, 0, 0.1, 0.3, DEEP)
}
const build = (s: Shape, height: Ground) => {
  const low = (p: Spot) => height(...p) - BASE, along = (w: typeof WING) => (u: number) => low(place(w, u, 0.6)), lay = (w: typeof WING) => s.stand(w.x, BASE, w.z, w.turn), round = (b: typeof LEFT, draw: (s: Shape, half: number) => void) => raised(s, b.round, none, (f) => { f.stand(0, BASE, 0); draw(f, b.long / 2) }), foot = (b: typeof LEFT) => low([(b.from[0] + b.to[0]) / 2, (b.from[1] + b.to[1]) / 2])
  // The wing: its end on the Calle de Tudescos, its corner, its long front, the corner to the tower.
  lay(END); bays(s, END.half, middles(END.half, 4, 1.1, 1.1), along(END), 300); round(LEFT, (f, half) => blank(f, half, foot(LEFT), [])); lay(WING); bays(s, WING.half, middles(WING.half, 6, 1.5, 3.6), along(WING), 100, SHOPS); round(SOFT, (f, half) => blank(f, half, foot(SOFT), [-half + 0.5, half - 0.5]))
  // The tower.
  lay(FRONT); front(s, FRONT.half, 1, 200); strings(s, -FRONT.half, FRONT.half); upper(s, FRONT.half, 1, 230); porch(s, FRONT.half, along(FRONT)); canopy(s); round(PROW, (f, half) => { corner(f, half, 'street', foot(PROW), 250); strings(f, -half, half) })
  lay(SIDE); front(s, SIDE.half, 0.78, 400); strings(s, -SIDE.half, SIDE.half); upper(s, SIDE.half, 0.82, 430); ground(s, SIDE.half, [-3.7, 0, 3.7], along(SIDE), 460, ['PLUMILLA', 'EL FARO', 'CUARTILLAS']); quad(s, -SIDE.half, SIDE.half, SLAB[0], FOOT, 0, CREAM); round(PEAK, (f, half) => { corner(f, half, 'roof', 0, 470); strings(f, -half, half) })
  // Its last bit on that street, and all that lies behind.
  const long = wall(s, BACK, REAR[0]); plain(s, 0, long, low(BACK) - 0.8, FOOT, [], COURSES); rear(s, long, FOOT, 57.4, 520, 2.8); const rest = behind(s, low, TIP); rest.high(PEAK.from); rest.last(); rest.roofs(); round(TIP, (f, half) => end(f, half, foot(TIP))); s.stand(0, 0, 0)
}
const WARM: [number, number, number] = [1, 0.82, 0.55], COOL: [number, number, number] = [0.72, 0.84, 1]
const lamp = ([x, z]: Spot, high: number, power: number, reach = 13, tone = WARM): Lamp => ({ x, z, high, power, reach, tone })
export const palace: Thing = {
  name: 'Palacio de la Prensa', holes: [],
  // Its masses on the map end a little behind its walls: nobody walks half in them.
  posts: [WING, FRONT, SIDE].flatMap((w) => fence([place(w, -w.half, -0.3), place(w, w.half, -0.3)], 0.4)), room: walled(PRENSA, OUTLINE),
  // Under the canopy it is as bright as in a hall; its panels shine far over the plaza; the shops of the wing.
  lamps: [...[-4.6, 0, 4.6].map((u) => lamp(place(FRONT, u, 1.7), CANOPY.foot - 0.4, 0.5, 11)), ...[-3.6, 3.6].map((u) => lamp(place(FRONT, u, CANOPY.out + 1.6), 5.6, 0.42, 20, COOL)), ...middles(WING.half, 6, 1.5, 3.6).filter((_, i) => i % 2 === 0).map((u) => lamp(place(WING, u, 1.3), 3.4, 0.36))],
  halos: SPOTS.filter((_, i) => i % 2 === 0).map(([u, w]): Halo => { const [x, z] = place(FRONT, u, w); return { x, y: BASE + CANOPY.foot - 0.12, z, r: 0.5, tone: WARM } }),
  build,
}
export const prensa: Thing[] = [palace]
