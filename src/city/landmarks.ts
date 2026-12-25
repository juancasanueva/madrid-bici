/** What everybody knows Madrid by: gates, fountains, riders of bronze, and the tops of the great houses. */
import * as THREE from 'three/webgpu'
import { SHADOW_LAYER } from '../core/herd'
import type { Light } from '../look/lit'
import { bend, S } from '../look/surfaces'
import { abs, attribute, finding, float, floor as down, fract, fwidth, max, mix, normalWorldGeometry, positionWorld, select, smoothstep, step, varying, vec2, vec3 } from '../look/tsl'
import { BLOCK, KERB, type City } from './data'
import { noise } from './ground'
import { lay, lumps, stand, straightened, type Dressed, type Piece } from './kits'
import { cupolas, HOUSE, type Layout } from './layout'
import { Faces, models } from './models'
import { clock, type Pole } from './props'

/** Without more it stands on the ground; or at the height `up`, on the roof of a house, or on the ground so many metres in front of it. */
interface Spot { name: string; x: number; z: number; turn: number; up?: number; roof?: number; before?: number; size?: number }
/** The turn that makes a thing look along (dx, dz). */
const facing = (dx: number, dz: number) => Math.atan2(-dx, dz)
const PALACE = facing(-0.777, -0.63)

export const SPOTS: Spot[] = [
  { name: 'alcala', x: 1171.9, z: -199.8, turn: facing(0.988, -0.157) },
  { name: 'cibeles', x: 801.2, z: -131.3, turn: facing(-0.993, 0.116) },
  { name: 'neptuno', x: 707.8, z: 320.5, turn: facing(-0.93, -0.366) },
  { name: 'carlos', x: -130.3, z: 147.8, turn: facing(-0.63, 0.777) },
  { name: 'felipe', x: -414.3, z: 295.2, turn: facing(0.998, -0.055) },
  { name: 'oso', x: -9.1, z: 119.1, turn: facing(-0.19, -0.98) },
  { name: 'metropolis', x: 444.6, z: -76.6, turn: facing(1, 0.1), up: 9.7 + 26.8 },
  { name: 'telefonica', x: 51.4, z: -240.3, turn: 0.105, up: 22.5 + 56.4 },
  { name: 'capitol', x: -329.8, z: -248.6, turn: facing(1, 0), up: 16.3 + 49.5 },
  { name: 'correos', x: -109.6, z: 171.1, turn: -0.122, up: 10.3 + 23.1 },
  { name: 'palace', x: 884.5, z: -89.5, turn: PALACE, up: 7.8 + 24 },
  { name: 'turret', x: 891.7, z: -119.3, turn: PALACE, up: 7.8 + 20.7 },
  { name: 'turret', x: 857, z: -76.4, turn: PALACE, up: 7.8 + 20.7 },
  { name: 'spire', x: -431, z: 249.6, turn: -0.052, up: 11.8 + 19.4 },
  { name: 'spire', x: -400, z: 248.4, turn: -0.052, up: 11.8 + 19.4 },
  { name: 'almudena', x: -1017, z: 208.8, turn: facing(0.113, -0.9936), before: 6 },
  { name: 'francisco', x: -1021.5, z: 843, turn: facing(0.945, -0.327), before: 33 },
  { name: 'clock', x: -990, z: 12.8, turn: facing(-0.11, 0.993), roof: HOUSE.palacio },
  { name: 'chapel', x: -989, z: -107, turn: facing(-0.11, 0.993), roof: HOUSE.palacio },
  { name: 'velazquez', x: 846, z: 488.6, turn: facing(-0.98, 0.196), before: 8 },
  { name: 'congreso', x: 511.7, z: 221.3, turn: facing(-0.363, 0.932), before: 10 },
  { name: 'debod', x: -1284.6, z: -669.9, turn: facing(0.966, -0.26) },
  { name: 'cervantes', x: -851, z: -571.5, turn: facing(-0.81, 0.59) },
  { name: 'oriente', x: -820.2, z: -33, turn: facing(0.99, -0.1), size: 0.8 },
]
const EAST = facing(1, 0.05), NORTH = facing(0.05, -1), SOUTH = facing(-0.05, 1)
/** Kings of stone, made for the cornice of the palace and too heavy for it, in the Plaza de Oriente and the Sabatini gardens. */
export const KINGS: [number, number, number][] = [
  ...[[-788.9, -93.7], [-780.7, -93], [-798.1, -94.5], [-827.1, -97], [-821.7, -96.4], [-853.7, -99.4], [-877.3, -101.3], [-870.8, -100.6], [-846.9, -98.6]].map(([x, z]) => [x, z, SOUTH] as [number, number, number]),
  ...[[-887.3, 22.5], [-879.9, 23.2], [-859.7, 25.1], [-855.2, 25.5], [-837.9, 27.1], [-832.7, 27.4], [-818.1, 29.1], [-807.8, 29.9], [-799.3, 30.6]].map(([x, z]) => [x, z, NORTH] as [number, number, number]),
  [-965, -205.9, SOUTH], [-991.9, -208.3, SOUTH], [-993.4, -189.5, NORTH], [-966.8, -186.6, EAST],
]
/** The railing before the Plaza de la Armería. */
const RAILS: [number, number, number, number][] = [[-957.5, 162.3, -1065.5, 153.2]]
/** What stands on the ground: from x to x, half the depth, 1 for round. The gate is open between its piers. */
const FEET: Record<string, [number, number, number, number][]> = {
  alcala: [[-24.4, -21.45, 3.6, 0], [-17.75, -12.35, 4.3, 0], [-6.85, -2.75, 4.6, 0], [2.75, 6.85, 4.6, 0], [12.35, 17.75, 4.3, 0], [21.45, 24.4, 3.6, 0]],
  cibeles: [[-5.2, 5.2, 7.4, 1]], neptuno: [[-7.7, 7.7, 7.7, 1]], carlos: [[-1.9, 1.9, 3, 0]], felipe: [[-2.35, 2.35, 3.45, 0]], oso: [[-1.45, 1.45, 1.6, 0]], king: [[-0.95, 0.95, 0.95, 0]],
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

const TEXTURE: Record<string, number> = { stone: 1, granite: 1, ashlar: 1, sand: 1, marble: 5, lime: 5, stucco: 5, slate: 2, water: 3, brick: 4 }

const GRANITE = [0.36, 0.35, 0.33], LIME = [0.5, 0.46, 0.39], ASHLAR = [0.47, 0.45, 0.41]

/** The stone rims of the ponds and the insides of the ways through houses. */
function masonry(city: City, gates: Layout['gates'], fronts: Dressed[], plain: Dressed[], poles: Pole[]) {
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
  // Where the street lies below the floor of a great house its wall goes on down in granite.
  for (const d of fronts) {
    const long = Math.hypot(d.x1 - d.x0, d.z1 - d.z0), n = Math.max(1, Math.round(long / 5)), nx = ((d.z1 - d.z0) / long) * 0.3, nz = (-(d.x1 - d.x0) / long) * 0.3
    for (let i = 0; i < n; i++) {
      const [ax, az, bx, bz] = [i / n, (i + 1) / n].flatMap((t) => [d.x0 + (d.x1 - d.x0) * t + nx, d.z0 + (d.z1 - d.z0) * t + nz]), low = Math.min(city.land.at(ax, az), city.land.at(bx, bz)) - 0.4
      if (low < d.foot - 0.45) f.quad([bx, low, bz], [ax, low, az], [ax, d.foot, az], [bx, d.foot, bz], GRANITE, stone).quad([bx, d.foot, bz], [ax, d.foot, az], [ax - nx, d.foot, az - nz], [bx - nx, d.foot, bz - nz], GRANITE, stone)
    }
  }
  for (const d of plain) f.quad([d.x1, d.foot, d.z1], [d.x0, d.foot, d.z0], [d.x0, d.top + 0.3, d.z0], [d.x1, d.top + 0.3, d.z1], ASHLAR, stone)
  return f.build()
}

export async function buildLandmarks(city: City, light: Light, made: Layout) {
  const shapes = await models('models/landmarks.glb.gz', (m) => TEXTURE[m] ?? 0), group = new THREE.Group(), poles: Pole[] = [], look = light.look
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
  const roofs = new Map<number, number>()
  for (let b = 0; b < city.blocks.length; b += BLOCK.width) { const house = city.blocks[b + BLOCK.flags] >> 3; if (house) roofs.set(house, Math.max(roofs.get(house) ?? -1e3, city.blocks[b + BLOCK.foot] + city.blocks[b + BLOCK.high])) }
  const add = (shape: THREE.BufferGeometry, shadow: boolean) => {
    const mesh = new THREE.Mesh(shape, material)
    mesh.castShadow = shadow
    mesh.receiveShadow = !shadow
    if (shadow) mesh.layers.set(SHADOW_LAYER)
    return mesh
  }
  const still = (o: THREE.Object3D) => { o.updateMatrixWorld(true); o.traverse((c) => (c.matrixAutoUpdate = false)); group.add(o) }
  const block = (name: string, x: number, z: number, turn: number) => { const c = Math.cos(turn), s = Math.sin(turn); for (const p of outline(name)) poles.push({ x: x + p.x * c - p.z * s, z: z + p.x * s + p.z * c, r: p.r }) }
  for (const { name, x, z, turn, up, roof, before = 0, size = 1 } of SPOTS) {
    const y = up ?? (roof ? roofs.get(roof)! : city.land.at(x - Math.sin(turn) * before, z + Math.cos(turn) * before) + KERB)
    for (const shadow of [false, true]) {
      const mesh = add(shapes.get(name)!, shadow)
      // Things turn as in the façades: x' = x cos - z sin.
      mesh.position.set(x, y, z)
      mesh.rotation.y = -turn
      mesh.scale.setScalar(size)
      mesh.name = name
      still(mesh)
    }
    block(name, x, z, turn)
  }
  // The great houses, bay by bay, then the railings and the kings.
  const fronts = straightened(made.dressed)
  for (const d of fronts) if (d.kit.ground) {
    const long = Math.hypot(d.x1 - d.x0, d.z1 - d.z0), nx = (d.z1 - d.z0) / long, nz = -(d.x1 - d.x0) / long
    d.foot = Math.min(...[0, 0.5, 1].map((t) => city.land.at(d.x0 + (d.x1 - d.x0) * t + nx, d.z0 + (d.z1 - d.z0) * t + nz))) + KERB
  }
  const { pieces, bare } = lay(fronts, shapes), small: Piece[] = []
  for (const [x0, z0, x1, z1] of RAILS) {
    const long = Math.hypot(x1 - x0, z1 - z0), n = Math.round(long / 5)
    for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / n, z = z0 + ((z1 - z0) * (i + 0.5)) / n; small.push(stand(shapes.get('rail')!, x, city.land.at(x, z) + KERB, z, Math.atan2(-(z1 - z0), -(x1 - x0)))) }
    for (let i = 0; i <= long; i += 0.8) poles.push({ x: x0 + ((x1 - x0) * i) / long, z: z0 + ((z1 - z0) * i) / long, r: 0.45 })
  }
  for (const c of cupolas(city, made.styles)) small.push(stand(shapes.get(c.kind ? 'corner_b' : 'corner_a')!, c.x, c.y, c.z, c.turn, c.size))
  for (const [x, z, turn] of KINGS) { small.push(stand(shapes.get('king')!, x, city.land.at(x, z) + KERB, z, turn)); block('king', x, z, turn) }
  for (const [list, reach] of [[pieces, 120], [small, 160]] as const) for (const lump of lumps(list)) {
    const lod = new THREE.LOD()
    lod.addLevel(add(lump.near, false), 0)
    if (reach) lod.addLevel(add(lump.far, false), reach)
    const shade = add(reach ? lump.far : lump.near, true)
    for (const o of [lod, shade]) { o.position.set(lump.x, 0, lump.z); still(o) }
  }
  const works = new THREE.Mesh(masonry(city, made.gates, fronts, bare, poles), material)
  works.receiveShadow = true
  works.matrixAutoUpdate = false
  group.add(works)
  group.name = 'landmarks'
  return { group, poles }
}
