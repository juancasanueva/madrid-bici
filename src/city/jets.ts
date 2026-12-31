/** Fountains that play: every drop flies its own arc over and over, worked out from the clock alone. */
import * as THREE from 'three/webgpu'
import { evening } from '../light/hour'
import { dice } from '../core/dice'
import type { Light } from '../look/lit'
import { small } from '../core/small'
import { noise } from '../look/noise'
import { SUN } from '../light/bake'
import { attribute, cameraPosition, cross, dot, exp, float, floor, fract, hash, length, max, min, mix, mrt, normalize, positionGeometry, positionWorld, sin, smoothstep, step, time, uv, varying, vec2, vec3, vec4, type Node } from '../look/tsl'

type Point = [number, number, number]
/** From a to b, rising so many metres over the line between them; share: how much of the drops of a full jet it has; fine: in small drops, as they fall from a rim; wide: spread so many metres, square to its way. */
export interface Jet { a: Point; b: Point; top: number; share?: number; fine?: boolean; wide?: number }
/** Water that runs over a round lip in a thin sheet: from a radius and a height to where it comes down. */
export interface Sheet { r: number; y: number; to: number; foot: number }
/** The same along a line on the ground: over a straight edge, or a bent one. */
export interface Curtain { line: [number, number][]; y: number; foot: number }
export interface Fountain { x: number; z: number; jets: Jet[]; sheets?: Sheet[]; curtains?: Curtain[] }

/** How long a drop is in the air that rises so high. */
export const flight = (top: number) => Math.sqrt((8 * top) / 9.81)

/** Water that runs over an edge and falls: from rest it is a quarter of the height over the straight line, half way down in time. */
export const fall = (a: Point, b: Point, share = 1, fine = false): Jet => ({ a, b, top: (a[1] - b[1]) / 4, share, fine })

/** Round basins as wide as this have a jet of their own. */
const WIDE = [5, 13]

export function fountains(ponds: [number, number][][], foot: (x: number, z: number) => number): Fountain[] {
  const out: Fountain[] = []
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

/** Of every jet: drops on the way, drops that leap up where it falls, and the mist over that. */
const DROPS = [190, 40, 8]
/** How far off a fountain is seen, metres, and one whose water hardly rises over its basin. */
const FAR = 170, LOW = { rise: 0.8, far: 80 }
export const seen = (f: Fountain) => (f.sheets || f.curtains || f.jets.some(({ a, b, top }) => Math.max(a[1], b[1]) + top - Math.min(a[1], b[1]) > LOW.rise) ? FAR : LOW.far)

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
    // The sheets: threads that run down them, close together at the lip, torn apart where they arrive; in the evening the lamps under them shine through.
    const flow = attribute('flow', 'vec3'), down = flow.y, run = down.mul(flow.z).sub(time)
    const body = noise(vec2(flow.x.mul(1024), run.mul(2.1))).mul(0.5).add(noise(vec2(flow.x.mul(2816), run.mul(3.7).add(40))).mul(0.5)), torn = down.mul(0.17).add(0.36)
    const lit = (tone: Node) => bake.skyColour.mul(0.55).add(bake.sunColour.mul(bake.sunlit(positionWorld, 0.5)).mul(SUN * 0.5)).add(tone.mul(down.mul(1.1).add(0.35)).mul(evening))
    const film = (tone: Node) => {
      const film = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide })
      film.colorNode = vec4(lit(tone), smoothstep(torn, torn.add(0.34), body).mul(down.mul(-0.12).add(0.6)).add(0.06))
      film.mrtNode = mrt({ velocity: vec4(0) })
      return film
    }
    // Over a long edge the lamps are blue.
    const white = film(vec3(0.5, 0.68, 0.92)), blue = film(vec3(0.03, 0.42, 1.15))
    for (const f of made) { const drops = this.mesh(f, m); if (f.sheets || f.curtains) drops.add(this.sheet(f, f.curtains ? blue : white)); this.group.add(drops) }
  }

  private mesh({ jets }: Fountain, material: THREE.Material) {
    const r = dice(41), many = jets.map(({ share = 1, fine }, j) => DROPS.map((d, own) => (own === 2 && fine ? Number(j % 4 === 0) : Math.round(d * share)))), n = many.flat().reduce((a, b) => a + b, 0), from = new Float32Array(n * 4), to = new Float32Array(n * 4), kind = new Float32Array(n * 2), g = new THREE.InstancedBufferGeometry(), plane = new THREE.PlaneGeometry(1, 1), box = new THREE.Box3()
    let k = 0
    jets.forEach(({ a, b, top, fine, wide = 0 }, j) => {
      const long = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, sx = (-(b[2] - a[2]) / long) * wide, sz = ((b[0] - a[0]) / long) * wide
      many[j].forEach((count, own) => {
        for (let i = 0; i < count; i++, k++) {
          const w = r.range(0, Math.PI * 2), out = r.range(0.05, 0.32), aside = wide ? r.range(-0.5, 0.5) : 0, x = sx * aside, z = sz * aside
          // What leaps up starts where the jet comes down.
          from.set(own ? [b[0] + x, b[1], b[2] + z, r.range(0.05, 0.22)] : [a[0] + x, a[1], a[2] + z, top], k * 4)
          to.set([b[0] + x + (own === 1 ? Math.cos(w) * out : 0), b[1], b[2] + z + (own === 1 ? Math.sin(w) * out : 0), own ? r.range(0, 1) : (i + r.range(0, 1)) / count], k * 4)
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

  private sheet({ x, z, sheets = [], curtains = [] }: Fountain, material: THREE.Material) {
    const at: number[] = [], flow: number[] = [], idx: number[] = [], n = small ? 64 : 128, rows = 6
    for (const { r, y, to, foot } of sheets) {
      const first = at.length / 3, lasts = Math.sqrt((2 * (y - foot)) / 9.81)
      for (let i = 0; i <= n; i++) for (let k = 0; k <= rows; k++) { const a = (i / n) * Math.PI * 2, t = k / rows, q = r + (to - r) * t; at.push(x + Math.cos(a) * q, y - (y - foot) * t * t, z + Math.sin(a) * q); flow.push(i / n, t, lasts) }
      for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) { const a = first + i * (rows + 1) + k, b = a + rows + 1; idx.push(a, b, b + 1, a, b + 1, a + 1) }
    }
    for (const { line, y, foot } of curtains) {
      const first = at.length / 3, lasts = Math.sqrt((2 * (y - foot)) / 9.81); let along = 0
      // As many threads to the metre as run over a round lip two metres wide.
      line.forEach(([a, b], i) => { if (i) along += Math.hypot(a - line[i - 1][0], b - line[i - 1][1]); for (let k = 0; k <= rows; k++) { const t = k / rows; at.push(a, y - (y - foot) * t * t, b); flow.push(along / 12, t, lasts) } })
      for (let i = 0; i + 1 < line.length; i++) for (let k = 0; k < rows; k++) { const a = first + i * (rows + 1) + k, b = a + rows + 1; idx.push(a, b, b + 1, a, b + 1, a + 1) }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)).setAttribute('flow', new THREE.Float32BufferAttribute(flow, 3)).setIndex(idx)
    const mesh = new THREE.Mesh(g, material)
    mesh.matrixAutoUpdate = false
    return mesh
  }

  /** Only what is near is drawn. */
  update(eye: { x: number; z: number }) { this.group.children.forEach((c, i) => (c.visible = Math.hypot(this.made[i].x - eye.x, this.made[i].z - eye.z) < seen(this.made[i]))) }
}
