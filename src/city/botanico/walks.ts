/** Along the walks of the garden: lanterns on posts painted a pale green, benches of granite, clipped hedges of box about every bed and high ones beside the way in from the royal gate. */
import { small } from '../../core/small'
import type { Lamp } from '../../light/lamps'
import { grown, lid, oblong, run } from '../espana/mould'
import { BOX, hedge, LAUREL } from '../leafy'
import { paint, type Shape } from '../shape'
import type { Seat } from '../seats'
import { divided, type Spot, type Thing } from '../thing'
import { at, AXIS, CROSSINGS, leaning, ORIGIN } from './places'
import { AFAR, END, GREEN, SMOOTH, within, WORN, type Garden } from './plan'

export const GLASS = paint([1, 0.78, 0.5], 'lamp', { glow: 1.9 }), HIGH = 3.12
/** Lengthwise walks: where their middles are, half as wide as they are. */
const LONG = [-79.2, -36.4, 4, 46.9, 84] as const, HALF = 1.8
/** Along the widest walk lamps stand on both sides, benches between them; none before the mouth of a smaller walk. */
export const LAMPED = [-73, -46.5, -27, -8, 18.5, 40, 55, 78] as const, SEATED = [-67, -51.5, -22.5, -11, 22.8, 36, 58.5, 72] as const
const near = (rim: Spot[]) => ([x, z]: Spot) => z < END - 3 && within(rim, x, z) > 4

export function lights(rim: Spot[]): Spot[] {
  const axis = LAMPED.flatMap((v) => [-1, 1].map((e) => leaning(v, AXIS.w + e * (AXIS.half - 0.3))))
  // One at each crossing of two great walks, on the corners in turn.
  const corners = LONG.flatMap((v, i) => CROSSINGS.map((w, k) => { const e = (i + k) % 2 ? 1 : -1, f = i % 2 ? 1 : -1; return leaning(v + e * (HALF - 0.25), w + f * (HALF - 0.25)) }))
  const upper = [[142.6, -22], [142.6, 22], [142.6, -44], [142.6, 44], [101.5, -16.5], [104, 13.5], [133.6, -16.5], [131, 13.5]].map(([u, w]) => at(u, w))
  return [...axis, ...corners, ...upper].filter(near(rim))
}
/** x, z and which way one looks from it, in the axes of the garden. */
export function benches(rim: Spot[]): { at: Spot; turn: number }[] {
  const axis = SEATED.flatMap((v) => [-1, 1].map((e) => ({ at: leaning(v, AXIS.w + e * (AXIS.half - 0.42)), turn: e > 0 ? Math.PI : 0 })))
  const long = [-36.4, 46.9].flatMap((v) => [-93, -56, -20, 20, 56, 93].flatMap((w, i) => [-6.5, 6.5].map((d, k) => { const e = (i + k) % 2 ? 1 : -1; return { at: leaning(v + e * (HALF - 0.4), w + d), turn: e > 0 ? Math.PI / 2 : -Math.PI / 2 } })))
  return [...axis, ...long].filter((b) => near(rim)(b.at))
}

export function lantern(s: Shape, what = GREEN) {
  s.lathe([[0.19, -0.3], [0.19, 0.05], [0.165, 0.09], [0.13, 0.12], [0.115, 0.46], [0.14, 0.5], [0.14, 0.55], [0.09, 0.62], [0.075, 0.85], [0.062, 1.1], [0.052, HIGH - 0.42], [0.072, HIGH - 0.39], [0.072, HIGH - 0.33], [0.045, HIGH - 0.3], [0.04, HIGH - 0.12], [0.075, HIGH - 0.06], [0.1, HIGH]], 10, what)
  // Four panes that lean outwards, a roof with a knob.
  const pane = (r0: number, v0: number, r1: number, v1: number, what: typeof GLASS) => { for (let i = 0; i < 4; i++) { const c = [1, 0, -1, 0][i], n = [0, 1, 0, -1][i], p = (r: number, e: number, v: number): [number, number, number] => [c * r - n * e * r, v, n * r + c * e * r]; s.flat([p(r0, 1, v0), p(r0, -1, v0), p(r1, -1, v1), p(r1, 1, v1)], what) } }
  pane(0.1, HIGH, 0.175, HIGH + 0.4, GLASS); pane(0.2, HIGH + 0.4, 0.2, HIGH + 0.43, what); pane(0.2, HIGH + 0.43, 0.075, HIGH + 0.56, what); pane(0.075, HIGH + 0.56, 0.075, HIGH + 0.6, what)
  s.box(-0.075, HIGH + 0.6, -0.075, 0.075, HIGH + 0.61, 0.075, what, 'b').lathe([[0.05, HIGH + 0.61], [0.03, HIGH + 0.66], [0.045, HIGH + 0.7], [0, HIGH + 0.76]], 6, what)
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) s.bar([a * 0.1, HIGH, b * 0.1], [a * 0.18, HIGH + 0.42, b * 0.18], 0.018, 0.018, what)
}
/** A slab with worn edges on two feet that swing out at the top. */
export function bench(s: Shape, what = SMOOTH, foot = WORN) {
  for (const e of [-1, 1]) { const line = oblong(e * 0.62 - 0.13, e * 0.62 + 0.13, -0.17, 0.17); run(s, line, [[0.05, -0.3], [0.05, 0.07], [0, 0.1], [-0.01, 0.2], [0.03, 0.3], [0.05, 0.35]], foot) }
  const line = oblong(-0.92, 0.92, -0.24, 0.24); run(s, line, [[-0.04, 0.345], [0, 0.355], [0.012, 0.39], [0, 0.43], [-0.04, 0.45]], what); lid(s, grown(line, -0.04), 0.45, what); lid(s, grown(line, -0.04), 0.345, foot, true)
}

const TONE: [number, number, number] = [0.62, 0.42, 0.19]
export const furniture = ({ rim }: Garden, lies: (x: number, z: number) => number): Thing => {
  const lamps = lights(rim), seats = benches(rim), look = (turn: number): Spot => { const t = ORIGIN.turn + turn; return [-Math.sin(t), Math.cos(t)] }
  return {
    name: 'lamps and benches of the botanical garden', until: AFAR, holes: [],
    lamps: lamps.map(([x, z]): Lamp => ({ x, z, high: HIGH + 0.2, power: 0.5, tone: [1, 0.76, 0.47], reach: 16 })), halos: lamps.map(([x, z]) => ({ x, y: lies(x, z) + HIGH + 0.2, z, r: 0.6, tone: TONE })),
    posts: [...lamps.map(([x, z]) => ({ x, z, r: 0.2 })), ...seats.flatMap(({ at: [x, z], turn }) => [-0.6, 0, 0.6].map((d) => ({ x: x + Math.cos(ORIGIN.turn + turn) * d, z: z + Math.sin(ORIGIN.turn + turn) * d, r: 0.3 })))],
    room: [...lamps.map(([x, z]) => ({ x, z, r: 0.7 })), ...seats.map(({ at: [x, z] }) => ({ x, z, r: 1.3 }))],
    seats: (ground) => seats.flatMap(({ at: [x, z], turn }) => { const list: Seat[] = [], t = ORIGIN.turn + turn, [fx, fz] = look(turn); for (const d of [-0.55, 0, 0.55]) list.push({ x: x + Math.cos(t) * d - fx * 0.02, z: z + Math.sin(t) * d - fz * 0.02, high: ground(x, z) + 0.45, look: Math.atan2(fx, -fz), of: 'bench', with: list, taken: null }); return list }),
    build(s, ground) {
      for (const [x, z] of lamps) { s.stand(x, ground(x, z), z, ORIGIN.turn); lantern(s) }
      for (const { at: [x, z], turn } of seats) { s.stand(x, ground(x, z), z, ORIGIN.turn + turn); bench(s) }
      s.stand(0, 0, 0)
    },
  }
}

/** High hedges behind the lamps on both sides of the way in: from u to u, how far from its middle. */
const TALL = { from: -72, to: -40, off: 4.5, high: 1.75, wide: 0.95 } as const
export const tall = (): Spot[][] => [-1, 1].flatMap((e) => [[TALL.from, -59.8], [-56.2, TALL.to]].map(([a, b]): Spot[] => [leaning(a, AXIS.w + e * TALL.off), leaning(b, AXIS.w + e * TALL.off)]))
export const hedges = ({ box }: Garden): Thing => {
  const rows = box.map(([closed, high, line]) => ({ closed: !!closed, high, line: line.filter(([, z]) => z < END) })).filter(({ line }) => line.length > 1), step = small ? 2.6 : 1.7
  return {
    name: 'hedges of the botanical garden', until: AFAR, holes: [], lamps: [], room: [],
    posts: [...rows.flatMap(({ closed, line }) => divided(closed ? [...line, line[0]] : line, 1.15)), ...tall().flatMap((line) => divided(line, 0.9))].map(([x, z]) => ({ x, z, r: 0.4 })),
    build() {},
    leafy(s, ground) {
      const low = (x: number, z: number) => ground(x, z) - 0.03
      for (const { closed, high, line } of rows) hedge(s, line, low, high < 0.5 ? 0.38 : high > 0.7 ? 0.7 : 0.5, high, BOX, { closed: closed && line.length > 2, step })
      for (const line of tall()) hedge(s, line, low, TALL.wide, TALL.high, LAUREL, { step: small ? 2 : 0.9 })
    },
  }
}
