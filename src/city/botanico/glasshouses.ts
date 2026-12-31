/** Houses of glass for plants that would freeze in Madrid: the old one of iron, warm and full of palms, and the long one beside it for deserts, for the woods of the south and for the tropics. And, plainly, the houses at the edge of the garden in which its people work. */
import { small } from '../../core/small'
import { lid, run } from '../espana/mould'
import { clipped, column, drum, LAUREL, leaf } from '../leafy'
import { lit } from '../mayor/arcades'
import { DARK as DIM, glazed, LIVELY } from '../oriente/opera/plan'
import { palm } from '../palm'
import { paint, type P3, type Paint, type Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { GRANITE, on, placed, SMOOTH, WORN, type Ground } from './plan'
import { ridge, slope } from './tiles'

const FRAME = paint([0.4, 0.44, 0.39], 'plain', { rough: 0.5 }), STEEL = paint([0.3, 0.32, 0.33], 'plain', { rough: 0.4, metal: 0.45 }), PLASTER = lit(paint([0.53, 0.45, 0.31], 'plain', { rough: 0.9 })), WHITE = lit(paint([0.58, 0.56, 0.51], 'plain', { rough: 0.85 })), PLATE = lit(paint([0.24, 0.23, 0.215], 'stone', { rough: 0.85 })), CLAY = lit(paint([0.31, 0.135, 0.085], 'brick', { rough: 0.9 }))
const SOIL = paint([0.05, 0.036, 0.024], 'plain', { rough: 1 }), TUBE = paint([1, 0.82, 0.58], 'lamp', { glow: 1.5 }), GRAVEL = paint([0.2, 0.18, 0.15], 'plain', { rough: 1 }), SKY = paint([0.1, 0.14, 0.16], 'plain', { rough: 0.12, metal: 0.4 })
const TROPIC = [leaf([0.05, 0.12, 0.026], 0.9), leaf([0.075, 0.15, 0.03], 0.9), LAUREL, leaf([0.13, 0.16, 0.035], 0.8), leaf([0.11, 0.045, 0.03], 0.6)], CACTUS = leaf([0.1, 0.15, 0.085], 0.2, 1)

/** A house of glass: the middle of its front, how it is turned, half as long as it is, how deep the glass reaches; how high its sill, its eaves, where its ridge lies and how high, how high its back; how far its rafters stand apart. */
interface House { u: number; w: number; turn: number; half: number; deep: number; sill: number; eaves: number; ridge: readonly [number, number]; back: number; gap: number; of: Paint; walls: readonly number[] }
export const PALMS: House = { u: 154.4, w: -84.25, turn: 0.4464, half: 10.3, deep: 10.8, sill: 0.85, eaves: 2.75, ridge: [-5.4, 5.6], back: 3.1, gap: 0.76, of: FRAME, walls: [] }
export const LONG: House = { u: 115.6, w: -102.55, turn: 0.4534, half: 26.3, deep: 8.3, sill: 0.6, eaves: 2.9, ridge: [-8.3, 5.35], back: 5.35, gap: 1.17, of: STEEL, walls: [-9, 8.5, 20] }
const p = (h: House, a: number, b: number): Spot => placed(h.u, h.w, h.turn, a, b)

/** Its ribs and bars; gives back its panes. */
function shell(s: Shape, h: House, foot: number): P3[][] {
  const { half, deep, sill, eaves, ridge: [rb, rv], back, of } = h, n = Math.round((2 * half) / (small ? h.gap * 2 : h.gap)), panes: P3[][] = [], far = rb > -deep + 0.1, put = (...q: P3[]) => panes.push(q.map((c) => s.place(c)))
  /** How high the glass lies over a place that deep in the house. */
  const over = (b: number) => (b >= rb ? eaves + ((rv - eaves) * b) / rb : rv + ((back - rv) * (b - rb)) / (-deep - rb))
  s.box(-half, foot, -0.3, half, sill, 0, GRANITE, 'kb').box(-half - 0.03, sill - 0.08, -0.32, half + 0.03, sill, 0.05, SMOOTH, 'b')
  for (const e of [-1, 1]) { const [x0, x1] = [Math.min(e * half, e * (half - 0.3)), Math.max(e * half, e * (half - 0.3))]; s.box(x0, foot, -deep, x1, sill, -0.3, GRANITE, 'b') }
  // Rafters from the sill over the eaves to the ridge, and down behind it.
  for (let i = 0; i <= n; i++) {
    const a = -half + (2 * half * i) / n, k = i % 4 ? 0.035 : 0.07; s.box(a - k / 2, sill, -0.05, a + k / 2, eaves, 0.03, of, 'b'); s.bar([a, eaves, 0], [a, rv, rb], k, 0.08, of, [0, 1, 0]); if (far) s.bar([a, rv, rb], [a, back, -deep], k, 0.08, of, [0, 1, 0])
  }
  for (const t of small ? [0, 1] : [0, 0.33, 0.66, 1]) { s.bar([-half, eaves + (rv - eaves) * t, rb * t], [half, eaves + (rv - eaves) * t, rb * t], 0.07, 0.1, of); if (far) s.bar([-half, rv + (back - rv) * t, rb + (-deep - rb) * t], [half, rv + (back - rv) * t, rb + (-deep - rb) * t], 0.07, 0.1, of) }
  s.box(-half, sill, -0.05, half, sill + 0.08, 0.05, of, 'b').box(-half, sill + (eaves - sill) * 0.55, -0.03, half, sill + (eaves - sill) * 0.55 + 0.05, 0.035, of)
  put([-half, sill, 0], [half, sill, 0], [half, eaves, 0], [-half, eaves, 0]); put([-half, eaves, 0], [half, eaves, 0], [half, rv, rb], [-half, rv, rb]); if (far) put([half, back, -deep], [-half, back, -deep], [-half, rv, rb], [half, rv, rb])
  // Both ends, and walls of glass from one climate to the next.
  for (const a of [-half, ...h.walls, half]) {
    const m = Math.round(deep / 1.1); for (let i = 0; i <= m; i++) { const b = (-deep * i) / m; s.box(a - 0.025, sill, b - 0.03, a + 0.025, over(b), b + 0.03, of, 'tb') } s.box(a - 0.03, eaves - 0.05, -deep, a + 0.03, eaves + 0.03, 0, of)
    if (Math.abs(a) === half) { const line: P3[] = [[a, sill, 0], [a, sill, -deep], [a, back, -deep], ...(far ? [[a, rv, rb] as P3] : []), [a, eaves, 0]]; put(...(a > 0 ? line : line.reverse())) }
  }
  return panes
}
/** The first room of the long house is a desert. */
const DRY = (a: number) => a < LONG.walls[0]
const some = (i: number, k: number) => { const v = Math.sin(i * 91.7 + k * 47.3) * 4375.5; return v - Math.floor(v) }
/** Beds in two rows with a walk between them; what stands in them. */
const BEDS = (h: House) => [[-0.5, -h.deep * 0.36], [-h.deep * 0.56, -h.deep + 0.35]] as const
function floor(s: Shape, h: House) {
  s.flat([[-h.half + 0.2, 0.02, 0], [h.half - 0.2, 0.02, 0], [h.half - 0.2, 0.02, -h.deep], [-h.half + 0.2, 0.02, -h.deep]], WORN)
  for (const [b1, b0] of BEDS(h)) s.box(-h.half + 0.5, 0, b0, h.half - 0.5, 0.42, b1, SMOOTH, 'tb').flat([[-h.half + 0.5, 0.36, b1], [h.half - 0.5, 0.36, b1], [h.half - 0.5, 0.36, b0], [-h.half + 0.5, 0.36, b0]], SOIL)
}
/** Lamps like tubes under the ridge, lit in the evening. */
const tubes = (s: Shape, h: House, v: number, b: number) => { const n = Math.round(h.half / 2.2); for (let i = 0; i < n; i++) { const a = -h.half + ((i + 0.5) * 2 * h.half) / n; s.box(a - 0.6, v, b - 0.035, a + 0.6, v + 0.05, b + 0.035, TUBE).box(a - 0.65, v + 0.05, b - 0.06, a + 0.65, v + 0.09, b + 0.06, h.of, 'b') } }
const light = (h: House, a: number) => { const [x, z] = p(h, a, -h.deep / 2); return { x, z, high: 3, power: 0.6, tone: [1, 0.82, 0.55] as [number, number, number], reach: 15 } }

/** So many plants in a bed, or fewer on a phone. */
function plants(s: Shape, h: House, y: number, desert: (a: number) => boolean) {
  const step = small ? 1.6 : 0.95
  BEDS(h).forEach(([b1, b0], row) => {
    const n = Math.round((2 * h.half - 1.6) / step)
    for (let i = 0; i < n; i++) {
      const a = -h.half + 0.8 + (i + some(i, row)) * step, b = b0 + 0.45 + some(i, row + 3) * (b1 - b0 - 0.9), [x, z] = p(h, a, b), k = some(i, row + 7), low = y + 0.34, room = Math.min(h.eaves + (h.ridge[1] - h.eaves) * Math.min(b / h.ridge[0], 1), h.ridge[1]) - 0.9
      if (desert(a)) { if (i % 4 < 3) clipped(s, x, z, low, column(0.1 + k * 0.07, Math.min(0.9 + k * 2.6, room)), CACTUS, { n: 7 }); else clipped(s, x, z, low, drum(0.28 + k * 0.14, 0.34 + k * 0.2), CACTUS, { n: 9 }) }
      else { const high = Math.min(0.5 + some(i, row + 11) ** 2 * 2.6, room), r = 0.28 + k * 0.3; clipped(s, x, z, low, [[r * 0.4, 0], [r * 0.9, high * 0.22], [r * 0.75, high * 0.45], [r, high * 0.66], [r * 0.62, high * 0.86], [0.01, high]], TROPIC[(i * 3 + row) % TROPIC.length], { n: small ? 6 : 9, deep: 0.8 + some(i, 5) * 0.4 }) }
    }
  })
}

const BLADE = [[0.06, 0.15, 0.035], [0.09, 0.19, 0.045], [0.05, 0.125, 0.04], [0.13, 0.2, 0.05]].map((c) => paint(c, 'plain', { rough: 0.45 }))
/** Long leaves that bend over from one foot, as bananas and their kin have them. */
function blades(s: Shape, h: House, y: number, desert: (a: number) => boolean) {
  const n = Math.round((2 * h.half) / (small ? 2.4 : 1.25))
  for (let i = 0; i < n; i++) {
    const a = -h.half + 0.9 + ((i + some(i, 21) * 0.7) * (2 * h.half - 1.8)) / n; if (desert(a) && i % 3) continue
    const [b1, b0] = BEDS(h)[i % 2], b = b0 + 0.5 + some(i, 23) * (b1 - b0 - 1), [x, z] = p(h, a, b), long = desert(a) ? 0.6 : 0.9 + some(i, 25) * 1.1, many = small ? 6 : 10, what = BLADE[i % 4]; s.stand(x, y + 0.36, z, i * 1.3)
    for (let k = 0; k < many; k++) {
      const t = (k / many) * Math.PI * 2 + some(i, k), lift = desert(a) ? 0.75 : 1.05 + some(k, i) * 0.35, wide = desert(a) ? 0.035 : 0.07 + 0.08 * long, c = Math.cos(t), d = Math.sin(t), q = (r: number, v: number, e: number): P3 => [c * r - d * e * wide, v, d * r + c * e * wide]
      const rise = Math.sin(lift) * long, out = Math.cos(lift) * long, bow = [[0.02, 0, 0.25], [out * 0.6, rise * 0.62, 1], [out * 1.15, rise * 0.92, 0.9], [out * 1.7, rise * 0.86, 0]] as const
      for (let j = 0; j + 1 < bow.length; j++) { const [r0, v0, e0] = bow[j], [r1, v1, e1] = bow[j + 1]; s.flat(e1 ? [q(r0, v0, -e0), q(r0, v0, e0), q(r1, v1, e1), q(r1, v1, -e1)] : [q(r0, v0, -e0), q(r0, v0, e0), q(r1, v1, 0)], what, true) }
    }
  }
}

export const palms: Thing = {
  name: 'old glasshouse', holes: [], posts: [], room: [], closed: true, lamps: [-5, 5].map((a) => light(PALMS, a)),
  build(s, ground) {
    const h = PALMS, y = ground(...p(h, 0, 1.2)), foot = Math.min(...[-h.half, 0, h.half].map((a) => ground(...p(h, a, 1)))) - y - 0.6, wall = -h.deep
    on(s, h.u, h.w, y, h.turn); const panes = shell(s, h, foot); floor(s, h); tubes(s, h, 4.4, h.ridge[0])
    // A back of plaster, higher ground behind it; a box of shutters along the ridge.
    s.box(-h.half, foot, wall - 0.4, h.half, h.back + 0.1, wall, PLASTER, 'b').box(-h.half - 0.05, h.back + 0.1, wall - 0.5, h.half + 0.05, h.back + 0.24, wall + 0.1, SMOOTH, 'b'); const [rb, rv] = h.ridge; for (let i = 0; i < 9; i++) { const a = -h.half + 1.2 + (i * (2 * h.half - 2.4)) / 8; s.box(a - 0.9, rv - 0.05, rb - 0.45, a + 0.9, rv + 0.34, rb + 0.45, FRAME, 'b').flat([[a - 0.8, rv + 0.35, rb + 0.4], [a + 0.8, rv + 0.35, rb + 0.4], [a + 0.8, rv + 0.35, rb - 0.4], [a - 0.8, rv + 0.35, rb - 0.4]], SKY) }
    // Palms up to the glass.
    for (const [i, a] of [-7.6, -3.4, 1.2, 4.9, 8.2].entries()) { const b = i % 2 ? -7.4 : -3.1, [x, z] = p(h, a, b); s.stand(x, y + 0.3, z, i * 1.9); palm(s, 1.7 + (i % 3) * 0.55, i * 5 + 4, 1.2) }
    blades(s, h, y, () => false)
    s.stand(0, 0, 0); return panes
  },
  leafy(s, ground) { plants(s, PALMS, ground(...p(PALMS, 0, 1.2)), () => false) },
}
export const long: Thing = {
  name: 'long glasshouse', holes: [], posts: [], room: [], closed: true, lamps: [-18, 0, 14, 23].map((a) => light(LONG, a)),
  build(s, ground) {
    const h = LONG, y = ground(...p(h, 0, 1.2)), foot = Math.min(...[-h.half, 0, h.half].map((a) => ground(...p(h, a, 1)))) - y - 0.6, end = h.half + 5, wall = -h.deep
    on(s, h.u, h.w, y, h.turn); const panes = shell(s, h, foot); floor(s, h); tubes(s, h, 4.1, -5.6)
    // Behind it the passage, of concrete, with a door at its open end.
    s.box(-h.half, foot, wall - 3.9, end, 5.5, wall, WHITE, 'b').box(-h.half - 0.06, 5.5, wall - 3.96, end + 0.06, 5.72, wall + 0.06, STEEL, 'b'); glazed(s, [h.half + 1.2, h.half + 3.4, 0.05, 2.5], wall + 0.01, DIM, 2, [0.85], 0.06, STEEL)
    for (const [i, a] of [-6, -2, 3, 11, 16].entries()) { const b = i % 2 ? -6.4 : -2.1, [x, z] = p(h, a, b); s.stand(x, y + 0.3, z, i * 2.3); palm(s, 1 + (i % 2) * 0.8, i * 7 + 1, 1) }
    blades(s, h, y, DRY)
    s.stand(0, 0, 0); return panes
  },
  leafy(s, ground) { plants(s, LONG, ground(...p(LONG, 0, 1.2)), DRY) },
}

/** The houses of those who work here, seen from the walks over hedges only: their outlines along the front from left to right, then round. */
const OFFICES: Spot[] = [[21.6, -153.5], [30.8, -145.7], [32.4, -147.9], [43.7, -139.6], [49.7, -136.2], [56.9, -136.5], [56.7, -147.7], [54, -149.2], [52.5, -152.2], [43.8, -147.7], [40.1, -150.6], [37.8, -147.9], [25.2, -158.1]]
const NURSERY: Spot[] = [[56.6, -133.7], [67.1, -128.5], [71.2, -137.2], [60.8, -142.4]], SCHOOL: Spot[] = [[157.9, 134.8], [171, 136.4], [173.5, 114.5], [178.7, 115.2], [181, 96.7], [167.4, 95.1], [162.8, 97.6]]
/** Windows along every side of a house that is long enough. */
function rows(s: Shape, line: Spot[], y: number, v0: number, v1: number, every: number, wide: number, of: Paint) {
  line.forEach(([u, w], i) => {
    const [a, b] = line[(i + 1) % line.length], long = Math.hypot(a - u, b - w), n = Math.floor((long - 1.2) / every); if (n < 1) return
    on(s, (u + a) / 2, (w + b) / 2, y, Math.atan2(b - w, a - u)); for (let k = 0; k < n; k++) { const c = (k + 0.5 - n / 2) * every; s.box(c - wide / 2 - 0.05, v0 - 0.08, 0, c + wide / 2 + 0.05, v0, 0.1, SMOOTH, 'k'); glazed(s, [c - wide / 2, c + wide / 2, v0, v1], 0.01, (k + i) % 3 ? DIM : LIVELY, 2, [0.7], 0.05, of) }
  })
}
export const houses: Thing = {
  name: 'offices of the botanical garden', holes: [], posts: [], room: [], lamps: [],
  build(s, ground: Ground) {
    const low = (line: Spot[]) => line.map(([u, w]) => ground(...placed(u, w, 0, 0, 0)))
    { const h = low(OFFICES), y = Math.max(...h.filter((v) => v < -5)); on(s, 0, 0, y); run(s, OFFICES, [[0, -2], [0, 3.4]], PLATE); run(s, OFFICES, [[0.12, 3.3], [0.12, 3.75], [-0.2, 3.75], [-0.2, 3.5]], STEEL); lid(s, OFFICES, 3.5, GRAVEL); rows(s, OFFICES, y, 0.9, 2.7, 2.4, 1.7, STEEL) }
    { const h = low(NURSERY), y = Math.max(...h); on(s, 0, 0, y); run(s, NURSERY, [[0, -1.6], [0, 0.7]], WHITE); run(s, NURSERY, [[-0.03, 0.7], [-0.03, 2.5]], SKY); run(s, NURSERY, [[0.05, 2.4], [0.05, 2.62], [-0.1, 2.62]], FRAME); lid(s, NURSERY, 2.58, SKY); const m = (i: number, j: number, t: number): P3 => [NURSERY[i][0] + (NURSERY[j][0] - NURSERY[i][0]) * t, 2.62, NURSERY[i][1] + (NURSERY[j][1] - NURSERY[i][1]) * t]; on(s, 0, 0, y); for (let k = 1; k < 9; k++) s.bar(m(0, 1, k / 9), m(3, 2, k / 9), 0.06, 0.08, FRAME); for (let k = 1; k < 4; k++) s.bar(m(0, 3, k / 4), m(1, 2, k / 4), 0.12, 0.1, FRAME); rows(s, NURSERY, y, 0.75, 2.4, 1.3, 1.2, FRAME) }
    { const y = Math.max(...low(SCHOOL).filter((v) => v < 1.2)); on(s, 0, 0, y); run(s, SCHOOL, [[0, -4], [0, 4.6]], CLAY); run(s, SCHOOL, [[0.06, 4.5], [0.06, 5.1], [-0.25, 5.1], [-0.25, 4.8]], SMOOTH); lid(s, SCHOOL, 4.8, GRAVEL); rows(s, SCHOOL, y, 2.1, 3.9, 2.8, 1.5, STEEL) }
    // The old house in the yard, two gables side by side under tiles.
    const y = ground(...placed(76.5, -128, 0, 0, 0)) + 0.6, wide = 13, deep = 30, turn = 0.118; on(s, 77.9 + (wide / 2) * Math.cos(turn), -127.6 + (wide / 2) * Math.sin(turn), y, turn)
    const line: Spot[] = [[-wide / 2, 0], [wide / 2, 0], [wide / 2, -deep], [-wide / 2, -deep]], top = 4.4, tip = 6.3; run(s, line, [[0, -2.4], [0, top]], PLASTER)
    for (const e of [-1, 1]) { const m = (e * wide) / 4, h = wide / 4; s.flat([[m - h, top, 0], [m + h, top, 0], [m, tip, 0]], PLASTER).flat([[m + h, top, -deep], [m - h, top, -deep], [m, tip, -deep]], PLASTER); slope(s, [m + h + (e > 0 ? 0.35 : 0), top, 0.3], [m + h + (e > 0 ? 0.35 : 0), top, -deep - 0.3], [m, tip, 0.3], [m, tip, -deep - 0.3], e + 3); slope(s, [m - h - (e < 0 ? 0.35 : 0), top, -deep - 0.3], [m - h - (e < 0 ? 0.35 : 0), top, 0.3], [m, tip, -deep - 0.3], [m, tip, 0.3], e + 5); ridge(s, [m, tip, 0.3], [m, tip, -deep - 0.3]); for (const d of [-1.3, 1.3]) glazed(s, [m + d - 0.55, m + d + 0.55, 1, 2.8], 0.02, DIM, 2, [0.7], 0.06, FRAME) }
    s.stand(0, 0, 0)
  },
}
