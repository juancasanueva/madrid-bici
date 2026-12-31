import * as THREE from 'three/webgpu'
import { settled } from '../core/herd'
import { sooner } from '../core/small'
import { BLOCK, H, W, type City, type Mesh } from './data'
import { court, isle, planted } from './alcala/paving'
import { flags } from './armeria/paving'
import { paving } from './mayor/paving'
import { laid as spanish, path } from './espana/paving'
import { GROWTH, patches, ROSEMARY, SILVER } from './espana/patches'
import { laid } from './oriente/paving'
import { hollows, onTar, soak } from './rain'
import { layOf } from './rooftops'
import { aloft } from './viaduct/over'
import { surface } from './viaduct/deck'
import type { Light } from '../look/lit'
import { noise, ripples } from '../look/noise'
import { bend, S } from '../look/surfaces'
import { mossy, roundTiles } from '../look/tiles'
import {
  Fn, If, attribute, float, vec2, vec3, positionWorld, floor, fract, abs, min, max, mix, smoothstep, step, hash, fwidth, dot, sin, normalize, texture, normalWorldGeometry, uv, saturate, select, length, type Node, normalLocal, flat, finding, cameraPosition, clamp, cos, dFdx, dFdy, mod, varying,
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

export { noise, ripples }
export const dice = (p: Node) => fract(sin(dot(p, vec2(41.3, 289.1))).mul(26737.13))

/** Laid stones: x how much of a joint, yz the stone's own number. blur: metres to the next point; under a condition the shader cannot find that out by itself. */
export const stones = (at: Node, wide: number, deep: number, gap: number, blur: Node = max(fwidth(at.x), fwidth(at.y))) => {
  const row = floor(at.y.div(deep))
  const x = at.x.div(wide).add(fract(row.mul(0.5)))
  const cell = vec2(floor(x), row)
  const e = min(min(fract(x), float(1).sub(fract(x))).mul(wide), min(fract(at.y.div(deep)), float(1).sub(fract(at.y.div(deep)))).mul(deep))
  const joint = float(1).sub(smoothstep(float(gap).sub(blur.mul(0.5)), float(gap).add(blur.mul(1.2)).add(0.004), e)).mul(min(float(gap * 3).div(blur.add(gap * 3)).mul(1.6), 1))
  return { joint, cell }
}

/** Round marks scattered over the ground, one a square at most: chewing gum, drops of oil. */
const spots = (at: Node, cell: number, small: number, large: number, share: Node | number, salt: number) => {
  const p = at.div(cell), c = floor(p).add(salt)
  const a = dice(c), b = dice(c.add(5.7)), h = dice(c.add(11.3))
  const r = mix(small, large, a.mul(b))
  const away = fract(p).sub(0.5).sub(vec2(a, b).sub(0.5).mul(1 - (2.4 * large) / cell)).mul(cell).length()
  const blur = fwidth(at.x).add(fwidth(at.y)).mul(0.7)
  return smoothstep(r.add(blur), r.sub(blur.min(r.mul(0.6))), away).mul(step(h, share)).mul(saturate(float(small * 4).div(blur.add(1e-4))))
}

/**
 * Leaves that have come down, and now and then a slip of paper: each one lies where chance puts it, thick under the
 * trees, along kerbs and at the foot of walls. Laid over whatever is drawn at the spot.
 */
export const strewn = (light: Light, at: Node) => {
  const { look, bake } = light
  const colour = vec3(0).toVar(), slope = vec2(0).toVar(), cover = float(0).toVar()
  // What falls in the valley does not lie on the bridge over it.
  const fall = bake.marks.sample(bake.spread(at)).gb.mul(select(aloft(positionWorld), 0, 1)).toVar()
  const amount = float(0).toVar()
  If(fall.g.greaterThan(0.01), () => {
    const d = bake.kerb(positionWorld).toVar()
    const drift = noise(at.mul(0.8)).mul(0.75).add(noise(at.mul(2.9)).mul(0.5)).toVar()
    const kerb = smoothstep(0.75, 0.1, abs(d.x.sub(0.12))), wall = smoothstep(1.1, 0.1, d.y)
    amount.assign(saturate(fall.r.mul(0.4).mul(drift).add(fall.g.mul(kerb.mul(1.7).add(wall.mul(0.55)).mul(drift.mul(1.3).add(0.1)).add(0.075)))))
  })
  If(amount.greaterThan(0.004), () => {
    const far = positionWorld.sub(cameraPosition).length()
    const dx = dFdx(at).toVar(), dy = dFdy(at).toVar()
    ;[[0.21, 0.4, 0], [0.15, 1.7, 31], [0.19, 2.9, 67]].forEach(([size, turn, salt], k) => {
      const c0 = Math.cos(turn), s0 = Math.sin(turn)
      const p = vec2(at.x.mul(c0).sub(at.y.mul(s0)), at.x.mul(s0).add(at.y.mul(c0))).div(size).toVar()
      const cell = floor(p).add(salt).toVar()
      const h = vec3(dice(cell), dice(cell.add(3.3)), dice(cell.add(8.1))).toVar()
      const c = cos(h.x.mul(6.2832)).toVar(), s = sin(h.x.mul(6.2832)).toVar()
      const turned = (v: Node) => vec2(v.x.mul(c).sub(v.y.mul(s)), v.x.mul(s).add(v.y.mul(c)))
      const grown = mix(1.0, 1.5, h.y)
      const q = turned(fract(p).sub(0.5).sub(vec2(h.y, h.z).sub(0.5).mul(0.34))).mul(grown).toVar()
      const inside = step(max(abs(q.x), abs(q.y)), 0.49)
      // One in a hundred is not a leaf.
      const kind = fract(h.z.mul(13.7)), which = floor(kind.lessThan(0.985).select(fract(h.z.mul(57.1)).mul(13.99), fract(h.x.mul(31)).mul(2).add(14)))
      const uvAt = vec2(mod(which, 4), floor(which.div(4))).add(q.add(0.5)).div(4)
      const step_ = (v: Node) => { const w = vec2(v.x.mul(c0).sub(v.y.mul(s0)), v.x.mul(s0).add(v.y.mul(c0))); return turned(w).mul(grown).div(size * 4) }
      const leaf = texture(look.colour, uvAt).depth(S.fallen).grad(step_(dx), step_(dy)).toVar()
      const share = amount.mul(k === 0 ? 1 : 0.9)
      const there = leaf.a.mul(1.6).sub(0.3).saturate().mul(inside).mul(step(fract(h.y.mul(71.7)), share)).toVar()
      const age = fract(h.z.mul(91.3))
      const tone = mix(vec3(0.42, 0.33, 0.25), vec3(0.95, 0.82, 0.66), age).mul(mix(0.82, 1.08, fract(p.x.mul(0.5).add(h.x))))
      colour.assign(mix(colour, leaf.rgb.mul(tone), there))
      slope.assign(mix(slope, vec2(h.x, h.y).sub(0.5).mul(0.7).add(q.mul(0.5)), there))
      cover.assign(max(cover, there))
    })
    // From afar single leaves run together.
    const blur = smoothstep(26, 60, far)
    colour.assign(mix(colour, vec3(0.3, 0.17, 0.055), blur))
    cover.assign(mix(cover, amount.mul(0.55), blur))
  })
  return { colour, slope, cover }
}

export function buildGround(city: City, light: Light) {
  const look = light.look, bake = light.bake
  const tag = flat(attribute('tag', 'float'))
  const is = (n: number) => abs(tag.sub(n)).lessThan(0.5)
  const at = positionWorld.xz
  const d = bake.kerb(positionWorld).toVar()
  const near = positionWorld.sub(cameraPosition).length()
  // Streets of the old town lie a little askew.
  const c = Math.cos(0.21), s = Math.sin(0.21)
  const askew = vec2(at.x.mul(c).sub(at.y.mul(s)), at.x.mul(s).add(at.y.mul(c))).toVar()

  const made = finding(() => {
    const square = paving(at)
    const big = noise(at.mul(0.07)).toVar(), mid = noise(at.mul(0.55)).toVar(), small = noise(at.mul(2.7)).toVar()
    const colour = vec3(0.3).toVar(), rough = float(0.9).toVar(), slope = vec2(0).toVar(), crease = float(1).toVar()
    /** How deep rain stands here, metres or so: less than nothing where it has run off. */
    const stands = float(-1).toVar(), open = float(0).toVar(), hollow = hollows(at).toVar()
        /** Dirt in broad patches, drips and spilled things, as on any pavement walked for years. */
    const walked = (joint: Node) => {
      const stain = smoothstep(0.56, 0.86, noise(at.mul(0.9).add(17)).mul(0.6).add(small.mul(0.4)))
      const gum = max(spots(at, 0.34, 0.009, 0.021, 0.42, 3), spots(at.add(0.17), 0.52, 0.012, 0.03, 0.4, 19))
      colour.mulAssign(float(1).sub(stain.mul(0.24))).mulAssign(mix(vec3(1), vec3(0.92, 0.9, 0.86), mid))
      colour.assign(mix(colour, vec3(0.055, 0.052, 0.05), gum.mul(0.62)))
      const wall = smoothstep(0.65, 0.0, d.y)
      colour.mulAssign(float(1).sub(wall.mul(small.mul(0.35).add(0.2))))
      colour.assign(mix(colour, colour.mul(vec3(0.4, 0.37, 0.33)), joint.mul(small.mul(0.5).add(0.55))))
      rough.assign(clamp(rough.sub(stain.mul(0.1)), 0.35, 1))
    }
    If(is(0), () => {
      const fine = look.grain(S.asphalt, at.div(1.25)), broad = look.grain(S.smooth, at.div(4.3).add(0.37))
      const relief = look.rough(S.asphalt, at.div(1.25))
      colour.assign(mix(vec3(0.076, 0.076, 0.078), vec3(0.124, 0.122, 0.118), big.mul(0.55).add(mid.mul(0.45))).mul(mix(fine, broad, 0.35)))
      slope.assign(relief.xy.mul(0.95))
      // Wheels have worn two tracks a lane, darker and smoother than the rest.
      const lane = abs(fract(d.x.sub(0.45).div(1.62)).sub(0.5)).mul(1.62)
      const worn = smoothstep(0.52, 0.16, lane).mul(smoothstep(1.4, 2.2, d.x)).mul(big.mul(0.7).add(0.45))
      colour.mulAssign(float(1).sub(worn.mul(0.17)))
      slope.mulAssign(float(1).sub(worn.mul(0.45)))
      // A few old stretches are crazed all over; elsewhere single cracks wander.
      const old = smoothstep(0.64, 0.8, noise(at.mul(0.11).add(40)).mul(0.75).add(mid.mul(0.25)))
      const net = look.grain(S.cracked, at.div(3.1))
      colour.mulAssign(mix(vec3(1), net.mul(net).mul(net.x.mul(0.35).add(0.65)), old.mul(0.6)))
      slope.addAssign(look.rough(S.cracked, at.div(3.1)).xy.mul(old.mul(0.9)))
      const winding = (p: Node) => noise(p.mul(0.23).add(9)).add(noise(p.mul(1.7)).mul(0.13)).add(noise(p.mul(6.1)).mul(0.028))
      const field = winding(at).toVar(), fall = vec2(winding(at.add(vec2(0.06, 0))), winding(at.add(vec2(0, 0.06)))).sub(field).div(0.06).length().toVar()
      // Metres from the line: it is as wide everywhere, and leaves off where it would run into a blot.
      const off = abs(field.sub(0.6)).div(max(fall, 0.02)), thick = float(0.008).add(fwidth(at.x).add(fwidth(at.y)).mul(0.5))
      const crack = smoothstep(thick, thick.mul(0.3), off).mul(float(0.011).div(thick).min(1)).mul(smoothstep(0.09, 0.2, fall)).mul(smoothstep(0.44, 0.6, noise(at.mul(0.13).add(80))))
      colour.mulAssign(float(1).sub(crack.mul(0.82)))
      // Oil where engines stand and wait, tar spots, drops.
      const oil = smoothstep(0.62, 0.9, noise(at.mul(1.15).add(5)).mul(0.7).add(small.mul(0.3))).mul(smoothstep(1.1, 2.4, d.x))
      const drops = max(spots(at, 0.9, 0.012, 0.075, 0.34, 7).mul(smoothstep(0.35, 0.6, mid)), spots(at, 0.42, 0.008, 0.028, 0.3, 23))
      colour.mulAssign(float(1).sub(oil.mul(0.42))).mulAssign(float(1).sub(drops.mul(0.62)))
      // The gutter: grey dust, damp dirt close to the kerb.
      const dust = smoothstep(1.3, 0.1, d.x).mul(mid.mul(0.6).add(0.35))
      colour.assign(mix(colour, vec3(0.165, 0.149, 0.127).mul(fine), dust.mul(0.45)))
      colour.mulAssign(float(1).sub(smoothstep(0.34, 0.05, d.x).mul(small.mul(0.4).add(0.3))))
      rough.assign(clamp(relief.z.mul(0.24).add(0.74).sub(worn.mul(0.17)).sub(oil.mul(0.24)).sub(drops.mul(0.15)), 0.3, 1))
      crease.assign(float(1).sub(crack.mul(0.5)))
      // It gathers along the kerb, in the tracks of the wheels and between the grains.
      stands.assign(onTar(hollow, d.x).add(worn.mul(0.035)).add(old.mul(0.03)).add(crack.mul(0.05)).sub(fine.x.sub(1).mul(0.05)))
    }).ElseIf(is(1), () => {
      const p = askew.div(1.45)
      const r = look.rough(S.sett, p)
      colour.assign(look.grain(S.sett, p).mul(vec3(0.215, 0.202, 0.188)).mul(mid.mul(0.35).add(0.8)).mul(small.mul(0.3).add(0.85)))
      slope.assign(r.xy.mul(1.1))
      rough.assign(r.z.mul(0.6).add(0.16))
      walked(float(0))
      stands.assign(hollow.sub(0.62).add(smoothstep(0.9, 0.4, look.grain(S.sett, p).x).mul(0.07)))
    }).ElseIf(is(2).and(square.before.greaterThan(-6.8)), () => {
      // The Plaza Mayor: reddish setts between bands of grey and of cream ones, broad old slabs along the houses.
      const { p, dark, light: pale, slab, grate } = square, q = p.div(0.9), r = look.rough(S.sett, q), g = look.grain(S.sett, q)
      const st = stones(p, 0.94, 0.62, 0.005), v = dice(st.cell).toVar(), place = p.div(0.8).add(v.mul(3)), joint = st.joint.mul(slab)
      const setts = g.mul(mix(mix(vec3(0.268, 0.222, 0.19), vec3(0.4, 0.372, 0.318), pale), vec3(0.15, 0.158, 0.163), dark)).mul(mid.mul(0.3).add(0.82)).mul(small.mul(0.26).add(0.86))
      const slabs = mix(vec3(0.178, 0.178, 0.176), vec3(0.262, 0.258, 0.248), v).mul(mix(vec3(1), look.grain(S.granite, place), 0.85)).mul(mix(0.86, 1.06, big))
      colour.assign(mix(setts, slabs, slab))
      slope.assign(mix(r.xy.mul(1.1), look.rough(S.granite, place).xy.mul(0.25).add(vec2(v, dice(st.cell.add(9.1))).sub(0.5).mul(0.04)), slab))
      rough.assign(mix(r.z.mul(0.6).add(0.16), mix(0.52, 0.74, v), slab))
      crease.assign(float(1).sub(joint.mul(0.45)))
      walked(joint)
      stands.assign(hollow.sub(0.62).add(mix(smoothstep(0.9, 0.4, g.x).mul(0.07), st.joint.mul(0.05).add(v.sub(0.5).mul(0.045)), slab)))
      // Bars of iron over the dark below.
      const bars = abs(fract(p.div(0.11)).sub(0.5)), open_ = step(max(bars.x, bars.y), 0.36), clear_ = smoothstep(0.06, 0.02, fwidth(p.x).add(fwidth(p.y)))
      colour.assign(mix(colour, vec3(0.062, 0.058, 0.055).mul(mix(0.55, mix(1.1, 0.12, open_), clear_)), grate))
      rough.assign(mix(rough, 0.5, grate)); slope.mulAssign(float(1).sub(grate)); stands.assign(mix(stands, -1, grate))
      // Under the houses it stays dry, but for the wind that carries some in.
      stands.subAssign(smoothstep(-0.1, -1.1, square.before))
    }).ElseIf(is(2), () => {
      // Granite slabs in running bond, no two alike.
      const st = stones(askew, 0.6, 0.4, 0.004)
      const v = dice(st.cell).toVar(), other = dice(st.cell.add(9.1)).toVar()
      const place = askew.div(0.8).add(v.mul(3)).toVar()
      const g = look.grain(S.granite, place)
      colour.assign(mix(vec3(0.232, 0.223, 0.21), vec3(0.33, 0.315, 0.29), v).mul(mix(vec3(1), g, 0.85)).mul(mix(0.84, 1.06, big)))
      colour.mulAssign(mix(vec3(1), vec3(1.13, 1.0, 0.88), step(0.86, other))).mulAssign(mix(1, 0.78, step(other, 0.06)))
      rough.assign(mix(0.55, 0.78, v).add(st.joint.mul(0.2)))
      // Each lies a hair out of true.
      slope.assign(look.rough(S.granite, place).xy.mul(0.22).add(vec2(v, other).sub(0.5).mul(0.035)))
      crease.assign(float(1).sub(st.joint.mul(0.45)))
      walked(st.joint)
      stands.assign(hollow.sub(0.62).add(st.joint.mul(0.05)).add(v.sub(0.5).mul(0.045)).sub(g.x.sub(1).mul(0.03)))
    }).ElseIf(is(8), () => {
      // The city's cement tile: twenty centimetres, four studs to each.
      const st = stones(askew, 0.4, 0.4, 0.0035), inner = stones(askew.add(0.1), 0.1, 0.1, 0.004)
      const v = dice(st.cell).toVar(), other = dice(st.cell.add(4.4)).toVar()
      const place = askew.div(1.3).add(v.mul(5)).toVar()
      colour.assign(mix(vec3(0.226, 0.218, 0.207), vec3(0.292, 0.281, 0.264), v).mul(look.grain(S.concrete, place)).mul(look.grain(S.asphalt, askew.div(0.7)).mul(0.35).add(0.65)).mul(mix(0.8, 1.05, big)))
      // Some were laid anew.
      const fresh = step(0.6, noise(floor(askew.div(1.6)).mul(0.37))).mul(step(0.5, other))
      colour.mulAssign(mix(vec3(1), vec3(1.16, 1.13, 1.08), fresh)).mulAssign(mix(1, 0.8, step(other, 0.04)))
      colour.mulAssign(float(1).sub(inner.joint.mul(0.26)))
      const relief = look.rough(S.concrete, place)
      rough.assign(relief.z.mul(0.35).add(0.5))
      slope.assign(relief.xy.mul(0.5).add(vec2(v, other).sub(0.5).mul(0.03)))
      crease.assign(float(1).sub(st.joint.mul(0.4)))
      walked(st.joint)
      stands.assign(hollow.sub(0.625).add(max(st.joint, inner.joint).mul(0.05)).add(v.sub(0.5).mul(0.03)))
    }).ElseIf(is(7).or(is(9)), () => {
      // Kerbs of granite a metre long, chipped and rubbed by tyres.
      const run = at.x.add(at.y).mul(0.72)
      const along = fract(run), stone = dice(vec2(floor(run), 3))
      const joint = smoothstep(0.012, 0.003, min(along, float(1).sub(along)))
      const g = look.grain(S.granite, vec2(at.x.add(at.y), positionWorld.y.add(at.x.sub(at.y))).div(0.55).add(stone.mul(3)))
      colour.assign(g.mul(mix(vec3(0.27, 0.262, 0.25), vec3(0.36, 0.348, 0.328), stone)).mul(float(1).sub(joint.mul(0.62))).mul(mid.mul(0.3).add(0.74)))
      colour.mulAssign(float(1).sub(smoothstep(0.55, 0.85, noise(vec2(at.x.add(at.y), positionWorld.y.add(at.x.sub(at.y))).mul(6.3))).mul(0.28)))
      // The upright side is dark with rubber and splashes.
      const side = smoothstep(0.8, 0.3, normalWorldGeometry.y)
      colour.mulAssign(float(1).sub(side.mul(small.mul(0.25).add(0.22))))
      rough.assign(0.74)
      crease.assign(mix(1, 0.75, step(8.5, tag)))
      stands.assign(hollow.sub(0.68))
    }).ElseIf(is(4), () => {
      const g = look.tint(S.grass, at.div(1.6)).mul(0.62).add(look.tint(S.grass, askew.div(3.7)).mul(0.5))
      // Dry and trodden in places, clumps that differ, darker down between the blades.
      const dry = smoothstep(0.45, 0.8, noise(at.mul(0.19).add(3)).mul(0.6).add(noise(at.mul(0.9).add(31)).mul(0.4)))
      colour.assign(g.mul(mix(vec3(0.56, 0.58, 0.42), vec3(0.78, 0.7, 0.5), big)).mul(mid.mul(0.6).add(0.5)).mul(small.mul(0.5).add(0.72)))
      colour.assign(mix(colour, vec3(dot(colour, vec3(0.21, 0.72, 0.07))).mul(vec3(1.5, 1.2, 0.72)), dry.mul(0.55)))
      crease.assign(small.mul(0.35).add(0.65))
      slope.assign(look.rough(S.grass, at.div(1.6)).xy.mul(0.9))
      rough.assign(0.95)
    }).ElseIf(is(10), () => {
      // The Plaza de Oriente: broad pale slabs, and what is set into them.
      const { p, lay, white, dark, warm, pale, pebbles, grate } = laid(at), st = stones(lay, 1.15, 0.72, 0.005), v = dice(st.cell).toVar(), other = dice(st.cell.add(9.1)).toVar(), place = lay.div(0.9).add(v.mul(3)).toVar()
      const g = look.grain(S.granite, place), cobble = look.grain(S.sett, p.div(0.62)), bed = look.rough(S.sett, p.div(0.62)), set = max(warm, pebbles).toVar(), joint = st.joint.mul(float(1).sub(set)).toVar()
      const slabs = mix(vec3(0.36, 0.36, 0.35), vec3(0.455, 0.448, 0.425), v).mul(mix(vec3(1), g, 0.8)).mul(mix(1, 0.86, step(other, 0.12)))
      const small_ = cobble.mul(vec3(0.42, 0.348, 0.252)).mul(small.mul(0.24).add(0.86))
      colour.assign(mix(slabs, small_, set).mul(mix(0.88, 1.05, big)))
      colour.assign(mix(colour, colour.mul(vec3(0.6, 0.62, 0.65)), dark)).assign(mix(colour, vec3(0.6, 0.585, 0.55).mul(mix(vec3(1), g, 0.7)), max(white, pale)))
      rough.assign(mix(mix(0.5, 0.74, v), 0.82, set))
      slope.assign(mix(look.rough(S.granite, place).xy.mul(0.22).add(vec2(v, other).sub(0.5).mul(0.03)), bed.xy.mul(0.85), set))
      crease.assign(float(1).sub(joint.mul(0.42)))
      walked(joint)
      stands.assign(hollow.sub(0.68).add(mix(joint.mul(0.05).add(v.sub(0.5).mul(0.045)), smoothstep(0.9, 0.4, cobble.x).mul(0.06), set)))
      const bars = abs(fract(p.div(0.11)).sub(0.5)), open_ = step(max(bars.x, bars.y), 0.36), clear_ = smoothstep(0.06, 0.02, fwidth(p.x).add(fwidth(p.y)))
      colour.assign(mix(colour, vec3(0.062, 0.06, 0.058).mul(mix(0.55, mix(1.1, 0.12, open_), clear_)), grate))
      rough.assign(mix(rough, 0.5, grate)); slope.mulAssign(float(1).sub(grate)); stands.assign(mix(stands, -1, grate))
    }).ElseIf(is(17), () => {
      // The Plaza de la Armería: panels of pale setts in frames of dark slabs before the palace, bands of granite in fine grey ground before the cathedral.
      const f = flags(at), st = stones(f.p, 1.2, 0.6, 0.005), v = dice(st.cell).toVar(), other = dice(st.cell.add(9.1)).toVar(), place = f.p.div(0.9).add(v.mul(3)).toVar(), g = look.grain(S.granite, place)
      const fine = f.p.div(0.7), cobble = look.grain(S.sett, fine), bed = look.rough(S.sett, fine), grit = look.grain(S.asphalt, at.div(1.1)), relief = look.rough(S.asphalt, at.div(1.1))
      const slabs = mix(vec3(0.27, 0.262, 0.245), vec3(0.345, 0.333, 0.31), v).mul(mix(vec3(1), g, 0.85)).mul(mix(1, 0.86, step(other, 0.14)))
      const plain = vec3(0.235, 0.23, 0.22).mul(mix(vec3(1), grit, 0.55)).mul(mid.mul(0.2).add(0.88))
      const loose = float(1).sub(f.court).mul(float(1).sub(f.bands)).toVar(), joint = st.joint.mul(float(1).sub(max(f.pale, loose))).toVar()
      colour.assign(mix(slabs, vec3(0.53, 0.505, 0.45).mul(cobble).mul(small.mul(0.2).add(0.86)), f.pale)).assign(mix(colour, slabs.mul(vec3(0.54, 0.57, 0.62)), f.dark)).assign(mix(colour, slabs.mul(1.42), f.bands)).assign(mix(colour, plain, loose)).mulAssign(mix(0.88, 1.05, big))
      rough.assign(mix(mix(mix(0.52, 0.76, v), 0.84, f.pale), 0.88, loose))
      slope.assign(mix(mix(look.rough(S.granite, place).xy.mul(0.24).add(vec2(v, other).sub(0.5).mul(0.03)), bed.xy.mul(0.85), f.pale), relief.xy.mul(0.7), loose))
      crease.assign(float(1).sub(joint.mul(0.42)))
      // Chewing gum shows on slabs, hardly on the rough ground.
      const fresh = colour.toVar(); walked(joint); colour.assign(mix(colour, fresh, loose.mul(0.75)))
      stands.assign(hollow.sub(0.68).add(mix(joint.mul(0.05).add(v.sub(0.5).mul(0.045)), smoothstep(0.9, 0.4, cobble.x).mul(0.06), f.pale)))
    }).ElseIf(is(12), () => {
      // The Plaza de España: slabs nearly white, cut into triangles, bands of cobbles and of small stones between them.
      const f = spanish(at, dice), v = dice(f.cell).toVar(), other = dice(f.cell.add(9.1)).toVar(), place = at.div(0.95).add(v.mul(3)).toVar(), set = saturate(max(max(f.cobbles, f.dark), max(f.lattice.mul(0.75), f.hollow))).toVar()
      const g = look.grain(S.granite, place), fine = f.lay.div(0.5), cobble = look.grain(S.sett, fine), bed = look.rough(S.sett, fine)
      const slabs = mix(vec3(0.42, 0.413, 0.39), vec3(0.52, 0.512, 0.485), v).mul(mix(vec3(1), g, 0.75)).mul(mix(1, 0.86, step(other, 0.16)))
      // Red and brown stones among grey ones, in patches as they came from the heap.
      const red = mix(vec3(0.34, 0.248, 0.205), vec3(0.275, 0.19, 0.145), smoothstep(0.4, 0.7, noise(at.mul(0.5).add(7)))).mul(cobble).mul(small.mul(0.24).add(0.9))
      const cream = mix(vec3(0.44, 0.365, 0.32), vec3(0.23, 0.15, 0.115), f.mesh).mul(mix(vec3(1), g, 0.6))
      const pebble = mix(vec3(0.36, 0.312, 0.268), vec3(0.43, 0.408, 0.378), f.floor).mul(mix(cobble, g, f.floor)).mul(noise(at.mul(0.7).add(3)).mul(0.3).add(0.84))
      colour.assign(mix(slabs, red, f.cobbles)).assign(mix(colour, cream, f.lattice)).assign(mix(colour, pebble, f.hollow))
      colour.assign(mix(colour, vec3(0.205, 0.125, 0.092).mul(cobble), max(f.dark, f.brown.mul(0.8)))).assign(mix(colour, vec3(0.6, 0.585, 0.55), max(f.studs, f.discs.mul(0.55)))).mulAssign(mix(0.88, 1.05, big))
      rough.assign(mix(mix(0.5, 0.74, v), 0.82, set))
      slope.assign(mix(look.rough(S.granite, place).xy.mul(0.22).add(vec2(v, other).sub(0.5).mul(0.03)), bed.xy.mul(0.8), set.mul(float(1).sub(f.floor.mul(0.7)))))
      crease.assign(float(1).sub(max(f.joint, f.mesh.mul(0.5)).mul(0.42)))
      walked(f.joint)
      colour.assign(mix(colour, vec3(0.19, 0.135, 0.062), f.medal)); rough.assign(mix(rough, 0.45, f.medal))
      // The hollow is where the water stays longest.
      stands.assign(hollow.sub(0.68).add(f.floor.mul(0.09)).add(mix(f.joint.mul(0.05).add(v.sub(0.5).mul(0.045)), smoothstep(0.9, 0.4, cobble.x).mul(0.06), set)))
    }).ElseIf(is(15), () => {
      // The island of the Puerta de Alcalá: firm sand, pale slabs about the gate, small setts towards the crossings.
      const { p, slabs, setts } = isle(at, small), st = stones(p, 1.2, 0.6, 0.004), v = dice(st.cell).toVar(), other = dice(st.cell.add(9.1)).toVar(), place = p.div(0.9).add(v.mul(3)).toVar(), hard = max(slabs, setts).toVar(), joint = st.joint.mul(slabs)
      const g = look.grain(S.granite, place), fine = p.div(0.78), cobble = look.grain(S.sett, fine), bed = look.rough(S.sett, fine), loose = look.grain(S.sand, at.div(2.4)), trodden = look.rough(S.sand, at.div(2.4))
      const sand = loose.mul(mix(vec3(0.33, 0.262, 0.188), vec3(0.405, 0.332, 0.246), big)).mul(small.mul(0.2).add(0.88)).mul(mid.mul(0.2).add(0.9))
      const flat_ = mix(vec3(0.345, 0.338, 0.318), vec3(0.43, 0.42, 0.392), v).mul(mix(vec3(1), g, 0.8)).mul(mix(1, 0.88, step(other, 0.14)))
      colour.assign(mix(sand, mix(flat_, cobble.mul(vec3(0.43, 0.402, 0.358)).mul(small.mul(0.2).add(0.88)), setts), hard).mul(mix(0.88, 1.05, big)))
      rough.assign(mix(0.95, mix(mix(0.52, 0.74, v), 0.8, setts), hard))
      slope.assign(mix(trodden.xy.mul(0.4), mix(look.rough(S.granite, place).xy.mul(0.22).add(vec2(v, other).sub(0.5).mul(0.03)), bed.xy.mul(0.85), setts), hard))
      crease.assign(float(1).sub(joint.mul(0.42)))
      // On sand nothing sticks.
      const clean = colour.toVar()
      walked(joint)
      colour.assign(mix(clean, colour, hard))
      stands.assign(hollow.sub(0.69).add(mix(float(0), mix(joint.mul(0.05).add(v.sub(0.5).mul(0.045)), smoothstep(0.9, 0.4, cobble.x).mul(0.06), setts), hard)))
    }).ElseIf(is(16), () => {
      // The square behind the gate of the Retiro: slabs of granite apart from each other in a bed of pebbles.
      const { p, slab, cell, white } = court(at), v = dice(cell).toVar(), other = dice(cell.add(9.1)).toVar(), place = p.div(0.9).add(v.mul(3)).toVar(), g = look.grain(S.granite, place), fine = p.div(0.55), cobble = look.grain(S.sett, fine), bed = look.rough(S.sett, fine), stone = max(slab, white).toVar()
      const slabs = mix(vec3(0.33, 0.318, 0.292), vec3(0.42, 0.405, 0.372), v).mul(mix(vec3(1), g, 0.85)).mul(mix(1, 0.86, step(other, 0.16)))
      colour.assign(mix(cobble.mul(vec3(0.3, 0.254, 0.196)).mul(small.mul(0.3).add(0.82)), slabs, slab).mul(mix(0.88, 1.05, big)))
      colour.assign(mix(colour, vec3(0.6, 0.585, 0.55).mul(mix(vec3(1), g, 0.6)), white))
      rough.assign(mix(0.88, mix(0.52, 0.74, v), stone))
      slope.assign(mix(bed.xy.mul(0.9), look.rough(S.granite, place).xy.mul(0.24).add(vec2(v, other).sub(0.5).mul(0.03)), stone))
      crease.assign(mix(0.78, 1, stone))
      walked(float(1).sub(stone).mul(0.4))
      stands.assign(hollow.sub(0.66).add(float(1).sub(stone).mul(0.05)).add(v.sub(0.5).mul(0.04)))
    }).ElseIf(is(13), () => {
      // Brown asphalt for bicycles, with a broken white line along its middle.
      const way = path(at), g = look.grain(S.asphalt, at.div(1.1)), relief = look.rough(S.asphalt, at.div(1.1)), blur = fwidth(at.x).add(fwidth(at.y)).mul(0.5)
      colour.assign(mix(vec3(0.118, 0.07, 0.05), vec3(0.155, 0.094, 0.068), big.mul(0.5).add(mid.mul(0.5))).mul(g))
      const paint_ = smoothstep(float(0.05).add(blur), float(0.05).sub(blur), way.x).mul(step(fract(way.y.div(2.4)), 0.42)).mul(smoothstep(0.35, 0.75, g.x.add(small.mul(0.3)))).mul(float(0.1).div(blur.add(0.1)).mul(1.4).min(1))
      colour.assign(mix(colour, vec3(0.52, 0.51, 0.48), paint_.mul(0.85)))
      slope.assign(relief.xy.mul(0.8)); rough.assign(clamp(relief.z.mul(0.24).add(0.72), 0.3, 1))
      walked(float(0))
      stands.assign(hollow.sub(0.66))
    }).ElseIf(is(11), () => {
      // Beds that have been dug over.
      colour.assign(look.grain(S.sand, at.div(0.9)).mul(mix(vec3(0.115, 0.062, 0.034), vec3(0.17, 0.098, 0.056), small)).mul(mid.mul(0.4).add(0.7)))
      slope.assign(look.rough(S.sand, at.div(0.9)).xy.mul(1.4))
      rough.assign(0.97)
    }).ElseIf(is(14), () => {
      // Planted beds: bark and dark soil; from afar the plants run together in patches, see espana/planting.ts.
      const { tuft, shrub, bloom } = patches((p: Node) => noise(p), at), afar = smoothstep(24, 95, near).mul(0.72), leaf = noise(at.mul(5.3)).mul(0.5).add(small.mul(0.5))
      const bark = look.grain(S.sand, at.div(0.7)).mul(mix(vec3(0.05, 0.034, 0.024), vec3(0.098, 0.066, 0.045), noise(at.mul(9.1)))).mul(mid.mul(0.4).add(0.75))
      const green = GROWTH.tuft.map((v, k) => tuft.mul(v).add(shrub.mul(GROWTH.shrub[k])).add(bloom.mul(GROWTH.bloom[k])))
      const { here, grey } = planted(at), own = mix(vec3(green[0], green[1], green[2]), mix(vec3(...ROSEMARY), vec3(...SILVER), grey), here)
      colour.assign(mix(bark, own.mul(leaf.mul(0.9).add(0.35)), afar))
      slope.assign(look.rough(S.sand, at.div(0.7)).xy.mul(1.5)); crease.assign(leaf.mul(0.3).add(0.7)); rough.assign(0.97)
    }).ElseIf(is(5), () => {
      colour.assign(look.grain(S.sand, at.div(2.4)).mul(mix(vec3(0.36, 0.285, 0.195), vec3(0.44, 0.36, 0.255), big)).mul(small.mul(0.24).add(0.86)).mul(mid.mul(0.2).add(0.88)))
      slope.assign(look.rough(S.sand, at.div(2.4)).xy.mul(0.5))
      rough.assign(0.95)
      stands.assign(hollow.sub(0.71))
    }).Else(() => {
      slope.assign(ripples(at, near))
      colour.assign(vec3(0.016, 0.034, 0.03))
      rough.assign(0.08)
      open.assign(1)
    })
    // Dark at the foot of the walls.
    const foot = smoothstep(0.0, 1.1, d.y)
    colour.mulAssign(mix(1, foot.mul(0.25).add(0.75), step(0.5, tag)))
    crease.mulAssign(foot.mul(0.35).add(0.65))
    const wet = soak({ colour, rough, slope, stands, lying: smoothstep(0.7, 0.92, normalWorldGeometry.y) })
    // Basins and ponds, see mirrors.ts.
    wet.assign(mix(wet, vec2(1, 2), open))
    const fade = saturate(float(1).sub(near.div(140)))
    slope.mulAssign(fade)
    const leaves = strewn(light, at)
    // Nothing comes to rest on an upright side.
    const lies = leaves.cover.mul(step(0.5, rough)).mul(smoothstep(0.6, 0.85, normalWorldGeometry.y))
    colour.assign(mix(colour, leaves.colour, lies))
    slope.assign(mix(slope, leaves.slope, lies))
    rough.assign(mix(rough, 0.72, lies))
    wet.x.mulAssign(float(1).sub(lies))
    return { colour, rough, slope, crease, wet }
  })
  const face = normalize(normalWorldGeometry)
  const normal = normalize(vec3(face.x.add(made.slope.x), face.y, face.z.add(made.slope.y)))
  const material = light.dress(settled(new THREE.MeshStandardNodeMaterial()), { albedo: made.colour, rough: made.rough, normal, crease: made.crease, wet: made.wet })
  const group = squares(city.ground, true, material), over = squares(surface(), true, material)
  group.name = 'ground'; over.name = 'bridge'
  // The street on the bridge is of the same stuff, but no part of the ground.
  group.add(over)
  return group
}

/** Rows of curved tiles, or gravel and felt; the colours come from the picture taken from the air. */
export function buildRoofs(city: City, light: Light, air: THREE.Texture) {
  const { blocks } = city, turn = layOf(city)
  const lay = varying(attribute('lay', 'vec3')), at = positionWorld.xz, tiled = lay.z
  const near = positionWorld.sub(cameraPosition).length(), close = smoothstep(260, 60, near)
  // Close by the picture is too coarse: only its colours are kept.
  const photo = texture(air, at.div(vec2(W, H)).add(0.5)), sharp = photo.rgb, soft = photo.level(3.2 - sooner).rgb
  const seen = mix(sharp, soft, close.mul(0.85))
  const f = finding(() => {
    // The picture was taken with sun and shade in it: lift the shade a little.
    const bright = dot(seen, vec3(0.3, 0.59, 0.11))
    const base = seen.mul(mix(1.7, 0.95, smoothstep(0.02, 0.3, bright))).toVar()
    // Tiles run down the slope, along or across the house.
    const n = normalWorldGeometry, along = dot(at, lay.xy), across = dot(at, vec2(lay.y.negate(), lay.x))
    const turned = step(abs(dot(n.xz, vec2(lay.y.negate(), lay.x))), abs(dot(n.xz, lay.xy)))
    // Up the slope is against the way its normal leans.
    const lean = mix(dot(n.xz, vec2(lay.y.negate(), lay.x)), dot(n.xz, lay.xy), turned), row = roundTiles(mix(along, across, turned), mix(across, along, turned).mul(step(0, lean).mul(-2).add(1))), moss = mossy(at)
    // Felt lies in strips of a metre; rain leaves rings.
    const grain = light.look.grain(S.concrete, at.div(1.7)), strip = smoothstep(0.03, 0.012, abs(fract(along).sub(0.5)))
    const stain = smoothstep(0.35, 0.75, noise(at.mul(0.33))).mul(0.3).add(0.8)
    const plain = grain.mul(stain).mul(float(1).sub(strip.mul(0.25).mul(step(0.5, dice(floor(at.div(40)))))))
    const detail = mix(mix(vec3(1), plain, close), row.colour, tiled)
    base.mulAssign(detail)
    base.assign(mix(base, vec3(0.12, 0.11, 0.06), moss.mul(tiled).mul(0.45)))
    return { colour: base, rough: float(0.88), slope: vec2(row.slope.mul(tiled), 0) }
  })
  const material = light.dress(settled(new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide })), { albedo: f.colour, rough: f.rough, normal: bend(normalize(normalWorldGeometry), f.slope) })
  const group = squares(city.roof, true, material, (g) => {
    const { tag } = city.roof, a = new Float32Array(tag.length * 3)
    for (let i = 0; i < tag.length; i++) { a[i * 3] = Math.cos(turn[tag[i]]); a[i * 3 + 1] = Math.sin(turn[tag[i]]); a[i * 3 + 2] = (blocks[tag[i] * BLOCK.width + BLOCK.flags] & 4) / 4 }
    g.setAttribute('lay', new THREE.BufferAttribute(a, 3))
  })
  group.name = 'roofs'
  return group
}
void [Fn, hash, uv, length, max, normalLocal]
