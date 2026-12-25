/** The way in: round the cathedral and the royal palace, over the roofs of the opera to Callao and on to the saddle in the Gran Vía. */
import * as THREE from 'three/webgpu'

export class Flight {
  private readonly path: THREE.CatmullRomCurve3
  private readonly eyes: THREE.CatmullRomCurve3
  private t = 0
  private readonly way = new THREE.Quaternion()
  private readonly there = new THREE.Quaternion()
  constructor(private readonly end: THREE.Vector3, private readonly turn: THREE.Quaternion, readonly seconds = 17) {
    const p = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
    const back = p(0, 0, 1).applyQuaternion(turn)
    back.y = 0
    back.normalize()
    // The last stretch comes down the street behind the rider.
    const near = (metres: number, up: number) => end.clone().addScaledVector(back, metres).add(p(0, up, 0))
    this.path = new THREE.CatmullRomCurve3([p(-1150, 60, 60), p(-1065, 52, 135), p(-960, 46, 130), p(-862, 40, 50), p(-790, 42, -60), p(-670, 62, -210), p(-560, 72, -400), p(-455, 66, -386), p(-368, 55, -313), p(-312, 46, -264), near(62, 18), near(15, 2.4), end], false, 'centripetal')
    this.eyes = new THREE.CatmullRomCurve3([p(-1015, 34, 215), p(-1000, 30, 90), p(-985, 22, 0), p(-900, 18, -60), p(-760, 20, -140), p(-600, 40, -330), p(-430, 46, -360), p(-330, 42, -262), p(-200, 34, -240), near(-60, 6)], false, 'centripetal')
  }
  /** Puts the camera where it is after a share of the whole way. */
  at(t: number, camera: THREE.PerspectiveCamera) { this.t = t; this.step(0, camera) }
  /** Moves the camera; true once the saddle is reached. */
  step(dt: number, camera: THREE.PerspectiveCamera) {
    this.t = Math.min(1, this.t + dt / this.seconds)
    // Slow away, slow down.
    const s = this.t * this.t * (3 - 2 * this.t) * 0.55 + (1 - (1 - this.t) ** 2) * 0.45
    this.path.getPointAt(Math.min(s, 1), camera.position)
    camera.up.set(0, 1, 0)
    camera.lookAt(this.eyes.getPointAt(Math.min(s * 1.05, 1)))
    this.way.copy(camera.quaternion)
    const k = THREE.MathUtils.smoothstep(s, 0.8, 1)
    camera.quaternion.copy(this.way).slerp(this.there.copy(this.turn), k)
    return this.t >= 1
  }
  /** On the last stretch: time for the traffic to stop before the landing place. */
  get landing() { return this.t > 0.6 }
  skip() { this.t = Math.max(this.t, 0.985) }
  get away() { return this.end }
}
