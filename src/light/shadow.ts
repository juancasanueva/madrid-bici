import * as THREE from 'three/webgpu'
import { SHADOW_LAYER } from '../core/herd'

/** One sharp shadow map that goes with the rider; everything farther has the baked shadows of the houses. */
export class SunShadow {
  readonly reach = 46
  private readonly foot = new THREE.Vector3()
  private readonly right = new THREE.Vector3()
  private readonly up = new THREE.Vector3()

  constructor(private readonly light: THREE.DirectionalLight, private readonly sun: THREE.Vector3, size: number) {
    light.castShadow = true
    const c = light.shadow.camera
    c.left = c.bottom = -this.reach
    c.right = c.top = this.reach
    c.near = 1
    c.far = 260
    c.layers.set(SHADOW_LAYER)
    light.shadow.mapSize.set(size, size)
    light.shadow.bias = -0.0004
    light.shadow.normalBias = 0.03
    light.shadow.radius = 1.6
    this.right.crossVectors(new THREE.Vector3(0, 1, 0), sun).normalize()
    this.up.crossVectors(sun, this.right).normalize()
  }

  follow(camera: THREE.Camera) {
    const f = this.foot
    camera.getWorldDirection(f)
    f.y = 0
    f.normalize().multiplyScalar(this.reach * 0.62).add(camera.position)
    // In whole texels, so that edges do not swim.
    const texel = (this.reach * 2) / this.light.shadow.mapSize.x
    const a = Math.round(f.dot(this.right) / texel) * texel, b = Math.round(f.dot(this.up) / texel) * texel, c = f.dot(this.sun)
    f.set(0, 0, 0).addScaledVector(this.right, a).addScaledVector(this.up, b).addScaledVector(this.sun, c)
    this.light.position.copy(f).addScaledVector(this.sun, 130)
    this.light.target.position.copy(f)
    this.light.updateMatrixWorld()
    this.light.target.updateMatrixWorld()
    return f
  }
}
