/** The city around the area one can ride in: simple blocks and crowns, then a picture from the air fading into the haze. */
import * as THREE from 'three/webgpu'
import { send } from '../core/lean'
import { floats, json, packed, picture } from '../core/load'
import { parted } from '../core/pieces'
import { SUN } from '../light/bake'
import type { Light } from '../look/lit'
import { evening, horizon } from '../light/hour'
import { attribute, dot, float, Fn, floor, fract, fwidth, max, mix, normalize, positionGeometry, positionWorld, saturate, smoothstep, step, texture, varying, vec2, vec3, vec4, sin, type Node } from '../look/tsl'
import { H, W } from './data'

interface Rim { xs: number[]; zs: number[]; wide: number; deep: number; far: number; hole: number[] }

/** Triangles of the net of lines, leaving out what lies in the area itself. hole: x and z from, x and z to, where the ground of the area goes on beyond its edge. */
export function netting(xs: number[], zs: number[], wide = W, deep = H, hole?: number[]) {
  const idx: number[] = [], n = xs.length
  for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < n; i++) {
    const x = (xs[i] + xs[i + 1]) / 2, z = (zs[j] + zs[j + 1]) / 2
    if (Math.abs(x) < wide / 2 && Math.abs(z) < deep / 2) continue
    if (hole && x > hole[0] && z > hole[1] && x < hole[2] && z < hole[3]) continue
    const a = j * n + i
    idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1)
  }
  return new Uint32Array(idx)
}

/** Whether a wall looks away from every place one can ride to. */
export const unseen = (x: number, z: number, nx: number, nz: number, wide = W, deep = H) => (Math.abs(nx) * wide + Math.abs(nz) * deep) / 2 <= nx * x + nz * z

/** Trees, three numbers each, by squares of the map, so that those behind one's back are left out. */
export function groves(trees: Float32Array, side = 500): Float32Array[] {
  const out = new Map<string, number[]>()
  for (let i = 0; i < trees.length; i += 3) {
    const key = `${Math.floor(trees[i] / side)},${Math.floor(trees[i + 2] / side)}`, list = out.get(key) ?? []
    if (!list.length) out.set(key, list)
    list.push(trees[i], trees[i + 1], trees[i + 2], ((i / 3) * 0.7548) % 1)
  }
  return [...out.values()].map((l) => new Float32Array(l))
}

export async function buildBeyond(light: Light) {
  const [rim, { of: { high: land } }, { of: houses }, trees, nearImage, farImage] = await Promise.all([
    json<Rim>('city/rim.json'), packed('city/rim.land.bin.gz'), packed('city/rim.houses.bin.gz'),
    floats('city/rim.trees.bin.gz'), picture('city/rim.avif'), picture('city/far.avif'),
  ])
  const photo = (image: unknown) => {
    const t = new THREE.Texture(image as any)
    t.colorSpace = THREE.SRGBColorSpace
    t.flipY = false
    t.anisotropy = 8
    return send(t)
  }
  const near = photo(nearImage), far = photo(farImage)
  const { bake } = light
  const lit = (albedo: Node, normal: Node, sky: Node, shade: Node = float(1)) =>
    albedo.mul(bake.sunColour.mul(SUN).mul(saturate(dot(normal, bake.sun))).mul(shade).add(bake.skyColour.mul(sky)).add(mix(vec3(0.34, 0.29, 0.23), vec3(0.05, 0.036, 0.022), evening).mul(float(1).sub(sky.mul(0.6)))))
  const finish = (colour: Node) => vec4(light.air(colour, positionWorld), 1)
  const group = new THREE.Group()
  group.name = 'beyond'
  const add = (g: THREE.BufferGeometry, m: THREE.Material) => {
    const mesh = new THREE.Mesh(g, m)
    mesh.matrixAutoUpdate = false
    if (g.index && !(g as THREE.InstancedBufferGeometry).isInstancedBufferGeometry) group.add(...parted(mesh).children)
    else group.add(mesh)
    return mesh
  }
  const lift = (p: Node) => {
    const bright = dot(p, vec3(0.3, 0.59, 0.11))
    return p.mul(mix(1.5, 0.95, smoothstep(0.02, 0.3, bright)))
  }

  // The ground: the finer picture close by, the wide one behind, haze before its edge shows.
  {
    const n = rim.xs.length, pos = new Float32Array(land.length * 3)
    for (let j = 0; j < rim.zs.length; j++) for (let i = 0; i < n; i++) {
      const k = j * n + i, x = rim.xs[i], z = rim.zs[j]
      // Just under the area's own ground where the two meet.
      pos.set([x, land[k] - (Math.abs(x) <= W / 2 && Math.abs(z) <= H / 2 ? 0.12 : 0), z], k * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setIndex(new THREE.BufferAttribute(netting(rim.xs, rim.zs, W, H, rim.hole), 1))
    g.computeVertexNormals()
    const m = new THREE.MeshBasicNodeMaterial()
    m.fog = false
    m.outputNode = Fn(() => {
      const at = positionWorld.xz
      const inner = texture(near, at.div(vec2(rim.wide, rim.deep)).add(0.5)).rgb, outer = texture(far, at.div(rim.far * 2).add(0.5)).rgb
      const rest = max(at.x.abs().sub(rim.wide / 2), at.y.abs().sub(rim.deep / 2))
      const colour = lit(lift(mix(inner, outer, smoothstep(-24, -4, rest))), normalize(varying(attribute('normal', 'vec3'))), float(0.8)).toVar()
      // Street lamps, a dot here and there between the houses.
      const spot = at.div(26), dot_ = fract(sin(dot(floor(spot), vec2(12.99, 78.23))).mul(43758.5)), off = fract(spot).sub(0.5).sub(vec2(dot_, fract(dot_.mul(17.1))).sub(0.5).mul(0.7)).length().mul(26), wide = max(fwidth(at.x), fwidth(at.y)).mul(0.7).add(1.4)
      colour.addAssign(vec3(1, 0.62, 0.3).mul(smoothstep(wide, 0, off)).mul(float(2).div(wide.mul(wide))).mul(step(0.45, dot_)).mul(evening))
      const edge = smoothstep(rim.far * 0.62, rim.far * 0.98, at.length())
      return vec4(mix(light.air(colour, positionWorld), horizon, edge), 1)
    })()
    add(g, m)
  }

  // Roofs.
  {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(houses.roof, 3))
    g.setIndex(new THREE.BufferAttribute(houses.faces, 1))
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide })
    m.outputNode = finish(lit(lift(texture(near, positionWorld.xz.div(vec2(rim.wide, rim.deep)).add(0.5)).rgb), vec3(0, 1, 0), float(0.95)))
    add(g, m)
  }

  // Walls, windows painted on; far away they melt into the plaster.
  {
    let n = 0
    const many = houses.tone.length, pos = new Float32Array(many * 12), nor = new Float32Array(many * 12), at = new Float32Array(many * 16), idx = new Uint32Array(many * 6)
    for (let i = 0; i < many; i++) {
      const [x0, z0, x1, z1] = houses.line.subarray(i * 4, i * 4 + 4), [low, top, foot] = houses.high.subarray(i * 3, i * 3 + 3), tone = houses.tone[i]
      const long = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / long, nz = -(x1 - x0) / long
      if (unseen(x0, z0, nx, nz)) continue
      const k = n++
      pos.set([x1, low, z1, x0, low, z0, x0, top, z0, x1, top, z1], k * 12)
      for (let v = 0; v < 4; v++) nor.set([nx, 0, nz], k * 12 + v * 3)
      at.set([0, low - foot, long, tone, long, low - foot, long, tone, long, top - foot, long, tone, 0, top - foot, long, tone], k * 16)
      idx.set([0, 1, 2, 0, 2, 3].map((v) => v + k * 4), k * 6)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, n * 12), 3))
    g.setAttribute('normal', new THREE.BufferAttribute(nor.slice(0, n * 12), 3))
    g.setAttribute('spot', new THREE.BufferAttribute(at.slice(0, n * 16), 4))
    g.setIndex(new THREE.BufferAttribute(idx.slice(0, n * 6), 1))
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide })
    m.outputNode = Fn(() => {
      const spot = varying(attribute('spot', 'vec4')).toVar()
      const tone = fract(spot.w.mul(7.31)), kind = fract(spot.w.mul(3.77))
      // Plaster in cream, ochre, rose and stone; brick now and then.
      const plaster = mix(mix(vec3(0.5, 0.41, 0.29), vec3(0.6, 0.55, 0.46), tone), vec3(0.5, 0.33, 0.24), step(0.72, kind).mul(0.75))
      const wall = mix(plaster, vec3(0.3, 0.13, 0.085), step(0.88, kind))
      const bays = max(floor(spot.z.div(2.7)), 1)
      const u = spot.x.div(spot.z).mul(bays), v = spot.y.sub(1.2).div(3.2)
      const cell = vec2(fract(u), fract(v)), soft = vec2(fwidth(u), fwidth(v)).mul(0.7).add(0.015).toVar()
      const inX = smoothstep(float(0.29).sub(soft.x), float(0.29).add(soft.x), cell.x).mul(smoothstep(float(0.71).add(soft.x), float(0.71).sub(soft.x), cell.x))
      const inY = smoothstep(float(0.08).sub(soft.y), float(0.08).add(soft.y), cell.y).mul(smoothstep(float(0.7).add(soft.y), float(0.7).sub(soft.y), cell.y))
      const blur = smoothstep(0.35, 0.9, max(soft.x, soft.y))
      const window = mix(inX.mul(inY), 0.24, blur).mul(step(1.3, spot.z)).mul(step(0, spot.y))
      const normal = normalize(varying(attribute('normal', 'vec3')))
      const deep = smoothstep(-2, 16, spot.y)
      // Floors told apart by a ledge with its shade; weather runs down from the eaves; shops on the ground.
      const near_ = float(1).sub(blur), ledge = smoothstep(0.9, 0.93, cell.y).sub(smoothstep(0.97, 1, cell.y)).mul(near_).mul(step(0.35, fract(spot.w.mul(5.3))))
      const under = smoothstep(0.8, 0.9, cell.y).sub(smoothstep(0.9, 0.905, cell.y)).mul(near_)
      const stain = fract(sin(floor(u.mul(3)).mul(12.7).add(spot.w.mul(91))).mul(4375.5)).mul(0.16)
      const shop = smoothstep(3.3, 3.1, spot.y).mul(step(0.4, fract(spot.w.mul(9.1))))
      const surface = mix(wall.mul(float(1).add(ledge.mul(0.3)).sub(under.mul(0.3)).sub(stain)), vec3(0.09, 0.08, 0.075), shop.mul(0.75))
      const colour = lit(surface, normal, mix(0.22, 0.5, deep), mix(0.35, 1, smoothstep(0, 9, spot.y)))
      // No two windows alike: a blind half down, a curtain, a light, or the sky in the pane.
      const own = fract(sin(dot(vec2(floor(u), floor(v)), vec2(12.99, 78.23)).add(spot.w.mul(37))).mul(43758.5)), other = fract(own.mul(17.3))
      const down = step(0.55, own).mul(smoothstep(float(0.7).sub(other.mul(0.6)).sub(soft.y), float(0.7).sub(other.mul(0.6)).add(soft.y), cell.y))
      const blind = lit(mix(vec3(0.55, 0.52, 0.46), vec3(0.16, 0.24, 0.18), step(0.8, fract(spot.w.mul(13.7)))), normal, mix(0.2, 0.4, deep), float(0.8))
      const glass = mix(vec3(0.05, 0.065, 0.085), vec3(0.3, 0.38, 0.5), other.mul(other).mul(0.8)).mul(mix(1, 0.14, evening)).add(vec3(0.75, 0.48, 0.2).mul(step(mix(0.93, 0.66, evening), own)))
      return finish(mix(colour, mix(glass, blind, down), window.mul(0.9)))
    })()
    add(g, m)
  }

  // Crowns: lumpy balls, darker underneath.
  {
    const ball = new THREE.IcosahedronGeometry(1, 1)
    const p = ball.attributes.position as THREE.BufferAttribute
    const lump = (x: number, y: number, z: number) => 0.86 + 0.24 * Math.sin(x * 5.1 + y * 3.3) * Math.cos(z * 4.7 - y * 2.1)
    for (let i = 0; i < p.count; i++) { const k = lump(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k) }
    ball.computeVertexNormals()
    const m = new THREE.MeshBasicNodeMaterial()
    const it = attribute('own', 'vec4')
    const size = it.w.mul(1.9).add(4.1)
    m.positionNode = vec3(it.x, it.y.add(size.mul(1.55)), it.z).add(positionGeometry.mul(vec3(size, size.mul(1.08), size)))
    const seed = varying(it.w), up = varying(positionGeometry.y)
    m.outputNode = Fn(() => {
      const normal = normalize(varying(attribute('normal', 'vec3')))
      const leaf = mix(vec3(0.03, 0.062, 0.018), vec3(0.075, 0.105, 0.03), seed)
      return finish(lit(leaf, normal, up.mul(0.35).add(0.5), up.mul(0.4).add(0.6)))
    })()
    for (const own of groves(trees)) {
      const g = new THREE.InstancedBufferGeometry(), box = new THREE.Box3()
      g.setAttribute('position', p)
      g.setAttribute('normal', ball.attributes.normal)
      g.setAttribute('own', new THREE.InstancedBufferAttribute(own, 4))
      g.instanceCount = own.length / 4
      for (let i = 0; i < own.length; i += 4) box.expandByPoint(new THREE.Vector3(own[i], own[i + 1], own[i + 2]))
      g.boundingSphere = box.expandByScalar(16).getBoundingSphere(new THREE.Sphere())
      add(g, m)
    }
  }
  return group
}
