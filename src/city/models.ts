/** Reads models made in Blender: the colour and feel of every material goes into the corners, so that one shader draws them all. */
import * as THREE from 'three/webgpu'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { bytes } from '../core/load'

/** feel: roughness, metal, glow, and 1 where the colour of the single thing comes in, 2 to 4 for the lamps of a traffic light. */
export type Tint = (material: string) => number

export async function models(path: string, tinted: Tint = () => 0) {
  // Big ones are packed like the city itself.
  const file = await new GLTFLoader().parseAsync(await bytes(path), '')
  const out = new Map<string, THREE.BufferGeometry>()
  for (const node of file.scene.children) out.set(node.name, merged(node, tinted))
  return out
}

export function merged(node: THREE.Object3D, tinted: Tint = () => 0) {
  const pos: number[] = [], nor: number[] = [], tone: number[] = [], feel: number[] = [], idx: number[] = []
  node.updateMatrixWorld(true)
  const p = new THREE.Vector3(), turn = new THREE.Matrix3()
  node.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh) return
    const g = mesh.geometry, m = mesh.material as THREE.MeshStandardMaterial, first = pos.length / 3
    turn.getNormalMatrix(mesh.matrixWorld)
    const glow = m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0 ? m.emissiveIntensity : 0
    for (let i = 0; i < g.attributes.position.count; i++) {
      p.fromBufferAttribute(g.attributes.position, i).applyMatrix4(mesh.matrixWorld)
      pos.push(p.x, p.y, p.z)
      p.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(turn).normalize()
      nor.push(p.x, p.y, p.z)
      tone.push(m.color.r, m.color.g, m.color.b)
      feel.push(m.roughness, m.metalness, glow, tinted(m.name))
    }
    for (let i = 0; i < g.index!.count; i++) idx.push(first + g.index!.getX(i))
  })
  return geometry(pos, nor, tone, feel, idx)
}

export function geometry(pos: ArrayLike<number>, nor: ArrayLike<number>, tone: ArrayLike<number>, feel: ArrayLike<number>, idx: ArrayLike<number>) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos instanceof Float32Array ? pos : new Float32Array(pos), 3))
  g.setAttribute('normal', new THREE.BufferAttribute(nor instanceof Float32Array ? nor : new Float32Array(nor), 3))
  g.setAttribute('tone', new THREE.BufferAttribute(tone instanceof Float32Array ? tone : new Float32Array(tone), 3))
  g.setAttribute('feel', new THREE.BufferAttribute(feel instanceof Float32Array ? feel : new Float32Array(feel), 4))
  g.setIndex(new THREE.BufferAttribute(idx instanceof Uint32Array ? idx : new Uint32Array(idx), 1))
  return g
}

/** A few plain faces with one look, for things too simple for Blender. */
export class Faces {
  pos: number[] = []; nor: number[] = []; tone: number[] = []; feel: number[] = []; idx: number[] = []
  quad(a: number[], b: number[], c: number[], d: number[], tone: number[], feel: number[], both = false) {
    const u = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), v = new THREE.Vector3(d[0] - a[0], d[1] - a[1], d[2] - a[2]), n = u.cross(v).normalize()
    for (const s of both ? [1, -1] : [1]) {
      const k = this.pos.length / 3
      for (const p of [a, b, c, d]) { this.pos.push(...p); this.nor.push(n.x * s, n.y * s, n.z * s); this.tone.push(...tone); this.feel.push(...feel) }
      this.idx.push(...(s > 0 ? [k, k + 1, k + 2, k, k + 2, k + 3] : [k, k + 2, k + 1, k, k + 3, k + 2]))
    }
    return this
  }
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tone: number[], feel: number[]) {
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], tone, feel).quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], tone, feel)
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], tone, feel).quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], tone, feel)
    return this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], tone, feel).quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], tone, feel)
  }
  build() { return geometry(this.pos, this.nor, this.tone, this.feel, this.idx) }
}
