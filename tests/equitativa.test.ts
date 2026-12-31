import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { at, EQUITATIVA, FOOT, HOUSES, LEFT, RIGHT, ROUND, SOUTH, WEST, type Part } from '../src/city/equitativa/places'
import { within } from '../src/city/espana/planting'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, land } from './town'

const PARTS: Part[] = Object.values(HOUSES)
/** A place before one of its fronts: so far along it from a to b, so far out. */
const before = ([a, b]: [Spot, Spot], t: number, out: number): Spot => { const [x, y] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(x, y); return at(a[0] + x * t - (y / l) * out, a[1] + y * t + (x / l) * out) }
const SEVILLA: [Spot, Spot] = [SOUTH, LEFT], ALCALA: [Spot, Spot] = [RIGHT, WEST]

describe('the axes of the Palacio de la Equitativa', () => {
  it('run out between the Calle de Alcalá and the Calle de Sevilla', () => { const [u, w] = axes(EQUITATIVA, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(0, 10)[0]).toBeGreaterThan(EQUITATIVA.x); expect(at(0, 10)[1]).toBeLessThan(EQUITATIVA.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/equitativa.py', 'utf8'); for (const n of [EQUITATIVA.x, EQUITATIVA.z, EQUITATIVA.turn, FOOT, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of PARTS.flatMap((p) => p.ring as Spot[])) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Palacio de la Equitativa', () => {
  it('lets nobody through its two fronts and its round corner, and everybody along them', () => {
    for (const t of [0.05, 0.3, 0.6, 0.95]) for (const f of [SEVILLA, ALCALA]) { expect(field.wall(...before(f, t, -2)), String(t)).toBeLessThan(0); expect(field.wall(...before(f, t, 2.2)), String(t)).toBeGreaterThan(1.2); expect(field.road(...before(f, t, 2.2)), String(t)).toBeLessThan(0) }
    expect(field.wall(...at(0, ROUND - 1.5))).toBeLessThan(0); expect(field.wall(...at(0, ROUND + 2.4))).toBeGreaterThan(1.2)
  })
  it('keeps of the house only what throws shade, the lantern too, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(EQUITATIVA, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!PARTS.some((p) => within(p.ring as Spot[], ...spot) > 0.4)) continue
      seen++; high = Math.max(high, walls[o + WALL.to]); expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64)
    }
    expect(seen).toBeGreaterThan(12); expect(high).toBeGreaterThan(40)
  })
  it('falls along both streets away from the corner', () => { const corner = land.at(...at(0, ROUND + 1.5)) + 0.13; expect(corner).toBeCloseTo(FOOT, 1); for (const [f, t] of [[SEVILLA, 0], [ALCALA, 1]] as const) { const d = FOOT - land.at(...before(f, t, 1)) - 0.13; expect(d).toBeGreaterThan(0.5); expect(d).toBeLessThan(1.3) } })
})
