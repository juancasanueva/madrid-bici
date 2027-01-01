import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BASE, BEND, BOW, CORNER, CUT, ENDS, FOOT, HOLLOW, JERONIMO, PRINCIPE, SEVILLA, SIDE, SQUARE, SWEEP, TOWER } from '../src/city/canalejas/places'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { PART } from '../src/city/kits'
import { HOUSE, stylesOf } from '../src/city/layout'
import { turned, type Spot } from '../src/city/thing'
import { about, type Round, type Straight } from '../src/city/wound'
import { pack, unpacked } from './files'
import { field, land } from './town'

type Front = Round | (Straight & { long: number })
/** A place u along a front and w before it, on the map. */
const before = (front: Front, u: number, w: number): Spot => { if ('r' in front) { const [x, z] = about(front, u, w); return [x, z] } return turned({ x: front.from[0], z: front.from[1], turn: front.turn }, u, w) }
/** Every front of a house with its two ends. */
const FRONTS: Record<keyof typeof CUT, [Front, number, number][]> = {
  allende: [[SIDE, 0, SIDE.long], [TOWER, ...ENDS], [SQUARE, 0, SQUARE.long]], meneses: [[HOLLOW, -BEND, BEND], [CORNER, -2.6, 3.2], [PRINCIPE, 0, PRINCIPE.long]], hispano: [[JERONIMO, 0, JERONIMO.long], [BOW, -SWEEP, SWEEP], [SEVILLA, 0, SEVILLA.long]],
}
const NAMES = Object.keys(CUT) as (keyof typeof CUT)[], foot = (name: keyof typeof CUT) => (name === 'hispano' ? BASE : FOOT)
const along = (name: keyof typeof CUT, step: number, inner: number) => FRONTS[name].flatMap(([front, a, b]) => { const out: [Front, number][] = []; for (let u = a + inner; u <= b - inner; u += step) out.push([front, u]); return out })

describe('the ground of the three houses on the Plaza de Canalejas', () => {
  it('has fronts that follow one another from street to street, each beginning where the last one ends', () => {
    for (const name of NAMES) FRONTS[name].forEach(([front, , b], i) => { const next = FRONTS[name][i + 1]; if (!next) return; const p = before(front, b, 0), q = before(next[0], next[1], 0); expect(Math.hypot(p[0] - q[0], p[1] - q[1]), `${name} ${i}`).toBeLessThan(0.3) })
    const [a, b] = [before(SQUARE, SQUARE.long, 0), before(HOLLOW, -BEND, 0)]; expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(0.1)
  })
  it('looks at the square with the tower, the hollow front and the door of the bank', () => { for (const [front, u] of [[TOWER, 0], [HOLLOW, 0], [CORNER, 0], [BOW, 0]] as const) expect(Math.hypot(before(front, u, 5)[0] - 176, before(front, u, 5)[1] - 165), `${u}`).toBeLessThan(Math.hypot(before(front, u, 0)[0] - 176, before(front, u, 0)[1] - 165) - 2.5) })
  it('is cut out of its plots along those fronts', () => { for (const name of NAMES) for (const [front, u] of along(name, 0.7, 0.1)) expect(Math.abs(within(CUT[name], ...before(front, u, 0))), `${name} ${u}`).toBeLessThan(0.2) })
  it('is written down alike for the build of the city', () => { const py = readFileSync('tools/city/canalejas.py', 'utf8'); for (const name of NAMES) expect(py).toContain(`"${name}": [${CUT[name].map(([x, z]) => `(${x}, ${z})`).join(', ')}]`); expect(py).toContain(`((${TOWER.x}, ${TOWER.z}), ${TOWER.r}`); expect(py).toContain(`((${CORNER.x}, ${CORNER.z})`) })
  it('lets nobody through the walls, and everybody along the pavement before them', () => { for (const name of NAMES) for (const [front, u] of along(name, 1.3, 1)) { const at = `${name} ${u.toFixed(1)} ${before(front, u, 0).map((v) => v.toFixed(1))}`; expect(field.wall(...before(front, u, -1.8)), at).toBeLessThan(0); expect(field.wall(...before(front, u, 1.5)), at).toBeGreaterThan(1); expect(field.road(...before(front, u, 1)), at).toBeLessThan(0) } })
  it('has a pavement before it that is where its heights count from, lower at the far ends', () => { for (const name of NAMES) for (const [front, u] of along(name, 2, 1)) { const y = land.at(...before(front, u, 1)) - foot(name); expect(y, `${name} ${u}`).toBeGreaterThan(-1.2); expect(y, `${name} ${u}`).toBeLessThan(0.95) } })
})
describe('what the register of the land keeps of them', () => {
  const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')), numbers = (b: number) => blocks[b * BLOCK.width + BLOCK.flags] >> 3
  it('is only what throws shade where they are built by hand', () => {
    for (const name of NAMES) { let seen = 0
      for (let o = 0; o < walls.length; o += WALL.width) { const x = (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, z = (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2; if (within(CUT[name], x, z) < 0.4) continue; seen++; expect(numbers(walls[o + WALL.block]), `${name} ${x}, ${z}`).toBe(PART.opera) }
      expect(seen, name).toBeGreaterThan(4) }
  })
  it('stays behind the fronts, each in one colour', () => { const styles = stylesOf(blocks, walls); for (const name of NAMES) { const own = Array.from({ length: blocks.length / BLOCK.width }, (_, b) => b).filter((b) => numbers(b) === HOUSE[name]); expect(own.length, name).toBeGreaterThan(name === 'meneses' ? 0 : 3); expect(new Set(own.map((b) => styles[b].wall)).size, name).toBe(1) } })
})
describe('the three houses', () => {
  const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number; line: string }[] }, door: Record<keyof typeof CUT, [string, Front, number]> = { allende: ['Casa de Allende', TOWER, 0], meneses: ['Edificio Meneses', HOLLOW, 0], hispano: ['Banco Hispano Americano', BOW, 0] }
  it('are sights to be found by riding up to each, and not before', () => { for (const name of NAMES) { const [title, front, u] = door[name], s = sights.find((q) => q.name === title)!, [x, z] = before(front, u, 4); expect(s, title).toBeDefined(); expect(field.wall(x, z), title).toBeGreaterThan(1); expect(Math.hypot(s.x - x, s.z - z), title).toBeLessThan(s.near - 5); expect(Math.hypot(s.x - 250, s.z - 47), title).toBeGreaterThan(s.near + 40) } })
})
