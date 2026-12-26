/** Benches of granite as long as a bus along the curve of the houses, light under their lip, room for many who sit back to back. */
import type { Seat } from '../seats'
import { paint, type Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { BENCHES } from './places'

/** Half as wide, how high one sits, how far the slab reaches over its foot. */
const HALF = 0.4, HIGH = 0.45, LIP = 0.11
const SLAB = paint([0.33, 0.32, 0.305], 'stone', { rough: 0.5 }), FOOT = paint([0.13, 0.125, 0.12], 'stone', { rough: 0.8, shade: 0.35 }), JOINT = paint([0.05, 0.05, 0.048], 'plain', { rough: 0.9 }), LIGHT = paint([1, 0.5, 0.13], 'lamp', { glow: 1.9 })

/** A line with a point at least every so many metres. */
export function divided(line: Spot[], step: number): Spot[] {
  const out: Spot[] = [line[0]]
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]) }
  return out
}
const lines = BENCHES.map((line) => divided(line, 1.4))

/** How far a place is from the middle of a bench. */
const off = (line: Spot[], x: number, z: number) => Math.min(...line.slice(1).map(([bx, bz], i) => { const [ax, az] = line[i], dx = bx - ax, dz = bz - az, t = Math.min(Math.max(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0), 1); return Math.hypot(ax + dx * t - x, az + dz * t - z) }))
/** On both sides, those of one side between those of the other. */
export function seats(line: Spot[], ground: (x: number, z: number) => number): Seat[] {
  const list: Seat[] = [], SIDE = 0.2, STEP = 0.72
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], long = Math.hypot(bx - ax, bz - az), [dx, dz] = [(bx - ax) / long, (bz - az) / long], n = Math.floor((long - 0.5) / STEP)
    for (const side of [1, -1]) for (let k = 0; k <= n; k++) {
      const t = long / 2 + (k - n / 2 + (side > 0 ? 0 : 0.18)) * STEP, [nx, nz] = [-dz * side, dx * side], x = ax + dx * t + nx * SIDE, z = az + dz * t + nz * SIDE
      // In the crook of a bench there is no room for knees, nor for two at one place.
      if (off(line, x + nx * 0.62, z + nz * 0.62) < HALF + 0.3 || list.some((s) => Math.hypot(s.x - x, s.z - z) < 0.39)) continue
      list.push({ x, z, high: ground(x, z) + HIGH, look: Math.atan2(nx, -nz), of: 'ledge', with: list, taken: null })
    }
  }
  return list
}

export const benches: Thing = {
  name: 'benches',
  holes: [],
  posts: lines.flatMap((line) => fence(line, HALF)),
  room: lines.flatMap((line) => line.map(([x, z]) => ({ x, z, r: 0.95 }))),
  lamps: BENCHES.flatMap((line) => divided(line, 3).map(([x, z]) => ({ x, z, high: 0.3, power: 0.2, tone: [1, 0.68, 0.32], reach: 3.6 }))),
  seats: (ground) => BENCHES.flatMap((line) => seats(line, ground)),
  build(s: Shape, ground) {
    s.stand(0, 0, 0)
    for (const line of lines) {
      const low = line.map(([x, z]) => ground(x, z)), foot = HALF - LIP, top = HIGH, under = HIGH - 0.13
      // Round the section against the clock, as seen from the start of the line.
      s.drawn(line, low, [[HALF, under], [HALF, top - 0.012], [HALF - 0.012, top], [-HALF + 0.012, top], [-HALF, top - 0.012], [-HALF, under]], SLAB)
      for (const side of [1, -1]) {
        const at = (off: number, up: number) => [off * side, up] as const, way = <T,>(form: T[]) => (side > 0 ? form : form.reverse())
        s.drawn(line, low, way([at(foot, -0.2), at(foot, under)]), FOOT).drawn(line, low, way([at(foot, under), at(HALF, under)]), FOOT).drawn(line, low, way([at(foot + 0.05, under - 0.035), at(foot + 0.05, under - 0.004)]), LIGHT).drawn(line, low, way([at(foot, under - 0.035), at(foot + 0.05, under - 0.035)]), LIGHT)
      }
      line.forEach(([x, z], i) => {
        const [a, b] = [line[Math.max(i - 1, 0)], line[Math.min(i + 1, line.length - 1)]], turn = Math.atan2(b[1] - a[1], b[0] - a[0]), y = low[i]
        s.stand(x, y, z, turn)
        if (i && i + 1 < line.length) s.box(-0.004, top - 0.02, -HALF, 0.004, top + 0.0015, HALF, JOINT, 'b').box(-0.004, under, HALF - 0.01, 0.004, top - 0.005, HALF + 0.0015, JOINT, 'bk').box(-0.004, under, -HALF - 0.0015, 0.004, top - 0.005, -HALF + 0.01, JOINT, 'bf')
        else { const e = i ? 1 : -1, q: [number, number, number][] = [[0, under, e * HALF], [0, under, -e * HALF], [0, top, -e * HALF], [0, top, e * HALF]], r: [number, number, number][] = [[0, -0.2, e * foot], [0, -0.2, -e * foot], [0, under, -e * foot], [0, under, e * foot]]; s.flat(q, SLAB).flat(r, FOOT) }
        s.stand(0, 0, 0)
      })
    }
  },
}
