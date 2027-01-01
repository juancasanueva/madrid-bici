/**
 * Thousands of like things drawn with a handful of calls. A compute pass picks, for every thing, whether it is in view
 * and how finely it is drawn, and writes the lists and the counts the draw calls read. A second list feeds the shadows.
 */
import * as THREE from 'three/webgpu'
import { stow } from './lean'
import { Break, context, Fn, If, Loop, Return, float, int, uint, vec3, storage, instanceIndex, uniform, uniformArray, atomicAdd, atomicStore, dot, select, vec2, type Node } from '../look/tsl'

export interface Kind {
  name: string
  /** From fine to coarse; null draws nothing at that distance. */
  shapes: (THREE.BufferGeometry | null)[]
  /** Up to which distance each shape is used, metres. */
  until: number[]
  /** Which shape throws the shadow near the rider, -1 for none. */
  shadow?: number
}

/** Looks along the way to a thing for houses that hide it. */
const STEPS = 28
/** Metres before a thing that belong to its own house. */
const BEFORE = 4.5
/** Metres over the ground below which the eye is down between the houses. */
const LOW = 8
/** Ways through houses that are watched at a time. */
export const SEEN_THROUGH = 8
/** The nearest ways through houses, given as [x, z, x, z, width]: the middle, half the width and half the length of each. */
export function throughs(gates: [number, number, number, number, number][], x: number, z: number) {
  const all = gates.map(([a, b, c, d, wide]) => [(a + c) / 2, (b + d) / 2, wide / 2, Math.hypot(c - a, d - b) / 2])
    .sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z)).slice(0, SEEN_THROUGH)
  while (all.length < SEEN_THROUGH) all.push([1e6, 1e6, 0, 0])
  return all
}
export const SHADOW_LAYER = 1

/** How often pictures were exchanged that settled materials read, and the recordings that hold on to the old ones. */
let swaps = 0
const recorded: { needsUpdate: boolean }[] = []
/** To be called when a texture that settled materials read gives way to another: each takes one more look at what it reads. */
export function unsettle() {
  swaps++
  for (const r of recorded) r.needsUpdate = true
}

/**
 * Tells the renderer that nothing of a single thing drawn with this material changes from one picture to the next, neither
 * its place nor its shape: what does change (camera, sun, clock) is the same for all of them. Else it would look every one
 * of them over, hundreds of times a picture.
 */
export function settled<T extends THREE.Material>(material: T): T {
  const m = material as any, was = m.setupObserver
  m.setupObserver = function (builder: any) {
    const watch = was.call(this, builder), looked = new WeakMap<object, number>()
    watch.hasNode = false
    watch.needsVelocity = () => false
    watch.equals = (thing: object) => {
      if ((looked.get(thing) ?? 0) === swaps) return true
      looked.set(thing, swaps)
      return false
    }
    return watch
  }
  return material
}

/** Both drawings of a thing come to the very same depths, whatever else their shaders work out. */
const same = context({ invariant: true })
const depths = new WeakMap<THREE.Material, THREE.Material>()
/**
 * For what hides itself many times over, like leaves: its depths are drawn first, with its holes, and only what stays in
 * view is lit. To be called when all else is set. place: where a corner lies, by the same sums as the material's own positionNode.
 */
export function depthsFirst(material: THREE.MeshStandardNodeMaterial, place: Node) {
  const lit = material as any, first = new THREE.MeshBasicNodeMaterial({ side: material.side, colorWrite: false }) as any
  first.positionNode = place
  first.maskNode = lit.maskShadowNode = lit.maskNode
  first.contextNode = lit.contextNode = same
  lit.maskNode = null
  material.depthFunc = THREE.EqualDepth
  material.depthWrite = false
  depths.set(material, first)
}

/** What a material needs to find the record of the thing it draws. */
export interface View { record: Node; listed: Node; stride: number }

export class Herd {
  /** Height of the roofs at a place on the map, set before the first herd is made: what stands behind houses is not drawn. */
  static roofs: ((xz: Node) => Node) | null = null
  /** 0 draws the hidden ones as well, to compare. */
  static readonly hides = uniform(1)
  /** 1 while the eye is down between the houses. From above them one sees through gaps too narrow for this test. */
  private static readonly low = uniform(0)
  private static readonly gates = uniformArray(Array.from({ length: SEEN_THROUGH }, () => new THREE.Vector4(1e6, 1e6, 0, 0)), 'vec4')
  /** Told once a picture where the eye is, how high over the ground, and which ways lead through houses. */
  static look(eye: THREE.Vector3, over: number, gates: [number, number, number, number, number][]) {
    const near = throughs(gates, eye.x, eye.z)
    near.forEach((g, i) => (Herd.gates.array[i] as THREE.Vector4).set(g[0], g[1], g[2], g[3]))
    const [x, z, , half] = near[0]
    // In such a way there is a roof overhead, but nothing is hidden.
    Herd.low.value = over < LOW && Math.hypot(x - eye.x, z - eye.z) > half + 2.5 ? 1 : 0
  }
  readonly group = new THREE.Group()
  readonly meshes: THREE.Mesh[] = []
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
   * sphere() tells the middle (xyz) and radius (w) from the record; paint() makes the materials, by kind and fineness;
   * farther() how many times as far off as it is a thing is taken to be when its shape is chosen;
   * round() tells the same as sphere() of the thing at a place in the list: for a herd so large that whole bunches of it are better asked at once.
   */
  constructor(readonly kinds: Kind[], records: Float32Array, kindOf: Uint32Array, readonly stride: number, sphere: (read: (k: number) => Node) => Node, paint: (view: View) => THREE.Material[][], farther?: (read: (k: number) => Node) => Node, round?: (i: number) => [number, number, number, number]) {
    const count = kindOf.length
    // The graphics card takes no empty list.
    this.data = new THREE.StorageBufferAttribute(count ? records : new Float32Array(stride * 4), 4)
    const levels = Math.max(...kinds.map((k) => k.shapes.length)) + 1
    const of = new THREE.StorageBufferAttribute(count ? kindOf : new Uint32Array(1), 1)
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
    // The calls are always the same, only the counts they read change: they are recorded once and played again for every picture.
    // What one sees through stays out, it has to come after everything solid.
    const still = new (THREE as any).BundleGroup() as THREE.Group
    recorded.push(still as any)
    this.group.add(still)
    for (const m of new Set(materials.flat())) if (!m.transparent) {
      settled(m)
      if (depths.has(m)) settled(depths.get(m)!)
    }
    kinds.forEach((kind, k) => {
      const add = (shape: THREE.BufferGeometry, slot: number, material: THREE.Material, shadow: boolean) => {
        const g = new THREE.BufferGeometry()
        for (const name of Object.keys(shape.attributes)) g.setAttribute(name, shape.attributes[name])
        g.setIndex(shape.index)
        const a = calls.array as Uint32Array
        a[slot * 5] = shape.index!.count
        g.setIndirect(calls, slot * 20)
        const ready = (mesh: THREE.Mesh, turn: number) => {
          mesh.userData.start = starts[slot]
          mesh.userData.turn = turn
          mesh.frustumCulled = false
          mesh.matrixAutoUpdate = false
          return mesh
        }
        const mesh = ready(new THREE.Mesh(g, material), slot % levels)
        mesh.receiveShadow = !shadow
        mesh.castShadow = shadow
        if (shadow) mesh.layers.set(SHADOW_LAYER)
        mesh.name = `${kind.name}-${slot}`
        this.meshes.push(mesh)
        ;(material.transparent ? this.group : still).add(mesh)
        const first = depths.get(material)
        if (!first || shadow) return
        const under = ready(new THREE.Mesh(g, first), (slot % levels) - levels)
        under.name = `${mesh.name}-depths`
        this.meshes.push(under)
        still.add(under)
      }
      kind.shapes.forEach((shape, l) => shape && add(shape, k * levels + l, materials[k][Math.min(l, materials[k].length - 1)], false))
      const s = kind.shadow ?? -1
      if (s >= 0 && kind.shapes[s]) add(kind.shapes[s]!, k * levels + levels - 1, materials[k][Math.min(s, materials[k].length - 1)], true)
    })
    // Near ones are drawn finely: they come first, so that nothing is lit that they hide.
    still.children.sort((a, b) => a.userData.turn - b.userData.turn)
    const counts = storage(calls, 'uint', kinds.length * levels * 5).toAtomic()
    const write = storage(lists, 'uint', room)
    const kindAt = storage(of, 'uint', count).toReadOnly()
    this.clear = Fn(() => { atomicStore(counts.element(instanceIndex.mul(5).add(1)), uint(0)) })().compute(kinds.length * levels)
    const inView = (ball: Node) => {
      const all = float(1).toVar()
      for (let p = 0; p < 6; p++) {
        const plane = this.planes.element(p)
        all.mulAssign(select(dot(plane.xyz, ball.xyz).add(plane.w).greaterThan(ball.w.negate()), 1, 0))
      }
      return all
    }
    const bunches = round && count ? storage(new THREE.StorageBufferAttribute(bunched(count, round), 4), 'vec4', Math.ceil(count / BUNCH)).toReadOnly() : null
    this.pick = Fn(() => {
      const me = instanceIndex
      if (bunches) {
        // Nothing of the bunch is in view, and no shadow of it can fall near the rider.
        const all = bunches.element(me.div(BUNCH)).toVar(), from = all.xyz.sub(this.sunFoot).toVar(), along = dot(from, this.sunWay).toVar(), reach = this.reach.add(all.w).toVar()
        const lit = from.sub(this.sunWay.mul(along)).length().greaterThan(reach).or(along.lessThan(reach.negate()))
        If(inView(all).lessThan(0.5).and(lit), () => { Return() })
      }
      const kind = kindAt.element(me).toVar()
      const told = (k: number) => record.element(me.mul(stride).add(k)), ball = sphere(told).toVar()
      const shown = inView(ball)
      const away = ball.xyz.sub(this.eye).length().mul(this.near).toVar()
      const put = (slot: Node) => {
        const place = atomicAdd(counts.element(slot.mul(5).add(1)), uint(1))
        write.element(starting.element(slot).add(place)).assign(me)
      }
      // What is too far away to be drawn at all need not be looked for behind houses.
      const level = int(-1).toVar()
      If(shown.greaterThan(0.5), () => {
        const taken = farther ? away.mul(farther(told)) : away
        for (let l = levels - 2; l >= 0; l--) level.assign(select(taken.lessThan(ends.element(kind.mul(levels).add(l))), l, level))
      })
      const { roofs } = Herd
      if (roofs) If(level.greaterThanEqual(0).and(away.greaterThan(18)).and(Herd.hides.mul(Herd.low).greaterThan(0.5)), () => {
        // Hidden if houses stand before its top along five lines, from its left to its right.
        const to = ball.xyz.sub(this.eye).toVar(), long = to.xz.length().max(0.1).toVar()
        const side = vec3(to.z.negate(), 0, to.x).div(long).mul(ball.w).toVar(), top = to.add(vec3(0, ball.w, 0)).toVar()
        const sees = vec3(1).toVar(), more = vec2(1).toVar()
        // Neither what it stands before nor what it is part of counts. At the foot of a high front nothing is left between.
        const last = float(1).sub(ball.w.add(BEFORE).div(long)).toVar()
        Loop(STEPS, ({ i }: any) => {
          const t = float(i).add(1).div(STEPS).mul(last)
          const at = (way: Node) => { const p = this.eye.add(way.mul(t)); return select(roofs(p.xz).greaterThan(p.y.add(1.3)), 0, 1) }
          sees.mulAssign(vec3(at(top.sub(side)), at(top), at(top.add(side))))
          more.mulAssign(vec2(at(top.sub(side.mul(0.4))), at(top.add(side.mul(0.4)))))
          If(sees.x.add(sees.y).add(sees.z).add(more.x).add(more.y).lessThan(0.5), () => { Break() })
        })
        // What one may see through a way that leads under a house is drawn as well.
        const through = float(0).toVar()
        Loop(SEEN_THROUGH, ({ i }: any) => {
          const g = Herd.gates.element(i), way = g.xy.sub(this.eye.xz).toVar()
          const t = dot(way, to.xz).div(long.mul(long)).clamp(0, 1).toVar(), past = way.sub(to.xz.mul(t)).length()
          // Upper floors stay hidden: the line to their foot runs above the ceiling, 4 m, with 2 m for sloping ground.
          through.assign(through.max(select(past.lessThan(g.z.add(ball.w).add(0.8)).and(to.y.sub(ball.w).mul(t).lessThan(6)), 1, 0)))
        })
        shown.mulAssign(sees.x.max(sees.y).max(sees.z).max(more.x).max(more.y).max(through).max(select(last.greaterThan(0), 0, 1)))
      })
      If(shown.greaterThan(0.5).and(level.greaterThanEqual(0)), () => { put(kind.mul(levels).add(uint(level))) })
      // Shadows: everything whose shadow can fall near the rider.
      const from = ball.xyz.sub(this.sunFoot)
      const along = dot(from, this.sunWay)
      const side = from.sub(this.sunWay.mul(along)).length()
      If(side.lessThan(this.reach.add(ball.w)).and(along.greaterThan(this.reach.negate())), () => { put(kind.mul(levels).add(levels - 1)) })
    })().compute(count)
    stow(of, lists)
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

/** So many things that follow each other in the list are asked at once whether any of them may be in view. */
export const BUNCH = 64
/** A ball about every bunch of things: its middle and how far it reaches. */
export function bunched(count: number, round: (i: number) => [number, number, number, number]) {
  const out = new Float32Array(Math.max(Math.ceil(count / BUNCH), 1) * 4)
  for (let b = 0; b * BUNCH < count; b++) {
    const to = Math.min((b + 1) * BUNCH, count), low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity]
    for (let i = b * BUNCH; i < to; i++) { const ball = round(i); for (let k = 0; k < 3; k++) { low[k] = Math.min(low[k], ball[k] - ball[3]); high[k] = Math.max(high[k], ball[k] + ball[3]) } }
    const at = low.map((v, k) => (v + high[k]) / 2)
    let reach = 0
    for (let i = b * BUNCH; i < to; i++) { const [x, y, z, r] = round(i); reach = Math.max(reach, Math.hypot(x - at[0], y - at[1], z - at[2]) + r) }
    // A hair more, for what is lost where numbers are cut short.
    out.set([...at, reach + 0.01], b * 4)
  }
  return out
}

/** Reads group k of the record of the thing now drawn. */
export function reader({ record, listed, stride }: View) {
  const start = uniform(0, 'uint').onObjectUpdate(({ object }: any) => object.userData.start)
  return (k: number): Node => record.element(listed.element(start.add(instanceIndex)).mul(stride).add(k))
}
void vec3
