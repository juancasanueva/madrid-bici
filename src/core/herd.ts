/**
 * Thousands of like things drawn with a handful of calls. A compute pass picks, for every thing, whether it is in view
 * and how finely it is drawn, and writes the lists and the counts the draw calls read. A second list feeds the shadows.
 */
import * as THREE from 'three/webgpu'
import { Fn, If, float, int, uint, vec3, storage, instanceIndex, uniform, uniformArray, atomicAdd, atomicStore, dot, select, type Node } from '../look/tsl'

export interface Kind {
  name: string
  /** From fine to coarse; null draws nothing at that distance. */
  shapes: (THREE.BufferGeometry | null)[]
  /** Up to which distance each shape is used, metres. */
  until: number[]
  /** Which shape throws the shadow near the rider, -1 for none. */
  shadow?: number
}

export const SHADOW_LAYER = 1

/** What a material needs to find the record of the thing it draws. */
export interface View { record: Node; listed: Node; stride: number }

export class Herd {
  readonly group = new THREE.Group()
  readonly data: THREE.StorageBufferAttribute
  private readonly planes = uniformArray(Array.from({ length: 6 }, () => new THREE.Vector4()), 'vec4')
  private readonly eye = uniform(new THREE.Vector3())
  private readonly sunFoot = uniform(new THREE.Vector3())
  private readonly sunWay = uniform(new THREE.Vector3(0, 1, 0))
  private readonly reach = uniform(70)
  private readonly near = uniform(1)
  private readonly clear: any
  private readonly pick: any

  /**
   * records: `stride` groups of four numbers a thing. The first group is x, y, z and the turn;
   * sphere() tells the middle (xyz) and radius (w) from the record; paint() makes the materials, by kind and fineness.
   */
  constructor(readonly kinds: Kind[], records: Float32Array, kindOf: Uint32Array, readonly stride: number, sphere: (read: (k: number) => Node) => Node, paint: (view: View) => THREE.Material[][], readonly moving = false) {
    const count = kindOf.length
    this.data = new THREE.StorageBufferAttribute(records, 4)
    if (moving) this.data.setUsage(THREE.DynamicDrawUsage)
    const levels = Math.max(...kinds.map((k) => k.shapes.length)) + 1
    const of = new THREE.StorageBufferAttribute(kindOf, 1)
    const held = new Array(kinds.length).fill(0)
    for (const k of kindOf) held[k]++
    // Room for every thing of a kind in each of its lists.
    const starts = new Uint32Array(kinds.length * levels)
    let room = 0
    kinds.forEach((_, k) => {
      for (let l = 0; l < levels; l++) {
        starts[k * levels + l] = room
        room += held[k]
      }
    })
    const lists = new THREE.StorageBufferAttribute(new Uint32Array(Math.max(room, 1)), 1)
    const calls = new (THREE as any).IndirectStorageBufferAttribute(new Uint32Array(kinds.length * levels * 5), 1)
    const far = new Float32Array(kinds.length * levels).fill(-1)
    kinds.forEach((kind, k) => {
      kind.shapes.forEach((shape, l) => { far[k * levels + l] = shape || l < kind.shapes.length - 1 ? kind.until[l] : -1 })
    })
    const starting = uniformArray(Array.from(starts), 'uint'), ends = uniformArray(Array.from(far), 'float')

    const record = storage(this.data, 'vec4', records.length / 4).toReadOnly()
    const listed = storage(lists, 'uint', room).toReadOnly()
    const materials = paint({ record, listed, stride })
    kinds.forEach((kind, k) => {
      const add = (shape: THREE.BufferGeometry, slot: number, material: THREE.Material, shadow: boolean) => {
        const g = new THREE.BufferGeometry()
        for (const name of Object.keys(shape.attributes)) g.setAttribute(name, shape.attributes[name])
        g.setIndex(shape.index)
        const a = calls.array as Uint32Array
        a[slot * 5] = shape.index!.count
        g.setIndirect(calls, slot * 20)
        const mesh = new THREE.Mesh(g, material)
        mesh.userData.start = starts[slot]
        mesh.frustumCulled = false
        mesh.matrixAutoUpdate = false
        mesh.receiveShadow = !shadow
        mesh.castShadow = shadow
        if (shadow) mesh.layers.set(SHADOW_LAYER)
        mesh.name = `${kind.name}-${slot}`
        this.group.add(mesh)
      }
      kind.shapes.forEach((shape, l) => shape && add(shape, k * levels + l, materials[k][Math.min(l, materials[k].length - 1)], false))
      const s = kind.shadow ?? -1
      if (s >= 0 && kind.shapes[s]) add(kind.shapes[s]!, k * levels + levels - 1, materials[k][Math.min(s, materials[k].length - 1)], true)
    })
    const counts = storage(calls, 'uint', kinds.length * levels * 5).toAtomic()
    const write = storage(lists, 'uint', room)
    const kindAt = storage(of, 'uint', count).toReadOnly()
    this.clear = Fn(() => { atomicStore(counts.element(instanceIndex.mul(5).add(1)), uint(0)) })().compute(kinds.length * levels)
    this.pick = Fn(() => {
      const me = instanceIndex
      const kind = kindAt.element(me).toVar()
      const ball = sphere((k) => record.element(me.mul(stride).add(k))).toVar()
      const shown = float(1).toVar()
      for (let p = 0; p < 6; p++) {
        const plane = this.planes.element(p)
        shown.mulAssign(select(dot(plane.xyz, ball.xyz).add(plane.w).greaterThan(ball.w.negate()), 1, 0))
      }
      const away = ball.xyz.sub(this.eye).length().mul(this.near).toVar()
      const put = (slot: Node) => {
        const place = atomicAdd(counts.element(slot.mul(5).add(1)), uint(1))
        write.element(starting.element(slot).add(place)).assign(me)
      }
      If(shown.greaterThan(0.5), () => {
        const level = int(-1).toVar()
        for (let l = levels - 2; l >= 0; l--) {
          level.assign(select(away.lessThan(ends.element(kind.mul(levels).add(l))), l, level))
        }
        If(level.greaterThanEqual(0), () => { put(kind.mul(levels).add(uint(level))) })
      })
      // Shadows: everything whose shadow can fall near the rider.
      const from = ball.xyz.sub(this.sunFoot)
      const along = dot(from, this.sunWay)
      const side = from.sub(this.sunWay.mul(along)).length()
      If(side.lessThan(this.reach.add(ball.w)).and(along.greaterThan(this.reach.negate())), () => { put(kind.mul(levels).add(levels - 1)) })
    })().compute(count)
  }

  update(renderer: THREE.WebGPURenderer, camera: THREE.PerspectiveCamera, sun: THREE.Vector3, foot: THREE.Vector3, reach: number, detail: number) {
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), THREE.WebGPUCoordinateSystem)
    frustum.planes.forEach((p, i) => (this.planes.array[i] as THREE.Vector4).set(p.normal.x, p.normal.y, p.normal.z, p.constant))
    this.eye.value.setFromMatrixPosition(camera.matrixWorld)
    this.sunFoot.value.copy(foot)
    this.sunWay.value.copy(sun)
    this.reach.value = reach
    // A narrow view brings things nearer.
    this.near.value = Math.tan((camera.fov * Math.PI) / 360) / 0.7 / detail
    renderer.compute(this.clear)
    renderer.compute(this.pick)
  }
}
const frustum = new THREE.Frustum(), matrix = new THREE.Matrix4()

/** Reads group k of the record of the thing now drawn. */
export function reader({ record, listed, stride }: View) {
  const start = uniform(0, 'uint').onObjectUpdate(({ object }: any) => object.userData.start)
  return (k: number): Node => record.element(listed.element(start.add(instanceIndex)).mul(stride).add(k))
}
void vec3
