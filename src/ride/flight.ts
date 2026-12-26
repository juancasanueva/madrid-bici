/** The way in: from before the Metrópolis building up over its dome, along the Gran Vía past the Telefónica, round over the Plaza del Callao and down onto the saddle. */
import * as THREE from 'three/webgpu'
import { frame, SPOT, type Pane } from '../title/spot'

/** What a line through these points says at x, without corners. Each point: where, and the values there. */
export function through(points: number[][], x: number, k: number): number {
  const rise = (i: number) => (points[i + 1][k] - points[i][k]) / (points[i + 1][0] - points[i][0])
  // Flat at both ends and at every turning point: it never swings past what the points say.
  const slope = (i: number) => (i <= 0 || i >= points.length - 1 || rise(i - 1) * rise(i) <= 0 ? 0 : (2 * rise(i - 1) * rise(i)) / (rise(i - 1) + rise(i)))
  let i = 0
  while (i < points.length - 2 && x > points[i + 1][0]) i++
  const [a, b] = [points[i], points[i + 1]], wide = b[0] - a[0], t = Math.max(0, Math.min(1, (x - a[0]) / wide)), u = t * t, c = u * t
  return (2 * c - 3 * u + 1) * a[k] + (c - 2 * u + t) * wide * slope(i) + (3 * u - 2 * c) * b[k] + (c - u) * wide * slope(i + 1)
}

/** Shares of the way after shares of the time: it sets off slowly, while the tiles still fall, and sits down slowly. */
const PACE = (() => {
  const soft = (t: number) => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v) }, out = [0], n = 600
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; out.push(out[i] + soft(t / 0.34) * (0.06 * soft((1 - t) / 0.05) + 0.94 * soft((1 - t) / 0.54))) }
  return out.map((v) => v / out[n])
})()
const pace = (t: number) => { const at = Math.min(t, 1) * (PACE.length - 1), i = Math.min(Math.floor(at), PACE.length - 2); return PACE[i] + (PACE[i + 1] - PACE[i]) * (at - i) }

export class Flight {
  private readonly path: THREE.CatmullRomCurve3
  /** Share of the way, where one looks (0 is north, clockwise), how far up. */
  private readonly gaze: number[][]
  private t = 0
  private readonly there = new THREE.Quaternion()
  private readonly angles = new THREE.Euler(0, 0, 0, 'YXZ')
  /** land: how high the street lies there; fov: how wide the rider sees; pane: what the title page shows of the view, for a window of this shape. */
  constructor(private readonly end: THREE.Vector3, private readonly turn: THREE.Quaternion, land: (x: number, z: number) => number, private readonly fov: number, private readonly pane: (aspect: number) => Pane, readonly seconds = 19) {
    const p = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), from = p(SPOT.x, land(SPOT.x, SPOT.z) + SPOT.up, SPOT.z)
    const ahead = p(0, 0, -1).applyQuaternion(turn), up = Math.asin(ahead.y)
    ahead.y = 0
    ahead.normalize()
    // The last stretch comes down the street behind the rider.
    const near = (metres: number, high: number) => end.clone().addScaledVector(ahead, -metres).add(p(0, high, 0))
    this.path = new THREE.CatmullRomCurve3([
      from, p(498, from.y + 6, -76), p(470, from.y + 38, -97), p(425, from.y + 58, -115), p(355, 78, -140), p(255, 78, -178), p(150, 77, -204), p(60, 76, -211), p(-40, 75, -213), p(-140, 74, -211), p(-215, 72, -207),
      p(-258, 69, -204), p(-284, 64, -206), p(-301, 57, -217), p(-303, 50, -231), p(-291, 44, -241), p(-272, 39, -244), near(45, 11), near(16, 2.4), end,
    ], false, 'centripetal')
    this.path.arcLengthDivisions = 12000
    const first = Math.atan2(SPOT.to.x - SPOT.x, SPOT.z - SPOT.to.z), last = Math.atan2(ahead.x, -ahead.z)
    this.gaze = [[0, first, 0], [0.045, first, 0.05], [0.13, -1.38, -0.13], [0.3, -1.36, -0.19], [0.5, -1.42, -0.19], [0.62, -1.4, -0.2], [0.74, -0.85, -0.24], [0.84, 0.25, -0.25], [0.93, last - 0.1, -0.12], [1, last, up]]
  }
  /** Puts the camera where it is after a share of the whole way. */
  at(t: number, camera: THREE.PerspectiveCamera) { this.t = t; this.step(0, camera) }
  /** Moves the camera; true once the saddle is reached. */
  step(dt: number, camera: THREE.PerspectiveCamera) {
    this.t = Math.min(1, this.t + dt / this.seconds)
    const s = pace(this.t), look = (x: number, k: number) => through(this.gaze, x, k)
    this.path.getPointAt(s, camera.position)
    // Like a bird one leans into the bend.
    const lean = (look(Math.max(s - 0.01, 0), 1) - look(Math.min(s + 0.01, 1), 1)) / 0.02
    camera.quaternion.setFromEuler(this.angles.set(look(s, 2), -look(s, 1), lean * 0.008))
    camera.quaternion.slerp(this.there.copy(this.turn), THREE.MathUtils.smoothstep(s, 0.94, 1))
    // The shifted lens of the painting becomes that of the rider.
    const own = THREE.MathUtils.smoothstep(this.t, 0.02, 0.24)
    if (own >= 1) frame(camera, null, camera.aspect, this.fov)
    else {
      const a = this.pane(camera.aspect), high = 2 * Math.tan((this.fov * Math.PI) / 360)
      frame(camera, { x: a.x * (1 - own), y: a.y * (1 - own), high: a.high + (high - a.high) * own }, camera.aspect)
    }
    return this.t >= 1
  }
  /** On the last stretch: time for the traffic to stop before the landing place. */
  get landing() { return this.t > 0.74 }
  skip() { this.t = Math.max(this.t, 0.985) }
  get away() { return this.end }
}
