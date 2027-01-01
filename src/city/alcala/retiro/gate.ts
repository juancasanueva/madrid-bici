/** The gate of the Retiro on the Plaza de la Independencia: two great piers of granite with columns towards the street and children on top, two slender ones beside them, and between them leaves of black iron that stand open under a lintel with gilded flames. */
import { small } from '../../../core/small'
import { lid, oblong, run } from '../../espana/mould'
import { Shape, type P3, type Paint } from '../../shape'
import { fence, turned, type Spot, type Thing } from '../../thing'
import { Carver } from '../../cibeles/masonry'
import { joints as seams } from '../gate/plan'
import { PARK, walked } from '../places'
import { flame, GILT, IRON, inside, PIER as GRANITE, ring, rod, strap, type Ground } from './plan'

/** A pier: how wide its pedestal is, how far it reaches to the street and to the park, its columns, half of the shaft behind them. */
export interface Pier { at: number; half: number; front: number; back: number; columns: readonly number[]; r: number; out: number; shaft: number; head: number; eaves: number; over: number }
export const GREAT = { half: 1.2, front: 1.2, back: 1.18, columns: [-0.72, 0.72], r: 0.35, out: 0.7, shaft: 0.98, head: 6.45, eaves: 8.15, over: 0.56 } as const
export const SLIM = { half: 0.68, front: 0.98, back: 0.8, columns: [0], r: 0.33, out: 0.5, shaft: 0.45, head: 6.2, eaves: 7.72, over: 0.44 } as const
export const PIERS: readonly Pier[] = [{ at: -11.7, ...SLIM }, { at: -6.5, ...GREAT }, { at: 6.5, ...GREAT }, { at: 11.7, ...SLIM }]
const FOOT = 1.9
/** Posts of iron, how high the lintel hangs, and where it ends; the openings beside the great piers have none. */
const POSTS = [-1.75, 1.75], HANGS = 4.08, ENDS = 4.66, TOP = 5.02
/** Where leaves hang: at u, looking to that side while shut, how far they stand from it now. */
const LEAF = 1.56, LEAVES: readonly (readonly [u: number, open: number])[] = [[-1.98, 0.04], [-1.52, -0.03], [1.52, 0.05], [1.98, -0.02], [-5.12, -0.04], [5.12, 0.03], [-7.86, 0.05], [-10.86, -0.05], [7.86, -0.03], [10.86, 0.06]]

const carved = new Carver()
/** What a pier is made of, its blocks and its mouldings. */
export interface Stone { rough: Paint; smooth: Paint }

/** A shaft with flutes, a little drawn in towards the top, on a round foot, and its head with a plain slab. */
function column(s: Shape, u: number, w: number, r: number, from: number, to: number, PIER: Stone) {
  s.box(u - r * 1.3, from, w - r * 1.3, u + r * 1.3, from + 0.12, w + r * 1.3, PIER.smooth, 'b')
  s.lathe([[r * 1.28, from + 0.12], [r * 1.32, from + 0.17], [r * 1.28, from + 0.23], [r * 1.12, from + 0.25], [r * 1.06, from + 0.31]], 24, PIER.smooth, u, w)
  const n = small ? 16 : 40, star = (k: number, v: number, deep = 0.06): P3[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, d = i % 2 ? k * (1 - deep) : k; return [u + Math.cos(a) * d, v, w - Math.sin(a) * d] })
  s.skin([star(r, from + 0.29), star(r * 0.985, from + (to - from) * 0.36), star(r * 0.87, to - 0.46)], PIER.smooth)
  s.lathe([[r * 0.86, to - 0.47], [r * 0.93, to - 0.45], [r * 0.93, to - 0.42], [r * 0.87, to - 0.4], [r * 0.87, to - 0.28], [r * 0.95, to - 0.26], [r * 1.16, to - 0.15]], 24, PIER.smooth, u, w)
  s.box(u - r * 1.24, to - 0.15, w - r * 1.24, u + r * 1.24, to, w + r * 1.24, PIER.smooth, 't')
}
export function pier(s: Shape, p: Pier, name?: 'children_a' | 'children_b', PIER: Stone = GRANITE) {
  const { at: c, half: h, shaft: k, head, eaves } = p, base = oblong(c - h, c + h, -p.back, p.front)
  run(s, base, [[0.07, -0.6], [0.07, 0.3], [0.03, 0.36], [0, 0.37], [0, FOOT - 0.2], [0.04, FOOT - 0.16], [0.05, FOOT - 0.04], [0, FOOT]], PIER.rough); lid(s, base, FOOT, PIER.smooth)
  // The shaft behind the columns is broader at the foot, laid in courses.
  const shaft = oblong(c - k, c + k, -p.back + 0.14, p.out - p.r * 1.45)
  run(s, shaft, [[0.07, FOOT], [0.07, FOOT + 0.3], [0.035, FOOT + 0.34], [0, head - 0.42], [0.045, head - 0.38], [0.045, head - 0.3], [0, head - 0.27], [0, head]], PIER.rough)
  const rows = Array.from({ length: 9 }, (_, i) => FOOT + 0.34 + ((head - FOOT - 0.9) * (i + 0.5)) / 9)
  seams(s, rows.map((v): Spot[] => [[c - k - 0.01, v], [c + k + 0.01, v]]), p.out - p.r * 1.45 + 0.042, 0.03)
  for (const u of p.columns) column(s, c + u, p.out, p.r, FOOT, head, PIER)
  // The beam, a frieze with three grooves at every corner, teeth, and a cornice that reaches far out.
  const e = p.columns.length > 1 ? k + 0.12 : k + 0.06, beam = oblong(c - e, c + e, -p.back + 0.08, p.out + p.r * 1.05), t = (v: number) => head + (eaves - head) * v
  lid(s, beam, head, PIER.smooth, true)
  run(s, beam, [[0, head], [0, t(0.22)], [0.045, t(0.235)], [0.045, t(0.285)], [0, t(0.29)], [0, t(0.62)], [0.05, t(0.64)], [0.07, t(0.7)], [0.07, t(0.735)], [p.over, t(0.77)], [p.over, t(0.87)], [p.over + 0.03, t(0.885)], [p.over + 0.05, t(0.93)], [p.over + 0.11, t(0.985)], [p.over + 0.11, eaves], [0, eaves + 0.1]], PIER.smooth); lid(s, beam, eaves + 0.1, PIER.smooth)
  const [l, r, b, f] = [c - e, c + e, -p.back + 0.08, p.out + p.r * 1.05]
  if (!small) for (const [a0, a1, way] of [[l, r, 'f'], [l, r, 'k'], [b, f, 'l'], [b, f, 'r']] as const) {
    const plane = { f: f, k: b, l, r }[way], out = way === 'f' || way === 'r' ? 1 : -1, tooth = (m: number, half: number, v0: number, v1: number, deep: number) => {
      const [x0, x1] = [plane, plane + out * deep].sort((x, y) => x - y)
      if (way === 'f' || way === 'k') s.box(m - half, v0, x0, m + half, v1, x1, PIER.smooth, way === 'f' ? 'k' : 'f'); else s.box(x0, v0, m - half, x1, v1, m + half, PIER.smooth, way === 'r' ? 'l' : 'r')
    }
    const n = Math.round((a1 - a0) / 0.15); for (let i = 0; i < n; i++) tooth(a0 + ((i + 0.5) / n) * (a1 - a0), 0.042, t(0.66), t(0.755), 0.15)
    for (const m of [a0 + 0.2, a1 - 0.2]) { for (const d of [-0.1, 0, 0.1]) tooth(m + d, 0.032, t(0.29), t(0.6), 0.03); for (const d of [-0.12, -0.04, 0.04, 0.12]) tooth(m + d, 0.018, t(0.17), t(0.22), 0.035) }
  }
  const step = (half: number, from: number, to: number) => { const w = (b + f) / 2, o = oblong(c - half, c + half, w - half, w + half); run(s, o, [[0, from], [0, to - 0.05], [0.03, to - 0.03], [0.03, to]], PIER.rough); lid(s, grownBy(o, 0.03), to, PIER.smooth); return w }
  if (!name) { step(e * 0.94, eaves, eaves + 0.46); return }
  step(e * 0.94, eaves, eaves + 0.4); const w = step(e * 0.7, eaves + 0.4, eaves + 0.86)
  carved.put(s, name, c, eaves + 0.86, w, 0.74)
}
const grownBy = (line: Spot[], by: number): Spot[] => { const c = [0, 1].map((k) => line.reduce((sum, p) => sum + p[k], 0) / line.length); return line.map(([u, w]) => [u + Math.sign(u - c[0]) * by, w + Math.sign(w - c[1]) * by]) }

/** An upright of two bars with rings between them, on a shut foot, with a small house on its head and a flame over it. */
function post(s: Shape, u: number) {
  s.box(u - 0.28, -0.2, -0.24, u + 0.28, 0.04, 0.24, GRANITE.rough, 'b').box(u - 0.2, 0.04, -0.05, u + 0.2, 0.78, 0.05, IRON, 'b')
  for (const e of [-1, 1]) for (const w of [-0.045, 0.045]) s.box(u + e * 0.17 - 0.024, 0.78, w - 0.018, u + e * 0.17 + 0.024, ENDS + 0.1, w + 0.018, IRON, 'tb')
  for (const w of [0.052, -0.052]) { ring(s, u, 0.42, w, 0.07, 0.022, GILT, 0.12); strap(s, [[u - 0.15, 0.1], [u + 0.15, 0.1], [u + 0.15, 0.73], [u - 0.15, 0.73], [u - 0.15, 0.1]], w, 0.018) }
  for (let i = 0, n = small ? 8 : 16; i < n; i++) { const v = 0.9 + ((ENDS - 0.95) * (i + 0.5)) / n; ring(s, u, v, 0, 0.105, 0.03, IRON, 0.1); if (!small) strap(s, [[u - 0.145, v - 0.11], [u + 0.145, v + 0.11]], 0.01, 0.018) }
  s.box(u - 0.2, ENDS + 0.1, -0.09, u + 0.2, TOP, 0.09, IRON).box(u - 0.25, TOP, -0.13, u + 0.25, TOP + 0.05, 0.13, IRON)
  for (const w of [0.094, -0.094]) for (const x of [-0.09, 0.09]) for (const [p, q] of [[0.055, 0.02], [0.02, 0.055]]) s.flat([[u + x - p, (ENDS + 0.1 + TOP) / 2, w], [u + x, (ENDS + 0.1 + TOP) / 2 - q, w], [u + x + p, (ENDS + 0.1 + TOP) / 2, w], [u + x, (ENDS + 0.1 + TOP) / 2 + q, w]], GILT, true)
  // Scrolls that hold the flame.
  for (const e of [-1, 1]) s.tube([[u + e * 0.21, TOP + 0.05, 0], [u + e * 0.24, TOP + 0.16, 0], [u + e * 0.15, TOP + 0.24, 0], [u + e * 0.05, TOP + 0.2, 0], [u + e * 0.04, TOP + 0.36, 0]], 0.016, IRON, 4)
  flame(s, u, TOP + 0.3, 0.66)
}
/** From one upright to the next: a band of crossed leaves between rails, points over it, a great flame in the middle. lift: so much higher than over this gate. */
export function lintel(s: Shape, a: number, b: number, lift = 0) {
  const LINTEL = HANGS + lift, BAND = ENDS + lift
  for (const v of [LINTEL, LINTEL + 0.09, BAND - 0.09, BAND]) s.box(a, v - 0.018, -0.03, b, v + 0.018, 0.03, IRON, 'lr')
  const n = Math.round((b - a) / 0.2), step = (b - a) / n, c = (a + b) / 2, low = LINTEL + 0.1, high = BAND - 0.1, m = (low + high) / 2
  for (let i = 0; i < n; i++) {
    const u = a + step * i, w = u + step
    strap(s, [[u, low], [u + step * 0.22, m], [w, high]], 0.008, 0.024); strap(s, [[w, low], [w - step * 0.22, m], [u, high]], -0.008, 0.024)
    if (!small) ring(s, u + step / 2, m, 0, 0.034, 0.022)
  }
  for (let i = 1, k = Math.round((b - a) / 0.118); i < k; i++) {
    const u = a + ((b - a) * i) / k, tall = i % 2 === 0
    if (small && !tall) continue
    if (Math.abs(u - c) > 0.2) rod(s, u, BAND, BAND + (tall ? 0.24 : 0.12), tall ? 0.17 : 0.1, 0.012, tall ? GILT : IRON, 2.1)
    if (!small && tall) for (const e of [-1, 1]) strap(s, [[u, BAND + 0.02], [u + e * 0.055, BAND + 0.09], [u + e * 0.045, BAND + 0.15], [u + e * 0.012, BAND + 0.13]], 0, 0.014)
  }
  for (const e of [-1, 1]) s.tube([[c + e * 0.19, BAND + 0.02, 0], [c + e * 0.2, BAND + 0.13, 0], [c + e * 0.11, BAND + 0.2, 0], [c + e * 0.04, BAND + 0.14, 0], [c + e * 0.03, BAND + 0.34, 0]], 0.014, IRON, 4)
  flame(s, c, BAND + 0.28, 0.72)
}
/** One leaf, from its hinges outwards: a shut foot with an oval, bars, two bands of crossed iron. */
export function leaf(s: Shape, l = LEAF, high = HANGS - 0.1) {
  const plate = 0.74, bands: readonly (readonly [number, number])[] = [[plate + 0.05, plate + 0.29], [2.3, 2.58]]
  for (const [u, t] of [[0.03, 0.03], [l - 0.025, 0.025]]) s.box(u - t, 0.08, -0.03, u + t, high, 0.03, IRON, 'b')
  for (const v of [0.1, plate, bands[0][1], bands[1][0], bands[1][1], high - 0.03]) s.box(0.05, v - 0.02, -0.024, l - 0.04, v + 0.02, 0.024, IRON, 'lr')
  s.box(0.05, 0.1, -0.012, l - 0.04, plate, 0.012, IRON, 'lrtb')
  for (const w of [0.018, -0.018]) { strap(s, [[0.13, 0.18], [l - 0.13, 0.18], [l - 0.13, plate - 0.09], [0.13, plate - 0.09], [0.13, 0.18]], w, 0.02, IRON); ring(s, l / 2, 0.41, w, 0.075, 0.022, GILT, 0.12) }
  const n = small ? 7 : 13, step = (l - 0.09) / n
  for (let i = 1; i < n; i++) s.box(0.055 + step * i - 0.009, plate, -0.009, 0.055 + step * i + 0.009, high - 0.05, 0.009, IRON, 'tb')
  if (!small) for (const [v0, v1] of bands) for (let i = 0; i < n; i++) { const a = 0.055 + step * i, b = a + step; strap(s, [[a, v0], [b, v1]], 0.006, 0.013); strap(s, [[b, v0], [a, v1]], -0.006, 0.013); ring(s, (a + b) / 2, (v0 + v1) / 2, 0, 0.024, 0.014, GILT, 0.024, 6) }
  // A stay in scrolls that keeps it from sagging, and the bolt.
  if (!small) for (const e of [-1, 1]) s.tube([[0.12, 0.98, e * 0.03], [0.3, 0.86, e * 0.1], [0.34, 0.6, e * 0.2], [0.44, 0.3, e * 0.3], [0.66, 0.14, e * 0.26], [0.72, 0.28, e * 0.17], [0.6, 0.34, e * 0.14]], [0.014, 0.017, 0.017, 0.017, 0.016, 0.014, 0.01], IRON, 4)
  s.box(l - 0.02, 1.28, -0.045, l + 0.02, 1.5, 0.045, IRON)
}

const hinged = LEAVES.map(([u, open]) => { const [x, z] = walked(0, u); return { x, z, turn: PARK.turn - Math.PI / 2 + open } })
const feet = PIERS.map((p) => oblong(p.at - p.half - 0.07, p.at + p.half + 0.07, -p.back - 0.07, p.front + 0.07).map(([u, w]) => walked(-w, u)))

function build(s: Shape, ground: Ground) {
  carved.list = []
  inside(s, ground)
  PIERS.forEach((p, i) => pier(s, p, i === 1 ? 'children_a' : i === 2 ? 'children_b' : undefined))
  for (const u of POSTS) post(s, u)
  const [outer, inner] = [PIERS[0], PIERS[1]], ends = [[outer.at + outer.shaft, inner.at - inner.shaft], [inner.at + inner.shaft, POSTS[0] - 0.2], [POSTS[0] + 0.2, POSTS[1] - 0.2]]
  for (const [a, b] of [...ends, ...ends.slice(0, 2).map(([a, b]) => [-b, -a])]) lintel(s, a, b)
  // Where a leaf hangs on stone, a bar runs up beside it.
  for (const u of [5.2, 7.78, 10.94]) for (const e of [-1, 1]) s.box(e * u - 0.03, 0.02, -0.04, e * u + 0.03, HANGS, 0.04, IRON, 'tb')
  for (const { x, z, turn } of hinged) { s.stand(x, ground(x, z), z, turn); leaf(s) }
  s.stand(0, 0, 0)
}
export const gate: Thing = {
  name: 'gate of the Retiro', holes: [], shut: feet,
  posts: [...feet.flatMap((f) => fence(f, 0.3, true)), ...POSTS.map((u) => { const [x, z] = walked(0, u); return { x, z, r: 0.24 } }), ...hinged.flatMap((m) => fence([[0.1, 0], [LEAF - 0.05, 0]].map(([u, w]) => turned(m, u, w)), 0.1))],
  room: [...feet.flatMap((f) => fence(f, 0.6, true)), ...fence([walked(0, -11), walked(0, 11)], 1.6)],
  lamps: [], build,
  figures: (ground) => { if (!carved.list.length) build(new Shape(), ground); return carved.list.map((f) => ({ ...f, of: 'colmenar' as const, lit: 'ledge' as const })) },
}
