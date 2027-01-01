import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { at, BELLS, CHAPEL, DOME, FOOT, GARDEN, HOUSES, inGarden, MANUEL, type Part, PAVED, RINGS, ROUND } from '../src/city/manuel/places'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const PARTS: Part[] = Object.values(HOUSES)
const floor = new Floor(ground(), land), tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the axes of San Manuel y San Benito', () => {
  it('run along the front of the tower to the north and out to the corner of the Calle de Alcalá', () => { const [u, w] = axes(MANUEL, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[1]).toBeLessThan(MANUEL.z); expect(at(0, 10)[0]).toBeGreaterThan(MANUEL.x) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/manuel.py', 'utf8'); for (const n of [MANUEL.x, MANUEL.z, MANUEL.turn, FOOT, ROUND, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), DOME, CHAPEL, ...RINGS, ...BELLS, ...GARDEN, ...PAVED.flat()]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of San Manuel y San Benito', () => {
  it('lets nobody through its walls, and everybody round the corner before the tower', () => {
    for (const [u, w] of [[0, -2], [0, -10], [5, -12], [0, -25], [8, -20], [-8, -30], [12, -25], [-13, -25], [0.5, -40], [-4, -36]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 2.4], [-14, -4.6], [-24, -11.8], [11, -4.7], [25.6, -14]] as Spot[]) { expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1.5); expect(field.road(...at(u, w)), `${u}, ${w}`).toBeLessThan(0) }
  })
  it('keeps of the church only what throws shade, tower and dome too, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0, tower = 0, dome = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(MANUEL, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2), high = walls[o + WALL.to]
      if (Math.hypot(spot[0] - DOME[0], spot[1] - DOME[1]) < 7) dome = Math.max(dome, high); if (Math.hypot(spot[0], spot[1] + 2.7) < 3) tower = Math.max(tower, high)
      if (!PARTS.some((p) => within(p.ring, ...spot) > 0.25)) continue
      seen++; expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64)
    }
    expect(seen).toBeGreaterThan(20); expect(tower).toBeGreaterThan(34); expect(dome).toBeGreaterThan(29)
  })
  it('has a green garden round it, slabs before the two porches', () => {
    const paved = new Set(([[-5.5, -4.2], [5.6, -4.2]] as Spot[]).map(([u, w]) => tag(u, w))), green = new Set(([[-12, -12], [-22, -20], [14.6, -16], [16, -25], [2, -45]] as Spot[]).map(([u, w]) => tag(u, w)))
    expect(paved.size).toBe(1); expect(green.size).toBe(1); expect([...green][0]).not.toBe([...paved][0]); expect(inGarden(...at(-15, -15))).toBe(true); expect(inGarden(...at(0, 3))).toBe(false)
  })
  it('has its two tall cypresses towards the Retiro, and no tree where one goes in', () => {
    const mine = town.trees.filter((t) => inGarden(t[0], t[1])); expect(mine.length).toBeGreaterThan(9); const tall = mine.filter((t) => t[2] === 10).map((t) => axes(MANUEL, t[0], t[1])); expect(tall.filter(([u, w]) => u < -7 && w > -15)).toHaveLength(2)
    for (const t of mine) { const p = axes(MANUEL, t[0], t[1]); for (const ring of PAVED) expect(within(ring, ...p), String(p)).toBeLessThan(-0.5); for (const { ring } of PARTS) expect(within(ring, ...p), String(p)).toBeLessThan(-0.9) }
  })
})
