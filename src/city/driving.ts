/** Brings the traffic onto the picture: where every car is now, where it was, its wheels and its brake lights. */
import * as THREE from 'three/webgpu'
import { dice } from '../core/dice'
import type { Herd } from '../core/herd'
import type { Beams, Glows } from '../look/glow'
import { SIZE, words, type Fleet } from './fleet'
import type { Floor } from './floor'
import { crossed, deck, raised, tier, type Tier } from './levels'
import { anyCar, paintOf } from './parked'
import type { Pole } from './props'
import { green, type Roads } from './roads'
import { DWELL, Traffic, type Car, type Rider, type Ways } from './traffic'

const HEAD = [1, 0.9, 0.72], TAIL = [1, 0.06, 0.03], AMBER = [1, 0.36, 0.03]

/** Which way a car turns next: -1 left, 1 right, 0 straight on or not soon. Drivers tell it 30 m before. */
export function turning({ lane, s, route }: Pick<Car, 'lane' | 's' | 'route'>): number {
  // Only curves over crossings know where they lead; one that has begun counts until its end.
  const curve = lane.next ? lane : route[0]?.next && lane.long - s < 30 ? route[0] : null
  if (!curve) return 0
  const p = curve.pts, n = p.length, a = Math.atan2(p[2] - p[0], p[1] - p[3]), b = Math.atan2(p[n - 2] - p[n - 4], p[n - 3] - p[n - 1]), d = Math.atan2(Math.sin(b - a), Math.cos(b - a))
  return Math.abs(d) < 0.5 ? 0 : Math.sign(d)
}

/** What drives through the middle of Madrid: more than every fourth is a taxi, every twelfth a bus. */
export function mix(count: number) {
  const r = dice(4242)
  return Array.from({ length: count }, (_, i) => {
    const p = (i * 0.618034) % 1
    return p < 0.085 ? 'bus' : p < 0.2 ? 'taxi' : p < 0.29 ? 'taxiev' : p < 0.37 ? 'taxiwagon' : p < 0.46 ? 'van' : anyCar(r)
  })
}

export class Driving {
  readonly herd: Herd
  readonly traffic: Traffic
  private readonly rows: Float32Array
  /** The indicator of every car, and how far its front wheels are turned. */
  private readonly side: number[]
  private readonly steer: number[]
  private clock = 0

  constructor(readonly roads: Roads, readonly floor: Pick<Floor, 'at'>, readonly fleet: Fleet, count: number, ways: Ways = {}) {
    const r = dice(4243), kinds = mix(count)
    this.traffic = new Traffic(roads, kinds, (k) => SIZE[k].long, 9, ways)
    this.rows = new Float32Array(count * 16)
    const tint = new THREE.Color()
    let last = -1
    this.traffic.cars.forEach((c, i) => {
      tint.set(last = paintOf(c.kind, r, last))
      this.rows.set([1e5, 0, 1e5, 0, 0, 0, 0, c.seed, tint.r, tint.g, tint.b, words(c.kind.startsWith('taxi'), 0, 0), 1e5, 0, 1e5, 0], i * 16)
    })
    this.side = kinds.map(() => 0)
    this.steer = kinds.map(() => 0)
    this.herd = fleet.herd(this.rows, kinds)
    this.herd.group.name = 'driving'
  }

  start(at: Rider) { this.traffic.settle(at, 16, 400); this.write(0); this.write(0) }
  makeRoom(at: { x: number; z: number; at?: Tier }) { this.traffic.makeRoom(at) }

  step(dt: number, clock: number, riders: Rider[], focus: { x: number; z: number }) {
    // Two short steps are steadier than a long one.
    const n = dt > 0.04 ? 2 : 1
    for (let i = 0; i < n; i++) this.traffic.step(dt / n, clock, riders, focus)
    this.clock = clock
    this.write(dt)
  }

  private write(dt: number) {
    const { rows, floor } = this
    const under = (c: Car, x: number, z: number) => (c.lane.up && crossed(x, z) ? deck.floor(x, z) : floor.at(x, z))
    this.traffic.cars.forEach((c, i) => {
      const o = i * 16, fx = Math.sin(c.heading), fz = -Math.cos(c.heading), axle = c.long * 0.3
      const a = under(c, c.x + fx * axle, c.z + fz * axle), b = under(c, c.x - fx * axle, c.z - fz * axle), y = (a + b) / 2
      // Front wheels point where the bend of the way asks for: the turn of the car over the way it rolled.
      const turned = Math.atan2(Math.sin(c.heading - rows[o + 3]), Math.cos(c.heading - rows[o + 3])), way = c.v * dt
      const jumped = Math.abs(rows[o] - c.x) + Math.abs(rows[o + 2] - c.z) > 6
      // Springs take the edge off kerbs and joints.
      const high = jumped ? y : rows[o + 1] + (y - rows[o + 1]) * 0.3, lean = Math.atan2(a - b, axle * 2)
      for (let k = 0; k < 4; k++) rows[o + 12 + k] = rows[o + k]
      rows[o] = c.x; rows[o + 1] = high; rows[o + 2] = c.z; rows[o + 3] = c.heading
      if (jumped) for (let k = 0; k < 4; k++) rows[o + 12 + k] = rows[o + k]
      rows[o + 4] = jumped ? lean : rows[o + 4] + (lean - rows[o + 4]) * 0.3
      if (way > 0.01 && !jumped) this.steer[i] += (Math.atan((turned / way) * c.long * 0.6) - this.steer[i]) * Math.min(1, dt * 6)
      // A bus at its stop tells that it halts, and then that it wants to go.
      this.side[i] = c.halted > 0 && c.v < 0.5 ? (c.halted < DWELL * 0.55 ? 1 : -1) : turning(c)
      rows[o + 11] = words(c.kind.startsWith('taxi'), this.blinks(i) ? this.side[i] : 0, this.steer[i])
      rows[o + 5] = c.braking
      rows[o + 6] = -(c.rolled / this.fleet.hubs.get(c.kind)!) % (Math.PI * 2)
    })
    this.herd.data.needsUpdate = true
  }

  /** Indicators go on and off three times in two seconds, each car in its own time. */
  private blinks(i: number) { return this.side[i] !== 0 && (this.clock * 1.5 + this.traffic.cars[i].seed) % 1 < 0.5 }

  /** Head lamps, tail lamps and brake lights that shine towards the eye, and in the evening on the road. */
  shine(glows: Glows, beams: Beams, evening: boolean) {
    this.traffic.cars.forEach((c, i) => {
      const o = i * 16, y = this.rows[o + 1], fx = Math.sin(c.heading), fz = -Math.cos(c.heading), { front, rear } = this.fleet.lamps.get(c.kind)!, pitch = Math.sin(this.rows[o + 4])
      if (evening) beams.add(c.x - fx * front[2], c.z - fz * front[2], fx, fz, 13, 6.5, 1, raised(c.x, c.z) && tier(c.x, c.z, c.lane.up) >= 0)
      for (const side of front[0] ? [1, -1] : [1]) {
        if (this.side[i] === side && this.blinks(i)) {
          glows.add(c.x - fx * front[2] - fz * front[0] * 1.12 * side, y + front[1] - front[2] * pitch, c.z - fz * front[2] + fx * front[0] * 1.12 * side, 0.3, fx, fz, AMBER, 0.7)
          glows.add(c.x - fx * rear[2] - fz * rear[0] * 1.12 * side, y + rear[1] - rear[2] * pitch, c.z - fz * rear[2] + fx * rear[0] * 1.12 * side, 0.3, -fx, -fz, AMBER, 0.7)
        }
        glows.add(c.x - fx * front[2] - fz * front[0] * side, y + front[1] - front[2] * pitch, c.z - fz * front[2] + fx * front[0] * side, evening ? 0.8 : 0.55, fx, fz, HEAD, evening ? 1.15 : 0.8)
        glows.add(c.x - fx * rear[2] - fz * rear[0] * side, y + rear[1] - rear[2] * pitch, c.z - fz * rear[2] + fx * rear[0] * side, evening ? 0.6 : 0.42, -fx, -fz, TAIL, (evening ? 0.5 : 0.12) + 0.9 * c.braking)
      }
    })
  }

  /** What a bicycle can run into near a place. */
  posts(x: number, z: number, out: Pole[]) {
    for (const c of this.traffic.cars) {
      const dx = c.x - x, dz = c.z - z
      if (dx * dx + dz * dz > 100) continue
      const fx = Math.sin(c.heading), fz = -Math.cos(c.heading), n = c.kind === 'bus' ? 7 : 4, r = SIZE[c.kind].wide / 2 - 0.05, at = tier(c.x, c.z, c.lane.up)
      for (let i = 0; i < n; i++) { const d = ((i + 0.5) / n - 0.5) * (c.long - r * 0.6); out.push({ x: c.x + fx * d, z: c.z + fz * d, r, at }) }
    }
  }

  /** Whether that car has a red light before it. */
  red(c: Car, clock: number) { return c.lane.light >= 0 && !green(c.lane.light, clock) }
}
