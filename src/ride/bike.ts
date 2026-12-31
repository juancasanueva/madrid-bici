/** The bicycle: a rider's legs, rolling and air drag, hills, leaning in turns, kerbs and walls. No drawing in here. */
export interface Post { x: number; z: number; r: number }
/** y: how high the bicycle is, for where one street goes over another. */
export interface World {
  floor(x: number, z: number, y: number): number
  /** Metres to the nearest house. */
  wall(x: number, z: number, y: number): number
  /** Metres into the carriageway from the kerb, negative on the pavement. */
  road(x: number, z: number, y: number): number
  /** Round things near by that hold up a bicycle. */
  posts(x: number, z: number, y: number): Post[]
}
/** hold: brakes to a stand and stays there, whereas the brake held at a stand backs away. */
export interface Input { go: number; brake: number; steer: number; sprint: boolean; hold?: boolean }
/** Nobody rides now. */
export const HOLD: Input = { go: 0, brake: 0, steer: 0, sprint: false, hold: true }

const MASS = 96, G = 9.81, BASE = 1.08, SLIM = 0.38
const approach = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt))

export class Bike {
  x = 0; y = 0; z = 0
  /** 0 is north, clockwise. */
  heading = 0
  /** Metres a second along the heading. */
  speed = 0
  /** Turn of the handlebar, right is positive. */
  steer = 0
  /** Sideways lean, right is positive. */
  lean = 0
  /** Slope underfoot, uphill is positive. */
  slope = 0
  /** Metres rolled, for the wheels and the pedals. */
  rolled = 0
  /** How hard the legs work, 0 to 1. */
  effort = 0
  /** Shake from kerbs and bumps, set to 1 by a hard one. */
  jolt = 0
  /** Set for one step when something was hit: how hard. */
  knock = 0
  private fall = 0
  private touching = false

  constructor(readonly world: World) { this.y = world.floor(0, 0, 0) }

  /** high: about how high the street lies, where there are two. */
  place(x: number, z: number, heading: number, high = -Infinity) {
    this.x = x; this.z = z; this.heading = heading
    this.speed = this.steer = this.lean = this.jolt = this.knock = this.fall = 0
    this.y = this.world.floor(x, z, high)
  }

  step(dt: number, input: Input) {
    const { world, y: high } = this
    this.knock = 0
    const fx = Math.sin(this.heading), fz = -Math.cos(this.heading)
    const front = world.floor(this.x + fx * 0.55, this.z + fz * 0.55, high), back = world.floor(this.x - fx * 0.55, this.z - fz * 0.55, high)
    this.slope = approach(this.slope, Math.atan2(front - back, 1.1), 7, dt)

    // Legs with a motor behind them; a sprint gives half as much again.
    const v = Math.max(this.speed, 0)
    this.effort = approach(this.effort, input.go * (input.sprint ? 1 : 0.62), 4, dt)
    const power = input.go * (input.sprint ? 620 : 210)
    const push = Math.min(power / Math.max(v, 1.4), 150 + (input.sprint ? 70 : 0))
    const drag = 0.32 * v * v + (v > 0.02 ? 5.5 : 0)
    let a = (push - drag) / MASS - G * Math.sin(this.slope) * (v > 0.3 || input.go > 0 ? 0.62 : 0)
    if (input.hold) a = Math.min(Math.max(-this.speed / dt, -3.4), 3.4)
    else if (input.brake > 0) {
      if (this.speed > 0.15) a = -input.brake * 5.6
      else a = (-1.1 * input.brake - this.speed) * 3
    } else if (this.speed < 0) a = Math.max(a, -this.speed * 4)
    this.speed += a * dt
    if (input.brake === 0 && input.go === 0 && Math.abs(this.speed) < 0.12) this.speed = 0
    this.speed = Math.min(Math.max(this.speed, -1.4), 17)

    // The faster, the less the bar turns: what limits a bend is how far one dares to lean.
    const pace = Math.abs(this.speed)
    const most = Math.min(0.62, Math.atan((BASE * 5.6) / Math.max(pace * pace, 1)))
    this.steer = approach(this.steer, input.steer * most, input.steer ? 5.5 : 8, dt)
    const turn = (this.speed * Math.tan(this.steer)) / BASE
    this.heading += turn * dt
    this.lean = approach(this.lean, Math.atan((this.speed * turn) / G), 6.5, dt)

    let x = this.x + Math.sin(this.heading) * this.speed * dt, z = this.z - Math.cos(this.heading) * this.speed * dt
    this.rolled += this.speed * dt
    const touched = this.touching
    this.touching = false
    const push_ = (nx: number, nz: number, deep: number) => {
      x += nx * deep; z += nz * deep
      const into = -(Math.sin(this.heading) * nx - Math.cos(this.heading) * nz) * Math.sign(this.speed || 1)
      if (into <= 0) return
      this.knock = Math.max(this.knock, into * Math.abs(this.speed))
      // The blow takes speed once, scraping along takes little.
      this.speed *= touched ? Math.exp(-into * 2.5 * dt) : 1 - Math.min(into * into * 0.9, 0.9)
      this.touching = true
      // Turned along what was hit.
      const right = Math.cos(this.heading) * nx + Math.sin(this.heading) * nz
      if (this.speed > 0) this.heading += (right >= 0 ? 1 : -1) * into * dt * Math.min(pace + 2, 6)
    }
    const near = world.wall(x, z, high)
    if (near < SLIM + 0.5) {
      const e = 0.6
      let nx = world.wall(x + e, z, high) - world.wall(x - e, z, high), nz = world.wall(x, z + e, high) - world.wall(x, z - e, high)
      const l = Math.hypot(nx, nz)
      if (l > 1e-4) { nx /= l; nz /= l; push_(nx, nz, SLIM + 0.5 - near) } else { x = this.x; z = this.z }
      if (world.wall(x, z, high) < 0.12) { x = this.x; z = this.z; this.speed *= 0.5 }
    }
    for (const p of world.posts(x, z, high)) {
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), deep = p.r + SLIM - d
      if (deep > 0) push_(d > 1e-4 ? dx / d : 1, d > 1e-4 ? dz / d : 0, deep)
    }
    this.x = x; this.z = z

    // Kerbs lift the wheel at once, going down it falls.
    const ground = world.floor(x, z, high)
    const up = ground - this.y
    if (up > 0.05 && pace > 0.5) this.jolt = Math.min(1, this.jolt + up * 5)
    if (up >= 0) { this.y = approach(this.y, ground, 24, dt); this.fall = 0 } else {
      this.fall += G * dt
      const y = this.y - this.fall * dt
      if (y <= ground) { if (this.fall > 0.8) this.jolt = Math.min(1, this.jolt + this.fall * 0.3); this.y = ground; this.fall = 0 } else this.y = y
    }
    this.jolt = approach(this.jolt, 0, 6, dt)
  }
}
