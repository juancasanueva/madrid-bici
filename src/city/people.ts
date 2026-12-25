/** The people as they are drawn: sixteen bodies, their bones moved on the card, clothes dyed anew for everybody. */
import * as THREE from 'three/webgpu'
import { bytes, json, picture } from '../core/load'
import { dice } from '../core/dice'
import { Herd, reader, type Kind } from '../core/herd'
import type { Light } from '../look/lit'
import { attribute, bool, cos, flat, float, floor as down, Fn, fract, int, max, min, mix, mod, normalize, positionGeometry, positionPrevious, select, sin, smoothstep, step, storage, texture, varying, vec3, vec4, type Node } from '../look/tsl'
import { Crowd, type Place, zebras } from './crowd'
import type { City } from './data'
import type { Driving } from './driving'
import type { Floor } from './floor'
import type { Pole } from './props'
import type { Roads } from './roads'
import type { Rider } from './traffic'

interface Head { people: { name: string; pace: number; period: number; high: number; lods: [number, number][] }[]; bones: number; walk: number; stand: number; corners: number; index: number; frames: number }
/** Seconds the standing takes from beginning to end. */
const IDLE = 15.5
/** Dyes for what is worn above and below; a dye multiplies the photographed cloth. */
const TOPS = [0xffffff, 0xffffff, 0xffffff, 0xd9d2c4, 0x8f98a8, 0x6f7a5e, 0xc49a88, 0x5d6470, 0xb7c2cf, 0xa8544a, 0xd7b46a, 0x7c6a86].map((h) => new THREE.Color(h))
const LEGS = [0xffffff, 0xffffff, 0xffffff, 0xb4b0a6, 0x7f8794, 0x8d7a64, 0x6b6e70].map((h) => new THREE.Color(h))

export class People {
  readonly herd: Herd
  readonly crowd: Crowd
  private readonly rows: Float32Array
  private readonly of: Uint32Array
  private time = 0

  static async load(city: City, floor: Floor, light: Light, roads: Roads, poles: Pole[], count: number) {
    const [head, body, image] = await Promise.all([json<Head>('models/people.json'), bytes('models/people.bin.gz'), picture('look/people.webp')])
    return new People(city, floor, light, roads, poles, count, head, body, image)
  }

  private constructor(city: City, readonly floor: Floor, light: Light, roads: Roads, poles: Pole[], count: number, readonly head: Head, body: ArrayBuffer, image: ImageBitmap) {
    const n = head.corners
    let at = 0
    const take = <T>(make: new (b: ArrayBuffer, o: number, l: number) => T, long: number, size: number) => { const v = new make(body, at, long); at += long * size; return v }
    const given: Record<string, THREE.BufferAttribute> = {
      position: new THREE.BufferAttribute(take(Float32Array, n * 3, 4), 3), normal: new THREE.BufferAttribute(take(Int8Array, n * 4, 1), 4, true), uv: new THREE.BufferAttribute(take(Uint16Array, n * 2, 2), 2, true),
      joints: new THREE.BufferAttribute(take(Uint8Array, n * 4, 1), 4), weights: new THREE.BufferAttribute(take(Uint8Array, n * 4, 1), 4, true),
    }
    const index = take(Uint32Array, head.index, 4), packed = take(Int16Array, head.frames * 12, 2)
    const kinds: Kind[] = head.people.map((p) => ({
      name: p.name, until: [6.5, 24, 170], shadow: 1,
      shapes: p.lods.map(([start, long]) => {
        const g = new THREE.BufferGeometry()
        for (const k of Object.keys(given)) g.setAttribute(k, given[k])
        g.setIndex(new THREE.BufferAttribute(index.slice(start, start + long), 1))
        return g
      }),
    }))
    const frames = new THREE.StorageBufferAttribute(Float32Array.from(packed, (v) => (v / 32767) * 4), 4)

    const r = dice(812)
    this.of = Uint32Array.from({ length: count }, (_, i) => (i * 7 + Math.floor(i / 16) * 3) % head.people.length)
    this.rows = new Float32Array(count * 16)
    const size = Array.from(this.of, () => r.range(0.94, 1.045))
    this.of.forEach((k, i) => this.rows.set([1e5, 0, 1e5, 0, 0, 0, k, Math.floor(r.next() * TOPS.length) + Math.floor(r.next() * LEGS.length) * 16, 0, 0, size[i], 0, 1e5, 0, 1e5, 0], i * 16))
    this.crowd = new Crowd({ walks: city.town.walks, places: meeting(city), crossings: zebras(city.paint, ground(city, floor), (x, z) => roads.lightAt(x, z, -1)), ground: ground(city, floor), poles }, Array.from(this.of, (k, i) => head.people[k].pace * size[i] * r.range(0.93, 1.1)))
    this.herd = this.draw(light, kinds, frames, image)
    this.herd.group.name = 'people'
  }

  /** Four groups a person: place and heading; step, rest, who, dyes; step and rest one picture ago, size, idle; place and heading one picture ago. */
  private draw(light: Light, kinds: Kind[], frames: THREE.StorageBufferAttribute, image: ImageBitmap) {
    const map = new THREE.Texture(image as any)
    map.colorSpace = THREE.SRGBColorSpace
    map.flipY = false
    map.generateMipmaps = true
    map.minFilter = THREE.LinearMipmapLinearFilter
    map.anisotropy = 4
    map.needsUpdate = true
    const { bones, walk, stand } = this.head, all = walk + stand
    return new Herd(kinds, this.rows, this.of, 4, (q) => vec4(q(0).x, q(0).y.add(0.9), q(0).z, 1.35), (view) => {
      const read = reader(view), place = read(0), state = read(1), more = read(2), was = read(3)
      const table = storage(frames, 'vec4', frames.count).toReadOnly()
      const joints = attribute('joints', 'uvec4'), weights = attribute('weights', 'vec4')
      /** The three rows of the matrix that moves a corner, blended from bones, steps and poses. */
      const pose = Fn(([stepping, resting, idle]: Node[]) => {
        const first = int(state.z).mul(all)
        const a = stepping.toVar(), b = idle.toVar()
        const ia = int(down(a)), ib = int(down(b)), fa = fract(a), fb = fract(b)
        const rows = [vec4(0).toVar(), vec4(0).toVar(), vec4(0).toVar()]
        const way = [[first.add(ia), float(1).sub(fa).mul(float(1).sub(resting))], [first.add(ia.add(1).mod(int(walk))), fa.mul(float(1).sub(resting))], [first.add(int(walk)).add(ib), float(1).sub(fb).mul(resting)], [first.add(int(walk)).add(ib.add(1).mod(int(stand))), fb.mul(resting)]]
        for (const [frame, part] of way) for (const c of ['x', 'y', 'z']) {
          const from = int(frame).mul(bones).add(int(joints[c])).mul(3).toVar(), w = weights[c].mul(part).toVar()
          rows.forEach((row, k) => row.addAssign(table.element(from.add(k)).mul(w)))
        }
        const p = vec4(positionGeometry, 1)
        return vec3(rows[0].dot(p), rows[1].dot(p), rows[2].dot(p))
      })
      const lean = Fn(([d]: Node[]) => {
        const first = int(state.z).mul(all), frame = select(state.y.greaterThan(0.5), first.add(int(walk)).add(int(down(more.w))), first.add(int(down(state.x))))
        const out = vec3(0).toVar()
        for (const c of ['x', 'y', 'z']) {
          const from = frame.mul(bones).add(int(joints[c])).mul(3).toVar()
          out.addAssign(vec3(table.element(from).xyz.dot(d), table.element(from.add(1)).xyz.dot(d), table.element(from.add(2)).xyz.dot(d)).mul(weights[c]))
        }
        return out
      })
      const turned = (d: Node, a: Node) => { const c = cos(a), s = sin(a); return vec3(d.x.mul(c).sub(d.z.mul(s)), d.y, d.x.mul(s).add(d.z.mul(c))) }
      const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide })
      m.positionNode = Fn(() => {
        positionPrevious.assign(turned(pose(more.x, more.y, more.w).mul(more.z), was.w).add(was.xyz))
        return turned(pose(state.x, state.y, more.w).mul(more.z), place.w).add(place.xyz)
      })()
      const face = normalize(varying(turned(lean(attribute('normal', 'vec4').xyz), place.w)))
      const part = varying(float(joints.w)), high = varying(positionGeometry.y)
      const texel = texture(map, attribute('uv', 'vec2'))
      const hair = step(1.5, part), skin = step(0.5, part).mul(float(1).sub(hair)), cloth = select(part.lessThan(0.5), texel.a, 0)
      const dye = (list: THREE.Color[], which: Node) => { let out: Node = vec3(1); list.forEach((c, i) => { out = select(which.equal(float(i)), vec3(c.r, c.g, c.b), out) }); return out }
      const top = flat(dye(TOPS, mod(state.w, 16))), leg = flat(dye(LEGS, down(state.w.div(16))))
      const worn = mix(leg, top, smoothstep(0.9, 0.98, high)).mul(step(0.16, high)).add(step(high, 0.16))
      const colour = texel.rgb.mul(mix(vec3(1), worn, cloth)).mul(mix(1, 0.88, skin))
      light.dress(m, { albedo: colour, rough: mix(mix(0.58, 0.88, cloth), 0.55, hair), face, shine: 0.035, crease: smoothstep(0, 0.5, high).mul(0.25).add(0.75) })
      ;(m as any).maskNode = hair.lessThan(0.5).or(texel.a.greaterThan(0.42))
      return kinds.map(() => [m])
    }, true)
  }

  /** Nobody stands where a rider lands. */
  makeRoom(at: { x: number; z: number }) { this.crowd.makeRoom(at) }
  start(focus: { x: number; z: number }) { this.crowd.settle(focus); this.write(); this.write() }

  step(dt: number, clock: number, rider: Rider, focus: { x: number; z: number }, driving: Driving) {
    this.time += dt
    const cars = driving.traffic.cars.filter((c) => Math.abs(c.x - focus.x) < 170 && Math.abs(c.z - focus.z) < 170)
    this.crowd.step(dt, clock, rider, focus, cars)
    this.write()
  }

  private write() {
    const { rows, floor, head } = this
    this.crowd.walkers.forEach((w, i) => {
      const o = i * 16, p = head.people[this.of[i]], y = floor.at(w.x, w.z), jumped = Math.abs(rows[o] - w.x) + Math.abs(rows[o + 2] - w.z) > 2
      for (let k = 0; k < 4; k++) rows[o + 12 + k] = rows[o + k]
      rows[o + 8] = rows[o + 4]; rows[o + 9] = rows[o + 5]
      rows[o] = w.x; rows[o + 1] = jumped ? y : rows[o + 1] + (y - rows[o + 1]) * 0.35; rows[o + 2] = w.z; rows[o + 3] = w.heading
      // One round of the legs is two steps, as long as the size asks for.
      rows[o + 4] = ((w.walked / (p.pace * p.period * rows[o + 10])) % 1) * head.walk
      rows[o + 5] = w.rest < 0.01 ? 0 : w.rest > 0.99 ? 1 : w.rest
      rows[o + 11] = ((this.time / IDLE + w.seed) % 1) * head.stand
      if (jumped) { for (let k = 0; k < 4; k++) rows[o + 12 + k] = rows[o + k]; rows[o + 8] = rows[o + 4]; rows[o + 9] = rows[o + 5] }
    })
    this.herd.data.needsUpdate = true
  }

  /** What a bicycle can run into near a place. */
  posts(x: number, z: number, out: Pole[]) { for (const w of this.crowd.walkers) if (Math.abs(w.x - x) < 6 && Math.abs(w.z - z) < 6) out.push({ x: w.x, z: w.z, r: 0.2 }) }
  /** Whoever is out on the carriageway, for the cars. */
  crossing(): Rider[] { return this.crowd.walkers.filter((w) => w.doing === 'cross').map((w) => ({ x: w.x, z: w.z, heading: w.heading, speed: Math.hypot(w.vx, w.vz) })) }
}

const ground = (city: City, floor: Floor) => ({
  wall: (x: number, z: number) => city.field.wall(x, z), road: (x: number, z: number) => city.field.road(x, z),
  // Neither lawn nor water.
  firm: (x: number, z: number) => { floor.at(x, z); return floor.tag !== 4 && floor.tag !== 6 },
})
/** Where people wait or look about: at bus stops, stairs to the metro, terraces. */
function meeting(city: City): Place[] {
  const { stops, metro, terraces } = city.town
  return [
    ...stops.map(([x, z, a]) => ({ x: x - Math.cos(a) * 0.4, z: z - Math.sin(a) * 0.4, look: Math.atan2(Math.cos(a), -Math.sin(a)) })),
    ...metro.map(([x, z, a]) => ({ x: x - Math.cos(a) * 3, z: z - Math.sin(a) * 3, look: a })),
    ...terraces.map(([x, z, a]) => ({ x: x + 2.5 * Math.cos(a), z: z + 2.5 * Math.sin(a), look: a })),
  ]
}
void bool
void max
void min
