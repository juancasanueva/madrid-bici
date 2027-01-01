import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { garden, palace, salamanca } from '../src/city/salamanca'
import { ARCH, BAYS, front, MIDST } from '../src/city/salamanca/front'
import { GATES, IRON_LINES, PIERS, yard } from '../src/city/salamanca/garden'
import { at, FOOT, FOUNTAIN, GROUNDS, HOUSES, inGrounds, LAWN, type Part, SALAMANCA } from '../src/city/salamanca/places'
import { BASE, CORNICE, LOWER, RAIL, STRING, UPPER } from '../src/city/salamanca/plan'
import { wings, WINGS } from '../src/city/salamanca/wings'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, sight } from './solid'
import { field, ground, land, town } from './town'

const PARTS: Part[] = Object.values(HOUSES)
const floor = new Floor(ground(), land), tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the axes of the Palacio del Marqués de Salamanca', () => {
  it('run along the front to the south and out to the Paseo de Recoletos', () => { const [u, w] = axes(SALAMANCA, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[1]).toBeGreaterThan(SALAMANCA.z); expect(at(0, 10)[0]).toBeLessThan(SALAMANCA.x) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/salamanca.py', 'utf8'); for (const n of [SALAMANCA.x, SALAMANCA.z, SALAMANCA.turn, FOOT, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), ...GROUNDS, ...LAWN, FOUNTAIN]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Palacio de Salamanca', () => {
  it('lets nobody through its walls, and everybody along the drive and the pavements', () => {
    for (const [u, w] of [[0, -3], [18, -20], [36, 8], [45, 0], [39, -30], [-36, 0], [-37, -30], [45, 15], [-39, 30], [0, -54], [26, -16]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 6], [-15, 4], [15, 4], [25, 9], [-28, 20], [0, 42]] as Spot[]) { expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1.5); expect(field.road(...at(u, w)), `${u}, ${w}`).toBeLessThan(0) }
  })
  it('keeps of the houses only what throws shade, and no shop in them', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0
    // The old house to the north leans on the wing: its wall there is not looked at.
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(SALAMANCA, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (spot[0] < -41.5 || !PARTS.some((p) => within(p.ring, ...spot) > 0.4)) continue
      seen++; expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64); expect(walls[o + WALL.to]).toBeLessThan(16)
    }
    expect(seen).toBeGreaterThan(24)
  })
  it('has a lawn towards the Paseo and setts from gate to gate, past the porch', () => {
    const setts = new Set(([[0, 6], [-28, 30], [-26, 8], [25, 10], [38, 25]] as Spot[]).map(([u, w]) => tag(u, w))), grass = new Set(([[0, 20], [-18, 30], [20, 30], [5, 33]] as Spot[]).map(([u, w]) => tag(u, w)))
    expect(setts.size).toBe(1); expect(grass.size).toBe(1); expect([...grass][0]).not.toBe([...setts][0]); expect(inGrounds(...at(0, 20))).toBe(true); expect(inGrounds(...at(0, 44))).toBe(false)
  })
  it('has its cedars on the lawn, none in the drive nor in the fountain', () => {
    const mine = town.trees.filter((t) => inGrounds(t[0], t[1])); expect(mine.filter((t) => t[2] === 8 || t[2] === 11).length).toBeGreaterThan(4)
    for (const t of mine) { const p = axes(SALAMANCA, t[0], t[1]); expect(within(LAWN, ...p), String(p)).toBeGreaterThan(0.5); expect(Math.hypot(p[0] - FOUNTAIN[0], p[1] - FOUNTAIN[1]), String(p)).toBeGreaterThan(6) }
  })
})

const lies = (x: number, z: number) => floor.at(x, z), built = (part: (s: Shape) => unknown) => { const s = new Shape(); part(s); return s }, points = (s: Shape) => measured(s, SALAMANCA, BASE)
const before = (s: Shape, left: Spot, a: number) => { const [x, z] = at(...left); return measured(s, { x, z, turn: SALAMANCA.turn - a }, BASE) }
const whole = built((s) => palace.build(s, lies)), all = points(whole)

describe('the front of the Palacio de Salamanca', () => {
  const s = built(front), mine = points(s), see = sight(s, mine)
  it('is a whole wall, its windows set back in it', () => { for (let u = -20.9; u < 21; u += 0.31) for (let v = 0.1; v < CORNICE[1]; v += 0.29) { const w = see(u, v, 1.2); expect(w, `${u}, ${v}`).toBeGreaterThan(-1.3); } })
  it('has a porch of three arches in the part that comes forward', () => { expect(ARCH.at).toEqual([-4.7, 0, 4.7]); for (const c of ARCH.at) { expect(see(c + 0.2, 3, 1.2), 'the dark under it').toBeLessThan(-0.3); for (const e of [-1, 1]) expect(see(c + e * (ARCH.half + 0.35), 3, 1.2)).toBeGreaterThan(MIDST.out - 0.02) } expect(see(MIDST.half - 0.2, 10, 1.3) - see(MIDST.half + 1, 10, 1.3)).toBeGreaterThan(0.3) })
  it('has three windows on either side of it, over one another, under shells below and scrolls above', () => {
    expect(BAYS).toHaveLength(6); for (const c of BAYS) { for (const [half, a, b] of [LOWER, UPPER]) { expect(see(c + half * 0.45, (a + b) / 2 + 0.3, 0.2), `${c}, ${a}`).toBeLessThan(-0.05); expect(see(c + half + 0.12, (a + b) / 2, 0.3), `${c}, ${a}`).toBeGreaterThan(0.05) } expect(see(c, 5.4, 0.6), 'the shell').toBeGreaterThan(0.05); expect(see(c, 13.2, 0.6), 'the medallion').toBeGreaterThan(0.05) }
  })
  it('has a balcony of iron before every window of the upper floor, a canopy of iron and glass over the porch', () => { for (const c of [...BAYS, ...ARCH.at]) { const rail = mine.filter(([u, v, w]) => Math.abs(u - c) < 1.1 && v > STRING[1] + 0.8 && v < STRING[1] + 1.1 && w > 0.3); expect(rail.length, String(c)).toBeGreaterThan(20) } const roof = mine.filter(([u, v, w]) => Math.abs(u) < 7.3 && v > 7 && v < 8 && w > 2.5); expect(roof.length).toBeGreaterThan(20); expect(Math.max(...roof.map(([, , w]) => w))).toBeLessThan(4) })
  it('ends in a balustrade between blocks, a pole for the flag over its middle', () => { expect(highest(mine.filter(([u, , w]) => Math.abs(u) > 1 && w > -1))).toBeCloseTo(RAIL, 0); expect(see(3, RAIL - 0.1, 2)).toBeGreaterThan(-0.3); expect(highest(near(mine, 0, -1, 1))).toBeGreaterThan(20); expect(palace.flags!(lies)).toHaveLength(1) })
  it('is closed on its other three sides too, and covered', () => { for (const [left, a, long] of [[[21, 0], Math.PI / 2 - 0.0135, 44], [[21.6, -44.4], Math.PI, 42], [[-20.5, -44.9], -Math.PI / 2 - 0.011, 44.6]] as [Spot, number, number][]) { const look = sight(s, before(s, left, a)); for (let u = 0.5; u < long - 0.4; u += 1.3) for (let v = 0.3; v < 15; v += 0.9) expect(look(u, v, 1), `${left}: ${u}, ${v}`).toBeGreaterThan(-0.9) } for (let u = -20; u < 20.5; u += 1.7) for (let w = -44; w < -0.5; w += 1.7) expect(over(s, mine, u, w), `${u}, ${w}`).toBeGreaterThan(15) })
})
describe('its wings', () => {
  const s = built(wings), mine = points(s)
  it('come forward on either side of the court, three windows wide, as high as the palace', () => {
    const see = sight(s, mine); expect(WINGS.south.at).toHaveLength(3); expect(WINGS.north.at).toHaveLength(3)
    for (const { at: us, w } of [WINGS.south, WINGS.north]) for (const c of us) { expect(see(c + 0.25, 10.4), String(c)).toBeLessThan(w - 0.1); expect(see(c + 0.25, 10.4)).toBeGreaterThan(w - 0.6); expect(see(c + 1.2, 10.4)).toBeGreaterThan(w - 0.05) }
    for (const [u, w] of [[37, 13], [-37, 12.2]]) expect(highest(near(mine, u, w, 1.5))).toBeCloseTo(RAIL, 0)
  })
  it('have a roof over every house', () => { for (const [name, { ring, eaves }] of Object.entries(HOUSES)) { if (name === 'palace' || name === 'yard') continue; const us = ring.map(([u]) => u), ws = ring.map(([, w]) => w); for (let u = Math.min(...us); u < Math.max(...us); u += 1.9) for (let w = Math.min(...ws); w < Math.max(...ws); w += 1.9) if (within(ring as Spot[], u, w) > 0.5) expect(over(s, mine, u, w), `${name} ${u}, ${w}`).toBeGreaterThan(eaves - 0.5) } })
  it('have a front to the side street too, down to the pavement that climbs along it', () => { const look = sight(s, before(s, [48.1, 9.5], Math.PI / 2 + 0.0433)); for (let u = 1; u < 61; u += 0.9) { const [x, z] = at(48.1 - u * 0.0433 + 1.5, 9.5 - u), low = lies(x, z) - BASE; for (const v of [low - 0.05, 3.5, 8.4, 12]) expect(look(u, v, 1), `${u}, ${v}`).toBeGreaterThan(-0.7) } })
  it('hide the plain masses that throw their shade', () => { for (const { ring, eaves } of PARTS) for (const [u, w] of ring) { const c = ring.reduce((m, p) => [m[0] + p[0] / ring.length, m[1] + p[1] / ring.length], [0, 0]), l = Math.hypot(c[0] - u, c[1] - w), p: Spot = [u + ((c[0] - u) * 1.2) / l, w + ((c[1] - w) * 1.2) / l]; if (within(ring as Spot[], ...p) > 0.5) expect(over(whole, all, ...p), `${u}, ${w}`).toBeGreaterThan(eaves - 0.5) } })
})
describe('its garden', () => {
  const s = built((g) => yard(g, lies)), mine = points(s), g = new Shape(); garden.leafy!(g, lies)
  const along = (line: readonly Spot[], step: number) => line.slice(1).flatMap((b, i) => { const a = line[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step); return Array.from({ length: n }, (_, k): Spot => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]) })
  it('is railed off towards the Paseo de Recoletos, pillars with urns in between', () => { for (const line of IRON_LINES) for (const [u, w] of along(line, 0.8)) { const [x, z] = at(u, w); expect(highest(near(mine, u, w, 0.6)) - (lies(x, z) - BASE), `${u}, ${w}`).toBeGreaterThan(2.2); expect(garden.posts.some((p) => Math.hypot(p.x - x, p.z - z) < 0.45), `${u}, ${w}`).toBe(true) } })
  it('has two gates that stand open between granite piers, wide enough to ride through', () => { expect(GATES).toHaveLength(2); expect(PIERS).toHaveLength(4); for (const [a, b] of GATES) { const c: Spot = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n: Spot = [-(b[1] - a[1]), b[0] - a[0]], l = Math.hypot(...n); for (let d = -5; d < 5; d += 0.5) { const [x, z] = at(c[0] + (n[0] / l) * d, c[1] + (n[1] / l) * d); expect(garden.posts.filter((p) => Math.hypot(p.x - x, p.z - z) < p.r + 1).length, `${c}: ${d}`).toBe(0) } } for (const [u, w] of PIERS) expect(highest(near(mine, u, w, 0.8))).toBeGreaterThan(3.6) })
  it('lets a bicycle ride up the drive to the porch and out at the other gate', () => { const way: Spot[] = [[43.5, 29.5], [38.5, 24], [31, 18.5], [22, 11], [12, 6.5], [0, 5.5], [-12, 6.5], [-22, 11.5], [-28, 22], [-29, 36], [-29.2, 46]]; for (const [u, w] of along(way, 0.7)) { const [x, z] = at(u, w); expect(field.wall(x, z), `${u}, ${w}`).toBeGreaterThan(0.9); expect([...garden.posts, ...palace.posts].filter((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.6).length, `${u}, ${w}`).toBe(0); expect(town.trees.some((t) => Math.hypot(t[0] - x, t[1] - z) < 1), `${u}, ${w}`).toBe(false) } })
  it('has a fountain on the lawn, low trees on stems beside the drive', () => { const [u, w] = FOUNTAIN, by = near(mine, u, w, 3.2), [x, z] = at(u, w); expect(highest(by) - (lies(x, z) - BASE)).toBeGreaterThan(2.5); expect(highest(by) - (lies(x, z) - BASE)).toBeLessThan(5); expect(g.corners).toBeGreaterThan(600); expect(garden.posts.some((p) => Math.hypot(p.x - x, p.z - z) < 1)).toBe(true); expect(town.trees.filter((t) => inGrounds(t[0], t[1]) && t[3] > 3 && t[3] < 4)).toHaveLength(9) })
})
describe('the Palacio de Salamanca as a whole', () => {
  it('is sound: every corner a number, every facet a face', () => { expect(whole.pos.every(Number.isFinite)).toBe(true); expect(whole.idx.reduce((m, i) => Math.max(m, i), 0)).toBeLessThan(whole.corners); expect(whole.idx.length % 3).toBe(0); expect(whole.corners).toBeLessThan(260000) })
  it('stands in the game once, its lamps over everybody\'s head', () => { expect(salamanca).toEqual([palace, garden]); for (const l of palace.lamps) expect(l.high).toBeGreaterThan(2.5) })
  it('is found by riding in through its gate', () => { const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }, s = sights.find((q) => q.name === 'Palacio del Marqués de Salamanca')!; for (const [x, z] of [at(42.5, 28.2), at(0, 5.5), at(-29, 42)]) expect(Math.hypot(x - s.x, z - s.z)).toBeLessThan(s.near) })
})
