/** The people as they are drawn: two dozen bodies, their bones moved on the card, clothes dyed anew for everybody. */
import * as THREE from 'three/webgpu'
import { hung } from '../core/hung'
import { stow } from '../core/lean'
import { moving, type Pack } from '../core/load'
import { dice } from '../core/dice'
import { Herd, reader, type Kind } from '../core/herd'
import { small } from '../core/small'
import { SUN } from '../light/bake'
import { evening } from '../light/hour'
import type { Light } from '../look/lit'
import { attribute, cameraPosition, cos, cross, dFdx, dFdy, dot, finding, flat, float, floor as down, Fn, fract, If, int, max, mix, normalize, positionGeometry, positionPrevious, positionWorld, pow, saturate, select, shared, sign, sin, smoothstep, sqrt, step, storage, texture, unpackHalf2x16, varying, vec3, vec4, type Node } from '../look/tsl'
import { Crowd, gesture, type Place, type Walker, zebras } from './crowd'
import type { City } from './data'
import type { Driving } from './driving'
import type { Floor } from './floor'
import { aboveGround, crossed, deck, tier, underGround } from './levels'
import { lively, type Lively } from './lively'
import type { Pole } from './props'
import type { Roads } from './roads'
import type { Seat } from './seats'
import { shut } from './shut'
import type { Spot } from './thing'
import type { Rider } from './traffic'
import { PATHS } from './viaduct/places'

export interface Head {
  people: { name: string; man: boolean; paces: number[]; periods: number[]; high: number; seat: number; first: number; corners: number; lods: [number, number][] }[]
  bones: string[]; walk: number; stay: number; rate: number; pictures: number; corners: number; index: number
}
/** What a corner belongs to: clothes and hands, the head, strands of hair, what is carried along, eyes and mouth. */
export const PIECE = { body: 0, head: 1, hair: 2, pack: 3, scarf: 4, phone: 5, wet: 6, glass: 7 }
/** A person has three walks, the last one with the telephone; then waits, talks, listens or types; and on a chair sits, chats, leans on the table, drinks or reads. */
const WALKS = 3, TYPING = 2
export const STAYS = { wait: 0, talk: 1, hear: 2, type: 3, sit: 4, chat: 5, lean: 6, sip: 7, read: 8 }
/** Added to what a corner belongs to where somebody stands in a hall: its lamps hang over their heads, and count for more after sunset. */
const HALL = 16, lamps = (colour: Node, n: Node) => colour.mul(vec3(1, 0.7, 0.4)).mul(saturate(n.y.mul(0.6).add(0.4)).mul(0.62).add(0.08)).mul(mix(0.35, 1, evening))
/** Dyes for what is worn above and below; a dye multiplies the photographed cloth. */
const tints = (list: number[]) => list.map((h) => new THREE.Color(h))
const TOPS = tints([0xffffff, 0xffffff, 0xffffff, 0xd6d0c6, 0xa9b0ba, 0x8f9680, 0xcbb09a, 0x7d8490, 0xc8d0d8, 0xb87a70, 0xd8c08a, 0x5d626c])
const LEGS = tints([0xffffff, 0xffffff, 0xffffff, 0xb4b0a6, 0x8d95a2, 0xa8957e, 0x74787c])
/** For scarves and packs, which are drawn in white. */
const STUFF = tints([0x3a3d43, 0x7a3032, 0x46586f, 0xa89c8b, 0x566450, 0xa8743c, 0x8b9096, 0x2b3f5b])
const HAIRS = tints([0xffffff, 0xffffff, 0xb0a8a0, 0xffe6cc, 0xd8d4d0])
/** Dressed for summer: seen half as often on an autumn afternoon. */
const LIGHT = new Set(['Female_Adult_08', 'Male_Adult_16', 'Female_Adult_01', 'Female_Adult_02'])
/** No room for a scarf under a hood. */
const HOOD = new Set(['Male_Adult_18', 'Male_Adult_04'])

export class People {
  readonly herd: Herd
  readonly crowd: Crowd
  /** Those on the bridge, where one street goes over another. */
  readonly over: Crowd
  private readonly all: Walker[]
  private readonly rows: Float32Array
  private readonly of: Uint32Array
  private readonly walk: Uint8Array
  /** What each wears when on foot. */
  private readonly worn: Float32Array
  /** Pictures of the gestures that have passed since the last one drawn. */
  private readonly passed = shared(0)
  private time = 0

  static async load(city: City, floor: Floor, light: Light, roads: Roads, poles: Pole[], seats: Seat[], count: number, closed: Spot[][] = [], tours: Place[] = []) {
    const { of, about } = await moving('models/people.bin.gz')
    return new People(city, floor, light, roads, poles, seats, count, about, of, shut(closed), tours)
  }

  private constructor(city: City, readonly floor: Floor, light: Light, roads: Roads, poles: Pole[], seats: Seat[], few: number, readonly head: Head, pack: Pack['of'], closed: (x: number, z: number) => boolean, tours: Place[]) {
    const given: Record<string, THREE.BufferAttribute> = {
      position: new THREE.BufferAttribute(pack.position, 3), normal: new THREE.BufferAttribute(pack.normal, 4, true), uv: new THREE.BufferAttribute(pack.uv, 2, true),
      joints: new THREE.BufferAttribute(pack.joints, 4), weights: new THREE.BufferAttribute(pack.weights, 4, true),
    }
    const kinds: Kind[] = head.people.map((p) => ({
      name: p.name, until: [7, 22, 40, 170], shadow: 2,
      shapes: p.lods.map(([start, long]) => {
        const g = new THREE.BufferGeometry()
        for (const k of Object.keys(given)) g.setAttribute(k, given[k])
        g.setIndex(new THREE.BufferAttribute(pack.index.slice(start, start + long), 1))
        return g
      }),
    }))
    const frames = new THREE.StorageBufferAttribute(pack.frames, small ? 2 : 4)

    const r = dice(812), pick = (n: number) => Math.floor(r.next() * n)
    // A few more are kept for the bridge.
    const count = few + (small ? 20 : 40), list = head.people.flatMap((p, i) => (LIGHT.has(p.name) ? [i] : [i, i]))
    this.of = Uint32Array.from({ length: count }, (_, i) => list[(i * 7 + Math.floor(i / list.length) * 5) % list.length])
    this.rows = new Float32Array(count * 16)
    const size = Array.from(this.of, () => r.range(0.94, 1.045)), walk = Array.from(this.of, () => pick(2))
    const much = lively(city.town)
    const paces = Array.from(this.of, (k, i) => head.people[k].paces[walk[i]] * size[i] * r.range(0.95, 1.08)), streets = ground(city, floor, closed)
    this.crowd = new Crowd({ walks: city.town.walks, places: [...meeting(city, much), ...tours], crossings: zebras(city.paint, ground(city, floor), (x, z) => roads.lightAt(x, z, -1)), ground: underGround(streets), poles: poles.filter((p) => p.at !== 1), seats, lively: much }, paces.slice(0, few))
    this.over = new Crowd({ walks: PATHS, places: [], crossings: [], ground: aboveGround(streets), poles: poles.filter((p) => p.at === 1 || (!p.at && Math.hypot(p.x - PATHS[0][0][0], p.z - PATHS[0][0][1]) < 260)), lively: () => 0.16 }, paces.slice(few), 6)
    this.all = [...this.crowd.walkers, ...this.over.walkers]
    this.walk = Uint8Array.from(this.all, (w, i) => (w.phone ? TYPING : walk[i]))
    this.of.forEach((k, i) => {
      const w = this.all[i], { name, paces } = head.people[k]
      if (w.phone) w.pace = paces[TYPING] * size[i] * 0.9
      const wears = (r.chance(0.26) ? 1 : 0) + (r.chance(0.3) && !HOOD.has(name) ? 2 : 0) + (w.phone ? 4 : 0)
      this.rows.set([1e5, 0, 1e5, 0, 0, 0, k, pick(TOPS.length) + pick(LEGS.length) * 16 + wears * 128 + pick(STUFF.length) * 1024 + pick(HAIRS.length) * 8192, 0, 0, size[i], 0, 1e5, 0, 1e5, 0], i * 16)
    })
    this.worn = Float32Array.from(this.of, (_, i) => this.rows[i * 16 + 7])
    this.herd = this.draw(light, kinds, frames, sheet('look/people.avif', true), sheet('look/people-relief.avif', false))
    this.herd.group.name = 'people'
    stow(frames)
    // The graphics card has all of it now. Functions made in here live on in the crowd and would keep it.
    for (const k of Object.keys(pack) as (keyof typeof pack)[]) delete (pack as Partial<typeof pack>)[k]
  }

  /** Four groups a person: place and heading; step, rest, who, dyes and what is worn; step and rest one picture ago, size, gesture; place and heading one picture ago. */
  private draw(light: Light, kinds: Kind[], frames: THREE.StorageBufferAttribute, map: THREE.Texture, relief: THREE.Texture) {
    const { bake } = light, { bones: { length: bones }, walk, stay, pictures } = this.head, stays = WALKS * walk
    return new Herd(kinds, this.rows, this.of, 4, (q) => vec4(q(0).x, q(0).y.add(0.9), q(0).z, 1.35), (view) => {
      const read = reader(view), place = read(0), state = read(1), more = read(2), was = read(3)
      const table = storage(frames, small ? 'uvec2' : 'vec4', frames.count).toReadOnly()
      /** One row of a matrix; a phone keeps them in half precision. */
      const line = (i: Node): Node => { if (!small) return table.element(i); const two = table.element(i).toVar(); return vec4(unpackHalf2x16(two.x), unpackHalf2x16(two.y)) }
      const joints = attribute('joints', 'uvec4'), weights = attribute('weights', 'vec4')
      const piece = int(joints.w), worn = int(state.w)
      const is = (k: number) => piece.equal(k)
      /** The picture after this one, round and round within its own movement of so many pictures. */
      const after = (i: Node, long: number) => i.sub(i.mod(int(long))).add(i.add(1).mod(int(long)))
      /** The three rows of the matrix that moves a corner, blended from bones, steps and gestures. */
      const pose = Fn(([stepping, resting, idle]: Node[]) => {
        const first = int(state.z).mul(pictures)
        const ia = int(down(stepping)).toVar(), ib = int(down(idle)).toVar(), fa = fract(stepping), fb = fract(idle)
        const rows = [vec4(0).toVar(), vec4(0).toVar(), vec4(0).toVar()]
        const way = [[first.add(ia), float(1).sub(fa).mul(float(1).sub(resting))], [first.add(after(ia, walk)), fa.mul(float(1).sub(resting))], [first.add(stays).add(ib), float(1).sub(fb).mul(resting)], [first.add(stays).add(after(ib, stay)), fb.mul(resting)]]
        const add = ([frame, part]: Node[]) => {
          const base = int(frame).mul(bones).toVar(), share = part.toVar()
          for (const c of ['x', 'y', 'z']) {
            const from = base.add(int(joints[c])).mul(3).toVar(), w = weights[c].mul(share).toVar()
            rows.forEach((row, k) => row.addAssign(line(from.add(k)).mul(w)))
          }
        }
        // Most either walk or stay: only while one passes into the other both are looked up.
        If(resting.lessThan(0.999), () => { way.slice(0, 2).forEach(add) })
        If(resting.greaterThan(0.001), () => { way.slice(2).forEach(add) })
        const p = vec4(positionGeometry, 1)
        return vec3(rows[0].dot(p), rows[1].dot(p), rows[2].dot(p))
      })
      const lean = Fn(([d]: Node[]) => {
        const first = int(state.z).mul(pictures), frame = select(state.y.greaterThan(0.5), first.add(stays).add(int(down(more.w))), first.add(int(down(state.x))))
        const out = vec3(0).toVar()
        for (const c of ['x', 'y', 'z']) {
          const from = frame.mul(bones).add(int(joints[c])).mul(3).toVar()
          out.addAssign(vec3(line(from).xyz.dot(d), line(from.add(1)).xyz.dot(d), line(from.add(2)).xyz.dot(d)).mul(weights[c]))
        }
        return out
      })
      const turned = (d: Node, a: Node) => { const c = cos(a), s = sin(a); return vec3(d.x.mul(c).sub(d.z.mul(s)), d.y, d.x.mul(s).add(d.z.mul(c))) }
      /** Slighter and broader people out of the same bodies. */
      const build = vec3(1, 0, 1).mul(fract(more.z.mul(917.3)).mul(0.11).sub(0.045)).add(1).mul(more.z)
      // What somebody does not carry shrinks to nothing.
      const has = (bit: number) => worn.shiftRight(bit).bitAnd(1).equal(1)
      const there = select(is(PIECE.pack).and(has(7).not()).or(is(PIECE.scarf).and(has(8).not())).or(is(PIECE.phone).and(has(9).not())).or(is(PIECE.glass).and(has(16).not())), 0, 1)
      const before = max(more.w.sub(this.passed), down(more.w.div(stay)).mul(stay))
      /** From afar neither the weave of the cloth nor the way the limbs moved since the last picture can be made out. */
      const dress = (afar: boolean) => {
        const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide })
        m.positionNode = Fn(() => {
          const now = pose(state.x, state.y, more.w).mul(build).mul(there).toVar()
          positionPrevious.assign(turned(afar ? now : pose(more.x, more.y, before).mul(build).mul(there), was.w).add(was.xyz))
          return turned(now, place.w).add(place.xyz)
        })()
        const face = normalize(varying(turned(lean(attribute('normal', 'vec4').xyz), place.w)))

        const dye = (list: THREE.Color[], which: Node) => { let out: Node = vec3(1); list.forEach((c, i) => { out = select(which.equal(i), vec3(c.r, c.g, c.b), out) }); return out }
        // Zones are told by the pack: 2 worn above, 1 below, 0 shoes and skin.
        const zone = weights.w.mul(2.55), tint = Fn(() => {
          const out = vec3(1).toVar()
          out.assign(select(zone.greaterThan(1.5), dye(TOPS, worn.bitAnd(15)), select(zone.greaterThan(0.5), dye(LEGS, worn.shiftRight(4).bitAnd(7)), out)))
          out.assign(select(is(PIECE.pack), dye(STUFF, worn.shiftRight(10).bitAnd(7)), out))
          out.assign(select(is(PIECE.scarf), dye(STUFF, worn.shiftRight(10).add(3).bitAnd(7)), out))
          // Beer under its foam, or a white cup.
          out.assign(select(is(PIECE.glass), select(zone.greaterThan(1.5).or(has(17)), vec3(0.78, 0.74, 0.66), vec3(0.62, 0.3, 0.045)), out))
          return select(is(PIECE.head).or(is(PIECE.hair)), dye(HAIRS, worn.shiftRight(13).bitAnd(7)), out)
        })()
        const about = flat(vec4(tint, float(joints.w).add(select(has(18), HALL, 0))))
        const spot = attribute('uv', 'vec2')
        const texel = texture(map, spot)
        const found = finding(() => {
          const t = texel.toVar(), r = afar ? vec3(0) : texture(relief, spot).rgb.toVar(), tag = about.w.add(0.5).floor().toVar(), within = step(HALL, tag).toVar(), part = tag.sub(within.mul(HALL)).toVar()
          const at = (k: number) => select(part.equal(k), float(1), float(0))
          const wet = at(PIECE.wet), strand = at(PIECE.hair), phone = at(PIECE.phone).toVar(), glass = at(PIECE.glass).toVar()
          const hair = max(strand, at(PIECE.head).mul(t.a)).toVar()
          const skin = max(at(PIECE.body), at(PIECE.head)).mul(float(1).sub(t.a)).toVar()
          const cloth = saturate(float(1).sub(hair).sub(skin).sub(wet).sub(phone).sub(glass)).toVar()
          const colour = mix(t.rgb.mul(mix(vec3(1), about.rgb, max(cloth, hair))).mul(mix(1, 0.78, wet)), about.rgb, glass).toVar()

          // The way up and across the picture on this spot, out of how both change from point to point.
          const eye = normalize(cameraPosition.sub(positionWorld)).toVar(), sun = bake.sun
          // A strand is seen from both sides, its normals look to one.
          const shape = normalize(face).toVar()
          shape.mulAssign(select(strand.greaterThan(0.5).and(dot(shape, eye).lessThan(0)), -1, 1))
          // Less sky reaches what looks down: under the chin, the arms, the hem of a coat.
          const crease = (n: Node) => saturate(n.y.negate()).mul(-0.38).add(1).mul(mix(1, 0.62, wet))
          if (afar) return { colour, rough: mix(mix(float(0.75), 0.5, max(skin, hair)), 0.10, max(max(wet, phone), glass.mul(0.9))), slope: shape.xy, metal: shape.z, crease: crease(shape), glow: phone.mul(lit(t.rgb)).mul(0.5).add(lamps(colour, shape).mul(within)) }
          const beam = bake.sunColour.mul(bake.sunlit(positionWorld.add(shape.mul(0.05))).mul(SUN)).toVar()
          const px = dFdx(positionWorld), py = dFdy(positionWorld), ux = dFdx(spot), uy = dFdy(spot)
          const a = cross(py, shape).toVar(), b = cross(shape, px).toVar()
          const way = sign(dot(px, a))
          const across = a.mul(ux.x).add(b.mul(uy.x)).mul(way).toVar(), along = a.mul(ux.y).add(b.mul(uy.y)).mul(way).toVar()
          const long = sqrt(max(max(dot(across, across), dot(along, along)), 1e-20))
          const n = r.xy.mul(2).sub(1).mul(mix(1.15, 0.85, skin)).toVar()
          const normal = normalize(shape.mul(sqrt(max(float(1).sub(dot(n, n)), 0.2))).add(across.div(long).mul(n.x)).sub(along.div(long).mul(n.y))).toVar()
          // What looks away from the eye would shine like a mirror at its edge.
          normal.assign(normalize(normal.add(eye.mul(max(float(0.12).sub(dot(normal, eye)), 0)))))

          const facing = dot(shape, sun).toVar()
          // Light goes a little way into skin and comes out again beside, red the farthest: a warm hem where the shade begins.
          const reach = vec3(0.34, 0.12, 0.06)
          const soft = saturate(facing.add(reach).div(reach.add(1))).div(reach.add(1)).sub(saturate(facing)).max(0)
          const through = pow(saturate(dot(eye, sun.negate())), 3).mul(saturate(facing.negate().mul(1.5).add(0.6))).mul(float(1).sub(saturate(dot(shape, eye)))).mul(vec3(0.5, 0.12, 0.05))
          const flesh = soft.add(through).mul(skin)
          // Strands shine in a band across their run, one clear and one in their own colour.
          const run = normalize(along.sub(shape.mul(dot(along, shape)))).toVar(), half = normalize(eye.add(sun))
          const ring = (off: number, sharp: number) => { const d = dot(normalize(run.add(shape.mul(t.g.mul(0.5).add(off)))), half); return pow(max(float(1).sub(d.mul(d)), 0), sharp) }
          const sheen = vec3(ring(-0.12, 90).mul(0.10)).add(colour.mul(ring(0.08, 18).mul(0.55))).mul(saturate(facing.mul(0.8).add(0.25))).mul(hair)
          // Fibres stand up at the edge of wool and cotton.
          const fuzz = pow(float(1).sub(saturate(dot(shape, eye))), 4).mul(saturate(facing.add(0.35))).mul(0.22).mul(cloth)
          const glow = beam.mul(colour.mul(flesh.add(fuzz)).add(sheen)).add(phone.mul(lit(t.rgb)).mul(0.5)).add(lamps(colour, normal).mul(within))
          const rough = mix(mix(mix(float(0.92).sub(r.z.mul(0.55)), float(0.60).sub(r.z.mul(0.34)), skin), float(0.52).sub(r.z.mul(0.2)), hair), 0.10, max(max(wet, phone), glass.mul(0.9)))
          // The normal travels in the places of slope and metal; nobody here is made of metal.
          return { colour, rough, slope: normal.xy, metal: normal.z, crease: crease(normal), glow }
        })
        light.dress(m, { albedo: found.colour, rough: found.rough, normal: vec3(found.slope, found.metal), face, shine: 0.035, crease: found.crease, glow: found.glow })
        ;(m as any).maskNode = about.w.mod(HALL).sub(PIECE.hair).abs().greaterThan(0.5).or(texel.a.greaterThan(0.4))
        return m
      }
      const near = dress(false), far = dress(true)
      return kinds.map(() => [near, near, far, far])
    })
  }

  /** Nobody stands where a rider lands. */
  makeRoom(at: { x: number; z: number }) { this.crowd.makeRoom(at); this.over.makeRoom(at) }
  start(focus: { x: number; z: number }) { this.crowd.settle(focus); this.over.settle(focus); this.write(); this.write() }

  step(dt: number, clock: number, rider: Rider, focus: { x: number; z: number }, driving: Driving) {
    this.time += dt
    this.passed.value = dt * this.head.rate
    const cars = driving.traffic.cars.filter((c) => Math.abs(c.x - focus.x) < 170 && Math.abs(c.z - focus.z) < 170)
    // Neither a rider nor a car on the other street is in anybody's way.
    const far = { ...rider, x: 1e6, z: 1e6 }
    this.crowd.step(dt, clock, rider.at === 1 ? far : rider, focus, cars.filter((c) => !c.lane.up || !crossed(c.x, c.z)))
    this.over.step(dt, clock, rider.at === -1 ? far : rider, focus, [])
    this.write()
  }

  private write() {
    const { rows, floor, head, time } = this
    this.all.forEach((w, i) => {
      const o = i * 16, p = head.people[this.of[i]], v = this.walk[i], y = w.seat ? w.seat.high - (w.seat.stands ? 0 : p.seat * rows[o + 10]) : i >= this.crowd.walkers.length && crossed(w.x, w.z) ? deck.floor(w.x, w.z) : floor.at(w.x, w.z), jumped = Math.abs(rows[o] - w.x) + Math.abs(rows[o + 2] - w.z) > 2
      for (let k = 0; k < 4; k++) rows[o + 12 + k] = rows[o + k]
      rows[o + 8] = rows[o + 4]; rows[o + 9] = rows[o + 5]
      rows[o] = w.x; rows[o + 1] = jumped ? y : rows[o + 1] + (y - rows[o + 1]) * 0.35; rows[o + 2] = w.z; rows[o + 3] = w.heading
      // One round of the legs is two steps, as long as the size asks for.
      rows[o + 4] = (((w.walked / (p.paces[v] * p.periods[v] * rows[o + 10])) % 1) + v) * head.walk
      rows[o + 5] = w.rest < 0.01 ? 0 : w.rest > 0.99 ? 1 : w.rest
      const { kind, part } = gesture(w, time)
      // On a chair nobody carries a pack; whoever drinks holds a glass, one in three a cup. In a hall one stands in the light of its lamps.
      rows[o + 7] = w.seat ? this.worn[i] - (Math.floor(this.worn[i] / 128) % 2) * 128 + (kind === 'sip' ? 65536 + (w.seed < 0.1 ? 131072 : 0) : 0) + (w.seat.lit ? 262144 : 0) : this.worn[i]
      rows[o + 11] = (STAYS[w.phone && (!w.seat || w.seat.stands) ? 'type' : kind] + Math.min(part, 0.9999)) * head.stay
      if (jumped) { for (let k = 0; k < 4; k++) rows[o + 12 + k] = rows[o + k]; rows[o + 8] = rows[o + 4]; rows[o + 9] = rows[o + 5] }
    })
    this.herd.data.needsUpdate = true
  }

  /** What a bicycle can run into near a place. */
  posts(x: number, z: number, out: Pole[]) { for (const crowd of [this.crowd, this.over]) for (const w of crowd.walkers) if (Math.abs(w.x - x) < 6 && Math.abs(w.z - z) < 6) out.push({ x: w.x, z: w.z, r: 0.2, at: tier(w.x, w.z, crowd === this.over) }) }
  /** Whoever is out on the carriageway, for the cars. */
  crossing(): Rider[] { return this.crowd.walkers.filter((w) => w.doing === 'cross').map((w) => ({ x: w.x, z: w.z, heading: w.heading, speed: Math.hypot(w.vx, w.vz), at: tier(w.x, w.z) })) }
}

const ground = (city: City, floor: Floor, closed = (_x: number, _z: number) => false) => ({
  wall: (x: number, z: number) => city.field.wall(x, z), road: (x: number, z: number) => city.field.road(x, z),
  // Neither lawn nor water, nor behind a hedge.
  firm: (x: number, z: number) => { floor.at(x, z); return floor.tag !== 4 && floor.tag !== 6 && !closed(x, z) },
})
/** Where people wait or look about: at bus stops, stairs to the metro, terraces. */
function meeting(city: City, much: Lively): Place[] {
  const { stops, metro, terraces } = city.town
  return [
    ...stops.map(([x, z, a]) => ({ x: x - Math.cos(a) * 0.4, z: z - Math.sin(a) * 0.4, look: Math.atan2(Math.cos(a), -Math.sin(a)), room: Math.round(1 + 5 * much(x, z)) })),
    ...metro.map(([x, z, a]) => ({ x: x - Math.cos(a) * 3, z: z - Math.sin(a) * 3, look: a, room: Math.round(1 + 4 * much(x, z)) })),
    ...terraces.map(([x, z, a]) => ({ x: x + 2.5 * Math.cos(a), z: z + 2.5 * Math.sin(a), look: a, room: 2 })),
  ]
}
/** A big picture for many small things: the near sizes sharp, the far ones calm. */
function sheet(path: string, colour: boolean) {
  const map = hung(path)
  if (colour) map.colorSpace = THREE.SRGBColorSpace
  map.flipY = false
  map.generateMipmaps = true
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.anisotropy = 4
  return map
}
/** Of a telephone only the bright glass gives light. */
const lit = (c: Node) => c.mul(smoothstep(0.02, 0.2, c.g))
