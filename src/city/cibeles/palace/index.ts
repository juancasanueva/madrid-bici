/** The Palacio de Cibeles as one thing: what is built, what is carved on it, its flags, its lamps, and where nobody walks. */
import { small } from '../../../core/small'
import { paint, Shape } from '../../shape'
import { fence, turned, type Spot, type Thing } from '../../thing'
import { corners } from './corners'
import { LANTERNS, middle, POLE } from './middle'
import { carved, cast, CORNERS, EAVES, FOOT, MIDDLE, onto, STEEL, STONE } from './plan'
import { ARCADE, inArcade, wings } from './wings'

const STICK = paint([0.5, 0.5, 0.49], 'plain', { rough: 0.4 }), KNOB = paint([0.5, 0.36, 0.12], 'plain', { rough: 0.35, metal: 0.8 })
/** The second flag stands on the corner that looks down the Paseo del Prado. */
const ROOF = turned(CORNERS[2], 0, 0), HIGH = { from: 31.6, to: 42.5 }
const { from, to, many, pier } = ARCADE, step = (to - from) / many, line: Spot[] = [inArcade(from - 0.9, 1.1), inArcade(to + 0.9, 1.1)]
/** The glass roofs over its halls, seen from the air: by their middles, half as wide and half as long as they are. */
const HALLS = [[8, -34, 8, 12], [38, -44, 10, 13], [17, -60, 5, 7]] as const, PANES = paint([0.2, 0.26, 0.28], 'plain', { rough: 0.16, metal: 0.25 })
function hall(s: Shape, [u, w, a, b]: (typeof HALLS)[number]) {
  const low = EAVES + 1.3, high = low + a * 0.42, bars = small ? 4 : 10
  onto(s, MIDDLE, 0, 0); s.box(u - a - 0.2, EAVES, w - b - 0.2, u + a + 0.2, low, w + b + 0.2, STONE, 'k').box(u - 0.15, high - 0.05, w - b, u + 0.15, high + 0.15, w + b, STEEL)
  s.flat([[u, high, w + b], [u - a, low, w + b], [u - a, low, w - b], [u, high, w - b]].reverse() as [number, number, number][], PANES, true).flat([[u, high, w - b], [u + a, low, w - b], [u + a, low, w + b], [u, high, w + b]].reverse() as [number, number, number][], PANES, true)
  for (const e of [-1, 1]) s.flat([[u - a, low, w + e * b], [u + a, low, w + e * b], [u, high, w + e * b]], PANES, true)
  for (let i = 0; i <= bars; i++) for (const e of [-1, 1]) s.bar([u, high + 0.03, w - b + (2 * b * i) / bars], [u + e * a, low + 0.03, w - b + (2 * b * i) / bars], 0.07, 0.07, STEEL)
}
function build(s: Shape) {
  carved.list = []; cast.list = []; wings(s); corners(s); middle(s); for (const h of HALLS) hall(s, h); s.stand(0, FOOT, 0)
  for (const [[x, z], v0, v1] of [[POLE.at, POLE.from, POLE.to], [ROOF, HIGH.from, HIGH.to]] as const) s.lathe([[0.09, v0], [0.05, v1]], 7, STICK, x, z).lathe([[0.001, v1], [0.12, v1 + 0.08], [0.12, v1 + 0.16], [0.001, v1 + 0.26]], 8, KNOB, x, z)
  s.stand(0, 0, 0)
}
export const palace: Thing = {
  name: 'Palacio de Cibeles', holes: [], posts: [...fence(line, 0.35), ...fence([inArcade(from - pier, 0.2), inArcade(to + pier, 0.2)], 0.45)], shut: [[inArcade(from - 0.9, 1.3), inArcade(to + 0.9, 1.3), inArcade(to + 0.9, -4.6), inArcade(from - 0.9, -4.6)]], room: fence(line, 0.6),
  lamps: [...LANTERNS.map(([x, z]) => ({ x, z, high: 6.4, power: 1.1, tone: [1, 0.82, 0.58] as const, reach: 15 })), ...[0, 2, 4].map((i) => { const [x, z] = inArcade(from + step * (i + 0.5), -1.9); return { x, z, high: 7.6, power: 1.5, tone: [1, 0.8, 0.55] as const, reach: 17 } })],
  halos: [...LANTERNS.map(([x, z]) => ({ x, y: FOOT + 2.7, z, r: 0.7, tone: [0.8, 0.56, 0.3] as [number, number, number] })), ...Array.from({ length: many }, (_, i) => { const [x, z] = inArcade(from + step * (i + 0.5), -2.3); return { x, y: FOOT + 4.7, z, r: 0.75, tone: [0.8, 0.56, 0.3] as [number, number, number] } })],
  build,
  figures: () => { if (!carved.list.length) build(new Shape()); return [...carved.list.map((f) => ({ ...f, of: 'chalk' as const, lit: 'ledge' as const })), ...cast.list.map((f) => ({ ...f, of: 'bronze' as const }))] },
  flags: () => [{ x: POLE.at[0], y: FOOT + POLE.to - 0.15, z: POLE.at[1], way: [-0.8, 0.6], long: 3.4 }, { x: ROOF[0], y: FOOT + HIGH.to - 0.15, z: ROOF[1], way: [-0.76, 0.65], long: 4.6 }],
}
