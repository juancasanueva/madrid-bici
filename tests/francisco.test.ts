import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { at, axes, BED, BOW, CHOIR, face, ISLAND, NORTH, ORIGIN, RAILING, RIM, ROUND, SOUTH, TOWER, TOWERS } from '../src/city/francisco/places'
import { SPOTS } from '../src/city/landmarks'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), SLABS = 2, GRASS = 4, KERB = 7, SOIL = 14
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }

describe('the axes of San Francisco el Grande', () => {
  it('run from the middle of its dome out into the square, and back again', () => {
    expect(at(0, 0)).toEqual([ORIGIN.x, ORIGIN.z])
    for (const [u, w] of [[45, 30], [-20, -60]] as const) { const [a, b] = axes(...at(u, w)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(w, 6) }
    // The front is a bow from the one wing to the other, its middle farthest out.
    expect(face(0)[1]).toBeCloseTo(34.2, 1); for (const [d, wing] of [[BOW.r * BOW.half, NORTH[0]], [-BOW.r * BOW.half, SOUTH[0]]] as const) { const [u, w] = face(d); expect(Math.hypot(u - wing[0], w - wing[1]), `${d}`).toBeLessThan(0.5) }
  })
  it('are written down alike for the build of the city', () => { const py = readFileSync('tools/city/francisco.py', 'utf8'); for (const n of [ORIGIN.x, ORIGIN.z, ORIGIN.turn, ROUND, TOWER, RIM, ...Object.values(BOW), ...Object.values(BED), ...[TOWERS, NORTH, SOUTH, CHOIR, RAILING, ISLAND].flat(2)]) expect(py, `${n}`).toContain(String(n)) })
})

describe('the ground of the Plaza de San Francisco', () => {
  it('has a round bed the cars drive about, a paved island beside it, and slabs behind the railing', () => {
    expect(tag(BED.x, BED.z)).toBe(SOIL); expect(tag(BED.x, BED.z - BED.r + 0.12)).toBe(KERB); for (const [x, z] of [[-974, 803], at(0, 39), at(-10, 37), at(12, 36.5)]) expect(tag(x, z), `${x}, ${z}`).toBe(SLABS)
    expect(field.road(BED.x, BED.z)).toBeLessThan(-3); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; expect(field.road(BED.x + Math.cos(a) * 6.4, BED.z + Math.sin(a) * 6.4), `${i}`).toBeGreaterThan(0) }
  })
  it('has the cedar and the cypresses of the garden across the street', () => {
    const near = town.trees.filter(([x, z]) => x > -1016 && x < -994 && z > 776 && z < 796); expect(near).toHaveLength(6); expect(near.filter((t) => t[2] === 2)).toHaveLength(3); expect(near.filter((t) => t[2] === 8)).toHaveLength(1)
    for (const [x, z] of near) expect(tag(x, z), `${x}, ${z}`).toBe(GRASS)
  })
  it('lets nobody through the church, and leaves the place before it open', () => {
    for (const [u, w] of [[0, 0], [0, 20], [-24, 0], [25, 5], [0, -30], [24, 26], [-22, 26]] as const) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 36], [-12, 34], [0, 45], [15, 36]] as const) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(0)
  })
  it('keeps of the house only what throws shade, as high as its dome, and the old model no longer stands there', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const [u, w] = axes((walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      if (Math.hypot(u, w) > 28 || within([...NORTH, ...CHOIR.slice(1, 3).reverse(), ...[...SOUTH].reverse()], u, w) < 0.4) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3, `${u}, ${w}`).toBeGreaterThanOrEqual(40)
    }
    expect(many).toBeGreaterThan(20); expect(high).toBeGreaterThan(45); expect(SPOTS.some((s) => s.name === 'francisco')).toBe(false)
  })
})
