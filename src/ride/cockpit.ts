/** The front of the bicycle as its rider sees it, from models/cockpit.blend. */
import * as THREE from 'three/webgpu'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { Light } from '../look/lit'
import { S } from '../look/surfaces'
import { mix, normalWorldGeometry, positionLocal, texture, uv, vec3, type Node } from '../look/tsl'
import type { Rider } from './rider'

const PIVOT = new THREE.Vector3(0, 0, -0.55)

export class Cockpit {
  readonly wheel = new THREE.Group()
  private readonly canvas = document.createElement('canvas')
  private readonly screen: THREE.CanvasTexture
  private shown = ''

  private constructor() {
    this.canvas.width = 256
    this.canvas.height = 174
    this.screen = new THREE.CanvasTexture(this.canvas)
    this.screen.colorSpace = THREE.SRGBColorSpace
    this.screen.flipY = false
    this.show(0)
  }

  static async load(rider: Rider, light: Light) {
    const cockpit = new Cockpit()
    const file = await new GLTFLoader().loadAsync('./models/cockpit.glb')
    file.scene.updateMatrixWorld(true)
    const look = light.look
    const plain = (c: [number, number, number]): Node => vec3(...c)
    const grainy = (c: [number, number, number], layer: number, size: number) => mix(vec3(1), look.grain(layer, positionLocal.xy.add(positionLocal.zx).mul(size)), 0.5).mul(vec3(...c))
    const skins: Record<string, () => { albedo: Node; rough: number; metal?: number; glow?: Node; shine?: number }> = {
      metal: () => ({ albedo: plain([0.62, 0.62, 0.63]), rough: 0.27, metal: 1 }),
      rubber: () => ({ albedo: grainy([0.022, 0.022, 0.023], S.concrete, 9), rough: 0.8 }),
      plastic: () => ({ albedo: grainy([0.026, 0.027, 0.03], S.concrete, 14), rough: 0.5 }),
      paint: () => ({ albedo: plain([0.63, 0.645, 0.66]), rough: 0.24, shine: 0.05 }),
      accent: () => ({ albedo: plain([0.012, 0.055, 0.21]), rough: 0.26, shine: 0.05 }),
      brass: () => ({ albedo: plain([0.66, 0.53, 0.32]), rough: 0.24, metal: 1 }),
      lamp: () => ({ albedo: plain([0.7, 0.7, 0.68]), rough: 0.1, glow: vec3(0.5) }),
      screen: () => ({ albedo: plain([0.012, 0.013, 0.015]), rough: 0.16, glow: texture(cockpit.screen, uv()).rgb.mul(1.5) }),
    }
    const made = new Map<string, THREE.Material>()
    file.scene.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      const old = mesh.material as THREE.MeshStandardMaterial
      if (!made.has(old.name)) {
        const skin = skins[old.name]?.() ?? { albedo: texture(old.map!, uv()).rgb, rough: 0.82 }
        made.set(old.name, light.dress(new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide }), { ...skin, normal: normalWorldGeometry }))
      }
      mesh.material = made.get(old.name)!
      mesh.receiveShadow = true
      mesh.castShadow = true
      mesh.layers.enable(1)
      mesh.frustumCulled = false
    })
    rider.bar.position.copy(PIVOT)
    for (const part of [...file.scene.children]) {
      if (part.name.startsWith('frame')) { rider.bicycle.add(part); continue }
      if (part.name.startsWith('wheel')) {
        // The wheel turns about its own axle.
        cockpit.wheel.position.set(0, 0.335, -0.7 - PIVOT.z)
        part.position.set(0, -0.335, 0.7)
        cockpit.wheel.add(part)
        rider.bar.add(cockpit.wheel)
        continue
      }
      part.position.sub(PIVOT)
      rider.bar.add(part)
    }
    return cockpit
  }

  /** Speed and charge on the little screen. */
  show(kmh: number, rolled = 0) {
    const text = String(Math.round(kmh))
    if (text !== this.shown) {
      this.shown = text
      const pen = this.canvas.getContext('2d')!
      pen.fillStyle = '#07090b'
      pen.fillRect(0, 0, 256, 174)
      pen.fillStyle = '#f2f6f8'
      pen.textAlign = 'center'
      pen.textBaseline = 'middle'
      pen.font = '700 112px "Figtree Variable", sans-serif'
      pen.fillText(text, 112, 92)
      pen.font = '600 25px "Figtree Variable", sans-serif'
      pen.fillText('km/h', 212, 122)
      pen.strokeStyle = pen.fillStyle
      pen.lineWidth = 3
      pen.strokeRect(190, 24, 38, 19)
      pen.fillStyle = '#6fd08c'
      pen.fillRect(194, 28, 23, 11)
      this.screen.needsUpdate = true
    }
    this.wheel.rotation.x = -rolled / 0.335
  }
}
