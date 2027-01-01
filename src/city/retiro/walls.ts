/** What holds the land about the Parterre: long walls of granite to the north and south with iron on them, two bent ones between which the ramps climb, the high one behind the round pool; the low parapets of the court behind the gate; all steps. */
import { small } from '../../core/small'
import { lid, oblong, run } from '../espana/mould'
import type { Town } from '../data'
import type { Jet } from '../jets'
import { paint, type P3, type Shape } from '../shape'
import { divided, fence, type Spot, type Thing } from '../thing'
import { ASCENT, COURT, RAMP, ROUND, SIDES, TERRACE, UPPER } from './places'
import { ball, GRANITE, POOL, SMOOTH, WORN, type Ground } from './plan'
import { BLACK } from './walk'

const MOUTH = paint([0.16, 0.155, 0.14], 'stone', { rough: 0.8, shade: 0.3 })
/** A wall: how thick, how far its top stands out, how much higher than the land behind it that lies; the iron on it, a post so often, a bar so often. */
const THICK = 0.5, LIP = 0.07, OVER = 0.24, IRON = { high: 0.95, post: 3.2, bar: small ? 0.45 : 0.165 } as const
const arc = (r: number, from: number, to: number): Spot[] => { const n = Math.ceil(Math.abs(to - from) / (small ? 8 : 4)); return Array.from({ length: n + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [ROUND.x + r * Math.cos(a), ROUND.z + r * Math.sin(a)] }) }
/** To the right of every point of a line as one walks along it. */
const rights = (line: Spot[]) => line.map((_, i): Spot => { const a = line[Math.max(i - 1, 0)], b = line[Math.min(i + 1, line.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] })
const lower = (line: Spot[]) => line.slice(1).flatMap((b, i) => { const a = line[i]; return divided([a, b], small ? 5 : 2.4).slice(i ? 1 : 0) })

/** The long walls, each with the garden to its left: the southern one round to the steps above the landing, from there the northern one. */
const around = (outline: Spot[]): [Spot[], Spot[]] => {
  const east = outline.findIndex(([x, z]) => Math.abs(x - 1381.2) < 0.01 && z > ROUND.z), south = outline.findIndex(([x, z]) => x < 1185 && z > 374)
  return [[[1186, outline[south][1] - 0.07], ...outline.slice(south + 1, east)], [...outline.slice(east + 2), [1186, 269.1]]]
}
/** Between the ramps and the garden, and under the landing. */
const DROP = { x: 1372.75, half: 5.76 } as const
const INNER: Spot[] = [...arc(RAMP.in - 0.25, 79, RAMP.to), ...arc(RAMP.in - 0.25, -RAMP.to, -79)]
/** The pool under it: half round, its wall. */
const NICHE = { x: 1372.7, z: 318.2, r: 5.5, high: 0.42 } as const
const BENT = small ? 8 : 18
/** From its northern end round to the southern one. */
const shell = (r: number): Spot[] => Array.from({ length: BENT + 1 }, (_, i) => { const a = Math.PI * (1.5 - i / BENT); return [NICHE.x + Math.cos(a) * r, NICHE.z + Math.sin(a) * r * 0.9] })

/** How high the land behind a wall lies. */
const behind = (line: Spot[], ground: Ground) => { const right = rights(line); return line.map(([x, z], i) => Math.max(ground(x + right[i][0] * 0.95, z + right[i][1] * 0.95), ground(x - right[i][0] * 0.3, z - right[i][1] * 0.3))) }
function wall(s: Shape, bent: Spot[], ground: Ground) {
  const line = lower(bent), low = behind(line, ground)
  s.stand(0, 0, 0).drawn(line, low, [[0, -5], [0, 0.02]], GRANITE).drawn(line, low, [[0, 0.02], [-LIP, 0.06], [-LIP, OVER - 0.03], [0.03 - LIP, OVER], [THICK + LIP - 0.03, OVER], [THICK + LIP, OVER - 0.03], [THICK + LIP, -0.4]], SMOOTH)
}
/** Iron along the middle of a wall. */
function iron(s: Shape, bent: Spot[], ground: Ground) {
  const line = lower(bent), low = behind(line, ground), right = rights(line), at = line.map(([x, z], i): P3 => [x + right[i][0] * THICK * 0.5, low[i] + OVER, z + right[i][1] * THICK * 0.5]), up = (p: P3, v: number): P3 => [p[0], p[1] + v, p[2]]
  s.stand(0, 0, 0)
  at.slice(1).forEach((b, i) => {
    const a = at[i], long = Math.hypot(b[0] - a[0], b[2] - a[2]), many = Math.max(1, Math.round(long / IRON.bar)), on = (t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
    for (const v of [0.1, IRON.high - 0.13, IRON.high]) s.bar(up(a, v), up(b, v), v === IRON.high ? 0.05 : 0.03, 0.025, BLACK)
    for (let k = 1; k < many; k++) { const [x, y, z] = on(k / many); s.box(x - 0.009, y + 0.1, z - 0.009, x + 0.009, y + IRON.high, z + 0.009, BLACK, 'tb') }
    s.box(a[0] - 0.022, a[1], a[2] - 0.022, a[0] + 0.022, a[1] + IRON.high + 0.06, a[2] + 0.022, BLACK, 'b')
  })
}

/** Steps from their foot to their head, as wide as they are: middle of the foot, of the head, half the width. They stand as high as the ground does there. */
function flight(s: Shape, [ax, az]: Spot, [bx, bz]: Spot, half: number, ground: Ground) {
  const long = Math.hypot(bx - ax, bz - az), [dx, dz] = [(bx - ax) / long, (bz - az) / long], side = (x: number, z: number, e: number): Spot => [x - dz * half * e, z + dx * half * e], h = (x: number, z: number, e: number, t: number) => { const [p, q] = side(x, z, e * 0.94); return ground(p + dx * t, q + dz * t) }
  const low = [-1, 1].map((e) => h(ax, az, e, -0.06)), high = [-1, 1].map((e) => h(bx, bz, e, 0.08)), n = Math.max(2, Math.round((high[0] + high[1] - low[0] - low[1]) / 2 / 0.155)), deep = long / n
  s.stand(0, 0, 0)
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, k = (i + 1) / n, at = (e: -1 | 1): P3 => { const [x, z] = side(ax + (bx - ax) * t, az + (bz - az) * t, e), j = e > 0 ? 1 : 0; return [x, low[j] + (high[j] - low[j]) * k - 0.25, z] }; s.bar(at(-1), at(1), deep + 0.02, 0.5, SMOOTH) }
}
const mid = (a: number, b: number) => (a + b) / 2
const FLIGHTS: readonly (readonly [Spot, Spot, number])[] = [
  [[ASCENT.x0, mid(ASCENT.z0, ASCENT.z1)], [ASCENT.x1, mid(ASCENT.z0, ASCENT.z1)], (ASCENT.z1 - ASCENT.z0) / 2],
  [[mid(SIDES[0].x0, SIDES[0].x1), SIDES[0].z1], [mid(SIDES[0].x0, SIDES[0].x1), SIDES[0].z0], (SIDES[0].x1 - SIDES[0].x0) / 2],
  [[mid(SIDES[1].x0, SIDES[1].x1), SIDES[1].z0], [mid(SIDES[1].x0, SIDES[1].x1), SIDES[1].z1], (SIDES[1].x1 - SIDES[1].x0) / 2],
  [[UPPER.from, ROUND.z - 0.1], [UPPER.to, ROUND.z - 0.1], 5.72],
]
/** The parapets of the court, each with what lies lower to its left: between the steps on both sides, and along the edge of the terrace to the street. */
const PARAPETS: readonly Spot[][] = [
  [[ASCENT.x1 + 0.2, ASCENT.z0], [COURT.x1, ASCENT.z0], [COURT.x1, COURT.z0], [SIDES[0].x1, COURT.z0], [SIDES[0].x1, SIDES[0].z0 - 0.2]],
  [[SIDES[1].x1, SIDES[1].z1 + 0.2], [SIDES[1].x1, COURT.z1], [COURT.x1, COURT.z1], [COURT.x1, ASCENT.z1], [ASCENT.x1 + 0.2, ASCENT.z1]],
  [[COURT.x0, SIDES[0].z0 - 0.2], [COURT.x0, COURT.z0], [TERRACE.x, COURT.z0], [TERRACE.x, TERRACE.z0 - TERRACE.out + 0.5]],
  [[TERRACE.x, TERRACE.z1 + TERRACE.out - 0.5], [TERRACE.x, COURT.z1], [COURT.x0, COURT.z1], [COURT.x0, SIDES[1].z1 + 0.2]],
]
const LOW = { high: 0.46, thick: 0.44 } as const
function parapet(s: Shape, bent: Spot[], ground: Ground) {
  s.stand(0, 0, 0)
  bent.slice(1).forEach((b, i) => {
    const line = divided([bent[i], b], 3), low = behind(line, ground), { high, thick } = LOW
    s.drawn(line, low, [[0, -1.6], [0, high - 0.16]], GRANITE).drawn(line, low, [[0, high - 0.16], [-0.04, high - 0.14], [-0.04, high - 0.02], [-0.02, high], [thick + 0.02, high], [thick + 0.04, high - 0.02], [thick + 0.04, high - 0.14], [thick, high - 0.16], [thick, -0.5]], SMOOTH)
  })
  // A block at every end and corner.
  const line = bent.slice(), low = behind(line, ground), right = rights(line); line.forEach(([x, z], i) => { const c = [x + right[i][0] * 0.22, z + right[i][1] * 0.22], h = 0.33; s.box(c[0] - h, low[i] - 1.6, c[1] - h, c[0] + h, low[i] + LOW.high + 0.13, c[1] + h, SMOOTH, 'b') })
}

function niche(s: Shape, ground: Ground) {
  // The high wall: three fields between flat pillars, in the middle one a head that spouts.
  const top = ground(DROP.x + 1.2, ROUND.z) + OVER, water = ground(NICHE.x - 2, NICHE.z), foot = ground(NICHE.x - 7, NICHE.z), h = DROP.half
  // Facing the garden: u to the south, the front to the west.
  s.stand(DROP.x, 0, ROUND.z, Math.PI / 2)
  s.box(-h, water - 0.6, -0.5, h, top - 0.22, 0, GRANITE, 'kb').box(-h - 0.1, top - 0.22, -0.56, h + 0.1, top, 0.09, SMOOTH, '')
  for (const u of [-1.9, 1.9]) s.box(u - 0.34, water - 0.6, 0, u + 0.34, top - 0.22, 0.1, SMOOTH, 'kb')
  // Where the bent walls meet it, a pillar with a cap.
  for (const e of [-1, 1]) s.box(e * h - 0.5, water - 0.6, -0.5, e * h + 0.5, top - 0.1, 0.42, SMOOTH, 'b').box(e * h - 0.58, top - 0.1, -0.56, e * h + 0.58, top + 0.06, 0.5, SMOOTH)
  s.lathe([[0, 0], [0.4, 0.02], [0.52, 0.1], [0.5, 0.2], [0.34, 0.3]].map(([r, y]) => [r, water + 1.02 + y] as const), 12, MOUTH, 0, 0.1); const n = small ? 8 : 18; s.lathe(Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * Math.PI; return [Math.cos(a) * 0.32 * (i < 4 ? 0.86 : 1), water + 1.9 + Math.sin(a) * 0.38] as const }), n, SMOOTH, 0, 0.1); ball(s, 0, water + 1.79, 0.36, 0.1, MOUTH, n)
  for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI * 1.3 - Math.PI * 0.15; ball(s, Math.cos(a) * 0.38, water + 1.98 + Math.sin(a) * 0.38, 0.1, 0.13, SMOOTH, small ? 5 : 8) }
  // The wall of the pool.
  s.stand(0, 0, 0); const rim = shell(NICHE.r), up = foot + NICHE.high
  run(s, rim, [[0.4, foot - 0.3], [0.4, up - 0.14], [0.46, up - 0.1], [0.46, up], [-0.05, up], [-0.05, up - 0.05], [0, up - 0.08], [0, water - 0.5]], SMOOTH, false)
}

/** Both pools of the Parterre: a low wall of pale granite along their outline, and water that leaps in the middle. */
const ccw = (line: Spot[]) => (line.reduce((t, [x, z], i) => { const [p, q] = line[(i + 1) % line.length]; return t + x * q - p * z }, 0) > 0 ? line.slice().reverse() : line)
const centre = (line: Spot[]): Spot => [0, 1].map((k) => (Math.min(...line.map((p) => p[k])) + Math.max(...line.map((p) => p[k]))) / 2) as Spot
const BRIM = { wide: 0.4, high: 0.5 } as const

export const walls = ({ park }: Town): Thing[] => {
  const long = around(park.outline), pools = park.pools.map(ccw)
  return [
    {
      name: 'walls of the Parterre', holes: [], lamps: [], room: [], until: 700,
      posts: [...long, INNER, ...PARAPETS].flatMap((l) => fence(l, 0.3)),
      build(s, ground) {
        for (const l of [...long, arc(RAMP.in - 0.25, 79, RAMP.to), arc(RAMP.in - 0.25, -RAMP.to, -79)]) wall(s, l, ground)
        niche(s, ground); for (const l of PARAPETS) parapet(s, l, ground); for (const [a, b, half] of FLIGHTS) flight(s, a, b, half, ground)
        // Cheeks beside the upper steps.
        for (const e of [-1, 1]) { const z = ROUND.z - 0.1 + e * 6, a = ground(UPPER.from, ROUND.z), b = ground(UPPER.to + 0.2, ROUND.z); s.stand(0, 0, 0).bar([UPPER.from - 0.1, a + 0.05, z], [UPPER.to + 0.2, b + 0.05, z], 0.55, 0.9, SMOOTH, [0, 1, 0], true); for (const [x, y] of [[UPPER.from - 0.2, a], [UPPER.to + 0.3, b]]) { s.box(x - 0.4, y - 0.8, z - 0.4, x + 0.4, y + 0.85, z + 0.4, SMOOTH, 'b').box(x - 0.46, y + 0.85, z - 0.46, x + 0.46, y + 0.98, z + 0.46, SMOOTH); ball(s, x, y + 1.25, z, 0.28, SMOOTH, 12) } }
        s.stand(0, 0, 0)
      },
    },
    {
      name: 'iron on the walls of the Parterre', holes: [], lamps: [], room: [], posts: [], until: 190,
      build(s, ground) { for (const l of [...long, INNER]) iron(s, l, ground); s.stand(0, 0, 0) },
    },
    {
      name: 'pools of the Parterre', holes: [], lamps: [], until: 420, room: [], shut: pools,
      posts: [...pools.flatMap((p) => fence(p, 0.35, true)), ...fence(shell(NICHE.r), 0.35)],
      build(s, ground) {
        for (const p of pools) {
          const [x, z] = centre(p), water = ground(x, z), y = ground(x, Math.min(...p.map((q) => q[1])) - 1.5), up = y + BRIM.high; s.stand(0, 0, 0)
          run(s, p, [[BRIM.wide, y - 0.3], [BRIM.wide, up - 0.15], [BRIM.wide + 0.07, up - 0.11], [BRIM.wide + 0.07, up - 0.02], [BRIM.wide + 0.05, up], [-0.03, up], [-0.05, up - 0.02], [-0.05, up - 0.08], [0, up - 0.1], [0, water - 0.4]], SMOOTH)
          // In the middle a bowl on a low foot.
          s.stand(x, water, z); const line = oblong(-0.55, 0.55, -0.55, 0.55); run(s, line, [[0, -0.5], [0, 0.18], [-0.08, 0.24]], WORN); lid(s, oblong(-0.47, 0.47, -0.47, 0.47), 0.24, WORN)
          s.lathe([[0.3, 0.24], [0.16, 0.34], [0.13, 0.62], [0.3, 0.74], [0.72, 0.86], [0.9, 1.02], [0.88, 1.07], [0.8, 1.04], [0.2, 0.96], [0, 0.96]], small ? 10 : 22, SMOOTH).lathe([[0.78, 1.035], [0, 1.036]], small ? 10 : 22, POOL)
        }
        s.stand(0, 0, 0)
      },
      jets: (ground) => [
        ...pools.map((p) => {
          const [x, z] = centre(p), y = ground(x, z), n = small ? 5 : 10, ring = Array.from({ length: n }, (_, i): Jet => { const a = (i / n) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a); return { a: [x + c * 0.86, y + 1.06, z + d * 0.86], b: [x + c * 1.25, y, z + d * 1.25], top: 0.12, share: 0.22, fine: true } })
          return { x, z, jets: [{ a: [x, y + 1.05, z], b: [x + 0.14, y + 1.03, z + 0.08], top: 2.1 } as Jet, ...ring] }
        }),
        { x: NICHE.x - 0.4, z: ROUND.z, jets: [{ a: [NICHE.x - 0.5, ground(NICHE.x - 2, NICHE.z) + 1.78, ROUND.z], b: [NICHE.x - 1.5, ground(NICHE.x - 2, NICHE.z), ROUND.z], top: 0.05, share: 0.4, fine: true }] },
      ],
    },
  ]
}
