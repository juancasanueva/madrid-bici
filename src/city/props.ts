/** Everything that stands in the streets: lamps, lights, benches, bins, stops, stairs to the metro, terraces. */
import * as THREE from 'three/webgpu'
import { dice } from '../core/dice'
import { Herd, reader, type Kind } from '../core/herd'
import { picture } from '../core/load'
import type { Glows } from '../look/glow'
import type { Lamp } from '../light/lamps'
import type { Light } from '../look/lit'
import { S } from '../look/surfaces'
import { abs, attribute, clamp, cos, finding, flat, float, floor as down, Fn, fract, If, max, mix, normalGeometry, normalize, positionGeometry, positionPrevious, select, shared, sin, smoothstep, step, texture, varying, vec2, vec3, vec4, type Node } from '../look/tsl'
import type { City } from './data'
import type { Floor } from './floor'
import { noise } from './ground'
import { fronts, type Layout } from './layout'
import { Faces, models } from './models'
import { GREEN, ROUND, type Roads } from './roads'
import { rooftops, roofShapes } from './rooftops'
import { seatsOf, type Seat } from './seats'

/** Seconds, the same for the lights as for the cars. */
export const clock = shared(0)
/** Where the rider is, for the pigeons. */
export const passer = shared(new THREE.Vector3(1e4, 0, 1e4))
/** Marks a pigeon, where a traffic light keeps its share of the round. */
const BIRD = 9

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
/** What else gives light: metres before the thing, height over the street, light below it, colour, reach. */
const GLEAMS: Record<string, [number, number, number, [number, number, number], number]> = {
  cross: [0.7, 3.6, 0.2, [0.12, 1, 0.38], 9], mupi: [0, 1.6, 0.3, [0.92, 0.97, 1], 7], shelter: [0.4, 2.2, 0.42, [0.92, 0.97, 1], 8], kiosk: [1.4, 2.1, 0.5, [1, 0.88, 0.7], 8], booth: [1.1, 2, 0.4, [1, 0.88, 0.7], 6], metro: [0, 2.2, 0.35, [1, 0.94, 0.84], 8],
}
const SIGNAL = [[1, 0.08, 0.04], [1, 0.5, 0.06], [0.08, 1, 0.45]]
const CANVAS = [0x7a2a24, 0x2f4a3a, 0xc9bfa8, 0x23405e, 0x8a7a56, 0x3a3a3c, 0xb5532f, 0xd8d0bc].map((h) => new THREE.Color(h))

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

/** A poster behind glass, one of eight, printed by tools/assets/posters.mjs; the other side of the stand shows another. */
const poster = (sheet: THREE.Texture, at: Node, way: Node, seed: Node): Node => {
  // Stands are read from the front and the back, kiosks from their ends.
  const end = step(0.5, abs(way.x)), across = at.x.mul(way.z).sub(at.z.mul(way.x))
  const u = across.div(mix(1.16, 1.3, end)).add(0.5), v = at.y.sub(mix(0.55, 0.5, end)).div(mix(1.9, 1.75, end))
  const which = down(fract(seed.mul(57.3)).mul(8)).add(step(way.x.add(way.z), 0).mul(3)).mod(8)
  const spot = vec2(which.mod(4).add(clamp(u, 0.004, 0.996)).div(4), down(which.div(4)).add(clamp(v.oneMinus(), 0.004, 0.996)).div(2))
  return texture(sheet, spot).rgb.mul(step(abs(u.sub(0.5)), 0.5).mul(0.97).add(0.03))
}

const AVENUE = /^(Gran Vía|Calle de Alcalá|Paseo|Plaza de (la Cibeles|la Independencia|Cánovas|España|Colón|la Lealtad)|Calle Mayor|Calle del Arenal|Plaza de (Oriente|Isabel II)|Plaza Mayor)/

export async function buildProps(city: City, floor: Floor, light: Light, made: Layout, roads: Roads) {
  const shapes = await models('models/street.glb', (m) => PART[m] ?? 0), prints = new THREE.Texture((await picture('look/posters.webp')) as any)
  prints.colorSpace = THREE.SRGBColorSpace
  prints.flipY = false
  prints.generateMipmaps = true
  prints.anisotropy = 8
  prints.needsUpdate = true
  for (const [name, shape] of await models('models/clutter.glb', (m) => ({ c_milk: PART.milk, c_ad: PART.ad })[m] ?? 0)) shapes.set(name, shape)
  for (const [name, shape] of roofShapes()) shapes.set(name, shape)
  shapes.set('cross', cross())
  const ends: Record<string, number> = { lamp: 260, lamptall: 520, lampsteel: 520, lampwall: 170, signal: 300, shelter: 340, metro: 300, shade: 300, dock: 170, cross: 260, kiosk: 340, booth: 260, mupi: 300, pot: 130, jar: 90, planter: 150, kick: 120, meter: 110, menu: 90, pigeon: 48, chimney: 420, stack: 420, hut: 700, aerial: 190, cooler: 200, skylight: 320 }
  const names = [...shapes.keys()].filter((n) => !n.endsWith('__far') && n !== 'tub')
  const kinds: Kind[] = names.map((name) => {
    const far = shapes.get(`${name}__far`)
    return { name, shapes: far ? [shapes.get(name)!, far] : [shapes.get(name)!], until: far ? [24, ends[name] ?? 150] : [ends[name] ?? 150], shadow: far ? 1 : 0 }
  })

  const rows: number[] = [], of: number[] = [], poles: Pole[] = [], seats: Seat[] = []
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
    if (name === 'table' || name === 'bench' || name === 'shelter') seats.push(...seatsOf(name, x, floor.at(x, z), z, turn))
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

  // From the shop fronts: chemists' crosses, tables of the bars.
  made.shops.forEach((s, i) => {
    const r = dice(i + 77), turn = Math.atan2(-s.nx, s.nz)
    const y = city.land.at(s.x, s.z) + 0.13, tint = CANVAS[Math.floor(Math.abs(Math.sin(Math.round(s.x / 7) * 3.1 + Math.round(s.z / 7) * 7.7)) * 7.99)]
    if (s.trade === 4 && i % 2 === 0) put('cross', s.x + s.nx * 0.02, s.z + s.nz * 0.02, turn, 0, { y: y + 3.75 })
    if (s.trade < 2 && r.chance(0.62)) {
      const px = s.x + s.nx * 4.3, pz = s.z + s.nz * 4.3
      if (wall(px, pz) > 3.9 && road(px, pz) < -1.7 && put('table', px, pz, turn + r.range(-0.4, 0.4), 0.72, { pad: 1.05, tint })) {
        if (r.chance(0.6) && wall(px, pz) > 4.0) put('shade', px + s.nx * 0.2, pz + s.nz * 0.2, turn + r.range(-0.1, 0.1), 0, { force: true, tint, size: r.range(0.92, 1.05), pad: 0.2 })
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
  // Along the avenues: newspaper kiosks, lottery booths and lit posters, their backs to the traffic.
  const every: Record<string, number> = { kiosk: 230, booth: 310, mupi: 95, kick: 120, meter: 85 }, gone: Record<string, number> = { kiosk: 120, booth: 60, mupi: 0, kick: 40, meter: 0 }
  const block = (x: number, z: number, turn: number, half: number, r: number) => { for (const u of [-1, 0, 1]) poles.push({ x: x + Math.cos(turn) * u * half, z: z + Math.sin(turn) * u * half, r }) }
  town.streets.forEach((s, n) => {
    const grand = avenue.has(s.n), dice_ = dice(n + 1951)
    if (s.k === 'walk' || s.w < 4) return
    for (let i = 0; i + 1 < s.c.length; i++) {
      const [x0, z0] = s.c[i], [x1, z1] = s.c[i + 1], long = Math.hypot(x1 - x0, z1 - z0)
      for (const kind of Object.keys(every)) {
        if (kind === 'meter' ? !s.p : kind !== 'kick' && !grand) continue
        gone[kind] += long
        if (gone[kind] < every[kind] || long < 8) continue
        const side = dice_.chance(0.5) ? 1 : -1, nx = (-(z1 - z0) / long) * side, nz = ((x1 - x0) / long) * side, m = dice_.range(0.3, 0.7)
        const cx = x0 + (x1 - x0) * m, cz = z0 + (z1 - z0) * m, deep = { kiosk: 1.9, booth: 1.5, mupi: 0.95, kick: 1.05, meter: 0.5 }[kind]!
        for (let d = s.w / 2 - 1; d < s.w / 2 + 5; d += 0.2) {
          const x = cx + nx * d, z = cz + nz * d
          if (road(x, z) > -deep) continue
          if (road(x, z) < -deep - 0.8 || wall(x, z) < { kiosk: 3.6, booth: 2.8, mupi: 2, kick: 1.9, meter: 1 }[kind]!) break
          // Front to the houses; posters across the way one walks.
          const turn = Math.atan2(-nx, nz)
          if (kind === 'kick') {
            for (let k = 0, all = 2 + Math.floor(dice_.next() * 3); k < all; k++) {
              const px = x + ((x1 - x0) / long) * k * 0.62, pz = z + ((z1 - z0) / long) * k * 0.62
              if (road(px, pz) < -0.8 && wall(px, pz) > 1.6 && put('kick', px, pz, turn + dice_.range(-0.25, 0.25) + (dice_.chance(0.5) ? Math.PI : 0), 0.3, { pad: 0.28 })) gone.kick = 0
            }
          } else if (kind === 'mupi' ? put(kind, x, z, turn + Math.PI / 2, 0.5, { pad: 0.9 }) : put(kind, x, z, turn, kind === 'meter' ? 0.16 : 0, { pad: { kiosk: 2.3, booth: 1.1, meter: 0.3 }[kind] })) {
            gone[kind] = 0
            if (kind === 'kiosk') block(x, z, turn, 1.1, 1.05)
            if (kind === 'booth') poles.push({ x, z, r: 0.85 })
          }
          break
        }
      }
    }
  })
  // By the doors of the shops: plants, and the dishes of the day.
  made.shops.forEach((s, i) => {
    const r = dice(i + 5077), ux = s.nz, uz = -s.nx, turn = Math.atan2(-s.nx, s.nz), half = s.wide / 2
    if (wall(s.x + s.nx * 2.4, s.z + s.nz * 2.4) < 2 || road(s.x + s.nx * 1.8, s.z + s.nz * 1.8) > -0.4) return
    if (r.chance(s.trade < 2 ? 0.34 : 0.13)) {
      const what = r.chance(0.6) ? 'pot' : 'jar'
      for (const side of r.chance(0.6) ? [1, -1] : [1]) put(what, s.x + s.nx * 0.48 + ux * side * (half - 0.1), s.z + s.nz * 0.48 + uz * side * (half - 0.1), r.range(0, 6.28), 0.32, { pad: 0.4, size: r.range(0.85, 1.15) })
    }
    if (s.trade < 2 && r.chance(0.4)) put('menu', s.x + s.nx * 1.25 + ux * half * 0.7, s.z + s.nz * 1.25 + uz * half * 0.7, turn + Math.PI / 2 + r.range(-0.4, 0.4), 0.3, { pad: 0.45 })
    if (s.trade < 2 && r.chance(0.3) && wall(s.x + s.nx * 6, s.z + s.nz * 6) > 4.5 && road(s.x + s.nx * 6, s.z + s.nz * 6) < -1.6 && put('planter', s.x + s.nx * 6, s.z + s.nz * 6, turn, 0, { pad: 1 })) block(s.x + s.nx * 6, s.z + s.nz * 6, turn, 0.68, 0.34)
  })
  // Pigeons where people sit.
  town.benches.forEach(([x, z], i) => {
    const r = dice(i + 9091)
    if (!r.chance(0.3) || wall(x, z) < 3) return
    const a = r.range(0, 6.28), cx = x + Math.cos(a) * 2.6, cz = z + Math.sin(a) * 2.6
    for (let k = 0, all = 4 + Math.floor(r.next() * 8); k < all; k++) {
      const px = cx + r.range(-1.8, 1.8), pz = cz + r.range(-1.8, 1.8)
      if (road(px, pz) < -0.6 && wall(px, pz) > 0.8 && free(px, pz, 0.12)) put('pigeon', px, pz, r.range(0, 6.28), 0, { y: floor.at(px, pz), place: BIRD, size: r.range(0.9, 1.12) })
    }
  })
  // Lanterns on the walls of narrow streets.
  let run = 0, cables = 0
  for (const f of fronts(city.walls)) {
    const long = Math.hypot(f.x1 - f.x0, f.z1 - f.z0)
    run += long
    cables += long
    if (cables > 190 && long > 5) {
      const ax = (f.x1 - f.x0) / long, az = (f.z1 - f.z0) / long, x = f.x0 + ax * 1.2 + az * 0.27, z = f.z0 + az * 1.2 - ax * 0.27
      if (wall(x + az * 2, z - ax * 2) > 1.8 && road(x + az, z - ax) < -0.6 && !made.shops.some((s) => Math.abs(s.x - x) < 3 && Math.abs(s.z - z) < 3) && put('cabinet', x, z, Math.atan2(-az, -ax), 0.5, { pad: 0.6 })) cables = 0
    }
    if (run < 21 || long < 4) continue
    const ax = (f.x1 - f.x0) / long, az = (f.z1 - f.z0) / long, nx = az, nz = -ax
    const x = (f.x0 + f.x1) / 2, z = (f.z0 + f.z1) / 2
    if (wall(x + nx * 3.4, z + nz * 3.4) > 3.1 || lit.has(light_(x, z))) continue
    run = 0
    put('lampwall', x + nx * 0.03, z + nz * 0.03, Math.atan2(-nx, nz), 0, { y: city.land.at(x + nx, z + nz) + 4.25 })
    mark(x, z)
  }

  for (const { name, x, y, z, turn, size } of rooftops(city)) put(name, x, z, turn, 0, { y, size })

  // Street lamps burn already late in the day; traffic lights change, so theirs are gathered for every picture.
  const lamps: { x: number; y: number; z: number; r: number; tone: [number, number, number] }[] = []
  const at = new Map(names.map((n) => [n, bulbs(shapes.get(n)!)])), red = bulbs(shapes.get('signal')!, PART.redlight), lime = bulbs(shapes.get('signal')!, PART.greenoff), amber = bulbs(shapes.get('signal')!, PART.amber)
  const shining: Lamp[] = []
  const signals: { x: number; y: number; z: number; wx: number; wz: number; place: number; lamp: number }[] = []
  of.forEach((kind, i) => {
    const [x, y, z, turn] = rows.slice(i * 12, i * 12 + 4), c = Math.cos(turn), s = Math.sin(turn)
    if (names[kind].startsWith('lamp')) for (const b of at.get(names[kind])!) {
      const l = { x: x + b.x * c - b.z * s, y: y + b.y, z: z + b.x * s + b.z * c }, high = Math.max(l.y - city.land.at(l.x, l.z), 2.5), steel = names[kind] === 'lampsteel'
      lamps.push({ ...l, r: steel ? 1.3 : 0.85, tone: [0.62, 0.4, 0.17] })
      // All lamps of a post together light the street below as much as one would.
      shining.push({ x: l.x, z: l.z, high, power: (steel ? 0.8 : 0.72) / at.get(names[kind])!.length, tone: steel ? [1, 0.79, 0.52] : [1, 0.69, 0.38], reach: Math.min(7 + high * 2.6, 30) })
    }
    const [forth, high, power, tone, reach] = GLEAMS[names[kind]] ?? []
    if (power) shining.push({ x: x - s * forth!, z: z + c * forth!, high: high!, power, tone: tone!, reach: reach! })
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
    const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide })
    m.positionNode = Fn(() => {
      const own = positionGeometry.toVar(), off = vec3(0).toVar()
      // Pigeons peck, and fly up before a bicycle.
      If(size.w.greaterThan(BIRD - 1), () => {
        const peck = max(sin(clock.mul(size.z.mul(0.9).add(1.1)).add(size.z.mul(60))), 0).pow(6)
        own.y.subAssign(smoothstep(0.03, 0.12, own.z).mul(peck).mul(0.16))
        const way = place.xz.sub(passer.xz), near = way.length(), up = smoothstep(6.5, 1.5, near)
        own.x.mulAssign(abs(sin(clock.mul(34).add(size.z.mul(9)))).mul(2.4).mul(step(0.02, up)).add(1))
        off.assign(vec3(way.x.div(near.max(0.3)).mul(up.mul(4)), up.mul(size.z.mul(2).add(2.2)), way.y.div(near.max(0.3)).mul(up.mul(4))))
      })
      const p = turned(own.mul(vec3(size.x, 1, 1)).mul(size.y)).add(place.xyz).add(off).toVar()
      positionPrevious.assign(p)
      return p
    })()
    const face = normalize(varying(turned(normalGeometry))), local = varying(positionGeometry.mul(vec3(size.x, 1, 1)))
    const tone = varying(attribute('tone', 'vec3')), feel = varying(attribute('feel', 'vec4')), seed = flat(size.z), way = flat(normalGeometry)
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
      const shone = vec3(1, 0.012, 0.008).mul(red).mul(step(feel.w, 2.5)).add(vec3(1, 0.3, 0.01).mul(amber).mul(step(2.5, feel.w).mul(step(feel.w, 3.5)))).add(vec3(0.02, 0.9, 0.3).mul(lime).mul(step(3.5, feel.w)))
      const dull = select(feel.w.lessThan(2.5), vec3(0.09, 0.008, 0.006), select(feel.w.lessThan(3.5), vec3(0.1, 0.05, 0.006), vec3(0.006, 0.06, 0.03)))
      colour.assign(mix(colour, dull, lamp))
      const milk = step(4.5, feel.w).mul(step(feel.w, 5.5)), ad = step(5.5, feel.w)
      const sheet = poster(prints, local, way, seed).mul(ad)
      colour.assign(mix(mix(colour, vec3(0.62, 0.55, 0.42), milk), sheet, ad))
      const glow = mix(tone.mul(feel.z), shone.mul(1.25), lamp).add(vec3(1, 0.62, 0.27).mul(milk).mul(2.6)).add(sheet.mul(0.55))
      return { colour, rough: feel.x.add(relief.z.sub(0.5).mul(0.25)), metal: feel.y, glow }
    })
    light.dress(m, { albedo: f.colour, rough: f.rough, metal: f.metal, face, glow: f.glow })
    void down
    return names.map(() => [m])
  })
  herd.group.name = 'props'
  return { herd, poles, seats, of: of.map((k) => names[k]), lamps, shining, shine }
}
