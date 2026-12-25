/** Who drives where: every car follows its lane, keeps its distance, waits at the lights and lets others over a crossing first. */
import { dice } from '../core/dice'
import { H, W } from './data'
import { green, type Crossing, type Lane, type Rolling, type Roads } from './roads'

export interface Rider { x: number; z: number; heading: number; speed: number }
export interface Car extends Rolling {
  kind: string; long: number
  lane: Lane; from: Lane | null
  /** The way it will take, as far as it has to look. */
  route: Lane[]
  v: number; braking: number
  x: number; z: number; heading: number
  /** Of its own temper: 0.85 to 1.1 of what is allowed. */
  haste: number
  /** The crossing it holds and the arm it came from. */
  holds: { node: Crossing; arc: number } | null
  still: number
  /** Clock when it last drove onto a crossing. */
  entered: number
  seed: number
  /** Metres rolled. */
  rolled: number
}

const PUSH = 1.7, EASE = 2.3, GAP = 1.9
/** Metres a driver looks ahead. */
const SIGHT = 60
/** Wide enough for a bus. */
const BROAD = /trunk|primary|secondary|tertiary/

export class Traffic {
  readonly cars: Car[]
  private readonly rnd
  private readonly open: Lane[]
  /** The big streets, where most of the traffic is. */
  private readonly grand: Lane[]
  private readonly spot = { x: 0, z: 0 }

  constructor(readonly roads: Roads, kinds: string[], long: (kind: string) => number, seed = 1) {
    this.rnd = dice(seed)
    this.open = roads.lanes.filter((l) => l.long > 9)
    this.grand = this.open.filter((l) => /trunk|primary|secondary/.test(l.kind))
    this.cars = kinds.map((kind) => ({
      kind, long: long(kind), s: 0, lane: this.open[0], from: null, route: [], v: 0, braking: 0, x: 1e5, z: 1e5, heading: 0,
      haste: this.rnd.range(0.82, 1.08), holds: null, still: 0, entered: -1, seed: this.rnd.next(), rolled: 0,
    }))
  }

  /** Sets a car on a lane, behind those who are further along. */
  put(c: Car, lane: Lane, s: number) {
    this.leave(c)
    c.lane = lane; c.s = s; c.from = null
    c.route = []
    this.plan(c)
    c.v = lane.pace * 0.5; c.still = 0
    const i = lane.cars.findIndex((o) => o.s < s)
    if (i < 0) lane.cars.push(c); else lane.cars.splice(i, 0, c)
    this.place(c)
  }

  private leave(c: Car) {
    const i = c.lane.cars.indexOf(c)
    if (i >= 0) c.lane.cars.splice(i, 1)
    this.release(c)
  }
  private release(c: Car) {
    if (!c.holds) return
    const { node, arc } = c.holds, n = (node.hold.get(arc) ?? 1) - 1
    if (n > 0) node.hold.set(arc, n); else node.hold.delete(arc)
    c.holds = null
  }

  /** Somewhere between two distances from a place, with room before and behind. */
  private find(c: Car, x: number, z: number, near: number, far: number): boolean {
    for (let tries = 0; tries < 40; tries++) {
      const from = this.grand.length && this.rnd.chance(0.68) ? this.grand : this.open, lane = from[Math.floor(this.rnd.next() * from.length)]
      if (c.kind === 'bus' ? !BROAD.test(lane.kind) || lane.index > 0 : lane.kind === 'service' && this.rnd.chance(0.8)) continue
      const s = this.rnd.range(4, lane.long - 3), p = this.roads.at(lane, s, this.spot), d = Math.hypot(p.x - x, p.z - z)
      if (d < near || d > far || Math.abs(p.x) > W / 2 - 50 || Math.abs(p.z) > H / 2 - 50) continue
      if (lane.cars.some((o) => Math.abs(o.s - s) < c.long / 2 + (o as Car).long / 2 + 5)) continue
      this.put(c, lane, s)
      return true
    }
    return false
  }
  settle(at: Rider, near: number, far: number) { for (const c of this.cars) this.find(c, at.x, at.z, near, far) }
  /** Nobody stands where a rider lands, or comes too fast to stop before it. */
  makeRoom(at: { x: number; z: number }) {
    for (const c of this.cars) {
      const dx = at.x - c.x, dz = at.z - c.z, fx = Math.sin(c.heading), fz = -Math.cos(c.heading)
      const along = dx * fx + dz * fz, room = c.long / 2 + 1.4
      if (along < -room || along > room + c.v || Math.abs(dx * fz - dz * fx) > 1.9) continue
      // Most tries miss so narrow a ring, and a car that finds no place would stay: it is widened until one is found.
      for (let far = 420, tries = 0; tries < 30 && !this.find(c, at.x, at.z, 260, far); tries++) far *= 1.4
    }
  }

  /** Decides early enough where to turn: what cannot be seen cannot be braked for. */
  private plan(c: Car) {
    let far = c.lane.long - c.s
    for (const l of c.route) far += l.long
    while (far < SIGHT && c.route.length < 24) {
      const next = this.choose(c.route[c.route.length - 1] ?? c.lane, c)
      if (!next) break
      c.route.push(next)
      far += next.long
    }
  }

  private choose(lane: Lane, c: Car): Lane | null {
    const on = this.roads.onward(lane)
    if (on.length < 2) return on[0] ?? null
    const weight = on.map((l) => (l.next!.wide / 4) ** 1.6 * (c.kind === 'bus' && !BROAD.test(l.next!.kind) ? 0.01 : 1) * (l.next!.kind === 'service' ? 0.05 : 1))
    let pick = this.rnd.next() * weight.reduce((a, b) => a + b, 0)
    for (let i = 0; i < on.length; i++) { pick -= weight[i]; if (pick <= 0) return on[i] }
    return on[0]
  }

  /** focus: the middle of the part of the city that is alive. */
  step(dt: number, clock: number, riders: Rider[], focus: { x: number; z: number }, reach = 420) {
    for (const c of this.cars) {
      const away = Math.hypot(c.x - focus.x, c.z - focus.z)
      if (away > reach + 30 || (c.still > 45 && away > 160)) { if (!this.find(c, focus.x, focus.z, reach * 0.62, reach)) continue }
      this.drive(c, dt, clock, riders)
    }
  }

  private drive(c: Car, dt: number, clock: number, riders: Rider[]) {
    const { roads } = this
    // How fast the way ahead may be taken.
    let want = c.lane.pace * c.haste
    const look = Math.min(4 + c.v * 0.9, 14)
    const bend = this.bend(c, look)
    if (bend > 0.12) want = Math.min(want, Math.max(Math.sqrt((2.3 * look) / bend), 2.4))
    let a = PUSH * (1 - (c.v / Math.max(want, 0.5)) ** 4)
    const follow = (gap: number, v: number) => {
      const safe = GAP + c.v * 1.15 + (c.v * (c.v - v)) / (2 * Math.sqrt(PUSH * EASE))
      a = Math.min(a, PUSH * (1 - (c.v / Math.max(want, 0.5)) ** 4 - (Math.max(safe, 0.2) / Math.max(gap, 0.12)) ** 2))
    }
    // Who drives in front, on this lane or on the way ahead.
    const mine = c.lane.cars.indexOf(c)
    if (mine > 0) { const o = c.lane.cars[mine - 1] as Car; follow(o.s - c.s - (o.long + c.long) / 2, o.v) } else {
      let run = c.lane.long - c.s
      for (const l of c.route) {
        const o = l.cars[l.cars.length - 1] as Car | undefined
        if (o) { follow(run + o.s - (o.long + c.long) / 2, o.v); break }
        run += l.long
        if (run > SIGHT) break
      }
    }
    let end = -c.s
    for (let i = 0; i <= c.route.length && end < SIGHT; i++) {
      const lane = i ? c.route[i - 1] : c.lane
      end += lane.long
      if (lane.next) {
        // Where two ways become one, whoever is nearer goes first.
        if (end < 30 && lane.next.feeders.length > 1) for (const f of lane.next.feeders) if (f !== lane) for (const o of f.cars as Car[]) {
          const his = f.long - o.s
          if (his < end || (his === end && o.seed < c.seed)) follow(end - his - (o.long + c.long) / 2, o.v)
        }
        continue
      }
      const link = c.route[i]
      if (!link) break
      // The end of a lane: lights, others on the crossing, no room behind it.
      const left = end - c.long / 2, node = roads.nodes.get(lane.to)!
      if (left < -c.long / 2 || left > 6 + (c.v * c.v) / 3) continue
      let shut = lane.light >= 0 && !green(lane.light, clock) && (left > (c.v * c.v) / 9 || c.v < 3)
      if (!shut && node.ends > 2 && c.holds?.node !== node) {
        const other = [...node.hold.keys()].some((k) => k !== lane.arc)
        const after = link.next!, last = after.cars[after.cars.length - 1] as Car | undefined
        const full = !!last && last !== c && last.s - last.long / 2 < Math.min(c.long + 1.2, after.long * 0.8) && last.v < 2
        if ((other || full) && c.still < 9) shut = true
        else if (left < 4 + c.v * 0.8) { this.release(c); c.holds = { node, arc: lane.arc }; node.hold.set(lane.arc, (node.hold.get(lane.arc) ?? 0) + 1) }
      }
      if (shut) { follow(Math.max(left, 0) + GAP * 0.6, 0); break }
    }
    // Whoever rides a bicycle or walks in front of the bonnet is a car like any other.
    for (const rider of riders) {
      const dx = rider.x - c.x, dz = rider.z - c.z, near = dx * dx + dz * dz
      if (near > 2500) continue
      const fx = Math.sin(c.heading), fz = -Math.cos(c.heading), along = dx * fx + dz * fz
      if (along < -0.5 || along > c.long / 2 + 5 + c.v * 2.6) continue
      const p = this.forward(c, along), side = Math.min(Math.hypot(rider.x - p.x, rider.z - p.z), along < 7 ? Math.abs(dx * fz - dz * fx) : 9)
      // Those who come across will soon be in the way.
      const across = Math.abs(Math.sin(rider.heading - c.heading)) > 0.7 && rider.speed > 0.3 && Math.sin(rider.heading - c.heading) * (dx * -fz + dz * fx) < 0
      if (side < (across ? 3.6 : c.kind === 'bus' ? 1.9 : 1.5)) follow(along - c.long / 2 - (across ? 1.6 : 0.9), Math.max(rider.speed * Math.cos(rider.heading - c.heading), 0))
    }
    a = Math.max(a, -7.5)
    c.braking = a < -0.7 || (c.v < 0.3 && a < 0.1) ? 1 : 0
    const v = Math.max(0, c.v + a * dt), ds = (c.v + v) * 0.5 * dt
    c.v = v
    c.still = v < 0.25 ? c.still + dt : 0
    c.s += ds
    c.rolled += ds
    while (c.s > c.lane.long && c.route.length) {
      const over = c.s - c.lane.long, was = c.lane, next = c.route.shift()!
      was.cars.splice(was.cars.indexOf(c), 1)
      c.lane = next
      if (!was.next) c.entered = clock
      c.from = was
      c.s = over
      const i = next.cars.findIndex((o) => o.s < over)
      if (i < 0) next.cars.push(c); else next.cars.splice(i, 0, c)
    }
    this.plan(c)
    // Once its tail has left the crossing, others may go.
    if (c.holds && !c.lane.next && c.lane.to !== c.lane.from && c.s > c.long / 2 && this.roads.nodes.get(c.lane.from) === c.holds.node) this.release(c)
    this.place(c)
  }

  /** Where the way of a car leads some metres on (or back, less than nothing). */
  private forward(c: Car, by: number) {
    let l: Lane = c.lane, s = c.s + by
    if (s < 0 && c.from) { l = c.from; s += l.long } else for (let i = 0; i < c.route.length && s > l.long; i++) { s -= l.long; l = c.route[i] }
    return this.roads.at(l, s, { x: 0, z: 0 })
  }
  private bend(c: Car, look: number) {
    const a = this.forward(c, 0), b = this.forward(c, look * 0.5), d = this.forward(c, look), e = this.forward(c, look * 1.5)
    const p = Math.atan2(b.x - a.x, a.z - b.z), q = Math.atan2(e.x - d.x, d.z - e.z)
    return Math.abs(Math.atan2(Math.sin(q - p), Math.cos(q - p)))
  }
  private place(c: Car) {
    const axle = c.long * 0.3, f = this.forward(c, axle), b = this.forward(c, -axle)
    c.x = (f.x + b.x) / 2; c.z = (f.z + b.z) / 2
    if (Math.hypot(f.x - b.x, f.z - b.z) > 0.5) c.heading = Math.atan2(f.x - b.x, -(f.z - b.z))
  }
}
