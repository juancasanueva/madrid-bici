/** The towers of the Palacio de Santa Cruz over its cornice, two old ones on the square and two younger ones at the back, alike but for a few windows; and the roofs of slate, with tiles and glass over the courts within. */
import { small } from '../../core/small'
import { cross } from '../almudena/towers'
import { quad } from '../cortes/plan'
import { run } from '../espana/mould'
import { reveal } from '../oriente/opera/plan'
import { barred } from '../prado/museum/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { cut, octagon, type inside } from '../stand'
import type { Spot } from '../thing'
import { CLAY, holed } from '../villa/brickwork'
import { LEAD, SLATE, ZINC } from '../villa/plan'
import { dormer } from '../villa/spires'
import { BACK, COURTS, HALF, HOUSE, TOWER } from './places'
import { BALL, BRICK, carve, cornice, CROWN, DARK, EAVES, eight, LINE, light, NECK, on, own, PALE, RIDGE, SHADED, sides, SMOOTH, SPIRE, stones, strip, TIP } from './plan'

/** The middle of the right tower; the windows of its storey: foot, head. */
export const MIDDLE: Spot = [HALF - TOWER / 2, -TOWER / 2], WINDOW = [13.95, 17] as const
/** The balls, gilded long ago; the shutters of the lanterns, grey as lead and darker. */
const GILT = paint([0.42, 0.315, 0.16], 'plain', { rough: 0.55, metal: 0.25 }), SHUTTER = paint([0.085, 0.08, 0.078], 'plain', { rough: 0.6 })
/** How the roof swings in from the eaves to the foot of the lantern: half as wide, how much its corners are cut off, how high. */
const SWEEP = [[4.98, 0.04, CROWN[1] + 0.06], [4.4, 0.1, 22.08], [3.86, 0.22, 22.66], [3.38, 0.4, 23.32], [2.97, 0.64, 24.05], [2.62, 0.88, 24.84], [2.32, 1.08, 25.66], [2.1, 1.2, 26.4]] as const
/** Half as wide as the roof is at a height. */
export const swept = (v: number) => { const i = Math.max(1, SWEEP.findIndex((q) => q[2] >= v)), [a, , p] = SWEEP[i - 1], [b, , q] = SWEEP[i]; return a + ((b - a) * (v - p)) / (q - p) }

/** In whose axes a tower stands: those of the old palace, or its own. */
export type Frame = Pick<ReturnType<typeof inside>, 'on' | 'sides' | 'eight'>
const OLD: Frame = { on, sides, eight }
/** Roof, lantern, needle, ball and cross over a square of walls whose cornice lies at CROWN. */
export function spire(s: Shape, [u, w]: Spot, seed: number, { on, eight }: Frame = OLD, half = TOWER / 2) {
  on(s, u, w)
  const wide = half / (TOWER / 2), at = (i: number): P3[] => cut(SWEEP[i][0] * wide, SWEEP[i][1]).map(([x, z]): P3 => [x, SWEEP[i][2], z])
  for (let i = 0; i + 1 < SWEEP.length; i++) { const [low, high] = [at(i), at(i + 1)]; for (let k = 0; k < 8; k++) { const n = (k + 1) % 8; s.flat([low[k], low[n], high[n], high[k]], SLATE); if (!small) s.bar(low[k], high[k], 0.07, 0.05, ZINC) } }
  run(s, cut(half, 0.02), [[0.5, CROWN[1] - 0.02], [0.62, CROWN[1]], [0.63, CROWN[1] + 0.13], [0.45, CROWN[1] + 0.17]], ZINC)
  for (let k = 0; k < 4; k++) { on(s, u, w, (k * Math.PI) / 2); dormer(s, 0, 22.95, swept(22.95) * wide + 0.02, 0.52, 1.6, 1.7, own(seed, k), k === 2 && !small) }
  // The lantern stands on a ledge that swings out under it, clad with slate; over it a second one, on which the needle rises.
  on(s, u, w); const ring = octagon(1.42), n = NECK
  run(s, ring, [[0.62, 26.34], [0.5, 26.42], [0.84, 26.72], [0.86, 26.8]], LEAD); run(s, ring, [[0.86, 26.8], [0.8, n]], SLATE); run(s, ring, [[0.86, n], [0.87, n + 0.07], [0.3, n + 0.2], [0.24, n + 0.32], [0.08, n + 0.42], [0.08, n + 0.56], [0, n + 0.6]], ZINC); run(s, ring, [[0, n + 0.5], [0, 30.2]], LEAD)
  eight(s, [u, w], 1.42, (k) => {
    const x = Math.tan(Math.PI / 8) * 1.42; for (const e of [-1, 1]) s.box(e * (x - 0.1) - 0.1, n + 0.56, 0, e * (x - 0.1) + 0.1, 30, 0.07, LEAD, 'ktb')
    s.box(-0.36, n + 0.72, 0, 0.36, n + 2.12, 0.05, SHUTTER, 'k'); quad(s, -0.27, 0.27, n + 0.82, n + 2.03, 0.055, SHUTTER); if (small) return
    for (let v = n + 0.86; v < n + 1.98; v += 0.15) s.flat([[-0.27, v, 0.1], [0.27, v, 0.1], [0.27, v + 0.12, 0.06], [-0.27, v + 0.12, 0.06]], SHUTTER)
    s.flat([[-0.46, n + 2.14, 0.13], [0.46, n + 2.14, 0.13], [0, n + 2.42, 0.13]], LEAD).box(-0.46, n + 2.1, 0, 0.46, n + 2.15, 0.14, LEAD, 'k')
    // Clips of lead at the edges of the ledge.
    s.box(-x * 1.5 - 0.07, 26.7, 0.76, -x * 1.5 + 0.07, n + 0.1, 0.9, ZINC, 'k')
  })
  on(s, u, w); run(s, ring, [[0, 29.88], [0.1, 29.94], [0.12, 30.04], [0.28, 30.14], [0.62, 30.5], [0.92, 30.86]], LEAD); run(s, ring, [[0.92, 30.86], [1, 30.92], [1.02, 31.06], [0.96, 31.2], [0.8, 31.27], [0.3, SPIRE]], ZINC)
  run(s, octagon(1), [[0.62, SPIRE - 0.04], [0.34, 31.62], [0.12, 32.05], [-0.06, 32.7], [-0.2, 33.6], [-0.74, 38.05]], SLATE); run(s, octagon(0.2), [[0.04, 38], [0.07, 38.1], [0.3, 38.24], [0.34, 38.34], [0.28, 38.46], [0.02, 38.56], [-0.06, 38.8]], LEAD)
  const r = 0.44, m = small ? 6 : 10; s.lathe(Array.from({ length: m + 1 }, (_, k): [number, number] => { const a = -Math.PI / 2 + (k / m) * Math.PI; return [Math.max(Math.cos(a) * r, 0), BALL + Math.sin(a) * r] }), small ? 8 : 14, GILT)
  cross(s, BALL + r - 0.04, TIP, 0.95)
}

/** The storey of a tower: which of its sides look to a street, each of those with a window under the arms of the king. */
export function storey(s: Shape, middle: Spot, seen: number[], seed: number, { on, sides }: Frame = OLD, h = TOWER / 2) {
  const foot = EAVES[1]
  sides(s, middle, h, (k) => {
    const great = seen.includes(k), hole = great ? [-0.95, 0.95, WINDOW[0], WINDOW[1]] : [1.2, 2.3, 18.2, 19.6]
    holed(s, -h, h, foot - 0.7, CROWN[0] + 0.1, [hole], BRICK); stones(s, -h, foot + 0.05, CROWN[0] - 0.35, -1); stones(s, h, foot + 0.05, CROWN[0] - 0.35, 1)
    if (great) { light(s, 0, ...WINDOW, own(seed, k), { half: 0.95, rail: 'balcony', arch: false }); s.box(-0.72, 17.85, 0, 0.72, 20.05, 0.05, PALE, 'k'); carve(s, seed % 2 ? 'royal' : 'fleece', 0, 17.98, 0.02, seed % 2 ? 0.55 : 0.5) }
    else { reveal(s, hole, 0, 0.3, SHADED); quad(s, hole[0], hole[1], hole[2], hole[3], -0.3, DARK); barred(s, hole, 0.02, 0.14, [0.1, 0.5, 0.9]) }
  })
  on(s, ...middle); const line = cut(h, 0.001); run(s, line, strip([CROWN[0] - 0.42, CROWN[0] - 0.3], 0.035), PALE); run(s, line, cornice(CROWN), SMOOTH)
}

/** A slope between two lines on the plan and two heights. */
const slope = (s: Shape, a: Spot, b: Spot, v: number, c: Spot, d: Spot, high: number, what: Paint) => s.flat([[a[0], v, a[1]], [b[0], v, b[1]], [c[0], high, c[1]], [d[0], high, d[1]]], what)
const RED: Paint = { tone: CLAY.tone.map((x) => x * 0.86), feel: CLAY.feel }, PANES = paint([0.17, 0.215, 0.235], 'plain', { rough: 0.18, metal: 0.15 })
/** A window in the slate, between its own two cheeks: it stands just behind the edge of the roof. */
export const eye = (s: Shape, c: number, seed: number) => dormer(s, c, 14.02, -0.05, 0.72, 1.85, 2.9, seed)
/** How far in from the wall the ridge runs; how high the walls of the courts go. */
export const INNER = 4.64, COURT = 14.7
export function roofs(s: Shape) {
  on(s, 0, 0); run(s, HOUSE, [[0.5, EAVES[1] - 0.02], [0.6, EAVES[1]], [0.61, EAVES[1] + 0.12], [0.45, EAVES[1] + 0.14]], ZINC); run(s, HOUSE, [[0.5, EAVES[1] + 0.08], [-INNER + 0.5, RIDGE]], SLATE); run(s, HOUSE, [[-INNER + 0.72, RIDGE - 0.12], [-INNER + 0.5, RIDGE + 0.06], [-INNER + 0.28, RIDGE - 0.12]], LEAD)
  // Down again to the courts, and up between them.
  const k = INNER - 0.5, [l, r] = COURTS, top: Spot[] = [[-HALF + k, -k], [HALF - k, -k], [HALF - k, BACK + k], [-HALF + k, BACK + k]], low: Spot[] = [[l[0], l[3]], [r[2], r[3]], [r[2], r[1]], [l[0], l[1]]]
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; slope(s, low[j], low[i], COURT, top[i], top[j], RIDGE, RED) }
  const m = (l[2] + r[0]) / 2; slope(s, [l[2], l[1]], [l[2], l[3]], COURT, [m, r[3]], [m, l[1]], 17.4, RED); slope(s, [r[0], r[3]], [r[0], r[1]], COURT, [m, l[1]], [m, r[3]], 17.4, RED)
  for (const [w, e] of [[r[3], 1], [l[1], -1]]) { const p: P3[] = [[l[2], COURT, w], [r[0], COURT, w], [m, 17.4, w]]; s.flat(e > 0 ? p : p.reverse(), RED) }
  for (const [u0, w0, u1, w1] of COURTS) {
    const c: Spot[] = [[u0, w1], [u1, w1], [u1, w0], [u0, w0]], tip: P3 = [(u0 + u1) / 2, 17.3, (w0 + w1) / 2]; run(s, c, [[0, COURT - 0.3], [0, COURT + 0.35], [-0.12, COURT + 0.4]], ZINC)
    c.forEach((a, i) => { const b = c[(i + 1) % 4], p = (t: number): P3 => [a[0] + (b[0] - a[0]) * t, COURT + 0.38, a[1] + (b[1] - a[1]) * t]; s.flat([p(0), p(1), tip], PANES); if (!small) for (let q = 0; q < 8; q++) { const t = p(q / 8); s.bar(t, [t[0] + (tip[0] - t[0]) * (q ? 0.94 : 1), t[1] + (tip[1] - t[1]) * (q ? 0.94 : 1), t[2] + (tip[2] - t[2]) * (q ? 0.94 : 1)], 0.07, 0.07, ZINC) } })
  }
  // A small window in the slate over every window under it.
  on(s, 0, 0); for (const u of DORMERS) for (const e of [-1, 1]) eye(s, e * u, own(u, e))
  for (const [e, turn] of [[1, Math.PI / 2], [-1, -Math.PI / 2]]) for (const d of [12.6, 17, 21.4, 25.8, 29.6]) { on(s, e * HALF, -d, turn); eye(s, 0, own(d, e)) }
  for (let i = -4; i <= 4; i++) { on(s, i * 6.2, BACK, Math.PI); eye(s, 0, own(i, 3)) }
}
export const DORMERS = [10, 15.05, 19.8]
export function towers(s: Shape) { for (const e of [-1, 1]) { const m: Spot = [e * MIDDLE[0], MIDDLE[1]]; storey(s, m, e > 0 ? [0, 1] : [0, 3], 2 + e + 1); spire(s, m, 3 + e) } }
export { LINE }
