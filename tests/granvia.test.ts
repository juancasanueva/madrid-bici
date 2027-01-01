import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { ALCALA, BACK, BAY, BEND, CORNER, CUT, ENDS, FRONT, GRACIA, HALF, LAST, LOW, MARQUES, SIDE, TOWER, TURRET, VIA } from '../src/city/granvia/places'
import { GREAT, PART } from '../src/city/kits'
import { SPOTS } from '../src/city/landmarks'
import { HOUSE, stylesOf } from '../src/city/layout'
import { things } from '../src/city/models'
import { turned, type Spot } from '../src/city/thing'
import { about, type Round, type Straight } from '../src/city/wound'
import { pack, unpacked } from './files'
import { field, land } from './town'

type Front = Round | (Straight & { long: number })
/** A place u along a front and w before it, on the map. */
const before = (front: Front, u: number, w: number): Spot => { if ('r' in front) { const [x, z] = about(front, u, w); return [x, z] } return turned({ x: front.from[0], z: front.from[1], turn: front.turn }, u, w) }
/** Every front of a house with its two ends. */
const FRONTS: Record<keyof typeof CUT, [Front, number, number][]> = {
  metropolis: [[ALCALA, 0, ALCALA.long], [BACK[0], 0, BACK[0].long], [TOWER, ...ENDS], [BACK[1], 0, BACK[1].long], [GRACIA, 0, GRACIA.long]], pena: [[VIA, 0, VIA.long], [CORNER, -HALF, HALF], [MARQUES, 0, MARQUES.long]], parroco: [[SIDE, 0, SIDE.long], [BAY, -BEND, BEND], [FRONT, 0, FRONT.long], [LAST, 0, LAST.long]],
}
const NAMES = Object.keys(CUT) as (keyof typeof CUT)[]
const along = (name: keyof typeof CUT, step: number, inner: number) => FRONTS[name].flatMap(([front, a, b]) => { const out: [Front, number][] = []; if (b - a > 2) for (let u = a + inner; u <= b - inner; u += step) out.push([front, u]); return out })

describe('the ground at the mouth of the Gran Vía', () => {
  it('has fronts that follow one another from street to street, each beginning where the last one ends', () => {
    for (const name of NAMES) FRONTS[name].forEach(([front, , b], i) => { const next = FRONTS[name][i + 1]; if (!next) return; const p = before(front, b, 0), q = before(next[0], next[1], 0); expect(Math.hypot(p[0] - q[0], p[1] - q[1]), `${name} ${i}`).toBeLessThan(0.55) })
  })
  it('looks at the mouth of the street with the tower, the round corner and the bay', () => { for (const front of [TOWER, CORNER, BAY]) expect(Math.hypot(before(front, 0, 5)[0] - 464, before(front, 0, 5)[1] + 96), `${front.x}`).toBeLessThan(Math.hypot(before(front, 0, 0)[0] - 464, before(front, 0, 0)[1] + 96) - 2.5) })
  it('has the turret over the middle of the bay', () => { const [x, z] = before(BAY, 0, 0), [a, b] = before(TURRET, 0, 0); expect(Math.hypot(x - a, z - b)).toBeLessThan(0.15) })
  it('is cut out of its plots along those fronts', () => { for (const name of NAMES) for (const [front, u] of along(name, 0.7, 0.1)) expect(Math.abs(within(CUT[name], ...before(front, u, 0))), `${name} ${u}`).toBeLessThan(0.2) })
  it('is written down alike for the build of the city', () => { const py = readFileSync('tools/city/granvia.py', 'utf8'); for (const name of NAMES) expect(py).toContain(`"${name}": [${CUT[name].map(([x, z]) => `(${x}, ${z})`).join(', ')}]`); expect(py).toContain(`((${TOWER.x}, ${TOWER.z}), ${TOWER.r}`); expect(py).toContain(`((${TURRET.x}, ${TURRET.z}), ${TURRET.r}`) })
  it('lets nobody through the walls, and everybody along the pavement before them', () => { for (const name of NAMES) for (const [front, u] of along(name, 1.3, 1.1)) { const at = `${name} ${u.toFixed(1)} ${before(front, u, 0).map((v) => v.toFixed(1))}`; expect(field.wall(...before(front, u, -1.8)), at).toBeLessThan(0.05); expect(field.wall(...before(front, u, 1.5)), at).toBeGreaterThan(0.9); expect(field.road(...before(front, u, 1)), at).toBeLessThan(0) } })
  it('has no slit beside it that one could slip through', () => { for (const name of NAMES) for (const [front, u] of along(name, 0.4, -0.6)) expect(Math.min(...[-1.2, -1.6, -2, -2.4, -2.8].map((w) => field.wall(...before(front, u, w)))), `${name} ${u.toFixed(1)}`).toBeLessThan(0.12) })
  it('has a pavement before it that is where its heights count from, higher up the streets', () => { for (const name of NAMES) for (const [front, u] of along(name, 2, 1)) { const y = land.at(...before(front, u, 1)) - LOW[name]; expect(y, `${name} ${u}`).toBeGreaterThan(-0.95); expect(y, `${name} ${u}`).toBeLessThan(1.4) } })
})
describe('what the register of the land keeps of them', () => {
  const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')), numbers = (b: number) => blocks[b * BLOCK.width + BLOCK.flags] >> 3
  it('is only what throws shade where they are built by hand', () => {
    for (const name of NAMES) { let seen = 0
      for (let o = 0; o < walls.length; o += WALL.width) { const x = (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, z = (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2; if (within(CUT[name], x, z) < 0.4) continue; seen++; expect(numbers(walls[o + WALL.block]), `${name} ${x}, ${z}`).toBe(PART.opera) }
      expect(seen, name).toBeGreaterThan(4) }
  })
  it('stays behind the fronts, each in one colour', () => { const styles = stylesOf(blocks, walls); for (const name of NAMES) { const own = Array.from({ length: blocks.length / BLOCK.width }, (_, b) => b).filter((b) => numbers(b) === HOUSE[name]); expect(own.length, name).toBeGreaterThan(0); expect(new Set(own.map((b) => styles[b].wall)).size, name).toBe(1) } })
  it('is nowhere higher than what stands before it', () => { for (const name of NAMES) for (let b = 0; b < blocks.length / BLOCK.width; b++) if (numbers(b) === HOUSE[name]) expect(blocks[b * BLOCK.width + BLOCK.foot] + blocks[b * BLOCK.width + BLOCK.high] - LOW[name], name).toBeLessThan({ metropolis: 25.6, pena: 32, parroco: 22.4 }[name]) })
  it('is no model any more', () => { const old = things(pack('models/landmarks.bin.gz')); for (const name of ['metropolis', 'met_drum', 'met_bay']) { expect(SPOTS.some((s) => s.name === name), name).toBe(false); expect(old.has(name), name).toBe(false) } expect(GREAT[HOUSE.metropolis]).toBeUndefined() })
})
