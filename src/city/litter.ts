/** What the years leave in a street: lids and drains, mended places, seams of tar. */
import * as THREE from 'three/webgpu'
import { dice } from '../core/dice'
import { parted } from '../core/pieces'
import type { Light } from '../look/lit'
import { S } from '../look/surfaces'
import { abs, attribute, dot, finding, flat, float, floor as down, If, max, min, mix, mod, normalize, normalWorldGeometry, positionWorld, smoothstep, step, texture, vec2, vec3, type Node } from '../look/tsl'
import type { City, Street } from './data'
import type { Floor } from './floor'
import { noise } from '../look/noise'
import { strewn } from './ground'
import { hollows, onTar, soak } from './rain'

/** The first four are the pictures of the layer `covers`, in its order. */
export const WEAR = { round: 0, ribbed: 1, square: 2, drain: 3, patch: 4, tar: 5 }
export interface Wear { kind: number; x: number; z: number; turn: number; long: number; wide: number; seed: number }
export interface Around { road: (x: number, z: number) => number; wall: (x: number, z: number) => number; tag: (x: number, z: number) => number }

/** Goes along every street and strews its things, the same for everybody. */
export function wearOf(streets: Street[], { road, wall, tag }: Around): Wear[] {
  const out: Wear[] = []
  const taken = new Map<string, { x: number; z: number; r: number }[]>()
  const free = (x: number, z: number, r: number) => {
    const i = Math.floor(x / 8), j = Math.floor(z / 8)
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const t of taken.get(`${i + a},${j + b}`) ?? []) if (Math.hypot(t.x - x, t.z - z) < t.r + r + 0.15) return false
    const key = `${i},${j}`
    if (!taken.has(key)) taken.set(key, [])
    taken.get(key)!.push({ x, z, r })
    return true
  }
  streets.forEach((s, n) => {
    if (s.u || s.k === 'walk') return
    const r = dice(n + 77)
    const marks: { at: number; next: () => number; put: (x: number, z: number, ax: number, az: number) => void }[] = []
    const every = (from: number, to: number, put: (x: number, z: number, ax: number, az: number) => void) => marks.push({ at: r.range(1, to), next: () => r.range(from, to), put })
    // Lids in the carriageway, off the middle.
    every(13, 34, (x, z, ax, az) => {
      const off = r.range(-0.3, 0.3) * s.w, kind = r.chance(0.55) ? WEAR.round : r.chance(0.6) ? WEAR.ribbed : WEAR.square
      const px = x - az * off, pz = z + ax * off, wide = kind === WEAR.square ? r.range(0.5, 0.72) : r.range(0.66, 0.78)
      if (road(px, pz) < 0.75 || tag(px, pz) > 1 || !free(px, pz, wide / 2)) return
      out.push({ kind, x: px, z: pz, turn: kind === WEAR.square ? Math.atan2(az, ax) : r.next() * 6.28, long: wide, wide, seed: r.next() })
    })
    // Drains at the kerb, on both sides.
    for (const side of [-1, 1]) every(20, 36, (x, z, ax, az) => {
      let off = 0.5
      while (off < 14 && road(x - az * off * side, z + ax * off * side) > 0.32) off += 0.04
      const px = x - az * off * side, pz = z + ax * off * side
      if (off >= 14 || off <= 0.6 || road(px, pz) < 0.18 || tag(px, pz) !== 0) return
      // As the kerb runs here, not the street.
      const gx = road(px + 0.6, pz) - road(px - 0.6, pz), gz = road(px, pz + 0.6) - road(px, pz - 0.6)
      if (Math.hypot(gx, gz) < 0.6 || !free(px, pz, 0.36)) return
      out.push({ kind: WEAR.drain, x: px, z: pz, turn: Math.atan2(gx, -gz), long: 0.66, wide: 0.66, seed: r.next() })
    })
    // Lids in the pavement.
    for (const side of [-1, 1]) every(9, 26, (x, z, ax, az) => {
      let off = 0.5
      while (off < 16 && road(x - az * off * side, z + ax * off * side) > -0.9) off += 0.1
      off += r.range(0, 0.7)
      const px = x - az * off * side, pz = z + ax * off * side, wide = r.pick([0.32, 0.44, 0.6])
      if (off >= 16 || (tag(px, pz) !== 8 && tag(px, pz) !== 2) || wall(px, pz) < 0.6 || road(px, pz) > -0.6 || !free(px, pz, wide / 2)) return
      out.push({ kind: WEAR.square, x: px, z: pz, turn: Math.atan2(az, ax), long: wide, wide, seed: r.next() })
    })
    // Places opened and closed again: squares, and trenches along or across.
    every(16, 46, (x, z, ax, az) => {
      const trench = r.chance(0.45), long = trench ? r.range(3, 9) : r.range(0.9, 2.8), wide = trench ? r.range(0.45, 0.8) : r.range(0.8, 1.9)
      const off = r.range(-0.32, 0.32) * s.w, turned = trench && r.chance(0.35) && s.w > 5
      const px = x - az * off, pz = z + ax * off, reach = turned ? Math.min(long, s.w * 0.6) : long
      const cx = turned ? -az : ax, cz = turned ? ax : az
      for (const e of [-0.5, 0, 0.5]) for (const w of [-0.5, 0.5]) { const qx = px + cx * e * reach - cz * w * wide, qz = pz + cz * e * reach + cx * w * wide; if (road(qx, qz) < 0.25 || tag(qx, qz) !== 0) return }
      if (road(px, pz) < wide / 2 + 0.1 || !free(px, pz, Math.max(reach, wide) / 2)) return
      out.push({ kind: WEAR.patch, x: px, z: pz, turn: Math.atan2(cz, cx), long: reach, wide, seed: r.next() })
    })
    // Cracks closed with tar.
    every(14, 44, (x, z, ax, az) => {
      const off = r.range(-0.4, 0.4) * s.w, px = x - az * off, pz = z + ax * off
      if (road(px, pz) < 0.4 || tag(px, pz) !== 0) return
      out.push({ kind: WEAR.tar, x: px, z: pz, turn: Math.atan2(az, ax) + r.range(-0.2, 0.2) + (r.chance(0.25) ? 1.5 : 0), long: r.range(3, 13), wide: r.range(0.045, 0.085), seed: r.next() })
    })
    let along = 0
    for (let i = 0; i + 1 < s.c.length; i++) {
      const [x0, z0] = s.c[i], [x1, z1] = s.c[i + 1], long = Math.hypot(x1 - x0, z1 - z0)
      if (long < 1e-3) continue
      const ax = (x1 - x0) / long, az = (z1 - z0) / long
      for (const m of marks) while (m.at < along + long) { const t = Math.max(m.at - along, 0); m.put(x0 + ax * t, z0 + az * t, ax, az); m.at += m.next() }
      along += long
    }
  })
  return out
}

export function buildWear(city: City, floor: Floor, light: Light) {
  const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }
  const list = wearOf(city.town.streets, { road: (x, z) => city.field.road(x, z), wall: (x, z) => city.field.wall(x, z), tag })
  const pos: number[] = [], lay: number[] = [], own: number[] = [], idx: number[] = []
  for (const m of list) {
    const c = Math.cos(m.turn), s = Math.sin(m.turn), tar = m.kind === WEAR.tar
    // Room for a frayed edge.
    const long = m.long + (m.kind === WEAR.patch ? 0.12 : 0), wide = m.wide + (tar ? 0.06 : m.kind === WEAR.patch ? 0.12 : 0)
    const parts = Math.max(1, Math.ceil(long / (tar ? 0.35 : 1.4))), rows = Math.max(1, Math.ceil(wide / 1.2))
    // Tar follows the crack, which wanders.
    const bend = (u: number) => (tar ? Math.sin(u * 0.9 + m.seed * 40) * 0.22 + Math.sin(u * 2.7 + m.seed * 90) * 0.07 + Math.sin(u * 6.1 + m.seed * 17) * 0.022 : 0)
    const first = pos.length / 3
    let whole = true
    for (let i = 0; i <= parts; i++) for (let j = 0; j <= rows; j++) {
      const u = (i / parts - 0.5) * long, v = (j / rows - 0.5) * wide, w = v + bend(u)
      const x = m.x + c * u - s * w, z = m.z + s * u + c * w
      pos.push(x, floor.at(x, z) + (m.kind < 4 ? 0.009 : tar ? 0.007 : 0.005), z)
      if (m.kind >= 4 && (floor.tag !== 0 || city.field.road(x, z) < 0.12)) whole = false
      lay.push(u, v, m.long, m.wide)
      own.push(m.kind, m.seed, c, s)
    }
    if (!whole) { pos.length = first * 3; lay.length = own.length = first * 4; continue }
    for (let i = 0; i < parts; i++) for (let j = 0; j < rows; j++) {
      const a = first + i * (rows + 1) + j, b = a + rows + 1
      idx.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('lay', new THREE.BufferAttribute(new Float32Array(lay), 4))
  g.setAttribute('own', new THREE.BufferAttribute(new Float32Array(own), 4))
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1))
  g.computeVertexNormals()

  const look = light.look
  const at = positionWorld.xz, spot = attribute('lay', 'vec4'), it = flat(attribute('own', 'vec4'))
  const kind = it.x, seed = it.y
  const tile = vec2(mod(kind, 2), down(kind.div(2))), inTile = vec2(spot.x.div(spot.z), spot.y.div(spot.w)).add(0.5).clamp(0.004, 0.996)
  const picture = texture(look.colour, tile.add(inTile).div(2)).depth(S.covers)
  // How far inside the edge, frayed a little.
  const edge = min(spot.z.mul(0.5).sub(abs(spot.x)), spot.w.mul(0.5).sub(abs(spot.y))).add(noise(at.mul(23)).sub(0.5).mul(0.035)).add(noise(at.mul(5)).sub(0.5).mul(0.03))
  const f = finding(() => {
    const colour = vec3(0.1).toVar(), rough = float(0.8).toVar(), slope = vec2(0).toVar(), metal = float(0).toVar()
    If(kind.lessThan(3.5), () => {
      const relief = look.rough(S.covers, tile.add(inTile).div(2)).xy
      colour.assign(picture.rgb.mul(mix(0.62, 0.95, seed)))
      // Iron walked and driven smooth on top.
      const top = smoothstep(0.03, 0.2, dot(picture.rgb, vec3(0.33)))
      rough.assign(mix(0.8, 0.42, top.mul(step(kind, 1.5).mul(0.6).add(0.4))))
      metal.assign(step(kind, 1.5).mul(0.35))
      slope.assign(relief.mul(1.1))
    }).ElseIf(kind.lessThan(4.5), () => {
      const fresh = seed.mul(7.3).fract()
      const g = look.grain(S.smooth, at.div(1.9)).mul(0.5).add(look.grain(S.asphalt, at.div(1.35)).mul(0.5))
      const tone = mix(vec3(0.052, 0.052, 0.054), vec3(0.15, 0.147, 0.14), fresh.mul(fresh))
      const seam = smoothstep(0.055, 0.02, edge)
      colour.assign(mix(tone.mul(g).mul(noise(at.mul(1.7)).mul(0.25).add(0.87)), vec3(0.028), seam.mul(0.85)))
      rough.assign(mix(0.86, 0.5, seam))
      slope.assign(look.rough(S.asphalt, at.div(1.35)).xy.mul(0.5))
    }).Else(() => {
      colour.assign(vec3(0.03, 0.03, 0.032).mul(noise(at.mul(9)).mul(0.5).add(0.75)))
      rough.assign(noise(at.mul(6)).mul(0.3).add(0.4))
    })
    // Turned as the thing lies.
    const s = vec2(slope.x.mul(it.z).sub(slope.y.mul(it.w)), slope.x.mul(it.w).add(slope.y.mul(it.z))).toVar()
    const leaves = strewn(light, at)
    colour.assign(mix(colour, leaves.colour, leaves.cover))
    s.assign(mix(s, leaves.slope, leaves.cover))
    const smooth = mix(rough, 0.75, leaves.cover).toVar()
    // As wet as the ground round about; lids shed the water, sunk places keep it.
    const wet = soak({ colour, rough: smooth, slope: s, stands: onTar(hollows(at), light.bake.distances(at).x).sub(0.004), lying: float(1).sub(leaves.cover) })
    return { colour, rough: smooth, slope: s, metal: metal.mul(float(1).sub(leaves.cover)), wet }
  })
  const face = normalize(normalWorldGeometry)
  const m = new THREE.MeshStandardNodeMaterial({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -5 })
  m.maskNode = kind.lessThan(3.5).select(picture.a.greaterThan(0.5), edge.greaterThan(kind.lessThan(4.5).select(float(0), float(0)))) as Node
  light.dress(m, { albedo: f.colour, rough: f.rough, metal: f.metal, wet: f.wet, normal: normalize(vec3(face.x.add(f.slope.x), face.y, face.z.add(f.slope.y))) })
  const mesh = new THREE.Mesh(g, m)
  mesh.name = 'wear'
  mesh.matrixAutoUpdate = false
  mesh.receiveShadow = true
  return parted(mesh)
}
void max
