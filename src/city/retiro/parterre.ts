/** What stands on the sand of the Parterre: benches along both long sides, lamps, white vases in the lawns, a plain stone for a writer. */
import { small } from '../../core/small'
import { GLASS } from '../botanico/walks'
import { grown, lid, oblong, run } from '../espana/mould'
import { vase } from '../jose/plan'
import type { Town } from '../data'
import { paint, type P3, type Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { green } from './green'
import { STELE } from './places'
import { at, ball, both, GRANITE, SMOOTH, type Ground } from './plan'
import { BLACK } from './walk'
import { walls } from './walls'
import { FLAME, glowing, lighted, seated, type Standing } from './walks'

const MARBLE = paint([0.68, 0.665, 0.62], 'stone', { rough: 0.6 }), WOOD = paint([0.2, 0.075, 0.035], 'plain', { rough: 0.55 })
/** From the picture from the air: benches before the slopes in the north and the south, they look at the garden. */
const BENCHES: Standing[] = [...[1190, 1218, 1243.5, 1254, 1270, 1283, 1298.5, 1315.5].map((x): Standing => ({ x, z: 273.9 - (x - 1190) * 0.0175, turn: -0.0175 })), ...[1191.5, 1205.6, 1233, 1245.6, 1261, 1272.5, 1285.3, 1300, 1317].map((x): Standing => ({ x, z: 366.5 - (x - 1191) * 0.0165, turn: Math.PI - 0.0165 }))]
const LAMPS: Spot[] = [
  [1200.5, 275.8], [1231, 274.9], [1262, 274.6], [1291, 274], [1198.5, 365.2], [1225, 364.9], [1253.5, 364.7], [1292.5, 364.1], [1190.3, 312.6], [1190.3, 331.4], [1242.8, 321.4], [1248.1, 320.6],
  [1213, 317.4], [1228, 317.2], [1262, 316.5], [1277, 316.3], [1213, 325.4], [1228, 325.2], [1262, 324.4], [1277, 324.2],
  [1260.2, 289.2], [1232.6, 301.3], [1260.9, 340.4], [1231.2, 352.4], [1313.2, 300], [1313.2, 337], [1324.6, 287.6], [1324.9, 349.6], [1350.6, 294.6], [1350.6, 342], [1369.4, 308], [1369.4, 328.4],
]
/** They carry four lanterns each: how high the shaft is, how far out they hang, how high they burn. */
const SHAFT = 3.5, ARM = 0.44, BURN = 3.55
/** Vases on pedestals: in the middle of the great lawns, smaller ones in the two small beds. */
const VASES: readonly (readonly [Spot, number])[] = [[[1208, 296], 1], [[1282.5, 294.5], 1], [[1209, 346], 1], [[1283, 344.5], 1], [[1339.9, 281], 0.8], [[1342, 357.7], 0.8]]

/** Slats of dark wood on two irons, with a back that leans. */
function slatted(s: Shape) {
  for (let i = 0; i < 5; i++) s.bar([-0.95, 0.43 + (i === 4 ? 0.012 : 0), -0.17 + i * 0.1], [0.95, 0.43 + (i === 4 ? 0.012 : 0), -0.17 + i * 0.1], 0.078, 0.035, WOOD, [0, 1, 0], true)
  for (let i = 0; i < 4; i++) { const v = 0.56 + i * 0.105, w = -0.235 - i * 0.03; s.bar([-0.95, v, w], [0.95, v, w], 0.03, 0.08, WOOD, [0, 1, 0], true) }
  both((e) => { const u = e * 0.72; s.bar([u, 0, 0.2], [u, 0.42, 0.16], 0.05, 0.045, BLACK).bar([u, 0, -0.28], [u, 0.42, -0.2], 0.05, 0.045, BLACK).bar([u, 0.4, -0.22], [u, 0.4, 0.26], 0.05, 0.03, BLACK).bar([u, 0.4, -0.215], [u, 0.92, -0.35], 0.045, 0.03, BLACK) })
}
/** A post of cast iron with four arms, a lantern on each, a pine cone on the top. */
function candelabrum(s: Shape) {
  s.lathe([[0.24, -0.3], [0.24, 0.1], [0.2, 0.16], [0.15, 0.22], [0.14, 0.7], [0.18, 0.76], [0.17, 0.84], [0.1, 0.94], [0.08, 1.3], [0.06, 2.6], [0.09, 2.66], [0.09, 2.74], [0.05, 2.82], [0.045, SHAFT], [0.08, SHAFT + 0.06], [0.1, SHAFT + 0.18], [0.05, SHAFT + 0.34], [0, SHAFT + 0.42]], small ? 7 : 12, BLACK)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4 + 0.125) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), on = (r: number, v: number): P3 => [c * r, v, d * r], v = BURN - 0.24
    s.tube([on(0.05, v - 0.5), on(ARM * 0.62, v - 0.56), on(ARM, v - 0.3), on(ARM, v)], [0.03, 0.026, 0.024, 0.03], BLACK, small ? 4 : 6)
    s.lathe([[0.05, v], [0.1, v + 0.02], [0.1, v + 0.05]], 4, BLACK, c * ARM, d * ARM).lathe([[0.085, v + 0.05], [0.145, v + 0.4]], 4, GLASS, c * ARM, d * ARM).lathe([[0.17, v + 0.4], [0.17, v + 0.43], [0.06, v + 0.55], [0.03, v + 0.6], [0.04, v + 0.64], [0, v + 0.69]], 4, BLACK, c * ARM, d * ARM)
  }
}
function pedestal(s: Shape, k: number) {
  const h = 0.36 * k, line = oblong(-h, h, -h, h); run(s, line, [[0.14, -0.3], [0.14, 0.14], [0.05, 0.22], [0, 0.26], [0, 0.86 * k], [0.05, 0.9 * k], [0.1, 0.98 * k], [0.1, 1.04 * k]], MARBLE); lid(s, grown(line, 0.1), 1.04 * k, MARBLE)
  vase(s, 0, 1.04 * k, 0, 1.45 * k, MARBLE)
}
/** A shaft of granite on three steps, a garland about its neck, a bowl on it. */
function stele(s: Shape) {
  for (let i = 0; i < 3; i++) { const h = 1.9 - i * 0.38, line = oblong(-h, h, -h, h); run(s, line, [[0, i * 0.17 - 0.3], [0, i * 0.17 + 0.17]], SMOOTH); lid(s, line, i * 0.17 + 0.17, SMOOTH) }
  const line = oblong(-0.62, 0.62, -0.5, 0.5); run(s, line, [[0.14, 0.5], [0.14, 0.85], [0.04, 0.98], [0, 1], [-0.06, 3.5], [0, 3.56], [0.12, 3.72], [0.12, 3.9]], GRANITE); lid(s, grown(line, 0.12), 3.9, SMOOTH)
  s.box(-0.36, 1.5, 0.44, 0.36, 2.2, 0.5, MARBLE, 'k'); both((e) => { for (let i = 0; i < 5; i++) ball(s, e * (0.1 + i * 0.1), 3.28 - Math.sin((i / 4) * Math.PI) * 0.2, 0.48, 0.07, SMOOTH, 5) })
  s.lathe([[0.3, 3.9], [0.18, 4], [0.16, 4.14], [0.42, 4.3], [0.66, 4.56], [0.7, 4.7], [0.6, 4.7], [0, 4.58]], small ? 8 : 18, SMOOTH)
}

export const parterre = (town: Town, lies: Ground): Thing[] => [
  ...walls(town), ...green(town),
  {
    name: 'vases of the Parterre', holes: [], lamps: [], until: 320, posts: [...VASES.map(([[x, z], k]) => ({ x, z, r: 0.55 * k })), { x: STELE[0], z: STELE[1], r: 1.9 }], room: VASES.map(([[x, z]]) => ({ x, z, r: 1.4 })),
    build(s, ground) { for (const [[x, z], k] of VASES) { at(s, ground, x, z); pedestal(s, k) } at(s, ground, ...STELE, Math.PI / 2); stele(s); s.stand(0, 0, 0) },
  },
  {
    name: 'lamps and benches of the Parterre', until: 230, holes: [], halos: glowing(LAMPS, lies).map((h) => ({ ...h, y: h.y + BURN - FLAME, r: 0.85 })), lamps: lighted(LAMPS).lamps.map((l) => ({ ...l, high: BURN, power: 0.95, reach: 22 })), seats: seated(BENCHES).seats,
    posts: [...lighted(LAMPS).posts, ...seated(BENCHES).posts], room: [...lighted(LAMPS).room, ...seated(BENCHES).room],
    build(s, ground) { for (const [x, z] of LAMPS) { at(s, ground, x, z); candelabrum(s) } for (const b of BENCHES) { at(s, ground, b.x, b.z, b.turn); slatted(s) } s.stand(0, 0, 0) },
  },
]
