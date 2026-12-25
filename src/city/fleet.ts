/** Cars, vans, buses and motorbikes as they are drawn: close by with a real cabin behind real panes, far off as a painted shell. */
import * as THREE from 'three/webgpu'
import { bytes, picture } from '../core/load'
import { Herd, reader, type Kind, type View } from '../core/herd'
import type { Light } from '../look/lit'
import { abs, attribute, cameraPosition, clamp, cos, dot, finding, flat, float, floor as down, Fn, fract, frontFacing, If, instanceIndex, max, min, mix, mod, mrt, normalize, positionGeometry, positionPrevious, positionWorld, pow, saturate, select, sin, smoothstep, step, storage, texture, uniform, vec2, varying, vec3, vec4, velocity, type Node } from '../look/tsl'
import { noise } from './ground'

/** What a part is, besides its colour; the same numbers as in tools/assets/vehicles.py. */
export const PART = { plain: 0, paint: 1, glass: 2, head: 3, tail: 4, plate: 5, board: 6, free: 7, left: 8, right: 9, lens: 10, red: 11, cloth: 12, stop: 13, sign: 14, shade: 15 }

/** Length and width, and what a bicycle bumps into. */
export const SIZE: Record<string, { long: number; wide: number }> = {}
/** Lamps of a kind in its own measures: x half the distance between them, y, z. */
export interface Lamps { front: [number, number, number]; rear: [number, number, number] }
/** One fineness: solid triangles and clear ones share their corners. feel: part, metal, wheel with 4 for the cabin, and whether the picture counts. */
export interface Level { pos: Float32Array; nor: Int8Array; tone: Uint8Array; feel: Uint8Array; uv: Uint16Array; solid: Uint32Array; clear: Uint32Array }
export interface Vehicle {
  name: string
  /** Height and place of the hubs, front and rear. */
  hubs: [number, number, number, number]
  /** Half the distance between the wheels of an axle. */
  track: number
  /** The room behind the panes: half its width, foot and top of the glass, front and back. */
  cabin: [number, number, number, number, number]
  lamps: Lamps
  /** Where the red sash of a taxi crosses the front doors. */
  sash: number
  size: [number, number]
  levels: Level[]
}

/** Reads the pack: numbers of a kind lie together, places and corners as differences from one to the next. */
export function unpack(file: ArrayBuffer): Vehicle[] {
  const all = new Uint8Array(file), out: Vehicle[] = []
  let at = 0
  const small = (n: number) => all.subarray(at, (at += n))
  const whole = (n: number, wide: number) => {
    const parts = Array.from({ length: wide }, () => small(n)), v = new Uint32Array(n), room = wide === 3 ? 0xffffff : 0xffff
    for (let i = 0, last = 0; i < n; i++) { let d = 0; for (let k = 0; k < wide; k++) d |= parts[k][i] << (8 * k); last = (last + d) & room; v[i] = last }
    return v
  }
  while (at < all.length) {
    const long = new DataView(file, at, 4).getUint32(0, true)
    at += 4
    const { levels, ...about } = JSON.parse(new TextDecoder().decode(small(long)))
    out.push({ ...about, levels: levels.map((l: { corners: number; solid: number; clear: number; low: number[]; span: number }): Level => {
      const n = l.corners, pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), tone = new Uint8Array(n * 4), feel = new Uint8Array(n * 4), uv = new Uint16Array(n * 2)
      const lay = (to: Uint8Array | Int8Array | Uint16Array, k: number, wide: number, from: ArrayLike<number>) => { for (let i = 0; i < n; i++) to[i * wide + k] = from[i] }
      for (let k = 0; k < 3; k++) { const v = whole(n, 2); for (let i = 0; i < n; i++) pos[i * 3 + k] = l.low[k] + (v[i] / 65535) * l.span }
      for (let k = 0; k < 4; k++) lay(nor, k, 4, small(n))
      for (let k = 0; k < 4; k++) lay(tone, k, 4, small(n))
      for (let k = 0; k < 4; k++) lay(feel, k, 4, small(n))
      for (let k = 0; k < 2; k++) lay(uv, k, 2, whole(n, 2))
      const idx = whole(l.solid + l.clear, 3)
      return { pos, nor, tone, feel, uv, solid: idx.slice(0, l.solid), clear: idx.slice(l.solid) }
    }) })
  }
  return out
}

/** Half a turn of the steering to either side is 0.6 rad. */
const STEER = 1.2
/** Taxi or not, the indicator that is lit (-1 left, 1 right) and the turn of the front wheels, in one number: records have no room to spare. */
export const words = (taxi: boolean, side: number, steer: number) => (taxi ? 1 : 0) + (side < 0 ? 2 : side > 0 ? 4 : 0) + 0.9 * (Math.min(Math.max(steer / STEER, -0.49), 0.49) + 0.5)

/** Which vehicle a kind is; taxis are cars of the street with a sign and a sash. */
const KINDS: Record<string, string> = { hatch: 'hatch', suv: 'suv', saloon: 'saloon', electric: 'electric', estate: 'estate', van: 'van', bus: 'bus', scooter: 'scooter', motorbike: 'motorbike', taxi: 'saloon', taxiev: 'electric', taxiwagon: 'estate' }
const SLIM = ['scooter', 'motorbike']

/** Draws the clear parts of what is close by a second time, over everything solid. */
class Glazed extends Herd {
  private readonly count: any

  constructor(kinds: Kind[], records: Float32Array, kindOf: Uint32Array, sphere: (read: (k: number) => Node) => Node, paint: (view: View) => THREE.Material[][], cars: Vehicle[], panes: (THREE.BufferGeometry | null)[], glass: (view: View) => THREE.Material) {
    let seen: View | null = null
    super(kinds, records, kindOf, 4, sphere, (view) => { seen = view; return paint(view) })
    const levels = Math.max(...kinds.map((k) => k.shapes.length)) + 1
    const own = new (THREE as any).IndirectStorageBufferAttribute(new Uint32Array(kinds.length * 5), 1), clear = glass(seen!)
    let calls: any = null
    for (const mesh of [...this.group.children] as THREE.Mesh[]) {
      const slot = Number(mesh.name.split('-').pop()), k = Math.floor(slot / levels), { hubs, track, cabin, sash } = cars[k]
      calls = (mesh.geometry as any).indirect
      const about = { hubs: new THREE.Vector4(...hubs), cabin: new THREE.Vector4(cabin[0], cabin[1], cabin[2], track), ends: new THREE.Vector4(cabin[3], cabin[4], sash, 0) }
      Object.assign(mesh.userData, about)
      const pane = panes[k]
      if (slot % levels || !pane) continue
      const g = new THREE.BufferGeometry()
      for (const name of Object.keys(pane.attributes)) g.setAttribute(name, pane.attributes[name])
      g.setIndex(pane.index)
      own.array[k * 5] = pane.index!.count
      g.setIndirect(own, k * 20)
      const over = new THREE.Mesh(g, clear)
      Object.assign(over.userData, mesh.userData)
      over.frustumCulled = over.matrixAutoUpdate = false
      over.receiveShadow = true
      over.name = `${kinds[k].name}-panes`
      this.group.add(over)
    }
    // As many panes as cabins: the count is only known on the graphics card.
    const from = storage(calls, 'uint', kinds.length * levels * 5).toReadOnly(), to = storage(own, 'uint', kinds.length * 5)
    this.count = Fn(() => { to.element(instanceIndex.mul(5).add(1)).assign(from.element(instanceIndex.mul(levels * 5).add(1))) })().compute(kinds.length)
  }

  override update(renderer: THREE.WebGPURenderer, camera: THREE.PerspectiveCamera, sun: THREE.Vector3, foot: THREE.Vector3, reach: number, detail: number) {
    super.update(renderer, camera, sun, foot, reach, detail)
    renderer.compute(this.count)
  }
}

/** A number that belongs to a kind, handed over with each of its meshes. */
const each = (name: string) => uniform(new THREE.Vector4()).onObjectUpdate(({ object }: any) => object.userData[name])

export class Fleet {
  readonly names = Object.keys(KINDS)
  readonly kinds: Kind[] = []
  /** How high the hubs are, for the turning of the wheels. */
  readonly hubs = new Map<string, number>()
  readonly lamps = new Map<string, Lamps>()
  private readonly map: THREE.Texture
  private readonly cars: Vehicle[] = []
  private readonly panes: (THREE.BufferGeometry | null)[] = []

  private constructor(readonly light: Light, vehicles: Vehicle[], image: ImageBitmap) {
    this.map = new THREE.Texture(image as any)
    this.map.colorSpace = THREE.SRGBColorSpace
    this.map.flipY = false
    this.map.generateMipmaps = true
    this.map.minFilter = THREE.LinearMipmapLinearFilter
    this.map.anisotropy = 8
    this.map.needsUpdate = true
    const built = new Map(vehicles.map((v) => [v.name, v.levels.map((l) => this.shape(l))]))
    for (const name of this.names) {
      const v = vehicles.find((o) => o.name === KINDS[name])!, shapes = built.get(v.name)!, slim = SLIM.includes(name)
      SIZE[name] = { long: v.size[0], wide: v.size[1] }
      this.hubs.set(name, v.hubs[0])
      this.lamps.set(name, v.lamps)
      this.cars.push(v)
      this.panes.push(shapes[0].clear)
      this.kinds.push({ name, shapes: shapes.map((s) => s.solid), until: slim ? [9, 30, 150] : name === 'bus' ? [20, 75, 480] : [13, 48, 420], shadow: slim ? 2 : 1 })
    }
  }

  private shape(l: Level) {
    const with_ = (idx: Uint32Array) => {
      const g = new THREE.BufferGeometry()
      for (const [name, a] of Object.entries(corners)) g.setAttribute(name, a)
      g.setIndex(new THREE.BufferAttribute(l.pos.length / 3 < 65536 ? new Uint16Array(idx) : idx, 1))
      return g
    }
    const corners = {
      position: new THREE.BufferAttribute(l.pos, 3), normal: new THREE.BufferAttribute(l.nor, 4, true), tone: new THREE.BufferAttribute(l.tone, 4, true),
      feel: new THREE.BufferAttribute(l.feel, 4, true), uv: new THREE.BufferAttribute(l.uv, 2, true),
    }
    return { solid: with_(l.solid), clear: l.clear.length ? with_(l.clear) : null }
  }

  static async load(light: Light) {
    const [file, image] = await Promise.all([bytes('models/fleet.bin.gz'), picture('look/fleet.webp')])
    return new Fleet(light, unpack(file), image)
  }

  /** What one sees through a pane from some way off: seats, and the street behind the pane opposite. All in the measures of the car. */
  private through(at: Node, way: Node, room: Node, ends: Node): Node {
    const { bake } = this.light
    const safe = (v: Node) => abs(v).max(1e-3).mul(select(v.lessThan(0), -1, 1))
    const wx = safe(way.x), wz = safe(way.z), long = ends.y.sub(ends.x)
    const tx = select(wx.greaterThan(0), room.x, room.x.negate()).sub(at.x).div(wx).max(0)
    // Windscreen and rear window lean, so the room is shorter at the top.
    const lean = saturate(at.y.sub(room.y).div(room.z.sub(room.y))).mul(0.12)
    const tz = select(wz.greaterThan(0), mix(ends.y, ends.x, lean), mix(ends.x, ends.y, lean)).sub(at.z).div(wz).max(0)
    const t = min(tx, tz), out = at.add(vec3(wx, way.y, wz).mul(t)).toVar()
    const open = smoothstep(0.02, 0.09, out.y.sub(room.y)).mul(smoothstep(0.03, 0.1, room.z.sub(out.y)))
    // Two rows of seats in a car, one every 85 cm in a bus.
    const bus = step(5, long), solid = float(0).toVar()
    const seats = (z: Node) => {
      const s = z.sub(at.z).div(wz), p = at.add(vec3(wx, way.y, wz).mul(s)), side = abs(abs(p.x).sub(mix(0.36, 0.72, bus)))
      const up = p.y.sub(room.y).sub(bus.mul(0.1))
      const back_ = smoothstep(0.27, 0.24, side).mul(smoothstep(0.16, 0.12, up)), head = smoothstep(0.14, 0.11, side).mul(smoothstep(0.35, 0.31, up))
      solid.assign(max(solid, max(back_, head).mul(step(0.02, s)).mul(step(s, t))))
    }
    const first = ends.x.add(long.mul(0.42))
    seats(mix(first, down(at.z.div(0.85)).mul(0.85).add(select(wz.greaterThan(0), 0.85, 0)), bus))
    seats(mix(first.add(0.82), down(at.z.div(0.85)).mul(0.85).add(select(wz.greaterThan(0), 1.7, -0.85)), bus))
    const around = bake.around(positionWorld.add(vec3(0, 0.6, 0)), vec3(0, 1, 0))
    const day = bake.skyColour.mul(around.sky).add(around.glow)
    const street = day.mul(smoothstep(-0.25, 0.3, way.y).mul(0.34).add(0.16))
    const cloth = day.mul(0.022).mul(saturate(out.y.sub(room.y).add(0.5)))
    return mix(mix(cloth, street, open), cloth, solid).mul(TINT)
  }

  /**
   * Four groups a vehicle: place and heading; pitch, brake light (below 0 all lamps are off), turn of the wheels, chance;
   * paint and what `words` packs; place and heading one picture ago.
   */
  herd(records: Float32Array, of: string[]) {
    const kindOf = new Uint32Array(of.map((n) => this.names.indexOf(n)))
    return new Glazed(this.kinds, records, kindOf, (r) => vec4(r(0).x, r(0).y.add(1), r(0).z, 6.3), (view) => {
      const near = this.solid(view, true), far = this.solid(view, false)
      return this.names.map(() => [near, far, far])
    }, this.cars, this.panes, (view) => this.clear(view))
  }

  /** Puts the corners of a vehicle where it stands; wheels roll and steer. */
  private placed(m: THREE.NodeMaterial, view: View) {
    const read = reader(view), place = read(0), state = read(1), paint = read(2), was = read(3), hubs = each('hubs'), cabin = each('cabin')
    const feel = attribute('feel', 'vec4').mul(255).round(), part = feel.x, wheel = mod(feel.z, 4)
    const flags = down(paint.w), steer = fract(paint.w).div(0.9).sub(0.5).mul(STEER)
    const hub = select(wheel.lessThan(1.5), hubs.xy, hubs.zw)
    const rolled = (d: Node, middle: Node, aside: Node) => {
      const y = d.y.sub(middle.x), z = d.z.sub(middle.y), c = cos(state.z), s = sin(state.z), r = vec3(d.x.sub(aside), y.mul(c).sub(z.mul(s)), y.mul(s).add(z.mul(c)))
      const a = select(wheel.lessThan(1.5), steer, 0), e = cos(a), f = sin(a)
      return select(wheel.greaterThan(0.5), vec3(r.x.mul(e).sub(r.z.mul(f)).add(aside), r.y.add(middle.x), r.x.mul(f).add(r.z.mul(e)).add(middle.y)), d)
    }
    const tilt = (d: Node) => { const c = cos(state.x), s = sin(state.x); return vec3(d.x, d.y.mul(c).sub(d.z.mul(s)), d.z.mul(c).add(d.y.mul(s))) }
    const turned = (d: Node, a: Node) => { const c = cos(a), s = sin(a); return vec3(d.x.mul(c).sub(d.z.mul(s)), d.y, d.x.mul(s).add(d.z.mul(c))) }
    // Only taxis wear the sign.
    const taxi = mod(flags, 2), hidden = max(step(abs(part.sub(PART.sign)), 0.5), step(abs(part.sub(PART.free)), 0.5)).mul(float(1).sub(taxi))
    ;(m as any).positionNode = Fn(() => {
      const aside = cabin.w.mul(select(positionGeometry.x.lessThan(0), -1, 1))
      const p = tilt(rolled(positionGeometry, hub, aside)).mul(float(1).sub(hidden)).toVar()
      positionPrevious.assign(turned(p, was.w).add(was.xyz))
      return turned(p, place.w).add(place.xyz)
    })()
    const face = varying(turned(tilt(rolled(attribute('normal', 'vec4').xyz, vec2(0), float(0))), place.w))
    return { place, state, paint, feel, part, flags, taxi, face }
  }

  private solid(view: View, near: boolean) {
    // Doors and bonnets are single skins: seen from behind they are dark, not gone.
    const m = new THREE.MeshStandardNodeMaterial({ side: near ? THREE.DoubleSide : THREE.FrontSide })
    const { place, state, paint, feel, part: partOf, flags, taxi, face: out } = this.placed(m, view), cabin = each('cabin'), ends = each('ends')
    // Packed, since only sixteen things may go from the corners to the points.
    const local = varying(positionGeometry), tone = varying(attribute('tone', 'vec4')), shade = varying(attribute('normal', 'vec4').w)
    const one = flat(vec4(partOf, feel.y.div(255), step(3.5, feel.z), feel.w)), two = flat(vec4(paint.rgb, state.w)), three = flat(vec4(state.y, taxi, step(1.5, mod(flags, 4)), step(3.5, flags)))
    const back = (d: Node) => { const c = cos(place.w), s = sin(place.w); return vec3(d.x.mul(c).add(d.z.mul(s)), d.y, d.z.mul(c).sub(d.x.mul(s))) }
    const eye = flat(back(cameraPosition.sub(place.xyz)))
    // Each its own number plate out of 32.
    const which = down(state.w.mul(31.99))
    const at = varying(attribute('uv', 'vec2').add(select(abs(partOf.sub(PART.plate)).lessThan(0.5), vec2(mod(which, 4).mul(0.125), down(which.div(4)).mul(56 / 1024)), vec2(0))))
    const part = one.x, seed = two.w, brake = three.x
    const is = (...parts: number[]) => parts.map((p) => step(abs(part.sub(p)), 0.5)).reduce((a, b) => a.add(b))
    const face = near ? normalize(out).mul(select(frontFacing, 1, -1)).toVar() : normalize(out).toVar()
    const away = positionWorld.sub(cameraPosition).length()
    const f = finding(() => {
      const base = tone.rgb.mul(tone.rgb).mul(tone.rgb.mul(0.2).add(0.8)).toVar()
      base.assign(mix(base, base.mul(texture(this.map, at).rgb), step(0.5, one.w)))
      const painted = is(PART.paint).toVar()
      // The red sash over the front doors of the taxis of Madrid.
      const door = smoothstep(0.1, 0.09, abs(local.z.sub(ends.z).sub(local.y.sub(0.72).mul(0.62)))).mul(step(0.55, abs(local.x))).mul(step(0.3, local.y)).mul(step(0.5, three.y))
      const own = mix(two.rgb, vec3(0.5, 0.008, 0.014), door).toVar()
      const colour = mix(base, base.mul(own), painted).toVar()
      // White and the strong colours are plain; greys, silver, black and blue have metal in them.
      const high = max(own.r, max(own.g, own.b)), low = min(own.r, min(own.g, own.b))
      const flaky = painted.mul(step(ends.y.sub(ends.x), 6)).mul(smoothstep(0.72, 0.6, high)).mul(smoothstep(0.75, 0.55, high.sub(low).div(high.max(0.01)).mul(step(own.b, own.r)))).toVar()
      if (near) {
        // Flakes: tiny mirrors in the paint, some of which catch the light. Beyond a few metres they are one sheen.
        const grain = down(local.mul(700)), spark = fract(sin(dot(grain, vec3(12.99, 78.23, 37.72))).mul(43758.5))
        colour.mulAssign(mix(1, spark.mul(spark).mul(0.6).add(0.8), flaky.mul(smoothstep(2.6, 1, away))))
      }
      // Dust of the streets, thickest near the ground and behind the wheels.
      const dirt = noise(local.xy.add(local.zz).mul(3.1).add(seed.mul(57))).mul(0.7).add(noise(local.zy.mul(11).add(seed.mul(91))).mul(0.3))
      const outside = float(1).sub(one.z)
      const dust = saturate(smoothstep(0.62, 0.1, local.y).mul(0.6).add(0.03)).mul(dirt).mul(seed.mul(0.8).add(0.3)).mul(outside).mul(float(1).sub(is(PART.glass).mul(0.7)))
      colour.assign(mix(colour, vec3(0.16, 0.145, 0.125), dust))
      const metal = mix(one.y, 0.45, flaky)
      const rough = mix(tone.a, mix(0.5, 0.36, flaky), painted).add(dust.mul(0.6))
      // Sky reaches into gaps and under sills only partly; the shade was worked out beforehand.
      const open = shade.mul(shade).toVar()
      const crease = mix(open.mul(0.85).add(0.15), open, one.z)
      const glow = vec3(0).toVar()
      if (!near) If(is(PART.glass).greaterThan(0.5).and(local.y.greaterThan(0.4)), () => { glow.assign(this.through(local, normalize(local.sub(eye)), cabin.xyz, ends.xy)) })
      const on = step(0, brake), blink = is(PART.left).mul(three.z).add(is(PART.right).mul(three.w))
      glow.addAssign(vec3(1, 0.03, 0.015).mul(is(PART.tail)).mul(max(brake, 0).mul(6).add(on.mul(0.8))))
      glow.addAssign(vec3(1, 0.03, 0.015).mul(is(PART.stop)).mul(max(brake, 0).mul(8)))
      glow.addAssign(vec3(1, 0.93, 0.82).mul(is(PART.head)).mul(on).mul(near ? 4.5 : 2.2))
      glow.addAssign(vec3(1, 0.34, 0.02).mul(blink).mul(5))
      const board = is(PART.board).toVar()
      glow.addAssign(base.mul(board).mul(3.4).mul(on.mul(0.9).add(0.1))).addAssign(vec3(0.05, 1, 0.25).mul(is(PART.free)).mul(1.4))
      return { colour: colour.mul(float(1).sub(board.mul(0.95))).mul(near ? select(frontFacing, 1, 0.12) : 1), rough: clamp(rough, 0.05, 1), metal, crease, glow }
    })
    const coat = is(PART.paint).add(is(PART.head, PART.tail, PART.stop, PART.left, PART.right).mul(near ? 0 : 1)).mul(near ? select(frontFacing, 1, 0) : 1)
    this.light.dress(m, { albedo: f.colour, rough: f.rough, metal: f.metal, face, crease: f.crease, glow: f.glow, glass: true, coat, shine: is(PART.glass).mul(0.06).add(0.04) })
    return m
  }

  /** Panes and lenses close by: they mirror the street and let one look in. The soft darkness under a car is drawn with them. */
  private clear(view: View) {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })
    const { state, part: partOf, flags, face: out } = this.placed(m, view), { bake } = this.light
    const local = varying(positionGeometry), at = varying(attribute('uv', 'vec2')), one = flat(vec4(partOf, state.w, state.y, flags))
    const is = (p: number) => step(abs(one.x.sub(p)), 0.5)
    const d = abs(at.sub(0.5)).mul(2).pow(vec2(5, 9)), edge = saturate(float(1).sub(d.x.add(d.y))), dark = edge.mul(edge).mul(0.86)
    // The darkness takes from the water on the ground only as much as it covers; panes take all of it.
    const over = mix(1, dark, is(PART.shade))
    ;(m as any).mrtNode = mrt({ velocity: vec4(velocity.xy.mul(over), 0, over) })
    ;(m as any).colorNode = Fn(() => {
      const result = vec4(0).toVar()
      If(is(PART.shade).greaterThan(0.5), () => {
        result.assign(vec4(0, 0, 0, dark))
      }).Else(() => {
        const eye = normalize(cameraPosition.sub(positionWorld)).toVar(), n = normalize(out).toVar()
        n.assign(select(dot(n, eye).lessThan(0), n.negate(), n))
        const around = bake.around(positionWorld.add(n.mul(1.8)), n)
        const clear = pow(float(1).sub(saturate(dot(n, eye))), 5).mul(0.94).add(0.06).toVar()
        const mirrored = this.light.mirror(positionWorld, n, float(0.04), around, true).mul(clear)
        const day = bake.skyColour.mul(around.sky).add(around.glow)
        const pane = is(PART.glass), red = is(PART.red), on = step(0, one.z), brake = max(one.z, 0)
        // A film of dust that the wipers miss, and rear windows darker than those in front.
        const film = noise(local.xy.add(local.zz).mul(5).add(one.y.mul(37))).mul(0.035).add(0.008).mul(pane)
        const tint = pane.mul(mix(0.3, 0.52, smoothstep(0, 0.5, local.z))).add(red.mul(0.6)).add(is(PART.lens).mul(0.06))
        const dye = vec3(0.42, 0.006, 0.005).mul(red).mul(day).mul(0.55)
        const shine = vec3(1, 0.03, 0.015).mul(red).mul(brake.mul(4.5).add(on.mul(0.55))).add(vec3(1, 0.93, 0.82).mul(is(PART.lens)).mul(step(local.z, 0)).mul(on).mul(0.9))
        result.assign(vec4(mirrored.add(day.mul(film)).add(dye).add(shine), max(tint.add(film), clear)))
      })
      return result
    })()
    return m
  }
}
/** How much light the panes let through. */
const TINT = 0.55
