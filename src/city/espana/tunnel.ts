/**
 * The Cuesta de San Vicente dives under the Plaza de España between two walls. The lane for buses and taxis goes down beside it on a ramp of
 * its own, passes under the pavement and comes out next to the road below.
 */
import type { Town } from '../data'
import { hedge, LAUREL } from '../leafy'
import { paint, type P3, type Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'

type Tunnel = Town['tunnel']
type Point = Tunnel['lane'][number]

const PALE = paint([0.47, 0.46, 0.43], 'stone', { rough: 0.8 }), WALLS = [0.3, 0.27, 0.32].map((v) => paint([v, v * 0.98, v * 0.94], 'stone', { rough: 0.88 })), JOINT = paint([0.1, 0.098, 0.092], 'plain', { rough: 0.95 })
const TAR = paint([0.07, 0.07, 0.071], 'plain', { rough: 0.9 }), EARTH = paint([0.07, 0.05, 0.034], 'plain', { rough: 0.98 }), BLACK = paint([0.004, 0.004, 0.005], 'plain', { rough: 1 }), LIGHT = paint([1, 0.9, 0.72], 'lamp', { glow: 2.6 }), TINT = paint([0.2, 0.2, 0.19], 'stone', { rough: 0.8, glow: 0.1 }), ROOF = paint([0.075, 0.073, 0.07], 'plain', { rough: 0.95, glow: 0.05 })
/** How high the wall stands over the pavement, how thick it is, and how high the openings are over the road. */
const PARAPET = 0.95, THICK = 0.32, CLEAR = { road: 4.5, lane: 3.35 }
/** The mouth of the road, and how far one sees into it. */
export const MOUTH = { x: -863.5, end: -871, dark: -879, z0: -491, z1: -477.4 }

/** All walls in two lines, the road always to their left; clear: over which stretches there is an opening, and how high. */
export function walls({ walls: w }: Tunnel): { line: Point[]; open: Map<number, number> }[] {
  const join = (...parts: { points: Point[]; gap?: number }[]) => {
    const line: Point[] = [], open = new Map<number, number>()
    for (const { points, gap } of parts) {
      const last = line[line.length - 1], same = last && Math.hypot(last[0] - points[0][0], last[1] - points[0][1]) < 0.05
      if (gap) for (let k = line.length - 1; k < line.length - 1 + points.length - (same ? 1 : 0); k++) open.set(k, gap)
      line.push(...(same ? points.slice(1) : points))
    }
    return { line, open }
  }
  const across = (a: Point[], b: Point[]): Point[] => [a[a.length - 1], b[0]]
  return [
    join({ points: w.right }, { points: across(w.right, w.left), gap: CLEAR.lane }, { points: w.left }),
    join({ points: w.between }, { points: w.behind }, { points: across(w.behind, w.north), gap: CLEAR.lane }, { points: w.north }, { points: w.mouth, gap: CLEAR.road }, { points: w.south }),
  ]
}

/** The way to the left of a line at each of its points, drawn out at corners. */
function left(line: Point[]): Spot[] {
  return line.map((p, i) => {
    const a = line[Math.max(i - 1, 0)], b = line[Math.min(i + 1, line.length - 1)], u = Math.hypot(p[0] - a[0], p[1] - a[1]), v = Math.hypot(b[0] - p[0], b[1] - p[1])
    const d0: Spot = u ? [(p[0] - a[0]) / u, (p[1] - a[1]) / u] : [(b[0] - p[0]) / v, (b[1] - p[1]) / v], d1: Spot = v ? [(b[0] - p[0]) / v, (b[1] - p[1]) / v] : d0, more = 1 / Math.max(1 + d0[0] * d1[0] + d0[1] * d1[1], 0.7)
    return [(d0[1] + d1[1]) * more, -(d0[0] + d1[0]) * more]
  })
}

function wall(s: Shape, line: Point[], open: Map<number, number>) {
  const side = left(line), at = (i: number, d: number, y: number): P3 => [line[i][0] + side[i][0] * d, y, line[i][1] + side[i][1] * d]
  let run = 0
  for (let i = 0; i + 1 < line.length; i++) {
    const j = i + 1, [, , r0, g0] = line[i], [, , r1, g1] = line[j], gap = open.get(i), low0 = gap ? r0 + gap : r0 - 0.4, low1 = gap ? r1 + gap : r1 - 0.4, long = Math.hypot(line[j][0] - line[i][0], line[j][1] - line[i][1])
    const face = gap ? PALE : WALLS[Math.floor(run / 4.8) % 3]
    // The inner side, a coping that stands out a little, the outer side.
    s.flat([at(j, 0.04, low1), at(i, 0.04, low0), at(i, 0.04, g0 + 0.2), at(j, 0.04, g1 + 0.2)], face)
    s.flat([at(j, 0.08, g1 + 0.2), at(i, 0.08, g0 + 0.2), at(i, 0.08, g0 + PARAPET), at(j, 0.08, g1 + PARAPET)], PALE).flat([at(j, 0.04, g1 + 0.2), at(i, 0.04, g0 + 0.2), at(i, 0.08, g0 + 0.2), at(j, 0.08, g1 + 0.2)].reverse(), PALE)
    s.flat([at(i, 0.08, g0 + PARAPET), at(i, -THICK, g0 + PARAPET), at(j, -THICK, g1 + PARAPET), at(j, 0.08, g1 + PARAPET)], PALE)
    s.flat([at(i, -THICK, g0 - 0.3), at(j, -THICK, g1 - 0.3), at(j, -THICK, g1 + PARAPET), at(i, -THICK, g0 + PARAPET)], PALE)
    if (gap) s.flat([at(i, 0.04, low0), at(j, 0.04, low1), at(j, -THICK - 0.3, low1), at(i, -THICK - 0.3, low0)], PALE)
    else if (Math.floor((run + long) / 4.8) > Math.floor(run / 4.8) && g1 - r1 > 0.4) {
      const t = [(line[j][0] - line[i][0]) / long, (line[j][1] - line[i][1]) / long], p = (d: number, y: number): P3 => { const q = at(j, 0.044, y); return [q[0] + t[0] * d, y, q[2] + t[1] * d] }
      s.flat([p(0.012, low1), p(-0.012, low1), p(-0.012, g1 + 0.2), p(0.012, g1 + 0.2)], JOINT)
    }
    run += long
  }
  // Where a wall begins and ends one sees how thick it is.
  for (const [i, way] of [[0, 1], [line.length - 1, -1]]) { const g = line[i][3], q: P3[] = [at(i, 0.08, g - 0.3), at(i, -THICK, g - 0.3), at(i, -THICK, g + PARAPET), at(i, 0.08, g + PARAPET)]; s.flat(way > 0 ? q : q.reverse(), PALE) }
}

/** A dark way between two openings: its left and right side seen from above in the direction of the line, floor and ceiling. */
function inside(s: Shape, a: Spot[], b: Spot[], low: number[], clear: number, floor: boolean) {
  for (let i = 0; i + 1 < a.length; i++) {
    const j = i + 1, p = (q: Spot, y: number): P3 => [q[0], y, q[1]], [l0, l1] = [low[i], low[j]], t0 = l0 + clear, t1 = l1 + clear
    s.flat([p(a[i], l0 - 0.3), p(a[j], l1 - 0.3), p(a[j], t1), p(a[i], t0)], TINT).flat([p(b[j], l1 - 0.3), p(b[i], l0 - 0.3), p(b[i], t0), p(b[j], t1)], TINT)
    s.flat([p(a[i], t0), p(a[j], t1), p(b[j], t1), p(b[i], t0)], ROOF)
    if (floor) s.flat([p(b[i], l0), p(b[j], l1), p(a[j], l1), p(a[i], l0)], TAR)
    // Tubes of light along both sides of the ceiling, with a gap after each.
    const m = (u: Spot, v: Spot, k: number): Spot => [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k]
    for (const k of [0.16, 0.84]) { const e = m(m(a[i], b[i], k), m(a[j], b[j], k), 0.15), f = m(m(a[i], b[i], k), m(a[j], b[j], k), 0.72); s.bar([e[0], t0 - 0.12 + (t1 - t0) * 0.15, e[1]], [f[0], t0 - 0.12 + (t1 - t0) * 0.72, f[1]], 0.16, 0.07, LIGHT) }
  }
}
const along = (a: Spot, b: Spot, n: number): Spot[] => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n])

/** How high the asphalt lies where it runs under the pavement or the park, if it does so at a place. */
export function below({ lane, level }: Tunnel) {
  const [x0, z0] = lane[0], [x1, z1] = lane[lane.length - 1], l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l
  return (x: number, z: number): number | undefined => {
    if (x < MOUTH.x && x > -900 && z > MOUTH.z0 - 4 && z < MOUTH.z1 + 4) return level
    const s = (x - x0) * ux + (z - z0) * uz
    if (s < 0 || s > l || Math.abs((x - x0) * uz - (z - z0) * ux) > 2.6) return undefined
    const k = (s / l) * (lane.length - 1), i = Math.min(Math.floor(k), lane.length - 2)
    return lane[i][2] + (lane[i + 1][2] - lane[i][2]) * (k - i)
  }
}

export const tunnel = (t: Tunnel): Thing => {
  const lines = walls(t), { right, left: other, behind, north } = t.walls, first = (p: Point): Spot => [p[0], p[1]], under = below(t), level = t.level
  const a = [first(right[right.length - 1]), first(other[0])], b = [first(behind[behind.length - 1]), first(north[0])]
  const solid = lines.map(({ line }) => line.map(first))
  const deep: Spot[] = [[MOUTH.end + 2, MOUTH.z0], [MOUTH.end + 2, MOUTH.z1]]
  return {
    name: 'tunnel under the Plaza de España', holes: [], room: [], lamps: [],
    // Wheels keep off the walls and stay out of the dark.
    posts: [...lines.flatMap(({ line, open }) => { const out: Spot[][] = [[first(line[0])]]; for (let i = 0; i + 1 < line.length; i++) if (open.get(i) === CLEAR.road) out.push([]); else out[out.length - 1].push(...(out[out.length - 1].length ? [] : [first(line[i])]), first(line[i + 1])); return out.filter((l) => l.length > 1).flatMap((l) => fence(l, 0.24)) }), ...fence(deep, 0.3)],
    shut: [solid[0], solid[1], [[MOUTH.x, MOUTH.z0], [MOUTH.x, MOUTH.z1], [MOUTH.end, MOUTH.z1], [MOUTH.end, MOUTH.z0]]],
    build(s, ground) {
      s.stand(0, 0, 0, 0)
      for (const { line, open } of lines) wall(s, line, open)
      // Under the pavement, from one opening to the other.
      const n = 9, north_ = along(a[0], b[1], n), south = along(a[1], b[0], n), low = north_.map((p, i) => (i === 0 ? right[right.length - 1][2] : i === n ? north[0][2] : under((p[0] + south[i][0]) / 2, (p[1] + south[i][1]) / 2)!))
      inside(s, south, north_, low, CLEAR.lane, true)
      // Under the park, as far as light falls in; then it is dark.
      const m = 5, far = along([MOUTH.x, MOUTH.z0], [MOUTH.dark, MOUTH.z0], m), near = along([MOUTH.x, MOUTH.z1], [MOUTH.dark, MOUTH.z1], m)
      inside(s, near, far, far.map(() => level), CLEAR.road, false)
      s.flat([[MOUTH.end, level, MOUTH.z0], [MOUTH.dark, level, MOUTH.z0], [MOUTH.dark, level, MOUTH.z1], [MOUTH.end, level, MOUTH.z1]], TAR)
      s.flat([[MOUTH.dark, level - 0.3, MOUTH.z1], [MOUTH.dark, level - 0.3, MOUTH.z0], [MOUTH.dark, level + CLEAR.road, MOUTH.z0], [MOUTH.dark, level + CLEAR.road, MOUTH.z1]], BLACK)
      // The earth over the mouth, where the pavement has its hole.
      top(ground).forEach((q) => s.flat(q, EARTH))
    },
    leafy(s, ground) { for (let x = MOUTH.x - 1.1; x > MOUTH.end + 0.4; x -= 1.45) hedge(s, [[x, MOUTH.z0 + 0.4], [x, (MOUTH.z0 + MOUTH.z1) / 2], [x, MOUTH.z1 - 0.4]], cover(ground)(x, (MOUTH.z0 + MOUTH.z1) / 2) - 0.45, 1.25, 1.05, LAUREL) },
  }
}
/** How high the earth lies over the mouth: as beside it, for in its midst one finds only the road. */
const cover = (ground: (x: number, z: number) => number) => (x: number, z: number) => { const a = ground(x, MOUTH.z0 - 0.6), b = ground(x, MOUTH.z1 + 0.6), k = (z - MOUTH.z0) / (MOUTH.z1 - MOUTH.z0); return a + (b - a) * k }
function top(ground: (x: number, z: number) => number): P3[][] {
  const h = cover(ground), xs = [MOUTH.x - 0.2, (MOUTH.x + MOUTH.end) / 2, MOUTH.end - 0.1], zs = [0, 0.25, 0.5, 0.75, 1].map((k) => MOUTH.z0 - 0.1 + (MOUTH.z1 - MOUTH.z0 + 0.2) * k), out: P3[][] = [], p = (x: number, z: number): P3 => [x, h(x, z) + 0.02, z]
  for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < zs.length; j++) out.push([p(xs[i + 1], zs[j + 1]), p(xs[i], zs[j + 1]), p(xs[i], zs[j]), p(xs[i + 1], zs[j])])
  return out
}
