import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as bellas from '../src/city/bellas/places'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { SPOTS } from '../src/city/landmarks'
import { PART } from '../src/city/kits'
import * as laredo from '../src/city/laredo/places'
import { things } from '../src/city/models'
import { turned, type Spot } from '../src/city/thing'
import { about, type Round, type Straight } from '../src/city/wound'
import { pack, unpacked } from './files'
import { field, land } from './town'

type Front = Round | (Straight & { long: number })
/** A place u along a front and w before it, on the map. */
const before = (front: Front, u: number, w: number): Spot => { if ('r' in front) { const [x, z] = about(front, u, w); return [x, z] } return turned({ x: front.from[0], z: front.from[1], turn: front.turn }, u, w) }
const deg = (a: number, r: number) => (a * Math.PI * r) / 180
const { TOWER, ENDS } = laredo
/** Every front on a street with its two ends, one after the other. */
const HOUSES: Record<string, { place: { FOOT: number; CUT: Spot[] }; fronts: [Front, number, number][]; top: number }> = {
  laredo: { place: laredo, top: 46, fronts: [[laredo.UPPER, 0, laredo.UPPER.long], [laredo.GRACIA, 0, laredo.GRACIA.long], [laredo.BACK[0], 0, laredo.BACK[0].long], [TOWER, deg(ENDS[0], TOWER.r), deg(ENDS[1], TOWER.r)], [laredo.BACK[1], 0, laredo.BACK[1].long], [laredo.VIA, 0, laredo.VIA.long]] },
  bellas: { place: bellas, top: 66, fronts: [[bellas.RIERA, 0, bellas.RIERA.long], [bellas.ALCALA, 0, bellas.ALCALA.long]] },
}
const NAMES = Object.keys(HOUSES), along = (name: string, step: number, inner: number) => HOUSES[name].fronts.flatMap(([front, a, b]) => { const out: [Front, number][] = []; if (b - a > 2) for (let u = a + inner; u <= b - inner; u += step) out.push([front, u]); return out })

describe('the ground of Gran Vía 1 and of the Círculo de Bellas Artes', () => {
  it('has fronts that follow one another from street to street, each beginning where the last one ends', () => {
    for (const name of NAMES) HOUSES[name].fronts.forEach(([front, , b], i, all) => { const next = all[i + 1]; if (!next) return; const p = before(front, b, 0), q = before(next[0], next[1], 0); expect(Math.hypot(p[0] - q[0], p[1] - q[1]), `${name} ${i}`).toBeLessThan(0.05) })
  })
  it('has its outline along those fronts', () => { for (const name of NAMES) for (const [front, u] of along(name, 0.7, 0.1)) expect(Math.abs(within(HOUSES[name].place.CUT, ...before(front, u, 0))), `${name} ${u}`).toBeLessThan(0.1) })
  it('is written down alike for the build of the city', () => {
    for (const name of NAMES) { const py = readFileSync(`tools/city/${name}.py`, 'utf8'); expect(py).toContain(`CUT = [${HOUSES[name].place.CUT.map(([x, z]) => `(${x}, ${z})`).join(', ')}]`); expect(py).toContain(`FOOT = ${HOUSES[name].place.FOOT}\n`) }
    const py = readFileSync('tools/city/bellas.py', 'utf8'); for (const [name, { u, w, top }] of Object.entries({ TURRET: bellas.TURRET, STEP: bellas.STEP, HALL: bellas.HALL })) expect(py).toContain(`${name} = (${[...u, ...w, top].join(', ')})`)
    expect(py).toContain(`DRUM = (${Object.values(bellas.DRUM).join(', ')})`); expect(readFileSync('tools/city/laredo.py', 'utf8')).toContain(`TOWER = (${TOWER.x}, ${TOWER.z})`)
  })
  it('lets nobody through the walls, and everybody along the pavement before them', () => { for (const name of NAMES) for (const [front, u] of along(name, 1.3, 1.1)) { const at = `${name} ${u.toFixed(1)} ${before(front, u, 0).map((v) => v.toFixed(1))}`; expect(field.wall(...before(front, u, -1.8)), at).toBeLessThan(0.05); expect(field.wall(...before(front, u, 1.5)), at).toBeGreaterThan(0.9); expect(field.road(...before(front, u, 1)), at).toBeLessThan(0) } })
  it('has a pavement before it that is no lower than its foot, give or take a step', () => { for (const name of NAMES) { const all = along(name, 2, 1).map(([front, u]) => land.at(...before(front, u, 1)) - HOUSES[name].place.FOOT); expect(Math.min(...all), name).toBeGreaterThan(-0.25); expect(Math.min(...all), name).toBeLessThan(0.3); expect(Math.max(...all), name).toBeLessThan(2.6) } })
})
describe('what the register of the land keeps of them', () => {
  const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')), numbers = (b: number) => blocks[b * BLOCK.width + BLOCK.flags] >> 3
  it('is only what throws shade, as high as the towers and no higher', () => {
    for (const name of NAMES) { let seen = 0, high = 0; const { place, top } = HOUSES[name]
      for (let o = 0; o < walls.length; o += WALL.width) { const x = (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, z = (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2; if (within(place.CUT, x, z) < 0.4) continue; seen++; high = Math.max(high, walls[o + WALL.to]); expect(numbers(walls[o + WALL.block]), `${name} ${x}, ${z}`).toBe(PART.opera) }
      expect(seen, name).toBeGreaterThan(20); expect(high, name).toBeGreaterThan(top - place.FOOT - 3); expect(high, name).toBeLessThan(top - place.FOOT + 0.01) }
  })
  it('is no model any more', () => { const old = things(pack('models/landmarks.bin.gz')); for (const name of ['bel_low', 'bel_step', 'bel_tower', 'bel_minerva']) { expect(SPOTS.some((s) => s.name === name), name).toBe(false); expect(old.has(name), name).toBe(false) } })
})
