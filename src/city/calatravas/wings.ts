/** The wings beside the gabled front: red walls of two floors, the lower one stamped with rings, caged windows, a second door under its own arch, beasts with wings along the roof's edge that hold the shield of the order, a bell between them. */
import { small } from '../../core/small'
import { hoop } from '../almudena/body'
import { jambs } from '../academia/plan'
import { quad } from '../cortes/plan'
import { barred, bell, IRON } from '../encarnacion/plan'
import { slab } from '../espana/mould'
import { own } from '../espana/houses/plan'
import { framed, glazed, plain, reveal } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { studded } from '../villa/brickwork'
import { BAND, block, boss, both, brow, carve, CLAY, CORNICE, CREAMY, crowned, DARK, DARKER, DOOR, EVEN, fine, footing, FRIEZE, FROM, GRANITE, HALF, medal, on, PALER, pillar, pinnacle, PLINTH, quoins, RED, round, SHADED, soffit, sprig, STAMP, string, TO, worn } from './plan'

/** The second door: its middle, half as wide, where its arch begins. */
export const GATE = { u: 15.4, half: 1.2, from: 3.72 }
/** The windows over the band: their middles, half as wide, from where to where they reach. */
export const LIGHTS = [10.3, 15.6, 20.8], LIGHT = [0.96, 6.14, 8.36] as const

/** Rings pressed into the plaster with a line from one to the next, every second row half a step on. */
function stamped(s: Shape, u0: number, u1: number, v0: number, v1: number, but: number[][] = []) {
  if (small) return
  const step = 0.98, high = 0.47, rows = Math.floor((v1 - v0) / high), n = 6, clear = (a: number, b: number, v: number) => a > u0 + 0.05 && b < u1 - 0.05 && !but.some((h) => b > h[0] - 0.05 && a < h[1] + 0.05 && v > h[2] - 0.2 && v < h[3] + 0.2)
  for (let j = 0; j < rows; j++) for (let u = u0 + (j % 2 ? step / 2 : 0), v = v0 + (j + 0.55) * high; u < u1; u += step) {
    if (clear(u - 0.12, u + 0.12, v)) for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2], p = (q: number, r: number): [number, number, number] => [u + Math.cos(q) * r, v + Math.sin(q) * r, 0.006]; s.flat([p(a, 0.085), p(a, 0.115), p(b, 0.115), p(b, 0.085)], STAMP) }
    if (clear(u + 0.12, u + step - 0.12, v)) quad(s, u + 0.115, u + step - 0.115, v - 0.013, v + 0.013, 0.006, STAMP)
  }
}
/** A window in a frame of granite behind a cage of iron. */
function light(s: Shape, c: number, seed: number) {
  const [half, low, high] = LIGHT, hole = [c - half, c + half, low, high]; reveal(s, hole, 0, 0.34, GRANITE); glazed(s, hole, -0.3, own(41, seed), 2, [0.5], 0.06); framed(s, hole, 0, 0.15, 0.09, GRANITE)
  barred(s, [c - half + 0.02, c + half - 0.02, low + 0.03, high - 0.03], 0.13, 0.125); if (!small) for (const v of [low + 0.2, low + 0.64, low + 1.1, low + 1.55, high - 0.2]) s.box(c - half - 0.03, v - 0.014, 0, c + half + 0.03, v + 0.014, 0.12, IRON, 'kf')
}
/** An opening low in the granite for the air of the cellar. */
const vent = (s: Shape, c: number, v: number) => { quad(s, c - 0.42, c + 0.42, v, v + 0.4, 0.104, DARK); barred(s, [c - 0.42, c + 0.42, v, v + 0.4], 0.12, 0.12) }

/** The second door: a gate of iron before dark leaves, a carving in the round, a twisted moulding about it, pillars on brackets. */
function gate(s: Shape) {
  const { u: c, half: r, from } = GATE, foot = -0.55, deep = 0.75
  jambs(s, [c - r, c + r, foot, from], 0.1, deep + 0.1, CLAY); soffit(s, c, r, from, 0.02, deep, CLAY); studded(s, [c - r, c + r, foot, from - 0.24], -deep, DOOR); block(s, c - r, c + r, from - 0.24, from, -deep + 0.12, CLAY, 'klr', -deep); worn(s, c, r, from, -deep + 0.04, 0.95)
  for (const [k, wide, out] of [[r, 0.3, 0.08], [r + 0.3, 0.16, 0.17]]) { hoop(s, c, from, k, 0, wide, out, CLAY, false, fine(28)); both((e) => block(s, c + e * k, c + e * (k + wide), PLINTH, from, out, CLAY)) }
  if (!small) { for (let i = 0; i < 26; i++) { const a = (Math.PI * (i + 0.5)) / 26; boss(s, c + Math.cos(a) * (r + 0.15), from + Math.sin(a) * (r + 0.15), 0.08, 0.06, i % 2 ? PALER : SHADED) } both((e) => { for (let v = PLINTH + 0.3; v < from; v += 0.17) boss(s, c + e * (r + 0.15), v, 0.08, 0.06, PALER) }) }
  // The gate: bars, a rail, two sprays of leaves on it.
  barred(s, [c - r + 0.02, c + r - 0.02, foot, 1.5], -0.28, 0.13); for (const v of [1.5, 1.72]) block(s, c - r, c + r, v, v + 0.05, -0.25, IRON, '', -0.31)
  both((e) => { if (!small) for (const [x, y] of [[0, 0.9], [-0.18, 0.7], [0.18, 0.7], [-0.32, 0.45], [0.32, 0.45]]) s.tube([[c + e * 0.6, 1.76, -0.28], [c + e * 0.6 + x * 0.6, 1.76 + y * 0.55, -0.28], [c + e * 0.6 + x * 1.5, 1.76 + y * 0.8, -0.28]], 0.022, IRON, 4)
    medal(s, c + e * 1.92, 5.04, 0.33); const u = c + e * 2.36
    block(s, u - 0.36, u + 0.36, PLINTH, 2.1, 0.03); quad(s, u - 0.27, u + 0.27, PLINTH + 0.1, 2, 0.034, EVEN); s.box(u - 0.34, 2.36, 0, u + 0.34, 2.52, 0.24, CLAY, 'k').box(u - 0.26, 2.16, 0, u + 0.26, 2.36, 0.14, CLAY, 'k'); boss(s, u, 2.26, 0.14, 0.13, PALER)
    both((q) => pillar(s, u + q * 0.17, 2.52, 4.62, 0.13)); block(s, u - 0.4, u + 0.4, 4.62, 4.74, 0.24); block(s, u - 0.33, u + 0.33, 4.74, BAND[0], 0.05); slab(s, Array.from({ length: fine(10) + 1 }, (_, i): Spot => { const a = Math.PI * (1 - i / fine(10)); return [u + Math.cos(a) * 0.31, 4.76 + Math.sin(a) * 0.31] }), 0.05, 0.13, CLAY, false, 'k'); boss(s, u, 4.88, 0.13, 0.17, PALER); if (!small) boss(s, u, 5.2, 0.05, 0.09, PALER) })
}

/** Two beasts that hold the shield between them, on a course of stone from u0 to u1, k times as large as they were carved. */
export function crest(s: Shape, u0: number, u1: number, v: number, w: number, k: number, size = 1) {
  const c = (u0 + u1) / 2; block(s, u0, u1, v, v + 0.2, w + 0.2, CREAMY, 'b', w - 0.14); carve(s, 'rodela', c, v + 0.2, w + 0.03, size)
  both((e) => carve(s, 'grifo', c + e * (0.4 * size + 1.11 * k), v + 0.2, w + 0.03, k, e > 0 ? Math.PI : 0))
}
/** The bell in its little house of stone between two scrolls. */
function belfry(s: Shape, c: number) {
  const v = CORNICE[1], r = 0.42, foot = v + 0.62, from = foot + 0.95, top = 12.05
  block(s, c - 1.25, c + 1.25, v, foot - 0.12, 0.36, CREAMY, 'b', -0.3); for (const w of [0.24, -0.2]) { if (w < 0) on(s, 0, 0, Math.PI); const at = w < 0 ? -c : c; round(s, at - 0.95, at + 0.95, foot - 0.12, top, at, r, from, foot, Math.abs(w), CLAY); if (w < 0) on(s, 0, 0) }
  soffit(s, c, r, from, 0.24, 0.44, PALER); jambs(s, [c - r, c + r, foot, from], 0.24, 0.44, PALER); both((e) => { s.flat(e > 0 ? [[c + 0.95, foot - 0.12, 0.24], [c + 0.95, foot - 0.12, -0.2], [c + 0.95, top, -0.2], [c + 0.95, top, 0.24]] : [[c - 0.95, foot - 0.12, -0.2], [c - 0.95, foot - 0.12, 0.24], [c - 0.95, top, 0.24], [c - 0.95, top, -0.2]], CLAY)
    block(s, c + e * 0.52, c + e * 0.86, foot - 0.1, top - 0.02, 0.36, CLAY, 'k', 0.24); block(s, c + e * 0.46, c + e * 0.92, top - 0.3, top - 0.18, 0.4, CLAY, 'k', 0.24); block(s, c + e * 0.46, c + e * 0.92, foot - 0.12, foot + 0.06, 0.4, CLAY, 'k', 0.24); if (!small) for (let y = foot + 0.2; y < top - 0.5; y += 0.27) sprig(s, c + e * 0.69, y, 0.36, 0.09)
    // A scroll that leans on it.
    slab(s, ([[0.95, 0], [2.3, 0], [2.36, 0.26], [2.2, 0.42], [1.9, 0.5], [1.62, 0.74], [1.44, 1.06], [1.2, 1.2], [0.95, 1.22]] as Spot[]).map(([a, y]): Spot => [c + e * a, v + 0.2 + y]), -0.06, 0.14, CLAY); boss(s, c + e * 2.02, v + 0.42, 0.14, 0.18, PALER); boss(s, c + e * 1.38, v + 0.75, 0.14, 0.26, PALER) })
  block(s, c - 1.02, c + 1.02, top, top + 0.16, 0.4, CLAY, '', -0.3); block(s, c - 1.14, c + 1.14, top + 0.16, top + 0.34, 0.52, CLAY, '', -0.4); both((e) => pinnacle(s, c + e * 0.76, top + 0.34, 0.06, 0.5, CREAMY))
  bell(s, c, foot + 0.12, 0.02, 0.44); s.box(c - r, from + 0.12, -0.05, c + r, from + 0.22, 0.09, DOOR, 'lr')
}

function right(s: Shape) {
  const { u: c, half, from } = GATE, wall = 18.4, peep = [20.1, 21.05, 4, 4.76]
  footing(s, HALF, TO, -2.2, [[c - half - 0.46, c + half + 0.46]]); both((e) => block(s, c + e * half, c + e * (half + 0.46), -2.2, PLINTH, 0.22, GRANITE)); s.box(c - half, -2.2, -0.75, c + half, -0.36, 0.12, GRANITE, 'kb')
  round(s, HALF, wall, PLINTH, BAND[0], c, half, from, PLINTH, 0, EVEN); plain(s, wall, TO, PLINTH, BAND[0], [peep], EVEN); stamped(s, HALF + 1.1, TO - 1.1, PLINTH + 0.1, BAND[0] - 0.05, [[c - 2.75, c + 2.75, 0, 9], peep]); reveal(s, peep, 0, 0.3, SHADED); quad(s, peep[0], peep[1], peep[2], peep[3], -0.28, DARK); barred(s, peep, -0.05, 0.13)
  gate(s); vent(s, 10.3, 0.05); vent(s, 20.7, -0.15)
  const holes = LIGHTS.map((u) => [u - LIGHT[0], u + LIGHT[0], LIGHT[1], LIGHT[2]]); string(s, HALF, TO, BAND, 0.13); plain(s, HALF, TO, BAND[1], FRIEZE - 0.1, holes, RED); LIGHTS.forEach((u, i) => light(s, u, 1 + (i % 2))); for (const u of [13, 18.2]) { pillar(s, u, BAND[1], FRIEZE - 0.13, 0.32); if (!small) brow(s, u - 0.5, u + 0.5, CORNICE, 0.12) }
  quoins(s, HALF, 1, PLINTH, FRIEZE - 0.14); quoins(s, TO, -1, PLINTH, FRIEZE - 0.14); crowned(s, HALF, TO, FRIEZE, CORNICE, { ends: 'r' })
  // Along the edge of the roof.
  const v = CORNICE[1] + 0.03; crest(s, 7.3, 12.6, v, 0.12, 0.93); belfry(s, 15.6); crest(s, 18.6, 22.3, v, 0.12, 0.66, 0.9); for (const u of [6.86, 13, 18.2, 22.56]) pinnacle(s, u, v, 0.14, 0.95, DARKER)
}
function left(s: Shape) {
  const c = -10.1, door = [c - 0.72, c + 0.72, PLINTH, 3.5], high = [c - LIGHT[0], c + LIGHT[0], LIGHT[1], LIGHT[2]]
  footing(s, FROM, -HALF, -1.2, [[door[0], door[1]]]); s.box(door[0], -1.2, -0.4, door[1], 0.4, 0.12, GRANITE, 'kb'); jambs(s, [door[0], door[1], 0.2, 3.5], 0.1, 0.5, GRANITE)
  plain(s, FROM, -HALF, PLINTH, BAND[0], [door], EVEN); stamped(s, FROM + 1.1, -HALF - 1.1, PLINTH + 0.1, BAND[0] - 0.05, [[door[0] - 0.3, door[1] + 0.3, 0, 3.8]]); s.flat([[door[0], 3.5, -0.4], [door[1], 3.5, -0.4], [door[1], 3.5, 0], [door[0], 3.5, 0]], GRANITE); studded(s, [door[0], door[1], 0.4, 3.5], -0.36, DOOR); framed(s, [door[0], door[1], 0.4, 3.5], 0, 0.22, 0.12, GRANITE)
  string(s, FROM, -HALF, BAND, 0.13); plain(s, FROM, -HALF, BAND[1], FRIEZE - 0.1, [high], RED); light(s, c, 7); quoins(s, -HALF, -1, PLINTH, FRIEZE - 0.14); quoins(s, FROM, 1, PLINTH, FRIEZE - 0.14); crowned(s, FROM, -HALF, FRIEZE, CORNICE, { ends: 'l' })
  const v = CORNICE[1] + 0.03; crest(s, -13.1, -7.3, v, 0.12, 1.02); for (const u of [-13.56, -6.86]) pinnacle(s, u, v, 0.14, 0.95, DARKER)
}
export function wings(s: Shape) { on(s, 0, 0); right(s); left(s) }
