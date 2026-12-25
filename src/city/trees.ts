/** Street trees: grown from a few seeds, leaved with photographed twigs, planted where the city's records have them. */
import * as THREE from 'three/webgpu'
import { dice } from '../core/dice'
import { picture } from '../core/load'
import { Herd, reader, type Kind, type View } from '../core/herd'
import type { Light } from '../look/lit'
import { bend, S } from '../look/surfaces'
import { attribute, cameraPosition, clamp, cos, dot, finding, flat, float, Fn, If, max, mix, normalGeometry, normalize, positionGeometry, positionPrevious, positionWorld, pow, saturate, sin, smoothstep, step, texture, time, uv, varying, vec2, vec3, vec4, type Node } from '../look/tsl'
import { H, W, type City } from './data'
import type { Floor } from './floor'
import { noise } from './ground'

type V = THREE.Vector3
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

/** part: 0 wood, 1 leaf, 2 the pit in the pavement */
class Growth {
  pos: number[] = []; nor: number[] = []; uv: number[] = []; own: number[] = []; idx: number[] = []
  point(p: V, n: V, u: number, w: number, part: number, shade: number, sway: number) {
    this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z); this.uv.push(u, w); this.own.push(part, shade, sway)
    return this.pos.length / 3 - 1
  }
  tube(path: V[], radius: (t: number) => number, sides: number, sway: number) {
    const first = this.pos.length / 3
    const side = v(), up = v(), way = v(), out = v()
    let along = 0
    path.forEach((p, i) => {
      way.subVectors(path[Math.min(i + 1, path.length - 1)], path[Math.max(i - 1, 0)]).normalize()
      side.crossVectors(way, Math.abs(way.y) > 0.9 ? v(1, 0, 0) : v(0, 1, 0)).normalize()
      up.crossVectors(side, way)
      const r = radius(i / (path.length - 1))
      if (i) along += p.distanceTo(path[i - 1])
      for (let k = 0; k <= sides; k++) {
        const a = (k / sides) * Math.PI * 2
        out.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a))
        this.point(out.clone().multiplyScalar(r).add(p), out, k / sides, along, 0, 0.75, sway * (i / path.length))
      }
    })
    for (let i = 0; i < path.length - 1; i++) for (let k = 0; k < sides; k++) {
      const a = first + i * (sides + 1) + k, b = a + sides + 1
      this.idx.push(a, a + 1, b, a + 1, b + 1, b)
    }
  }
  build() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3))
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.nor), 3))
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.uv), 2))
    g.setAttribute('own', new THREE.BufferAttribute(new Float32Array(this.own), 3))
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.idx), 1))
    return g
  }
}

interface Spec { high: number; clear: number; wide: number; trunk: number; boughs: number; tufts: number; sheet: number; card: number; upright?: boolean }
const PLANE: Spec = { high: 15.5, clear: 4.2, wide: 4.9, trunk: 0.27, boughs: 6, tufts: 9, sheet: 0, card: 1.05 }
const STREET: Spec = { high: 8.2, clear: 2.5, wide: 2.4, trunk: 0.12, boughs: 5, tufts: 6, sheet: 1, card: 0.72 }
const COLUMN: Spec = { high: 11, clear: 0.7, wide: 1.25, trunk: 0.16, boughs: 7, tufts: 7, sheet: 1, card: 0.7, upright: true }

const curve = (a: V, b: V, bow: V, n: number) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n
  return a.clone().lerp(b, t).addScaledVector(bow, Math.sin(t * Math.PI))
})

/** One tree in three finenesses: all the leaves, fewer but larger ones, a handful of large ones. */
function grow(seed: number, s: Spec) {
  const r = dice(seed)
  const middle = v(0, (s.high + s.clear) / 2, 0), tall = (s.high - s.clear) / 2
  const forms = [new Growth(), new Growth(), new Growth()]
  const lean = v(r.range(-0.3, 0.3), 0, r.range(-0.3, 0.3))
  const fork = v(lean.x, s.clear, lean.z)
  const trunk = curve(v(), fork, v(r.range(-0.1, 0.1), 0, r.range(-0.1, 0.1)), 6)
  forms.forEach((g, l) => g.tube(l === 2 ? [trunk[0], trunk[6]] : trunk, (t) => s.trunk * (1.35 * Math.exp(-t * 14) * 0.35 + 1 - 0.3 * t), [10, 6, 4][l], 0))
  const tufts: { at: V; size: number }[] = []
  for (let b = 0; b < s.boughs; b++) {
    const turn = (b / s.boughs) * Math.PI * 2 + r.range(-0.35, 0.35)
    // Boughs reach for all heights of the crown.
    const level = (b * 0.618 + r.next() * 0.2) % 1
    const lift = s.upright ? (b / (s.boughs - 1)) * 1.7 - 0.85 : level * 1.45 - 0.45
    const reach = Math.sqrt(Math.max(1 - lift * lift, 0.12)) * s.wide * r.range(0.66, 0.86)
    const end = v(Math.cos(turn) * reach, middle.y + lift * tall * 0.86, Math.sin(turn) * reach)
    const from = s.upright ? v(0, Math.max(end.y - 1.6, s.clear * 0.6), 0) : trunk[6].clone().lerp(trunk[5], r.next() * 0.8)
    const bough = curve(from, end, v(-Math.cos(turn) * reach * 0.1, tall * 0.13, -Math.sin(turn) * reach * 0.1), 7)
    forms.forEach((g, l) => { if (l < 2 || b < 4) g.tube(l === 2 ? [bough[0], bough[7]] : bough, (t) => s.trunk * 0.5 * (1 - 0.82 * t), [6, 4, 3][l], 0.4) })
    for (let k = 0; k < s.tufts; k++) {
      const t = 0.42 + (0.58 * (k + 0.7)) / s.tufts
      const base = bough[Math.min(Math.round(t * 7), 7)]
      const out = v(r.range(-1, 1), r.range(-0.55, 1), r.range(-1, 1)).normalize()
      const at = base.clone().addScaledVector(out, s.wide * r.range(0.2, 0.42))
      // Keep to the shape of the crown.
      const q = at.clone().sub(middle).divide(v(s.wide, tall, s.wide))
      if (q.length() > 0.93) at.copy(q.setLength(r.range(0.84, 0.96)).multiply(v(s.wide, tall, s.wide)).add(middle))
      const twig = curve(base, at, v(0, 0.12, 0), 3)
      forms[0].tube(twig, (u) => s.trunk * 0.14 * (1 - 0.7 * u), 4, 0.7)
      forms[1].tube([base, at], (u) => s.trunk * 0.14 * (1 - 0.7 * u), 3, 0.7)
      tufts.push({ at, size: s.wide * r.range(0.23, 0.33) })
    }
  }
  if (s.upright) forms.forEach((g) => g.tube([fork, v(0, s.high * 0.93, 0)], (t) => s.trunk * (1 - 0.9 * t), 5, 0.2))
  const counts = [s.sheet === 0 ? 17 : 15, 6, 2], sizes = [1, 1.65, 2.9]
  for (const tuft of tufts) forms.forEach((g, l) => {
    for (let i = 0; i < counts[l]; i++) {
      const out = v(r.range(-1, 1), r.range(-0.8, 1), r.range(-1, 1)).normalize()
      const at = tuft.at.clone().addScaledVector(out, tuft.size * Math.cbrt(r.range(0.15, 1)) * (l === 2 ? 0.45 : 1))
      const size = s.card * sizes[l] * r.range(0.8, 1.2)
      // A twig points outward and hangs a little; its face looks where it likes.
      const way = out.clone().multiplyScalar(0.8).add(v(r.range(-0.6, 0.6), r.range(-0.5, 0.35), r.range(-0.6, 0.6))).normalize()
      const side = v(r.range(-1, 1), r.range(-0.4, 0.4), r.range(-1, 1)).cross(way).normalize()
      const face = way.clone().cross(side)
      const from = at.clone().sub(middle).divide(v(s.wide, tall, s.wide))
      const shade = Math.min(1, 0.32 + 0.68 * Math.pow(Math.min(from.length(), 1), 2.2)) * (0.8 + 0.2 * Math.min(Math.max(from.y + 0.6, 0), 1))
      const round = from.clone().normalize().multiplyScalar(0.75).addScaledVector(out, 0.55)
      if (face.dot(round) < 0) face.negate()
      const n = round.addScaledVector(face, 0.45).normalize()
      const u0 = r.next() < 0.5 ? 0 : 0.5, v0 = s.sheet * 0.5
      const corner = (a: number, b: number) => g.point(at.clone().addScaledVector(side, a * size * 0.5).addScaledVector(way, (b - 0.5) * size), n, u0 + (a * 0.5 + 0.5) * 0.5, v0 + (1 - b) * 0.5, 1, shade, 1)
      const a = corner(-1, 0), b = corner(1, 0), c = corner(1, 1), d = corner(-1, 1)
      g.idx.push(a, b, c, a, c, d)
    }
  })
  // The square of earth in the pavement, with its iron edge.
  const flatPart = (x0: number, z0: number, x1: number, z1: number, y: number, shade: number) => {
    const up = v(0, 1, 0)
    const k = [v(x0, y, z0), v(x0, y, z1), v(x1, y, z1), v(x1, y, z0)].map((p) => forms.slice(0, 2).map((g) => g.point(p, up, p.x, p.z, 2, shade, 0)))
    forms.slice(0, 2).forEach((g, l) => g.idx.push(k[0][l], k[1][l], k[2][l], k[0][l], k[2][l], k[3][l]))
  }
  flatPart(-0.6, -0.6, 0.6, 0.6, 0.012, 1)
  for (const [a, b, c, d] of [[-0.66, -0.66, 0.66, -0.6], [-0.66, 0.6, 0.66, 0.66], [-0.66, -0.6, -0.6, 0.6], [0.6, -0.6, 0.66, 0.6]]) flatPart(a, b, c, d, 0.02, 0)
  return forms.map((g) => g.build())
}

const AVENUES = ['Paseo del Prado', 'Paseo de Recoletos', 'Paseo de la Castellana', 'Plaza de la Lealtad', 'Plaza de Cánovas del Castillo', 'Plaza de España', 'Calle de Alfonso XII', 'Plaza de la Independencia', 'Calle de Serrano', 'Plaza de Colón', 'Plaza de Oriente']

export async function buildTrees(city: City, floor: Floor, light: Light) {
  const sheet = new THREE.Texture((await picture('look/leaves.webp')) as any)
  sheet.colorSpace = THREE.SRGBColorSpace
  sheet.flipY = false
  sheet.anisotropy = 4
  sheet.generateMipmaps = true
  sheet.minFilter = THREE.LinearMipmapLinearFilter
  sheet.needsUpdate = true

  const species: [string, Spec, number][] = [['plane', PLANE, 11], ['plane', PLANE, 23], ['plane', PLANE, 37], ['street', STREET, 5], ['street', STREET, 17], ['street', STREET, 29], ['column', COLUMN, 3]]
  const kinds: Kind[] = species.map(([name, spec, seed]) => ({ name, shapes: grow(seed, spec), until: [34, 95, 5000], shadow: 1 }))

  const avenue = new Set<string>()
  for (const s of city.town.streets) if (AVENUES.includes(city.town.names[s.n])) for (const [x, z] of s.c) avenue.add(`${Math.round(x / 40)},${Math.round(z / 40)}`)
  const onAvenue = (x: number, z: number) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (avenue.has(`${Math.round(x / 40) + i},${Math.round(z / 40) + j}`)) return true; return false }

  const list = city.town.trees
  const rows = new Float32Array(list.length * 8), of = new Uint32Array(list.length)
  const crowns: { x: number; z: number; y: number; r: number; seed: number }[] = []
  list.forEach(([x, z, kind, high], i) => {
    const r = dice(i + 501)
    const y = floor.at(x, z), room = city.field.wall(x, z)
    const green = floor.tag === 4 || floor.tag === 5
    let k = kind === 2 ? 6 : kind === 0 ? r.pick([0, 1, 2]) : kind === 3 ? r.pick([3, 4, 5]) : onAvenue(x, z) || (green && r.chance(0.6)) ? r.pick([0, 1, 2]) : r.pick([3, 4, 5])
    if (k < 3 && room < 3.2) k += 3
    const spec = species[k][1]
    const size = (high > 3 ? Math.min(Math.max(high / spec.high, 0.7), 1.45) : r.range(0.82, 1.14)) * (kind === 3 ? 0.62 : 1)
    // Crowns are cut back where houses stand close.
    const wide = Math.min(1, Math.max((room + 0.6) / (spec.wide * size), 0.45))
    rows.set([x, y, z, r.next() * Math.PI * 2, size, r.next(), wide, floor.tag === 2 || floor.tag === 8 ? 1 : 0], i * 8)
    of[i] = k
    crowns.push({ x, z, y: y + ((spec.high + spec.clear) / 2) * size, r: spec.wide * size * wide, seed: i })
  })

  const paint = (view: View) => {
    const read = reader(view)
    const place = read(0), more = read(1)
    const own = attribute('own', 'vec3')
    const c = cos(place.w), s = sin(place.w)
    const turned = (d: Node) => vec3(d.x.mul(c).sub(d.z.mul(s)), d.y, d.x.mul(s).add(d.z.mul(c)))
    const isPit = step(1.5, own.x), isLeaf = step(0.5, own.x).mul(float(1).sub(isPit))
    const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide })
    const wide = vec3(mix(more.z, 1, isPit), 1, mix(more.z, 1, isPit))
    m.positionNode = Fn(() => {
      const p = turned(positionGeometry.mul(mix(more.x, more.w, isPit)).mul(wide)).add(place.xyz).toVar()
      const gust = sin(time.mul(1.1).add(p.x.mul(0.11)).add(p.z.mul(0.07))).mul(0.5).add(0.6)
      const sway = vec3(sin(time.mul(1.7).add(place.x)), 0, cos(time.mul(1.3).add(place.z))).mul(0.05)
      const flutter = vec3(sin(time.mul(3.9).add(p.y.mul(2.1)).add(p.z.mul(1.7))), sin(time.mul(4.7).add(p.x.mul(2.3))), sin(time.mul(4.3).add(p.y.mul(1.9)))).mul(0.022)
      p.addAssign(sway.mul(own.z).add(flutter.mul(isLeaf)).mul(gust))
      positionPrevious.assign(p)
      return p
    })()
    const face = normalize(varying(turned(normalGeometry)))
    const part = flat(own.x), shade = varying(own.y), seed = flat(more.y)
    const leaf = texture(sheet, uv())
    m.maskNode = part.lessThan(0.5).or(part.greaterThan(1.5)).or(leaf.a.greaterThan(0.42))
    const f = finding(() => {
      const colour = vec3(0.1).toVar(), rough = float(0.9).toVar(), slope = vec2(0).toVar(), crease = float(1).toVar(), glow = vec3(0).toVar()
      If(part.greaterThan(1.5), () => {
        colour.assign(mix(vec3(0.05, 0.047, 0.044), light.look.grain(S.sand, positionWorld.xz.div(1.3)).mul(vec3(0.17, 0.125, 0.085)).mul(noise(positionWorld.xz.mul(6)).mul(0.5).add(0.7)), shade))
      }).ElseIf(part.greaterThan(0.5), () => {
        // Each tree has its own green, a few already turn.
        const tone = mix(vec3(0.74, 0.86, 0.55), vec3(1.12, 1.02, 0.6), seed)
        colour.assign(leaf.rgb.mul(tone).mul(0.72))
        rough.assign(0.55)
        crease.assign(shade)
        // Sun that comes through from behind.
        const way = normalize(positionWorld.sub(cameraPosition))
        const through = pow(saturate(dot(way, light.bake.sun).mul(0.5).add(0.5)), 2.2).mul(saturate(dot(face, light.bake.sun).negate().mul(0.6).add(0.65)))
        glow.assign(leaf.rgb.mul(leaf.rgb).mul(vec3(1.5, 1.75, 0.5)).mul(through).mul(light.bake.sunlit(positionWorld, 2)).mul(shade.mul(shade)).mul(2.1))
      }).Else(() => {
        const at = vec2(uv().x.mul(1.6), uv().y.mul(0.5))
        const bark = light.look.grain(S.bark, at)
        // Planes shed their bark in pale plates.
        const plates = smoothstep(0.42, 0.56, noise(vec2(uv().x.mul(5), uv().y.mul(2.3)).add(seed.mul(17))))
        colour.assign(mix(vec3(0.12, 0.098, 0.075), vec3(0.27, 0.25, 0.185), plates.mul(0.75)).mul(mix(vec3(1), bark, 0.75)))
        slope.assign(light.look.rough(S.bark, at).xy.mul(float(1).sub(plates.mul(0.6))))
        crease.assign(mix(0.55, 1, clamp(positionWorld.y.mul(0).add(shade), 0, 1)))
      })
      return { colour, rough, slope, crease, glow }
    })
    light.dress(m, { albedo: f.colour, rough: f.rough, normal: bend(face, f.slope), face, crease: f.crease, glow: f.glow, shine: 0.03 })
    return species.map(() => [m])
  }
  const herd = new Herd(kinds, rows, of, 2, (r) => {
    const a = r(0), b = r(1)
    return vec4(a.x, a.y.add(b.x.mul(8)), a.z, b.x.mul(9.5))
  }, paint)
  herd.group.name = 'trees'
  return { herd, crowns }
}

/** The dappled shade of all trees on the ground, seen from above, for where the sharp shadows do not reach. */
export function leafShade(crowns: { x: number; z: number; y: number; r: number; seed: number }[], sun: THREE.Vector3, ground: (x: number, z: number) => number) {
  const canvas = new OffscreenCanvas(W, H)
  const pen = canvas.getContext('2d', { willReadFrequently: true })!
  pen.fillStyle = '#fff'
  pen.fillRect(0, 0, W, H)
  pen.translate(W / 2, H / 2)
  const flatWay = Math.hypot(sun.x, sun.z), rise = sun.y / flatWay, bearing = Math.atan2(sun.z, sun.x)
  for (const t of crowns) {
    const r = dice(t.seed)
    const away = (t.y - ground(t.x, t.z)) / rise
    const x = t.x - (sun.x / flatWay) * away, z = t.z - (sun.z / flatWay) * away
    for (let i = 0; i < 9; i++) {
      const a = r.next() * 6.28, d = Math.sqrt(r.next()) * t.r * 0.72
      pen.fillStyle = 'rgba(0,0,0,0.42)'
      pen.beginPath()
      pen.ellipse(x + Math.cos(a) * d, z + Math.sin(a) * d, t.r * 0.5, t.r * 0.42, bearing, 0, 7)
      pen.fill()
    }
  }
  const rgba = pen.getImageData(0, 0, W, H).data, data = new Uint8Array(W * H)
  for (let i = 0; i < data.length; i++) data[i] = rgba[i * 4]
  const t = new THREE.DataTexture(data, W, H, THREE.RedFormat, THREE.UnsignedByteType)
  t.minFilter = t.magFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}

/** Where leaves come to lie, seen from above. First colour: under the crowns; second: as far as the wind takes them. */
export function leafFall(crowns: { x: number; z: number; r: number; bare?: boolean }[]) {
  const canvas = new OffscreenCanvas(W, H)
  const pen = canvas.getContext('2d', { willReadFrequently: true })!
  pen.fillStyle = '#000'
  pen.fillRect(0, 0, W, H)
  pen.translate(W / 2, H / 2)
  pen.globalCompositeOperation = 'lighter'
  const blob = (x: number, z: number, r: number, inner: string) => {
    const g = pen.createRadialGradient(x, z, r * 0.15, x, z, r)
    g.addColorStop(0, inner)
    g.addColorStop(1, '#000')
    pen.fillStyle = g
    pen.fillRect(x - r, z - r, r * 2, r * 2)
  }
  for (const t of crowns) if (!t.bare) { blob(t.x, t.z, t.r * 1.5 + 0.8, 'rgb(190,0,0)'); blob(t.x, t.z, t.r * 2 + 13, 'rgb(0,120,0)') }
  const data = new Uint8Array(pen.getImageData(0, 0, W, H).data.buffer)
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.UnsignedByteType)
  t.minFilter = t.magFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}
void max
