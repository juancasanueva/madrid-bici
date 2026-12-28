import { beforeAll, describe, expect, it } from 'vitest'
import type { Figure } from '../src/city/oriente/figures'
import { prado } from '../src/city/prado'
import { EGG, garden, HEDGES, LANTERNS, LAWNS, YEWS } from '../src/city/prado/garden'
import { PAINTERS, painters } from '../src/city/prado/monuments'
import { by, MUSEUM } from '../src/city/prado/places'
import { Shape } from '../src/city/shape'
import { inside } from '../src/city/streets'
import type { Spot } from '../src/city/thing'
import { field, land } from './town'

const ground = (x: number, z: number) => land.at(x, z) + 0.13
/** How high something reaches within a hand of a place. */
const top = (s: Shape, x: number, z: number, r = 0.35) => { let high = -Infinity; for (let i = 0; i < s.pos.length; i += 3) if (Math.hypot(s.pos[i] - x, s.pos[i + 2] - z) < r) high = Math.max(high, s.pos[i + 1]); return high }
const many = (s: Shape) => s.idx.length / 3
let stone: Shape, iron: Shape, green: Shape, figures: Figure[]
beforeAll(() => { stone = new Shape(); painters.build(stone, ground); iron = new Shape(); garden.build(iron, ground); green = new Shape(); garden.leafy!(green, ground); figures = painters.figures!(ground) })

describe('the painters before the museum', () => {
  it('are put up, with the garden', () => { const names = prado((x, z) => land.at(x, z)).map((t) => t.name); expect(names).toContain(painters.name); expect(names).toContain(garden.name) })
  it('stand on their pedestals', () => {
    const who = { velaz: PAINTERS.velazquez, goya: PAINTERS.goya, murillo: PAINTERS.murillo } as const
    for (const [name, p] of Object.entries(who)) {
      const f = figures.find((q) => q.name === name)!
      expect(Math.hypot(f.x - p.at[0], f.z - p.at[1]), name).toBeLessThan(0.5)
      // The plate under a figure reaches down to the stone and no more than a finger into it.
      const base = ground(...p.at) + p.top; expect(top(stone, ...p.at, 1.3), name).toBeGreaterThan(base - 0.05); expect(f.y - base, name).toBeGreaterThan(0.03); expect(f.y - base, name).toBeLessThan(0.16)
    }
    const [block, maja, goya] = ['dreams', 'maja', 'goya'].map((n) => figures.find((f) => f.name === n)!); expect(goya.y - block.y).toBeGreaterThan(2.45); expect(maja.y - block.y).toBeCloseTo(0.06)
  })
  it('look where they look in Madrid', () => {
    const way = (f: Figure) => [-Math.sin(f.turn), Math.cos(f.turn)], of = (n: string) => way(figures.find((f) => f.name === n)!)
    // Velázquez to the promenade, Goya to the museum, Murillo to the south-west.
    const [from, to] = [by(0, 0), by(0, 1)], out = [to[0] - from[0], to[1] - from[1]]
    expect(of('velaz')[0] * out[0] + of('velaz')[1] * out[1]).toBeGreaterThan(0.99)
    const [gx, gz] = PAINTERS.goya.at, far = Math.hypot(MUSEUM.x - gx, MUSEUM.z - gz); expect((of('goya')[0] * (MUSEUM.x - gx) + of('goya')[1] * (MUSEUM.z - gz)) / far).toBeGreaterThan(0.95)
    expect(of('murillo')[0]).toBeLessThan(-0.4); expect(of('murillo')[1]).toBeGreaterThan(0.4)
  })
  it('stay clear of every wall and off every road', () => {
    for (const p of Object.values(PAINTERS)) expect(field.wall(...p.at)).toBeGreaterThan(Math.max(...p.half))
    for (const [i, ring] of painters.shut!.entries()) for (const f of [figures[0], figures[1], figures[4]].slice(i, i + 1)) expect(inside(ring, f.x, f.z)).toBe(true)
  })
  it('cost little', () => expect(many(stone)).toBeLessThan(9_000))
})

describe('the garden of the museum', () => {
  it('has its yews on the lawns along the galleries, half of them on each side', () => {
    expect(YEWS.length).toBeGreaterThan(12); expect(YEWS.length % 2).toBe(0)
    for (const [x, z] of YEWS) { expect(LAWNS.slice(0, 2).some((l) => inside(l, x, z))).toBe(true); expect(field.wall(x, z)).toBeGreaterThan(EGG.r + 1.2); expect(top(green, x, z) - ground(x, z)).toBeGreaterThan(2.1) }
  })
  it('keeps wheels off the lawns and hedges, and its lanterns off both', () => {
    for (const line of [...LAWNS, ...HEDGES]) { const [x, z] = line[0]; expect(garden.posts.some((p) => Math.hypot(p.x - x, p.z - z) < 0.1)).toBe(true) }
    for (const [x, z] of LANTERNS) { expect(LAWNS.some((l) => inside(l, x, z))).toBe(false); expect(top(iron, x, z) - ground(x, z)).toBeGreaterThan(4.8); expect(field.wall(x, z)).toBeGreaterThan(1) }
    expect(garden.lamps).toHaveLength(LANTERNS.length)
  })
  it('lies on the ground everywhere', () => {
    for (const s of [iron, green]) for (let i = 0; i < s.pos.length; i += 3) { const over = s.pos[i + 1] - ground(s.pos[i], s.pos[i + 2]); expect(over).toBeGreaterThan(-0.6); expect(over).toBeLessThan(5.6) }
    for (const ring of HEDGES) for (const p of ring) { const high = top(green, ...(p as Spot), 0.6) - ground(...(p as Spot)); expect(high).toBeGreaterThan(0.3); expect(high).toBeLessThan(0.6) }
  })
  it('costs little', () => { expect(many(iron)).toBeLessThan(60_000); expect(many(green)).toBeLessThan(40_000) })
})
