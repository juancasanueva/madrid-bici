/** Models made in Blender and packed by tools/assets/pack.py: the colour and feel of every material goes into the corners, so that one shader draws them all. */
import * as THREE from 'three/webgpu'
import { packed, type Pack } from '../core/load'

/** feel: roughness, metal, glow, and 1 where the colour of the single thing comes in, 2 to 4 for the lamps of a traffic light. */
export type Tint = (material: string) => number

interface Thing { name: string; corners: [number, number]; faces: [number, number] }
interface Material { name: string; colour: number[]; rough: number; metal: number; glow: number }

/** Shade that was worked out in Blender goes in as less than no light of their own, for what does not glow. */
export async function models(path: string, tinted: Tint = () => 0) {
  return things(await packed(path), tinted)
}
export function things({ of, about }: Pack, tinted: Tint = () => 0) {
  const { things, materials } = about as { things: Thing[]; materials: Material[] }, tints = materials.map((m) => tinted(m.name)), out = new Map<string, THREE.BufferGeometry>()
  for (const { name, corners: [first, many], faces: [from, long] } of things) {
    const tone = new Float32Array(many * 3), feel = new Float32Array(many * 4), nor = new Float32Array(many * 3)
    for (let i = 0; i < many; i++) {
      const k = of.material[first + i], m = materials[k], at = (first + i) * 3, x = of.normal[at], y = of.normal[at + 1], z = of.normal[at + 2], n = Math.hypot(x, y, z) || 1
      nor[i * 3] = x / n; nor[i * 3 + 1] = y / n; nor[i * 3 + 2] = z / n
      tone[i * 3] = m.colour[0]; tone[i * 3 + 1] = m.colour[1]; tone[i * 3 + 2] = m.colour[2]
      feel[i * 4] = m.rough; feel[i * 4 + 1] = m.metal; feel[i * 4 + 2] = m.glow || of.shade[first + i] / 255 - 1; feel[i * 4 + 3] = tints[k]
    }
    out.set(name, geometry(of.at.slice(first * 3, (first + many) * 3), nor, tone, feel, of.faces.slice(from, from + long)))
  }
  return out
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
