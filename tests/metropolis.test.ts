import { describe, expect, it } from 'vitest'
import { SHOPS as ALLENDE } from '../src/city/canalejas/allende/plan'
import { SHOPS as MENESES } from '../src/city/canalejas/meneses/plan'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { metropolis } from '../src/city/granvia'
import * as M from '../src/city/granvia/metropolis/plan'
import { CALLE, GRAN_VIA } from '../src/city/granvia/metropolis/wing'
import { ALCALA, CUT, GRACIA, LOW, TOWER } from '../src/city/granvia/places'
import { SHOPS as PRENSA } from '../src/city/prensa/wing'
import { Shape } from '../src/city/shape'
import { NAMES } from '../src/city/signs'
import { turned } from '../src/city/thing'
import { about } from '../src/city/wound'
import { facing, highest, measured, near, over } from './solid'
import { ground, land } from './town'

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), base = LOW.metropolis, s = new Shape(); metropolis.build(s, lies)
const ring = (r: number) => facing(s, { ...TOWER, r }, base), street = ring(M.OUT.street), order = ring(M.OUT.order), wall = ring(M.OUT.wall), loft = ring(M.OUT.attic), figures = metropolis.figures!(lies)
const named = (name: string) => figures.filter((f) => f.name === name), axis = { x: TOWER.x, z: TOWER.z, turn: TOWER.turn }, far = (f: { x: number; z: number }) => Math.hypot(f.x - TOWER.x, f.z - TOWER.z)
const wings = [[facing(s, GRACIA, base), GRACIA, GRAN_VIA, 'Gran Vía'], [facing(s, ALCALA, base), ALCALA, CALLE, 'Alcalá']] as const
const widest = (look: typeof street, u: number, v: number, reach = 1.2) => Math.max(...Array.from({ length: 24 }, (_, i) => look.see(u - 0.12 + i * 0.01, v, reach)))

describe('the tower of the Edificio Metrópolis', () => {
  it('is a whole wall from the pavement to the dome', () => {
    for (let a = -108; a < 108; a += 2.3) for (let v = 0.6; v < 7.9; v += 0.37) expect(street.see(M.deg(a, M.OUT.street), v, 2), `${a}, ${v}`).toBeGreaterThan(-0.9)
    for (let a = -108; a < 108; a += 2.3) for (let v = 8.5; v < 19.9; v += 0.37) expect(wall.see(M.deg(a, M.OUT.wall), v, 2.5), `${a}, ${v}`).toBeGreaterThan(-0.9)
    for (let a = -176; a < 176; a += 4.3) for (let v = 20.4; v < 28; v += 0.37) expect(loft.see(M.deg(a, M.OUT.attic), v, 2.5), `${a}, ${v}`).toBeGreaterThan(-0.9)
  })
  it('goes down to the pavement', () => { for (let a = -108; a < 108; a += 4) { const u = M.deg(a, M.OUT.street), [x, z] = about(TOWER, u, 0.5); expect(street.see(u, lies(x, z) - base + 0.07, 1), `${a}`).toBeGreaterThan(-0.9) } })
  it('has five shops under arches in the street, each with its name over the door', () => { for (const a of M.AXES) { const u = M.deg(a, M.OUT.street); expect(street.see(u + 0.2, 5, 0.3), `${a}`).toBeLessThan(-0.25); expect(street.see(u + 1.7, 4.9, 0.3), `${a}`).toBeGreaterThan(0) } })
  it('has ten tall columns in front of its wall, in pairs but for the last at either end, with heads of leaves', () => {
    const at = [...M.PAIRS.flatMap((p) => [p - M.APART, p + M.APART]), -M.LAST, M.LAST]; expect(at.length).toBe(10); expect(named('corinth').length).toBe(10)
    for (const a of at) for (const v of [10.5, 13, 16]) { expect(widest(order, M.deg(a, M.OUT.order), v), `${a}, ${v}`).toBeGreaterThan(0.33); if (Math.abs(a) < 100) expect(widest(order, M.deg(a, M.OUT.order), v), `${a}, ${v}`).toBeLessThan(0.5) }
    for (const f of named('corinth')) expect(far(f)).toBeCloseTo(M.OUT.order, 1)
  })
  it('has two rows of tall windows between them, the upper ones behind balconies of iron', () => { for (const a of M.AXES) { const u = M.deg(a, M.OUT.wall); for (const v of [10, 11.6, 15.4, 16.6]) expect(wall.see(u + 0.2, v, 0.2), `${a}, ${v}`).toBeLessThan(-0.2); expect(wall.see(u, M.BOX[0] + 0.07, 1.5), `${a}`).toBeGreaterThan(0.45) } })
  it('has a beam and a cornice that come forward over every pair of columns', () => { for (const p of M.PAIRS) expect(wall.see(M.deg(p, M.OUT.wall), 19.9, 3)).toBeGreaterThan(1.7); for (const a of M.AXES) { expect(wall.see(M.deg(a, M.OUT.wall), 19.9, 3)).toBeGreaterThan(0.9); expect(wall.see(M.deg(a, M.OUT.wall), 19.9, 3)).toBeLessThan(1.4) } })
  it('has groups of people on blocks between the windows of its attic, and the name of the house over the middle one', () => {
    for (const name of ['reaper', 'bearer']) expect(named(name).length).toBe(1); expect(named('hearth').length).toBe(2); expect(named('angel').length).toBe(2)
    for (const name of ['reaper', 'bearer', 'hearth', 'angel']) for (const f of named(name)) { expect(f.y - base).toBeCloseTo(21.18, 1); expect(far(f)).toBeGreaterThan(5.9); expect(far(f)).toBeLessThan(6.3) }
    expect(loft.see(0, 26.5, 2)).toBeGreaterThan(0.38)
  })
  it('has a great group over the name, a woman who shelters two others under her wings', () => { const [f] = named('shelter'); expect(named('shelter').length).toBe(1); expect(f.y - base).toBeGreaterThan(28.5); expect(f.y - base).toBeLessThan(29); const [x, z] = about({ ...TOWER, r: M.OUT.attic }, 0, 0); expect(Math.hypot(f.x - x, f.z - z)).toBeLessThan(0.5) })
})
describe('its dome', () => {
  const all = measured(s, axis, base), wide = (v: number, half = 0.3) => near(all, 0, 0, 6).filter((p) => Math.abs(p[1] - v) < half).reduce((m, p) => Math.max(m, Math.hypot(p[0], p[2])), 0)
  it('swells from a low wall and closes under a small crown', () => { expect(wide(28.6)).toBeGreaterThan(5); expect(wide(35.5)).toBeLessThan(4.2); expect(wide(38.9)).toBeLessThan(1.9); for (const [x, z] of [[0, 0], [1, 0], [-2, 1], [3, 2]] as const) expect(over(s, all, x, z), `${x}, ${z}`).toBeGreaterThan(30) })
  it('is hung with gold all round: bows and garlands between the windows, torches and shells at its foot', () => {
    for (const name of ['bow', 'strand', 'diadem'] as const) { expect(named(name).length, name).toBe(8); for (const f of named(name)) { expect(far(f), name).toBeLessThan(0.05); expect(f.of, name).toBe('gilt') } }
    for (const name of ['rocaille', 'torch'] as const) for (const f of named(name)) { expect(f.of, name).toBe('gilt'); expect(far(f), name).toBeGreaterThan(4.5) } expect(named('rocaille').length).toBe(7); expect(named('torch').length).toBe(6)
  })
  it('carries one winged woman of bronze on its very top', () => { const [f] = named('flight'); expect(named('flight').length).toBe(1); expect(far(f)).toBeLessThan(0.05); expect(f.of).toBe('umber'); expect(f.y - base).toBeGreaterThan(39); expect(f.y - base).toBeLessThan(40); expect(highest(near(all, 0, 0, 1))).toBeCloseTo(39.34, 1) })
})
describe('its long fronts', () => {
  it('are whole walls from the pavement to the gutter of the roof', () => { for (const [look, , w, name] of wings) { for (let u = 0.15; u < w.long - 0.1; u += 0.31) for (let v = 1.1; v < 20; v += 0.37) expect(look.see(u, v, 2.4), `${name} ${u}, ${v}`).toBeGreaterThan(-1); for (let u = 0.5; u < w.long - 0.5; u += 0.31) for (let v = 20.1; v < 25.6; v += 0.37) expect(look.see(u, v, 2.4), `${name} ${u}, ${v}`).toBeGreaterThan(-2.4) } })
  it('go down to the pavement', () => { for (const [look, front, w, name] of wings) for (let u = 0.2; u < w.long; u += 0.6) { const [x, z] = turned({ x: front.from[0], z: front.from[1], turn: front.turn }, u, 0.5); expect(look.see(u, lies(x, z) - base + 0.07, 1), `${name} ${u}`).toBeGreaterThan(-0.9) } })
  it('have seven windows over seven between two wide ones, a balcony before each of the upper row', () => {
    for (const [look, , { axes, ends }, name] of wings) { expect(axes.length).toBe(7); for (const u of [...axes, ...ends]) for (const v of [10.3, 11.6, 15.4, 16.6]) expect(look.see(u + 0.25, v, 0.1), `${name} ${u}, ${v}`).toBeLessThan(-0.25); for (const u of axes) expect(look.see(u, M.BOX[0] + 0.07, 1.5), `${name} ${u}`).toBeGreaterThan(0.45) }
  })
  it('have ledges that bend forward at both ends, over an arch between two lions', () => {
    for (const [look, , { axes, ends }, name] of wings) { for (const c of ends) { expect(look.see(c, 7.95, 3), `${name} ${c}`).toBeGreaterThan(1.2); expect(look.see(c, 19.98, 3), `${name} ${c}`).toBeGreaterThan(1.3); expect(look.see(c + 0.2, 5, 0.3), `${name} ${c}`).toBeLessThan(-0.25) } for (const u of [axes[1], axes[5]]) { expect(look.see(u, 7.95, 3)).toBeLessThan(0.8); expect(look.see(u, 19.98, 3)).toBeLessThan(0.9) } }
    expect(named('lionhead').filter((f) => f.of === 'chalk').length).toBe(2 * 4 + 2)
  })
  it('have a roof of slate with round windows over bows of stone, a crest of iron along it', () => { for (const [look, , { axes }, name] of wings) for (const u of axes) { expect(look.see(u + 0.3, 21.4, 0), `${name} ${u}`).toBeLessThan(-0.6); expect(look.see(u + 1.2, 23, 1), `${name} ${u}`).toBeGreaterThan(-0.5); expect(look.see(u + (u === axes[6] ? -1.45 : 1.45), 24.6, 0), `${name} ${u}`).toBeLessThan(-1.1); expect(look.see(u + 0.22, 24.2, 0), `${name} ${u}`).toBeGreaterThan(-1.1) } })
  it('have a gable at either end, on which two women lie beside an urn', () => {
    expect(named('lean_a').length).toBe(4); expect(named('lean_b').length).toBe(4)
    for (const [look, front, { ends }, name] of wings) for (const c of ends) { expect(look.see(c, 26.4, 1), `${name} ${c}`).toBeGreaterThan(-0.3); expect(look.see(c, 28, 1), `${name} ${c}`).toBeGreaterThan(-0.5); for (const [who, e] of [['lean_a', -1], ['lean_b', 1]] as const) { const [x, z] = turned({ x: front.from[0], z: front.from[1], turn: front.turn }, c + e * 0.78, -0.4); expect(named(who).some((f) => Math.hypot(f.x - x, f.z - z) < 0.1), `${name} ${c} ${who}`).toBe(true) } }
  })
  it('meet the tower without a gap', () => { for (const a of [-116, -113, 111.5, 114]) for (let v = 8.6; v < 19.8; v += 0.5) expect(wall.see(M.deg(a, M.OUT.wall), v, 2.2), `${a}, ${v}`).toBeGreaterThan(-0.9) })
})
describe('the rest of it', () => {
  it('is covered wherever it stands', () => { const all = measured(s, { x: 0, z: 0, turn: 0 }, base); let n = 0; for (let x = 410; x < 451; x += 0.9) for (let z = -86; z < -56; z += 0.9) if (within(CUT.metropolis, x, z) > 0.4) { n++; expect(over(s, all, x, z), `${x}, ${z}`).toBeGreaterThan(20) } expect(n).toBeGreaterThan(300) })
  it('has shops with invented names', () => { const own = Object.values(M.SHOPS).flat(), taken = [...PRENSA, ...ALLENDE, ...MENESES, ...NAMES.flat().map(([n]) => n)]; expect(own.length).toBe(13); expect(new Set(own).size).toBe(13); for (const n of own) expect(taken).not.toContain(n) })
  it('is made of numbers, and of no more faces than the PC can bear', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(140_000) })
})
