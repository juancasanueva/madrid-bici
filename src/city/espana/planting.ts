/** Grasses, shrubs, lilies and flowers in the beds of the Plaza de España, the Plaza de Cibeles, the Puerta de Alcalá and the Jardines de Sabatini, each plant a small thing of its own. */
import * as THREE from 'three/webgpu'
import { dice } from '../../core/dice'
import { small } from '../../core/small'
import type { Light } from '../../look/lit'
import { noiseAt } from '../../look/noise'
import { attribute, cameraPosition, cos, deltaTime, finding, float, Fn, mix, normalize, positionGeometry, positionPrevious, select, sin, smoothstep, time, varying, vec3, type Node } from '../../look/tsl'
import type { Town } from '../data'
import { growing, GROWTH, LILY, ROSEMARY, SILVER } from './patches'

type Bed = Town['beds'][number]
export interface Plant { x: number; y: number; z: number; turn: number; size: number; chance: number; hue: number }
interface Ground { tag: number; at: (x: number, z: number) => number }

/** Metres from plant to plant, and from the outline to the first of them: the edge of stone lies between. */
const APART = small ? 0.84 : 0.52, IN: Record<Bed[0], number> = { lawn: 0, shrub: 0.72, meadow: 0.75, bank: 0.3, row: 0.25, flower: 0.13, rosemary: 0.2, silver: 0.16, lily: 0.24, rose: 0.24, begonia: 0.1 }
/** Side of the squares they are drawn in, and how far off the last ones are seen. */
const PLOT = 16, SEEN = small ? 70 : 150, SOIL = 14, LAWN = 4
/** Flowers behind hedges and among trees are seen from no farther than this. */
export const AMONG = small ? 60 : 64

/** How far a place lies inside an outline; less than nothing where it lies outside. */
export function within(edge: readonly (readonly [number, number])[], x: number, z: number) {
  let inside = false, near = Infinity
  for (let i = 0, j = edge.length - 1; i < edge.length; j = i++) {
    const a = edge[i], b = edge[j], ax = a[0], az = a[1], dx = b[0] - ax, dz = b[1] - az, t = Math.min(Math.max(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0), 1), px = ax + dx * t - x, pz = az + dz * t - z, far = px * px + pz * pz
    if (far < near) near = far
    if (az > z !== b[1] > z && x < (dx * (z - az)) / dz + ax) inside = !inside
  }
  return inside ? Math.sqrt(near) : -Math.sqrt(near)
}

/** Bedding plants stand mixed: mostly white, with violet, yellow and red between them in loose drifts. */
const pansy = (x: number, z: number, chance: number) => (chance < 0.5 ? 0.2 : noiseAt(x * 0.5 + 3, z * 0.5 + 9) < 0.5 ? (chance < 0.86 ? 0.58 : 0.46) : chance < 0.8 ? 0.8 : 0.46)

/** Roses stand in drifts of one colour: red, pink, yellow, white. */
const rosy = (x: number, z: number, chance: number) => { const n = noiseAt(x * 0.21 + 41, z * 0.21 + 17) + (chance - 0.5) * 0.24; return n < 0.4 ? 0.9 : n < 0.53 ? 1.5 : n < 0.62 ? 0.46 : 0.2 }

/** All plants of a bed by their kind: grasses, shrubs, flowers. The same for everybody. */
export function sown([kind, edge]: Bed, floor: Ground, apart = APART): [Plant[], Plant[], Plant[]] {
  const out: [Plant[], Plant[], Plant[]] = [[], [], []]
  if (kind === 'lawn') return out
  const xs = edge.map((p) => p[0]), zs = edge.map((p) => p[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), r = dice(Math.abs(Math.round(x0 * 31 + z0 * 17))), step = kind === 'meadow' ? apart * 1.35 : kind === 'flower' ? apart * 0.6 : kind === 'silver' || kind === 'lily' ? apart * 0.8 : kind === 'rose' ? apart * 1.2 : apart
  for (let a = 0; x0 + a * step < Math.max(...xs); a++) for (let b = 0; z0 + b * step < Math.max(...zs); b++) {
    const x = x0 + (a + (b % 2) / 2 + r.range(-0.3, 0.3)) * step, z = z0 + (b + r.range(-0.3, 0.3)) * step, chance = r.next(), turn = r.next() * 6.283, bare = r.next(), hue = noiseAt(x * 0.13 + 7, z * 0.13 + 33)
    if (within(edge, x, z) < IN[kind]) continue
    const y = floor.at(x, z)
    if (floor.tag !== SOIL && floor.tag !== LAWN) continue
    const what = kind === 'row' || kind === 'rosemary' || kind === 'rose' ? 1 : kind === 'silver' || kind === 'lily' ? 0 : kind === 'flower' || kind === 'begonia' ? 2 : kind === 'meadow' ? (chance < 0.12 ? 2 : 0) : growing(noiseAt, x, z)
    // Here and there one has not taken.
    if (kind !== 'row' && kind !== 'flower' && kind !== 'begonia' && bare < (kind === 'rosemary' || kind === 'silver' || kind === 'lily' || kind === 'rose' ? 0.04 : 0.12)) continue
    out[what].push({ x, y, z, turn, size: (kind === 'row' || kind === 'begonia' ? 1.5 : 1) * (0.72 + chance * 0.62), chance, hue: kind === 'flower' ? pansy(x, z, bare) : kind === 'begonia' ? 0.84 + bare * 0.1 : kind === 'rose' ? rosy(x, z, bare) : hue })
  }
  return out
}

/** Corners with their place, normal, colour, and what they belong to: 1 a flower, 0 a leaf, -1 the dark inside. */
class Leaves {
  pos: number[] = []; nor: number[] = []; tone: number[] = []; idx: number[] = []
  corner(p: readonly number[], n: readonly number[], c: readonly number[], flower = 0) { this.pos.push(...p); this.nor.push(...n); this.tone.push(...c, flower); return this.pos.length / 3 - 1 }
  build() {
    const g = new THREE.BufferGeometry()
    for (const [name, list, n] of [['position', this.pos, 3], ['normal', this.nor, 3], ['tone', this.tone, 4]] as const) g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(list), n))
    g.setIndex(this.idx)
    return g
  }
}

/** Long blades that lean outwards, straw at their tips; low: shorter ones that spread wider, for plants that are soft and grey; dry: how far they have turned to straw. */
function tuft(blades: number, thick = small ? 0.011 : 0.0075, of: readonly number[] = GROWTH.tuft, low = 1, dry = 1) {
  const l = new Leaves(), r = dice(11)
  for (let i = 0; i < blades; i++) {
    const a = r.next() * 6.283, c = Math.cos(a), s = Math.sin(a), off = Math.sqrt(r.next()) * 0.09, high = r.range(0.34, 0.66) * low, bend = r.range(0.06, 0.34), wide = thick * r.range(0.7, 1.2), turn = a + r.range(-0.8, 0.8), wx = -Math.sin(turn) * wide, wz = Math.cos(turn) * wide, ripe = r.next()
    let last: number[] = []
    for (const [t, w] of [[0, 1], [0.5, 0.9], [1, 0]]) {
      const out = off + bend * t * t, y = high * t * (1 - 0.22 * t * (bend / 0.3)), dark = 0.3 + 0.7 * t, tone = of.map((v, k) => v * (1.35 + ([0.75, 0.45, 0.35][k] * t * ripe * dry)) * dark)
      const ring = (w ? [-1, 1] : [0]).map((side) => l.corner([c * out + wx * w * side, y, s * out + wz * w * side], [c * 0.5, 0.85, s * 0.5], tone))
      if (last.length) l.idx.push(last[0], ring[0], last[1], ...(ring.length > 1 ? [last[1], ring[0], ring[1]] : []))
      last = ring
    }
  }
  return l.build()
}

/** Upright shoots with needles all along them, as rosemary has; needles: none where it is seen from afar, there each shoot is one slim leaf. */
function shoots(many: number, needles: number, wide: number) {
  const l = new Leaves(), r = dice(37)
  for (let i = 0; i < many; i++) {
    const a = i * 2.39996 + r.range(-0.4, 0.4), off = Math.sqrt((i + 0.5) / many) * 0.24, high = r.range(0.32, 0.6) * (1 - off * 0.7), lean = off * r.range(0.35, 0.9), c = Math.cos(a), s = Math.sin(a), at = (t: number) => [c * (off + lean * t * t), high * t, s * (off + lean * t * t)], own = r.range(0.75, 1.35)
    const tone = (t: number) => ROSEMARY.map((v, k) => v * own * (0.28 + 0.85 * t) * (1 + [0.42, 0.2, 0.1][k] * t))
    // Among needles only its stem, dark and thin.
    {
      const thick = needles ? 0.009 : wide, shade = needles ? 0.55 : 0.92, turn = a + r.range(-0.9, 0.9), wx = -Math.sin(turn) * thick, wz = Math.cos(turn) * thick, [p, q, e] = [at(0), at(0.55), at(1)], n = [c * 0.5, 0.8, s * 0.5]
      const [b, f, g, h] = [l.corner(p, n, tone(0)), l.corner([q[0] - wx, q[1], q[2] - wz], n, tone(0.6).map((v) => v * shade)), l.corner([q[0] + wx, q[1], q[2] + wz], n, tone(0.6).map((v) => v * shade)), l.corner(e, n, tone(1).map((v) => v * shade))]
      l.idx.push(b, f, g, g, f, h)
    }
    for (let k = 0; k < needles; k++) {
      const t = 0.12 + (0.88 * (k + r.next() * 0.6)) / needles, p = at(t), b = k * 2.4 + a, long = wide * r.range(0.75, 1.2) * (1.15 - t * 0.45), way = [Math.cos(b) * 0.55, 0.83, Math.sin(b) * 0.55], wx = -Math.sin(b) * long * 0.17, wz = Math.cos(b) * long * 0.17, n = [Math.cos(b) * 0.6 + c * 0.2, 0.65, Math.sin(b) * 0.6 + s * 0.2]
      l.idx.push(l.corner([p[0] - wx, p[1], p[2] - wz], n, tone(t * 0.8)), l.corner([p[0] + wx, p[1], p[2] + wz], n, tone(t * 0.8)), l.corner([p[0] + way[0] * long, p[1] + way[1] * long, p[2] + way[2] * long], n, tone(Math.min(t + 0.15, 1.1))))
    }
  }
  return l.build()
}

/** A dome of single leaves about a dark core; with flowers above it, if any; rounds: how many rings of petals lie one in the other. */
function bush(leaves: number, wide: number, high: number, long: number, tone: readonly number[], flowers: number, petal = 1, rounds = 1) {
  const l = new Leaves(), r = dice(23 + flowers), at = (a: number, b: number, k: number) => [Math.cos(a) * Math.cos(b) * wide * k, high * (0.12 + 0.88 * Math.sin(b)) * k, Math.sin(a) * Math.cos(b) * wide * k]
  const dark = tone.map((v) => v * 0.3), n = 6, core = leaves > 90 ? 0.6 : 0.76
  const low = Array.from({ length: n }, (_, i) => l.corner(at((i / n) * 6.283, -0.1, core), [Math.cos((i / n) * 6.283), 0.2, Math.sin((i / n) * 6.283)], dark, -1)), mid = Array.from({ length: n }, (_, i) => l.corner(at(((i + 0.5) / n) * 6.283, 0.75, core), [Math.cos(((i + 0.5) / n) * 6.283) * 0.6, 0.8, Math.sin(((i + 0.5) / n) * 6.283) * 0.6], dark, -1)), top = l.corner([0, high * core, 0], [0, 1, 0], dark, -1)
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; l.idx.push(low[i], mid[i], low[j], low[j], mid[i], mid[j], mid[i], top, mid[j]) }
  for (let i = 0; i < leaves; i++) {
    const a = i * 2.39996 + r.range(-0.3, 0.3), b = Math.asin(0.02 + 0.97 * ((i + 0.5) / leaves)), k = r.range(leaves > 90 ? 0.66 : 0.8, 1.06), p = at(a, b, k), out = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]
    // Each leaf points outwards and up, turned about its own axis.
    const roll = r.next() * 6.283, side = [-Math.sin(a) * Math.cos(roll) - Math.cos(a) * Math.sin(roll) * Math.sin(b), Math.sin(roll) * Math.cos(b), Math.cos(a) * Math.cos(roll) - Math.sin(a) * Math.sin(roll) * Math.sin(b)], flat = Math.sin(b), lift = r.range(0.2, 0.75) * (1 - flat * 0.75), way = [out[0] * 0.7 + side[0] * (0.5 + flat * 0.5), out[1] * 0.35 + lift, out[2] * 0.7 + side[2] * (0.5 + flat * 0.5)], m = Math.hypot(...way), size = long * r.range(0.7, 1.25)
    const across = [way[1] * out[2] - way[2] * out[1], way[2] * out[0] - way[0] * out[2], way[0] * out[1] - way[1] * out[0]], q = Math.hypot(...across) || 1, shade = (0.4 + 0.6 * Math.sin(b)) * r.range(0.75, 1.75) * Math.min(1, (k - 0.5) * 2.4), c = tone.map((v, j) => v * shade * [1.15, 1.1, 0.9][j])
    const on = (u: number, v: number) => p.map((w, j) => w + (way[j] / m) * u * size + (across[j] / q) * v * size)
    const nor = [out[0] * 0.7, out[1] * 0.7 + 0.45, out[2] * 0.7], [e, f, g, h] = [l.corner(on(0, 0), nor, c.map((v) => v * 0.6)), l.corner(on(0.45, 0.36), nor, c), l.corner(on(1, 0), nor, c), l.corner(on(0.45, -0.36), nor, c)]
    l.idx.push(e, f, g, e, g, h)
  }
  for (let i = 0; i < flowers; i++) {
    const a = i * 2.39996 + 0.7, b = Math.asin(0.25 + 0.72 * ((i + 0.5) / flowers)), p = at(a, b, r.range(1.02, 1.3)), size = r.range(0.013, 0.024) * (flowers > 20 ? 1 : 1.6) * petal, lean = [Math.cos(a) * 0.45, 1, Math.sin(a) * 0.45], c = [1, 1, 1].map(() => r.range(0.75, 1))
    // Five petals make a flat star with its middle a little lower.
    for (let o = 0; o < rounds; o++) {
      const wide_ = size * (1 - o * 0.3), up = size * o * 0.32, turn = a + o * 0.63, dim = c.map((v) => v * (1 - o * 0.17))
      const middle = l.corner([p[0], p[1] + up, p[2]], lean, dim.map((v) => v * 0.6), 1), rim = Array.from({ length: 5 }, (_, k) => { const t = (k / 5) * 6.283 + turn; return l.corner([p[0] + Math.cos(t) * wide_, p[1] + up + wide_ * 0.3 - (Math.cos(t) * Math.cos(a) + Math.sin(t) * Math.sin(a)) * wide_ * 0.4, p[2] + Math.sin(t) * wide_], lean, dim, 1) })
      for (let k = 0; k < 5; k++) l.idx.push(middle, rim[(k + 1) % 5], rim[k])
    }
  }
  return l.build()
}

export class Planting {
  readonly group = new THREE.Group()
  /** How many there are. */
  readonly count: number
  private readonly plots: { levels: THREE.Mesh[]; x: number; z: number; many: number }[] = []

  /** seen: how far off they are drawn, metres. */
  constructor(beds: Bed[], floor: Ground, light: Light, private readonly seen = SEEN) {
    this.group.name = 'planting'
    const far = small ? [tuft(12), bush(26, 0.36, 0.42, 0.13, GROWTH.shrub, 0), bush(16, 0.3, 0.3, 0.13, GROWTH.bloom, 7), bush(9, 0.27, 0.2, 0.15, LEAVES, 12, 1.7), shoots(15, 0, 0.036), tuft(13, 0.013, SILVER, 0.62), tuft(11, 0.02, LILY, 0.86, 0.12), bush(16, 0.3, 0.62, 0.17, GROWTH.shrub, 7, 2.2)] : [tuft(24), bush(56, 0.36, 0.44, 0.15, GROWTH.shrub, 0), bush(36, 0.3, 0.3, 0.13, GROWTH.bloom, 11), bush(16, 0.27, 0.2, 0.12, LEAVES, 20, 1.45), shoots(44, 0, 0.018), tuft(30, 0.0095, SILVER, 0.62), tuft(19, 0.017, LILY, 0.86, 0.12), bush(34, 0.3, 0.62, 0.14, GROWTH.shrub, 9, 1.95)]
    // Close by every leaf is seen.
    const near = [tuft(46), bush(420, 0.36, 0.44, 0.058, GROWTH.shrub, 0), bush(260, 0.3, 0.3, 0.052, GROWTH.bloom, 46), bush(110, 0.27, 0.19, 0.055, LEAVES, 26, 1.75), shoots(36, 15, 0.062), tuft(64, 0.0065, SILVER, 0.62), tuft(34, 0.0135, LILY, 0.86, 0.12), bush(180, 0.3, 0.62, 0.062, GROWTH.shrub, 13, 1.7, 3)]
    // Far off a leaf is three points wide: fewer of them, each as large as three, look the same.
    const last = [tuft(9, 0.017), bush(20, 0.37, 0.44, 0.24, GROWTH.shrub, 0), bush(13, 0.31, 0.3, 0.21, GROWTH.bloom, 5), bush(6, 0.28, 0.2, 0.2, LEAVES, 9, 1.9), shoots(12, 0, 0.044), tuft(10, 0.017, SILVER, 0.62), tuft(8, 0.027, LILY, 0.86, 0.12), bush(13, 0.31, 0.62, 0.23, GROWTH.shrub, 6, 2.4)], shapes = small ? [far] : [near, far, last]
    const plots = new Map<string, Plant[]>(), material = growth(light, seen)
    for (const bed of beds) sown(bed, floor).forEach((list, own) => { const kind = bed[0] === 'flower' || bed[0] === 'begonia' ? 3 : bed[0] === 'rosemary' ? 4 : bed[0] === 'silver' ? 5 : bed[0] === 'lily' ? 6 : bed[0] === 'rose' ? 7 : own; for (const p of list) { const key = `${kind},${Math.floor(p.x / PLOT)},${Math.floor(p.z / PLOT)}`, had = plots.get(key); had ? had.push(p) : plots.set(key, [p]) } })
    this.count = [...plots.values()].reduce((n, l) => n + l.length, 0)
    for (const [key, list] of plots) {
      const [kind, i, j] = key.split(',').map(Number), r = dice(list.length + i * 7 + j)
      // In no order, so that any first part of them is spread over the whole plot.
      for (let k = list.length - 1; k > 0; k--) { const o = Math.floor(r.next() * (k + 1)); [list[k], list[o]] = [list[o], list[k]] }
      const place = new Float32Array(list.length * 4), more = new Float32Array(list.length * 4)
      let low = Infinity, high = -Infinity
      list.forEach((p, k) => { place.set([p.x, p.y, p.z, p.turn], k * 4); more.set([p.size, p.chance, p.hue, k / list.length], k * 4); low = Math.min(low, p.y); high = Math.max(high, p.y) })
      const placed = new THREE.InstancedBufferAttribute(place, 4), told = new THREE.InstancedBufferAttribute(more, 4), x = (i + 0.5) * PLOT, z = (j + 0.5) * PLOT
      const drawn = (shape: THREE.BufferGeometry) => {
        const g = new THREE.InstancedBufferGeometry()
        g.index = shape.index
        for (const name of ['position', 'normal', 'tone']) g.setAttribute(name, shape.attributes[name])
        g.setAttribute('place', placed); g.setAttribute('more', told)
        g.instanceCount = 0
        g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, (low + high) / 2, z), PLOT * 0.75 + (high - low) / 2)
        const mesh = new THREE.Mesh(g, material)
        mesh.matrixAutoUpdate = false; mesh.receiveShadow = true; mesh.visible = false
        this.group.add(mesh)
        return mesh
      }
      this.plots.push({ levels: shapes.map((s) => drawn(s[kind])), x, z, many: list.length })
    }
  }

  /** Fewer of them the farther off a plot lies, none where they would be dots. */
  follow({ x, z }: { x: number; z: number }) {
    for (const p of this.plots) {
      const away = Math.max(Math.hypot(p.x - x, p.z - z) - PLOT * 0.72, 0)
      const level = p.levels.length < 2 ? 0 : away < CLOSE ? 0 : away < MIDDLE ? 1 : 2
      p.levels.forEach((mesh, k) => (mesh.visible = k === level && away < this.seen))
      if (away < this.seen) (p.levels[level].geometry as THREE.InstancedBufferGeometry).instanceCount = Math.ceil(p.many * share(away))
    }
  }
}
/** Of pansies, low and full of flowers. */
const LEAVES = [0.06, 0.115, 0.03] as const
/** Up to here every leaf is drawn, and up to there every third. */
const CLOSE = 5, MIDDLE = 36
/** Which part of them is drawn so far off; the shader lets the last ones sink into the ground. */
const FROM = small ? 14 : 26, TO = small ? 48 : 95, LEAST = 0.3
export const share = (away: number) => { const t = Math.min(Math.max((away - FROM) / (TO - FROM), 0), 1); return 1 - (1 - LEAST) * t * t * (3 - 2 * t) }

function growth(light: Light, seen: number) {
  const place = attribute('place', 'vec4'), more = attribute('more', 'vec4'), m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide })
  const c = cos(place.w), s = sin(place.w), turned = (d: Node) => vec3(d.x.mul(c).sub(d.z.mul(s)), d.y, d.x.mul(s).add(d.z.mul(c)))
  m.positionNode = Fn(() => {
    const far = place.xz.sub(cameraPosition.xz).length(), part = mix(float(1), float(LEAST), smoothstep(FROM, TO, far))
    // Those that stay grow a little to fill the place of those that go.
    const size = more.x.mul(smoothstep(part, part.mul(0.86), more.w)).mul(float(1).add(float(1).sub(part).mul(0.55))).mul(smoothstep(seen, seen * 0.8, far))
    const p = turned(positionGeometry).mul(size).toVar(), up = positionGeometry.y.mul(2)
    const blown = (at: Node) => p.add(place.xyz).add(vec3(sin(at.mul(1.7).add(place.x.mul(0.6)).add(place.w)), 0, cos(at.mul(1.4).add(place.z.mul(0.5)))).mul(up.mul(up).mul(0.022)))
    positionPrevious.assign(blown(time.sub(deltaTime)))
    return blown(time)
  })()
  const face = normalize(varying(turned(attribute('normal', 'vec3')))), tone = varying(attribute('tone', 'vec4')), up = varying(positionGeometry.y.div(0.4)).clamp(0, 1), chance = varying(more.y), hue = varying(more.z)
  const f = finding(() => {
    // Patches of white, yellow, violet, red and, among roses, pink.
    const petal = select(hue.lessThan(0.4), vec3(0.72, 0.7, 0.64), select(hue.lessThan(0.52), vec3(0.72, 0.42, 0.03), select(hue.lessThan(0.64), vec3(0.23, 0.12, 0.46), select(hue.lessThan(1.2), vec3(0.5, 0.045, 0.05), vec3(0.66, 0.24, 0.3)))))
    const core = tone.w.negate().clamp(0, 1), own = mix(vec3(0.86, 0.95, 0.9), vec3(1.2, 1.06, 0.9), chance)
    return { colour: mix(tone.rgb.mul(own), petal.mul(tone.rgb), tone.w.max(0)), rough: mix(float(0.68), 1, core), crease: mix(up.mul(0.6).add(0.4), 0.12, core) }
  })
  return light.dress(m, { albedo: f.colour, rough: f.rough, crease: f.crease, normal: face, face, shine: 0.03 })
}
