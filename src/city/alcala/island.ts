/** What stands on the island of the Puerta de Alcalá and on the pavement across the street: the lamps that light the gate from the beds and from the floor, a stone that tells of it, and the milestone of the drovers' road that has come through here for longer than the gate stands. */
import { small } from '../../core/small'
import { grown, lid, oblong, run, slab } from '../espana/mould'
import { paint, type P3, type Shape } from '../shape'
import { letter, write } from '../strokes'
import { fence, turned, type Spot, type Thing } from '../thing'
import { joints } from './gate/plan'
import { by, GATE } from './places'

type Ground = (x: number, z: number) => number

/** Boxes with a lamp in the grey beds, u and w in the frame of the gate; each looks at the wall before it. */
export const FLOODS: readonly Spot[] = [[-20.2, 12], [-10, 12], [9.8, 12], [20.4, 12], [-19.6, -12], [-9.6, -12], [9.6, -12], [20.4, -12]]
/** Lamps let into the floor, one before every pedestal and two in every arch. */
export const FLUSH: readonly Spot[] = [...[-20.9, -14.95, -7.31, -4.8, 4.8, 7.31, 14.95, 20.9].flatMap((u): Spot[] => [[u, Math.abs(u) < 7 ? 7.6 : 5.8], [u, Math.abs(u) < 7 ? -6.9 : -4.7]]), ...[-11, 0, 11].flatMap((c): Spot[] => [[c - 1.95, 0.5], [c + 1.95, 0.5]])]
/** The stone beside the way that comes from the Calle de Alcalá, read as one walks up to the gate. */
export const STONE = { u: -5, w: -26.6, turn: GATE.turn + Math.PI - 0.25 } as const
/** The milestone, its face to the street. */
export const MILE = { x: 1215.7, z: -253.7, turn: 0.32 } as const

const STEEL = paint([0.075, 0.075, 0.078], 'plain', { rough: 0.5, metal: 0.5 }), RIM = paint([0.3, 0.3, 0.31], 'plain', { rough: 0.35, metal: 0.8 }), GLASS = paint([0.5, 0.46, 0.38], 'lamp', { rough: 0.1, glow: 2.6 })
const PALE = paint([0.56, 0.545, 0.505], 'stone', { rough: 0.7 }), GRANITE = paint([0.35, 0.34, 0.325], 'stone', { rough: 0.88 }), CUT = paint([0.1, 0.095, 0.09], 'stone', { rough: 0.9, shade: 0.3 }), PLATE = paint([0.2, 0.19, 0.17], 'plain', { rough: 0.45, metal: 0.7 }), PRINT = paint([0.68, 0.66, 0.6], 'plain', { rough: 0.6 })

function flood(s: Shape) {
  s.box(-0.05, -0.2, -0.05, 0.05, 0.12, 0.05, STEEL, 'tb').box(-0.2, 0.1, -0.14, 0.2, 0.14, 0.1, STEEL)
  slab(s, [[-0.14, 0.14], [0.1, 0.14], [0.02, 0.38], [-0.14, 0.32]], -0.22, 0.22, STEEL, true)
  const on = (u: number, k: number): P3 => [u, 0.14 + 0.24 * k + 0.004, 0.1 - 0.08 * k + 0.004]; s.flat([on(-0.19, 0.1), on(0.19, 0.1), on(0.19, 0.9), on(-0.19, 0.9)], GLASS)
}
function flush(s: Shape) { s.lathe([[0.16, 0.002], [0.155, 0.012], [0.115, 0.014]], 16, RIM).lathe([[0.115, 0.013], [0, 0.013]], 16, GLASS) }
/** A low block, higher at the back, with a plate of bronze on its slope. */
function told(s: Shape) {
  const long = 0.8, up = (w: number) => 0.5 - ((w + 0.36) / 0.72) * 0.24, at = (u: number, v: number, by = 0.004): P3 => { const w = 0.33 - v; return [u, up(w) + by, w] }
  slab(s, [[-0.36, -0.3], [0.36, -0.3], [0.36, up(0.36) - 0.02], [0.34, up(0.34)], [-0.34, up(-0.34)], [-0.36, up(-0.36) - 0.02]], -long, long, PALE, true)
  s.flat([at(-0.68, 0.08), at(0.68, 0.08), at(0.68, 0.58), at(-0.68, 0.58)], PLATE)
  if (small) return
  letter(s, 'PUERTA DE ALCALÁ', 0.055, 0.009, PRINT, (u, v) => at(u, 0.46 + v, 0.007)); letter(s, 'MADRID MDCCLXXVIII', 0.032, 0.006, PRINT, (u, v) => at(u, 0.4 + v, 0.007))
  // Two columns of small print, and the gate itself in outline between them.
  for (const c of [-0.44, 0.44]) for (let i = 0; i < 7; i++) { const v = 0.34 - i * 0.034, half = i === 6 ? 0.1 : 0.19; s.flat([at(c - 0.19, v, 0.007), at(c - 0.19 + half * 2, v, 0.007), at(c - 0.19 + half * 2, v + 0.011, 0.007), at(c - 0.19, v + 0.011, 0.007)], PRINT) }
  const line = (l: Spot[]) => { for (let i = 0; i + 1 < l.length; i++) { const [a, b] = [l[i], l[i + 1]], n = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (-(b[1] - a[1]) / n) * 0.0025, y = ((b[0] - a[0]) / n) * 0.0025; s.flat([at(a[0] - x, a[1] - y, 0.007), at(b[0] - x, b[1] - y, 0.007), at(b[0] + x, b[1] + y, 0.007), at(a[0] + x, a[1] + y, 0.007)], PRINT, true) } }
  line([[-0.19, 0.14], [-0.19, 0.25], [-0.055, 0.25], [-0.055, 0.3], [0, 0.325], [0.055, 0.3], [0.055, 0.25], [0.19, 0.25], [0.19, 0.14], [-0.19, 0.14]])
  for (const c of [-0.098, 0, 0.098]) line([[c - 0.022, 0.14], [c - 0.022, 0.2], [c - 0.012, 0.218], [c + 0.012, 0.218], [c + 0.022, 0.2], [c + 0.022, 0.14]])
}
/** A block of granite as high as a table, round at the top, with what it says cut into its face. */
function mile(s: Shape) {
  const half = 0.27, deep = 0.17, n = small ? 5 : 12, top = Array.from({ length: n + 1 }, (_, i): Spot => { const a = (i / n) * Math.PI; return [Math.cos(a) * half, 0.74 + Math.sin(a) * 0.14] })
  slab(s, [[-half, -0.3], [half, -0.3], ...top], -deep, deep, GRANITE)
  const foot = oblong(-half - 0.09, half + 0.09, -deep - 0.09, deep + 0.09); run(s, foot, [[0, -0.2], [0, 0.05], [-0.02, 0.07]], GRANITE); lid(s, grown(foot, -0.02), 0.07, GRANITE)
  if (small) return
  write(s, 'CAÑADA', 0, 0.6, deep, 0.075, 0.014, CUT, 0.003); write(s, 'REAL', 0, 0.47, deep, 0.075, 0.014, CUT, 0.003); write(s, 'MADRID', 0, 0.29, deep, 0.06, 0.011, CUT, 0.003)
  joints(s, [[[-0.2, 0.42], [0.2, 0.42]]], deep + 0.003, 0.01)
}

const placed = FLOODS.map(([u, w]) => by(u, w)), read: Spot = by(STONE.u, STONE.w), stone = { x: read[0], z: read[1], turn: STONE.turn }
export const island: Thing = {
  name: 'island of the Puerta de Alcalá', holes: [], lamps: [],
  posts: [...placed.map(([x, z]) => ({ x, z, r: 0.28 })), ...fence([turned(stone, -0.55, 0), turned(stone, 0.55, 0)], 0.38), { x: MILE.x, z: MILE.z, r: 0.34 }],
  room: [...fence([turned(stone, -0.6, 0), turned(stone, 0.6, 0)], 0.9), { x: MILE.x, z: MILE.z, r: 1 }],
  build(s, ground: Ground) {
    placed.forEach(([x, z], i) => { s.stand(x, ground(x, z), z, GATE.turn + (FLOODS[i][1] > 0 ? Math.PI : 0)); flood(s) })
    for (const spot of FLUSH) { const [x, z] = by(...spot); s.stand(x, ground(x, z), z); flush(s) }
    s.stand(stone.x, ground(stone.x, stone.z), stone.z, stone.turn); told(s); s.stand(MILE.x, ground(MILE.x, MILE.z), MILE.z, MILE.turn); mile(s); s.stand(0, 0, 0)
  },
}
