/** Water that wheels throw up from the wet street: drops that fall back, and a mist that hangs behind the cars. */
import * as THREE from 'three/webgpu'
import { dice } from '../core/dice'
import type { Light } from '../look/lit'
import { SUN } from '../light/bake'
import { cameraViewMatrix, exp, instancedBufferAttribute, mrt, positionGeometry, uv, varying, vec3, vec4 } from '../look/tsl'
import { deepAt } from './rain'
import { HIGH } from './viaduct/places'

export const DROPS = 600
interface Wheel { x: number; y: number; z: number; fx: number; fz: number; wide: number }
interface Drop { x: number; y: number; z: number; vx: number; vy: number; vz: number; age: number; life: number; size: number; mist: boolean }

/** The drops themselves, whatever draws them. */
export class Splashes {
  readonly drops: Drop[] = []
  private readonly r = dice(99)
  private due = 0
  get count() { return this.drops.length }

  /** A wheel that rolls through water so deep; damp ground gives a little mist at speed. */
  throw(w: Wheel, speed: number, deep: number, dt: number) {
    const v = Math.abs(speed), { r } = this
    if (v < 1.2 || deep < -0.09) return
    const pool = deep > 0
    this.due += dt * (pool ? 14 * v : Math.max(0, v - 5) * 1.6)
    for (; this.due > 1; this.due--) {
      if (this.drops.length >= DROPS) { this.due = 0; return }
      const mist = !pool || r.chance(0.12), side = r.chance(0.5) ? 1 : -1, k = Math.min(v / 7, 1.6)
      // To both sides and a little along with the wheel.
      const out = side * r.range(0.3, 1.3) * k, up = r.range(0.5, 1.9) * k, along = v * r.range(0.05, 0.4) * Math.sign(speed)
      this.drops.push({
        x: w.x - w.fz * side * w.wide, y: w.y + 0.03, z: w.z + w.fx * side * w.wide,
        vx: w.fx * along - w.fz * out, vy: mist ? up * 0.35 : up, vz: w.fz * along + w.fx * out,
        age: 0, life: mist ? r.range(0.5, 0.95) : 1.5, size: mist ? r.range(0.16, 0.34) * k : r.range(0.01, 0.028), mist,
      })
    }
  }

  step(dt: number, floor: (x: number, z: number, y: number) => number) {
    let n = 0
    for (const d of this.drops) {
      d.age += dt
      if (d.mist) { const slow = Math.exp(-3.2 * dt); d.vx *= slow; d.vy *= slow; d.vz *= slow } else d.vy -= 9.8 * dt
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt
      if (d.age < d.life && (d.mist || d.vy > 0 || d.y > floor(d.x, d.z, d.y))) this.drops[n++] = d
    }
    this.drops.length = n
  }
}

interface Rolling { x: number; y: number; z: number; heading: number; speed: number }
interface Car { x: number; z: number; heading: number; v: number; long: number; lane: { up: boolean } }

export class Spray {
  readonly mesh: THREE.Mesh
  readonly splashes = new Splashes()
  private readonly spot = new THREE.InstancedBufferAttribute(new Float32Array(DROPS * 4), 4)
  private readonly look = new THREE.InstancedBufferAttribute(new Float32Array(DROPS), 1)

  constructor(light: Light, /** y: about how high one is, for where one street goes over another. */ private readonly floor: (x: number, z: number, y: number) => number, private readonly road: (x: number, z: number, y: number) => number) {
    this.spot.setUsage(THREE.DynamicDrawUsage)
    this.look.setUsage(THREE.DynamicDrawUsage)
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false }), at = instancedBufferAttribute(this.spot), own = instancedBufferAttribute(this.look), { bake } = light
    const axis = (k: 'x' | 'y') => vec3(cameraViewMatrix.element(0)[k], cameraViewMatrix.element(1)[k], cameraViewMatrix.element(2)[k])
    m.positionNode = at.xyz.add(axis('x').mul(positionGeometry.x).add(axis('y').mul(positionGeometry.y)).mul(at.w.mul(2)))
    const shine = varying(bake.skyColour.mul(0.55).add(bake.sunColour.mul(bake.sunlit(at.xyz, 0.5).mul(SUN * 0.32)))), d = uv().sub(0.5).length().mul(2)
    m.colorNode = vec4(shine, varying(own).mul(exp(d.mul(d).mul(-4)).sub(0.018).max(0)))
    // Leaves the motion of what is behind as it is.
    m.mrtNode = mrt({ velocity: vec4(0) })
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m)
    this.mesh.name = 'spray'
    this.mesh.count = 1
    this.mesh.frustumCulled = false
    this.mesh.matrixAutoUpdate = false
  }

  update(dt: number, bike: Rolling | null, cars: Car[], eye: { x: number; z: number }) {
    const { splashes } = this
    const wheel = (x: number, y: number, z: number, heading: number, ahead: number, aside: number, speed: number, wide: number) => {
      const fx = Math.sin(heading), fz = -Math.cos(heading), px = x + fx * ahead - fz * aside, pz = z + fz * ahead + fx * aside
      const deep = deepAt(px, pz, this.road(px, pz, y))
      if (deep > -0.09) splashes.throw({ x: px, y: this.floor(px, pz, y), z: pz, fx, fz, wide }, speed, deep, dt)
    }
    if (bike) for (const ahead of [0.62, -0.45]) wheel(bike.x, bike.y, bike.z, bike.heading, ahead, 0, bike.speed, 0.03)
    for (const c of cars) if (Math.abs(c.v) > 1.2 && Math.hypot(c.x - eye.x, c.z - eye.z) < 42) for (const aside of [-0.72, 0.72]) wheel(c.x, c.lane.up ? HIGH : -Infinity, c.z, c.heading, -c.long * 0.3, aside, c.v, 0.1)
    splashes.step(dt, this.floor)
    splashes.drops.forEach((d, i) => {
      const t = d.age / d.life
      this.spot.setXYZW(i, d.x, d.y, d.z, d.mist ? d.size * (1 + t * 2.6) : d.size)
      this.look.setX(i, d.mist ? 0.3 * (1 - t) * Math.min(1, t * 8) : 0.75)
    })
    for (let i = splashes.count; i < (this.mesh as any).count; i++) this.spot.setXYZW(i, 0, -1e4, 0, 0)
    ;(this.mesh as any).count = Math.max(splashes.count, 1)
    this.spot.needsUpdate = this.look.needsUpdate = true
  }
}
