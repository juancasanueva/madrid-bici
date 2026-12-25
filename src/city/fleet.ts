/** Cars, vans, buses and scooters as they are drawn: one picture and one shader for all, each in its own paint. */
import * as THREE from 'three/webgpu'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { picture } from '../core/load'
import { Herd, reader, type Kind } from '../core/herd'
import type { Light } from '../look/lit'
import { abs, attribute, clamp, cos, finding, flat, float, floor as down, Fn, mix, mod, normalGeometry, normalize, positionGeometry, positionPrevious, saturate, select, sin, smoothstep, step, texture, vec2, varying, vec3, vec4, type Node } from '../look/tsl'
import { noise } from './ground'

const W = 4096, H = 2048
const CELLS = ['compact', 'coupe', 'hatch', 'minivan', 'sedan', 'suv', 'wagon']
/** Places in the picture: x, y, width, height. */
const spot = (x: number, y: number, w: number, h: number) => [x / W, y / H, w / W, h / H]
const PLAIN = spot(4096 - 64, 2048 - 64, 1, 1), PAINT = spot(4096 - 192, 2048 - 64, 1, 1), LAMPS = spot(3072, 1024, 512, 512), PLATES = spot(3584, 1536, 128, 32), BOARD = spot(3072, 1792, 512, 128), TAXI = spot(3584, 1792, 256, 64)
const WHEELS = 'abcdef'
/** What a part is, besides its colour. */
const PART = { plain: 0, lamps: 1, head: 2, tail: 3, glass: 4, plate: 5, board: 6, paint: 7, free: 8 }

const LOOKS: Record<string, { tone: number[]; rough: number; metal?: number; part?: number }> = {
  glass: { tone: [0.013, 0.015, 0.017], rough: 0.05, part: PART.glass }, paint: { tone: [0.92, 0.92, 0.92], rough: 0.26, part: PART.paint }, roof: { tone: [0.62, 0.62, 0.6], rough: 0.42 },
  dark: { tone: [0.022, 0.022, 0.024], rough: 0.6 }, rubber: { tone: [0.016, 0.016, 0.016], rough: 0.92 }, rim: { tone: [0.36, 0.36, 0.37], rough: 0.38, metal: 0.5 }, chrome: { tone: [0.6, 0.6, 0.61], rough: 0.18, metal: 1 },
  head: { tone: [0.6, 0.62, 0.64], rough: 0.12, part: PART.head }, tail: { tone: [0.36, 0.01, 0.008], rough: 0.15, part: PART.tail }, cream: { tone: [0.6, 0.55, 0.4], rough: 0.3 }, seat: { tone: [0.03, 0.028, 0.027], rough: 0.6 },
}

/** Length and width, and what a bicycle bumps into. */
export const SIZE: Record<string, { long: number; wide: number }> = {}
const TAXIS: Record<string, string> = { taxi: 'sedan', taxiwagon: 'wagon', taxivan: 'minivan' }

class Pack {
  pos: number[] = []; nor: number[] = []; uv: number[] = []; tone: number[] = []; feel: number[] = []; hub: number[] = []; idx: number[] = []
  add(node: THREE.Object3D, hub: THREE.Vector3 | null) {
    node.updateMatrixWorld(true)
    const p = new THREE.Vector3()
    node.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      const g = mesh.geometry, name = (mesh.material as THREE.Material).name.replace(/\.\d+$/, ''), first = this.pos.length / 3
      const cell = name.startsWith('cell_') ? CELLS.indexOf(name.slice(5)) : -1, wheel = name.startsWith('wheel_') ? WHEELS.indexOf(name.slice(6)) : -1
      const look = LOOKS[name] ?? { tone: [1, 1, 1], rough: name === 'lamps' ? 0.12 : 0.55, part: name === 'lamps' ? PART.lamps : name === 'plate' ? PART.plate : name === 'board' ? PART.board : cell >= 0 ? PART.paint : 0 }
      const at = cell >= 0 ? spot((cell % 4) * 1024, Math.floor(cell / 4) * 1024, 1024, 1024) : wheel >= 0 ? (wheel < 4 ? spot(3584 + (wheel % 2) * 256, 1024 + Math.floor(wheel / 2) * 256, 256, 256) : spot(3072 + (wheel - 4) * 256, 1536, 256, 256))
        : name === 'lamps' ? LAMPS : name === 'plate' ? PLATES : name === 'board' ? BOARD : name === 'paint' ? PAINT : PLAIN
      const flat_ = at === PLAIN || at === PAINT
      const uv = g.attributes.uv
      g.computeBoundingBox()
      const box = g.boundingBox!
      for (let i = 0; i < g.attributes.position.count; i++) {
        p.fromBufferAttribute(g.attributes.position, i).applyMatrix4(mesh.matrixWorld)
        this.pos.push(p.x, p.y, p.z)
        let u = flat_ ? 0.5 : uv.getX(i), v = flat_ ? 0.5 : uv.getY(i)
        if (name === 'board') { u = (p.x - box.min.x) / (box.max.x - box.min.x); if (p.z < 0) u = 1 - u; v = 1 - (p.y - box.min.y) / (box.max.y - box.min.y) }
        const hem = cell >= 0 ? 0.001 : flat_ ? 0 : 0.004
        u = Math.min(Math.max(u, hem), 1 - hem); v = Math.min(Math.max(v, hem), 1 - hem)
        this.uv.push(at[0] + u * at[2], at[1] + v * at[3])
        p.fromBufferAttribute(g.attributes.normal, i).transformDirection(mesh.matrixWorld)
        this.nor.push(p.x, p.y, p.z)
        this.tone.push(...look.tone)
        this.feel.push(look.rough, look.metal ?? 0, look.part ?? 0)
        this.hub.push(hub ? hub.y : 0, hub ? hub.z : 0)
      }
      for (let i = 0; i < g.index!.count; i++) this.idx.push(first + g.index!.getX(i))
    })
    return this
  }
  /** The sign on the roof of a taxi with its small green light. */
  sign(front: number) {
    let top = 0
    for (let i = 0; i < this.pos.length; i += 3) if (Math.abs(this.pos[i]) < 0.25 && Math.abs(this.pos[i + 2] - front) < 0.35) top = Math.max(top, this.pos[i + 1])
    const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tone: number[], part: number, letters: boolean) => {
      const faces: [number[][], number[]][] = [
        [[[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1]], [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]],
        [[[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]], [[[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0]], [[[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0]],
      ]
      faces.forEach(([corners, n], f) => {
        const k = this.pos.length / 3
        corners.forEach((c, i) => {
          this.pos.push(...c); this.nor.push(...n); this.tone.push(...tone); this.feel.push(0.3, 0, part); this.hub.push(0, 0)
          const at = letters && f < 2 ? TAXI : PLAIN, u = [0, 1, 1, 0][i], v = [1, 1, 0, 0][i]
          this.uv.push(at[0] + (0.02 + u * 0.96) * at[2], at[1] + (0.04 + v * 0.92) * at[3])
        })
        this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
      })
    }
    box(-0.23, top - 0.02, front - 0.07, 0.23, top + 0.13, front + 0.07, [0.85, 0.85, 0.82], 0, true)
    box(-0.06, top + 0.13, front - 0.04, 0.06, top + 0.18, front + 0.04, [0.05, 0.75, 0.2], PART.free, false)
    return this
  }
  /** A window on both sides, corners as z and y from the front below, x at the foot and at the top. */
  pane(corners: number[][], low: number, high: number) {
    const foot = Math.min(...corners.map((c) => c[1])), top = Math.max(...corners.map((c) => c[1]))
    for (const side of [1, -1]) {
      const k = this.pos.length / 3
      for (const [z, y] of corners) {
        this.pos.push(side * (low + ((high - low) * (y - foot)) / (top - foot)), y, z); this.nor.push(side * 0.98, 0.2, 0)
        this.tone.push(...LOOKS.glass.tone); this.feel.push(0.05, 0, PART.glass); this.hub.push(0, 0); this.uv.push(PLAIN[0], PLAIN[1])
      }
      this.idx.push(...(side < 0 ? [k, k + 1, k + 2, k, k + 2, k + 3] : [k, k + 2, k + 1, k, k + 3, k + 2]))
    }
    return this
  }
  /** Under a car it is dark, whatever the light. */
  belly() {
    let x = 0, a = 0, b = 0
    for (let i = 0; i < this.pos.length; i += 3) if (this.pos[i + 1] < 0.6) { x = Math.max(x, this.pos[i]); a = Math.min(a, this.pos[i + 2]); b = Math.max(b, this.pos[i + 2]) }
    const k = this.pos.length / 3
    for (const [u, v] of [[-1, b - 0.22], [1, b - 0.22], [1, a + 0.22], [-1, a + 0.22]]) {
      this.pos.push(u * (x - 0.1), 0.022, v); this.nor.push(0, 1, 0); this.tone.push(0.008, 0.008, 0.008); this.feel.push(1, 0, PART.glass); this.hub.push(0, 0); this.uv.push(PLAIN[0], PLAIN[1])
    }
    this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
    return this
  }
  build() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3))
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.nor), 3))
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.uv), 2))
    g.setAttribute('tone', new THREE.BufferAttribute(new Float32Array(this.tone), 3))
    g.setAttribute('feel', new THREE.BufferAttribute(new Float32Array(this.feel), 3))
    g.setAttribute('hub', new THREE.BufferAttribute(new Float32Array(this.hub), 2))
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.idx), 1))
    g.computeBoundingBox()
    return g
  }
}

export class Fleet {
  readonly names: string[] = []
  readonly kinds: Kind[] = []
  /** How high the hubs are, for the turning of the wheels. */
  readonly hubs = new Map<string, number>()
  private readonly map: THREE.Texture

  private constructor(readonly light: Light, scene: THREE.Object3D, image: ImageBitmap) {
    this.map = new THREE.Texture(image as any)
    this.map.colorSpace = THREE.SRGBColorSpace
    this.map.flipY = false
    this.map.generateMipmaps = true
    this.map.minFilter = THREE.LinearMipmapLinearFilter
    this.map.anisotropy = 8
    this.map.needsUpdate = true
    const node = new Map(scene.children.map((c) => [c.name, c]))
    for (const name of [...CELLS, 'van', 'bus', 'scooter', ...Object.keys(TAXIS)]) {
      const from = TAXIS[name] ?? name, front = node.get(`${from}_f`), rear = node.get(`${from}_r`)
      const fine = new Pack().add(node.get(from)!, null)
      for (const w of [front, rear]) if (w) fine.add(w, w.position)
      this.hubs.set(name, front?.position.y ?? 0.25)
      const middle = new Pack().add(node.get(`${from}__1`)!, null), coarse = new Pack().add(node.get(`${from}__2`)!, null)
      if (name === 'van') fine.pane([[-0.86, 1.1], [0.06, 1.1], [0.05, 1.76], [-0.3, 1.76]], 0.775, 0.68)
      if (TAXIS[name]) for (const p of [fine, middle, coarse]) p.sign(-0.05)
      const shapes = [fine, middle, coarse].map((p) => (name === 'scooter' ? p : p.belly()).build()), box = shapes[0].boundingBox!
      SIZE[name] = { long: box.max.z - box.min.z, wide: box.max.x - box.min.x }
      this.names.push(name)
      this.kinds.push({ name, shapes, until: name === 'scooter' ? [14, 40, 170] : name === 'bus' || name === 'van' ? [48, 49, 460] : [19, 64, 420], shadow: 1 })
    }
  }

  static async load(light: Light) {
    const [file, image] = await Promise.all([new GLTFLoader().loadAsync('./models/fleet.glb'), picture('look/fleet.webp')])
    return new Fleet(light, file.scene, image)
  }

  /**
   * Four groups a vehicle: place and heading; pitch, brake light, turn of the wheels, chance;
   * paint and whether it is a taxi; place and heading one picture ago.
   */
  herd(records: Float32Array, of: string[], moving: boolean) {
    const kindOf = new Uint32Array(of.map((n) => this.names.indexOf(n)))
    return new Herd(this.kinds, records, kindOf, 4, (r) => vec4(r(0).x, r(0).y.add(1), r(0).z, 6.3), (view) => {
      const read = reader(view), place = read(0), state = read(1), paint = flat(read(2)), was = read(3)
      const hub = attribute('hub', 'vec2'), feel = varying(attribute('feel', 'vec3'))
      const spin = (d: Node, middle: Node) => {
        const y = d.y.sub(middle.x), z = d.z.sub(middle.y), c = cos(state.z), s = sin(state.z)
        return select(hub.x.greaterThan(0.01), vec3(d.x, y.mul(c).sub(z.mul(s)).add(middle.x), y.mul(s).add(z.mul(c)).add(middle.y)), d)
      }
      const tilt = (d: Node) => { const c = cos(state.x), s = sin(state.x); return vec3(d.x, d.y.mul(c).sub(d.z.mul(s)), d.z.mul(c).add(d.y.mul(s))) }
      const turned = (d: Node, a: Node) => { const c = cos(a), s = sin(a); return vec3(d.x.mul(c).sub(d.z.mul(s)), d.y, d.x.mul(s).add(d.z.mul(c))) }
      const m = new THREE.MeshStandardNodeMaterial()
      m.positionNode = Fn(() => {
        const p = tilt(spin(positionGeometry, hub)).toVar()
        positionPrevious.assign(turned(p, was.w).add(was.xyz))
        return turned(p, place.w).add(place.xyz)
      })()
      const face = normalize(varying(turned(tilt(spin(normalGeometry, vec2(0))), place.w)))
      const local = varying(positionGeometry), tone = varying(attribute('tone', 'vec3')), seed = flat(state.w), brake = flat(state.y)
      const own = attribute('uv', 'vec2')
      // Each its own number plate out of 32.
      const which = down(state.w.mul(31.99))
      const at = varying(own.add(select(abs(attribute('feel', 'vec3').z.sub(PART.plate)).lessThan(0.5), vec2(mod(which, 4).mul(128 / W), down(which.div(4)).mul(32 / H)), vec2(0))))
      const is = (part: number) => step(abs(feel.z.sub(part)), 0.5)
      const f = finding(() => {
        const texel = texture(this.map, at).toVar()
        const base = texel.rgb.mul(tone).toVar()
        const painted = texel.a.mul(is(PART.paint)).toVar()
        // The red sash over the front doors of the taxis of Madrid.
        const door = smoothstep(0.1, 0.085, abs(local.z.add(0.36).sub(local.y.sub(0.72).mul(0.62)))).mul(step(0.62, abs(local.x))).mul(step(0.3, local.y)).mul(step(0.5, paint.w))
        const coat = mix(paint.rgb, vec3(0.62, 0.012, 0.02), door)
        const colour = mix(base, base.mul(coat), painted).toVar()
        // Dust of the streets, thickest near the ground.
        const dirt = noise(local.xy.add(local.zz).mul(3.1).add(seed.mul(57)))
        const dust = saturate(smoothstep(0.75, 0.12, local.y).mul(0.55).add(0.04)).mul(dirt).mul(seed.mul(0.8).add(0.35)).mul(float(1).sub(is(PART.glass).mul(0.7)))
        colour.assign(mix(colour, vec3(0.2, 0.18, 0.155), dust))
        const rough = mix(feel.x, 0.23, painted).add(dust.mul(0.7))
        const red = is(PART.lamps).mul(smoothstep(0.12, 0.3, texel.r.sub(texel.g.mul(2)))).add(is(PART.tail))
        const white = is(PART.head).add(is(PART.lamps).mul(smoothstep(0.35, 0.75, texel.b)).mul(step(local.z, 0)))
        const glow = vec3(1, 0.05, 0.03).mul(red).mul(brake.mul(2.6).add(0.05))
          .add(vec3(1, 0.96, 0.86).mul(white).mul(step(0, brake)).mul(1.1))
          .add(texel.rgb.mul(is(PART.board)).mul(3.2)).add(vec3(0.05, 1, 0.25).mul(is(PART.free)).mul(1.6))
        return { colour: colour.mul(float(1).sub(is(PART.board).mul(0.8))), rough: clamp(rough, 0.05, 1), metal: varying(attribute('feel', 'vec3')).y, glow }
      })
      this.light.dress(m, { albedo: f.colour, rough: f.rough, metal: f.metal, face, glow: f.glow, shine: is(PART.glass).mul(0.1).add(is(PART.paint).mul(0.035)).add(0.04) })
      return this.names.map(() => [m])
    }, moving)
  }
}
