import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, KERB, wallTable } from '../src/city/data'
import { PART } from '../src/city/kits'
import { bays, CORNERS, corner, FLOOR, HIGH, LOW, OPEN, SIDES } from '../src/city/mayor/places'
import { fronts } from '../src/city/walls'
import { pack, unpacked } from './files'
import { land, road, town, wall } from './town'

const blocks = new Float32Array(unpacked('city/blocks.bin.gz')), walls = wallTable(pack('city/walls.bin.gz'))
const ring = Array.from({ length: blocks.length / BLOCK.width }, (_, b) => b).filter((b) => [PART.mayor, PART.panaderia].includes(blocks[b * BLOCK.width + BLOCK.flags] >> 3))
const all = SIDES.map((_, k) => bays(k, town.arches))

describe('the houses round the Plaza Mayor', () => {
  it('are one building: as high all round, on one floor, with the places of the drawing', () => {
    expect(ring).toHaveLength(6)
    for (const b of ring) { const t = blocks.subarray(b * BLOCK.width, (b + 1) * BLOCK.width); expect(t[BLOCK.foot]).toBeCloseTo(FLOOR, 2); expect(t[BLOCK.high]).toBeCloseTo(HIGH, 2); expect(t[BLOCK.low]).toBeCloseTo(LOW, 2); expect(t[BLOCK.floors]).toBe(4) }
    const ends = fronts(walls).filter((f) => ring.includes(f.block)).flatMap((f) => [[f.x0, f.z0], [f.x1, f.z1]])
    for (const [x, z] of CORNERS) expect(Math.min(...ends.map(([a, b]) => Math.hypot(a - x, b - z)))).toBeLessThan(0.1)
  })
  it('stand round a level square without a road', () => {
    for (let u = 0.15; u < 1; u += 0.1) for (let v = 0.15; v < 1; v += 0.1) {
      const [x, z] = SIDES[0].at(SIDES[0].long * u, SIDES[1].long * v)
      expect(land.at(x, z) + KERB, `${x} ${z}`).toBeCloseTo(FLOOR, 1); expect(road(x, z)).toBeLessThan(0)
    }
  })
  it('are open below: one can go round under them, and out by every way', () => {
    for (const side of SIDES) for (let u = 0; u < side.long; u += 2) for (const w of [-1.5, -3]) expect(wall(...side.at(u, w)), `${side.name} ${u}`).toBeGreaterThan(1)
    expect(town.arches).toHaveLength(10)
    for (const [k, u, wide] of town.arches) for (let w = 2; w > -6; w -= 1) expect(wall(...SIDES[k].at(u, w)), `${SIDES[k].name} ${u} ${w}`).toBeGreaterThan(wide / 2 - 0.75)
    // And closed behind the walk.
    for (const side of SIDES) { let shut = 0; for (let u = 0; u < side.long; u += 1) if (wall(...side.at(u, -OPEN - 1)) < 0.1) shut++; expect(shut / side.long).toBeGreaterThan(0.7) }
  })
  it('come in bays without a gap, wide enough for a window', () => {
    all.forEach((list, k) => {
      expect(list[0].u0).toBe(0); expect(list[list.length - 1].u1).toBeCloseTo(SIDES[k].long, 5)
      list.forEach((b, i) => { if (i) expect(b.u0).toBeCloseTo(list[i - 1].u1, 5); const wide = b.u1 - b.u0; expect(wide, `${SIDES[k].name} ${b.u0}`).toBeGreaterThan(b.make === 'great' ? 6.5 : 2.8); expect(wide).toBeLessThan(b.make === 'great' ? 6.7 : 5.1) })
    })
  })
  it('have a great arch before every wide way, and nine bays between two towers at the Panadería and the Carnicería', () => {
    for (const [k, u, wide] of town.arches) {
      const near = Math.min(u, SIDES[k].long - u), bay = all[k].find((b) => b.u0 <= u && b.u1 >= u)!
      expect(bay.make === 'great', `${SIDES[k].name} ${u}`).toBe(near > 6 && wide > 4)
    }
    for (const [k, name] of [[0, 'panaderia'], [2, 'carniceria']] as const) {
      const own = all[k].filter((b) => b.house === name)
      expect(own.map((b) => !!b.tower)).toEqual([true, ...Array(9).fill(false), true]); expect(own.every((b) => b.make === 'round')).toBe(true); expect(own.map((b) => !!b.middle).indexOf(true)).toBe(5)
    }
    expect(all.flat().filter((b) => b.house)).toHaveLength(22)
  })
  it('meet at the corners however deep in the house', () => {
    for (let k = 0; k < 4; k++) for (const w of [0, -OPEN, -5.5]) {
      const [x, z] = corner(k, w), here = SIDES[k], last = SIDES[(k + 3) % 4]
      for (const side of [here, last]) { const dx = x - side.x, dz = z - side.z; expect(-dx * Math.sin(side.turn) + dz * Math.cos(side.turn)).toBeCloseTo(w, 5) }
    }
  })
})

it('the same numbers stand in the builder of the city', () => {
  const py = readFileSync('tools/city/mayor.py', 'utf8')
  for (const [x, z] of CORNERS) expect(py).toContain(`(${x}, ${z})`)
})
