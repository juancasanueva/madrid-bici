/** Water in the garden: a low round basin of granite with a small jet in the middle of every square, the oval pond before the pavilion with Linnaeus on his pillar, the long tank behind it. */
import { small } from '../../core/small'
import { grown, lid, oblong, run } from '../espana/mould'
import type { Jet } from '../jets'
import { paint, type P3, type Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { write } from '../strokes'
import { at, axes, leaning, WALLS } from './places'
import { END, fine, GRANITE, INK, IRON, LEAD, on, SMOOTH, WEST, WORN, type Garden, type Ground } from './plan'

const POOL = paint([0.02, 0.038, 0.03], 'water', { rough: 0.07 })
/** A basin: how wide at its lip, how high, how high the water stands in it. */
export const BOWL = { r: 1.24, high: 0.74, water: 0.6 } as const
const FORM: Spot[] = [[0.98, -0.35], [0.98, 0.05], [0.9, 0.09], [0.91, 0.15], [1.05, 0.27], [1.17, 0.42], [1.19, 0.53], [1.13, 0.59], [1.2, 0.62], [BOWL.r, 0.66], [BOWL.r, 0.71], [1.2, BOWL.high], [1.03, BOWL.high], [1, 0.71], [0.99, 0.5]]

function basin(s: Shape) {
  const n = fine(30); s.lathe(FORM, n, SMOOTH)
  s.flat(Array.from({ length: n }, (_, i): P3 => { const a = -(i / n) * Math.PI * 2; return [Math.cos(a), BOWL.water, Math.sin(a)] }), POOL)
  s.lathe([[0.09, 0.3], [0.09, 0.62], [0.05, 0.66], [0.035, 0.78], [0.015, 0.8], [0, 0.8]], 8, LEAD)
}
export const basins = ({ basins: all }: Garden): Thing => {
  const here = all.filter(([, z]) => z < END)
  return {
    name: 'basins of the botanical garden', until: 130, holes: [], lamps: [], posts: here.map(([x, z]) => ({ x, z, r: BOWL.r - 0.05 })), room: here.map(([x, z]) => ({ x, z, r: 2.4 })),
    build(s, ground) { for (const [x, z] of here) { s.stand(x, ground(x, z), z); basin(s) } s.stand(0, 0, 0) },
    jets: (ground) => here.map(([x, z], i) => { const y = ground(x, z), a = i * 2.4; return { x, z, jets: [{ a: [x, y + 0.8, z], b: [x + Math.cos(a) * 0.16, y + BOWL.water, z + Math.sin(a) * 0.16], top: 0.34, share: 0.55, fine: true }] as Jet[] } }),
  }
}

/** Where Linnaeus stands: at the edge of his pond, on the way from the royal gate. */
export const LINNAEUS = { u: 106.9, w: -1.5, high: 3.42 } as const
/** Against the clock as seen from above, as mouldings want it. */
const round = (line: Spot[]): Spot[] => { let a = 0; line.forEach(([x, z], i) => { const [p, q] = line[(i + 1) % line.length]; a += x * q - p * z }); return a > 0 ? line.slice().reverse() : line }
const middle = (line: Spot[]): Spot => [line.reduce((s, p) => s + p[0], 0) / line.length, line.reduce((s, p) => s + p[1], 0) / line.length]
export const inside = ({ ponds }: Garden) => ponds.map(round).filter((p) => middle(p)[1] < END - 5)
/** The tank of the old water wheel, an oblong as long as a house, lies cut into the slope behind the pavilion. */
const tank = (line: Spot[]) => line.length < 7
/** Its corners in the axes of the garden, and how far the walk reaches that runs along its western side. */
const box = (line: Spot[]) => { const all = line.map(([x, z]) => axes(x, z)), us = all.map((p) => p[0]), ws = all.map((p) => p[1]); return { u0: Math.min(...us), u1: Math.max(...us), w0: Math.min(...ws), w1: Math.max(...ws) } }
const WALK = 2.1
const around = (line: Spot[]): Spot[] => { const { u0, u1, w0, w1 } = box(line); return [at(u0 - WALK + 0.2, w1 + 0.2), at(u1 + 0.3, w1 + 0.2), at(u1 + 0.3, w0 - 0.2), at(u0 - WALK + 0.2, w0 - 0.2)] }
function cistern(s: Shape, line: Spot[], ground: Ground) {
  const { u0, u1, w0, w1 } = box(line), [uc, wc] = [(u0 + u1) / 2, (w0 + w1) / 2], water = ground(...at(uc, wc)), h = (u: number, w: number) => ground(...at(u, w)), a0 = u0 - uc, a1 = u1 - uc, half = (w1 - w0) / 2, brim = water + 0.5, low = Math.min(h(u0 - WALK - 1, w0), h(u0 - WALK - 1, wc), h(u0 - WALK - 1, w1)) - 0.8, high = Math.max(...[w0, wc, w1].map((w) => h(u1 + 1.1, w))) + 0.14, deep = water - 0.6
  on(s, uc, wc, 0)
  // To the pavilion a wall one can walk on, with a parapet at the water.
  s.box(a0 - WALK, low, -half - 0.5, a0, brim - 0.2, half + 0.5, GRANITE, 'b').box(a0 - WALK - 0.08, brim - 0.32, -half - 0.58, a0 - WALK + 0.3, brim - 0.14, half + 0.58, SMOOTH).box(a0 - 0.42, brim - 0.2, -half - 0.5, a0, brim, half + 0.5, SMOOTH, 'b'); s.flat([[a0 - 0.001, deep, half], [a0 - 0.001, deep, -half], [a0 - 0.001, brim, -half], [a0 - 0.001, brim, half]].map(([a, v, b]): P3 => [a + 0.002, v, b]), WORN)
  // To the hill a high one, iron on it; at both ends walls that step up from one to the other.
  s.box(a1, deep, -half - 0.5, a1 + 0.5, high, half + 0.5, WORN, 'b').box(a1 - 0.05, high, -half - 0.55, a1 + 0.56, high + 0.12, half + 0.55, SMOOTH, 'b')
  for (const e of [-1, 1]) { const steps = 4; for (let i = 0; i < steps; i++) { const p = a0 + ((a1 - a0) * i) / steps, q = a0 + ((a1 - a0) * (i + 1)) / steps, v = brim + ((high - brim) * (i + 0.6)) / steps, [b0, b1] = [Math.min(e * half, e * (half + 0.5)), Math.max(e * half, e * (half + 0.5))]; s.box(p, deep, b0, q, v, b1, WORN, 'b').box(p - 0.03, v, b0 - 0.05, q + 0.03, v + 0.1, b1 + 0.05, SMOOTH, 'b') } }
  const rail = (v: number, r: number) => s.box(a1 + 0.25 - r, high + v - r, -half - 0.3, a1 + 0.25 + r, high + v + r, half + 0.3, IRON); rail(1.02, 0.025); rail(0.24, 0.012)
  const n = Math.round((2 * half + 0.6) / (small ? 0.3 : 0.14)); for (let i = 0; i <= n; i++) { const b = -half - 0.3 + ((2 * half + 0.6) * i) / n, k = i % 12 ? 0.008 : 0.02; s.box(a1 + 0.25 - k, high + 0.12, b - k, a1 + 0.25 + k, high + 1.02, b + k, IRON, 'tb') }
  // The mouth it is filled from.
  s.box(a1 - 0.35, water + 0.75, -0.18, a1, water + 0.95, 0.18, SMOOTH, 'r')
}
function pillar(s: Shape, y: number) {
  on(s, LINNAEUS.u, LINNAEUS.w, y, WEST)
  const step = (half: number, v0: number, form: Spot[]) => { const line = oblong(-half, half, -half, half); run(s, line, form.map(([o, v]) => [o, v0 + v]), SMOOTH); lid(s, grown(line, form[form.length - 1][0]), v0 + form[form.length - 1][1], SMOOTH) }
  step(0.72, 0, [[0, -0.6], [0, 0.3], [-0.03, 0.33]]); step(0.52, 0.33, [[0, 0], [0, 0.42], [-0.02, 0.5], [-0.09, 0.56]])
  // The shaft grows a little narrower; fields with letters, a head that stands out.
  const foot = 0.89, top = 2.86, a = oblong(-0.4, 0.4, -0.4, 0.4); run(s, a, [[0, foot], [-0.045, top]], GRANITE)
  run(s, a, [[-0.045, top], [0, top + 0.03], [0, top + 0.09], [0.08, top + 0.18], [0.12, top + 0.2], [0.12, top + 0.29], [0.02, top + 0.33]], SMOOTH); lid(s, grown(a, 0.02), top + 0.33, SMOOTH)
  s.box(-0.26, LINNAEUS.high - 0.25, -0.26, 0.26, LINNAEUS.high, 0.26, SMOOTH, 'b')
  ;['LINNEO', 'PLANTAE', 'SVECICAE', 'SPECIES', 'PLANTARVM'].forEach((text, i) => write(s, text, 0, 2.5 - i * 0.24, 0.392 - (2.5 - i * 0.24 - foot) * 0.0229, i ? 0.085 : 0.13, 0.017, INK, 0.006))
}
export const ponds = (garden: Garden): Thing => {
  const all = inside(garden), [x, z] = at(LINNAEUS.u, LINNAEUS.w)
  return {
    name: 'ponds of the botanical garden', holes: [], lamps: [], shut: all, room: [{ x, z, r: 1.4 }],
    posts: [{ x, z, r: 0.85 }, ...all.flatMap((line) => fence(tank(line) ? around(line) : line, 0.45, true))],
    build(s, ground) {
      for (const line of all) {
        if (tank(line)) { cistern(s, line, ground); continue }
        // A rim of granite that follows the lawn about it.
        s.stand(0, 0, 0); const [cx, cz] = middle(line), lift = (x: number, z: number) => { const l = Math.hypot(x - cx, z - cz) || 1; return ground(x + ((x - cx) / l) * 1.2, z + ((z - cz) / l) * 1.2) }
        run(s, line, [[0.52, -0.6], [0.52, 0.06], [0.47, 0.11], [0.03, 0.11], [0, 0.07], [0, -2]], SMOOTH, true, lift)
      }
      pillar(s, ground(...at(LINNAEUS.u - 1.4, LINNAEUS.w))); s.stand(0, 0, 0)
    },
    figures: (ground) => [{ name: 'linneo', x, y: ground(...at(LINNAEUS.u - 1.4, LINNAEUS.w)) + LINNAEUS.high, z, turn: -0.15 + WEST, of: 'verdigris' }],
  }
}

/** The four botanists that stand at the foot of the first wall and look down the garden: w, which of the two figures, which name. */
export const SAGES = [[-92.9, 'sabio_a', 'QUER'], [-20.3, 'sabio_b', 'CLEMENTE'], [19.8, 'sabio_b', 'LAGASCA'], [92.6, 'sabio_a', 'CAVANILLES']] as const
const PLINTH = { v: WALLS[0].v - 1.56, half: 0.5, high: 1.72 } as const
export const statues: Thing = {
  name: 'statues of the botanical garden', holes: [], lamps: [], room: [],
  posts: SAGES.map(([w]) => leaning(PLINTH.v, w)).map(([x, z]) => ({ x, z, r: 0.72 })),
  build(s, ground) {
    for (const [w, , name] of SAGES) {
      const [u, q] = axes(...leaning(PLINTH.v, w)), y = ground(...leaning(PLINTH.v, w)), { half, high } = PLINTH; on(s, u, q, y, WEST)
      const line = oblong(-half, half, -half, half); run(s, line, [[0.16, -0.5], [0.16, 0.16], [0.12, 0.2], [0.05, 0.24], [0, 0.32], [0, high - 0.3], [0.03, high - 0.27], [0.03, high - 0.22], [0.1, high - 0.12], [0.12, high - 0.1], [0.12, high - 0.02], [0.1, high]], GRANITE); lid(s, grown(line, 0.1), high, SMOOTH)
      write(s, name, 0, 1.0, half + 0.004, 0.13, 0.024, INK, 0.006)
    }
    s.stand(0, 0, 0)
  },
  figures: (ground) => SAGES.map(([w, name]) => { const [x, z] = leaning(PLINTH.v, w); return { name, x, y: ground(x, z) + PLINTH.high + 0.077 * 1.12, z, turn: -0.15 + WEST, of: 'weathered' as const } }),
}
