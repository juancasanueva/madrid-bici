/** The rider's body: where the eyes are, how the head moves, and the handlebar with the hands on it. */
import * as THREE from 'three/webgpu'
import type { Bike } from './bike'
import type { Controls } from './controls'

const approach = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt))
export const EYE = { high: 1.5, back: 0 }

export class Rider {
  /** Stands on the street under the saddle, looks along -z; leans with the bicycle. */
  readonly bicycle = new THREE.Group()
  /** Turns with the fork. */
  readonly bar = new THREE.Group()
  private readonly head = new THREE.Vector3()
  private readonly aside = new THREE.Vector3()
  private pitch = 0
  private roll = 0
  private sway = 0
  private shake = 0
  private wide = 0
  private lean = 0

  constructor(readonly camera: THREE.PerspectiveCamera) {
    this.bicycle.rotation.order = 'YXZ'
    this.bicycle.add(this.bar)
    camera.rotation.order = 'YXZ'
  }

  update(dt: number, bike: Bike, controls: Controls, time: number) {
    const pace = Math.abs(bike.speed)
    // Each push on a pedal rocks the bicycle a little.
    const pedal = bike.rolled * 1.15
    this.sway = approach(this.sway, bike.effort * Math.min(pace / 3, 1), 3, dt)
    const rock = Math.sin(pedal) * this.sway * 0.016
    this.shake = approach(this.shake, Math.min(pace / 9, 1), 4, dt)
    const rough = (Math.sin(time * 71) * 0.4 + Math.sin(time * 47 + 1.3) * 0.6) * this.shake
    const jump = bike.jolt * Math.sin(time * 46) * 0.02

    this.bicycle.position.set(bike.x, bike.y + rough * 0.0011 + jump, bike.z)
    this.bicycle.rotation.set(bike.slope, -bike.heading, -(bike.lean + rock))
    this.bar.rotation.y = -bike.steer * 1.15

    this.pitch = approach(this.pitch, bike.slope * 0.75, 4, dt)
    // The head stays more upright than the bicycle.
    this.roll = approach(this.roll, bike.lean * 0.42, 5, dt)
    const fx = Math.sin(bike.heading), fz = -Math.cos(bike.heading), side = Math.sin(bike.lean) * 1.25 + Math.sin(pedal) * this.sway * 0.012
    const breath = Math.sin(time * 1.7) * 0.003 + Math.abs(Math.sin(pedal)) * this.sway * 0.011
    this.head.set(bike.x - fx * EYE.back + Math.cos(bike.heading) * side, bike.y + EYE.high * Math.cos(bike.lean) + breath + jump * 0.55 + rough * 0.0006, bike.z - fz * EYE.back + Math.sin(bike.heading) * side)
    this.camera.position.copy(this.head)
    const { turn, tilt } = controls.look
    // Whoever looks down at the wheel leans past the carrier.
    this.lean = approach(this.lean, Math.min(Math.max((-tilt - 0.22) / 0.4, 0), 1), 6, dt)
    this.camera.position.addScaledVector(this.aside.set(-fz, 0, fx), this.lean * 0.22).addScaledVector(this.aside.set(fx, 0, fz), this.lean * 0.05)
    // Eyes go ahead into the bend.
    this.camera.rotation.set(-0.183 + this.pitch + tilt - bike.jolt * 0.012, -(bike.heading + turn + bike.steer * 0.3), -this.roll * Math.cos(turn))
    this.wide = approach(this.wide, Math.min(Math.max(pace - 6, 0) / 8, 1), 2, dt)
    const tall = this.camera.aspect < 1 ? 84 : 70
    const fov = tall + this.wide * 7
    if (Math.abs(fov - this.camera.fov) > 0.01) { this.camera.fov = fov; this.camera.updateProjectionMatrix() }
  }
}
