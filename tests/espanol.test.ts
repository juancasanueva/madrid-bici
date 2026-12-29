import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { theatre } from '../src/city/espanol'
import { BACK, BANNERS, BAYS, CASES, DOORS, ENTRY, HALF, LANTERNS, REACH, SIDE, TIP, WING } from '../src/city/espanol/front'
import { at, HOUSES, THEATRE, type Part } from '../src/city/espanol/places'
import { ATTIC, BASE, CHALK, EAVES, FRIEZE, LETTERS, PLASTER, POET, TALL } from '../src/city/espanol/plan'
import { TITLES } from '../src/city/espanol/posters'
import { within } from '../src/city/espana/planting'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over } from './solid'
import { field, land } from './town'

const PARTS: Part[] = Object.values(HOUSES)

describe('the axes of the Teatro Español', () => {
  it('run along the front and out to the plaza, and back again', () => { const [u, w] = axes(THEATRE, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(0, 10)[0]).toBeLessThan(THEATRE.x) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/espanol.py', 'utf8'); for (const n of [THEATRE.x, THEATRE.z, THEATRE.turn, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of PARTS.flatMap((p) => p.ring)) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Teatro Español', () => {
  it('lets nobody through the house, and everybody up to its doors', () => {
    for (const [u, w] of [[0, -5], [-25, -5], [-30, -20], [0, -30], [-5, -45], [15, -24]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 1.5], [-8, 1.5], [8, 1.5], [-25.3, 1.5], [-13.4, 1.5]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the house only what throws shade, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(THEATRE, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      if (!PARTS.some((p) => within(p.ring, ...spot) > 0.35)) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3).toBeGreaterThanOrEqual(64)
    }
    expect(many).toBeGreaterThan(30); expect(high).toBeGreaterThan(15)
  })
})

describe('the Teatro Español', () => {
  const s = new Shape(), ground = (x: number, z: number) => land.at(x, z); theatre.build(s, ground); const all = measured(s, THEATRE, BASE), statues = theatre.figures!(ground).map((f) => { const [u, w] = axes(THEATRE, f.x, f.z); return { ...f, u, w, v: f.y - BASE } })
  const of = (tone: readonly number[]) => all.filter((_, i) => [0, 1, 2].every((k) => Math.abs(s.tone[i * 3 + k] - tone[k]) < 1e-5))
  it('stands on its plot, as high as the pole on its gable', () => {
    for (const [u, , w] of all) expect(PARTS.some((p) => within(p.ring, u, w) > -1.1), `${u.toFixed(1)}, ${w.toFixed(1)}`).toBe(true)
    expect(highest(near(all, 0, 0.4, 1))).toBeCloseTo(TIP, 1); expect(highest(all.filter(([, , w]) => w < -26))).toBeLessThan(21.7); expect(highest(near(all, 0, -0.8, 0.3))).toBeCloseTo(20.6, 1)
  })
  it('goes down into the ground on all sides', () => {
    for (const name of ['front', 'base', 'wing', 'lane', 'rear', 'back', 'arm'] as const) (HOUSES[name].ring as Spot[]).forEach(([u, w], i, ring) => { const [p, q] = ring[(i + 1) % ring.length]; for (const t of [0.02, 0.98]) { const a = u + (p - u) * t, b = w + (q - w) * t, foot = ground(...at(a, b)) - BASE; if (within(HOUSES.front.ring, a, b) > -0.05 && b < -0.1) continue; expect(Math.min(...near(all, name === 'wing' && i === 0 ? a : ring[i][0], name === 'wing' && i === 0 ? 0 : ring[i][1], 1.6).map((x) => x[1])), `${name} ${i}`).toBeLessThan(foot - 0.2) } })
  })
  it('is closed under its roofs', () => {
    for (const [u, w] of [[-20, -0.7], [-30, -4], [-14, -7], [0, -3], [-9, -5], [9, -5], [-31, -20], [-22, -28], [-23, -18], [-14, -15], [-14, -27], [0, -12], [6, -20], [-6, -30], [5, -35], [-29, -36], [-20, -39], [-14, -34], [-10, -45], [2, -40], [15, -24]] as Spot[]) expect(over(s, all, u, w), `${u}, ${w}`).toBeGreaterThan(5.5)
    for (const [u, w] of [[0, -4], [-8, -4], [8, -4], [-25, -5]] as Spot[]) expect(over(s, all, u, w), `${u}, ${w}`).toBeGreaterThan(EAVES)
  })
  it('names ten writers on its frieze, five over the doors and five on the wing', () => {
    const names = [...BAYS, ...WING].map(([, name]) => name.replaceAll('·', ' ')); expect(new Set(names).size).toBe(10); for (const name of ['LOPE DE VEGA', 'CALDERON D LA BARCA', 'TIRSO DE MOLINA']) expect(names).toContain(name)
    const letters = of(LETTERS.tone).filter(([, v]) => v > FRIEZE[0] && v < FRIEZE[1]); for (const [c] of [...BAYS, ...WING]) { const own = letters.filter(([u]) => Math.abs(u - c) < 1.75); expect(own.length, `${c}`).toBeGreaterThan(60); expect(Math.min(...own.map((p) => p[0])) + Math.max(...own.map((p) => p[0]))).toBeCloseTo(c * 2, 0) }
    // No letter runs into the wreaths beside the longest name.
    for (const [u] of letters) for (const x of [1.775, 5.09]) expect(Math.abs(Math.abs(u) - x)).toBeGreaterThan(0.24)
  })
  it('has a poet and a small gable over each of its ten tall windows, one lyre', () => {
    const count = (name: string) => statues.filter((f) => f.name === name); expect(count('frontis')).toHaveLength(10); expect(statues.filter((f) => f.name.startsWith('retrato'))).toHaveLength(10); expect(count('lira')).toHaveLength(1); expect(count('laureola')).toHaveLength(6); expect(count('capital')).toHaveLength(11)
    for (const [c, w] of [...BAYS.map(([c]) => [c, 0]), ...WING.map(([c]) => [c, BACK])]) { const poet = statues.find((f) => f.name.startsWith('retrato') && Math.abs(f.u - c) < 0.01)!; expect(poet.v).toBeCloseTo(POET, 5); expect(poet.w).toBeCloseTo(w + 0.05, 5) }
    expect(count('lira')[0].u).toBeCloseTo(0, 6)
  })
  it('leaves its doors and windows free of stone', () => {
    const doors = [...DOORS, ...SIDE.map((c) => [c, 0.9] as const)].map(([c, h]) => [c - h, c + h, 0.1, 3.02, 0]), windows = [...BAYS.map(([c, , { half = 0.63 }]) => [c, half, 0]), ...WING.map(([c]) => [c, 0.63, BACK])].flatMap(([c, h, w]) => [[c - h, c + h, ...TALL, w], [c - 0.68, c + 0.68, ...ATTIC, w]])
    for (const [a, b, c, d, w] of [...doors, [ENTRY[0], ENTRY[1], 0.1, ENTRY[2], 0], ...windows]) for (let i = 0; i < s.idx.length; i += 3) { const t = [0, 1, 2].map((k) => all[s.idx[i + k]]); if (t.some((p) => p[2] < w - 0.03 || p[2] > w + 0.035)) continue; const [u, v] = [0, 1].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3); expect(u > a + 0.02 && u < b - 0.02 && v > c + 0.02 && v < d - 0.02, `${u.toFixed(2)}, ${v.toFixed(2)}`).toBe(false) }
  })
  it('shows plaster only over its ledge and louvres in seven windows', () => {
    for (const [u, v, w] of of(PLASTER.tone)) if (w > BACK - 0.1 && u > -33.6 && Math.abs(u + HALF) > 0.05) expect(v).toBeGreaterThan(5.4); expect([...BAYS, ...WING].filter(([, , how]) => how.shut)).toHaveLength(6); expect(of(CHALK.tone).length).toBeGreaterThan(100)
  })
  it('hangs four banners for four plays between its windows, off the pillars', () => {
    expect(BANNERS.map(([, , which]) => which)).toEqual([0, 1, 2, 3]); expect(TITLES).toBe(4); for (const [a, b] of BANNERS) for (const [c] of [...BAYS, ...WING]) expect(a > c + 1.06 || b < c - 1.06, `${a}, ${c}`).toBe(true)
    for (const [a, b] of CASES) for (const [c, h] of [...DOORS, ...SIDE.map((c) => [c, 0.9] as const)]) expect(a > c + h + 0.1 || b < c - h - 0.1, `${a}, ${c}`).toBe(true)
  })
  it('hangs its lanterns over the pavement and between the doors', () => { expect(theatre.lamps.length).toBe(LANTERNS.length); for (const l of theatre.lamps) { expect(field.wall(l.x, l.z)).toBeGreaterThan(0.4); expect(l.high).toBeGreaterThan(4) } expect(REACH).toBeLessThan(1); expect(HALF).toBe(11.6) })
  it('costs no more than the other great houses', () => { expect(s.corners).toBeLessThan(150000) })
})
