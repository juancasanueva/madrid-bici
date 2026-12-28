/** The hotel as one thing: its three fronts, its two towers, the doors in the north under a roof of iron and glass, lanterns and clipped yews before them, the flags on its roof. */
import { small } from '../../../core/small'
import { clipped, cone, YEW } from '../../leafy'
import { HIGH, lantern, post } from '../../oriente/lamps'
import { IRON } from '../../oriente/opera/plan'
import { paint, Shape } from '../../shape'
import type { Spot, Thing } from '../../thing'
import { body, canopy, crown, foot, mansard, type Look } from './fronts'
import { carved, NORTH, place, raise, RIDGE, SOUTH, TOWERS, WEST, type Front } from './plan'
import { tower } from './tower'

type Ground = (x: number, z: number) => number
/** The bays with doors: two in the north, one in the south. */
const DOORS: { front: Front; bays: number[] }[] = [{ front: NORTH, bays: [1, 2] }, { front: SOUTH, bays: [4] }]
const at = (f: Front, u: number, w: number): Spot => { const [x, z] = place(f, u, w); return [x, z] }
/** Before the doors, a step from the wall and out under the roof over them. */
export const WAYS: Spot[] = DOORS.flatMap(({ front, bays }) => bays.flatMap((i) => [0.9, 2.2].map((w) => at(front, front.bays[i], w))))
/** Lanterns on posts, and pots with yews, between and beside the doors. */
const POSTS: Spot[] = [NORTH.bays[1] - 2.05, NORTH.bays[2] + 2.05].map((u) => at(NORTH, u, 2.75)).concat([-1, 1].map((e) => at(SOUTH, SOUTH.bays[4] + e * 2.05, 2.5)))
const POTS: Spot[] = [NORTH.bays[1] - 2.05, (NORTH.bays[1] + NORTH.bays[2]) / 2, NORTH.bays[2] + 2.05].map((u) => at(NORTH, u, 0.75)).concat([-1, 1].map((e) => at(SOUTH, SOUTH.bays[4] + e * 2, 0.7)))
const LEADEN = paint([0.075, 0.078, 0.08], 'plain', { rough: 0.6, metal: 0.2 }), POLE = 31.4
const FLAGS: Spot[] = [-1, 0, 1].map((e) => at(WEST, WEST.long / 2 + e * 3.4, -3.2))

function build(s: Shape, ground: Ground) {
  carved.list = []
  const looks: [Front, Look][] = [[WEST, { arches: Array(5).fill('glass'), joined: true, ground: () => 0 }], [SOUTH, { arches: SOUTH.bays.map((_, i) => (i === 4 ? 'door' : 'window')), joined: false, ground: () => 0 }], [NORTH, { arches: NORTH.bays.map((_, i) => (i === 1 || i === 2 ? 'door' : 'window')), joined: true, ground: () => 0 }]]
  for (const [f, look] of looks) {
    look.ground = (u) => ground(...at(f, u, 0.5))
    raise(s, f, 'crown', (q) => crown(q, f)); raise(s, f, 'body', (q) => body(q, f, look)); raise(s, f, 'foot', (q) => foot(q, f, look)); raise(s, f, 'roof', (q) => mansard(q, f))
  }
  TOWERS.forEach((m, i) => tower(s, m, 5 + i, i === 0, ground(m.x - 3, m.z)))
  raise(s, NORTH, 'roof', (q) => canopy(q, NORTH.bays[1] - 1.9, NORTH.bays[2] + 1.9, 3.72, 2.5)); raise(s, SOUTH, 'roof', (q) => canopy(q, SOUTH.bays[4] - 1.9, SOUTH.bays[4] + 1.9, 3.95, 2.2))
  for (const [x, z] of POSTS) { s.stand(x, ground(x, z), z); post(s, HIGH - 0.9, 0.9); lantern(s, 0, HIGH - 0.9, 0, 0.95) }
  for (const [x, z] of POTS) s.stand(x, ground(x, z), z).lathe([[0.24, -0.1], [0.26, 0.05], [0.36, 0.52], [0.41, 0.55], [0.41, 0.62], [0.33, 0.62], [0.3, 0.5], [0, 0.5]], small ? 7 : 12, LEADEN)
  for (const [x, z] of FLAGS) s.stand(x, 0, z).lathe([[0.07, RIDGE - 0.9], [0.045, POLE], [0.09, POLE + 0.04], [0.001, POLE + 0.16]], 6, IRON)
  s.stand(0, 0, 0)
}

const TONE: [number, number, number] = [0.8, 0.62, 0.42]
export const hotel: Thing = {
  name: 'hotel on the Plaza de la Lealtad', holes: [],
  posts: [...POSTS.map(([x, z]) => ({ x, z, r: 0.26 })), ...POTS.map(([x, z]) => ({ x, z, r: 0.4 }))], room: [...POSTS, ...POTS].map(([x, z]) => ({ x, z, r: 0.9 })).concat(WAYS.map(([x, z]) => ({ x, z, r: 1.4 })), [4, 8, 11].map((w) => { const [x, z] = at(NORTH, (NORTH.bays[1] + NORTH.bays[2]) / 2, w); return { x, z, r: 4.2 } })),
  lamps: [...POSTS.map(([x, z]) => ({ x, z, high: HIGH - 0.7, power: 0.6, tone: [1, 0.8, 0.54] as const, reach: 14 })), ...DOORS.map(({ front, bays }) => { const [x, z] = at(front, bays.reduce((a, i) => a + front.bays[i], 0) / bays.length, 1.4); return { x, z, high: 3.5, power: 0.9, tone: [1, 0.82, 0.58] as const, reach: 12 } })],
  build,
  leafy(s, ground) { for (const [x, z] of POTS) clipped(s, x, z, ground(x, z) + 0.5, cone(0.36, 1.7), YEW, { n: small ? 8 : 14 }) },
  figures: (ground) => { if (!carved.list.length) build(new Shape(), ground); return carved.list.map((f) => ({ ...f, of: f.name === 'mask' || (f.name === 'swag' && f.y < 6) ? ('cream' as const) : ('chalk' as const), lit: f.y < 6 ? true : ('ledge' as const) })) },
  flags: () => [FLAGS[1]].map(([x, z]) => ({ x, y: POLE - 0.1, z, way: [-0.76, 0.65] as [number, number], long: 3 })),
}
/** The glow about its lanterns. */
export const glowing = (ground: Ground): Thing['halos'] => POSTS.map(([x, z]) => ({ x, y: ground(x, z) + HIGH - 0.66, z, r: 0.7, tone: TONE }))
