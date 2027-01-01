import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BACK, BILBAO, CUT, EAVES, ENDS, FOOT, FRONT, spot, TOWERS, WING } from '../src/city/bilbao/places'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { PART } from '../src/city/kits'
import { HOUSE, stylesOf } from '../src/city/layout'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { about, type Round } from '../src/city/wound'
import { pack, unpacked } from './files'
import { field, land } from './town'

/** Places along the whole front, from the Calle de Alcalá to the far end on the Calle de Sevilla. */
const along = (step: number, inner = 0.5): [round: Round, u: number][] => ([[FRONT, ENDS.front], [WING, ENDS.wing]] as const).flatMap(([round, [a, b]]) => { const out: [Round, number][] = []; for (let u = a + inner; u < b - inner; u += step) out.push([round, u]); return out })
const before = (round: Round, u: number, w: number): Spot => { const [x, z] = about(round, u, w); return [x, z] }

describe('the ground of the Banco de Bilbao', () => {
  it('has axes that run along its front and out to the street', () => { const [u, w] = axes(BILBAO, ...spot(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(spot(0, 10)[1]).toBeLessThan(BILBAO.z); expect(axes(BILBAO, ...before(FRONT, 0, 0)).every((v) => Math.abs(v) < 0.02)).toBe(true) })
  it('is one long curve: the two arcs touch and look the same way there', () => { const a = about(FRONT, ENDS.front[1]), b = about(WING, ENDS.wing[0]); expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(0.05); expect(a[2]).toBeCloseTo(b[2], 2) })
  it('is cut out of its plot along that curve', () => { for (const [round, u] of along(0.7, 0)) expect(Math.abs(within(CUT, ...axes(BILBAO, ...before(round, u, 0)))), `${u}`).toBeLessThan(0.1) })
  it('is written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/bilbao.py', 'utf8'); expect(py).toContain(`(${BILBAO.x}, ${BILBAO.z}), ${BILBAO.turn}`); expect(py).toContain(`FOOT = ${FOOT}`); for (const v of Object.values(EAVES)) expect(py).toContain(String(v))
    for (const [u, w] of [...CUT, ...BACK, ...TOWERS.flat()]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
  it('lets nobody through its walls, and everybody along the pavement before them', () => { for (const [round, u] of along(1.5, 1)) { expect(field.wall(...before(round, u, -3)), `${u}`).toBeLessThan(0); expect(field.wall(...before(round, u, 1.5)), `${u}`).toBeGreaterThan(1.1); expect(field.road(...before(round, u, 1.2)), `${u}`).toBeLessThan(0) } })
  it('has a pavement before it that is where its heights count from', () => { for (const [round, u] of along(2, 1)) expect(Math.abs(land.at(...before(round, u, 1)) - FOOT), `${u}`).toBeLessThan(0.3) })
})
describe('what the register of the land keeps of it', () => {
  const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')), numbers = (b: number) => blocks[b * BLOCK.width + BLOCK.flags] >> 3
  it('is only what throws shade where it is built by hand', () => {
    let seen = 0
    for (let o = 0; o < walls.length; o += WALL.width) { const p = axes(BILBAO, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (within(CUT, ...p) < 0.4) continue; seen++; expect(numbers(walls[o + WALL.block]), String(p)).toBe(PART.opera); expect(walls[o + WALL.to]).toBeLessThan(EAVES.tower) }
    expect(seen).toBeGreaterThan(8)
  })
  it('stays behind its front, in one colour', () => { const styles = stylesOf(blocks, walls), own = Array.from({ length: blocks.length / BLOCK.width }, (_, b) => b).filter((b) => numbers(b) === HOUSE.bilbao); expect(own.length).toBeGreaterThan(3); expect(new Set(own.map((b) => styles[b].wall)).size).toBe(1) })
})
