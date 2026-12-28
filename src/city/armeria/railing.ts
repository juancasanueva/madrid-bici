/** The railing between the court of the palace and the square: iron bars with gilded points on a low wall, between pillars of banded stone with urns; two side gates. */
import { small } from '../../core/small'
import { grown, lid, oblong, run } from '../espana/mould'
import type { Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { band, DEEP, GOLD, GRANITE, here, IRON, PALE, point, scrolls, urn, WORN } from './iron'
import { at } from './places'

/** Everything stands on one line, so far before the axis. */
export const LINE = -0.35
/** The pillars east of the great gate; those in the west mirror them. The stouter ones hold a side gate between them. */
export const PILLARS = [11.65, 17.75, 23.85, 30.2, 50.4], STOUT = [36.6, 44.4]
/** Where the railing ends: at the piers of the great gate, at the houses on both sides. */
export const FROM = 5.95, WEST = -53.8, EAST = 55.5
/** The low wall and how thick it is, up to where the bars and their points go, the pillars, and one bar after the other. */
const WALL = 0.95, THICK = 0.3, BARS = 4, TIP = 4.3, HIGH = 4.35, STEP = small ? 0.32 : 0.158

/** Bars on the wall between two places; foot: they stand on nothing lower than this. */
export function bars(s: Shape, u0: number, u1: number, foot: number, top: number, w: number) {
  const n = Math.max(1, Math.round((u1 - u0) / STEP)), step = (u1 - u0) / n, pair = small ? 1 : 2
  for (const v of [foot + 0.1, foot + 0.5, top - 0.42, top - 0.06]) s.box(u0, v - 0.022, w - 0.028, u1, v + 0.022, w + 0.028, IRON, 'lr')
  for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * step; s.box(u - 0.014, foot, w - 0.014, u + 0.014, top, w + 0.014, IRON, 'tb'); point(s, u, top, w, TIP - BARS, GOLD) }
  for (let i = 0; i + pair <= n; i += pair) { const c = u0 + (i + pair / 2) * step; scrolls(s, c, top - 0.4, (pair * step) / 2, 0.32, w, IRON); scrolls(s, c, foot + 0.12, (pair * step) / 2, 0.36, w, IRON, true) }
}
/** The low wall under them, with a ledge on top. */
export const low = (s: Shape, u0: number, u1: number, w: number) => s.box(u0, 0.2, w - THICK, u1, WALL - 0.16, w + THICK, PALE, 'lrtb').box(u0, WALL - 0.16, w - THICK - 0.07, u1, WALL, w + THICK + 0.07, PALE, 'lr').box(u0, -0.4, w - THICK - 0.08, u1, 0.24, w + THICK + 0.08, GRANITE, 'lrb')
/** Blocks of pale and dark stone in turn, a cornice, an urn. */
export function pillar(s: Shape, u: number, w: number, half: number, high: number, vase: number) {
  const line = oblong(u - half, u + half, w - half, w + half), n = Math.round((high - 1.05) / 0.52), h = (high - 1.05 - 0.4) / n
  run(s, grown(line, 0.07), [[0, -0.4], [0, 0.5], [-0.07, 0.6]], GRANITE)
  s.box(u - half + 0.05, 0.5, w - half + 0.05, u + half - 0.05, high - 0.3, w + half - 0.05, DEEP, 'tb')
  for (let i = -1; i < n; i++) { const v = 1.05 + i * h, out = i % 2 ? 0 : -0.035; run(s, line, [[out - 0.05, v + 0.01], [out, v + 0.04], [out, v + h - 0.05], [out - 0.05, v + h - 0.02]], i % 2 ? PALE : WORN) }
  run(s, line, [[-0.05, high - 0.42], [0.03, high - 0.38], [0.05, high - 0.24], [0.17, high - 0.14], [0.2, high - 0.02], [0.12, high]], PALE); lid(s, grown(line, 0.12), high, PALE)
  s.box(u - half * 0.55, high, w - half * 0.55, u + half * 0.55, high + 0.16, w + half * 0.55, PALE, 'b'); urn(s, u, high + 0.16, w, vase, PALE)
}
/** One of the two side gates, shut: two leaves between posts, and a stretch of railing to each pillar. */
function shut(s: Shape, c: number, w: number, half: number) {
  for (const e of [-1, 1]) {
    s.box(c + e * half - 0.06, 0, w - 0.06, c + e * half + 0.06, 4.35, w + 0.06, IRON, 'b'); urn(s, c + e * half, 4.35, w, 0.42, GOLD, 8)
    const [a, b] = [c + e * (half + 0.06), c + e * ((STOUT[1] - STOUT[0]) / 2 - 0.66)].sort((p, q) => p - q); low(s, a, b, w); bars(s, a, b, WALL, 3.7, w)
  }
  const n = Math.round((2 * half) / STEP), up = (u: number) => 3.95 + 0.28 * Math.cos(((u - c) / half) * Math.PI) * 0.5
  for (let i = 1; i < n; i++) { const u = c - half + (2 * half * i) / n, k = i * 2 === n ? 0.03 : 0.014; s.box(u - k, 0.08, w - k, u + k, up(u), w + k, IRON, 'tb'); point(s, u, up(u), w, 0.3, GOLD) }
  for (const v of [0.12, 1.15, 1.5, 2.8]) s.box(c - half, v - 0.024, w - 0.03, c + half, v + 0.024, w + 0.03, IRON, 'lr')
  for (const d of [0.08, 0.42]) band(s, Array.from({ length: 13 }, (_, i) => { const u = c - half + (2 * half * i) / 12; return [u, up(u) - d] as const }), w + 0.032, 0.05, IRON)
  const m = Math.round(half / 0.2); for (let i = 0; i < m; i++) { const u = c - half + (2 * half * (i + 0.5)) / m; scrolls(s, u, 0.14, half / m, 0.98, w, IRON, true, 0.024); scrolls(s, u, 1.17, half / m, 0.3, w, IRON) }
}

const mirrored = (list: number[]) => [...list, ...list.map((u) => -u)], ALL = mirrored(PILLARS), GATES = mirrored([(STOUT[0] + STOUT[1]) / 2])
const wide = (u: number) => (STOUT.includes(Math.abs(u)) ? 0.65 : 0.5)
/** The stretches of railing: from one pillar to the next, but not through a side gate. */
const STRETCHES = [1, -1].flatMap((e) => {
  const line = [FROM, ...PILLARS, ...STOUT, e > 0 ? EAST : -WEST].sort((a, b) => a - b)
  return line.slice(1).flatMap((b, i): Spot[] => { const a = line[i]; return a === STOUT[0] ? [] : [[a + (i ? wide(a) : 0), b - (i + 2 < line.length ? wide(b) : 0)].map((u) => u * e).sort((p, q) => p - q) as Spot] })
})

export const railing: Thing = {
  name: 'railing of the court', holes: [], room: [], lamps: [],
  posts: [[WEST, -FROM], [FROM, EAST]].flatMap(([a, b]) => fence([at(a, LINE), at(b, LINE)], 0.42)),
  build(s, ground) {
    here(s, 0, 0, ground(...at(0, 0)))
    for (const [a, b] of STRETCHES) { low(s, a, b, LINE); bars(s, a, b, WALL, BARS, LINE) }
    for (const u of ALL) pillar(s, u, LINE, 0.5, HIGH, 1.3)
    for (const u of mirrored(STOUT)) pillar(s, u, LINE, 0.65, 4.95, 1.7)
    for (const c of GATES) shut(s, c, LINE, 2.05)
    s.stand(0, 0, 0)
  },
}
