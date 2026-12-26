import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, KERB, wallTable } from '../src/city/data'
import { PART } from '../src/city/kits'
import { bays, CORNERS, corner, FLOOR, HIGH, LOW, OPEN, SIDES } from '../src/city/mayor/places'
import { compose } from '../src/city/mayor/fronts'
import { panaderia } from '../src/city/mayor/bakery'
import { BROAD, FIGURES, PLATE, RIBBONS, ROSES, SKY, SLIM } from '../src/city/mayor/fresco'
import { C } from '../src/city/modules'
import { Shape } from '../src/city/shape'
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

describe('the paintings on the Casa de la Panadería', () => {
  const s = new Shape()
  panaderia(town.arches).painted!(s)
  /** The first 72 are flat pieces of four corners: 30 ribbons, 24 narrow ones, 18 figures; those in the middle and on the towers follow. */
  const quads = Array.from({ length: 72 }, (_, i) => [0, 1, 2, 3].map((k) => { const p = (i * 4 + k) * 3, [x, y, z] = s.pos.slice(p, p + 3), dx = x - SIDES[0].x, dz = z - SIDES[0].z, c = Math.cos(SIDES[0].turn), n = Math.sin(SIDES[0].turn); return { u: dx * c + dz * n, v: y - FLOOR, w: dz * c - dx * n } }))
  const boxes = quads.map((q) => ({ u0: Math.min(...q.map((p) => p.u)), u1: Math.max(...q.map((p) => p.u)), v0: Math.min(...q.map((p) => p.v)), v1: Math.max(...q.map((p) => p.v)), w: q[0].w }))
  it('lie before the wall and leave every window open', () => {
    const front = fronts(walls).find((f) => blocks[f.block * BLOCK.width + BLOCK.flags] >> 3 === PART.panaderia)!, from = 39.6
    const windows = compose(front, town.arches).filter((i) => i.kind === C.wide)
    expect(windows).toHaveLength(31)
    for (const b of boxes) { expect(b.w).toBeGreaterThan(0.02); expect(b.v0).toBeGreaterThanOrEqual(LOW - 0.01); expect(b.v1).toBeLessThan(HIGH) }
    for (const { u, y, openW, openH, sill } of windows) for (const b of boxes) {
      const a = from + u, apart = b.u1 <= a - openW / 2 || b.u0 >= a + openW / 2 || b.v1 <= y + sill || b.v0 >= y + sill + openH
      expect(apart, `window at ${u.toFixed(1)}, ${y.toFixed(1)}; painting ${JSON.stringify(b)}`).toBe(true)
    }
  })
  it('are eighteen figures, each once on the front, no two over each other', () => {
    const tall = boxes.filter((b) => b.u1 - b.u0 > 1.3 && b.v1 - b.v0 > 3)
    expect(tall).toHaveLength(18)
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => { const wide = Math.min(a.u1, b.u1) - Math.max(a.u0, b.u0), high = Math.min(a.v1, b.v1) - Math.max(a.v0, b.v0); expect(Math.min(wide, high)).toBeLessThan(0.07) }))
  })
  it('lie side by side in their sheet, where the script that paints it puts them', () => {
    const cuts = [...FIGURES, ...BROAD, ...SLIM, ...RIBBONS, ROSES, PLATE, SKY], py = readFileSync('tools/assets/fresco.py', 'utf8')
    cuts.forEach(([x, y, w, h], i) => { expect(x + w).toBeLessThanOrEqual(2048); expect(y + h).toBeLessThanOrEqual(2048); for (const [a, b, c, d] of cuts.slice(i + 1)) expect(x + w <= a || a + c <= x || y + h <= b || b + d <= y).toBe(true) })
    expect(py).toContain('CELL, PITCH = (224, 560), 227'); expect(py).toContain('BROAD, SLIM = (135, 6), (100, 6)')
    expect(Math.min(...s.tone)).toBeGreaterThanOrEqual(0); expect(Math.max(...s.tone)).toBeLessThanOrEqual(1)
  })
})
