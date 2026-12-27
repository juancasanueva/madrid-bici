import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { footing, fountain, LEVEL } from '../src/city/cibeles/fountain'
import { about, FOUNTAIN } from '../src/city/cibeles/places'
import { Floor } from '../src/city/floor'
import { Land } from '../src/city/map'
import { Shape } from '../src/city/shape'
import { pack } from './files'

const meta = JSON.parse(readFileSync('public/city/meta.json', 'utf8')), land = new Land(pack('city/terrain.bin.gz').of.high as Float32Array), mesh = pack('city/ground.bin.gz').of
const floor = new Floor({ pos: mesh.at as Float32Array, tag: mesh.tag as Float32Array, idx: mesh.faces as Uint32Array, info: meta.ground }, land), ground = (x: number, z: number) => floor.at(x, z)
const y = footing(ground), figures = fountain.figures!(ground), named = (n: string) => figures.filter((f) => f.name === n), off = (x: number, z: number) => Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z)

describe('the fountain of Cybele', () => {
  it('holds its water over the ground, inside its rim', () => {
    for (let a = 0; a < 360; a += 10) { for (const r of [0, 6, 12, 14.4]) expect(ground(...about(r, a)), `${a}, ${r}`).toBeLessThan(y + LEVEL.pool - 0.03); expect(y + 0.385 - ground(...about(15.1, a)), `${a}`).toBeGreaterThan(0.12); expect(y + 0.385 - ground(...about(15.1, a)), `${a}`).toBeLessThan(0.9) }
    expect(LEVEL.pool).toBeLessThan(LEVEL.lower); expect(LEVEL.lower).toBeLessThan(LEVEL.upper)
  })
  it('has the chariot on four wheels that touch the rock, two lions before it and two children behind', () => {
    const [car] = named('car'), wheels = named('wheel'), west = (f: { x: number; z: number }) => (f.x - FOUNTAIN.x) * -0.993 + (f.z - FOUNTAIN.z) * 0.116
    expect(wheels).toHaveLength(4)
    for (const w of wheels) expect(w.y - 0.95 * (w.size ?? 1)).toBeCloseTo(car.y, 1)
    for (const n of ['strider_a', 'strider_b']) expect(west(named(n)[0])).toBeGreaterThan(3)
    expect(west(named('putti')[0])).toBeLessThan(-3)
    expect(named('cybele')[0].y).toBeGreaterThan(car.y + 1.5)
  })
  it('sends two jets up to the crown of the goddess and lets all water fall back into the pool', () => {
    const [{ jets }] = fountain.jets!(ground)
    const tall = jets.filter((j) => j.top > 6)
    expect(new Set(tall.map((j) => Math.round(j.b[2] / 4))).size).toBe(2)
    for (const j of jets) { expect(off(j.b[0], j.b[2])).toBeLessThan(14.4); expect(j.b[1]).toBeGreaterThan(y + LEVEL.pool - 0.01); expect(j.top).toBeGreaterThan(0) }
  })
  it('lets nobody ride through it', () => {
    for (let a = 0; a < 360; a += 1) { const [x, z] = about(16.05, a); expect(Math.min(...fountain.posts.map((p) => Math.hypot(p.x - x, p.z - z) - p.r)), `${a}`).toBeLessThan(0) }
    for (const p of fountain.posts) expect(off(p.x, p.z) + p.r).toBeLessThan(16.7)
  })
  it('is built of sound faces, not too many', () => {
    const s = new Shape(); fountain.build(s, ground)
    expect(s.idx.length / 3).toBeLessThan(26000)
    const at = s.pos
    expect(at.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true)
    for (let i = 0; i < at.length; i += 3) { expect(off(at[i], at[i + 2])).toBeLessThan(17) }
  })
})
