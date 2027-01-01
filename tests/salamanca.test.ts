import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { at, FOOT, FOUNTAIN, GROUNDS, HOUSES, inGrounds, LAWN, type Part, SALAMANCA } from '../src/city/salamanca/places'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const PARTS: Part[] = Object.values(HOUSES)
const floor = new Floor(ground(), land), tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the axes of the Palacio del Marqués de Salamanca', () => {
  it('run along the front to the south and out to the Paseo de Recoletos', () => { const [u, w] = axes(SALAMANCA, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[1]).toBeGreaterThan(SALAMANCA.z); expect(at(0, 10)[0]).toBeLessThan(SALAMANCA.x) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/salamanca.py', 'utf8'); for (const n of [SALAMANCA.x, SALAMANCA.z, SALAMANCA.turn, FOOT, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), ...GROUNDS, ...LAWN, FOUNTAIN]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Palacio de Salamanca', () => {
  it('lets nobody through its walls, and everybody along the drive and the pavements', () => {
    for (const [u, w] of [[0, -3], [18, -20], [36, 8], [45, 0], [39, -30], [-36, 0], [-37, -30], [45, 15], [-39, 30], [0, -54], [26, -16]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 6], [-15, 4], [15, 4], [25, 9], [-28, 20], [0, 42]] as Spot[]) { expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1.5); expect(field.road(...at(u, w)), `${u}, ${w}`).toBeLessThan(0) }
  })
  it('keeps of the houses only what throws shade, and no shop in them', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0
    // The old house to the north leans on the wing: its wall there is not looked at.
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(SALAMANCA, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (spot[0] < -41.5 || !PARTS.some((p) => within(p.ring, ...spot) > 0.4)) continue
      seen++; expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64); expect(walls[o + WALL.to]).toBeLessThan(16)
    }
    expect(seen).toBeGreaterThan(24)
  })
  it('has a lawn towards the Paseo and setts from gate to gate, past the porch', () => {
    const setts = new Set(([[0, 6], [-28, 30], [-26, 8], [25, 10], [38, 25]] as Spot[]).map(([u, w]) => tag(u, w))), grass = new Set(([[0, 20], [-18, 30], [20, 30], [5, 33]] as Spot[]).map(([u, w]) => tag(u, w)))
    expect(setts.size).toBe(1); expect(grass.size).toBe(1); expect([...grass][0]).not.toBe([...setts][0]); expect(inGrounds(...at(0, 20))).toBe(true); expect(inGrounds(...at(0, 44))).toBe(false)
  })
  it('has its cedars on the lawn, none in the drive nor in the fountain', () => {
    const mine = town.trees.filter((t) => inGrounds(t[0], t[1])); expect(mine.filter((t) => t[2] === 8 || t[2] === 11).length).toBeGreaterThan(4)
    for (const t of mine) { const p = axes(SALAMANCA, t[0], t[1]); expect(within(LAWN, ...p), String(p)).toBeGreaterThan(0.5); expect(Math.hypot(p[0] - FOUNTAIN[0], p[1] - FOUNTAIN[1]), String(p)).toBeGreaterThan(6) }
  })
})
