/** What everybody knows Madrid by: gates, fountains, riders of bronze, and the tops of the great houses. */
import * as THREE from 'three/webgpu'
import { SHADOW_LAYER } from '../core/herd'
import type { Light } from '../look/lit'
import { bend, S } from '../look/surfaces'
import { abs, attribute, finding, float, floor as down, fract, fwidth, max, mix, normalWorldGeometry, positionWorld, select, smoothstep, step, varying, vec2, vec3 } from '../look/tsl'
import type { City } from './data'
import { noise } from './ground'
import type { Layout } from './layout'
import { Faces, models } from './models'
import { clock, type Pole } from './props'

/** up: metres over the street in front of the house below; without it the thing stands on the ground. */
interface Spot { name: string; x: number; z: number; turn: number; up?: number }
/** The turn that makes a thing look along (dx, dz). */
const facing = (dx: number, dz: number) => Math.atan2(-dx, dz)
const PALACE = facing(-0.777, -0.63)

export const SPOTS: Spot[] = [
  { name: 'alcala', x: 871.9, z: -49.8, turn: facing(0.988, -0.157) },
  { name: 'cibeles', x: 501.2, z: 18.7, turn: facing(-0.993, 0.116) },
  { name: 'neptuno', x: 407.8, z: 470.5, turn: facing(-0.93, -0.366) },
  { name: 'carlos', x: -430.3, z: 297.8, turn: facing(-0.63, 0.777) },
  { name: 'felipe', x: -714.3, z: 445.2, turn: facing(0.998, -0.055) },
  { name: 'oso', x: -309.1, z: 269.1, turn: facing(-0.19, -0.98) },
  { name: 'metropolis', x: 144.6, z: 73.4, turn: facing(1, 0.1), up: 9.7 + 26.8 },
  { name: 'telefonica', x: -248.6, z: -90.3, turn: 0.105, up: 22.5 + 56.4 },
  { name: 'capitol', x: -629.8, z: -98.6, turn: facing(1, 0), up: 16.3 + 49.5 },
  { name: 'correos', x: -409.6, z: 321.1, turn: -0.122, up: 10.3 + 23.1 },
  { name: 'palace', x: 584.5, z: 60.5, turn: PALACE, up: 7.8 + 24 },
  { name: 'turret', x: 591.7, z: 30.7, turn: PALACE, up: 7.8 + 20.7 },
  { name: 'turret', x: 557, z: 73.6, turn: PALACE, up: 7.8 + 20.7 },
  { name: 'spire', x: -731, z: 399.6, turn: -0.052, up: 11.8 + 19.4 },
  { name: 'spire', x: -700, z: 398.4, turn: -0.052, up: 11.8 + 19.4 },
]
/** What stands on the ground: from x to x, half the depth, 1 for round. The gate is open between its piers. */
const FEET: Record<string, [number, number, number, number][]> = {
  alcala: [[-24.4, -21.45, 3.6, 0], [-17.75, -12.35, 4.3, 0], [-6.85, -2.75, 4.6, 0], [2.75, 6.85, 4.6, 0], [12.35, 17.75, 4.3, 0], [21.45, 24.4, 3.6, 0]],
  cibeles: [[-5.2, 5.2, 7.4, 1]], neptuno: [[-7.7, 7.7, 7.7, 1]], carlos: [[-1.9, 1.9, 3, 0]], felipe: [[-2.35, 2.35, 3.45, 0]], oso: [[-1.45, 1.45, 1.6, 0]],
}

/** Small round posts along the outline, for wheels and feet alike. */
export function outline(name: string): Pole[] {
  const out: Pole[] = [], R = 0.45
  for (const [x0, x1, deep, round] of FEET[name] ?? []) {
    const hx = (x1 - x0) / 2 - R, hz = deep - R, mx = (x0 + x1) / 2, long = round ? 2 * Math.PI * Math.sqrt((hx * hx + hz * hz) / 2) : 4 * (hx + hz), n = Math.ceil(long / 0.75)
    for (let i = 0; i < n; i++) {
      const t = i / n
      if (round) { out.push({ x: mx + Math.cos(t * Math.PI * 2) * hx, z: Math.sin(t * Math.PI * 2) * hz, r: R }); continue }
      let d = t * long
      const side: [number, (u: number) => [number, number]][] = [[2 * hx, (u) => [-hx + u, -hz]], [2 * hz, (u) => [hx, -hz + u]], [2 * hx, (u) => [hx - u, hz]], [2 * hz, (u) => [-hx, hz - u]]]
      for (const [l, at] of side) { if (d <= l) { const [x, z] = at(d); out.push({ x: mx + x, z, r: R }); break } d -= l }
    }
  }
  return out
}

const TEXTURE: Record<string, number> = { stone: 1, granite: 1, marble: 5, slate: 2, water: 3, brick: 4 }

const GRANITE = [0.36, 0.35, 0.33], LIME = [0.5, 0.46, 0.39]

/** The stone rims of the ponds and the insides of the ways through houses. */
function masonry(city: City, gates: Layout['gates'], poles: Pole[]) {
  const f = new Faces(), stone = [0.8, 0, 0, 1], bare = [0.85, 0, 0, 5]
  for (const ring of city.town.ponds) {
    const mx = ring.reduce((s, p) => s + p[0], 0) / ring.length, mz = ring.reduce((s, p) => s + p[1], 0) / ring.length
    // The basins of the great fountains have their own.
    if (SPOTS.some((s) => FEET[s.name] && Math.hypot(s.x - mx, s.z - mz) < 9 && ring.every((p) => Math.hypot(p[0] - s.x, p[1] - s.z) < 8.5))) continue
    const pts = ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1] ? ring.slice(0, -1) : ring
    if (pts.length < 3) continue
    const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0), way = area > 0 ? 1 : -1
    const out = pts.map((p, i) => {
      const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length], la = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1
      const nx = (p[1] - a[1]) / la + (b[1] - p[1]) / lb, nz = -(p[0] - a[0]) / la - (b[0] - p[0]) / lb, l = Math.hypot(nx, nz) || 1
      return [(nx / l) * way, (nz / l) * way]
    })
    const at = (i: number, by: number, up: number) => { const p = pts[i], n = out[i]; return [p[0] + n[0] * by, city.land.at(p[0], p[1]) + up, p[1] + n[1] * by] }
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length
      const strip = (b0: number, u0: number, b1: number, u1: number) => { const q = [at(i, b0, u0), at(j, b0, u0), at(j, b1, u1), at(i, b1, u1)]; f.quad(...(way > 0 ? [q[1], q[0], q[3], q[2]] : q) as [number[], number[], number[], number[]], GRANITE, stone) }
      strip(0.42, -0.4, 0.42, 0.5); strip(0.42, 0.5, -0.12, 0.5); strip(-0.12, 0.5, -0.12, -0.2)
      const long = Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]), n = Math.max(1, Math.ceil(long / 0.8))
      for (let k = 0; k < n; k++) poles.push({ x: pts[i][0] + ((pts[j][0] - pts[i][0]) * k) / n, z: pts[i][1] + ((pts[j][1] - pts[i][1]) * k) / n, r: 0.42 })
    }
  }
  for (const g of gates) {
    const long = Math.hypot(g.x1 - g.x0, g.z1 - g.z0), dx = (g.x1 - g.x0) / long, dz = (g.z1 - g.z0) / long, h = g.wide / 2 + 0.02, top = g.top + 0.06, foot = Math.min(city.land.at(g.x0, g.z0), city.land.at(g.x1, g.z1)) - 0.5
    const p = (u: number, side: number, y: number) => [g.x0 + dx * u - dz * side, y, g.z0 + dz * u + dx * side], a = 0.3, b = long - 0.3
    f.quad(p(a, -h, foot), p(b, -h, foot), p(b, -h, top), p(a, -h, top), LIME, stone, true).quad(p(b, h, foot), p(a, h, foot), p(a, h, top), p(b, h, top), LIME, stone, true)
    f.quad(p(a, -h, top), p(b, -h, top), p(b, h, top), p(a, h, top), LIME, bare, true)
    // A lantern in the middle.
    const m = p(long / 2, 0, 0)
    f.box(m[0] - 0.14, top - 0.62, m[2] - 0.14, m[0] + 0.14, top - 0.24, m[2] + 0.14, [1, 0.82, 0.55], [0.4, 0, 5, 0]).box(m[0] - 0.17, top - 0.24, m[2] - 0.17, m[0] + 0.17, top, m[2] + 0.17, [0.02, 0.02, 0.02], [0.5, 0, 0, 0])
  }
  return f.build()
}

export async function buildLandmarks(city: City, light: Light, made: Layout) {
  const shapes = await models('./models/landmarks.glb', (m) => TEXTURE[m] ?? 0), group = new THREE.Group(), poles: Pole[] = [], look = light.look
  const feel = varying(attribute('feel', 'vec4')), tone = varying(attribute('tone', 'vec3')), at = positionWorld, n = normalWorldGeometry
  const is = (k: number) => step(abs(feel.w.sub(k)), 0.5)
  const f = finding(() => {
    // Laid on from the side the surface looks to.
    const a = abs(n), flat_ = select(a.y.greaterThan(0.7), at.xz, select(a.x.greaterThan(a.z), at.zy, at.xy)).toVar()
    const stone = is(1), marble = is(5), slate = is(2), water = is(3), brick = is(4), solid = max(stone, marble)
    const coarse = noise(flat_.mul(0.33)), fine = noise(flat_.mul(vec2(2.7, 0.6)).add(7)), grain = look.grain(S.concrete, flat_.div(1.9))
    const colour = tone.mul(mix(vec3(1), grain, solid.mul(0.75).add(0.1))).toVar()
    // Blocks of a hand's height and more, every row shifted by half.
    const row = flat_.y.div(0.62), c = vec2(flat_.x.div(1.24).add(down(row).mul(0.5)), row), edge = fract(c).sub(0.5).abs()
    const joint = max(smoothstep(0.5 - 0.016, 0.5, edge.y), smoothstep(0.5 - 0.009, 0.5, edge.x)).mul(stone).mul(step(a.y, 0.7)).mul(float(1).sub(smoothstep(0.03, 0.2, fwidth(flat_.y))))
    const each = noise(down(c).mul(3.7).add(0.5))
    colour.mulAssign(mix(1, each.mul(0.2).add(0.9), stone))
    colour.mulAssign(float(1).sub(joint.mul(0.45)))
    // Two centuries of soot and rain.
    colour.mulAssign(mix(vec3(1), mix(vec3(0.8, 0.77, 0.72), vec3(1.05), smoothstep(0.2, 0.62, coarse.mul(0.55).add(fine.mul(0.45)))), solid))
    const scale = fract(vec2(flat_.x.div(0.32).add(down(flat_.y.div(0.22)).mul(0.5)), flat_.y.div(0.22)))
    colour.mulAssign(mix(1, smoothstep(0, 0.16, scale.y).mul(0.4).add(0.68).mul(noise(down(flat_.div(vec2(0.32, 0.22))).mul(1.7)).mul(0.35).add(0.8)), slate))
    colour.assign(mix(colour, tone.mul(look.grain(S.brick, flat_.div(1.1))), brick))
    // Rain leaves the bronze green where it runs.
    const metal = step(0.3, feel.y).mul(step(feel.y, 0.9))
    colour.assign(mix(colour, vec3(0.11, 0.17, 0.13), metal.mul(smoothstep(0.45, 0.85, fine)).mul(smoothstep(-0.2, 0.7, n.y)).mul(0.6)))
    const t = clock.mul(0.7), wave = vec2(noise(at.xz.mul(2.7).add(t)).sub(0.5), noise(at.zx.mul(3.3).sub(t.mul(1.3))).sub(0.5)).mul(0.16).mul(water)
    const relief = look.rough(S.concrete, flat_.div(1.9)).xy.mul(solid).mul(0.35)
    return { colour, rough: feel.x, slope: wave.add(relief), crease: mix(1, 0.62, smoothstep(0.1, -0.7, n.y)).mul(float(1).sub(joint.mul(0.3))), metal: feel.y, glow: tone.mul(feel.z) }
  })
  const material = light.dress(new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide }), { albedo: f.colour, rough: f.rough, metal: f.metal, normal: bend(n, f.slope), face: n, crease: f.crease, glow: f.glow })
  for (const { name, x, z, turn, up } of SPOTS) {
    const shape = shapes.get(name)!, y = up ?? city.land.at(x, z) + 0.13
    for (const shadow of [false, true]) {
      const mesh = new THREE.Mesh(shape, material)
      // Things turn as in the façades: x' = x cos - z sin.
      mesh.position.set(x, y, z)
      mesh.rotation.y = -turn
      mesh.updateMatrixWorld(true)
      mesh.matrixAutoUpdate = false
      mesh.castShadow = shadow
      mesh.receiveShadow = !shadow
      if (shadow) mesh.layers.set(SHADOW_LAYER)
      mesh.name = name
      group.add(mesh)
    }
    const c = Math.cos(turn), s = Math.sin(turn)
    for (const p of outline(name)) poles.push({ x: x + p.x * c - p.z * s, z: z + p.x * s + p.z * c, r: p.r })
  }
  const works = new THREE.Mesh(masonry(city, made.gates, poles), material)
  works.receiveShadow = true
  works.matrixAutoUpdate = false
  group.add(works)
  group.name = 'landmarks'
  return { group, poles }
}
