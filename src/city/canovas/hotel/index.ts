/** The great hotel as one thing: its fronts, its three round corners, the slate over them, the letters and flags on its roof, the pots beside its great door. */
import { small } from '../../../core/small'
import { clipped, YEW } from '../../leafy'
import { IRON } from '../../oriente/opera/plan'
import { paint, Shape } from '../../shape'
import type { Spot, Thing } from '../../thing'
import { write } from '../../strokes'
import { DOME } from '../places'
import { canopy, WIDE } from './door'
import { body, crown, ends, foot, gable, mansard } from './fronts'
import { carved, CORNERS, EAST, EAVES, END, DEEP, FACE, face, FRIEZE, LOW, NORTH, place, raise, RIDGE, SOUTH, WEST, type Front } from './plan'
import { tower } from './tower'

type Ground = (x: number, z: number) => number
const at = (f: Front, u: number, w: number): Spot => { const [x, z] = place(f, u, w); return [x, z] }
/** Which bays have a door among their shops. */
const DOORS: { front: Front; bays: number[] }[] = [{ front: EAST, bays: [2, 4] }, { front: NORTH, bays: [3] }]
const GREAT = CORNERS[2], before = (u: number, w: number): Spot => { const { from: [x, z], turn } = face(GREAT), c = Math.cos(turn), n = Math.sin(turn); return [x + (u + FACE.half) * c - w * n, z + (u + FACE.half) * n + w * c] }
/** Before the doors, a step from the wall and out on the pavement. */
export const WAYS: Spot[] = [...DOORS.flatMap(({ front, bays }) => bays.flatMap((i) => [1.1, 2.4].map((w) => at(front, front.bays[i].at, w)))), before(0, 1.7), before(0, 3)]
/** Pots with balls of box: beside the great door, and along the arcade of shops. */
const POTS: Spot[] = [before(-WIDE - 1, 0.95), before(WIDE + 1, 0.95), ...[1, 2, 3, 4].flatMap((i) => [at(EAST, EAST.bays[i].to, 0.95)]), ...[2, 4].map((i) => at(NORTH, NORTH.bays[i].to, 0.75))]
/** The frame on the roof with the letters, along the eastern front: from, to, how far behind the front; the foot of the letters, how high they are. */
const SIGN = { from: 5.6, to: 28.4, back: -4.4, foot: 31.8, high: 2.6, top: 35.2 }, POLES = [6.6, 11.8, 17, 22.2, 27.4], TIP = 41.6
const RUST = paint([0.05, 0.045, 0.042], 'plain', { rough: 0.7, metal: 0.3 }), LETTER = paint([0.86, 0.85, 0.8], 'lamp', { glow: 0.95 }), POT = paint([0.16, 0.19, 0.22], 'plain', { rough: 0.5 }), GLASS = paint([0.3, 0.36, 0.38], 'plain', { rough: 0.2, metal: 0.3 })

/** The word on the roof: letters of tin on a lattice of iron, seen from the square. */
function sign(s: Shape) {
  const { from, to, back, foot, high, top } = SIGN, n = small ? 8 : 16, step = (to - from) / n
  for (const v of [RIDGE + 0.5, foot - 0.25, foot + high / 2, top]) s.box(from, v - 0.04, back - 0.04, to, v + 0.04, back + 0.04, RUST, 'lr')
  for (let i = 0; i <= n; i++) { const u = from + step * i; s.box(u - 0.035, 28.4, back - 0.035, u + 0.035, top + 0.5, back + 0.035, RUST, 'b').bar([u, foot + high * 0.8, back], [u, 28.5, back - 2.2], 0.05, 0.05, RUST); if (i < n) s.bar([u, RIDGE + 0.5, back], [u + step, foot - 0.25, back], 0.04, 0.04, RUST).bar([u + step, RIDGE + 0.5, back], [u, foot - 0.25, back], 0.04, 0.04, RUST) }
  // Several sheets, one behind the other: as deep as they are.
  for (const d of small ? [0.12] : [0.06, 0.1, 0.14, 0.18]) write(s, 'HOTEL', (from + to) / 2, foot, back + d, high, 0.42, d > 0.16 || small ? LETTER : RUST, 0, false, 0.42)
}
const stood = ([x, z]: Spot): [number, number, number] => [x, 0, z]
function build(s: Shape, ground: Ground) {
  carved.list = []
  for (const f of [EAST, NORTH, WEST, SOUTH, END]) {
    const doors = DOORS.find((d) => d.front === f)?.bays, high = (u: number) => ground(...at(f, u, 0.6))
    raise(s, f, 'crown', (q) => { crown(q, f); ends(q, f, FRIEZE, EAVES) }); raise(s, f, 'body', (q) => { body(q, f); ends(q, f, LOW, FRIEZE) }); raise(s, f, 'foot', (q) => { foot(q, f, high, doors); ends(q, f, DEEP, LOW) })
    raise(s, f, 'roof', (q) => f === END ? gable(q, f) : mansard(q, f, f === EAST ? 4.75 : 0.4, f === EAST ? f.long - 4.75 : f.long - 0.4))
  }
  for (const m of CORNERS) tower(s, m, (u, w) => { const t = m.turn - u / m.r; return ground(m.x - Math.sin(t) * (m.r + w), m.z + Math.cos(t) * (m.r + w)) })
  s.stand(...stood(before(0, 0)), GREAT.turn); canopy(s, FACE.w)
  raise(s, EAST, 'roof', (q) => { sign(q); for (const u of POLES) q.lathe([[0.075, 29], [0.045, TIP - 0.14], [0.09, TIP - 0.1], [0.001, TIP]], 6, IRON, u, SIGN.back - 0.4) })
  for (const [x, z] of POTS) s.stand(x, ground(x, z), z).lathe([[0.3, -0.1], [0.32, 0.03], [0.36, 0.6], [0.38, 0.62], [0.38, 0.66], [0.3, 0.66], [0.28, 0.56], [0, 0.56]], small ? 8 : 16, POT)
  // The dome of glass over the round hall in the yard: only birds see it.
  s.stand(DOME.x, 0, DOME.z).lathe([[DOME.r, 4.9], [DOME.r, 6.2], [DOME.r * 0.94, 7.8], [DOME.r * 0.72, 9.6], [DOME.r * 0.4, 10.8], [0.001, 11.2]], small ? 14 : 28, GLASS); s.stand(0, 0, 0)
}

export const hotel: Thing = {
  name: 'great hotel on the Plaza de Cánovas del Castillo', holes: [],
  posts: POTS.map(([x, z]) => ({ x, z, r: 0.42 })), room: POTS.map(([x, z]) => ({ x, z, r: 0.9 })).concat(WAYS.map(([x, z]) => ({ x, z, r: 1.4 })), [5, 8].map((w) => { const [x, z] = before(0, w); return { x, z, r: 3.4 } })),
  lamps: [
    ...[-1, 1].map((e) => { const [x, z] = before(e * 1.85, 1.35); return { x, z, high: 2.9, power: 0.7, tone: [1, 0.8, 0.54] as const, reach: 12 } }), ...DOORS.flatMap(({ front, bays }) => bays.map((i) => { const [x, z] = at(front, front.bays[i].at, 1.2); return { x, z, high: 3, power: 0.6, tone: [1, 0.84, 0.62] as const, reach: 11 } })),
  ],
  build,
  leafy(s, ground) { for (const [x, z] of POTS) clipped(s, x, z, ground(x, z) + 0.6, [[0.12, 0], [0.3, 0.1], [0.38, 0.32], [0.32, 0.56], [0.17, 0.7], [0.01, 0.74]], YEW, { n: small ? 8 : 16 }) },
  figures: (ground) => { if (!carved.list.length) build(new Shape(), ground); return carved.list.map((f) => ({ ...f, of: f.name === 'literature' || f.name === 'mask' ? ('chalk' as const) : ('ochre' as const), lit: f.y < LOW ? true : ('ledge' as const) })) },
  flags: () => POLES.map((u, i) => { const [x, z] = at(EAST, u, SIGN.back - 0.4); return { x, y: TIP - 0.2, z, way: [-0.76, 0.65] as [number, number], long: 2.6 } }).filter((_, i) => i % 2 === 0),
}
