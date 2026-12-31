import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { church, jose } from '../src/city/jose'
import { domes, LAMP, LESSER, SHELL } from '../src/city/jose/dome'
import { DOOR, EYE, front, LIGHT, NICHE, OVAL, SIDE } from '../src/city/jose/front'
import { BAND, BASE, CORNICE, CREST, CROSS, DOWN, EAVES, HALF, PIER, PLINTH, STRING } from '../src/city/jose/plan'
import { RIDGE, roofs, YARD } from '../src/city/jose/roofs'
import { ARCH, BAY, CAGE, FLOORS, FORE, wings } from '../src/city/jose/wings'
import { Shape } from '../src/city/shape'
import { at, DOME, DRUM, FOOT, HOUSES, JOSE, type Part, SMALL } from '../src/city/jose/places'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, type Point, sight } from './solid'
import { field, ground, land } from './town'

const PARTS: Part[] = Object.values(HOUSES)

describe('the axes of San José', () => {
  it('run along the Calle de Alcalá to the east and out to it', () => { const [u, w] = axes(JOSE, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[0]).toBeGreaterThan(JOSE.x); expect(at(0, 10)[1]).toBeGreaterThan(JOSE.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/jose.py', 'utf8'); for (const n of [JOSE.x, JOSE.z, JOSE.turn, FOOT, DRUM.half, DRUM.cut, DRUM.eaves, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), DOME, SMALL]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of San José', () => {
  it('lets nobody through its walls, and everybody along the two streets', () => {
    for (const [u, w] of [[-10, -2], [0, -2], [14, 0], [0, -20], [0, -36], [-20, -38], [5, -55], [-24, -60]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[-10, 2.6], [0, 2.8], [8, 3], [14, 4.8]] as Spot[]) { expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1.5); expect(field.road(...at(u, w)), `${u}, ${w}`).toBeLessThan(0) }
    expect(field.wall(...at(-30.6, -38))).toBeGreaterThan(1); expect(field.wall(...at(-29.4, -50))).toBeGreaterThan(1)
  })
  it('keeps of the houses only what throws shade, the dome too, and no shop in them', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(JOSE, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!PARTS.some((p) => within(p.ring, ...spot) > 0.4)) continue
      seen++; high = Math.max(high, walls[o + WALL.to]); expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64)
    }
    expect(seen).toBeGreaterThan(30); expect(high).toBeGreaterThan(36)
  })
  it('lies where the street falls to the east', () => { expect(land.at(...at(0, 2))).toBeCloseTo(FOOT, 0); expect(land.at(...at(-10, 3)) - land.at(...at(16, 5))).toBeGreaterThan(0.7) })
})

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), built = (part: (s: Shape) => unknown) => { const s = new Shape(); part(s); return s }, points = (s: Shape) => measured(s, JOSE, BASE), inBox = (all: Point[], [a, b, c, d]: number[], w0: number, w1: number) => all.filter(([u, v, w]) => u > a && u < b && v > c && v < d && w > w0 && w < w1)
const whole = built((s) => church.build(s, lies)), all = points(whole), carved = church.figures!(lies), named = (name: string) => carved.filter((f) => f.name === name).map((f) => ({ ...f, at: axes(JOSE, f.x, f.z), v: f.y - BASE }))

describe('the gabled front of San José', () => {
  const s = built(front), mine = points(s), see = sight(s, mine)
  it('is a whole wall between its corners, the doors and windows set back in it', () => {
    const [a, b, c, d] = LIGHT
    for (let u = -HALF + 0.05; u < HALF; u += 0.29) for (let v = PLINTH + 0.05; v < CORNICE[1]; v += 0.27) {
      const x = Math.abs(u), open = (x < DOOR.half && v < DOOR.from + Math.sqrt(DOOR.half ** 2 - x ** 2)) || (Math.abs(x - SIDE.u) < SIDE.half && v < SIDE.head) || ((x - SIDE.u) / OVAL.half) ** 2 + ((v - OVAL.v) / OVAL.high) ** 2 < 1 || (x < NICHE.half && v > NICHE.foot && v < NICHE.from + NICHE.half) || (u > a && u < b && v > c && v < d), w = see(u, v)
      expect(w, `${u}, ${v}`).toBeGreaterThan(open ? -DOOR.deep - 0.1 : -0.02); expect(w, `${u}, ${v}`).toBeLessThan(1.1)
    }
    expect(see(0.3, 3)).toBeLessThan(-1); expect(see(SIDE.u + 0.05, 2.5)).toBeLessThan(0); expect(see(0.6, 16)).toBeLessThan(-0.2)
  })
  it('is red brick between banded pillars of granite, a pale band across it', () => { for (const e of [-1, 1]) { expect(see(e * 3, 13.2)).toBeCloseTo(0, 2); expect(see(e * 3, (BAND[0] + BAND[1]) / 2)).toBeCloseTo(0.035, 2); const out = new Set(Array.from({ length: 40 }, (_, i) => see(e * (PIER + 0.9), 8 + i * 0.13).toFixed(2))); expect(out.size, 'blocks by turns').toBeGreaterThan(1) } })
  it('ends in a gable with a hole in it, bowed over the shell, and in an iron cross', () => { expect(highest(mine)).toBeCloseTo(CROSS, 0); expect(see((EYE[0] + EYE[1]) / 2, (EYE[2] + EYE[3]) / 2)).toBeLessThan(-0.4); expect(see(0.02, 21.9)).toBeGreaterThan(0.3); for (const e of [-1, 1]) { expect(see(e * 3, 22)).toBeGreaterThan(-0.02); expect(highest(inBox(mine, e > 0 ? [6, 7, 15, 30] : [-7, -6, 15, 30], -2, 2))).toBeLessThan(23) } })
  it('has Our Lady in her niche, crowned, a lantern on either side', () => {
    const [lady] = named('carmen'); expect(lady.at[0]).toBeCloseTo(0, 3); expect(lady.v - 0.41 * lady.size!).toBeCloseTo(NICHE.foot, 1); const top = lady.v + 1.9 * lady.size!; expect(top).toBeLessThan(NICHE.from + NICHE.half - 0.2); expect(highest(inBox(mine, [-0.2, 0.2, top - 0.3, NICHE.from + NICHE.half], -0.3, 0.2))).toBeGreaterThan(top)
    for (const l of church.lamps.slice(0, 2)) { const [u, w] = axes(JOSE, l.x, l.z); expect(Math.abs(u)).toBeCloseTo(1.5, 1); expect(inBox(mine, [u - 0.3, u + 0.3, 10, 11], 0.6, 1.1).length).toBeGreaterThan(20); expect(w).toBeGreaterThan(0.7) }
  })
})
describe('the houses beside it', () => {
  const s = built(wings), mine = points(s), see = sight(s, mine)
  it('have a door under an arch and three windows over one another', () => { for (const e of [-1, 1]) { expect(see(e * BAY + 0.3, 3, 0.3)).toBeLessThan(-1); for (const [half, a, b] of FLOORS) { expect(see(e * BAY + half * 0.3, (a + b) / 2 + 0.2, 0.3), `${e}, ${a}`).toBeLessThan(-0.1); expect(see(e * BAY + half + 0.1, (a + b) / 2, 0.3), `${e}, ${a}`).toBeGreaterThan(0.04) } } expect(ARCH.half).toBeLessThan(FLOORS[0][0] + 0.5) })
  it('are whole walls between them, white stones up their corners', () => {
    for (const [u0, u1, c, from] of [[-10.9, -HALF - 0.1, -BAY, -0.02], [HALF + 0.1, 10.9, BAY, -0.02], [11.1, 16.9, 11 + FORE, 1.9]]) for (let u = u0; u < u1; u += 0.31) for (let v = 7.4; v < EAVES[1]; v += 0.29) { if (FLOORS.some(([half, a, b]) => Math.abs(u - c) < half + 0.02 && v > a - 0.02 && v < b + 0.02)) continue; expect(see(u, v), `${u}, ${v}`).toBeGreaterThan(from) }
    const steps = new Set(Array.from({ length: 30 }, (_, i) => (see(-10.3, 8 + i * 0.21) > 0.03 ? 1 : 0))); expect(steps.size).toBe(2)
  })
  it('carry a portal with the shield of the order between wings', () => { const [f] = named('escudo'); expect(f.at[0]).toBeCloseTo(11 + FORE, 1); expect(f.at[1]).toBeGreaterThan(2); expect(f.v).toBeGreaterThan(CAGE[2]); expect(see(11 + FORE + 0.05, 3.9)).toBeLessThan(2.2) })
  it('end below the gable, in a rail and a balustrade', () => { expect(highest(mine)).toBeLessThan(22.5); for (const e of [-1, 1]) expect(inBox(mine, e > 0 ? [6, 10, 19.4, 20.3] : [-10, -6, 19.4, 20.3], -0.1, 0.1).length).toBeGreaterThan(200); expect(STRING[0]).toBeLessThan(FLOORS[2][1]) })
  it('go down to the pavement, which falls along the street', () => { const look = sight(whole, all); for (let u = -10.8; u < 17; u += 0.7) { const w = u > 11 ? 2.3 : 0.4, [x, z] = at(u, w), foot = lies(x, z) - BASE; expect(foot).toBeGreaterThan(DOWN); expect(look(u, foot - 0.05), String(u)).toBeGreaterThan(-1.7) } })
})
describe('what stands behind the front', () => {
  const s = built(domes), mine = points(s), [du, dw] = DOME
  it('has two domes of slate, each under a lantern with a cross', () => {
    expect(highest(near(mine, du, dw, 1))).toBeCloseTo(LAMP + 13.3, 0); expect(highest(near(mine, ...SMALL, 1))).toBeCloseTo(LESSER.foot + 13.3 * LESSER.k, 0); expect(LAMP + 13.3).toBeCloseTo(46, 0)
    for (let r = 0.2; r < 7; r += 0.41) for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8 + 0.03; expect(over(s, mine, du + Math.sin(a) * r, dw + Math.cos(a) * r), `${r}, ${k}`).toBeGreaterThan(r < 1.3 ? LAMP + 3 : DRUM.eaves) } expect(SHELL[0][1]).toBeLessThan(DRUM.eaves + 0.2)
  })
  it('looks over the gable from the far side of the crossing', () => { const slope = (v: number, w: number) => (v - 1.8) / (70 - w); expect(slope(LAMP + 11, dw)).toBeGreaterThan(slope(CREST, 0)); expect(RIDGE).toBeLessThan(DRUM.eaves) })
  it('covers every room, but not the yard', () => { for (let u = -27.6; u < 16.6; u += 1.3) for (let w = -61; w < 1.5; w += 1.3) if (PARTS.some((p) => p !== HOUSES.yard && within(p.ring, u, w) > 0.45)) expect(over(whole, all, u, w), `${u}, ${w}`).toBeGreaterThan(7) })
  it('has a gate and two grilles in the wall on the back street', () => { const r = built(roofs), own = points(r); expect(YARD.holes).toHaveLength(3); const [a, b] = [[-26.7, -55.5], [-28.4, -43.6]], long = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const [p, q, c, d] of YARD.holes) { const t = (p + q) / 2 / long, [u, w] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; expect(own.filter(([x, y, z]) => Math.hypot(x - u, z - w) < 1 && y > c && y < d).length).toBeGreaterThan(30) } const [x, z] = at(-29, -50); expect(lies(x, z) - BASE).toBeGreaterThan(YARD.foot); expect(lies(x, z) - BASE).toBeLessThan(YARD.holes[1][2] + 0.9) })
})
describe('San José as a whole', () => {
  it('keeps the pavement free but for its steps', () => { for (const [u, v, w] of all) if (v < 3 && w > -1) expect(w, `${u}, ${v}`).toBeLessThan(u > 10.7 ? 2.62 : u > 5.5 ? 1.82 : 0.6) })
  it('is sound: every corner a number, every facet a face', () => { expect(whole.pos.every(Number.isFinite)).toBe(true); expect(whole.idx.reduce((m, i) => Math.max(m, i), 0)).toBeLessThan(whole.corners); expect(whole.idx.length % 3).toBe(0); expect(whole.corners).toBeLessThan(200000) })
  it('stands in the game once, its lamps over everybody\'s head', () => { expect(jose).toEqual([church]); for (const l of church.lamps) expect(l.high).toBeGreaterThan(3) })
})

describe('Iglesia de San José as a sight', () => {
  it('is found by riding up to it', () => { const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }, s = sights.find((q) => q.name === 'Iglesia de San José')!; for (const [x, z] of [at(0, 4), at(-14, 6), at(12, 7)] as Spot[]) { expect(Math.hypot(x - s.x, z - s.z)).toBeLessThan(s.near); expect(field.wall(x, z)).toBeGreaterThan(1) } })
})
