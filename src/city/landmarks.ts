/** What everybody knows Madrid by: gates, fountains, riders of bronze, and the tops of the great houses. */
import * as THREE from 'three/webgpu'
import type { Lamp } from '../light/lamps'
import { Herd, SHADOW_LAYER } from '../core/herd'
import type { Skyline } from '../core/skyline'
import type { Light } from '../look/lit'
import { BLOCK, KERB, type City } from './data'
import { fountains, without } from './jets'
import { GLASS, lay, PART, shaded, stand, stock, straightened, wanted, type Dressed, type Piece } from './kits'
import { cupolas, HOUSE, type Layout } from './layout'
import { greenery } from './leafy'
import { frescoed } from './mayor/fresco'
import { Faces } from './models'
import { clear, panes } from './panes'
import type { Pole } from './props'
import { Shape, type P3 } from './shape'
import { BASIN } from './sol/places'
import { buildFigures } from './oriente/figures'
import { bays, stone } from './stone'
import type { Halo, Thing } from './thing'

/** Without more it stands on the ground; or at the height `up`, on the roof of a house or level with its floor, or on the ground so many metres in front of it. */
interface Spot { name: string; x: number; z: number; turn: number; up?: number; roof?: number; floor?: number; before?: number; size?: number; /** Its wall has no bays as near to it as this. */ clear?: number; /** Doors and loggias cut so deep into the house. */ deep?: number }
/** The turn that makes a thing look along (dx, dz). */
const facing = (dx: number, dz: number) => Math.atan2(-dx, dz)
/** Places drawn as seen from the front of a house, as in tools/city/marks.py: x to the right, o towards the eye. */
const before = (x: number, z: number, dx: number, dz: number) => (a: number, o: number) => ({ x: x + a * dz + o * dx, z: z - a * dx + o * dz, turn: facing(dx, dz) })
const SPAIN = before(-728.9, -662.5, -0.8176, 0.5757), POST = before(876.25, -95.5, -0.782, -0.624), ARTS = before(502, -35, -0.272, -0.962)

export const SPOTS: Spot[] = [
  { name: 'alcala', x: 1171.9, z: -199.8, turn: facing(0.988, -0.157) },
  { name: 'cibeles', x: 801.2, z: -131.3, turn: facing(-0.993, 0.116) },
  { name: 'neptuno', x: 707.8, z: 320.5, turn: facing(-0.93, -0.366) },
  { name: 'carlos', x: -130.3, z: 147.8, turn: facing(-0.63, 0.777) },
  { name: 'felipe', x: -414.3, z: 295.2, turn: facing(0.998, -0.055) },
  { name: 'oso', x: -9.1, z: 119.1, turn: facing(-0.19, -0.98) },
  { name: 'metropolis', x: 444.6, z: -76.6, turn: facing(1, 0.1), up: 9.7 + 26.8 },
  { name: 'telefonica', x: 51.4, z: -240.3, turn: 0.105, roof: PART.telefonica },
  { name: 'correos', x: -109.6, z: 171.1, turn: -0.122, up: 10.3 + 23.1 },
  { name: 'almudena', x: -1017, z: 208.8, turn: facing(0.113, -0.9936), before: 6 },
  { name: 'francisco', x: -1021.5, z: 843, turn: facing(0.945, -0.327), before: 33 },
  { name: 'clock', x: -990, z: 12.8, turn: facing(-0.11, 0.993), roof: HOUSE.palacio },
  { name: 'chapel', x: -989, z: -107, turn: facing(-0.11, 0.993), roof: HOUSE.palacio },
  { name: 'velazquez', x: 846, z: 488.6, turn: facing(-0.98, 0.196), before: 8 },
  { name: 'congreso', x: 511.7, z: 221.3, turn: facing(-0.363, 0.932), before: 10 },
  { name: 'debod', x: -1284.6, z: -669.9, turn: facing(0.966, -0.26) },
  { name: 'cervantes', x: -851, z: -571.5, turn: facing(-0.81, 0.59) },
  { name: 'cib_front', ...POST(0, 0), floor: PART.cibWing, deep: 4.5 }, { name: 'cib_turret', x: 891.7, z: -119.3, turn: facing(-0.782, -0.624), floor: PART.cibWing }, { name: 'cib_turret', x: 857, z: -76.4, turn: facing(-0.782, -0.624), floor: PART.cibWing },
  { name: 'cib_corner', x: 896.1, z: -127.5, turn: facing(-0.1, -0.995), floor: PART.cibWing }, { name: 'cib_corner', x: 850.2, z: -70.1, turn: facing(-0.12, -0.993), floor: PART.cibWing }, { name: 'cib_corner', x: 845, z: -23.6, turn: facing(-0.995, 0.1), floor: PART.cibWing },
  { name: 'cib_gate', x: 929.4, z: -138.2, turn: facing(-0.15, -0.989) }, { name: 'cib_gate', x: 930, z: -11.9, turn: facing(0.06, 0.998) },
  { name: 'tor_mast', x: -818, z: -711, turn: 0.5, roof: PART.torreTop }, { name: 'capitol', x: -331, z: -248.4, turn: facing(1, 0), roof: PART.capitolTop },
  { name: 'ban_corner', ...before(725.2, -88.7, 0.69, -0.72)(0, 0.75), clear: 6.2, floor: HOUSE.banco, deep: 3 }, { name: 'ban_corner', ...before(583.1, -56.4, -0.81, -0.58)(0, 0.75), clear: 6.2, floor: HOUSE.banco, deep: 3 },
  { name: 'met_drum', x: 444, z: -77.2, turn: facing(1, 0.1), floor: HOUSE.metropolis }, { name: 'cor_front', ...before(-109.8, 168.7, -0.115, -0.993)(0, 0.45), clear: 2.4, floor: HOUSE.correos, deep: 2.5 },
  { name: 'bel_tower', ...ARTS(8.9, -16.25), roof: PART.bellas }, { name: 'bel_minerva', ...ARTS(-10.4, -9.4), roof: PART.bellasStep },
  { name: 'cer_corner', ...before(580.5, -118.1, 0.8, 0.6)(0, 0.75), clear: 3.6, floor: PART.cerLow, deep: 3 }, { name: 'bib_front', ...before(1055.8, -618.6, -0.942, -0.336)(0, 0.1), floor: PART.bibWing, deep: 5 },
  { name: 'esp_portal', ...SPAIN(0, 0.2) }, { name: 'esp_crown', ...SPAIN(0, -6), roof: PART.espanaTop },
]
/** Stone points on the corners of roofs: which roof, and where. */
const PINS: { roof: number; x: number; z: number; turn: number }[] = [
  ...[-16.2, -14.2, 14.2, 16.2].flatMap((x) => [-2.6, -27.2].map((o) => ({ roof: PART.espanaTop, ...SPAIN(x, o) }))),
  ...[-29.7, 29.7].flatMap((x) => [-0.6, -5, -39.2].map((o) => ({ roof: PART.espana, ...SPAIN(x, o) }))),
  ...[-35.2, 35.2].flatMap((x) => [-6.8, -33.2].map((o) => ({ roof: PART.espanaSide, ...SPAIN(x, o) }))),
]
const EAST = facing(1, 0.05), NORTH = facing(0.05, -1), SOUTH = facing(-0.05, 1)
/** Kings of stone, made for the cornice of the palace and too heavy for it, in the Plaza de Oriente and the Sabatini gardens. */
export const KINGS: [number, number, number][] = [
  ...[[-788.9, -93.7], [-780.7, -93], [-798.1, -94.5], [-827.1, -97], [-821.7, -96.4], [-853.7, -99.4], [-877.3, -101.3], [-870.8, -100.6], [-846.9, -98.6]].map(([x, z]) => [x, z, SOUTH] as [number, number, number]),
  ...[[-887.3, 22.5], [-879.9, 23.2], [-859.7, 25.1], [-855.2, 25.5], [-837.9, 27.1], [-832.7, 27.4], [-818.1, 29.1], [-807.8, 29.9], [-799.3, 30.6]].map(([x, z]) => [x, z, NORTH] as [number, number, number]),
  [-965, -205.9, SOUTH], [-991.9, -208.3, SOUTH], [-993.4, -189.5, NORTH], [-966.8, -186.6, EAST],
]
/** The railing before the Plaza de la Armería, and how high the lanterns on its pillars hang. */
const LANTERN = 6
const RAILS: [number, number, number, number][] = [[-957.5, 162.3, -1065.5, 153.2]]
/** What stands on the ground: from x to x, half the depth, 1 for round. The gate is open between its piers. */
const FEET: Record<string, [number, number, number, number][]> = {
  alcala: [[-24.4, -21.45, 3.6, 0], [-17.75, -12.35, 4.3, 0], [-6.85, -2.75, 4.6, 0], [2.75, 6.85, 4.6, 0], [12.35, 17.75, 4.3, 0], [21.45, 24.4, 3.6, 0]],
  cibeles: [[-5.2, 5.2, 7.4, 1]], neptuno: [[-7.7, 7.7, 7.7, 1]], carlos: [[-1.9, 1.9, 3, 0]], felipe: [[-2.35, 2.35, 3.45, 0]], oso: [[-1.45, 1.45, 1.6, 0]], king: [[-0.95, 0.95, 0.95, 0]], cib_front: [[-7.4, 7.4, 4.2, 0]], bib_front: [[-10.2, 10.2, 9.9, 0]], cib_gate: [[-8.1, -7.1, 0.9, 0], [-3.9, -2.5, 0.9, 0], [2.5, 3.9, 0.9, 0], [7.1, 8.1, 0.9, 0]],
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

const TEXTURE: Record<string, number> = { stone: 1, granite: 1, ashlar: 1, sand: 1, white: 1, greystone: 1, marble: 5, lime: 5, stucco: 5, slate: 2, water: 3, brick: 4, redbrick: 4, glass: GLASS, jet: 7 }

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
    const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0), way = area > 0 ? 1 : -1, thin = Math.hypot(BASIN.x - mx, BASIN.z - mz) < 6
    const out = pts.map((p, i) => {
      const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length], la = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1
      const nx = (p[1] - a[1]) / la + (b[1] - p[1]) / lb, nz = -(p[0] - a[0]) / la - (b[0] - p[0]) / lb, l = Math.hypot(nx, nz) || 1
      return [(nx / l) * way, (nz / l) * way]
    })
    const at = (i: number, by: number, up: number) => { const p = pts[i], n = out[i]; return [p[0] + n[0] * by, city.land.at(p[0], p[1]) + up, p[1] + n[1] * by] }
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length
      const strip = (b0: number, u0: number, b1: number, u1: number) => { const q = [at(i, b0, u0), at(j, b0, u0), at(j, b1, u1), at(i, b1, u1)]; f.quad(...(way > 0 ? [q[1], q[0], q[3], q[2]] : q) as [number[], number[], number[], number[]], GRANITE, stone) }
      // In the Puerta del Sol the rim is a thin disc that seems to float, the water a finger below it.
      if (thin) { strip(0.22, -0.4, 0.22, 0.26); strip(0.22, 0.26, 0.42, 0.29); strip(0.42, 0.29, 0.42, 0.41); strip(0.42, 0.41, -0.18, 0.41); strip(-0.18, 0.41, -0.18, -0.2) }
      else { strip(0.42, -0.4, 0.42, 0.5); strip(0.42, 0.5, -0.12, 0.5); strip(-0.12, 0.5, -0.12, -0.2) }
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
    if (!wanted(d.kit).length) continue
    const long = Math.hypot(d.x1 - d.x0, d.z1 - d.z0), n = Math.max(1, Math.round(long / 5)), nx = ((d.z1 - d.z0) / long) * 0.3, nz = (-(d.x1 - d.x0) / long) * 0.3
    for (let i = 0; i < n; i++) {
      const [ax, az, bx, bz] = [i / n, (i + 1) / n].flatMap((t) => [d.x0 + (d.x1 - d.x0) * t + nx, d.z0 + (d.z1 - d.z0) * t + nz]), low = Math.min(city.land.at(ax, az), city.land.at(bx, bz)) - 0.4
      if (low < d.foot - 0.45) f.quad([bx, low, bz], [ax, low, az], [ax, d.foot, az], [bx, d.foot, bz], GRANITE, stone).quad([bx, d.foot, bz], [ax, d.foot, az], [ax - nx, d.foot, az - nz], [bx - nx, d.foot, bz - nz], GRANITE, stone)
    }
  }
  for (const d of plain) f.quad([d.x1, d.foot, d.z1], [d.x0, d.foot, d.z0], [d.x0, d.top + 0.3, d.z0], [d.x1, d.top + 0.3, d.z1], ASHLAR, stone)
  return f.build()
}

/** A thing that can be left out while houses hide it: its middle, how far it reaches to the sides, its top. */
interface Part { what: THREE.Object3D; x: number; z: number; r: number; top: number }
/** In so many pictures every part is looked at once. */
const ROUND = 12
/** Metres over the ground from which everything is drawn. */
const ALOFT = 8

/** Leaves out what houses hide, a few parts a picture; all of them at once when the eye has jumped. */
export class Hiding {
  private at = 0
  private readonly last = new THREE.Vector3(1e9, 0, 0)
  constructor(readonly parts: Part[], private readonly skyline: Pick<Skyline, 'hides'>, private readonly gates: [number, number, number, number, number][]) {}

  look(eye: THREE.Vector3, over: number) {
    const { parts } = this, jumped = this.last.distanceTo(eye) > 5, many = jumped ? parts.length : Math.ceil(parts.length / ROUND)
    if (jumped || this.at === 0) this.last.copy(eye)
    for (let k = 0; k < many; k++) {
      const p = parts[this.at]
      p.what.visible = over > ALOFT || !this.skyline.hides(eye, p.x, p.z, p.r, p.top, this.gates)
      this.at = (this.at + 1) % parts.length
    }
  }
}

export async function buildLandmarks(city: City, light: Light, made: Layout, things: Thing[] = [], pavement = (x: number, z: number) => city.land.at(x, z) + KERB) {
  const shapes = await shaded('models/landmarks.bin.gz', (m) => TEXTURE[m] ?? 0)
  // The water of the great fountains flies (see jets.ts); in the models it stands still.
  for (const name of ['cibeles', 'neptuno']) shapes.set(name, without(shapes.get(name)!, TEXTURE.jet))
  const group = new THREE.Group(), poles: Pole[] = [], material = stone(light)
  const roofs = new Map<number, number>(), floors = new Map<number, number>()
  for (let b = 0; b < city.blocks.length; b += BLOCK.width) { const house = city.blocks[b + BLOCK.flags] >> 3; if (house) { roofs.set(house, Math.max(roofs.get(house) ?? -1e3, city.blocks[b + BLOCK.foot] + city.blocks[b + BLOCK.high])); floors.set(house, city.blocks[b + BLOCK.foot]) } }
  const add = (shape: THREE.BufferGeometry, shadow: boolean, of: THREE.Material = material) => {
    const mesh = new THREE.Mesh(shape, of)
    mesh.castShadow = shadow
    mesh.receiveShadow = !shadow
    if (shadow) mesh.layers.set(SHADOW_LAYER)
    return mesh
  }
  const parts: Part[] = [], box = new THREE.Box3(), size_ = new THREE.Vector3()
  /** To be left out where it is hidden. The object has its place already. */
  const hideable = (what: THREE.Object3D, shape: THREE.BufferGeometry) => {
    if (!shape.boundingBox) shape.computeBoundingBox()
    box.copy(shape.boundingBox!).applyMatrix4(what.matrixWorld).getSize(size_)
    parts.push({ what, x: (box.min.x + box.max.x) / 2, z: (box.min.z + box.max.z) / 2, r: Math.hypot(size_.x, size_.z) / 2, top: box.max.y })
  }
  const still = (o: THREE.Object3D) => { o.updateMatrixWorld(true); o.traverse((c) => (c.matrixAutoUpdate = false)); group.add(o) }
  const block = (name: string, x: number, z: number, turn: number) => { const c = Math.cos(turn), s = Math.sin(turn); for (const p of outline(name)) poles.push({ x: x + p.x * c - p.z * s, z: z + p.x * s + p.z * c, r: p.r }) }
  for (const { name, x, z, turn, up, roof, floor, before = 0, size = 1, deep } of SPOTS) {
    const y = up ?? (floor ? floors.get(floor)! : roof ? roofs.get(roof)! : city.land.at(x - Math.sin(turn) * before, z + Math.cos(turn) * before) + KERB)
    for (const shadow of [false, true]) {
      const mesh = add(shapes.get(name)!, shadow)
      // Things turn as in the façades: x' = x cos - z sin.
      mesh.position.set(x, y, z)
      mesh.rotation.y = -turn
      mesh.scale.setScalar(size)
      mesh.name = name
      if (deep) mesh.userData.recess = new THREE.Vector4(-Math.sin(turn), Math.cos(turn), z * Math.cos(turn) - x * Math.sin(turn), deep)
      still(mesh)
      if (!shadow) hideable(mesh, mesh.geometry)
    }
    block(name, x, z, turn)
  }
  // The great houses, bay by bay, then the railings and the kings.
  const fronts = straightened(made.dressed)
  for (const d of fronts) if (d.kit.ground) {
    const long = Math.hypot(d.x1 - d.x0, d.z1 - d.z0), nx = (d.z1 - d.z0) / long, nz = -(d.x1 - d.x0) / long
    d.foot = Math.min(...[0, 0.5, 1].map((t) => city.land.at(d.x0 + (d.x1 - d.x0) * t + nx, d.z0 + (d.z1 - d.z0) * t + nz))) + KERB
  }
  const laid = lay(fronts, shapes), bare = laid.bare, small: Piece[] = []
  // A model before a wall is open where its doors are: no bay behind it.
  const pieces = laid.pieces.filter((p) => !SPOTS.some((s) => s.clear && Math.hypot(s.x - p.x, s.z - p.z) < s.clear))
  /** The lanterns on the pillars of the railings, one at the far end of every piece. */
  const lanterns: Halo[] = []
  for (const [x0, z0, x1, z1] of RAILS) {
    const long = Math.hypot(x1 - x0, z1 - z0), n = Math.round(long / 5)
    for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / n, z = z0 + ((z1 - z0) * (i + 0.5)) / n; small.push(stand(shapes.get('rail')!, x, city.land.at(x, z) + KERB, z, Math.atan2(-(z1 - z0), -(x1 - x0)))) }
    for (let i = 1; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n; lanterns.push({ x, y: city.land.at(x, z) + KERB + LANTERN, z, r: 0.75, tone: [0.62, 0.4, 0.17] }) }
    for (let i = 0; i <= long; i += 0.8) poles.push({ x: x0 + ((x1 - x0) * i) / long, z: z0 + ((z1 - z0) * i) / long, r: 0.45 })
  }
  for (const c of cupolas(city, made.styles)) small.push(stand(shapes.get(c.kind ? 'corner_b' : 'corner_a')!, c.x, c.y, c.z, c.turn, c.size))
  for (const p of PINS) small.push(stand(shapes.get('esp_pin')!, p.x, roofs.get(p.roof)!, p.z, p.turn))
  // The glass over the passage of the Palacio de Cibeles.
  for (let z = -136; z < -14; z += 5) small.push(stand(shapes.get('cib_glass')!, 929.8, floors.get(PART.cibWing)! + 1.2, z, 0))
  for (const [x, z, turn] of KINGS) { small.push(stand(shapes.get('king')!, x, city.land.at(x, z) + KERB, z, turn)); block('king', x, z, turn) }
  const { kinds, records, of, stride } = stock([[pieces, 120], [small, 160]])
  const herd = new Herd(kinds, records, of, stride, (read) => read(3), (view) => { const m = bays(light, view); return kinds.map(() => [m]) })
  group.add(herd.group)
  // What stands free in the streets, built in code: its corners are where they belong, the mesh stays where it is.
  const placed = (shape: THREE.BufferGeometry, name: string, of?: THREE.Material) => { for (const shadow of [false, true]) { const mesh = add(shape, shadow, of); mesh.name = name; still(mesh); if (!shadow) hideable(mesh, shape) } }
  const glass: P3[][] = [], pictures = new Shape()
  for (const thing of things) thing.painted?.(pictures)
  if (pictures.corners) { const mesh = new THREE.Mesh(pictures.build(), frescoed(light)); mesh.name = 'frescoes'; mesh.receiveShadow = true; still(mesh) }
  for (const thing of things) { const s = new Shape(); glass.push(...thing.build(s, pavement) ?? []); if (s.corners) placed(s.build(), thing.name); poles.push(...thing.posts) }
  const clipped: Shape[] = [], green = things.some((thing) => thing.leafy) ? greenery(light) : undefined
  for (const thing of things) if (thing.leafy) { const s = new Shape(); thing.leafy(s, pavement); clipped.push(s); if (s.corners) placed(s.build(), `${thing.name}, green`, green) }
  const figures = await buildFigures(light, things.flatMap((thing) => thing.figures?.(pavement) ?? []))
  group.add(figures.group)
  if (glass.length) { const mesh = new THREE.Mesh(panes(glass), clear(light)); mesh.name = 'panes'; mesh.matrixAutoUpdate = false; group.add(mesh) }
  const works = new THREE.Mesh(masonry(city, made.gates, fronts, bare, poles), material)
  works.receiveShadow = true
  works.matrixAutoUpdate = false
  group.add(works)
  group.name = 'landmarks'
  const shining: Lamp[] = lanterns.map(({ x, z }) => ({ x, z, high: LANTERN, power: 0.72, tone: [1, 0.69, 0.38], reach: 22 }))
  shining.push(...things.flatMap((t) => t.lamps))
  lanterns.push(...things.flatMap((t) => t.halos ?? []))
  return { group, herd, figures, poles, parts, lanterns, shining, clipped, fountains: [...fountains(city.town.ponds, SPOTS, (x, z) => city.land.at(x, z) + KERB), ...things.flatMap((t) => t.jets?.(pavement) ?? [])] }
}
