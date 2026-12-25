/** The way in: over the roofs from the Retiro side, down the Calle de Alcalá and on to the saddle. */
import * as THREE from 'three/webgpu'

export class Flight {
  private readonly path: THREE.CatmullRomCurve3
  private readonly eyes: THREE.CatmullRomCurve3
  private t = 0
  private readonly way = new THREE.Quaternion()
  private readonly there = new THREE.Quaternion()
  constructor(private readonly end: THREE.Vector3, private readonly turn: THREE.Quaternion, readonly seconds = 11) {
    const p = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
    const back = p(0, 0, 1).applyQuaternion(turn)
    back.y = 0
    back.normalize()
    this.path = new THREE.CatmullRomCurve3([p(1230, 330, 420), p(960, 215, 210), p(700, 120, 60), p(470, 62, 40), end.clone().addScaledVector(back, 75).add(p(0, 17, 0)), end.clone().addScaledVector(back, 16).add(p(0, 2.2, 0)), end], false, 'centripetal')
    this.eyes = new THREE.CatmullRomCurve3([p(300, 0, 60), p(200, 0, 60), p(120, 12, 80), p(60, 14, 78), end.clone().addScaledVector(back, -60).add(p(0, 6, 0))], false, 'centripetal')
  }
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
  skip() { this.t = Math.max(this.t, 0.985) }
  get away() { return this.end }
}
