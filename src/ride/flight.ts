/** The way in: over the Puerta de Alcalá, down its street past Cibeles and on to the saddle. */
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
    this.path = new THREE.CatmullRomCurve3([p(1165, 232, -205), p(960, 118, -112), p(790, 62, -46), p(630, 44, -26), p(490, 34, 2), end.clone().addScaledVector(back, 72).add(p(0, 17, 0)), end.clone().addScaledVector(back, 16).add(p(0, 2.2, 0)), end], false, 'centripetal')
    this.eyes = new THREE.CatmullRomCurve3([p(640, 30, 30), p(585, 44, 52), p(480, 22, 30), p(300, 16, 50), p(144, 30, 73), end.clone().addScaledVector(back, -60).add(p(0, 6, 0))], false, 'centripetal')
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
  skip() { this.t = Math.max(this.t, 0.985) }
  get away() { return this.end }
}
