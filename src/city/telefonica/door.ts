/** The doorway of the Edificio Telefónica on the Gran Vía, several floors high, all of grey granite: a frame with ears under a great carved shield, the balcony that swells out of the ledge, its door between two banded columns, a ledge with curled half gables, an oval niche under a small gable with a crest. */
import { small } from '../../core/small'
import { block, both, carve, curl, fine, glazed, moulding, plain, reveal, shelf, slab, stack, track, type Hole } from '../canalejas/plan'
import { dragged } from '../cibeles/masonry'
import { lid, run } from '../espana/mould'
import { lit } from '../mayor/arcades'
import { LIVELY } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { AXIS, CAPITAL, DARK, FRAME, GAP, GRANITE, IRON, LEDGE, SMOOTH, urn } from './plan'
import { DOORWAY, leaves } from './street'

/** The balcony: how wide to a side, how far it swells out, its floor, its rail; the poles of its two flags: where, how high and how far out their tips are. */
export const BALCONY = { half: 3.75, out: 1.75, floor: LEDGE[1], rail: 34.88 } as const, POLES = [AXIS - 3.25, AXIS + 3.25] as const, TIP = { v: 38.3, w: 2.05 } as const
/** The door on it; the ledge with the curled half gables; the oval niche; the small gable, its foot and its tip. */
export const UPSTAIRS: Hole = [AXIS - 0.95, AXIS + 0.95, LEDGE[1] + 0.02, 37.1], SHELF = [38.75, 39.35] as const, NICHE = { v: 40.75, r: 0.66, rise: 1.02 } as const, SUMMIT = [42.3, 43.2] as const
const PLATE = 0.34
/** The granite of what stands on the balcony, where lamps shine at it. */
const PALE = lit(SMOOTH), HEWN = lit(GRANITE)

/** A frame in three steps about an opening, its ears swung out at the head. */
function eared(s: Shape, [a, b, , top]: Hole, low: number, wide: number, ear: number, drop: number, w = 0, what = SMOOTH) {
  for (const [k, out] of [[1, 0.16], [0.72, 0.24], [0.28, 0.32]] as const) {
    const t = wide * k; both((e) => { const at = e > 0 ? b : a, curve: Spot[] = [[0, top], [0, top - drop], [t, top - drop], ...Array.from({ length: fine(6) + 1 }, (_, i): Spot => { const q = (i / fine(6)) * Math.PI * 0.5; return [t + ear * k * (1 - Math.cos(q)), top - drop + drop * 0.55 * Math.sin(q)] }), [t + ear * k, top + t], [0, top + t]]; block(s, at, at + e * t, low, top - drop, w + out, what, 'kt', w); slab(s, (e > 0 ? curve.slice().reverse() : curve).map(([u, v]): Spot => [at + e * u, v]), w, w + out, what, false, 'k') }); block(s, a, b, top, top + t, w + out, what, 'klr', w)
  }
}
function below(s: Shape, low: number) {
  const [a, b, , top] = DOORWAY, c = (a + b) / 2; leaves(s, DOORWAY, low, 0.9, 25.6); eared(s, DOORWAY, low, 0.85, 0.5, 2.1); both((e) => stack(s, c + e * (e > 0 ? 2.45 : 3.1), c + e * (e > 0 ? 3.1 : 2.45), low, CAPITAL[0], 0.1, GRANITE, GAP, 0.55))
  block(s, c - 1.25, c + 1.25, top + 0.85, LEDGE[0] + 1.2, 0.3, SMOOTH); carve(s, 'portada', c, 31.62, 0.3, 1.04)
  both((e) => { curl(s, c + e * 3.3, LEDGE[1] - 0.72, 2, 1.05, 0.62, 0, SMOOTH); for (const k of small ? [] : [-1, 1]) curl(s, c + e * 3.3 + k * 0.2, LEDGE[1] - 0.72, 1.6, 1.15, 0.12, 0, SMOOTH); block(s, c + e * 3.3 - 0.4, c + e * 3.3 + 0.4, CAPITAL[1] - 0.28, CAPITAL[1] - 0.12, 0.34, SMOOTH) })
}
/** The edge of the balcony on the plan: the ledge swings out, runs on in a low bow, and back. */
const edge = (by: number): Spot[] => { const { half, out } = BALCONY, n = small ? 10 : 22; return Array.from({ length: n + 1 }, (_, i): Spot => { const t = -1 + (2 * i) / n, k = Math.min(1, (1 - Math.abs(t)) / 0.34), soft = k * k * (3 - 2 * k); return [AXIS + t * (half + 0.55 + by * 0.4), 0.72 + (out - 0.72 + by) * soft * (1 - 0.1 * t * t)] }) }
function balcony(s: Shape) {
  const { floor, rail, half } = BALCONY, v = floor, line = edge(0), floors = edge(-0.09); run(s, line, [[-0.9, v - 1.05], [-0.42, v - 0.72], [-0.3, v - 0.5], [-0.12, v - 0.42], [-0.1, v - 0.2], [0.02, v - 0.12], [0.03, v - 0.02], [-0.02, v + 0.02], [-0.16, v + 0.02]], SMOOTH, false); lid(s, [[floors[0][0], 0], ...floors, [floors[floors.length - 1][0], 0]], v + 0.02, SMOOTH)
  const irons: Spot[] = [[AXIS - half, 0.35], ...edge(-0.14).filter(([u]) => Math.abs(u - AXIS) < half - 0.1), [AXIS + half, 0.35]], way = track(irons), n = Math.round(way.all / (small ? 0.3 : 0.135))
  for (const [y, t] of [[v + 0.12, 0.035], [rail - 0.16, 0.03], [rail, 0.05]] as const) for (let i = 0; i + 1 < irons.length; i++) s.bar([irons[i][0], y, irons[i][1]], [irons[i + 1][0], y, irons[i + 1][1]], 0.045, t, IRON)
  for (let i = 0; i <= n; i++) { const [u, w] = way.at(Math.min(way.all - 1e-4, (way.all * i) / n)); s.box(u - 0.012, v, w - 0.012, u + 0.012, rail, w + 0.012, IRON, 'tb') }
  for (const u of POLES) { s.tube([[u, v + 0.35, 0.95], [u, TIP.v, TIP.w]], [0.05, 0.03], IRON, small ? 4 : 6); s.lathe([[0, TIP.v - 0.03], [0.07, TIP.v + 0.05], [0, TIP.v + 0.2]], 6, IRON, u, TIP.w) }
}
/** A short column on a pedestal, bands of stone about its shaft, a head of curls. */
function banded(s: Shape, u: number, w: number, v0: number, v1: number, r: number) {
  const foot = v0 + 1.05, neck = v1 - 0.62, n = fine(12); s.box(u - r * 1.5, v0, 0, u + r * 1.5, foot - 0.14, w + r * 1.5, PALE, 'k').box(u - r * 1.7, foot - 0.16, 0, u + r * 1.7, foot, w + r * 1.7, PALE, 'k')
  const ring = (v: number, k: number, h: number): Spot[] => [[r, v], [r * k, v + h * 0.2], [r * k, v + h * 0.8], [r, v + h]], high = neck - foot
  s.lathe([[r * 1.35, foot], [r * 1.38, foot + 0.1], [r, foot + 0.2], ...ring(foot + high * 0.16, 1.28, 0.22), ...ring(foot + high * 0.36, 1.22, 0.14), ...ring(foot + high * 0.6, 1.28, 0.22), ...ring(foot + high * 0.8, 1.18, 0.12), [r * 0.92, neck], [r * 1.15, neck + 0.06], [r * 0.95, neck + 0.14], [r * 1.25, v1 - 0.12]], n, PALE, u, w)
  both((e) => s.tube([[u + e * r * 1.2, v1 - 0.28, w - r], [u + e * r * 1.2, v1 - 0.28, w + r * 1.25]], r * 0.42, PALE, 8).flat(Array.from({ length: 8 }, (_, i): P3 => { const a = (i / 8) * Math.PI * 2; return [u + e * r * 1.2 + Math.cos(a) * r * 0.42, v1 - 0.28 + Math.sin(a) * r * 0.42, w + r * 1.25] }), PALE)); s.box(u - r * 1.55, v1 - 0.13, 0, u + r * 1.55, v1, w + r * 1.55, PALE, 'k')
}
/** What stands on the balcony: the wall with its door, columns, ledge and half gables, the niche, the gable with its crest. */
function above(s: Shape) {
  const c = AXIS, v = LEDGE[1], [, , , top] = UPSTAIRS, [l0, l1] = SHELF; plain(s, c - 2.72, c + 2.72, v, l0, [UPSTAIRS], HEWN, PLATE); reveal(s, UPSTAIRS, PLATE, PLATE + 0.3, PALE); glazed(s, UPSTAIRS, -0.28, LIVELY, 2, [0.3, 0.74], 0.07, FRAME)
  both((e) => s.flat(e > 0 ? [[c + 2.72, v, PLATE], [c + 2.72, v, 0], [c + 2.72, l0, 0], [c + 2.72, l0, PLATE]] : [[c - 2.72, v, 0], [c - 2.72, v, PLATE], [c - 2.72, l0, PLATE], [c - 2.72, l0, 0]], HEWN)); eared(s, UPSTAIRS, v, 0.38, 0.3, 1, PLATE, PALE)
  shelf(s, c - 1.25, c + 1.25, [top + 0.62, top + 0.85], 0.34, PALE, 'lr', PLATE); block(s, c - 0.75, c + 0.75, top + 0.3, top + 0.62, PLATE + 0.3, PALE, 'k', PLATE)
  both((e) => { const u = c + e * 2.12; block(s, u - 0.42, u + 0.42, v, l0, PLATE + 0.1, PALE, 'k', PLATE); banded(s, u, PLATE + 0.42, v, l0 - 0.35, 0.2); block(s, u - 0.5, u + 0.5, l0 - 0.35, l0, PLATE + 0.82, PALE) })
  // The ledge, broken in the middle for the shield; a smaller urn on a pillar at either side.
  both((e) => { const [p, q] = e > 0 ? [c + 1.2, c + 3.25] : [c - 3.25, c - 1.2]; moulding(s, p, q, [[0, l0 - 0.02], [PLATE + 0.5, l0], [PLATE + 0.52, l0 + 0.12], [PLATE + 0.82, l0 + 0.24], [PLATE + 0.9, l1 - 0.08], [PLATE + 0.9, l1], [0, l1 + 0.01]], PALE); const u = c + e * 3.32; block(s, u - 0.34, u + 0.34, v, v + 1.75, 0.55, PALE); shelf(s, u - 0.34, u + 0.34, [v + 1.75, v + 1.95], 0.66, PALE); block(s, u - 0.2, u + 0.2, v + 0.45, v + 1.45, 0.6, PALE); urn(s, u, 0.3, v + 1.95, 0.42, PALE) })
  const z = PLATE + 0.06, [g0, g1] = SUMMIT; block(s, c - 1.3, c + 1.3, l0, g0, z, HEWN, 'kb'); both((e) => { block(s, c + e * 1.02, c + e * 1.3, l1, g0, z + 0.14, PALE); curl(s, c + e * 1.16, g0, 0.62, 0.34, 0.3, z, PALE) })
  const { v: m, r, rise } = NICHE, n = small ? 10 : 20; s.flat(Array.from({ length: n }, (_, i): P3 => { const a = (i / n) * Math.PI * 2; return [c + Math.cos(a) * r, m + Math.sin(a) * rise, z + 0.012] }), DARK); carve(s, 'copete', c, l1, z + 0.02, 1)
  const slope: Spot[] = [[c - 1.62, g0 + 0.02], [c, g1], [c + 1.62, g0 + 0.02]]; block(s, c - 1.5, c + 1.5, g0 - 0.04, g0 + 0.14, z + 0.34, PALE); slab(s, [[c + 1.5, g0 + 0.1], [c, g1 - 0.04], [c - 1.5, g0 + 0.1]], 0, z + 0.12, PALE, false, 'k'); dragged(s, slope, [[0, 0], [0, z + 0.36], [0.1, z + 0.4], [0.13, z + 0.52], [0.24, z + 0.54], [0.28, 0]], PALE)
}
/** Up to the balcony, and what stands on it, which white lamps there shine at. */
export const gateway = (s: Shape, low: (u: number) => number) => { below(s, low(AXIS)); balcony(s) }, aedicule = above
