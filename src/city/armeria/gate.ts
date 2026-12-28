/** The great gate of the court: two piers of pale stone with fluted columns at their corners, the royal arms, scrolls and an urn on top; between them the iron leaves with their gold, open for whoever rides in; green lamps before them. */
import { small } from '../../core/small'
import { Carver } from '../cibeles/masonry'
import { grown, lid, oblong, run, slab } from '../espana/mould'
import { entablature } from '../oriente/opera/plan'
import { star } from '../oriente/lamps'
import type { P3, Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { along, band, DEEP, GLOBE, GOLD, GRANITE, GREEN, here, IRON, knob, PALE, point, scrolls, urn, whorl } from './iron'
import { ORIGIN, at } from './places'
import { bars, LINE, low } from './railing'

/** The middle of a pier, half as wide and as deep as its core, where its columns stand, and up to where each part goes. */
export const PIER = { u: 4.28, half: 1.28, deep: 0.78, out: 1.32, fore: 0.82, plinth: 1.05, shaft: 5.3, cornice: 6.3, crown: 7.85 }
/** The iron posts, how wide each leaf is, and how far they stand open: radians. */
export const LEAF = { post: 2.05, wide: 1.98, open: 1.1 }
/** Lamps before the piers of the great gate and of the side gates, and how high their globes hang. */
export const LAMPS: Spot[] = [[-4.95, 1.75], [4.95, 1.75], ...[1, -1].flatMap((e) => [36.6, 44.4].map((u): Spot => [u * e, 0.95]))]
const HANG = 5.75, REACH = 0.42
const BOLLARDS: Spot[] = [[-3.25, 1.7], [3.25, 1.7]]

const carved = new Carver()
/** A fluted column with rolls to the front and to the back. */
function column(s: Shape, u: number, w: number) {
  const { plinth: v0, shaft: v1 } = PIER, r = 0.25, foot = v0 + 0.3, top = v1 - 0.32, ring = (k: number, v: number): P3[] => star(r * k, v).map(([x, y, z]) => [x + u, y, z + w])
  s.lathe([[r * 1.34, v0], [r * 1.38, v0 + 0.06], [r * 1.3, v0 + 0.12], [r * 1.1, v0 + 0.15], [r * 1.18, v0 + 0.21], [r * 1.04, foot]], 14, PALE, u, w)
  s.skin([ring(1.06, foot), ring(1.05, foot + 1.4), ring(0.92, top)], PALE)
  s.lathe([[r * 0.9, top], [r * 1, top + 0.03], [r * 0.9, top + 0.06], [r * 1.16, top + 0.17]], 12, PALE, u, w).box(u - r * 1.3, v1 - 0.1, w - r * 1.3, u + r * 1.3, v1, w + r * 1.3, PALE, 't')
  for (const e of [-1, 1]) { s.tube([[u + e * r * 1.14, top + 0.12, w - r * 1.22], [u + e * r * 1.14, top + 0.12, w + r * 1.22]], r * 0.36, PALE, 8); for (const f of [1, -1]) whorl(s, u + e * r * 1.14, top + 0.12, w + f * r * 1.25, r * 0.36, Math.PI / 2, e * 1.6, 0.022, PALE) }
}
/** One pier, built about its own middle. */
function pier(s: Shape) {
  const { half, deep, out, fore, plinth, shaft, cornice, crown } = PIER, core = oblong(-half, half, -deep, deep), whole = oblong(-out - 0.29, out + 0.29, -fore - 0.29, fore + 0.29)
  run(s, core, [[0.12, -0.4], [0.12, 0.42], [0.05, 0.55], [0, 0.6], [0, shaft]], PALE)
  for (const e of [-1, 1]) for (const f of [-1, 1]) { const line = oblong(e * out - 0.36, e * out + 0.36, f * fore - 0.36, f * fore + 0.36); run(s, line, [[0, -0.4], [0, plinth - 0.12], [0.03, plinth - 0.08], [0.03, plinth], [-0.36, plinth]], PALE); column(s, e * out, f * fore) }
  // Blocks between the columns, the arms of the king over them; a slit, and on the side of the court a low door.
  const n = 7, h = (shaft - 0.75) / n
  for (const f of [1, -1]) {
    for (let i = 0; i < n; i++) { const v = 0.7 + i * h, [a, b] = [deep, deep + 0.07]; s.box(-half + 0.34, v, f > 0 ? a : -b, half - 0.34, v + h - 0.07, f > 0 ? b : -a, PALE, f > 0 ? 'k' : 'f') }
    if (f > 0) s.box(-0.09, 1.75, deep + 0.06, 0.09, 2.2, deep + 0.08, DEEP, 'k')
    else s.box(-0.45, 0, -deep - 0.09, 0.45, 2.1, -deep - 0.06, GREEN, 'f')
  }
  carved.put(s, 'royal', 0, 3.05, deep + 0.09, 0.56)
  // Beam and cornice go round, broken forward over the columns.
  run(s, whole, entablature(shaft, cornice, 0.42).map(([o, v]) => [o - 0.1, v] as const), PALE); lid(s, grown(whole, 0.32), cornice + 0.02, PALE)
  // Steps, a block between two rolls that lean on it, a garland, and the urn.
  run(s, oblong(-1.12, 1.12, -0.66, 0.66), [[0, cornice], [0, cornice + 0.2], [-0.08, cornice + 0.26], [-0.6, cornice + 0.26]], PALE)
  s.box(-0.62, cornice + 0.2, -0.48, 0.62, crown - 0.36, 0.48, PALE, 'b')
  for (const e of [-1, 1]) {
    const c = e * 0.9, v = cornice + 0.6, r = 0.35, roll: Spot[] = [[e * 0.55, cornice + 0.2], ...Array.from({ length: 9 }, (_, i): Spot => { const a = -Math.PI / 2 + (i / 8) * Math.PI * 1.15; return [c + e * Math.cos(a) * r, v + Math.sin(a) * r] }), [e * 0.74, v + 0.5], [e * 0.66, crown - 0.36], [e * 0.55, crown - 0.36]]
    slab(s, e > 0 ? roll : roll.reverse(), -0.44, 0.44, PALE); for (const f of [1, -1]) whorl(s, c, v, f * 0.45, r * 0.86, Math.PI / 2, -e * 1.7, 0.045, PALE)
  }
  carved.put(s, 'festoon', 0, cornice + 0.86, 0.47, 0.34)
  run(s, oblong(-0.7, 0.7, -0.54, 0.54), [[-0.06, crown - 0.36], [0.04, crown - 0.28], [0.04, crown - 0.14], [-0.14, crown - 0.06], [-0.24, crown]], PALE); lid(s, oblong(-0.46, 0.46, -0.3, 0.3), crown, PALE)
  carved.put(s, 'urn', 0, crown, 0, 1.4)
}
/** The upper edge of the gate over its whole width, from post to post. */
const bow = (u: number) => 4.3 + 0.3 * (1 + Math.cos((u / LEAF.post) * Math.PI))
/** A leaf, from its hinge to the right; what is far from the hinge is near the middle of the gate. */
function leaf(s: Shape) {
  const { post, wide } = LEAF, step = small ? 0.33 : 0.165, n = Math.round(wide / step), up = (u: number) => bow(post - u)
  for (const u of [0.03, wide - 0.035]) s.box(u - 0.035, 0.05, -0.035, u + 0.035, up(u) + 0.02, 0.035, IRON, 'b')
  for (const [v, k] of [[0.09, 0.05], [1.2, 0.035], [1.62, 0.028], [2.95, 0.022]] as const) s.box(0.03, v - k, -0.035, wide - 0.03, v + k, 0.035, IRON, 'lr')
  for (const d of [0.04, 0.3]) s.tube(Array.from({ length: 9 }, (_, i): P3 => { const u = (wide * i) / 8; return [u, up(u) - d, 0] }), 0.028, IRON, 4)
  for (let i = 1; i < n; i++) { const u = (wide * i) / n; s.box(u - 0.014, 0.05, -0.014, u + 0.014, up(u), 0.014, IRON, 'tb'); knob(s, u, 2.95, 0, 0.042, GOLD) }
  for (let i = 0; i <= n; i += small ? 1 : 2) { const u = Math.min(Math.max((wide * i) / n, 0.05), wide - 0.05); point(s, u, up(u), 0, 0.34, GOLD) }
  const m = n / (small ? 1 : 2), half = wide / m / 2
  for (let i = 0; i < m; i++) { const c = (i + 0.5) * 2 * half; scrolls(s, c, 0.12, half, 0.52, 0, IRON, true, 0.026); scrolls(s, c, 0.64, half, 0.52, 0, IRON, false, 0.026); scrolls(s, c, 1.25, half, 0.34, 0, IRON, false, 0.022); scrolls(s, c, up(c) - 0.62, half, 0.3, 0, IRON, false, 0.022); if (!small) scrolls(s, c, 2.98, half, 0.24, 0, IRON, true, 0.018) }
}
/** Green iron with rings of gold, a cone of gold on top; before it hangs a white globe under a crown from a curl of gold. */
export function lamp(s: Shape) {
  s.lathe([[0.62, -0.2], [0.62, 0.06], [0.58, 0.1], [0, 0.1]], 18, GRANITE)
  s.lathe([[0.21, 0.1], [0.22, 0.24], [0.17, 0.3], [0.165, 0.66], [0.2, 0.72], [0.2, 0.8], [0.14, 0.88], [0.13, 1.5], [0.17, 1.58], [0.17, 1.68], [0.1, 1.76], [0.088, 1.9]], 12, GREEN).lathe([[0.088, 1.9], [0.055, 6.3]], 9, GREEN)
  for (const [v, r] of [[0.76, 0.215], [1.62, 0.185], [2.1, 0.11], [3.6, 0.1], [4.75, 0.09], [5.1, 0.088], [6.3, 0.085]]) s.lathe([[r * 0.8, v - 0.05], [r, v - 0.015], [r, v + 0.015], [r * 0.8, v + 0.05]], 9, GOLD)
  s.lathe([[0.05, 6.32], [0.075, 6.4], [0.045, 6.46], [0.1, 6.6], [0.105, 6.7], [0.06, 6.86], [0, 6.94]], 8, GOLD)
  const curl = along(small ? 8 : 14, (t): P3 => { const a = -Math.PI / 2 + t * Math.PI * 1.9, r = 0.2 * (1 - t * 0.35); return [0, 6.42 + Math.sin(a) * r * 1.5, 0.27 + Math.cos(a) * r] })
  s.tube([[0, 5.3, 0.05], [0, 5.7, 0.1], [0, 6.0, 0.16], ...curl], 0.03, GOLD, 5).tube([[0, 6.14, 0.3], [0, 6.2, REACH], [0, HANG + 0.32, REACH]], 0.022, GOLD, 5)
  s.lathe([[0.1, HANG + 0.16], [0.17, HANG + 0.2], [0.17, HANG + 0.25], [0.13, HANG + 0.27]], 10, GOLD, 0, REACH); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; s.tube([[Math.cos(a) * 0.15, HANG + 0.25, REACH + Math.sin(a) * 0.15], [Math.cos(a) * 0.2, HANG + 0.34, REACH + Math.sin(a) * 0.2], [Math.cos(a) * 0.17, HANG + 0.42, REACH + Math.sin(a) * 0.17]], [0.03, 0.024, 0.006], GOLD, 4) }
  s.lathe(Array.from({ length: 8 }, (_, i) => { const a = -Math.PI / 2 + (i / 7) * Math.PI * 0.93; return [Math.cos(a) * 0.2, HANG + Math.sin(a) * 0.2] as const }), 14, GLOBE, 0, REACH)
}

const tip = (e: number): Spot => [e * (LEAF.post - Math.cos(LEAF.open) * LEAF.wide), LINE - Math.sin(LEAF.open) * LEAF.wide]
const globes = LAMPS.map(([u, w]) => at(u, w + REACH))
/** Half as wide as the way between the open leaves. */
export const WAY = Math.abs(tip(1)[0])

export const gate: Thing = {
  name: 'gate of the court', holes: [], room: LAMPS.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 1.4 } }),
  posts: [
    ...[-1, 1].flatMap((e) => [...fence([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => at(e * PIER.u + p * 1.35, LINE + q * 0.85)), 0.36, true), ...fence([at(e * LEAF.post, LINE), at(...tip(e))], 0.12), ...fence([at(e * 2.1, LINE), at(e * 2.75, LINE)], 0.2)]),
    ...LAMPS.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 0.45 } }), ...BOLLARDS.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 0.32 } }),
  ],
  lamps: globes.map(([x, z]) => ({ x, z, high: HANG, power: 0.5, tone: [1, 0.78, 0.5], reach: 18 })),
  halos: globes.map(([x, z]) => ({ x, y: 0.13 + HANG, z, r: 0.65, tone: [0.62, 0.45, 0.23] })),
  build(s, ground) {
    const y = ground(ORIGIN.x, ORIGIN.z); carved.list = []
    for (const e of [-1, 1]) {
      here(s, e * PIER.u, LINE, y); pier(s)
      here(s, 0, 0, y); const [a, b] = [e * (LEAF.post + 0.05), e * (PIER.u - PIER.out - 0.3)].sort((p, q) => p - q); low(s, a, b, LINE); bars(s, a, b, 0.95, 3.75, LINE)
      s.box(e * LEAF.post - 0.065, -0.1, LINE - 0.065, e * LEAF.post + 0.065, 4.75, LINE + 0.065, IRON, 'b'); urn(s, e * LEAF.post, 4.75, LINE, 0.5, GOLD, 9)
      band(s, Array.from({ length: 11 }, (_, i) => { const t = i / 10, a = Math.PI * (0.5 - 1.7 * t), r = 0.24 * (1 - t * 0.6); return [e * (LEAF.post + 0.32 + Math.cos(a) * r), 4.05 + Math.sin(a) * r] as const }), LINE, 0.04, GOLD)
      here(s, e * LEAF.post, LINE, y, e < 0 ? -LEAF.open : Math.PI + LEAF.open); leaf(s)
    }
    for (const [u, w] of LAMPS) { here(s, u, w, y); lamp(s) }
    for (const [u, w] of BOLLARDS) { here(s, u, w, y); s.lathe([[0.3, -0.2], [0.29, 0.62], [0.24, 0.8], [0.13, 0.92], [0, 0.95]], 14, GRANITE) }
    s.stand(0, 0, 0)
  },
  figures: () => carved.list.map((f) => ({ ...f, of: 'weathered' as const, lit: true })),
}
