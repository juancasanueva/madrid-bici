/** The churchyard of San Jerónimo: its floor behind old walls of brick, the balustrade, the great stairs down to the street with their lamp posts, the railings along the northern street. */
import { small } from '../../core/small'
import { slab } from '../espana/mould'
import { lit } from '../mayor/arcades'
import { balusters, moulding } from '../oriente/opera/plan'
import { post } from '../oriente/lamps'
import type { Seat } from '../seats'
import { paint, type P3, type Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { IRON } from './gothic'
import { ANNEX, CUBE, level, STAIRS, YARD } from './places'

type Ground = (x: number, z: number) => number
const OLD = lit(paint([0.2, 0.085, 0.056], 'flint', { rough: 0.9, shade: 0.15 })), WORN = lit(paint([0.45, 0.42, 0.365], 'stone', { rough: 0.86, shade: 0.12 })), STEP = paint([0.33, 0.325, 0.31], 'stone', { rough: 0.8 }), RISER = paint([0.25, 0.245, 0.23], 'stone', { rough: 0.85, shade: 0.15 })
const FLAGS = paint([0.27, 0.262, 0.245], 'stone', { rough: 0.8 }), SEAM = paint([0.14, 0.135, 0.125], 'stone', { rough: 0.9 }), WALL = paint([0.4, 0.38, 0.34], 'blocks', { rough: 0.86 }), COPE = paint([0.45, 0.43, 0.385], 'stone', { rough: 0.84 }), GLOW = paint([1, 0.82, 0.55], 'lamp', { glow: 2 })

/** How high the floor lies over the map: higher than the pavement of the city does anywhere behind the walls. */
const LAID = 0.3, floor = (x: number) => level(x) + LAID, TOP = floor(YARD.west)
/** The cheeks of the stairs, as thick as this; the rail over the steps; what the balustrade measures. */
const CHEEK = 0.62, RAILED = 1.02, BLOCK = 0.46
const RISE = (from: number) => (TOP - from) / STAIRS.steps, TREAD = (YARD.west - STAIRS.foot) / STAIRS.steps
/** How high the street lies before the first step. */
const street = (ground: Ground) => ground(STAIRS.foot - 0.2, (STAIRS.north + STAIRS.south) / 2)
/** The middle of both cheeks. */
const CHEEKS = [STAIRS.north - CHEEK / 2, STAIRS.south + CHEEK / 2]

/** A block of the balustrade with a lid. */
const block = (s: Shape, x: number, z: number, v0: number, v1: number, k = BLOCK) => { s.stand(0, 0, 0).box(x - k, v0, z - k, x + k, v0 + 0.24, z + k, WORN, 'b').box(x - k + 0.06, v0 + 0.24, z - k + 0.06, x + k - 0.06, v1 - 0.16, z + k - 0.06, WORN, 'tb').box(x - k - 0.03, v1 - 0.16, z - k - 0.03, x + k + 0.03, v1, z + k + 0.03, WORN) }

function stairs(s: Shape, ground: Ground) {
  const { north, south, foot, steps } = STAIRS, low = street(ground), rise = RISE(low), at = (x: number) => low + ((x - foot) / (YARD.west - foot)) * (TOP - low)
  s.stand(0, 0, 0)
  for (let i = 0; i < steps; i++) {
    const x = foot + TREAD * i, v = low + rise * (i + 1), down = i ? v - rise - 0.02 : v - 1.6
    s.flat([[x, down, north], [x, down, south], [x, v, south], [x, v, north]] as P3[], RISER)
    s.flat([[x - 0.03, v, south], [x + TREAD + 0.01, v, south], [x + TREAD + 0.01, v, north], [x - 0.03, v, north]], STEP).flat([[x - 0.03, v - 0.05, north], [x - 0.03, v - 0.05, south], [x - 0.03, v, south], [x - 0.03, v, north]], STEP)
  }
  for (const z of CHEEKS) {
    s.stand(0, 0, 0); const [z0, z1] = [z - CHEEK / 2, z + CHEEK / 2], mid = foot + (YARD.west - foot) * 0.5
    slab(s, [[foot - 0.3, 0.4], [YARD.west + 0.1, 0.4], [YARD.west + 0.1, TOP + 0.12], [foot - 0.3, at(foot - 0.3) + 0.12]], z0, z1, WORN)
    // The balustrade climbs in two flights between blocks.
    for (const [a, b] of [[foot + 0.1, mid - BLOCK], [mid + BLOCK, YARD.west - BLOCK]] as const) {
      const p = (x: number, v: number): P3 => [x, at(x) + v, z], n = Math.round((b - a) / (small ? 0.62 : 0.36))
      s.bar(p(a, 0.2), p(b, 0.2), 0.36, 0.18, WORN).bar(p(a, RAILED), p(b, RAILED), 0.4, 0.2, WORN).bar(p(a, RAILED + 0.12), p(b, RAILED + 0.12), 0.3, 0.08, WORN)
      for (let i = 0; i < n; i++) { const x = a + ((i + 0.5) / n) * (b - a), v = at(x) + 0.26, h = RAILED - 0.32; s.lathe([[0.08, 0], [0.05, 0.12], [0.11, 0.36], [0.055, 0.72], [0.08, 1]].map(([r, t]) => [r, v + t * h] as const), small ? 4 : 6, WORN, x, z) }
    }
    block(s, foot - 0.25, z, low - 1.2, at(foot) + 1.25); block(s, mid, z, at(mid) - 0.5, at(mid) + 1.3); block(s, YARD.west, z, TOP - 0.2, TOP + 1.28)
  }
}
/** The wall towards the street on either side of the stairs, a balustrade on it. */
function western(s: Shape) {
  for (const [from, to] of [[YARD.north, STAIRS.north - CHEEK], [STAIRS.south + CHEEK, YARD.south + 0.1]]) {
    s.stand(YARD.west, 0, from, Math.PI / 2); const long = to - from
    s.flat([[0, 0.2, 0], [long, 0.2, 0], [long, TOP - 0.1, 0], [0, TOP - 0.1, 0]], OLD)
    moulding(s, 0, long, [[0, 0.2], [0.16, 0.2], [0.16, 2.5], [0.02, 2.62]], WORN, 0, 0, ''); moulding(s, 0, long, [[0, TOP - 0.3], [0.06, TOP - 0.28], [0.18, TOP - 0.12], [0.18, TOP + 0.02], [-0.4, TOP + 0.04]], WORN, 0, 0, '')
    // Corner stones, long and short by turns.
    for (const [u, e] of [[0, 1], [long, -1]]) for (let i = 0; i < 6; i++) { const v = 2.6 + i * 0.41, k = i % 2 ? 0.42 : 0.72; s.box(Math.min(u, u + e * k), v, 0, Math.max(u, u + e * k), v + 0.38, 0.05, WORN, 'k') }
    const n = Math.max(1, Math.round(long / 4.2)), d = long / n
    for (let i = 0; i < n; i++) balusters(s, d * i + (i ? 0.36 : 0.1), d * (i + 1) - (i + 1 < n ? 0.36 : 0.1), TOP + 0.02, -0.2, RAILED, WORN, small ? 0.6 : 0.36, small ? 4 : 6)
    for (let i = 1; i < n; i++) { s.box(d * i - 0.36, TOP, -0.44, d * i + 0.36, TOP + RAILED - 0.12, 0.04, WORN, 'b').box(d * i - 0.42, TOP + RAILED - 0.12, -0.5, d * i + 0.42, TOP + RAILED + 0.08, 0.1, WORN) }
  }
  block(s, YARD.west + 0.2, YARD.north + 0.2, TOP - 0.1, TOP + 1.2); block(s, YARD.west + 0.2, YARD.south - 0.1, TOP - 0.1, TOP + 1.2)
}
/** Low walls with posts of stone and a railing of iron between them, along the other streets; no railing: a wall all the way up. */
function railings(s: Shape, ground: Ground) {
  const { west, east, north, south } = YARD
  for (const [a, b, open] of [[[east, north], [west + 0.6, north], true], [[east, south], [east, north], true], [[CUBE.east, south], [east, south], false]] as [Spot, Spot, boolean][]) {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]), turn = Math.atan2(b[1] - a[1], b[0] - a[0]), n = Math.max(1, Math.round(long / 4.6)), d = long / n, at = (u: number): Spot => [a[0] + ((b[0] - a[0]) * u) / long, a[1] + ((b[1] - a[1]) * u) / long]
    for (let i = 0; i < n; i++) {
      const [x, z] = at(d * i), [x_, z_] = at(d * (i + 1)), top = Math.max(floor(x), floor(x_)) + (open ? 0.42 : 1.9), foot = Math.min(ground(x, z), ground(x_, z_), floor(x)) - 1.6
      s.stand(x, 0, z, turn).box(0, foot, -0.22, d, top - 0.1, 0.02, WALL, 'btlr').box(-0.02, top - 0.12, -0.3, d + 0.02, top, 0.1, COPE, 'lr')
      if (!open) continue
      const bars = Math.round((d - 0.5) / (small ? 0.34 : 0.165)); for (let k = 1; k < bars; k++) { const u = 0.25 + ((d - 0.5) * k) / bars; s.box(u - 0.012, top, -0.112, u + 0.012, top + 1.32, -0.088, IRON, 'tb').flat([[u - 0.03, top + 1.32, -0.1], [u + 0.03, top + 1.32, -0.1], [u, top + 1.46, -0.1]], IRON, true) }
      for (const v of [0.12, 1.18]) s.box(0.2, top + v - 0.022, -0.12, d - 0.2, top + v + 0.022, -0.08, IRON, 'lr')
    }
    for (let i = 0; i <= n; i++) { const [x, z] = at(d * i), v = floor(x) + (open ? 0 : 0.6); s.stand(x, 0, z, turn).box(-0.28, v - 0.2, -0.38, 0.28, v + 1.72, 0.16, COPE, 'b').box(-0.34, v + 1.72, -0.44, 0.34, v + 1.86, 0.22, COPE).flat([[-0.3, v + 1.86, 0.18], [0.3, v + 1.86, 0.18], [0, v + 2.08, -0.11]], COPE).flat([[0.3, v + 1.86, -0.4], [-0.3, v + 1.86, -0.4], [0, v + 2.08, -0.11]], COPE).flat([[0.3, v + 1.86, 0.18], [0.3, v + 1.86, -0.4], [0, v + 2.08, -0.11]], COPE).flat([[-0.3, v + 1.86, -0.4], [-0.3, v + 1.86, 0.18], [0, v + 2.08, -0.11]], COPE) }
  }
}
/** The floor of flags, level where the land falls away under it. */
function paved(s: Shape) {
  s.stand(0, 0, 0)
  const { west, east, north, south } = YARD, lay = (x0: number, z0: number, x1: number, z1: number, what = FLAGS, over = 0) => s.flat([[x0, floor(x0) + over, z1], [x1, floor(x1) + over, z1], [x1, floor(x1) + over, z0], [x0, floor(x0) + over, z0]], what)
  lay(west, north, 952.05, south + 0.2); for (let x = 952.05; x < east; x += 9.8) { const to = Math.min(x + 9.8, east); lay(x, north, to, x > 1000 ? south : 396); if (x < 1000) lay(x, 418.8, to, south) }
  if (small) return
  for (let x = west + 1.3; x < east; x += 1.3) lay(x, north, x + 0.03, x < 947.8 || x > 1009 ? south : 395.4, SEAM, 0.006)
  for (let z = north + 1.3; z < south; z += 1.3) { lay(west, z, 947.9, z + 0.03, SEAM, 0.006); if (z < 395) for (let x = 947.9; x < east; x += 10.5) lay(x, z, Math.min(x + 10.5, east), z + 0.03, SEAM, 0.006) }
}

/** Fluted posts of iron on the blocks of the stairs; two of them carry lamps that shine at the church. */
const POSTS: { x: number; z: number; bright: boolean }[] = CHEEKS.flatMap((z) => [{ x: STAIRS.foot - 0.25, z, bright: false }, { x: YARD.west, z, bright: true }])
function lampposts(s: Shape, ground: Ground) {
  const low = street(ground)
  for (const { x, z, bright } of POSTS) {
    const v = bright ? TOP + 1.28 : low + 1.25; s.stand(x, v, z); post(s, 3.6, 0.95); s.lathe([[0.06, 3.46], [0.15, 3.56], [0.12, 3.62], [0.17, 3.7], [0.17, 3.76], [0, 3.8]], small ? 6 : 10, IRON)
    if (bright) s.stand(x, v + 3.95, z, -Math.PI / 2 + (z < 407 ? 0.25 : -0.25)).box(-0.2, -0.14, -0.14, 0.2, 0.14, 0.12, IRON).flat([[-0.17, -0.11, 0.125], [0.17, -0.11, 0.125], [0.17, 0.11, 0.125], [-0.17, 0.11, 0.125]], GLOW)
  }
}
/** Who sits on the steps: which step, and where along it. */
const SITTING: [number, number][][] = [[[15, 403.1], [15, 403.85]], [[13, 405.4]], [[16, 409.3], [16, 410], [15, 410.75]], [[10, 411.7], [10, 411]], [[7, 403.3]]]
const RING: Spot[] = [[STAIRS.foot - 0.8, STAIRS.north - 1], [YARD.west, STAIRS.north - 1], [YARD.west, YARD.north], [YARD.east, YARD.north], [YARD.east, YARD.south], [YARD.west, YARD.south], [YARD.west, STAIRS.south + 1], [STAIRS.foot - 0.8, STAIRS.south + 1]]
const { west, east, north, south } = YARD
/** Where wheels and feet are stopped. */
const LINES: Spot[][] = [
  [[west, north], [west, STAIRS.north - CHEEK], [STAIRS.foot - 0.4, STAIRS.north - CHEEK], [STAIRS.foot - 0.1, STAIRS.north], [STAIRS.foot - 0.1, STAIRS.south], [STAIRS.foot - 0.4, STAIRS.south + CHEEK], [west, STAIRS.south + CHEEK], [west, south], [ANNEX.west + 0.6, south + 0.9]],
  [[west, north], [east, north], [east, south], [CUBE.east - 0.8, south], [CUBE.east - 0.8, south + 1.2]],
]

export const yard: Thing = {
  name: 'churchyard of San Jerónimo', holes: [], shut: [RING],
  posts: LINES.flatMap((line) => fence(line, 0.3)), room: LINES.flatMap((line) => fence(line, 0.9)),
  lamps: POSTS.filter((p) => p.bright).map(({ x, z }) => ({ x: x + 1.6, z, high: 4.6, power: 0.8, tone: [1, 0.8, 0.54] as const, reach: 20 })),
  build(s, ground) { paved(s); western(s); stairs(s, ground); railings(s, ground); lampposts(s, ground); s.stand(0, 0, 0) },
  seats: (ground) => {
    const low = street(ground)
    return SITTING.flatMap((group) => { const list = group.map(([i, z]): Seat => ({ x: STAIRS.foot + TREAD * i + 0.17, z, high: low + RISE(low) * (i + 1), look: -Math.PI / 2, of: 'ledge', with: [], taken: null })); for (const q of list) q.with = list; return list })
  },
}
