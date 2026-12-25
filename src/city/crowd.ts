/** Who walks where: along the houses, over the zebras when the light allows it, across the squares, or just stands and talks. */
import { dice } from '../core/dice'
import type { Pole } from './props'
import { green, phase, GREEN, ROUND } from './roads'
import type { Rider } from './traffic'

export interface Ground {
  /** Metres to the nearest house. */
  wall(x: number, z: number): number
  /** Metres into the carriageway, negative on the pavement. */
  road(x: number, z: number): number
  /** Whether one would walk here: no water, no flower beds. */
  firm(x: number, z: number): boolean
}
export type Spot = [number, number]
/** A zebra from kerb to kerb; light: as in Lane, -1 without one. */
export interface Zebra { a: Spot; b: Spot; light: number }
/** Somewhere people stand; look: the way they face. */
export interface Place { x: number; z: number; look: number }
export interface Walker {
  x: number; z: number; heading: number
  vx: number; vz: number
  /** Metres walked, for the legs. */
  walked: number
  /** 0 walking, 1 standing. */
  rest: number
  doing: 'walk' | 'roam' | 'kerb' | 'cross' | 'stand'
  pace: number
  line: number; seg: number; way: number
  /** Metres to the right of the line. */
  beside: number
  goal: Spot; zebra: Zebra | null; from: 0 | 1
  /** Seconds in the present business. */
  since: number
  look: number
  seed: number
  /** Whom one has met and talks with. */
  with: Walker | null
  /** Where in the round of gestures one began, 0 to 1, and whether one is the first to talk. */
  beat: number; first: boolean
  /** The round of gestures one is in, and whether one spends it in company. */
  round: number; met: boolean
  /** Has the telephone out. */
  phone: boolean
}
/** Seconds a round of gestures takes; it begins and ends in the same attitude. */
export const STAY = 9.6
/**
 * What somebody who stands does with hands and head: two who have met take turns. part: 0 to 1 through the round.
 * Meeting and parting count from the next round on, for only its ends share an attitude.
 */
export function gesture(w: Walker, time: number): { kind: 'wait' | 'talk' | 'hear'; part: number } {
  const at = time / STAY + w.beat, round = Math.floor(at), part = at - round, o = w.with
  if (w.round !== round) { w.round = round; w.met = !!o && o.with === w && w.doing === 'stand' && o.doing === 'stand' && Math.hypot(o.x - w.x, o.z - w.z) < 1.8 }
  return { kind: w.met ? ((round % 2 === 0) === w.first ? 'talk' : 'hear') : 'wait', part }
}

const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
/** People are around the rider up to here. */
const REACH = 135

/** Reads the zebras out of the painted bars: neighbours a metre apart belong together. */
export function zebras(paint: Float32Array, ground: Ground, light: (x: number, z: number) => number): Zebra[] {
  const out: Zebra[] = []
  let row: number[][] = []
  const close = () => {
    if (row.length > 2) {
      const [x, z, a] = row[Math.floor(row.length / 2)], ux = -Math.sin(a), uz = Math.cos(a)
      const kerb = (way: number): Spot | null => {
        for (let d = 0; d < 16; d += 0.2) {
          const px = x + ux * d * way, pz = z + uz * d * way
          if (ground.road(px, pz) < -0.55) return ground.wall(px, pz) > 0.4 ? [px, pz] : null
        }
        return null
      }
      const p = kerb(1), q = kerb(-1)
      if (p && q && Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.5) out.push({ a: p, b: q, light: light(x, z) })
    }
    row = []
  }
  for (let i = 0; i < paint.length; i += 6) {
    if (paint[i] !== 1) continue
    const bar = [paint[i + 1], paint[i + 2], paint[i + 3]], last = row[row.length - 1]
    if (last && (Math.abs(last[2] - bar[2]) > 1e-3 || Math.hypot(last[0] - bar[0], last[1] - bar[1]) > 2.1)) close()
    row.push(bar)
  }
  close()
  return out
}

export interface Paths { walks: Spot[][]; places: Place[]; crossings: Zebra[]; ground: Ground; poles: Pole[] }

export class Crowd {
  readonly walkers: Walker[]
  private readonly rnd
  /** Lines, zebra ends and posts by squares, so that nobody has to search the whole town. */
  private readonly lines = new Map<number, [number, number][]>()
  private readonly ends = new Map<number, [Zebra, 0 | 1][]>()
  private readonly posts = new Map<number, Pole[]>()
  private readonly near = new Map<number, Walker[]>()

  constructor(readonly paths: Paths, paces: number[], seed = 5) {
    this.rnd = dice(seed)
    this.walkers = paces.map((pace) => ({
      x: 1e5, z: 1e5, heading: 0, vx: 0, vz: 0, walked: this.rnd.range(0, 9), rest: 0, doing: 'walk', pace, line: 0, seg: 0, way: 1, beside: 0, goal: [0, 0], zebra: null, from: 0, since: 0, look: 0, seed: this.rnd.next(), with: null, beat: 0, first: false, round: NaN, met: false, phone: false,
    }))
    // Some wait or walk with their eyes on the telephone.
    for (const w of this.walkers) { w.beat = (w.seed * 97) % 1; w.phone = w.seed < 0.05 || (w.seed > 0.5 && w.seed < 0.57) }
    paths.walks.forEach((c, l) => { for (let i = 0; i + 1 < c.length; i++) for (const k of along(c[i], c[i + 1], 12)) push(this.lines, k, [l, i]) })
    for (const z of paths.crossings) { push(this.ends, key(...z.a, 12), [z, 0]); push(this.ends, key(...z.b, 12), [z, 1]) }
    for (const p of paths.poles) push(this.posts, key(p.x, p.z, 4), p)
  }

  /** Puts everybody around a place at once. */
  settle(at: { x: number; z: number }) { for (const w of this.walkers) this.bring(w, at, 3) }

  /** Makes room where a rider lands. */
  makeRoom(at: { x: number; z: number }, room = 8) { for (const w of this.walkers) if (Math.hypot(w.x - at.x, w.z - at.z) < room) this.bring(w, at, room * 2) }

  /** Gives somebody a new place in the ring around the rider. */
  private bring(w: Walker, at: { x: number; z: number }, near: number) {
    const { rnd, paths } = this, { ground } = paths
    w.zebra = null; w.since = 0; w.vx = w.vz = 0; w.round = NaN
    if (w.with) { if (w.with.with === w) w.with.with = null; w.with = null }
    const what = w.seed
    for (let tries = 0; tries < 60; tries++) {
      const far = Math.sqrt(rnd.range(near * near, REACH * REACH)), a = rnd.range(0, Math.PI * 2), x = at.x + Math.sin(a) * far, z = at.z + Math.cos(a) * far
      if (what < 0.16 && tries < 25) {
        // Waiting for the bus, looking for a table, or a chat with somebody.
        const list = paths.places.filter((p) => { const d = Math.hypot(p.x - at.x, p.z - at.z); return d > near && d < REACH })
        if (!list.length) { tries = 25; continue }
        const p = rnd.pick(list), px = p.x + rnd.range(-1.6, 1.6), pz = p.z + rnd.range(-1.6, 1.6)
        if (!this.open(px, pz) || this.crowded(px, pz, 0.6)) continue
        this.stand(w, px, pz, p.look + rnd.range(-0.9, 0.9))
        return
      }
      if (what < 0.42 && tries < 45) {
        if (ground.wall(x, z) < 4 || ground.road(x, z) > -2.5 || !this.open(x, z)) continue
        if (what < 0.28) {
          // Two or three who have met on the square.
          const friend = this.walkers.find((o) => o !== w && !o.with && o.doing === 'stand' && o.seed > 0.16 && Math.hypot(o.x - at.x, o.z - at.z) > near && Math.hypot(o.x - at.x, o.z - at.z) < REACH && !this.crowded(o.x + Math.sin(o.look) * 0.95, o.z - Math.cos(o.look) * 0.95, 0.5))
          if (friend && rnd.chance(0.9)) {
            const side = rnd.range(-0.35, 0.35), px = friend.x + Math.sin(friend.look + side) * 0.95, pz = friend.z - Math.cos(friend.look + side) * 0.95
            if (this.open(px, pz)) { this.stand(w, px, pz, friend.look + side + Math.PI); w.with = friend; friend.with = w; w.beat = friend.beat; w.first = !friend.first; return }
          }
          this.stand(w, x, z, rnd.range(-3.1, 3.1))
          return
        }
        this.set(w, x, z)
        if (this.stroll(w)) return
        continue
      }
      const list = this.lines.get(key(x, z, 12))
      if (!list) continue
      const [line, seg] = rnd.pick(list), c = paths.walks[line], t = rnd.next(), px = c[seg][0] + (c[seg + 1][0] - c[seg][0]) * t, pz = c[seg][1] + (c[seg + 1][1] - c[seg][1]) * t
      const d = Math.hypot(px - at.x, pz - at.z)
      if (d < near || d > REACH || !this.open(px, pz) || this.crowded(px, pz, 0.7)) continue
      this.set(w, px, pz)
      this.follow(w, line, seg, rnd.chance(0.5) ? 1 : -1)
      return
    }
    this.set(w, 1e5, 1e5)
  }
  private set(w: Walker, x: number, z: number) {
    const had = this.near.get(key(w.x, w.z, 3)), i = had?.indexOf(w) ?? -1
    if (i >= 0) had!.splice(i, 1)
    w.x = x; w.z = z
    push(this.near, key(x, z, 3), w)
  }
  private stand(w: Walker, x: number, z: number, look: number) { this.set(w, x, z); w.doing = 'stand'; w.rest = 1; w.look = w.heading = angle(look) }
  private follow(w: Walker, line: number, seg: number, way: number) {
    w.doing = 'walk'; w.line = line; w.seg = seg; w.way = way; w.since = 0
    w.beside = this.rnd.range(-0.35, 0.75)
    const c = this.paths.walks[line], a = c[seg], b = c[seg + 1]
    w.heading = Math.atan2((b[0] - a[0]) * way, -(b[1] - a[1]) * way)
    w.vx = Math.sin(w.heading) * w.pace; w.vz = -Math.cos(w.heading) * w.pace
  }
  private open(x: number, z: number) {
    const { ground } = this.paths
    if (ground.wall(x, z) < 0.6 || ground.road(x, z) > -0.3 || !ground.firm(x, z)) return false
    return !this.around(this.posts, x, z, 4).some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.35)
  }
  private crowded(x: number, z: number, r: number) { return this.around(this.near, x, z, 3).some((o) => Math.hypot(o.x - x, o.z - z) < r) }
  private around<T>(map: Map<number, T[]>, x: number, z: number, cell: number): T[] {
    const out: T[] = []
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = map.get(key(x + i * cell, z + j * cell, cell)); if (l) out.push(...l) }
    return out
  }

  /** Picks the next way over a square, straight and free from end to end. */
  private stroll(w: Walker) {
    const { ground } = this.paths
    for (let tries = 0; tries < 10; tries++) {
      const a = w.heading + this.rnd.range(-1.3, 1.3) * (1 + tries * 0.25), far = this.rnd.range(12, 34), dx = Math.sin(a), dz = -Math.cos(a)
      let free = true
      for (let d = 1.5; d < far && free; d += 1.5) { const x = w.x + dx * d, z = w.z + dz * d; free = ground.wall(x, z) > 1.2 && ground.road(x, z) < -0.8 && ground.firm(x, z) }
      if (!free) continue
      w.doing = 'roam'; w.since = 0; w.goal = [w.x + dx * far, w.z + dz * far]
      return true
    }
    return false
  }
  /** Back to the nearest line along the houses, in the way one is going. */
  private join(w: Walker) {
    let best = 1e9, line = -1, seg = 0
    for (const [l, i] of this.around(this.lines, w.x, w.z, 12)) {
      const c = this.paths.walks[l], [d] = nearest(c[i], c[i + 1], w.x, w.z)
      if (d < best) { best = d; line = l; seg = i }
    }
    if (line < 0) { w.since = 1e3; return }
    const c = this.paths.walks[line], vx = w.vx, vz = w.vz, to = (c[seg + 1][0] - c[seg][0]) * vx + (c[seg + 1][1] - c[seg][1]) * vz, was = w.heading
    this.follow(w, line, seg, Math.abs(to) < 0.05 ? (this.rnd.chance(0.5) ? 1 : -1) : Math.sign(to))
    w.heading = was; w.vx = vx; w.vz = vz
  }

  /** cars: what rolls near by, for those who cross without a light. */
  step(dt: number, clock: number, rider: Rider, focus: { x: number; z: number }, cars: { x: number; z: number; heading: number; v: number }[]) {
    for (const w of this.walkers) {
      if (Math.hypot(w.x - focus.x, w.z - focus.z) > REACH + 12 || w.since > 900) { this.bring(w, focus, 58); if (w.x > 9e4) continue }
      this.move(w, dt, clock, rider, cars)
    }
  }

  private move(w: Walker, dt: number, clock: number, rider: Rider, cars: { x: number; z: number; heading: number; v: number }[]) {
    const { ground, walks } = this.paths
    w.since += dt
    let tx = w.x, tz = w.z, pace = w.pace
    if (w.doing === 'walk') {
      const c = walks[w.line]
      // Follow the line some steps ahead.
      let [, t] = nearest(c[w.seg], c[w.seg + 1], w.x, w.z), left = 1.9, i = w.seg
      for (let n = 0; n < 12; n++) {
        const a = c[i], b = c[i + 1], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, rest = w.way > 0 ? (1 - t) * long : t * long
        if (n === 1 && nearest(c[i], c[i + 1], w.x, w.z)[0] <= nearest(c[w.seg], c[w.seg + 1], w.x, w.z)[0] + 0.02) w.seg = i
        if (left <= rest) { t += (w.way * left) / long; tx = a[0] + (b[0] - a[0]) * t; tz = a[1] + (b[1] - a[1]) * t; tx -= ((b[1] - a[1]) / long) * w.way * w.beside; tz += ((b[0] - a[0]) / long) * w.way * w.beside; break }
        left -= rest
        const ring = c[0][0] === c[c.length - 1][0] && c[0][1] === c[c.length - 1][1]
        i += w.way
        if (i < 0 || i > c.length - 2) {
          if (ring) i = i < 0 ? c.length - 2 : 0
          else { i = w.seg; tx = w.way > 0 ? c[c.length - 1][0] : c[0][0]; tz = w.way > 0 ? c[c.length - 1][1] : c[0][1]; if (Math.hypot(tx - w.x, tz - w.z) < 1.4) { this.turn(w); return } break }
        }
        t = w.way > 0 ? 0 : 1
      }
      // Now and then over the street.
      if (w.since > 2.5 && this.rnd.chance(dt * 0.9)) for (const [z, end] of this.around(this.ends, w.x, w.z, 12)) {
        const p = end ? z.b : z.a
        if (Math.hypot(p[0] - w.x, p[1] - w.z) < 6 && this.clear(w, p) && this.rnd.chance(0.5)) { this.head(w, z, end); break }
      }
    } else if (w.doing === 'roam') {
      ;[tx, tz] = w.goal
      if (Math.hypot(tx - w.x, tz - w.z) < 1.2 || w.since > 45) { if (!this.stroll(w)) this.join(w) }
    } else if (w.doing === 'kerb') {
      ;[tx, tz] = w.goal
      const z = w.zebra!, there = Math.hypot(tx - w.x, tz - w.z), o = w.from ? z.a : z.b
      if (there < 0.9) {
        w.look = Math.atan2(o[0] - w.x, -(o[1] - w.z))
        const long = Math.hypot(o[0] - w.x, o[1] - w.z)
        if (this.may(z, long / w.pace, clock, w, cars)) {
          w.doing = 'cross'; w.since = 0
          const side = this.rnd.range(-1.1, 1.1), nx = (o[1] - w.z) / long, nz = -(o[0] - w.x) / long
          w.goal = [o[0] + nx * side, o[1] + nz * side]
        } else pace = 0
      } else pace *= Math.min(1, there / 1.2 + 0.25)
      if (w.since > 60) this.join(w)
    } else if (w.doing === 'cross') {
      ;[tx, tz] = w.goal
      pace *= 1.12
      // Over is whoever has both feet on the other pavement.
      if (Math.hypot(tx - w.x, tz - w.z) < (ground.road(w.x, w.z) < -0.25 ? 1.6 : 0.5) || w.since > 30) { w.zebra = null; this.join(w) }
    } else pace = 0

    let dx = tx - w.x, dz = tz - w.z
    const l = Math.hypot(dx, dz) || 1
    dx = (dx / l) * pace; dz = (dz / l) * pace
    if (pace > 0) {
      // Others: pass on the right, keep an arm's length.
      const hx = w.vx, hz = w.vz, v = Math.hypot(hx, hz) || 1, fx = hx / v, fz = hz / v
      for (const o of this.around(this.near, w.x, w.z, 3)) {
        if (o === w) continue
        const ox = o.x - w.x, oz = o.z - w.z, d = Math.hypot(ox, oz)
        if (d > 2.6 || d < 1e-4) continue
        const ahead = (ox * fx + oz * fz) / d
        const push = Math.exp(-(d - 0.55) / 0.28) * (ahead > -0.2 ? 0.9 : 0.35)
        dx -= (ox / d) * push; dz -= (oz / d) * push
        const facing = o.vx * fx + o.vz * fz
        if (ahead > 0.7 && facing < 0.4) { const s = ((2.6 - d) / 2.6) * 0.75; dx -= fz * s; dz += fx * s }
      }
      for (const p of this.around(this.posts, w.x, w.z, 4)) {
        const ox = p.x - w.x, oz = p.z - w.z, d = Math.hypot(ox, oz), gap = d - p.r
        if (gap > 1.7 || d < 1e-4) continue
        const push = Math.min(Math.exp(-(gap - 0.42) / 0.16), 3)
        dx -= (ox / d) * push; dz -= (oz / d) * push
        const ahead = (ox * fx + oz * fz) / d, side = fx * oz - fz * ox
        // Around it on the side one is on already.
        if (ahead > 0.55 && Math.abs(side) < p.r + 0.5) { const s = (1.7 - gap) * 0.62 * (side > 0 ? 1 : -1); dx += fz * s; dz -= fx * s }
      }
    }
    // A bicycle: jump aside.
    const bx = w.x - rider.x, bz = w.z - rider.z, bike = Math.hypot(bx, bz)
    if (bike < 7) {
      const fx = Math.sin(rider.heading), fz = -Math.cos(rider.heading), along = bx * fx + bz * fz, side = bx * -fz + bz * fx
      if (along > -0.6 && along < 1.5 + rider.speed * 1.3 && Math.abs(side) < 1.15) {
        const s = (side >= 0 ? 1 : -1) * 2.6 * (1.15 - Math.abs(side) + 0.25)
        dx = dx * 0.4 - fz * s; dz = dz * 0.4 + fx * s
      }
    }
    // Houses and, but for those who cross, the carriageway.
    const e = 0.4, wall = ground.wall(w.x, w.z)
    if (wall < 0.9) {
      const gx = ground.wall(w.x + e, w.z) - ground.wall(w.x - e, w.z), gz = ground.wall(w.x, w.z + e) - ground.wall(w.x, w.z - e), g = Math.hypot(gx, gz) || 1, s = (0.9 - wall) * 2.6
      dx += (gx / g) * s; dz += (gz / g) * s
    }
    if (w.doing !== 'cross') {
      const road = ground.road(w.x, w.z), edge = w.doing === 'kerb' ? -0.3 : -0.45
      if (road > edge) {
        const gx = ground.road(w.x + e, w.z) - ground.road(w.x - e, w.z), gz = ground.road(w.x, w.z + e) - ground.road(w.x, w.z - e), g = Math.hypot(gx, gz) || 1, nx = gx / g, nz = gz / g
        // Nobody lets himself be pushed off the kerb.
        const out = Math.max(dx * nx + dz * nz, 0) + Math.min((road - edge) * 3, 2), slip = Math.max(w.vx * nx + w.vz * nz, 0)
        dx -= nx * out; dz -= nz * out
        w.vx -= nx * slip; w.vz -= nz * slip
      }
    }
    const most = bike < 7 ? 2.6 : pace > 0 ? w.pace * 1.25 : 0.5, want = Math.hypot(dx, dz)
    if (want > most) { dx *= most / want; dz *= most / want }
    if (want < 0.12 && pace === 0) dx = dz = 0
    const k = 1 - Math.exp(-dt * 6)
    w.vx += (dx - w.vx) * k; w.vz += (dz - w.vz) * k
    let v = Math.hypot(w.vx, w.vz)
    if (v < 0.06 && pace === 0) v = w.vx = w.vz = 0
    this.set(w, w.x + w.vx * dt, w.z + w.vz * dt)
    w.walked += v * dt
    const face = v > 0.25 ? Math.atan2(w.vx, -w.vz) : w.doing === 'stand' || w.doing === 'kerb' ? w.look : w.heading
    w.heading = angle(w.heading + angle(face - w.heading) * (1 - Math.exp(-dt * 7)))
    w.rest += ((v > 0.25 ? 0 : 1) - w.rest) * (1 - Math.exp(-dt * 7))
  }

  /** At the end of a line: over the street if there is a way, or back. */
  private turn(w: Walker) {
    for (const [z, end] of this.around(this.ends, w.x, w.z, 12)) if (Math.hypot((end ? z.b : z.a)[0] - w.x, (end ? z.b : z.a)[1] - w.z) < 12 && this.clear(w, end ? z.b : z.a)) { this.head(w, z, end); return }
    w.way *= -1
    w.since = 0
  }
  private head(w: Walker, z: Zebra, end: 0 | 1) {
    const p = end ? z.b : z.a, o = end ? z.a : z.b, long = Math.hypot(o[0] - p[0], o[1] - p[1]), side = this.rnd.range(-1.2, 1.2)
    w.doing = 'kerb'; w.zebra = z; w.from = end; w.since = 0
    w.goal = [p[0] + ((o[1] - p[1]) / long) * side, p[1] - ((o[0] - p[0]) / long) * side]
  }
  /** Nothing but pavement between here and there. */
  private clear(w: Walker, p: Spot) {
    const { ground } = this.paths
    for (let t = 0.2; t < 1; t += 0.2) { const x = w.x + (p[0] - w.x) * t, z = w.z + (p[1] - w.z) * t; if (ground.wall(x, z) < 0.4 || ground.road(x, z) > 0) return false }
    return true
  }
  /** Whether to step onto the zebra: the cars have red for long enough, or none is coming. */
  private may(z: Zebra, takes: number, clock: number, w: Walker, cars: { x: number; z: number; heading: number; v: number }[]) {
    if (z.light >= 0) return !green(z.light, clock) && phase(z.light, clock) > GREEN + 0.04 && (1 - phase(z.light, clock)) * ROUND > Math.min(takes * 0.8, 14)
    if (w.since > 9) return true
    const mx = (z.a[0] + z.b[0]) / 2, mz = (z.a[1] + z.b[1]) / 2
    return !cars.some((c) => { const dx = mx - c.x, dz = mz - c.z, d = Math.hypot(dx, dz); return c.v > 1 && d < 5 + c.v * 2.2 && dx * Math.sin(c.heading) - dz * Math.cos(c.heading) > 0 })
  }
}

const key = (x: number, z: number, cell: number) => (Math.floor(x / cell) + 2048) * 65536 + Math.floor(z / cell) + 2048
function push<T>(map: Map<number, T[]>, k: number, v: T) { const l = map.get(k); if (l) l.push(v); else map.set(k, [v]) }
/** The squares a stretch passes through. */
function along(a: Spot, b: Spot, cell: number) {
  const out = new Set<number>(), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (cell / 3)) + 1
  for (let i = 0; i <= n; i++) out.add(key(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, cell))
  return out
}
function nearest(a: Spot, b: Spot, x: number, z: number): [number, number] {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)))
  return [Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z), t]
}
