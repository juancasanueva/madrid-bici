/** The round hall of 1991 at the back of the Senate, on a terrace over the pavement towards the Calle de Bailén: a drum in bands of grey and pink granite on round columns, behind them a glass wall over a frieze, big letters of steel; the low wing that ties it to the old house, the offices with their sheds of glass, the wall of the terrace with its hedge, pole and vents. */
import { small } from '../../core/small'
import { along, quad } from '../cortes/plan'
import { fine } from '../encarnacion/plan'
import { glassy, own } from '../espana/houses/plan'
import { lid, run } from '../espana/mould'
import type { Flag } from '../flag'
import { hedge, LAUREL } from '../leafy'
import { lit } from '../mayor/arcades'
import { reveal } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { letter, write } from '../strokes'
import { fence, type Spot } from '../thing'
import { holed } from '../villa/brickwork'
import { at, CORNER, HALL, LEVEL, ring, TERRACE, WINGS } from './places'
import { BASE, on, STEEL, wall, ZINC } from './plan'

/** The bands of its granite: a high grey one and a low pink one by turns. */
export const PITCH = 0.866, SHARE = 0.68, FLOOR = LEVEL - BASE, FOOT = -12.6
const GREY = lit(paint([0.435, 0.43, 0.415], 'stone', { rough: 0.72 })), PINK = lit(paint([0.47, 0.35, 0.275], 'stone', { rough: 0.74 })), JOINT = paint([0.24, 0.23, 0.215], 'plain', { rough: 0.9 }), EVEN = lit(paint([0.46, 0.45, 0.425], 'plain', { rough: 0.7 })), DARK = paint([0.03, 0.032, 0.034], 'plain', { rough: 0.6 }), GRAVEL = paint([0.33, 0.32, 0.3], 'plain', { rough: 0.95 })
/** The columns: how many, how far out from the middle, how thick; the wall behind them; its glass, the frieze under it. */
export const COLUMNS = { many: 16, far: 24.2, r: 0.5 } as const, INNER = 22.4, GLASS = [-5.37, -2.83] as const, FRIEZE = [-6.08, -5.42] as const, NAME = { deg: 222, foot: 1.42, high: 1.5 } as const
const N = small ? 30 : 60, around = (r: number, from: number = HALL.to, to: number = HALL.from, n = N): Spot[] => Array.from({ length: n + 1 }, (_, i) => ring(from + ((to - from) * i) / n, r))
export const angle = (i: number) => HALL.to - 1.3 - ((HALL.to - HALL.from - 2.6) * i) / (COLUMNS.many - 1)
/** Bands one over the other from v0 to v1 about a line on the plan, thin joints between the blocks. */
function banded(s: Shape, line: Spot[], v0: number, v1: number, closed: boolean, off = 0) {
  const n = Math.round((v1 - v0) / PITCH), h = (v1 - v0) / n
  for (let i = 0; i < n; i++) { const a = v0 + i * h; run(s, line, [[0, a], [0, a + h * (1 - SHARE)]], PINK, closed); run(s, line, [[0, a + h * (1 - SHARE)], [0, a + h]], GREY, closed) }
  if (small) return
  // Every block is a good metre long; the joints of one band stand over the middle of the next.
  const long = line.length - (closed ? 0 : 1); let d = off
  for (let k = 0; k < long; k++) { const [a, b] = [line[k], line[(k + 1) % line.length]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [x, z] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], o = 0.004; for (; d < l; d += 0.62) { const j = Math.round(d / 0.62 + k) % 2, u = a[0] + x * d - z * o, w = a[1] + z * d + x * o; for (let i = 0; i < n; i++) if ((i + j) % 2 === 0) { const v = v0 + i * h; for (const [p, q] of [[v, v + h * (1 - SHARE)], [v + h * (1 - SHARE), v + h]]) s.flat([[u - x * 0.006, p, w - z * 0.006], [u + x * 0.006, p, w + z * 0.006], [u + x * 0.006, q, w + z * 0.006], [u - x * 0.006, q, w - z * 0.006]], JOINT) } } d -= l }
}
/** The same on one straight wall with openings in it, from its left end. */
function striped(s: Shape, l: number, v0: number, v1: number, holes: number[][]) { const n = Math.round((v1 - v0) / PITCH), h = (v1 - v0) / n; for (let i = 0; i < n; i++) { const a = v0 + i * h, m = a + h * (1 - SHARE); holed(s, 0, l, a, m, holes, PINK); holed(s, 0, l, m, a + h, holes, GREY) } }

function drum(s: Shape) {
  on(s, 0, 0); const { r, drum: top, heads } = HALL, arc = around(r), whole: Spot[] = [...arc, CORNER]; banded(s, arc, heads, top, false); banded(s, [arc[N], CORNER, arc[0]], heads, top, false); banded(s, [arc[N], CORNER, arc[0]], FOOT, heads, false)
  run(s, whole, [[0, top], [0.05, top], [0.05, top + 0.12], [-0.55, top + 0.12], [-0.55, top - 0.5]], EVEN)
  // The roof of zinc behind its rim, in slices that rise to the flat side.
  const tip: P3 = [CORNER[0] - 1.6, top + 1.5, CORNER[1]], rim = around(r - 0.5); rim.forEach((a, i) => { const b = rim[i + 1]; if (!b) return; s.flat([[a[0], top - 0.4, a[1]], [b[0], top - 0.4, b[1]], tip], ZINC) }); for (const e of [rim[0], rim[N]]) s.flat([[e[0], top - 0.4, e[1]], tip, [CORNER[0] - 0.5, top - 0.4, CORNER[1]]], ZINC, true)
  // The ceiling before the glass, the columns that carry the drum.
  const inside = around(INNER); arc.forEach((a, i) => { const b = arc[i + 1]; if (b) s.flat([[a[0], heads, a[1]], [b[0], heads, b[1]], [inside[i + 1][0], heads, inside[i + 1][1]], [inside[i][0], heads, inside[i][1]]], EVEN, true) })
  for (let i = 0; i < COLUMNS.many; i++) { const [u, w] = ring(angle(i), COLUMNS.far), q = COLUMNS.r; s.lathe([[q + 0.04, FLOOR - 0.3], [q + 0.04, FLOOR + 0.1], [q, FLOOR + 0.12], [q, heads - 0.1], [q + 0.03, heads - 0.08], [q + 0.03, heads + 0.02]], fine(20), EVEN, u, w); if (!small) for (const v of [-7.6, -5.9, -4.2]) s.lathe([[q + 0.004, v], [q + 0.004, v + 0.012]], 20, JOINT, u, w) }
  // The wall behind them: bands, a frieze with a pattern of keys, glass from post to post.
  banded(s, inside, FLOOR - 0.2, FRIEZE[0], false, 0.3); run(s, inside, [[0, FRIEZE[0]], [0.1, FRIEZE[0]], [0.1, FRIEZE[0] + 0.1], [0.04, FRIEZE[0] + 0.11], [0.04, FRIEZE[1] - 0.1], [0.12, FRIEZE[1] - 0.09], [0.12, FRIEZE[1]], [0, GLASS[0]]], EVEN, false); run(s, inside, [[0, GLASS[1]], [0.05, GLASS[1]], [0.05, heads + 0.02]], EVEN, false)
  if (!small) for (let d = HALL.from + 1; d < HALL.to - 1; d += 1.5) { on(s, ...ring(d + 0.4, INNER + 0.04), Math.PI / 2 - (d * Math.PI) / 180); const v = FRIEZE[0] + 0.17; for (const [a, b, c, e] of [[-0.29, 0, 0.27, 0.32], [-0.05, 0, 0.1, 0.32], [-0.05, 0.29, 0.1, 0.15], [0.05, 0.1, 0.18, 0.32], [0.05, 0.29, 0.27, 0.32]]) s.box(a, v + c, 0, b, v + e, 0.03, EVEN, 'k') }
  on(s, 0, 0); for (let i = 0; i + 1 < COLUMNS.many; i++) glassy(s, around(INNER - 0.12, angle(i), angle(i + 1), small ? 2 : 4), GLASS[0], GLASS[1], 60 + i, STEEL, [])
  // Two doors in the wall, and the name, a hand's breadth before the granite.
  for (const [i, half] of [[4, 0.95], [11, 1.3]] as const) { const d = (angle(i) + angle(i + 1)) / 2, [a, b] = [ring(d + (half / INNER) * 57.3, INNER + 0.03), ring(d - (half / INNER) * 57.3, INNER + 0.03)], l = wall(s, a, b); quad(s, 0, l, FLOOR, FLOOR + 2.4, 0.02, STEEL); s.box(l / 2 - 0.012, FLOOR, 0.02, l / 2 + 0.012, FLOOR + 2.4, 0.03, DARK, 'k') }
  on(s, 0, 0); for (const [o, w2, what] of [[0.2, 0.15, STEEL], [0.12, 0.15, DARK]] as [number, number, Paint][]) letter(s, 'SENADO', NAME.high, w2, what, (u, v) => { const [x, z] = ring(NAME.deg - (u / r) * 57.2958, r + o); return [x, NAME.foot + v, z] }, 0.36)
}
/** The low wing and the offices. */
function wings(s: Shape) {
  const { link, offices } = WINGS, low = [...link.ring].reverse() as Spot[]; on(s, 0, 0); lid(s, low, link.eaves - 0.35, GRAVEL)
  const line = low.map((p, i) => [p, low[(i + 1) % low.length]] as [Spot, Spot]); line.forEach(([a, b], i) => { const l = wall(s, a, b), holes: number[][] = []; if (l > 5 && l < 14) for (let k = 0, n = Math.floor(l / 2.5); k < n; k++) { const c = ((k + 0.5) * l) / n; holes.push([c - 0.85, c + 0.85, -6.5, -5.5]) } striped(s, l, FOOT, link.eaves, holes); s.box(0, link.eaves, -0.4, l, link.eaves + 0.1, 0.04, EVEN, 'b'); quad(s, 0, l, link.eaves - 0.4, link.eaves, -0.4, EVEN); windows(s, holes, 500 + i * 20) })
  const ring_ = offices.ring as Spot[], [a, b, c, d] = ring_, sides: [Spot, Spot][] = [[a, b], [b, c], [c, d], [d, a]]; sides.forEach(([p, q], i) => {
    const l = wall(s, p, q), holes: number[][] = [], n = Math.round(l / 3.6); if (i < 3) for (let k = 0; k < n; k++) for (const v of [-6.4, -2.6, 1.2, 4.8]) { const m = ((k + 0.5) * l) / n; holes.push([m - 0.95, m + 0.95, v, v + 1.5]) }
    striped(s, l, FOOT, offices.eaves, holes); windows(s, holes, 700 + i * 90); s.box(0, offices.eaves, -0.5, l, offices.eaves + 0.14, 0.05, EVEN, 'b'); quad(s, 0, l, offices.eaves - 0.5, offices.eaves, -0.5, EVEN)
  })
  on(s, 0, 0); lid(s, [a, b, c, d], offices.eaves - 0.35, GRAVEL)
  // Sheds of glass in rows on the roof.
  const mix = (p: Spot, q: Spot, t: number): Spot => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], rows = 6, v = offices.eaves - 0.3; for (let i = 0; i < rows; i++) { const [t0, t1] = [(i + 0.2) / rows, (i + 0.85) / rows], p = (t: number, k: number, up: number): P3 => { const [u, w] = mix(mix(a, d, t), mix(b, c, t), k); return [u, v + up, w] }; s.flat([p(t0, 0.06, 1.7), p(t0, 0.94, 1.7), p(t1, 0.94, 0), p(t1, 0.06, 0)].reverse(), ZINC, true).flat([p(t0, 0.06, 0), p(t0, 0.94, 0), p(t0, 0.94, 1.7), p(t0, 0.06, 1.7)], STEEL, true); for (const k of [0.06, 0.94]) s.flat([p(t0, k, 0), p(t1, k, 0), p(t0, k, 1.7)], EVEN, true) }
}
/** Panes in a dark frame, deep in the granite. */
function windows(s: Shape, holes: number[][], seed: number) { holes.forEach((h, i) => { reveal(s, h, 0, 0.3, EVEN); const [a, b, c, d] = h; glassy(s, [[a, -0.3], [(a + b) / 2, -0.3], [b, -0.3]], c, d, seed + own(i, 7), DARK, []) }) }

/** The pole on the terrace; vents that look out of it: middle, how wide; the gate beside the old house. */
export const POLE = { at: [8.7, -62.2] as Spot, top: 3.6 } as const, VENTS: [Spot, number][] = [[[15.4, -69.4], 1.6], [[18.4, -76.4], 1.02]], GATE: Spot[] = [[9.6, -57.95], [9.6, -51.4], [10.6, -45.2]], BOLLARDS: Spot[] = Array.from({ length: 6 }, (_, i): Spot => [7.6 + i * 0.12, -56 + i * 1.8])
/** The hedge before the wall of the terrace. */
export const HEDGE: Spot[] = [[4.3, -58.9], [3.9, -61.4], [5, -64.3], [15.2, -78.9], [27.8, -96.8], [36.8, -109.6]].map(([u, w]): Spot => [u - 0.35, w - 0.1])
export const flying: Flag = (() => { const [x, z] = at(...POLE.at), [px, pz] = at(POLE.at[0] + 1, POLE.at[1] - 0.55); return { x, y: BASE + POLE.top - 0.2, z, way: [px - x, pz - z], long: 4.2 } })()
function terrace(s: Shape, ground: (x: number, z: number) => number) {
  on(s, 0, 0); const line = [TERRACE[13], TERRACE[14], ...TERRACE.slice(0, 7)] as Spot[], top = FLOOR + 0.3; run(s, line, [[0, FOOT], [0, -10.95], [-0.05, -10.94], [-0.05, -10.89], [0, -10.88], [0, -10.1], [-0.05, -10.09], [-0.05, -10.04], [0, -10.03], [0, top], [-0.42, top], [-0.42, FLOOR - 0.2]], EVEN, false)
  const l = wall(s, TERRACE[14] as Spot, TERRACE[0] as Spot); write(s, 'SENADO', l / 2, -9.86, 0.03, 0.42, 0.055, STEEL, 0.02, false, 0.36); rails(s)
  for (const [[u, w], r] of VENTS) { on(s, u, w); const n = fine(28), p = (i: number, k: number, v: (c: number) => number): P3 => { const a = (i / n) * Math.PI * 2; return [Math.sin(a) * k, v(Math.sin(a)), Math.cos(a) * k] }, slant = (c: number) => FLOOR + 0.75 + c * 0.3; for (let i = 0; i < n; i++) s.flat([p(i, r, () => FLOOR - 0.2), p(i + 1, r, () => FLOOR - 0.2), p(i + 1, r, slant), p(i, r, slant)], EVEN).flat([p(i, r, slant), p(i + 1, r, slant), p(i + 1, r - 0.16, slant), p(i, r - 0.16, slant)], EVEN); s.flat(Array.from({ length: n }, (_, i) => p(i, r - 0.15, (c) => slant(c) - 0.05)), DARK) }
  on(s, ...POLE.at); s.lathe([[0.3, FLOOR - 0.1], [0.3, FLOOR + 0.12], [0.12, FLOOR + 0.16], [0.07, POLE.top], [0.12, POLE.top + 0.05], [0, POLE.top + 0.2]], fine(10), STEEL)
  for (const p of BOLLARDS) { on(s, ...p, 0, ground(...at(...p))); s.lathe([[0.09, -0.1], [0.09, 0.82], [0.08, 0.86], [0, 0.86]], fine(12), STEEL) }
  // The gate of flat white bars: it slides on a rail across the yard.
  for (let i = 0; i + 1 < GATE.length; i++) { const [a, b] = [GATE[i], GATE[i + 1]], y = Math.min(ground(...at(...a)), ground(...at(...b))), long = wall(s, a, b, y); along(0, long, 0.16, (u) => s.box(u - 0.035, 0.05, -0.012, u + 0.035, 2.2, 0.012, WHITE, 'tb')); for (const v of [0.1, 2.12]) s.box(0, v, -0.03, long, v + 0.09, 0.03, WHITE, ''); for (const u of [0, long]) s.box(u - 0.07, -0.3, -0.07, u + 0.07, 2.4, 0.07, WHITE, 'b') }
}
const WHITE = lit(paint([0.56, 0.56, 0.55], 'plain', { rough: 0.5 }))
/** A rail of steel along the edge of the terrace. */
function rails(s: Shape) { on(s, 0, 0); const [a, b] = [TERRACE[13], TERRACE[14]] as Spot[], v = FLOOR + 0.3, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4)), q = (t: number, up: number): P3 => [a[0] + (b[0] - a[0]) * t + 0.3, v + up, a[1] + (b[1] - a[1]) * t]; for (const h of [0.35, 0.7]) s.bar(q(0, h), q(1, h), 0.04, 0.04, STEEL); for (let k = 0; k <= n; k++) { const [x, y, z] = q(k / n, 0); s.box(x - 0.025, y - 0.1, z - 0.025, x + 0.025, y + 0.7, z + 0.025, STEEL, 'b') } }

/** What wheels and feet keep out of about it. */
export const kept = [...fence(TERRACE.map((p) => at(...(p as Spot))), 0.4, true), ...fence(HEDGE.map((p) => at(...p)), 0.7), ...fence(GATE.map((p) => at(...p)), 0.3), ...BOLLARDS.map((p) => { const [x, z] = at(...p); return { x, z, r: 0.14 } })]
export const green = (s: Shape, ground: (x: number, z: number) => number) => { hedge(s, HEDGE.map((p) => at(...p)), (x, z) => ground(x, z) - 0.04, 1.15, 0.82, LAUREL, { step: small ? 0.9 : 0.45 }) }
export function hall(s: Shape, ground: (x: number, z: number) => number) { drum(s); wings(s); terrace(s, ground); on(s, 0, 0) }
