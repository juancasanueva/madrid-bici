/** Kings and queens of stone, made for the cornice of the palace and too heavy for it: twenty along the garden, in pairs with a bench between them, and eight about the basin of the Jardines de Sabatini. */
import { paint, type P3, type Shape } from '../shape'
import { fence, turned, type Spot, type Thing } from '../thing'
import type { Figure } from './figures'
import { at as below, ORIGIN as BELOW } from '../sabatini/places'
import { ORIGIN } from './places'
import { row } from './seating'

const BLOCK = paint([0.47, 0.455, 0.425], 'stone', { rough: 0.78 }), BENCH = paint([0.52, 0.505, 0.465], 'stone', { rough: 0.72 }), WREATH = paint([0.035, 0.045, 0.038], 'plain', { rough: 0.5, metal: 0.55 })

/** Where they stand, metres in the axes of the garden: from west to east, two at a time. */
export const PAIRS: [number, number][] = [[-62.5, -55], [-39.5, -33], [-12.4, -7], [7.8, 17], [26.2, 33.8]]
/** The two rows: how far from the middle way, which way they look, who stands there. No two alike side by side. */
export const ROWS = [{ w: -63.6, turn: 0, who: 'beadcfaebd' }, { w: 62.1, turn: Math.PI, who: 'dacebadcfe' }]
/** Half the block they stand on, half its foot, and how high it is. */
const HALF = 0.68
export const FOOT = 0.82, HIGH = 1.74

interface King { x: number; z: number; turn: number; who: string }
const garden: King[] = ROWS.flatMap(({ w, turn, who }) => PAIRS.flat().map((u, i) => { const [x, z] = turned(ORIGIN, u, w); return { x, z, turn: ORIGIN.turn + turn, who: who[i] } }))
/** Below the palace they stand between two hedges and look at the water, in the axes of those gardens. */
const sabatini: King[] = ([[13.7, -25.7, 'c'], [13.7, -9.9, 'a'], [13.7, 9.8, 'e'], [13.7, 29.1, 'b'], [-13.4, -26.3, 'f'], [-13.4, -10, 'd'], [-13.4, 9.9, 'b'], [-13.4, 28.7, 'a']] as const).map(([u, w, who]) => { const [x, z] = below(u, w); return { x, z, turn: BELOW.turn + (Math.sign(u) * Math.PI) / 2, who } })
export const KINGS = [...garden, ...sabatini]

/** The block of granite, all in one piece, a wreath of bronze on its front. */
export function block(s: Shape) {
  const steps: [number, number][] = [[FOOT, -0.3], [FOOT, 0.14], [FOOT - 0.03, 0.18], [HALF + 0.03, 0.2], [HALF, 0.26], [HALF, HIGH - 0.17], [HALF + 0.02, HIGH - 0.15], [HALF + 0.06, HIGH - 0.09], [HALF + 0.06, HIGH - 0.01], [HALF + 0.05, HIGH], [0, HIGH]]
  for (let i = 0; i + 1 < steps.length; i++) for (const [a, b, c, d] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) {
    const [[r, y], [q, z]] = [steps[i], steps[i + 1]]
    s.flat(q ? [[a * r, y, b * r], [c * r, y, d * r], [c * q, z, d * q], [a * q, z, b * q]] : [[a * r, y, b * r], [c * r, y, d * r], [0, z, 0]], BLOCK)
  }
  const n = 44, at = (i: number, r: number): P3 => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * r, 1.16 + Math.sin(a) * r * 1.12, HALF + 0.028] }
  s.tube(Array.from({ length: n + 1 }, (_, i) => at(i, 0.155)), Array.from({ length: n + 1 }, (_, i) => 0.027 + 0.012 * Math.abs(Math.sin(i * 1.42))), WREATH, 6)
  // Leaves that stand off it on both sides, and a ribbon below.
  for (let i = 1; i < 22; i++) for (const d of [-1, 1]) { const a = at(i * 2, 0.155 + d * 0.012), b = at(i * 2 + (i < 11 ? 1.6 : -1.6), 0.155 + d * 0.058); s.tube([a, b], [0.016, 0.004], WREATH, 4) }
  for (const d of [-1, 1]) s.tube([[0, 0.985, HALF + 0.04], [d * 0.05, 0.93, HALF + 0.03], [d * 0.035, 0.87, HALF + 0.02], [d * 0.075, 0.82, HALF + 0.012]], [0.018, 0.016, 0.014, 0.006], WREATH, 5)
}
/** Between the two of a pair: a step, and a low bench as long as the gap, rolled up at both ends. */
function between(s: Shape, long: number) {
  const l = long / 2 - HALF, foot = long / 2 - FOOT
  s.box(-foot, -0.3, -0.5, foot, 0.12, 0.62, BLOCK, 'lrb').box(-l + 0.5, 0.12, -0.17, l - 0.5, 0.38, 0.2, BENCH, 'lrtb').box(-l + 0.42, 0.38, -0.27, l - 0.42, 0.49, 0.3, BENCH)
  for (const d of [-1, 1]) s.box(d < 0 ? -l : l - 0.5, 0.12, -0.24, d < 0 ? -l + 0.5 : l, 0.38, 0.27, BENCH, 'tb').tube([[d * (l - 0.33), 0.55, -0.27], [d * (l - 0.33), 0.55, 0.3]], 0.13, BENCH, 14)
  for (const d of [-1, 1]) for (const [w, way] of [[-0.27, -1], [0.3, 1]]) s.flat(Array.from({ length: 14 }, (_, i): P3 => { const a = (i / 14) * Math.PI * 2 * way; return [d * (l - 0.33) + Math.cos(a) * 0.13, 0.55 + Math.sin(a) * 0.13, w] }), BENCH)
}
const corners = ({ x, z, turn }: { x: number; z: number; turn: number }, u: number, w: number): Spot[] => ([[-u, -w], [u, -w], [u, w], [-u, w]] as Spot[]).map(([a, b]) => turned({ x, z, turn }, a, b))
/** The middle of each pair, how far its two stand apart, and which way they look. */
const middles = ROWS.flatMap(({ w, turn }) => PAIRS.map(([a, b]) => ({ u: (a + b) / 2, w, long: b - a, turn })))

export const kings: Thing = {
  name: 'kings',
  holes: [], lamps: [],
  posts: [...KINGS.flatMap((k) => fence(corners(k, FOOT - 0.25, FOOT - 0.25), 0.35, true)), ...middles.flatMap(({ u, w, long }) => fence([turned(ORIGIN, u - long / 2, w), turned(ORIGIN, u + long / 2, w)], 0.45))],
  room: [...KINGS.map(({ x, z }) => ({ x, z, r: 1.6 })), ...middles.map(({ u, w }) => { const [x, z] = turned(ORIGIN, u, w); return { x, z, r: 2 } })],
  seats: (ground) => middles.flatMap(({ u, w, long, turn }) => row(ground, u, w + (turn ? -0.05 : 0.05), turn, long - 2 * HALF - 1.3, 0.49)),
  build(s, ground) {
    for (const { x, z, turn } of KINGS) { s.stand(x, ground(x, z), z, turn); block(s) }
    for (const { u, w, long, turn } of middles) { const [x, z] = turned(ORIGIN, u, w); s.stand(x, ground(x, z), z, ORIGIN.turn + turn); between(s, long) }
    s.stand(0, 0, 0)
  },
  figures: (ground) => KINGS.map(({ x, z, turn, who }): Figure => ({ name: `king_${who}` as Figure['name'], x, y: ground(x, z) + HIGH + 0.02, z, turn, of: 'weathered' })),
}
