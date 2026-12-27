/** Sprigs that stand out of the clipped green about the rider, so that no hedge ends in a line drawn with a ruler. */
import * as THREE from 'three/webgpu'
import { dice } from '../core/dice'
import type { Light } from '../look/lit'
import { attribute, cameraPosition, cross, deltaTime, finding, float, Fn, mix, normalize, positionGeometry, positionPrevious, positionWorld, saturate, sin, smoothstep, time, varying, vec3, dot, type Node } from '../look/tsl'
import type { Shape } from './shape'

/** Side of a plot in metres, how many lie about the rider each way, and the most sprigs one of them holds. */
export const PLOT = 5, AROUND = 3
const REACH = PLOT * ((AROUND - 1) / 2)

/** The faces of the green by plot, nine numbers for the corners of each and one for what grows there. */
export interface Faces { plots: Map<string, Float32Array>; kinds: Kind[] }
interface Kind { tone: number[]; fresh: number; needles: number }
const SIZE = 10

/** Sorts the faces of what is clipped into plots. */
export function sorted(shapes: Shape[]): Faces {
  const plots = new Map<string, number[]>(), kinds: Kind[] = [], known = new Map<string, number>()
  for (const { pos, tone, feel, idx } of shapes) for (let i = 0; i < idx.length; i += 3) {
    const three = [idx[i], idx[i + 1], idx[i + 2]], [x, z] = [0, 2].map((k) => (pos[three[0] * 3 + k] + pos[three[1] * 3 + k] + pos[three[2] * 3 + k]) / 3), a = three[0]
    const key = `${Math.floor(x / PLOT)},${Math.floor(z / PLOT)}`, kind = [tone[a * 3], tone[a * 3 + 1], tone[a * 3 + 2], feel[a * 4], feel[a * 4 + 1]], name = kind.join()
    if (!known.has(name)) { known.set(name, kinds.length); kinds.push({ tone: kind.slice(0, 3), fresh: kind[3], needles: kind[4] }) }
    let all = plots.get(key)
    if (!all) plots.set(key, all = [])
    for (const v of three) all.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2])
    all.push(known.get(name)!)
  }
  return { plots: new Map([...plots].map(([key, all]) => [key, Float32Array.from(all)])), kinds }
}
export interface Sprig { at: number[]; out: number[]; kind: number; chance: number }
/** What stands out of the faces of a plot, so many to a square metre, the same every time. */
export function sprouting(faces: Float32Array, dense: number, most: number, seed = 1): Sprig[] {
  const r = dice(seed >>> 0), out: Sprig[] = []
  let whole = 0
  const each = Array.from({ length: faces.length / SIZE }, (_, k) => {
    const [ax, ay, az, bx, by, bz, cx, cy, cz, kind] = faces.subarray(k * SIZE, (k + 1) * SIZE), ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], twice = Math.hypot(...n) || 1
    whole += twice / 2
    return { from: [ax, ay, az], u: [ux, uy, uz], v: [vx, vy, vz], n: n.map((c) => c / twice), wide: twice / 2, kind }
  })
  // A plot with more green than it may hold has it thinner everywhere.
  const share = Math.min(dense, most / Math.max(whole, 0.01))
  let owed = 0
  for (const f of each) for (owed += f.wide * share; owed >= 1 && out.length < most; owed--) {
    let p = r.next(), q = r.next()
    if (p + q > 1) { p = 1 - p; q = 1 - q }
    out.push({ at: f.from.map((c, k) => c + f.u[k] * p + f.v[k] * q), out: f.n, kind: f.kind, chance: r.next() })
  }
  return out
}

/** A shoot of a few centimetres with leaves in pairs, up along y. */
function shoot(pairs: number) {
  const pos: number[] = [], nor: number[] = [], idx: number[] = []
  const leaf = (y: number, a: number, long: number, wide: number, rise: number) => {
    const c = Math.cos(a), s = Math.sin(a), first = pos.length / 3, tip = [c * long, y + rise * long, s * long], mid = [c * long * 0.5, y + rise * long * 0.62, s * long * 0.5]
    for (const [x, h, z] of [[0, y, 0], [mid[0] - s * wide, mid[1] + wide * 0.35, mid[2] + c * wide], [mid[0] + s * wide, mid[1] + wide * 0.35, mid[2] - c * wide], tip]) { pos.push(x, h, z); nor.push(-c * rise * 0.8, 1, -s * rise * 0.8) }
    idx.push(first, first + 1, first + 2, first + 1, first + 3, first + 2)
  }
  for (let k = 0; k < pairs; k++) for (const side of [0, Math.PI]) leaf(0.008 + (k / pairs) * 0.05, k * 1.57 + side + 0.3, 0.031 - k * 0.003, 0.0085 - k * 0.0008, 0.45 + k * 0.3)
  leaf(0.052, 1, 0.02, 0.005, 2.2)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3))
  g.setIndex(idx)
  return g
}

export class Sprigs {
  readonly group = new THREE.Group()
  private readonly plots: { key: string; mesh: THREE.Mesh; lists: Record<'place' | 'way' | 'tint', THREE.InstancedBufferAttribute> }[] = []
  private readonly faces: Faces

  constructor(shapes: Shape[], light: Light, private readonly dense: number, private readonly most: number) {
    this.group.name = 'sprigs'
    this.faces = sorted(shapes)
    if (!this.faces.plots.size) return
    const shape = shoot(3), material = sprouted(light)
    for (let n = 0; n < AROUND * AROUND; n++) {
      const list = () => new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4), lists = { place: list(), way: list(), tint: list() }, g = new THREE.InstancedBufferGeometry()
      g.index = shape.index
      for (const name of ['position', 'normal']) g.setAttribute(name, shape.attributes[name])
      for (const [name, l] of Object.entries(lists)) g.setAttribute(name, l)
      g.instanceCount = 0
      const mesh = new THREE.Mesh(g, material)
      mesh.matrixAutoUpdate = false
      mesh.visible = false
      this.group.add(mesh)
      this.plots.push({ key: '', mesh, lists })
    }
  }

  /** Lets sprout what comes near, a plot a picture. */
  follow({ x, z }: { x: number; z: number }) {
    if (!this.plots.length) return
    const i = Math.floor(x / PLOT), j = Math.floor(z / PLOT), half = (AROUND - 1) / 2, wanted: string[] = []
    for (let a = -half; a <= half; a++) for (let b = -half; b <= half; b++) wanted.push(`${i + a},${j + b}`)
    const next = wanted.find((w) => !this.plots.some((p) => p.key === w))
    if (!next) return
    const free = this.plots.find((p) => !wanted.includes(p.key))!, faces = this.faces.plots.get(next), g = free.mesh.geometry as THREE.InstancedBufferGeometry
    free.key = next
    free.mesh.visible = !!faces
    if (!faces) return
    const all = sprouting(faces, this.dense, this.most, Math.imul(Math.round(faces[0] * 8), 73856093) ^ Math.imul(Math.round(faces[2] * 8), 19349663)), { place, way, tint } = free.lists, box = new THREE.Box3(), p = new THREE.Vector3()
    all.forEach((s, k) => { place.setXYZW(k, s.at[0], s.at[1], s.at[2], s.chance); const { tone, fresh, needles } = this.faces.kinds[s.kind]; way.setXYZW(k, s.out[0], s.out[1], s.out[2], needles); tint.setXYZW(k, tone[0], tone[1], tone[2], fresh); box.expandByPoint(p.fromArray(s.at)) })
    place.needsUpdate = way.needsUpdate = tint.needsUpdate = true
    g.instanceCount = all.length
    g.boundingSphere = box.expandByScalar(0.1).getBoundingSphere(new THREE.Sphere())
  }
}

function sprouted(light: Light) {
  const place = attribute('place', 'vec4'), way = attribute('way', 'vec4'), tint = attribute('tint', 'vec4'), chance = place.w
  const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide })
  // Out of the green and a little towards the light, turned about by chance.
  const spin = chance.mul(6283), on = normalize(way.xyz.add(vec3(sin(spin).mul(0.55), chance.mul(0.5).add(0.12), sin(spin.mul(1.7).add(1)).mul(0.55)))), side = normalize(cross(on, vec3(sin(spin.mul(2.3)), 0.3, sin(spin.mul(3.1).add(2))))), third = cross(side, on)
  const laid = (d: Node) => side.mul(d.x).add(on.mul(d.y)).add(third.mul(d.z))
  m.positionNode = Fn(() => {
    // Drawn back into the hedge before they end, some sooner than others.
    const far = place.xyz.sub(cameraPosition).length(), size = smoothstep(REACH, REACH * 0.55, far.add(chance.mul(1.4))).mul(chance.mul(0.7).add(0.75))
    const p = laid(positionGeometry.mul(mix(vec3(1), vec3(0.72, 1.35, 0.72), way.w)).sub(vec3(0, 0.014, 0))).mul(size).toVar()
    const blown = (at: Node) => p.add(place.xyz).add(vec3(sin(at.mul(2.9).add(place.x.mul(2.3))), 0, sin(at.mul(2.3).add(place.z.mul(1.9)))).mul(positionGeometry.y.mul(0.035)))
    positionPrevious.assign(blown(time.sub(deltaTime)))
    return blown(time)
  })()
  const face = normalize(varying(mix(laid(attribute('normal', 'vec3')), way.xyz, 0.45))), tone = varying(tint.xyz), fresh = varying(tint.w), high = varying(positionGeometry.y.div(0.06)), luck = varying(chance), top = varying(way.y)
  const f = finding(() => {
    const young = saturate(fresh.mul(luck.mul(0.9).add(0.35)).mul(top.mul(0.45).add(0.6)).mul(high.mul(0.7).add(0.5)))
    const colour = mix(tone.mul(1.5), tone.mul(vec3(2.5, 2.25, 1.5)), young).mul(high.mul(0.45).add(0.62)).toVar(), { sun, sunColour } = light.bake
    return { colour, rough: float(0.55), crease: high.mul(0.5).add(0.5), glow: colour.mul(sunColour.mul(saturate(dot(face.negate(), sun).mul(0.6).add(0.3))).mul(light.bake.shaded(positionWorld.add(vec3(0, 0.4, 0)))).mul(0.24)) }
  })
  return light.dress(m, { albedo: f.colour, rough: f.rough, crease: f.crease, normal: face, face, glow: f.glow, shine: 0.035 })
}
