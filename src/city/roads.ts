/** The streets as cars see them: lanes from crossing to crossing, the curves that join them, and the clock of the lights. */
import type { Street } from './data'
import { H, W } from './map'

const DRIVE: Record<string, number> = { trunk: 3.2, primary: 3.2, secondary: 3.1, tertiary: 3.0, residential: 3.2, living_street: 3.4, service: 3.0 }
export const BAY = 2.05
/** Seconds of the whole round of a light. */
export const ROUND = 36
export const GREEN = 0.42

export interface Rolling { s: number }
export interface Lane {
  arc: number; from: number; to: number
  /** x and z in turn, and how far along each point lies. */
  pts: number[]; run: number[]; long: number
  /** Metres a second allowed. */
  pace: number
  /** From the right, 0 is next to the kerb. */
  index: number; count: number; kind: string; wide: number
  /** Goes over another street on a bridge. */
  up: boolean
  /** Its place in the round of the lights at its end, -1 without a light. */
  light: number
  /** Where a curve over a crossing leads. */
  next: Lane | null
  /** The curves that lead into this lane, as far as anybody took them. */
  feeders: Lane[]
  /** Front to back. */
  cars: Rolling[]
}
export interface Crossing { x: number; z: number; wide: number; ends: number; out: Lane[]; hold: Map<number, number> }

/** place: from 0 to 1, where in the round a light turns green. */
export const phase = (place: number, clock: number) => (((clock / ROUND - place) % 1) + 1) % 1
export const green = (place: number, clock: number) => phase(place, clock) < GREEN
/** Streets that end this near to the border of the map only look as if they ended. */
const BORDER = 60
const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

export class Roads {
  readonly lanes: Lane[] = []
  readonly nodes = new Map<number, Crossing>()
  /** Lanes from which every way ends inside the city, where the real one dives into a tunnel or belongs to walkers. Nobody drives into them. */
  readonly shut = new Set<Lane>()
  private readonly links = new Map<Lane, Lane[]>()

  constructor(streets: Street[], signals: number[][]) {
    const drives = streets.filter((s) => s.k !== 'walk' && s.i.length > 1)
    const ends = new Map<number, number>()
    for (const s of drives) s.i.forEach((n, i) => ends.set(n, (ends.get(n) ?? 0) + (i === 0 || i === s.i.length - 1 ? 1 : 2)))
    for (const s of drives) s.i.forEach((n, i) => {
      const had = this.nodes.get(n)
      if (had) had.wide = Math.max(had.wide, s.w)
      else this.nodes.set(n, { x: s.c[i][0], z: s.c[i][1], wide: s.w, ends: ends.get(n)!, out: [], hold: new Map() })
    })
    const clocks = this.clocks(signals)
    let arc = 0
    for (const s of drives) {
      let first = 0
      for (let i = 1; i < s.i.length; i++) {
        if (i < s.i.length - 1 && ends.get(s.i[i])! === 2) continue
        const c = s.c.slice(first, i + 1), a = s.i[first], b = s.i[i]
        first = i
        const each = DRIVE[s.k] ?? 3.2, both = !s.o
        const count = Math.max(1, both ? Math.round(s.l / 2) : s.l)
        // One row of parked cars stands on the right and pushes the traffic to the left.
        const push = s.p === 1 ? -BAY / 2 : 0
        for (const back of both ? [false, true] : [false]) {
          const line = back ? [...c].reverse() : c
          for (let k = 0; k < count; k++) {
            const right = both ? (s.l > 1 ? (count - k - 0.5) * each : 0) + (back ? -push : push) : (count / 2 - k - 0.5) * each + push
            this.lane(line, right, { arc, from: back ? b : a, to: back ? a : b, index: k, count, kind: s.k, wide: s.w, up: !!s.u, pace: Math.max(s.v, 15) / 3.6 }, clocks)
          }
        }
        arc++
      }
    }
    for (const l of this.lanes) this.nodes.get(l.from)!.out.push(l)
    this.close()
  }

  /** Crossings with lights: those that lie near to each other share a clock. */
  private clocks(signals: number[][]) {
    const lit = new Map<number, number>()
    const nodes = [...this.nodes].filter(([, n]) => n.ends > 2)
    for (const [id, n] of nodes) if (signals.some(([x, z]) => Math.hypot(x - n.x, z - n.z) < n.wide / 2 + 11)) lit.set(id, (Math.abs(Math.sin(Math.round(n.x / 90) * 3.1 + Math.round(n.z / 90) * 7.7)) * 7) % 1)
    return lit
  }

  private lane(line: [number, number][], right: number, o: Pick<Lane, 'arc' | 'from' | 'to' | 'index' | 'count' | 'kind' | 'wide' | 'up' | 'pace'>, clocks: Map<number, number>) {
    const pts: number[] = []
    for (let i = 0; i < line.length; i++) {
      const [ax, az] = line[Math.max(i - 1, 0)], [x, z] = line[i], [bx, bz] = line[Math.min(i + 1, line.length - 1)]
      const la = Math.hypot(x - ax, z - az) || 1, lb = Math.hypot(bx - x, bz - z) || 1
      let dx = (i ? (x - ax) / la : 0) + (i < line.length - 1 ? (bx - x) / lb : 0), dz = (i ? (z - az) / la : 0) + (i < line.length - 1 ? (bz - z) / lb : 0)
      const l = Math.hypot(dx, dz) || 1
      dx /= l; dz /= l
      // In a bend the outside is longer.
      const stretch = i && i < line.length - 1 ? Math.min(2 / l, 1.6) : 1
      pts.push(x - dz * right * stretch, z + dx * right * stretch)
    }
    const from = this.nodes.get(o.from)!, to = this.nodes.get(o.to)!, long = measure(pts).at(-1)!
    const cut = (n: Crossing) => Math.min(n.ends > 2 ? n.wide / 2 + 1.6 : 0.4, long * 0.36)
    const short = trim(pts, cut(from), long - cut(to))
    const run = measure(short), n = short.length
    const heading = Math.atan2(short[n - 2] - short[n - 4], -(short[n - 1] - short[n - 3]))
    const clock = clocks.get(o.to)
    // North and south go together, then east and west.
    const light = clock === undefined ? -1 : (clock + (Math.abs(Math.cos(heading - 0.35)) > Math.SQRT1_2 ? 0 : 0.5)) % 1
    this.lanes.push({ ...o, pts: short, run, long: run.at(-1)!, light, next: null, feeders: [], cars: [] })
  }

  /** The light a pole or a zebra belongs to: that of the nearest lane which ends there. */
  lightAt(x: number, z: number, none = 0) {
    let best = 16, light = none
    for (const l of this.lanes) {
      if (l.light < 0) continue
      const n = l.pts.length, d = Math.hypot(l.pts[n - 2] - x, l.pts[n - 1] - z)
      if (d < best) { best = d; light = l.light }
    }
    return light
  }

  /** Shuts what leads nowhere, then what leads only there, and so on. Streets that are cut off by the border of the map go on. */
  private close() {
    const cut = (n: Crossing) => !n.out.length && (Math.abs(n.x) > W / 2 - BORDER || Math.abs(n.z) > H / 2 - BORDER)
    for (let look = this.lanes; look.length;) {
      const nowhere = look.filter((l) => !this.shut.has(l) && !cut(this.nodes.get(l.to)!) && !this.ahead(l).found.length), before = new Set(nowhere.map((l) => l.from))
      for (const l of nowhere) this.shut.add(l)
      look = this.lanes.filter((l) => before.has(l.to))
    }
  }

  /** The curves that lead on from the end of a lane. */
  onward(lane: Lane): Lane[] {
    if (lane.next) return [lane.next]
    const had = this.links.get(lane)
    if (had) return had
    const { found, way } = this.ahead(lane), made = found.map(({ l, turn }) => this.curve(lane, l, way, turn))
    this.links.set(lane, made)
    return made
  }

  /** The lanes one may take from the end of another, how far one turns into each, and which way one comes. */
  private ahead(lane: Lane) {
    const out = this.nodes.get(lane.to)!.out.filter((l) => !this.shut.has(l)), n = lane.pts.length
    const way = Math.atan2(lane.pts[n - 2] - lane.pts[n - 4], -(lane.pts[n - 1] - lane.pts[n - 3]))
    const turns = out.filter((l) => l.arc !== lane.arc || l.to !== lane.from).map((l) => ({ l, turn: angle(Math.atan2(l.pts[2] - l.pts[0], -(l.pts[3] - l.pts[1])) - way) }))
    const fits = (strict: boolean) => turns.filter(({ l, turn }) => {
      if (Math.abs(turn) > 2.6) return false
      if (!strict) return l.index === Math.min(lane.index, l.count - 1)
      if (Math.abs(turn) < 0.6) return l.index === Math.min(lane.index, l.count - 1)
      return turn > 0 ? lane.index === 0 && l.index === 0 : lane.index === lane.count - 1 && l.index === l.count - 1
    })
    let found = fits(true)
    if (!found.length) found = fits(false)
    // A dead end: around and back.
    if (!found.length) found = out.filter((l) => l.index === 0).slice(0, 1).map((l) => ({ l, turn: Math.PI }))
    return { found, way }
  }

  private curve(a: Lane, b: Lane, way: number, turn: number): Lane {
    const n = a.pts.length, x0 = a.pts[n - 2], z0 = a.pts[n - 1], x1 = b.pts[0], z1 = b.pts[1], gap = Math.hypot(x1 - x0, z1 - z0)
    const out = way + turn, k = gap * (0.38 + Math.min(Math.abs(turn), 3.2) * 0.09)
    const ax = x0 + Math.sin(way) * k, az = z0 - Math.cos(way) * k, bx = x1 - Math.sin(out) * k, bz = z1 + Math.cos(out) * k
    const pts: number[] = [], steps = Math.max(2, Math.min(12, Math.ceil(gap / 1.6)))
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t
      pts.push(p * x0 + q * ax + r * bx + s * x1, p * z0 + q * az + r * bz + s * z1)
    }
    const run = measure(pts)
    const link: Lane = { arc: a.arc, from: a.to, to: a.to, pts, run, long: run.at(-1)!, pace: Math.min(a.pace, b.pace), index: a.index, count: 1, kind: a.kind, wide: a.wide, up: a.up || b.up, light: -1, next: b, feeders: [], cars: [] }
    b.feeders.push(link)
    return link
  }

  at(lane: Lane, s: number, out = { x: 0, z: 0 }) {
    const { run, pts } = lane
    let lo = 0, hi = run.length - 1
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (run[m] <= s) lo = m; else hi = m }
    const t = (s - run[lo]) / Math.max(run[hi] - run[lo], 1e-6)
    out.x = pts[lo * 2] + (pts[hi * 2] - pts[lo * 2]) * t
    out.z = pts[lo * 2 + 1] + (pts[hi * 2 + 1] - pts[lo * 2 + 1]) * t
    return out
  }
}

function measure(pts: number[]) {
  const run = [0]
  for (let i = 2; i < pts.length; i += 2) run.push(run[run.length - 1] + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]))
  return run
}
function trim(pts: number[], from: number, to: number) {
  const run = measure(pts), out: number[] = []
  const at = (s: number) => {
    let i = 1
    while (i < run.length - 1 && run[i] < s) i++
    const t = (s - run[i - 1]) / Math.max(run[i] - run[i - 1], 1e-6)
    return [pts[i * 2 - 2] + (pts[i * 2] - pts[i * 2 - 2]) * t, pts[i * 2 - 1] + (pts[i * 2 + 1] - pts[i * 2 - 1]) * t]
  }
  out.push(...at(from))
  for (let i = 0; i < run.length; i++) if (run[i] > from + 0.05 && run[i] < to - 0.05) out.push(pts[i * 2], pts[i * 2 + 1])
  out.push(...at(to))
  return out
}
