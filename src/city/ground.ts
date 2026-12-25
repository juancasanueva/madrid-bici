import * as THREE from 'three/webgpu'
import { H, W, type City, type Mesh } from './data'
import type { Light } from '../look/lit'
import { S } from '../look/surfaces'
import {
  Fn, If, attribute, float, vec2, vec3, positionWorld, floor, fract, abs, min, max, mix, smoothstep, step, hash, fwidth, dot, sin, normalize, texture, normalWorldGeometry, uv, time, saturate, length, type Node, normalLocal, flat, finding,
} from '../look/tsl'

/** Splits a mesh into its squares, so that only those in view are drawn. */
export function squares(mesh: Mesh, normals: boolean, material: THREE.Material, extra?: (g: THREE.BufferGeometry) => void) {
  const whole = new THREE.BufferGeometry()
  whole.setAttribute('position', new THREE.BufferAttribute(mesh.pos, 3))
  whole.setAttribute('tag', new THREE.BufferAttribute(mesh.tag, 1))
  whole.setIndex(new THREE.BufferAttribute(mesh.idx, 1))
  if (normals) whole.computeVertexNormals()
  extra?.(whole)
  const group = new THREE.Group()
  const box = new THREE.Box3(), p = new THREE.Vector3()
  for (const [start, count] of mesh.info.groups) {
    if (!count) continue
    const g = new THREE.BufferGeometry()
    for (const name of Object.keys(whole.attributes)) g.setAttribute(name, whole.attributes[name])
    g.setIndex(whole.index)
    g.setDrawRange(start, count)
    box.makeEmpty()
    for (let i = start; i < start + count; i += 3) box.expandByPoint(p.fromArray(mesh.pos, mesh.idx[i] * 3))
    g.boundingBox = box.clone()
    g.boundingSphere = box.getBoundingSphere(new THREE.Sphere())
    const m = new THREE.Mesh(g, material)
    m.matrixAutoUpdate = false
    m.receiveShadow = true
    group.add(m)
  }
  return group
}

export const noise = Fn(([p]: any) => {
  const i = floor(p), f = fract(p)
  const u = f.mul(f).mul(vec2(3).sub(f.mul(2)))
  const h = (x: number, y: number) => fract(sin(dot(i.add(vec2(x, y)), vec2(127.1, 311.7))).mul(43758.5453))
  return mix(mix(h(0, 0), h(1, 0), u.x), mix(h(0, 1), h(1, 1), u.x), u.y)
})
export const dice = (p: Node) => fract(sin(dot(p, vec2(41.3, 289.1))).mul(26737.13))

/** Laid stones: x how much of a joint, yz the stone's own number. */
export const stones = (at: Node, wide: number, deep: number, gap: number) => {
  const row = floor(at.y.div(deep))
  const x = at.x.div(wide).add(fract(row.mul(0.5)))
  const cell = vec2(floor(x), row)
  const e = min(min(fract(x), float(1).sub(fract(x))).mul(wide), min(fract(at.y.div(deep)), float(1).sub(fract(at.y.div(deep)))).mul(deep))
  const blur = max(fwidth(at.x), fwidth(at.y))
  const joint = float(1).sub(smoothstep(float(gap).sub(blur.mul(0.5)), float(gap).add(blur.mul(1.2)).add(0.004), e)).mul(min(float(gap * 3).div(blur.add(gap * 3)).mul(1.6), 1))
  return { joint, cell }
}

export function buildGround(city: City, light: Light) {
  const look = light.look, bake = light.bake
  const tag = flat(attribute('tag', 'float'))
  const is = (n: number) => abs(tag.sub(n)).lessThan(0.5)
  const at = positionWorld.xz
  const d = bake.distances(at).toVar()
  const near = positionWorld.sub((THREE as any).TSL.cameraPosition).length()
  // Streets of the old town lie a little askew.
  const c = Math.cos(0.21), s = Math.sin(0.21)
  const askew = vec2(at.x.mul(c).sub(at.y.mul(s)), at.x.mul(s).add(at.y.mul(c))).toVar()

  const made = finding(() => {
    const colour = vec3(0.3).toVar(), rough = float(0.9).toVar(), slope = vec2(0).toVar(), crease = float(1).toVar()
    const big = noise(at.mul(0.07)).toVar(), mid = noise(at.mul(0.55)).toVar()
    If(is(0), () => {
      const a = look.grain(S.asphalt, at.div(2.6)), b = look.grain(S.smooth, at.div(4.3).add(0.37))
      const relief = look.rough(S.asphalt, at.div(2.6))
      const base = mix(vec3(0.078, 0.077, 0.077), vec3(0.125, 0.121, 0.116), big.mul(0.6).add(mid.mul(0.4)))
      // Mended places: straight-edged and darker.
      const q = floor(askew.div(vec2(9.5, 6.2)))
      const f = abs(fract(askew.div(vec2(9.5, 6.2))).sub(0.5))
      const size = vec2(dice(q), dice(q.add(7.3))).mul(0.24).add(0.09)
      const patch = step(0.72, dice(q.add(3.1))).mul(smoothstep(0, 0.01, size.x.sub(f.x))).mul(smoothstep(0, 0.015, size.y.sub(f.y)))
      const seam = step(0.72, dice(q.add(3.1))).mul(smoothstep(0.012, 0.004, abs(size.x.sub(f.x))).mul(step(f.y, size.y)).add(smoothstep(0.016, 0.006, abs(size.y.sub(f.y))).mul(step(f.x, size.x))))
      colour.assign(base.mul(mix(a, b, 0.35)).mul(mix(1, 0.66, patch)).mul(float(1).sub(seam.mul(0.5))))
      // Dust and leaves gather by the kerb.
      const edge = smoothstep(0.75, 0.0, d.x).mul(mid.mul(0.8).add(0.3))
      colour.assign(mix(colour, vec3(0.155, 0.135, 0.11), edge.mul(0.62)))
      const oil = smoothstep(0.66, 0.9, noise(at.mul(1.35))).mul(smoothstep(1.2, 2.6, d.x))
      colour.mulAssign(float(1).sub(oil.mul(0.32)))
      rough.assign(relief.z.mul(0.42).add(0.5).sub(oil.mul(0.18)))
      slope.assign(relief.xy.mul(0.75))
    }).ElseIf(is(1), () => {
      const p = askew.div(1.45)
      const r = look.rough(S.sett, p)
      colour.assign(look.grain(S.sett, p).mul(vec3(0.205, 0.193, 0.182)).mul(mid.mul(0.35).add(0.8)))
      slope.assign(r.xy.mul(0.9))
      rough.assign(r.z.mul(0.7).add(0.15))
    }).ElseIf(is(2), () => {
      const st = stones(askew, 0.9, 0.6, 0.006)
      const v = dice(st.cell)
      const g = look.grain(S.granite, askew.div(0.8).add(v.mul(3)))
      colour.assign(mix(vec3(0.225, 0.213, 0.198), vec3(0.305, 0.29, 0.268), v).mul(mix(vec3(1), g, 0.55)).mul(mix(0.86, 1.06, big)))
      colour.mulAssign(float(1).sub(st.joint.mul(0.55)))
      colour.mulAssign(float(1).sub(smoothstep(0.62, 0.85, noise(at.mul(2.3))).mul(0.1)))
      rough.assign(mix(0.55, 0.75, v).add(st.joint.mul(0.2)))
      slope.assign(look.rough(S.granite, askew.div(0.8)).xy.mul(0.12))
      crease.assign(float(1).sub(st.joint.mul(0.4)))
    }).ElseIf(is(8), () => {
      const st = stones(askew, 0.4, 0.4, 0.005)
      const v = dice(st.cell)
      const g = look.grain(S.concrete, askew.div(1.7).add(v.mul(5)))
      colour.assign(mix(vec3(0.21, 0.203, 0.193), vec3(0.262, 0.253, 0.24), v).mul(g).mul(mix(0.8, 1.05, big)))
      colour.mulAssign(float(1).sub(st.joint.mul(0.5)))
      const gum = smoothstep(0.80, 0.84, noise(at.mul(7.1)))
      colour.mulAssign(float(1).sub(gum.mul(0.22)))
      rough.assign(look.rough(S.concrete, askew.div(1.7)).z.mul(0.35).add(0.5))
      slope.assign(look.rough(S.concrete, askew.div(1.7)).xy.mul(0.4))
      crease.assign(float(1).sub(st.joint.mul(0.4)))
    }).ElseIf(is(7).or(is(9)), () => {
      const along = fract(at.x.add(at.y).mul(0.72))
      const joint = smoothstep(0.012, 0.003, min(along, float(1).sub(along)))
      colour.assign(look.grain(S.granite, vec2(at.x.add(at.y), positionWorld.y.add(at.x.sub(at.y))).div(0.7)).mul(vec3(0.29, 0.283, 0.272)).mul(float(1).sub(joint.mul(0.5))).mul(mid.mul(0.25).add(0.8)))
      rough.assign(0.72)
      crease.assign(mix(1, 0.75, step(8.5, tag)))
    }).ElseIf(is(4), () => {
      const g = look.tint(S.grass, at.div(1.6)).mul(0.62).add(look.tint(S.grass, askew.div(3.7)).mul(0.5))
      colour.assign(g.mul(mix(vec3(0.74, 0.92, 0.42), vec3(1.05, 1.0, 0.62), big)).mul(mid.mul(0.5).add(0.62)))
      slope.assign(look.rough(S.grass, at.div(1.6)).xy.mul(0.9))
      rough.assign(0.95)
    }).ElseIf(is(5), () => {
      colour.assign(look.grain(S.sand, at.div(2.4)).mul(mix(vec3(0.42, 0.34, 0.235), vec3(0.5, 0.42, 0.3), big)))
      slope.assign(look.rough(S.sand, at.div(2.4)).xy.mul(0.35))
      rough.assign(0.95)
    }).Else(() => {
      const w = (k: number, sp: number, a: number) => sin(at.x.mul(Math.cos(a) * k).add(at.y.mul(Math.sin(a) * k)).add(time.mul(sp)))
      slope.assign(vec2(w(5.1, 2.1, 0.4).add(w(11, 3.4, 2.1).mul(0.6)).add(w(19, 4.6, 1.2).mul(0.35)), w(4.6, 1.8, 1.9).add(w(9.5, 3.1, 0.8).mul(0.6)).add(w(23, 5.1, 2.8).mul(0.35))).mul(0.045))
      colour.assign(vec3(0.016, 0.034, 0.03))
      rough.assign(0.08)
    })
    // Dark at the foot of the walls.
    const foot = smoothstep(0.0, 1.1, d.y)
    colour.mulAssign(mix(1, foot.mul(0.25).add(0.75), step(0.5, tag)))
    crease.mulAssign(foot.mul(0.35).add(0.65))
    const fade = saturate(float(1).sub(near.div(140)))
    return { colour, rough, slope: slope.mul(fade), crease }
  })
  const face = normalize(normalWorldGeometry)
  const normal = normalize(vec3(face.x.add(made.slope.x), face.y, face.z.add(made.slope.y)))
  const material = light.dress(new THREE.MeshStandardNodeMaterial(), { albedo: made.colour, rough: made.rough, normal, crease: made.crease })
  const group = squares(city.ground, true, material)
  group.name = 'ground'
  return group
}

export function buildRoofs(city: City, light: Light, air: THREE.Texture) {
  const at = positionWorld.xz
  const photo = texture(air, at.div(vec2(W, H)).add(0.5)).rgb
  const near = positionWorld.sub((THREE as any).TSL.cameraPosition).length()
  const grain = mix(light.look.grain(S.concrete, at.div(2.3)), vec3(1), saturate(near.div(220)))
  // The picture was taken with sun and shade in it: lift the shade a little.
  const bright = dot(photo, vec3(0.3, 0.59, 0.11))
  const flat = photo.mul(mix(1.7, 0.95, smoothstep(0.02, 0.3, bright)))
  const material = light.dress(new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide }), { albedo: flat.mul(grain), rough: 0.9 })
  const group = squares(city.roof, true, material)
  group.name = 'roofs'
  return group
}
void [Fn, hash, uv, length, max, normalLocal]
