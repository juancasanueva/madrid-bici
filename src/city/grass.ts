/** Blades of grass on the lawns about the rider. */
import * as THREE from 'three/webgpu'
import { dice } from '../core/dice'
import type { Light } from '../look/lit'
import { noise } from '../look/noise'
import { attribute, cameraPosition, cos, deltaTime, finding, float, Fn, mix, normalize, positionGeometry, positionPrevious, positionWorld, sin, smoothstep, time, varying, vec3, type Node } from '../look/tsl'

/** Side of a plot, and how many of them lie about the rider each way. */
export const PLOT = 7, AROUND = 5
const APART = 0.24, MOST = Math.ceil(PLOT / APART) ** 2, LAWN = 4, REACH = PLOT * ((AROUND - 1) / 2)

export interface Tuft { x: number; y: number; z: number; turn: number; size: number; chance: number }
interface Ground { tag: number; at: (x: number, z: number) => number }

/** What grows in a plot, the same whenever one comes by; covered: where stone lies on the lawn. */
export function turf(floor: Ground, i: number, j: number, covered = (_x: number, _z: number) => false): Tuft[] {
  const out: Tuft[] = [], r = dice(((i * 73856093) ^ (j * 19349663)) >>> 0), n = Math.ceil(PLOT / APART)
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
    const x = i * PLOT + (a + r.next()) * APART, z = j * PLOT + (b + r.next()) * APART, turn = r.next() * 6.28, chance = r.next(), y = floor.at(x, z)
    if (floor.tag !== LAWN || covered(x, z)) continue
    // Mown, but never along the edges.
    let rim = 0
    for (const [dx, dz] of [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) { floor.at(x + dx, z + dz); if (floor.tag !== LAWN) rim = 1 }
    out.push({ x, y, z, turn, size: 0.7 + chance * 0.45 + rim * 0.4, chance })
  }
  return out
}
/** The plots about a place. */
export function near(x: number, z: number) {
  const i = Math.floor(x / PLOT), j = Math.floor(z / PLOT), half = (AROUND - 1) / 2, out: [number, number][] = []
  for (let a = -half; a <= half; a++) for (let b = -half; b <= half; b++) out.push([i + a, j + b])
  return out
}

/** Fourteen blades that bend outwards. */
function tuft() {
  const pos: number[] = [], nor: number[] = [], idx: number[] = [], r = dice(5)
  for (let k = 0; k < 14; k++) {
    const a = r.next() * 6.28, c = Math.cos(a), s = Math.sin(a), off = Math.sqrt(r.next()) * 0.17, high = 0.035 + r.next() * 0.045, bend = 0.012 + r.next() * 0.045, wide = 0.0032 + r.next() * 0.002
    const first = pos.length / 3, turn = a + r.range(-0.9, 0.9), wx = -Math.sin(turn) * wide, wz = Math.cos(turn) * wide
    for (const [t, w] of [[0, 1], [0.55, 0.85], [1, 0]]) {
      const out = off + bend * t * t, x = c * out, z = s * out, y = high * t * (1 - 0.18 * t)
      for (const side of w ? [-1, 1] : [0]) { pos.push(x + wx * w * side, y, z + wz * w * side); nor.push(c * 0.35 * t, 1, s * 0.35 * t) }
    }
    idx.push(first, first + 2, first + 1, first + 1, first + 2, first + 3, first + 2, first + 4, first + 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3))
  g.setIndex(idx)
  return g
}

export class Grass {
  readonly group = new THREE.Group()
  private readonly plots: { key: string; mesh: THREE.Mesh; place: THREE.InstancedBufferAttribute; more: THREE.InstancedBufferAttribute }[] = []

  /** covered: where stone lies on the lawn. */
  constructor(private readonly floor: Ground, light: Light, private readonly covered?: (x: number, z: number) => boolean) {
    const shape = tuft()
    this.group.name = 'grass'
    for (let n = 0; n < AROUND * AROUND; n++) {
      const place = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4), more = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 2), 2)
      const g = new THREE.InstancedBufferGeometry()
      g.index = shape.index
      for (const name of ['position', 'normal']) g.setAttribute(name, shape.attributes[name])
      g.setAttribute('place', place)
      g.setAttribute('more', more)
      g.instanceCount = 0
      const mesh = new THREE.Mesh(g, n ? this.plots[0].mesh.material : grassy(light))
      mesh.matrixAutoUpdate = false
      mesh.receiveShadow = true
      this.group.add(mesh)
      this.plots.push({ key: '', mesh, place, more })
    }
  }

  /** Plants what comes near, a plot a picture, in the place of what has gone. */
  follow({ x, z }: { x: number; z: number }) {
    const wanted = near(x, z), keys = new Set(wanted.map(String))
    const next = wanted.find((w) => !this.plots.some((p) => p.key === String(w)))
    if (!next) return
    const free = this.plots.find((p) => !keys.has(p.key))!
    free.key = String(next)
    const tufts = turf(this.floor, ...next, this.covered), g = free.mesh.geometry as THREE.InstancedBufferGeometry
    g.instanceCount = tufts.length
    if (!tufts.length) return
    let low = Infinity, high = -Infinity
    tufts.forEach((t, i) => { free.place.setXYZW(i, t.x, t.y, t.z, t.turn); free.more.setXY(i, t.size, t.chance); low = Math.min(low, t.y); high = Math.max(high, t.y) })
    free.place.needsUpdate = free.more.needsUpdate = true
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3((next[0] + 0.5) * PLOT, (low + high) / 2, (next[1] + 0.5) * PLOT), PLOT * 0.75 + (high - low) / 2)
  }
}

function grassy(light: Light) {
  const place = attribute('place', 'vec4'), more = attribute('more', 'vec2')
  const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide })
  const c = cos(place.w), s = sin(place.w), turned = (d: Node) => vec3(d.x.mul(c).sub(d.z.mul(s)), d.y, d.x.mul(s).add(d.z.mul(c)))
  m.positionNode = Fn(() => {
    // Sinks into the lawn before it ends.
    const far = place.xz.sub(cameraPosition.xz).length(), size = more.x.mul(smoothstep(REACH, REACH * 0.6, far))
    const p = turned(positionGeometry).mul(size).toVar(), up = positionGeometry.y.div(0.08)
    const blown = (at: Node) => p.add(place.xyz).add(vec3(sin(at.mul(2.3).add(place.x.mul(1.3))), 0, cos(at.mul(1.9).add(place.z.mul(1.1)))).mul(up.mul(up).mul(0.008)))
    positionPrevious.assign(blown(time.sub(deltaTime)))
    return blown(time)
  })()
  const face = normalize(varying(turned(attribute('normal', 'vec3')))), up = varying(positionGeometry.y.div(0.08)), chance = varying(more.y)
  const f = finding(() => {
    // The lawn's own colours, see ground.ts, paler towards the tips.
    const at = positionWorld.xz, big = noise(at.mul(0.07)), dry = smoothstep(0.45, 0.8, noise(at.mul(0.19).add(3)).mul(0.6).add(noise(at.mul(0.9).add(31)).mul(0.4)))
    const green = mix(vec3(0.125, 0.165, 0.04), vec3(0.19, 0.215, 0.065), big), straw = vec3(0.32, 0.27, 0.12)
    const colour = mix(green, straw, dry.mul(0.5).add(smoothstep(0.88, 1, chance).mul(0.3))).mul(chance.mul(0.35).add(0.8)).mul(up.mul(0.8).add(0.55))
    return { colour, rough: float(0.7), crease: up.mul(0.4).add(0.6) }
  })
  return light.dress(m, { albedo: f.colour, rough: f.rough, crease: f.crease, normal: face, face, shine: 0.03 })
}
