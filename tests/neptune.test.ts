import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { Floor } from '../src/city/floor'
import { Land } from '../src/city/map'
import { DRUMS, footing, fountain, GOD, LEVEL } from '../src/city/prado/fountain'
import { about, BALL, BALLS, FOUNTAIN, KERBED, MASTS, RIM } from '../src/city/prado/places'
import { square } from '../src/city/prado/square'
import { Shape } from '../src/city/shape'
import { pack } from './files'

const meta = JSON.parse(readFileSync('public/city/meta.json', 'utf8')), land = new Land(pack('city/terrain.bin.gz').of.high as Float32Array), mesh = pack('city/ground.bin.gz').of
const floor = new Floor({ pos: mesh.at as Float32Array, tag: mesh.tag as Float32Array, idx: mesh.faces as Uint32Array, info: meta.ground }, land), ground = (x: number, z: number) => floor.at(x, z)
const y = footing(ground), figures = fountain.figures!(ground), named = (n: string) => figures.filter((f) => f.name === n), off = (x: number, z: number) => Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z)
/** How far a figure stands towards the Carrera de San Jerónimo, and how far to the god's left. */
const ahead = (f: { x: number; z: number }) => (f.x - FOUNTAIN.x) * -0.949 + (f.z - FOUNTAIN.z) * -0.316, left = (f: { x: number; z: number }) => (f.x - FOUNTAIN.x) * -0.316 + (f.z - FOUNTAIN.z) * 0.949

describe('the fountain of Neptune', () => {
  it('holds its water over the ground, inside its rim', () => {
    for (let a = 0; a < 360; a += 10) { for (const r of [0, 6, 12, 16.6]) expect(ground(...about(r, a)), `${a}, ${r}`).toBeLessThan(y + LEVEL.pool - 0.03); const over = y + 0.34 - ground(...about(RIM - 0.2, a)); expect(over, `${a}`).toBeGreaterThan(0.12); expect(over, `${a}`).toBeLessThan(0.9) }
    expect(LEVEL.pool).toBeLessThan(LEVEL.lower); expect(LEVEL.lower).toBeLessThan(LEVEL.upper)
  })
  it('has the god on his shell between two wheels, behind two sea horses that swim to the Carrera de San Jerónimo', () => {
    const [god] = named('neptune'), [shell] = named('conch'), wheels = named('paddle'), horses = [...named('seahorse_a'), ...named('seahorse_b')]
    expect(god.y).toBeCloseTo(shell.y + GOD.v, 5); expect(ahead(god)).toBeCloseTo(-2.4, 1)
    expect(wheels.map(left).map(Math.sign).sort()).toEqual([-1, 1])
    for (const w of wheels) { expect(Math.abs(ahead(w) - ahead(god))).toBeLessThan(0.4); expect(w.y - 0.85).toBeGreaterThan(shell.y + 0.1); expect(w.y - 0.85).toBeLessThan(shell.y + 0.4) }
    expect(horses.map(left).map(Math.sign).sort()).toEqual([-1, 1])
    for (const h of horses) { expect(ahead(h)).toBeGreaterThan(0.5); expect(h.y).toBeLessThan(god.y - 1.5) }
    for (const f of figures) expect(f.lit).toBe(true)
  })
  it('sends two jets up beside the god, higher than his crown, and lets all water fall back into its basins', () => {
    const [{ jets }] = fountain.jets!(ground), tall = jets.filter((j) => j.top > 6)
    expect(new Set(tall.map((j) => Math.round(left({ x: j.b[0], z: j.b[2] }) / 5))).size).toBe(2)
    for (const j of jets) { expect(off(j.b[0], j.b[2])).toBeLessThan(RIM - 0.7); expect(j.b[1]).toBeGreaterThan(y + LEVEL.pool - 0.01); expect(j.top).toBeGreaterThan(0) }
    // Over both lips it falls all round.
    expect(fountain.jets!(ground)[0].sheets).toHaveLength(2)
    for (const s of fountain.jets!(ground)[0].sheets!) { expect(DRUMS.some((r) => Math.abs(s.r - r) < 0.1)).toBe(true); expect(s.to).toBeGreaterThan(s.r); expect(s.y).toBeGreaterThan(s.foot + 0.8) }
    for (const r of DRUMS) { const round = jets.filter((j) => Math.abs(off(j.a[0], j.a[2]) - r) < 0.1).map((j) => Math.atan2(j.a[2] - FOUNTAIN.z, j.a[0] - FOUNTAIN.x)).sort((a, b) => a - b); expect(round.length).toBeGreaterThan(30); for (let i = 1; i < round.length; i++) expect(round[i] - round[i - 1]).toBeLessThan(0.3) }
  })
  it('lets nobody ride through it', () => {
    for (let a = 0; a < 360; a += 1) { const [x, z] = about(RIM - 0.3, a); expect(Math.min(...fountain.posts.map((p) => Math.hypot(p.x - x, p.z - z) - p.r)), `${a}`).toBeLessThan(0) }
    for (const p of fountain.posts) expect(off(p.x, p.z) + p.r).toBeLessThan(KERBED)
  })
  it('is built of sound faces, not too many', () => {
    const s = new Shape(); fountain.build(s, ground)
    expect(s.idx.length / 3).toBeLessThan(26000)
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true)
    for (let i = 0; i < s.pos.length; i += 3) expect(off(s.pos[i], s.pos[i + 2])).toBeLessThan(RIM + 0.1)
  })
})

describe('the ring round it', () => {
  it('has shrubs clipped like balls and three poles between two of them, all inside the kerb', () => {
    const s = new Shape(), green = new Shape(); square.build(s, ground); square.leafy!(green, ground)
    for (const b of BALLS) { const [x, z] = about(18.48, b); expect(square.posts.some((p) => Math.hypot(p.x - x, p.z - z) < 0.1 && p.r === BALL), `${b}`).toBe(true) }
    let high = 0
    for (let i = 0; i < green.pos.length; i += 3) { const [x, v, z] = [green.pos[i], green.pos[i + 1], green.pos[i + 2]]; if (off(x, z) < 23) { expect(off(x, z)).toBeLessThan(KERBED + 0.05); high = Math.max(high, v - ground(x, z)) } }
    expect(high).toBeGreaterThan(2.2); expect(high).toBeLessThan(2.8)
    for (const m of MASTS) expect(square.lamps.some((l) => l.x === m[0] && l.z === m[1])).toBe(true)
  })
})
