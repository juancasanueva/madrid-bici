import { describe, expect, it } from 'vitest'
import { meneses } from '../src/city/canalejas'
import { SHOPS as ALLENDE } from '../src/city/canalejas/allende/plan'
import * as M from '../src/city/canalejas/meneses/plan'
import { CORNER, CUT, FOOT, HOLLOW, PRINCIPE } from '../src/city/canalejas/places'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { SHOPS as PRENSA } from '../src/city/prensa/wing'
import { Shape } from '../src/city/shape'
import { NAMES } from '../src/city/signs'
import { about } from '../src/city/wound'
import { facing, highest, measured, near, over } from './solid'
import { ground, land } from './town'

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), s = new Shape(); meneses.build(s, lies)
const hollow = facing(s, HOLLOW, FOOT), corner = facing(s, CORNER, FOOT), side = facing(s, PRINCIPE, FOOT), figures = meneses.figures!(lies), deg = (a: number) => (a * Math.PI * CORNER.r) / 180, axis = { x: CORNER.x, z: CORNER.z, turn: CORNER.turn }
const named = (name: string) => figures.filter((f) => f.name === name), rows = [[hollow, M.SQUARE], [side, M.STREET]] as const
const widest = (look: typeof hollow, u: number, v: number, reach = 1.2) => Math.max(...Array.from({ length: 24 }, (_, i) => look.see(u - 0.12 + i * 0.01, v, reach)))

describe('the fronts of the Edificio Meneses', () => {
  it('are whole walls from the pavement to the parapet, round the corner', () => {
    for (const [look, row] of rows) for (let u = Math.max(row.a, 0.4) + 0.1; u < row.b - 0.1; u += 0.27) for (let v = 0.45; v < 22.2; v += 0.37) expect(look.see(u, v, 2), `${u}, ${v}`).toBeGreaterThan(-0.9)
    for (let u = HOLLOW.r && M.SQUARE.a + 0.1; u < 0; u += 0.27) for (let v = 0.45; v < 22.2; v += 0.37) expect(hollow.see(u, v, 2), `${u}, ${v}`).toBeGreaterThan(-0.9)
    for (let u = deg(-50); u < deg(62); u += 0.27) for (let v = 0.45; v < 22.2; v += 0.37) expect(corner.see(u, v, 2), `corner ${u}, ${v}`).toBeGreaterThan(-1.3)
  })
  it('go down to the pavement', () => { for (let u = M.SQUARE.a + 0.2; u < M.SQUARE.b; u += 0.6) { const [x, z] = about(HOLLOW, u, 0.5); expect(hollow.see(u, lies(x, z) - FOOT + 0.07, 1), `${u}`).toBeGreaterThan(-0.9) } for (let u = deg(-50); u < deg(62); u += 0.5) { const [x, z] = about(CORNER, u, 0.5); expect(corner.see(u, lies(x, z) - FOOT + 0.07, 1), `corner ${u}`).toBeGreaterThan(-0.9) } })
  it('have tall columns between windows as high as two storeys', () => {
    for (const [look, { columns, axes }] of rows) { for (const u of columns) for (const v of [10.5, 13, 16]) expect(widest(look, u, v), `${u}, ${v}`).toBeGreaterThan(0.35); for (const u of axes) for (const v of [10, 11, 13.9]) expect(look.see(u + 0.2, v, 0.2), `${u}, ${v}`).toBeLessThan(-0.15) }
    expect(M.SQUARE.columns.length).toBe(3); expect(M.STREET.columns.length).toBe(2)
  })
  it('have a head in a winged hat under every arched window', () => { const heads = named('mercurio'); expect(heads.length).toBe(5); for (const f of heads) { expect(f.y - FOOT).toBeGreaterThan(15.3); expect(f.y - FOOT).toBeLessThan(16.5) } for (const [look, { axes }] of rows) for (const u of axes) { expect(look.see(u + 0.45, 17.1, 0.1), `${u}`).toBeLessThan(-0.15); expect(look.see(u + 0.78, 17.5, 0.2), `${u}`).toBeGreaterThan(-0.05) } })
  it('have an attic with windows in pairs, a deep cornice and a parapet with points', () => {
    for (const [look, { axes, columns, b }] of rows) { for (const u of axes) for (const e of [-1, 1]) expect(look.see(u + e * M.PAIR, 20.2, 0.05), `${u}`).toBeLessThan(-0.15); for (let u = 0.6; u < b - 0.3; u += 0.5) expect(look.see(u, M.CORNICE[1] - 0.06, 2), `${u}`).toBeGreaterThan(0.6); for (const u of columns) expect(widest(look, u, 24.4, 2), `${u}`).toBeGreaterThan(-0.5) }
  })
  it('have shops with invented names', () => { const taken = [...PRENSA, ...ALLENDE, ...NAMES.flat().map(([n]) => n)]; expect(new Set(M.SHOPS).size).toBe(M.SHOPS.length); for (const n of M.SHOPS) expect(taken).not.toContain(n); expect(M.SHOPS.length).toBeGreaterThan(4) })
})
describe('its corner', () => {
  it('has two great columns with shorter ones on them', () => { for (const e of [-1, 1]) { for (const v of [11, 14, 17]) expect(widest(corner, deg(e * M.LEAN), v), `${e}, ${v}`).toBeGreaterThan(0.55); expect(widest(corner, deg(e * M.LEAN), 19.6), `${e}`).toBeGreaterThan(0.45) } })
  it('has one window through three storeys between them, closed by an arch', () => { for (const v of [9.8, 11, 14, 16.5, 17.3]) expect(corner.see(0.3, v, 0.2), `${v}`).toBeLessThan(-0.3); expect(corner.see(1.05, 17.85, 0.2)).toBeGreaterThan(-0.25); for (const v of [12.1, 15.2]) expect(corner.see(0.3, v, 0.3)).toBeGreaterThan(-0.45) })
  it('has a shield between two seated figures in a deep recess over it', () => { expect([named('genius_a').length, named('genius_b').length, named('escut').length]).toEqual([1, 1, 1]); expect(corner.see(deg(20), 19.4, -0.1)).toBeLessThan(-0.6); for (const f of [...named('genius_a'), ...named('escut')]) { expect(f.y - FOOT).toBeGreaterThan(18); expect(f.y - FOOT).toBeLessThan(21) } })
})
describe('its round temple', () => {
  const all = measured(s, axis, FOOT), wide = (v: number, half = 0.12) => near(all, 0, 0, 5).filter((p) => Math.abs(p[1] - v) < half).reduce((m, p) => Math.max(m, Math.hypot(p[0], p[2])), 0)
  it('stands over the corner on ten columns with windows between', () => {
    for (let k = 0; k < 10; k++) { const a = ((36 * k + 18) * Math.PI) / 180, at = all.filter((p) => p[1] > 24.6 && p[1] < 26.8 && Math.hypot(p[0] - Math.sin(a) * M.RING, p[2] - Math.cos(a) * M.RING) < 0.25); expect(at.length, `${k}`).toBeGreaterThan(6) }
    for (const k of [-1, 0, 1]) expect(corner.see(deg(36 * k), 25.5, 0), `${k}`).toBeLessThan(-0.5)
  })
  it('has a cornice, a parapet with points, a roof of slate that narrows to a bowl, a ring and a dark lid', () => { expect(wide(28.5)).toBeGreaterThan(3); expect(wide(33.2)).toBeLessThan(1.6); expect(wide(34.8)).toBeGreaterThan(1.8); expect(highest(near(all, 0, 0, 4))).toBeCloseTo(36.8, 0); expect(over(s, all, 0, 0)).toBeGreaterThan(36) })
})
describe('the rest of it', () => {
  it('is covered, and closed towards the lower house beside it', () => {
    const all = measured(s, { x: 0, z: 0, turn: 0 }, FOOT); for (let x = 183.5; x < 197; x += 0.7) for (let z = 181.5; z < 197.5; z += 0.7) if (within(CUT.meneses, x, z) > 0.35) expect(over(s, all, x, z), `${x}, ${z}`).toBeGreaterThan(22)
    const end = facing(s, { from: [183.99, 197.58], turn: 0 }, FOOT); for (let u = 0.2; u < 5; u += 0.5) for (let v = 0.5; v < 22; v += 0.9) expect(end.see(u, v, 0.6), `${u}, ${v}`).toBeGreaterThan(-0.3)
  })
  it('is made of numbers, and of no more faces than the PC can bear', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(110_000) })
})
