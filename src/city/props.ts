/** Everything that stands in the streets: lamps, lights, benches, bins, stops, stairs to the metro, terraces, awnings. */
import * as THREE from 'three/webgpu'
import { dice } from '../core/dice'
import { Herd, reader, type Kind } from '../core/herd'
import type { Glows } from '../look/glow'
import type { Light } from '../look/lit'
import { S } from '../look/surfaces'
import { abs, attribute, cos, finding, flat, float, floor as down, Fn, fract, max, mix, normalGeometry, normalize, positionGeometry, positionPrevious, select, sin, smoothstep, step, uniform, varying, vec2, vec3, vec4, type Node } from '../look/tsl'
import type { City } from './data'
import type { Floor } from './floor'
import { noise } from './ground'
import { fronts, type Layout } from './layout'
import { Faces, models } from './models'
import { GREEN, ROUND, type Roads } from './roads'

/** Seconds, the same for the lights as for the cars. */
export const clock = uniform(0)

/** Parts that are more than a colour: cloth in the colour of the thing, the lamps of a traffic light, street lamps, posters. */
const PART: Record<string, number> = { canvas: 1, redlight: 2, amber: 3, greenoff: 4, milk: 5, ad: 6 }

/** The middles of the lamps of a shape, those of one part that lie close together taken as one. */
export function bulbs(shape: THREE.BufferGeometry, part = PART.milk) {
  const { position: p, feel } = shape.attributes, found: { x: number; y: number; z: number; n: number }[] = []
  for (let i = 0; i < p.count; i++) {
    if (feel.getW(i) !== part) continue
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    let b = found.find((b) => Math.hypot(b.x - x, b.y - y, b.z - z) < 0.55)
    if (!b) found.push((b = { x, y, z, n: 0 }))
    b.x += (x - b.x) / ++b.n; b.y += (y - b.y) / b.n; b.z += (z - b.z) / b.n
  }
  return found
}

export interface Pole { x: number; z: number; r: number }
const SIGNAL = [[1, 0.08, 0.04], [1, 0.5, 0.06], [0.08, 1, 0.45]]
const CANVAS = [0x7a2a24, 0x2f4a3a, 0xc9bfa8, 0x23405e, 0x8a7a56, 0x3a3a3c, 0xb5532f, 0xd8d0bc].map((h) => new THREE.Color(h))

function awning() {
  const f = new Faces(), c = [1, 1, 1], feel = [0.86, 0, 0, 1], iron = [0.02, 0.02, 0.02]
  f.quad([-0.5, 0.5, 0], [-0.5, 0, 1.05], [0.5, 0, 1.05], [0.5, 0.5, 0], c, feel, true)
  f.quad([-0.5, -0.2, 1.06], [0.5, -0.2, 1.06], [0.5, 0, 1.05], [-0.5, 0, 1.05], c, feel, true)
  return f.box(-0.5, 0.48, 0, 0.5, 0.58, 0.1, iron, [0.5, 0, 0, 0]).box(-0.5, -0.02, 1.03, 0.5, 0.01, 1.06, iron, [0.5, 0, 0, 0]).build()
}
/** The lit green cross of a chemist's, square to the wall. */
function cross() {
  const f = new Faces(), dark = [0.02, 0.03, 0.025], lit = [0.02, 0.62, 0.2], a = [0.5, 0, 0, 0], b = [0.4, 0, 2.2, 0]
  f.box(-0.02, -0.03, 0, 0.02, 0.03, 0.16, dark, a)
  for (const [z0, y0, z1, y1] of [[0.16, -0.14, 0.98, 0.14], [0.43, -0.41, 0.71, 0.41]]) {
    f.box(-0.06, y0, z0, 0.06, y1, z1, dark, a)
    f.quad([0.064, y0 + 0.03, z1 - 0.03], [0.064, y0 + 0.03, z0 + 0.03], [0.064, y1 - 0.03, z0 + 0.03], [0.064, y1 - 0.03, z1 - 0.03], lit, b)
    f.quad([-0.064, y0 + 0.03, z0 + 0.03], [-0.064, y0 + 0.03, z1 - 0.03], [-0.064, y1 - 0.03, z1 - 0.03], [-0.064, y1 - 0.03, z0 + 0.03], lit, b)
  }
  return f.build()
}

/** A poster behind glass, none like the other: two colours, a shape, and lines that pass for words. */
const poster = (at: Node, seed: Node): Node => {
  const own = (k: number) => fract(seed.mul(k * 17.31 + 3.7).add(k * 0.37))
  const u = fract(at.x.add(at.z).mul(0.86).add(0.5)), v = at.y.sub(0.35).div(1.65)
  const hue = (h: Node, s: number, l: number) => vec3(cos(h.mul(6.283)), cos(h.mul(6.283).sub(2.09)), cos(h.mul(6.283).add(2.09))).mul(s).add(l)
  const ground = hue(own(1), 0.24, 0.42), ink = hue(own(1).add(own(2).mul(0.4)).add(0.33), 0.3, 0.38)
  const d = vec2(u.sub(own(3).mul(0.4).add(0.3)), v.sub(own(4).mul(0.25).add(0.55)).mul(1.4))
  const round = smoothstep(0.31, 0.3, d.length()), slab = step(abs(d.x.add(d.y.mul(own(5).sub(0.5)))), 0.16)
  const shape = mix(round, slab, step(0.55, own(6)))
  const line = step(0.35, fract(v.mul(26))).mul(step(v, 0.24)).mul(step(0.05, v)).mul(step(0.12, u)).mul(step(u, own(7).mul(0.3).add(0.5).add(sin(down(v.mul(26)).mul(4.1)).mul(0.12))))
  const title = step(abs(v.sub(0.88)), 0.035).mul(step(0.1, u)).mul(step(u, own(8).mul(0.3).add(0.55)))
  return mix(mix(ground, ink, shape), vec3(0.9, 0.88, 0.82), max(line.mul(0.8), title)).mul(smoothstep(0.02, 0.03, u).mul(smoothstep(0.98, 0.97, u)).mul(0.75).add(0.25))
}

const AVENUE = /^(Gran Vía|Calle de Alcalá|Paseo|Plaza de (la Cibeles|la Independencia|Cánovas|España|Colón|la Lealtad)|Calle Mayor|Calle del Arenal|Plaza de (Oriente|Isabel II)|Plaza Mayor)/

export async function buildProps(city: City, floor: Floor, light: Light, made: Layout, roads: Roads) {
  const shapes = await models('models/street.glb', (m) => PART[m] ?? 0)
  shapes.set('awning', awning())
  shapes.set('cross', cross())
  const ends: Record<string, number> = { lamp: 260, lamptall: 520, lampsteel: 520, lampwall: 170, signal: 300, shelter: 340, metro: 300, shade: 300, awning: 260, dock: 170, cross: 260 }
  const names = [...shapes.keys()].filter((n) => !n.endsWith('__far') && n !== 'tub')
  const kinds: Kind[] = names.map((name) => {
    const far = shapes.get(`${name}__far`)
    return { name, shapes: far ? [shapes.get(name)!, far] : [shapes.get(name)!], until: far ? [24, ends[name] ?? 150] : [ends[name] ?? 150], shadow: far ? 1 : 0 }
  })

  const rows: number[] = [], of: number[] = [], poles: Pole[] = []
  const taken = new Map<string, Pole[]>()
  const key = (x: number, z: number) => `${Math.floor(x / 6)},${Math.floor(z / 6)}`
  const claim = (x: number, z: number, r: number) => { const k = key(x, z); if (!taken.has(k)) taken.set(k, []); taken.get(k)!.push({ x, z, r }) }
  const free = (x: number, z: number, r: number) => {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of taken.get(key(x + i * 6, z + j * 6)) ?? []) if (Math.hypot(p.x - x, p.z - z) < p.r + r) return false
    return true
  }
  for (const [x, z] of city.town.trees) claim(x, z, 0.75)
  const white = new THREE.Color(1, 1, 1)
  /** turn as in the façades: x' = x cos - z sin. hard: how thick it is for a bicycle, 0 for not at all. */
  const put = (name: string, x: number, z: number, turn: number, hard: number, o: { y?: number; wide?: number; size?: number; tint?: THREE.Color; pad?: number; force?: boolean; place?: number } = {}) => {
    const kind = names.indexOf(name), pad = o.pad ?? Math.max(hard, 0.3)
    if (!o.force && o.y === undefined && !free(x, z, pad)) return false
    if (o.y === undefined) claim(x, z, pad)
    const t = o.tint ?? white
    rows.push(x, o.y ?? floor.at(x, z), z, turn, o.wide ?? 1, o.size ?? 1, Math.abs(Math.sin(rows.length * 12.9898) * 43758.5453) % 1, o.place ?? 0, t.r, t.g, t.b, 0)
    of.push(kind)
    if (hard && o.y === undefined) poles.push({ x, z, r: hard })
    return true
  }
  const wall = (x: number, z: number) => city.field.wall(x, z), road = (x: number, z: number) => city.field.road(x, z)
  /** Front towards the kerb, which lies in the direction a. */
  const facing = (a: number) => Math.atan2(-Math.cos(a), Math.sin(a))
  const { town } = city

  // Stairs and stops first, they need the most room.
  for (const [x, z, a] of town.metro) if (wall(x, z) > 2.6 && road(x, z) < -1.6) {
    const t = facing(a + Math.PI / 2)
    if (put('metro', x, z, t, 0, { pad: 2.6 })) for (const [u, v] of [[-1.7, -1.9], [-1.7, 0], [-1.7, 1.9], [1.7, -1.9], [1.7, 0], [1.7, 1.9], [0, -2.3], [-0.9, -2.3], [0.9, -2.3]]) poles.push({ x: x + u * Math.cos(t) - v * Math.sin(t), z: z + u * Math.sin(t) + v * Math.cos(t), r: 0.45 })
  }
  for (const [x, z, a] of town.stops) {
    const bx = x - Math.cos(a) * 0.5, bz = z - Math.sin(a) * 0.5
    if (wall(bx, bz) > 1.9 && put('shelter', bx, bz, facing(a), 0, { pad: 1.9, tint: CANVAS[Math.floor(Math.abs(x)) % 8] })) for (const u of [-1.7, 0, 1.7]) poles.push({ x: bx - Math.sin(a) * u, z: bz + Math.cos(a) * u, r: 0.5 })
    put('stop', x - Math.sin(a) * 2.7, z + Math.cos(a) * 2.7, facing(a + Math.PI / 2), 0.1)
  }
  for (const [x, z, a, , room] of town.docks) for (let i = 0, n = Math.min(room, 18); i < n; i++) {
    const u = (i - (n - 1) / 2) * 0.72
    const px = x - Math.sin(a) * u - Math.cos(a) * 0.3, pz = z + Math.cos(a) * u - Math.sin(a) * 0.3
    if (road(px, pz) < -0.4 && wall(px, pz) > 1.2) put('dock', px, pz, facing(a) + Math.PI, 0.35, { pad: 0.34 })
  }
  for (const [x, z, a] of town.signals) put('signal', x, z, facing(a - Math.PI / 2), 0.1, { place: roads.lightAt(x, z) })

  // Lamps: those of the records, then more where a street has none.
  const avenue = new Set<number>()
  town.names.forEach((n, i) => { if (AVENUE.test(n)) avenue.add(i) })
  const lampAt = (x: number, z: number, a: number, w: number, grand: boolean) => put(grand ? 'lamptall' : w > 11 ? 'lampsteel' : 'lamp', x, z, a, grand ? 0.34 : 0.2, { pad: 0.45 })
  const lit = new Set<string>()
  const light_ = (x: number, z: number) => `${Math.round(x / 17)},${Math.round(z / 17)}`
  const mark = (x: number, z: number) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) lit.add(`${Math.round(x / 17) + i},${Math.round(z / 17) + j}`) }
  const streetAt = new Map<string, { n: number; w: number }>()
  for (const s of town.streets) for (const [x, z] of s.c) streetAt.set(`${Math.round(x / 30)},${Math.round(z / 30)}`, { n: s.n, w: s.w })
  for (const [x, z, a] of town.lamps) {
    const s = streetAt.get(`${Math.round(x / 30)},${Math.round(z / 30)}`)
    if (lampAt(x, z, a, s?.w ?? 6, !!s && avenue.has(s.n))) mark(x, z)
  }
  for (const s of town.streets) {
    if (s.w < 4.5 && !avenue.has(s.n)) continue
    let left = 9, side = 1
    for (let i = 0; i + 1 < s.c.length; i++) {
      const [x0, z0] = s.c[i], [x1, z1] = s.c[i + 1], long = Math.hypot(x1 - x0, z1 - z0)
      for (; left < long; left += 13) {
        side = -side
        const x = x0 + ((x1 - x0) * left) / long, z = z0 + ((z1 - z0) * left) / long, nx = (-(z1 - z0) / long) * side, nz = ((x1 - x0) / long) * side
        // Out from the middle of the street until the pavement comes.
        for (let d = 2; d < 14; d += 0.4) {
          const px = x + nx * d, pz = z + nz * d
          if (road(px, pz) > -0.55) continue
          if (wall(px, pz) > 1.1 && road(px, pz) > -1.2 && !lit.has(light_(px, pz)) && lampAt(px, pz, Math.atan2(-nz, -nx), s.w, avenue.has(s.n))) mark(px, pz)
          break
        }
      }
      left -= long
    }
  }

  for (const [x, z, a] of town.benches) put('bench', x, z, facing(a) + (Math.abs(x * 7 + z) % 1 < 0.6 ? 0 : Math.PI), 0.55, { pad: 0.8 })
  for (const [x, z, a] of town.bins) put('bin', x, z, facing(a), 0.24)
  for (const [x, z] of town.bollards) put('bollard', x, z, 0, 0.1, { pad: 0.2 })
  for (const [x, z, a] of town.terraces) { const t = dice(x * 3 + z); put('table', x, z, a + t.range(-0.3, 0.3), 0.7, { pad: 0.9, tint: CANVAS[2] }) }

  // From the shop fronts: awnings, chemists' crosses, tables of the bars.
  let shades = 0
  made.shops.forEach((s, i) => {
    const r = dice(i + 77), turn = Math.atan2(-s.nx, s.nz)
    const y = city.land.at(s.x, s.z) + 0.13, tint = CANVAS[Math.floor(Math.abs(Math.sin(Math.round(s.x / 7) * 3.1 + Math.round(s.z / 7) * 7.7)) * 7.99)]
    if (s.trade === 4 && i % 2 === 0) put('cross', s.x + s.nx * 0.02, s.z + s.nz * 0.02, turn, 0, { y: y + 3.75 })
    else if (Math.abs(Math.sin(Math.round(s.x / 9) * 12.9 + Math.round(s.z / 9) * 78.2)) < 0.34 && wall(s.x + s.nx * 1.6, s.z + s.nz * 1.6) > 1.2) put('awning', s.x + s.nx * 0.05, s.z + s.nz * 0.05, turn, 0, { y: y + 2.72, wide: s.wide - 0.35, tint })
    if (s.trade < 2 && r.chance(0.62)) {
      const px = s.x + s.nx * 4.3, pz = s.z + s.nz * 4.3
      if (wall(px, pz) > 3.9 && road(px, pz) < -1.7 && put('table', px, pz, turn + r.range(-0.4, 0.4), 0.72, { pad: 1.05, tint })) {
        if (r.chance(0.6) && wall(px, pz) > 4.0) { shades++; put('shade', px + s.nx * 0.2, pz + s.nz * 0.2, turn + r.range(-0.1, 0.1), 0, { force: true, tint, size: r.range(0.92, 1.05), pad: 0.2 }) }
      }
    }
  })
  // Containers and letterboxes along the kerbs of the side streets.
  let since = 0
  for (const s of town.streets) {
    if (s.w < 5 || avenue.has(s.n)) continue
    for (let i = 0; i + 1 < s.c.length; i++) {
      const [x0, z0] = s.c[i], [x1, z1] = s.c[i + 1], long = Math.hypot(x1 - x0, z1 - z0)
      since += long
      if (since < 130 || long < 12) continue
      const ux = (x1 - x0) / long, uz = (z1 - z0) / long, nx = -uz, nz = ux
      for (let d = 1.5; d < 10; d += 0.25) {
        const x = (x0 + x1) / 2 + nx * d, z = (z0 + z1) / 2 + nz * d
        if (road(x, z) > 0.62) continue
        if (road(x, z) < 0.2 || wall(x, z) < 2) break
        since = 0
        const a = Math.atan2(nz, nx);
        ['skipyellow', 'skipblue', 'skipgreen'].forEach((n, k) => { const px = x + ux * (k - 1) * 1.85, pz = z + uz * (k - 1) * 1.85; if (road(px, pz) > 0.1) put(n, px, pz, facing(a), 0.85, { pad: 0.8 }) })
        put('letterbox', x + nx * 1.6 + ux * 4, z + nz * 1.6 + uz * 4, facing(a + Math.PI), 0.26)
        break
      }
    }
  }
  // Lanterns on the walls of narrow streets.
  let run = 0
  for (const f of fronts(city.walls)) {
    const long = Math.hypot(f.x1 - f.x0, f.z1 - f.z0)
    run += long
    if (run < 21 || long < 4) continue
    const ax = (f.x1 - f.x0) / long, az = (f.z1 - f.z0) / long, nx = az, nz = -ax
    const x = (f.x0 + f.x1) / 2, z = (f.z0 + f.z1) / 2
    if (wall(x + nx * 3.4, z + nz * 3.4) > 3.1 || lit.has(light_(x, z))) continue
    run = 0
    put('lampwall', x + nx * 0.03, z + nz * 0.03, Math.atan2(-nx, nz), 0, { y: city.land.at(x + nx, z + nz) + 4.25 })
    mark(x, z)
  }

  // Street lamps burn already, it is late in the day; traffic lights change, so theirs are gathered for every picture.
  const lamps: { x: number; y: number; z: number; r: number; tone: [number, number, number] }[] = []
  const at = new Map(names.map((n) => [n, bulbs(shapes.get(n)!)])), red = bulbs(shapes.get('signal')!, PART.redlight), lime = bulbs(shapes.get('signal')!, PART.greenoff), amber = bulbs(shapes.get('signal')!, PART.amber)
  const signals: { x: number; y: number; z: number; wx: number; wz: number; place: number; lamp: number }[] = []
  of.forEach((kind, i) => {
    const [x, y, z, turn] = rows.slice(i * 12, i * 12 + 4), c = Math.cos(turn), s = Math.sin(turn)
    for (const b of at.get(names[kind])!) lamps.push({ x: x + b.x * c - b.z * s, y: y + b.y, z: z + b.x * s + b.z * c, r: names[kind] === 'lampsteel' ? 1.3 : 0.85, tone: [0.62, 0.4, 0.17] })
    // Those for cars only, they hang on the side of the post.
    if (names[kind] === 'signal') [red, amber, lime].forEach((list, lamp) => { for (const b of list) if (b.x < 0.2) signals.push({ x: x + b.x * c - b.z * s, y: y + b.y, z: z + b.x * s + b.z * c, wx: -s, wz: c, place: rows[i * 12 + 7], lamp }) })
  })
  const shine = (glows: Glows) => {
    for (const l of signals) {
      const t = (((clock.value / ROUND - l.place) % 1) + 1) % 1, on = t < GREEN ? 2 : t < GREEN + 0.05 ? 1 : 0
      if (on === l.lamp) glows.add(l.x, l.y, l.z, 0.34, l.wx, l.wz, SIGNAL[l.lamp], 0.5)
    }
  }

  const herd = new Herd(kinds, new Float32Array(rows), new Uint32Array(of), 3, (r) => {
    const a = r(0)
    return vec4(a.x, a.y.add(2.4), a.z, 5.6)
  }, (view) => {
    const read = reader(view)
    const place = read(0), size = flat(read(1)), tint = flat(read(2))
    const c = cos(place.w), s = sin(place.w)
    const turned = (d: Node) => vec3(d.x.mul(c).sub(d.z.mul(s)), d.y, d.x.mul(s).add(d.z.mul(c)))
    const m = new THREE.MeshStandardNodeMaterial()
    m.positionNode = Fn(() => {
      const p = turned(positionGeometry.mul(vec3(size.x, 1, 1)).mul(size.y)).add(place.xyz).toVar()
      positionPrevious.assign(p)
      return p
    })()
    const face = normalize(varying(turned(normalGeometry))), local = varying(positionGeometry.mul(vec3(size.x, 1, 1)))
    const tone = varying(attribute('tone', 'vec3')), feel = varying(attribute('feel', 'vec4')), seed = flat(size.z)
    const f = finding(() => {
      const own = step(0.5, feel.w).mul(step(feel.w, 1.5))
      const stripes = mix(vec3(0.82, 0.78, 0.7), tint.rgb, step(0.5, fract(local.x.mul(2.2))))
      const cloth = mix(tint.rgb, stripes, step(0.55, fract(seed.mul(7.7))))
      const colour = mix(tone, cloth, own).toVar()
      const wear = noise(vec3(local).xy.add(local.zx).mul(5).add(seed.mul(31)))
      colour.mulAssign(wear.mul(0.35).add(0.78))
      // Dust and rain at the foot.
      colour.assign(mix(colour, vec3(0.16, 0.14, 0.12), float(1).sub(step(0.35, local.y)).mul(0.25).mul(wear)))
      const relief = light.look.rough(S.concrete, local.xy.add(local.zz).mul(1.7))
      // The lamps of the lights follow the clock the cars follow; those for people on foot are lit the other way round.
      const lamp = step(1.5, feel.w).mul(step(feel.w, 4.5)), t = fract(clock.div(ROUND).sub(size.w)), foot = step(0.2, local.x)
      const go = step(t, GREEN), slow = step(GREEN, t).mul(step(t, GREEN + 0.05)), stop = step(GREEN + 0.05, t)
      const walk = step(GREEN + 0.08, t).mul(step(t, 0.94))
      const red = mix(stop, float(1).sub(walk), foot), amber = slow.mul(float(1).sub(foot)), lime = mix(go, walk, foot)
      const shone = vec3(1, 0.05, 0.02).mul(red).mul(step(feel.w, 2.5)).add(vec3(1, 0.42, 0.03).mul(amber).mul(step(2.5, feel.w).mul(step(feel.w, 3.5)))).add(vec3(0.04, 1, 0.42).mul(lime).mul(step(3.5, feel.w)))
      const dull = select(feel.w.lessThan(2.5), vec3(0.09, 0.008, 0.006), select(feel.w.lessThan(3.5), vec3(0.1, 0.05, 0.006), vec3(0.006, 0.06, 0.03)))
      colour.assign(mix(colour, dull, lamp))
      const milk = step(4.5, feel.w).mul(step(feel.w, 5.5)), ad = step(5.5, feel.w)
      const sheet = poster(local, seed).mul(ad)
      colour.assign(mix(mix(colour, vec3(0.62, 0.55, 0.42), milk), sheet, ad))
      const glow = mix(tone.mul(feel.z), shone.mul(6), lamp).add(vec3(1, 0.62, 0.27).mul(milk).mul(2.6)).add(sheet.mul(0.55))
      return { colour, rough: feel.x.add(relief.z.sub(0.5).mul(0.25)), metal: feel.y, glow }
    })
    light.dress(m, { albedo: f.colour, rough: f.rough, metal: f.metal, face, glow: f.glow })
    void down
    return names.map(() => [m])
  })
  herd.group.name = 'props'
  return { herd, poles, count: of.length, shades, lamps, shine }
}
