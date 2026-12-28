/** What stands on the pavement before the great hotel: a row of windmill palms, and the tables of its café under dark parasols. */
import { small } from '../../core/small'
import { parasol, table } from '../lealtad/terrace'
import { own } from '../espana/houses/plan'
import { seatsOf } from '../seats'
import { paint, type P3, type Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { EAST, place } from './hotel/plan'

/** Chance, always the same for the same number. */
const dice = (i: number) => own(i, 1)
const on = (u: number, w: number): Spot => { const [x, z] = place(EAST, u, w); return [x, z] }
/** Where the palms stand, along the front from left to right, and how tall each has grown. */
const PALMS: [Spot, number][] = ([[1.4, 4.6], [6.9, 4.2], [12.1, 5.3], [17.2, 4.4], [22, 5.6], [27.2, 4.9], [32.6, 4.3]] as const).map(([u, high]) => [on(u, 9.6), high])
/** The tables, in two rows before the shops, and the parasols between them. */
const TABLES: Spot[] = [6.6, 10, 13.4, 20, 23.4, 26.8].flatMap((u, i) => [on(u, 4.4 + (i % 2) * 0.3), on(u + 1.1, 6.9 - (i % 2) * 0.3)]), SHADES: Spot[] = [8.6, 12, 21.6, 25.2].map((u) => on(u, 5.7))
const BARK = paint([0.105, 0.078, 0.052], 'plain', { rough: 0.95 }), HUSK = paint([0.19, 0.145, 0.09], 'plain', { rough: 0.95 }), STALK = paint([0.12, 0.17, 0.05], 'plain', { rough: 0.6 }), FAN = [paint([0.09, 0.165, 0.05], 'plain', { rough: 0.55 }), paint([0.12, 0.2, 0.062], 'plain', { rough: 0.55 }), paint([0.07, 0.135, 0.045], 'plain', { rough: 0.6 })], DRY = paint([0.2, 0.155, 0.075], 'plain', { rough: 0.8 }), CANVAS = paint([0.04, 0.042, 0.046], 'cloth', { rough: 0.85 })

/** A leaf like a fan at the end of its stalk: from the crown out along `a`, rising by `lift`. */
function frond(s: Shape, high: number, a: number, lift: number, long: number, seed: number) {
  const c = Math.cos(a), n = Math.sin(a), rays = small ? 7 : 14, size = 0.6 + dice(seed) * 0.16, way = (r: number, y: number, side = 0): P3 => [c * r - n * side, high + y, n * r + c * side]
  // The stalk bends under its leaf.
  const tip: [number, number] = [Math.cos(lift) * long, Math.sin(lift) * long - long * 0.14], knee: [number, number] = [Math.cos(lift) * long * 0.55, Math.sin(lift) * long * 0.6]
  s.tube([way(0.06, 0), way(...knee), way(...tip)], [0.022, 0.016, 0.011], lift < -0.6 ? DRY : STALK, 3)
  const paint = lift < -0.6 ? DRY : FAN[seed % 3], fall = lift - 0.5 - dice(seed + 3) * 0.3, out: P3[] = Array.from({ length: rays * 2 + 1 }, (_, i) => {
    const t = (i / (rays * 2) - 0.5) * 3.5, r = i % 2 ? size * 0.4 : size * (0.94 + dice(seed * 7 + i) * 0.12), f = Math.cos(t) * r, droop = i % 2 ? 0 : 0.1 + Math.abs(t) * 0.05
    return way(tip[0] + f * Math.cos(fall), tip[1] + f * Math.sin(fall) - droop, Math.sin(t) * r)
  }), hub = way(...tip)
  for (let i = 0; i + 1 < out.length; i++) s.flat([hub, out[i], out[i + 1]], paint, true)
}
function palm(s: Shape, high: number, seed: number) {
  const n = small ? 14 : 26, lean = (dice(seed) - 0.5) * 0.25
  s.tube([[0, -0.2, 0], [lean * 0.4, high * 0.5, 0], [lean, high, 0]], [0.14, 0.115, 0.15], BARK, 8); if (!small) for (let i = 0; i < 26; i++) { const v = high * (0.45 + (i / 26) * 0.55), a = i * 2.4, r = 0.13 + (i / 26) * 0.07, x = lean * (v / high); s.bar([x + Math.cos(a) * r * 0.7, v - 0.16, Math.sin(a) * r * 0.7], [x + Math.cos(a) * r * 1.35, v + 0.08, Math.sin(a) * r * 1.35], 0.09, 0.03, HUSK, [Math.cos(a), 0, Math.sin(a)]) }
  const y = s.place([0, 0, 0]), turn = s.turn; s.stand(y[0] + lean * Math.cos(turn), y[1], y[2] + lean * Math.sin(turn), turn)
  // From leaves that stand up in the middle to dry ones that hang against the trunk.
  for (let i = 0; i < n; i++) { const t = i / (n - 1); frond(s, high - 0.05 - t * 0.35, i * 2.39996 + dice(seed + i) * 0.4, 1.35 - t * 2.35, 0.85 + Math.sin(t * Math.PI) * 0.3, seed * 31 + i) }
}

const posts = [...PALMS.map(([[x, z]]) => ({ x, z, r: 0.24 })), ...TABLES.map(([x, z]) => ({ x, z, r: 0.95 })), ...SHADES.map(([x, z]) => ({ x, z, r: 0.34 }))]
export const pavement: Thing = {
  name: 'palms and café before the great hotel', holes: [], posts, room: [...PALMS.map(([[x, z]]) => ({ x, z, r: 1.4 })), ...TABLES.map(([x, z]) => ({ x, z, r: 1.6 })), ...SHADES.map(([x, z]) => ({ x, z, r: 1.9 }))], lamps: [],
  seats: (ground) => TABLES.flatMap(([x, z]) => seatsOf('table', x, ground(x, z), z, x * 1.3 + z)),
  build(s, ground) {
    PALMS.forEach(([[x, z], high], i) => { s.stand(x, ground(x, z), z, i * 1.7); palm(s, high, i * 5 + 2) })
    TABLES.forEach(([x, z]) => { s.stand(x, ground(x, z), z, x * 1.3 + z); table(s) }); SHADES.forEach(([x, z]) => { s.stand(x, ground(x, z), z, EAST.turn); parasol(s, 0, CANVAS) }); s.stand(0, 0, 0)
  },
}
