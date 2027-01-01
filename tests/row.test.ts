import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { PART } from '../src/city/kits'
import { HOUSE, stylesOf } from '../src/city/layout'
import { ADUANA, CASINO, FERNANDO, spot } from '../src/city/row/places'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { field, ground, land } from './town'

const ROW = { aduana: ADUANA, fernando: FERNANDO, casino: CASINO }, NAMES = Object.keys(ROW) as (keyof typeof ROW)[]

describe('three houses in a row on the Calle de Alcalá', () => {
  it('have axes that run along their fronts and out to the street', () => { for (const h of Object.values(ROW)) { const [u, w] = axes(h.axes, ...spot(h, 3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(spot(h, 10, 0)[0]).toBeGreaterThan(h.axes.x); expect(spot(h, 0, 10)[1]).toBeGreaterThan(h.axes.z) } })
  it('stand side by side without a gap', () => { for (const [a, b] of [[ADUANA, FERNANDO], [FERNANDO, CASINO]]) { const [x0, z0] = spot(a, ...a.cut[1]), [x1, z1] = spot(b, ...b.cut[0]); expect(Math.hypot(x0 - x1, z0 - z1)).toBeLessThan(0.1) } })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/row.py', 'utf8')
    for (const { axes: { x, z, turn }, foot, cut, parts } of Object.values(ROW)) { expect(py).toContain(`(${x}, ${z}, ${turn}, ${foot})`); for (const p of parts) expect(py).toContain(String(p.eaves)); for (const [u, w] of [...cut, ...parts.flatMap((p) => p.ring)]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`) }
  })
  it('let nobody through their walls, and everybody along the pavement before them', () => {
    for (const h of Object.values(ROW)) { const [a, b] = [h.cut[0][0] + 1, h.cut[1][0] - 1]; for (let u = a; u <= b; u += 2) { expect(field.wall(...spot(h, u, -3)), `${u}`).toBeLessThan(0); expect(field.wall(...spot(h, u, 1.5)), `${u}`).toBeGreaterThan(1.2); expect(field.road(...spot(h, u, 1.5)), `${u}`).toBeLessThan(0) } }
  })
  it('have a pavement before them that is where their heights count from', () => { expect(land.at(...spot(ADUANA, 37, 1))).toBeCloseTo(ADUANA.foot, 0); for (const h of [FERNANDO, CASINO]) for (const u of [-12, 0, 12]) expect(Math.abs(land.at(...spot(h, u, 1)) - h.foot)).toBeLessThan(0.45) })
})
describe('what the register of the land keeps of them', () => {
  const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')), numbers = (b: number) => blocks[b * BLOCK.width + BLOCK.flags] >> 3
  it('is only what throws shade where they are built by hand', () => {
    for (const h of Object.values(ROW)) {
      let seen = 0
      for (let o = 0; o < walls.length; o += WALL.width) { const p = axes(h.axes, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (within(h.cut, ...p) < 0.4) continue; seen++; expect(numbers(walls[o + WALL.block]), String(p)).toBe(PART.opera); expect(walls[o + WALL.to]).toBeLessThan(Math.max(...h.parts.map((q) => q.eaves))) }
      expect(seen).toBeGreaterThan(3)
    }
  })
  it('stays behind their fronts, in their own colours', () => {
    const styles = stylesOf(blocks, walls), known = { aduana: HOUSE.aduana, fernando: HOUSE.fernando, casino: HOUSE.casino }
    for (const name of NAMES) { const own = Array.from({ length: blocks.length / BLOCK.width }, (_, b) => b).filter((b) => numbers(b) === known[name]); expect(own.length, name).toBeGreaterThan(3); expect(new Set(own.map((b) => styles[b].wall)).size).toBe(1) }
    expect(styles[Array.from({ length: blocks.length / BLOCK.width }, (_, b) => b).find((b) => numbers(b) === HOUSE.aduana)!].layer).toBe(6)
  })
})

