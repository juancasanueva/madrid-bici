/**
 * Leaves in the air: they let go of the crowns around the rider, seesaw down with the gusts, lie for a while and are
 * stirred up again by wheels. A compute pass moves them; nobody but the graphics card knows where each one is.
 * With them goes the fine dust that shows against the sun.
 */
import * as THREE from 'three/webgpu'
import type { Light } from '../look/lit'
import type { Step } from '../look/ease'
import { bend, S } from '../look/surfaces'
import {
  Fn, If, Loop, cameraPosition, cos, dot, exp, float, floor, finding, flat, fract, frontFacing, hash, instanceIndex, int, max, mix, mod, normalize, positionGeometry, positionPrevious, positionWorld, pow,
  saturate, sin, smoothstep, step, storage, texture, time, uniform, uniformArray, uv, varying, vec2, vec3, vec4, cameraViewMatrix, type Node,
} from '../look/tsl'
import type { Rider } from './traffic'
import type { Crown } from './trees'

const COUNT = 1300, CROWNS = 28, STIR = 6, REACH = 46, DUST = 900

/** The nearest crowns that have leaves to lose. */
export function shedding(crowns: Crown[], at: { x: number; z: number }, reach: number, most: number): Crown[] {
  const far = (c: Crown) => Math.hypot(c.x - at.x, c.z - at.z)
  return crowns.filter((c) => !c.evergreen && Math.abs(c.x - at.x) < reach && Math.abs(c.z - at.z) < reach && far(c) < reach).sort((a, b) => far(a) - far(b)).slice(0, most)
}

export interface Stir { x: number; z: number; vx: number; vz: number; wide: number }
/** Whatever rolls fast enough to take leaves along: the bicycle and the nearest moving cars, by their back ends. */
export function stirring(rider: Rider | null, at: { x: number; z: number }, cars: { x: number; z: number; heading: number; v: number; long: number }[], most: number): Stir[] {
  const back = (o: { x: number; z: number; heading: number }, v: number, behind: number, wide: number): Stir => {
    const fx = Math.sin(o.heading), fz = -Math.cos(o.heading)
    return { x: o.x - fx * behind, z: o.z - fz * behind, vx: fx * v, vz: fz * v, wide }
  }
  const far = (c: { x: number; z: number }) => Math.hypot(c.x - at.x, c.z - at.z)
  const near = cars.filter((c) => c.v > 2 && far(c) < REACH).sort((a, b) => far(a) - far(b)).map((c) => back(c, c.v, c.long / 2, 1.5))
  return [...(rider && rider.speed > 2 ? [back(rider, rider.speed, 0.5, 0.6)] : []), ...near].slice(0, most)
}

/** The wind over the city: x and z of the way it blows, and how strongly at this place just now, 0 to 1. */
export const wind = (at: Node, now: Node) => {
  const turn = sin(now.mul(0.043)).mul(0.7).add(0.5)
  const way = vec2(cos(turn), sin(turn))
  const run = dot(at, way)
  const gust = saturate(sin(now.mul(0.42).sub(run.mul(0.055))).mul(0.42).add(sin(now.mul(1.13).sub(run.mul(0.12)).add(at.y.mul(0.05))).mul(0.2)).add(0.42))
  return { way, gust: gust.mul(gust) }
}

export class Leaves {
  readonly group = new THREE.Group()
  private readonly leaves: THREE.Mesh
  private readonly dust: THREE.Mesh
  private readonly move: any
  /** Place and turn of each leaf, to look at from outside. */
  readonly places: THREE.StorageBufferAttribute
  private readonly crowns = uniformArray(Array.from({ length: CROWNS }, () => new THREE.Vector4()), 'vec4')
  /** Foot of the trunk, lowest limb and top over it. */
  private readonly trunks = uniformArray(Array.from({ length: CROWNS }, () => new THREE.Vector4()), 'vec4')
  private readonly stirs = uniformArray(Array.from({ length: STIR }, () => new THREE.Vector4()), 'vec4')
  private readonly widths = uniformArray(Array.from({ length: STIR }, () => new THREE.Vector4()), 'vec4')
  private readonly many = uniform(0)
  private readonly stirred = uniform(0)
  private readonly dt = uniform(0)
  private readonly now = uniform(0)
  private readonly here = uniform(new THREE.Vector2(1e6, 1e6))
  /** 1 where the air has to be filled at once: at the start and after a jump to another place. */
  private readonly fill = uniform(1)
  private looked = 1

  constructor(private readonly trees: Crown[], light: Light) {
    const { bake } = light
    const buffer = () => new THREE.StorageBufferAttribute(new Float32Array(COUNT * 4), 4)
    // place and turn; way and time left to lie; age, size, height over the ground
    const a = buffer(), b = buffer(), c = buffer()
    this.places = a
    const A = storage(a, 'vec4', COUNT), B = storage(b, 'vec4', COUNT), C = storage(c, 'vec4', COUNT)
    const { crowns, trunks, stirs, widths, many, stirred, dt, now, here, fill } = this
    const ground = (xz: Node) => bake.ground(xz).add(step(bake.distances(xz).x, 0).mul(0.13))

    this.move = Fn(() => {
      const me = instanceIndex
      const p = A.element(me).toVar(), v = B.element(me).toVar(), more = C.element(me).toVar()
      const own = hash(me), dice = (n: number) => hash(me.add(int(floor(now.mul(977)).mod(65536)).mul(31)).add(n * 7919))
      const away = p.xz.sub(here).length()
      more.x.addAssign(dt)
      // One in eight does not come from a tree: the wind has it off the ground somewhere near.
      const loose = step(own, 0.13)
      If(away.greaterThan(REACH + 6).or(more.x.greaterThan(0).and(more.y.lessThanEqual(0))).or(fill.greaterThan(0.5)), () => {
        more.y.assign(0)
        If(more.x.greaterThan(0).or(fill.greaterThan(0.5)), () => {
          const turn = dice(1).mul(6.2832), out = dice(2).sqrt()
          const spot = vec2(cos(turn), sin(turn))
          If(loose.greaterThan(0.5), () => {
            const xz = here.add(spot.mul(out.mul(26).add(2))).toVar()
            // Most lie in the way of whatever comes rolling, to be stirred up by it.
            If(stirred.greaterThan(0.5).and(dice(11).lessThan(0.75)), () => {
              const s = stirs.element(int(dice(12).pow(2).mul(stirred)).min(int(stirred).sub(1))), way = s.zw.div(s.zw.length().max(0.01))
              xz.assign(s.xy.add(way.mul(dice(13).mul(16).add(3))).add(vec2(way.y.negate(), way.x).mul(dice(14).sub(0.5).mul(1.9))))
            })
            // Only where leaves lie, and never inside a house.
            If(bake.marks.sample(bake.spread(xz)).level(0).b.greaterThan(dice(3).mul(0.6).add(0.03)).and(bake.distances(xz).y.greaterThan(0.4)), () => {
              p.assign(vec4(xz.x, ground(xz).add(0.02), xz.y, dice(4).mul(50)))
              v.assign(vec4(0, 0, 0, dice(5).mul(3).add(1.5)))
              more.assign(vec4(0.001, mix(0.07, 0.12, dice(6)), 0, 0))
            }).Else(() => { more.x.assign(dice(7).negate()) })
          }).ElseIf(many.greaterThan(0.5), () => {
            const n = int(dice(3).mul(many)).min(int(many).sub(1))
            const crown = crowns.element(n), trunk = trunks.element(n)
            const xz = crown.xy.add(spot.mul(out).mul(crown.w.mul(0.9)))
            const low = trunk.x.add(trunk.y), high = trunk.x.add(mix(trunk.y, trunk.z, 0.62))
            p.assign(vec4(xz.x, mix(mix(low, high, dice(4)), mix(trunk.x.add(0.3), high, dice(5)), fill), xz.y, dice(6).mul(50)))
            v.assign(vec4(0))
            more.assign(vec4(0.001, mix(0.075, 0.15, dice(8)), 0, 0))
          }).Else(() => { more.x.assign(dice(7).mul(-2)) })
        })
      }).Else(() => {
        const floor_ = ground(p.xz).add(0.012).add(own.mul(0.01)).toVar()
        const air = wind(p.xz, now)
        // Wheels take leaves along, up and to the sides.
        const push = vec3(0).toVar()
        Loop(STIR, ({ i }: any) => {
          const s = stirs.element(i), r = widths.element(i).x
          const off = p.xz.sub(s.xy), fast = s.zw.length().max(0.01), way = s.zw.div(fast)
          const behind = dot(off, way).negate(), side = off.sub(way.mul(dot(off, way)))
          const near = step(float(i).add(0.5), stirred).mul(exp(side.length().div(r).pow(2).negate())).mul(smoothstep(-0.4, 0.1, behind)).mul(smoothstep(3.2, 0.3, behind)).mul(smoothstep(1.8, 0.2, p.y.sub(floor_)))
          const lift = fast.mul(0.34).mul(near)
          push.addAssign(vec3(way.x.mul(lift).add(side.x.mul(near).mul(1.8)), lift.mul(mix(0.5, 1.15, own)), way.y.mul(lift).add(side.y.mul(near).mul(1.8))))
        })
        const kicked = push.length()
        If(p.y.lessThanEqual(floor_.add(0.004)).and(kicked.lessThan(0.35)), () => {
          // Down on the ground: a strong gust drags it on, or it stays until its time is over.
          v.w.assign(v.w.sub(dt))
          const drag = smoothstep(0.55, 0.95, air.gust).mul(step(0.45, fract(own.mul(13.7))))
          v.xyz.assign(vec3(air.way.x, 0, air.way.y).mul(drag.mul(own.add(0.8))))
          p.xz.addAssign(v.xz.mul(dt))
          p.y.assign(ground(p.xz).add(0.012).add(own.mul(0.01)))
          p.w.addAssign(drag.mul(dt).mul(3))
          more.z.assign(0)
          If(v.w.lessThan(0), () => {
            // Gone little by little, then back up into a crown.
            more.y.subAssign(dt.mul(0.09))
            If(more.y.lessThanEqual(0), () => { more.x.assign(dice(9).mul(-3)) })
          })
        }).Else(() => {
          const quick = fract(own.mul(91.7)).mul(0.9).add(0.75)
          const swing = p.w
          const sail = vec2(cos(own.mul(40)), sin(own.mul(40))).mul(cos(swing)).mul(0.95)
          const aim = vec3(air.way.x.mul(air.gust.mul(2.9).add(0.25)).add(sail.x), quick.negate().add(abs1(sin(swing)).mul(0.5)).add(air.gust.mul(0.35)), air.way.y.mul(air.gust.mul(2.9).add(0.25)).add(sail.y))
          v.xyz.addAssign(aim.sub(v.xyz).mul(saturate(dt.mul(2.2))))
          v.xyz.addAssign(push.mul(saturate(dt.mul(9))))
          // Along a wall, not through it.
          const wall = bake.distances(p.xz).y
          v.xz.mulAssign(mix(0.2, 1, smoothstep(0.1, 0.6, wall)))
          p.xyz.addAssign(v.xyz.mul(dt))
          p.w.addAssign(dt.mul(quick.mul(1.6).add(air.gust.mul(3)).add(kicked)))
          If(p.y.lessThan(floor_), () => {
            p.y.assign(floor_)
            v.w.assign(max(v.w, dice(10).mul(8).add(2.5)))
          })
          more.z.assign(p.y.sub(floor_))
        })
      })
      A.element(me).assign(p); B.element(me).assign(v); C.element(me).assign(more)
    })().compute(COUNT)

    this.leaves = new THREE.Mesh(blade(), this.paint(light, a, b, c))
    this.dust = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), motes(light))
    this.leaves.count = COUNT
    this.dust.count = DUST
    this.leaves.name = 'falling leaves'
    this.dust.name = 'dust'
    this.leaves.receiveShadow = true
    for (const m of [this.leaves, this.dust]) { m.frustumCulled = false; m.matrixAutoUpdate = false; this.group.add(m) }
  }

  private paint(light: Light, a: THREE.StorageBufferAttribute, b: THREE.StorageBufferAttribute, c: THREE.StorageBufferAttribute) {
    const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide })
    const p = storage(a, 'vec4', COUNT).toReadOnly().element(instanceIndex), v = storage(b, 'vec4', COUNT).toReadOnly().element(instanceIndex), more = storage(c, 'vec4', COUNT).toReadOnly().element(instanceIndex)
    const own = hash(instanceIndex), kind = flat(hash(instanceIndex.add(4099)))
    /** Seesawing in the air, flat on the ground. */
    const turned = (q: Node) => {
      const air = smoothstep(0, 0.3, more.z), i = sin(p.w).mul(1.25).mul(air), j = cos(p.w.mul(0.73).add(own.mul(9))).mul(1.05).mul(air), k = own.mul(40).add(p.w.mul(0.35))
      const x = vec3(q.x, q.y.mul(cos(i)).sub(q.z.mul(sin(i))), q.y.mul(sin(i)).add(q.z.mul(cos(i))))
      const z = vec3(x.x.mul(cos(j)).sub(x.y.mul(sin(j))), x.x.mul(sin(j)).add(x.y.mul(cos(j))), x.z)
      return vec3(z.x.mul(cos(k)).sub(z.z.mul(sin(k))), z.y, z.x.mul(sin(k)).add(z.z.mul(cos(k))))
    }
    m.positionNode = Fn(() => {
      const size = more.y.mul(smoothstep(0, 0.7, more.x))
      const at = turned(positionGeometry.mul(size)).add(p.xyz).toVar()
      positionPrevious.assign(at.sub(v.xyz.mul(this.dt)))
      return at
    })()
    const up = normalize(varying(turned(vec3(0, 1, 0))))
    const face = up.mul(frontFacing.select(1, -1))
    const which = floor(kind.mul(13.99)), spot = vec2(mod(which, 4), floor(which.div(4))).add(uv()).div(4)
    const leaf = texture(light.look.colour, spot).depth(S.fallen)
    m.maskNode = leaf.a.greaterThan(0.45)
    const f = finding(() => {
      const age = fract(kind.mul(57.3))
      const colour = leaf.rgb.mul(mix(vec3(0.62, 0.47, 0.3), vec3(1.05, 0.9, 0.62), age))
      const way = normalize(positionWorld.sub(cameraPosition))
      const through = pow(saturate(dot(way, light.bake.sun).mul(0.5).add(0.5)), 2)
      return { colour, rough: float(0.6), glow: colour.mul(vec3(1.5, 1.2, 0.6)).mul(through).mul(light.bake.sunlit(positionWorld, 1)).mul(1.5) }
    })
    return light.dress(m, { albedo: f.colour, rough: f.rough, normal: bend(face, uv().sub(0.5).mul(0.5)), face, glow: f.glow, shine: 0.04 })
  }

  /** As many as the machine can take. */
  ease(step: Step) {
    this.leaves.count = Math.round(COUNT * step.leaves)
    this.dust.visible = step.shafts
  }

  update(renderer: THREE.WebGPURenderer, dt: number, clock: number, at: { x: number; z: number }, rider: Rider | null, cars: Parameters<typeof stirring>[2]) {
    const jumped = Math.hypot(at.x - this.here.value.x, at.z - this.here.value.y) > 30
    this.here.value.set(at.x, at.z)
    this.fill.value = jumped ? 1 : 0
    this.dt.value = dt
    this.now.value = clock
    if ((this.looked += dt) > 0.5 || jumped) {
      this.looked = 0
      const found = shedding(this.trees, at, REACH, CROWNS)
      this.many.value = found.length
      found.forEach((c, i) => {
        ;(this.crowns.array[i] as THREE.Vector4).set(c.x, c.z, 0, c.r)
        ;(this.trunks.array[i] as THREE.Vector4).set(c.y - (c.high + c.clear) / 2, c.clear, c.high, 0)
      })
    }
    const stirs = stirring(rider, at, cars, STIR)
    this.stirred.value = stirs.length
    stirs.forEach((s, i) => { (this.stirs.array[i] as THREE.Vector4).set(s.x, s.z, s.vx, s.vz); (this.widths.array[i] as THREE.Vector4).x = s.wide })
    renderer.compute(this.move)
  }
}
const abs1 = (n: Node) => max(n, n.negate())

/** A leaf bent a little along its middle and at the tip, lying flat. */
function blade() {
  const g = new THREE.PlaneGeometry(1, 1, 2, 2).rotateX(-Math.PI / 2), p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, Math.abs(p.getX(i)) * 0.32 + Math.max(-p.getZ(i), 0) ** 2 * 0.4)
  return g
}

/** Specks that drift in a box round the eye and light up against the sun. */
function motes(light: Light) {
  const m = new THREE.MeshBasicNodeMaterial()
  m.transparent = true
  m.depthWrite = false
  m.blending = THREE.AdditiveBlending
  const box = 11, h = (n: number) => hash(instanceIndex.add(n * 5077))
  const free = vec3(h(1), h(2), h(3)).mul(box).add(vec3(time.mul(0.23), time.mul(-0.05), time.mul(0.16))).add(vec3(sin(time.mul(0.6).add(h(4).mul(40))), sin(time.mul(0.43).add(h(5).mul(40))), cos(time.mul(0.52).add(h(6).mul(40)))).mul(0.22))
  const at = mod(free.sub(cameraPosition), box).sub(box / 2).toVar()
  const far = at.length()
  const right = vec3(cameraViewMatrix.element(0).x, cameraViewMatrix.element(1).x, cameraViewMatrix.element(2).x), up = vec3(cameraViewMatrix.element(0).y, cameraViewMatrix.element(1).y, cameraViewMatrix.element(2).y)
  const size = max(h(7).mul(0.004).add(0.002), far.mul(0.0011))
  m.positionNode = at.add(cameraPosition).add(right.mul(positionGeometry.x).add(up.mul(positionGeometry.y)).mul(size))
  const bright = varying(pow(saturate(dot(normalize(at), light.bake.sun)), 5).mul(1.4).add(0.03).mul(smoothstep(box / 2, box / 4, far)).mul(smoothstep(0.35, 1, far)).mul(light.bake.shaded(at.add(cameraPosition))).mul(h(8).mul(0.8).add(0.2)))
  m.colorNode = vec4(vec3(1, 0.82, 0.58).mul(bright).mul(smoothstep(0.5, 0.1, uv().sub(0.5).length())), 1)
  return m
}
