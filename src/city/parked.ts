/** The cars at the kerbs and the scooters on the pavements. */
import * as THREE from 'three/webgpu'
import { dice } from '../core/dice'
import type { City } from './data'
import { SIZE, type Fleet } from './fleet'
import type { Floor } from './floor'
import type { Pole } from './props'
import { BAY } from './roads'

const PAINTS: [number, number][] = [[0xe9e9e6, 28], [0x8d9093, 15], [0x4a4d50, 13], [0x0d0e10, 17], [0xb9bcbd, 9], [0x7d1216, 6], [0x1d3a68, 7], [0x4f7fa8, 2], [0xb8ab90, 2], [0x27402f, 1]]
const CARS: [string, number][] = [['hatch', 27], ['compact', 21], ['sedan', 14], ['wagon', 13], ['minivan', 7], ['suv', 8], ['van', 8], ['coupe', 2]]
type Dice = ReturnType<typeof dice>
function pick<T>(list: [T, number][], r: Dice): T {
  let p = r.next() * list.reduce((s, [, w]) => s + w, 0)
  for (const [v, w] of list) { p -= w; if (p <= 0) return v }
  return list[0][0]
}
export function paintOf(kind: string, r: Dice, out = new THREE.Color()) {
  if (kind.startsWith('taxi')) return out.set(0xf2f2ef)
  if (kind === 'bus') return out.set(0x0a4f9e)
  if (kind === 'van') return out.set(r.chance(0.72) ? 0xe8e8e4 : pick(PAINTS, r))
  return out.set(pick(PAINTS, r))
}
export const anyCar = (r: Dice) => pick(CARS, r)

export function buildParked(city: City, floor: Floor, fleet: Fleet, poles: Pole[]) {
  const rows: number[] = [], of: string[] = [], hard: Pole[] = [], tint = new THREE.Color(), { field, town } = city
  const put = (kind: string, x: number, z: number, heading: number, r: Dice) => {
    const fx = Math.sin(heading), fz = -Math.cos(heading), axle = SIZE[kind].long * 0.3
    const a = floor.at(x + fx * axle, z + fz * axle), b = floor.at(x - fx * axle, z - fz * axle), y = (a + b) / 2
    paintOf(kind, r, tint)
    rows.push(x, y, z, heading, Math.atan2(a - b, axle * 2), -0.02, r.range(0, 6), r.next(), tint.r, tint.g, tint.b, kind.startsWith('taxi') ? 1 : 0, x, y, z, heading)
    of.push(kind)
  }
  // Lamps and trees that already stand somewhere.
  const taken = new Set(poles.map((p) => `${Math.round(p.x)},${Math.round(p.z)}`))
  town.streets.forEach((s, n) => {
    if (!s.p) return
    const r = dice(n + 311), side0 = s.w / 2 - BAY / 2 + 0.06
    for (const side of s.p === 2 ? [1, -1] : [1]) {
      let left = r.range(2, 7)
      for (let i = 0; i + 1 < s.c.length; i++) {
        const [x0, z0] = s.c[i], [x1, z1] = s.c[i + 1], long = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / (long || 1), dz = (z1 - z0) / (long || 1)
        for (; left < long;) {
          const kind = anyCar(r), size = SIZE[kind].long, half = size / 2, x = x0 + dx * (left + half) - dz * side0 * side, z = z0 + dz * (left + half) + dx * side0 * side
          // On the carriageway from end to end, close to the kerb, and not in a crossing.
          const inside = [-half - 0.6, 0, half + 0.6].every((d) => { const e = field.road(x + dx * d, z + dz * d); return e > 0.35 && e < 1.75 })
          if (inside && left + size < long + 1 && r.chance(0.9)) {
            const jut = r.range(-0.08, 0.1)
            put(kind, x - dz * jut * side, z + dx * jut * side, Math.atan2(dx, -dz) + r.range(-0.02, 0.02) + (r.chance(0.04) ? Math.PI : 0), r)
            for (const d of [-0.36, -0.12, 0.12, 0.36]) hard.push({ x: x + dx * size * d, z: z + dz * size * d, r: SIZE[kind].wide / 2 - 0.05 })
            left += size + r.range(0.5, 1.15)
          } else left += r.range(1.2, 2.4)
        }
        left -= long
      }
    }
  })
  // Scooters stand in rows on the pavement, square to the kerb.
  let since = 0, row = 0
  town.streets.forEach((s, n) => {
    if (s.k === 'walk' || s.w < 3.5) return
    const r = dice(n + 977)
    for (let i = 0; i + 1 < s.c.length; i++) {
      const [x0, z0] = s.c[i], [x1, z1] = s.c[i + 1], long = Math.hypot(x1 - x0, z1 - z0)
      since += long
      if (since < 70 || long < 9) continue
      const dx = (x1 - x0) / long, dz = (z1 - z0) / long, side = row % 2 ? 1 : -1, nx = -dz * side, nz = dx * side
      const m = r.range(0.35, 0.65), cx = x0 + dx * long * m, cz = z0 + dz * long * m
      for (let d = s.w / 2 - 1; d < s.w / 2 + 3; d += 0.2) {
        const x = cx + nx * d, z = cz + nz * d
        if (field.road(x, z) > -1.15) continue
        if (field.wall(x, z) < 1.9) break
        since = 0; row++
        for (let k = 0, all = 2 + Math.floor(r.next() * 5); k < all; k++) {
          const px = x + dx * k * 0.92, pz = z + dz * k * 0.92, e = field.road(px, pz)
          if (e > -0.9 || e < -1.6 || field.wall(px, pz) < 1.6 || taken.has(`${Math.round(px)},${Math.round(pz)}`)) continue
          put('scooter', px, pz, Math.atan2(-nx, nz) + r.range(-0.12, 0.12), r)
          hard.push({ x: px, z: pz, r: 0.42 })
        }
        break
      }
    }
  })
  const herd = fleet.herd(new Float32Array(rows), of, false)
  herd.group.name = 'parked'
  return { herd, poles: hard, count: of.length }
}
