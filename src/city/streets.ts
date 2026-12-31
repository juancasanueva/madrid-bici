/** Names of places: which street this is, what it crosses next, which quarter it lies in. */
import type { Street } from './data'
import { inMayor } from './mayor/places'

const CELL = 40
export interface Spot { street: number; part: number; name: string; away: number; x: number; z: number; heading: number }

export class Streets {
  private readonly cells = new Map<string, [number, number][]>()
  /** Names of the streets that meet at a node. */
  private readonly meet = new Map<number, Set<number>>()

  constructor(readonly names: string[], readonly list: Street[]) {
    list.forEach((s, n) => {
      for (const id of s.i) { if (!this.meet.has(id)) this.meet.set(id, new Set()); if (names[s.n]) this.meet.get(id)!.add(s.n) }
      for (let i = 0; i + 1 < s.c.length; i++) {
        const [x0, z0] = s.c[i], [x1, z1] = s.c[i + 1]
        for (let a = Math.floor(Math.min(x0, x1) / CELL); a <= Math.floor(Math.max(x0, x1) / CELL); a++) for (let b = Math.floor(Math.min(z0, z1) / CELL); b <= Math.floor(Math.max(z0, z1) / CELL); b++) {
          const key = `${a},${b}`
          if (!this.cells.has(key)) this.cells.set(key, [])
          this.cells.get(key)!.push([n, i])
        }
      }
    })
  }

  /** The nearest street with a name, counted from its edge. */
  near(x: number, z: number, only?: (s: Street) => boolean): Spot | null {
    let best: Spot | null = null, least = 60
    const a = Math.floor(x / CELL), b = Math.floor(z / CELL)
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [n, k] of this.cells.get(`${a + i},${b + j}`) ?? []) {
      const s = this.list[n]
      if (only ? !only(s) : !this.names[s.n]) continue
      const [x0, z0] = s.c[k], [x1, z1] = s.c[k + 1], dx = x1 - x0, dz = z1 - z0
      const t = Math.min(Math.max(((x - x0) * dx + (z - z0) * dz) / Math.max(dx * dx + dz * dz, 1e-6), 0), 1)
      const px = x0 + dx * t, pz = z0 + dz * t, away = Math.max(Math.hypot(x - px, z - pz) - s.w * 0.5, 0) + Math.hypot(x - px, z - pz) * 0.05
      if (away < least) { least = away; best = { street: n, part: k, name: this.names[s.n], away, x: px, z: pz, heading: Math.atan2(dx, -dz) } }
    }
    return best
  }

  /** The next street that crosses, first ahead, then behind. */
  cross(x: number, z: number, heading: number, only?: (s: Street) => boolean): string {
    const spot = this.near(x, z, only)
    if (!spot) return ''
    const s = this.list[spot.street]
    const along = Math.cos(heading - spot.heading) >= 0 ? 1 : -1
    for (const way of [along, -along]) {
      for (let i = way > 0 ? spot.part + 1 : spot.part; i >= 0 && i < s.i.length; i += way) {
        for (const n of this.meet.get(s.i[i]) ?? []) if (n !== s.n) return this.names[n]
      }
    }
    return ''
  }

  /** What stands under the round map: where one is, and what it crosses next. The Plaza Mayor has no street of its own. only: the streets one can be on where one goes over another. */
  label(x: number, z: number, heading: number, only?: (s: Street) => boolean): [here: string, cross: string] {
    const named = only && ((s: Street) => !!this.names[s.n] && only(s))
    return inMayor(x, z) ? ['Plaza Mayor', ''] : [this.near(x, z, named)?.name ?? '', this.cross(x, z, heading, named)]
  }
}

export interface Quarter { name: string; ring: [number, number][] }
export interface Sight { name: string; x: number; z: number; near: number; year: string; line: string }
export interface Places { quarters: Quarter[]; sights: Sight[] }

export function inside(ring: [number, number][], x: number, z: number) {
  let odd = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[j]
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) odd = !odd
  }
  return odd
}
