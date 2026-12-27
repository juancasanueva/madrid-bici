/** Fountains that play: every drop flies its own arc over and over, worked out from the clock alone. */
import * as THREE from 'three/webgpu'
import { evening } from '../light/hour'
import { dice } from '../core/dice'
import type { Light } from '../look/lit'
import { SUN } from '../light/bake'
import { attribute, cameraPosition, cross, dot, exp, float, floor, fract, hash, length, max, min, mix, mrt, normalize, positionGeometry, sin, step, time, uv, varying, vec3, vec4 } from '../look/tsl'

type Point = [number, number, number]
/** From a to b, rising so many metres over the line between them; share: how much of the drops of a full jet it has; fine: in small drops, as they fall from a rim. */
export interface Jet { a: Point; b: Point; top: number; share?: number; fine?: boolean }
export interface Fountain { x: number; z: number; jets: Jet[] }
interface Great { name: string; x: number; z: number; turn: number }

/** How long a drop is in the air that rises so high. */
export const flight = (top: number) => Math.sqrt((8 * top) / 9.81)

/** Water that runs over an edge and falls: from rest it is a quarter of the height over the straight line, half way down in time. */
export const fall = (a: Point, b: Point, share = 1, fine = false): Jet => ({ a, b, top: (a[1] - b[1]) / 4, share, fine })

/** Rings of jets as they stand in the models: how many, from which ellipse to which, how high above the foot, how high they leap. */
const RINGS: Record<string, { n: number; from: [number, number]; to: [number, number]; up: number; top: number }> = {
  cibeles: { n: 10, from: [4.35, 6.3], to: [2.75, 4.45], up: 0.75, top: 1.75 },
  neptuno: { n: 12, from: [6.6, 6.6], to: [4.1, 4.1], up: 0.7, top: 2.1 },
}
/** Round basins as wide as this have a jet of their own. */
const WIDE = [5, 13]

export function fountains(ponds: [number, number][][], spots: Great[], foot: (x: number, z: number) => number): Fountain[] {
  const out: Fountain[] = []
  for (const s of spots) {
    const ring = RINGS[s.name]
    if (!ring) continue
    const y = foot(s.x, s.z) + ring.up, c = Math.cos(s.turn), n = Math.sin(s.turn)
    const at = (w: number, [rx, rz]: [number, number]): Point => { const x = Math.sin(w) * rx, z = Math.cos(w) * rz; return [s.x + x * c - z * n, y, s.z + x * n + z * c] }
    out.push({ x: s.x, z: s.z, jets: Array.from({ length: ring.n }, (_, i) => { const w = ((i + 0.5) / ring.n) * Math.PI * 2; return { a: at(w, ring.from), b: at(w, ring.to), top: ring.top } }) })
  }
  for (const pond of ponds) {
    const xs = pond.map((p) => p[0]), zs = pond.map((p) => p[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), wide = Math.max(...xs) - x0, deep = Math.max(...zs) - z0, x = x0 + wide / 2, z = z0 + deep / 2
    if (Math.min(wide, deep) < WIDE[0] || Math.max(wide, deep) > WIDE[1] || Math.min(wide, deep) / Math.max(wide, deep) < 0.8) continue
    if (out.some((f) => Math.hypot(f.x - x, f.z - z) < 20)) continue
    const y = foot(x, z) + 0.12, r = wide * 0.13
    out.push({ x, z, jets: [
      { a: [x, y, z], b: [x + 0.12, y, z], top: 1 + wide * 0.13 },
      ...Array.from({ length: 6 }, (_, i): Jet => { const c = Math.cos((i * Math.PI) / 3), s = Math.sin((i * Math.PI) / 3); return { a: [x + c * 0.15, y, z + s * 0.15], b: [x + c * r, y, z + s * r], top: 0.75 } }),
    ] })
  }
  return out
}

/** A shape without the faces that carry this mark. */
export function without(shape: THREE.BufferGeometry, mark: number) {
  const I = shape.index!.array, feel = shape.attributes.feel, keep: number[] = []
  for (let i = 0; i < I.length; i += 3) if (feel.getW(I[i]) !== mark) keep.push(I[i], I[i + 1], I[i + 2])
  const out = shape.clone()
  out.setIndex(keep)
  return out
}

/** Of every jet: drops on the way, drops that leap up where it falls, and the mist over that. */
const DROPS = [190, 40, 8]
const FAR = 170

export class Jets {
  readonly group = new THREE.Group()

  constructor(light: Light, private readonly made: Fountain[]) {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }), { bake } = light
    const a = attribute('start', 'vec4'), b = attribute('fall', 'vec4'), kind = attribute('kind', 'vec2'), seed = b.w, leaps = step(0.5, kind.x).mul(step(kind.x, 1.5)), mist = step(1.5, kind.x), fine = step(0.1, fract(kind.x)), flies = float(1).sub(leaps).sub(mist)
    // The pump breathes a little, every jet in its own time.
    const top = a.w.mul(sin(time.mul(2.3).add(kind.y.mul(9))).mul(0.025).add(sin(time.mul(5.1).add(kind.y.mul(31))).mul(0.015)).add(1))
    const lasts = mix(top.mul(8 / 9.81).sqrt(), 1.3, mist), life = time.div(lasts).add(seed), t = fract(life), own = seed.mul(8191).add(floor(life))
    const chance = (k: number) => hash(own.add(k * 977)), side = vec3(chance(1), chance(2), chance(3)).sub(0.5).mul(2)
    // Close together where it leaves the pipe, parted where it falls.
    const strays = side.mul(chance(4).mul(t).mul(t).mul(0.2).add(0.012)).mul(vec3(1, 0.5, 1))
    const on = mix(a.xyz, b.xyz, t).add(vec3(0, top.mul(4).mul(t).mul(t.oneMinus()), 0))
    const at = on.add(strays.mul(flies)).add(side.mul(vec3(0.16, 0.05, 0.16)).mul(mist)).add(vec3(0, t.mul(0.35).mul(mist), 0)).toVar()
    const speed = b.xyz.sub(a.xyz).add(vec3(0, top.mul(4).mul(t.mul(2).oneMinus()), 0)).div(lasts), eye = cameraPosition.sub(at), away = length(eye)
    // Never thinner than a point of the picture, but fainter then.
    const thick = mix(mix(0.019, 0.0085, fine), 0.013, leaps).mul(chance(5).mul(0.8).add(0.6)), wide = max(thick, away.mul(0.0014))
    const upright = vec3(0, 1, 0), way = normalize(mix(speed, upright, mist)), across = normalize(cross(way, eye)), puff = chance(6).mul(0.12).add(0.16).mul(t.mul(1.4).add(0.6))
    m.positionNode = at.add(across.mul(positionGeometry.x).mul(mix(wide.mul(2), puff.mul(2), mist))).add(way.mul(positionGeometry.y).mul(mix(max(length(speed).mul(mix(0.034, 0.016, fine)), wide.mul(2)), puff.mul(1.6), mist)))
    // White against the light, with a glint now and then.
    const toSun = max(dot(normalize(eye).negate(), bake.sun), 0), glint = step(0.95, chance(7)).mul(1.6).mul(flies)
    const sun = bake.sunColour.mul(bake.sunlit(at, 0.5)).mul(SUN).mul(toSun.pow(6).mul(0.8).add(0.5).add(glint))
    const d = uv().sub(0.5).length().mul(2), thin = varying(min(thick.div(wide), 1).mul(0.95).mul(mist.oneMinus()).add(mist.mul(t.oneMinus()).mul(min(t.mul(8), 1)).mul(0.16)))
    m.colorNode = vec4(varying(bake.skyColour.mul(0.6).add(sun).add(vec3(0.5, 0.49, 0.44).mul(evening))), thin.mul(exp(d.mul(d).mul(-2.4)).sub(0.09).max(0)))
    // Leaves the motion of what is behind as it is.
    m.mrtNode = mrt({ velocity: vec4(0) })
    this.group.name = 'jets'
    for (const f of made) this.group.add(this.mesh(f, m))
  }

  private mesh({ jets }: Fountain, material: THREE.Material) {
    const r = dice(41), many = jets.map(({ share = 1, fine }, j) => DROPS.map((d, own) => (own === 2 && fine ? Number(j % 4 === 0) : Math.round(d * share)))), n = many.flat().reduce((a, b) => a + b, 0), from = new Float32Array(n * 4), to = new Float32Array(n * 4), kind = new Float32Array(n * 2), g = new THREE.InstancedBufferGeometry(), plane = new THREE.PlaneGeometry(1, 1), box = new THREE.Box3()
    let k = 0
    jets.forEach(({ a, b, top, fine }, j) => {
      many[j].forEach((count, own) => {
        for (let i = 0; i < count; i++, k++) {
          const w = r.range(0, Math.PI * 2), out = r.range(0.05, 0.32)
          // What leaps up starts where the jet comes down.
          from.set(own ? [...b, r.range(0.05, 0.22)] : [...a, top], k * 4)
          to.set([own === 1 ? b[0] + Math.cos(w) * out : b[0], b[1], own === 1 ? b[2] + Math.sin(w) * out : b[2], own ? r.range(0, 1) : (i + r.range(0, 1)) / count], k * 4)
          kind.set([own + (fine ? 0.25 : 0), j / jets.length], k * 2)
        }
      })
      for (const p of [a, b]) box.expandByPoint(new THREE.Vector3(...p)).expandByPoint(new THREE.Vector3(p[0], p[1] + top + 0.3, p[2]))
    })
    g.index = plane.index
    g.attributes.position = plane.attributes.position
    g.attributes.uv = plane.attributes.uv
    g.setAttribute('start', new THREE.InstancedBufferAttribute(from, 4)).setAttribute('fall', new THREE.InstancedBufferAttribute(to, 4)).setAttribute('kind', new THREE.InstancedBufferAttribute(kind, 2))
    g.instanceCount = n
    g.boundingSphere = box.expandByScalar(0.6).getBoundingSphere(new THREE.Sphere())
    const mesh = new THREE.Mesh(g, material)
    mesh.matrixAutoUpdate = false
    return mesh
  }

  /** Only what is near is drawn. */
  update(eye: { x: number; z: number }) { this.group.children.forEach((c, i) => (c.visible = Math.hypot(this.made[i].x - eye.x, this.made[i].z - eye.z) < FAR)) }
}
