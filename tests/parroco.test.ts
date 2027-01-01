import { describe, expect, it } from 'vitest'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { parroco } from '../src/city/granvia'
import * as P from '../src/city/granvia/parroco/plan'
import { BAY, CUT, FRONT, LAST, LOW, SIDE } from '../src/city/granvia/places'
import { Shape } from '../src/city/shape'
import { turned } from '../src/city/thing'
import { facing, highest, measured, near, over } from './solid'
import { ground, land } from './town'

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), base = LOW.parroco, s = new Shape(); parroco.build(s, lies)
const corner = facing(s, BAY, base), fronts = [[facing(s, FRONT, base), FRONT, P.CALLE, 'Alcalá'], [facing(s, SIDE, base), SIDE, P.VALDEIGLESIAS, 'Marqués']] as const, all = measured(s, { x: 0, z: 0, turn: 0 }, base), axis = { x: BAY.x, z: BAY.z, turn: BAY.turn }, spot = (front: typeof FRONT, u: number, w: number) => turned({ x: front.from[0], z: front.from[1], turn: front.turn }, u, w)

describe("the fronts of the priest's house", () => {
  it('are whole walls from the pavement to the cornice, round the corner and up to the church', () => {
    for (const [look, , f, name] of fronts) for (let u = 0.1; u < f.long - 0.05; u += 0.29) for (let v = 0.5; v < 19.9; v += 0.37) expect(look.see(u, v, 2.5), `${name} ${u}, ${v}`).toBeGreaterThan(-0.9)
    for (let u = -3; u < 3.02; u += 0.2) for (let v = 0.5; v < 16.8; v += 0.37) expect(corner.see(u, v, 2.5), `corner ${u}, ${v}`).toBeGreaterThan(-1.5)
    const last = facing(s, LAST, base); for (let u = 0.1; u < 1.05; u += 0.2) for (let v = -0.4; v < 19.9; v += 0.37) expect(last.see(u, v, 2), `last ${u}, ${v}`).toBeGreaterThan(-0.3)
  })
  it('go down to the pavement', () => { for (const [look, front, f, name] of fronts) for (let u = 0.2; u < f.long; u += 0.4) expect(look.see(u, lies(...spot(front, u, 0.5)) - base + 0.07, 1), `${name} ${u}`).toBeGreaterThan(-0.9); for (let u = -2.98; u < 3.02; u += 0.3) { const [x, z] = turned(axis, u, 4); expect(corner.see(u, lies(x, z) - base + 0.07, 1), `corner ${u}`).toBeGreaterThan(-1.5) } })
  it('leave no slit at the corner, from whichever side one looks', () => {
    for (const [a, b, from] of [[[458, -95], [471.7, -111.5], -1.4], [[462, -110], [471.9, -110.6], -1.4], [[478, -92], [475.4, -107.1], -1.4], [[486, -96], [475.5, -107], 0]] as const) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), look = facing(s, { from: [b[0], b[1]], turn: Math.atan2(-(b[0] - a[0]) / l, (b[1] - a[1]) / l) + Math.PI }, base); for (let u: number = from; u < 1.4; u += 0.07) for (const v of [1.5, 4.5, 6.6, 9, 12, 14.5, 16]) expect(look.see(u, v), `${a} ${u}, ${v}`).toBeGreaterThan(-5) }
  })
  it('have three rows of windows over the small ones of the mezzanine', () => { for (const [look, , { axes }, name] of fronts) for (const x of axes) for (const [v0, v1] of [P.MEZZANINE, P.FIRST, P.SECOND, P.THIRD]) expect(look.see(x + 0.25, v0 + (v1 - v0) * 0.62, 0), `${name} ${x}, ${v0}`).toBeLessThan(-0.15) })
  it('have a shop under a low arch in every axis, each of another name', () => { for (const [look, , { shops }, name] of fronts) for (const { u } of shops) { expect(look.see(u + 0.3, 2.2, 1), `${name} ${u}`).toBeLessThan(-0.3); expect(look.see(u, 4.5, 1), `${name} ${u}`).toBeGreaterThan(0.1) } const names = fronts.flatMap(([, , { shops }]) => shops.map((x) => x.name)); expect(new Set(names).size).toBe(names.length) })
  it('have a long balcony on brackets before the windows of the first floor', () => { for (const [look, , { axes, balcony: [a, b] }, name] of fronts) { for (let u = a + 0.1; u < b; u += 0.5) expect(look.see(u, 8.2, 2), `${name} ${u}`).toBeGreaterThan(0.6); for (const x of axes) for (const e of [-1.14, 1.14]) expect(look.see(x + e, 7.7, 2), `${name} ${x}`).toBeGreaterThan(0.3) } })
  it('have a bow beside the corner, on a shell, with a stone rail on it', () => { for (const [look, , { bow }, name] of fronts) { for (const v of [8.2, 12, 14.95, 16.1]) expect(look.see(bow + (v > 14 && v < 15 ? 1 : 0), v, 2), `${name} ${v}`).toBeGreaterThan(v === 14.95 ? 0.25 : 0.55); expect(look.see(bow + 0.5, 7.6, 2), name).toBeGreaterThan(0.1); expect(look.see(bow + 0.5, 7.6, 2), name).toBeLessThan(0.7); expect(look.see(bow, 17.9, 2), name).toBeGreaterThan(0.6); expect(look.see(bow + 0.2, 10.4, 2), name).toBeLessThan(0.45) } })
})
describe('its corner', () => {
  const flat = facing(s, { from: turned(axis, 0, P.FLAT.w), turn: BAY.turn }, base)
  it('has a door in the street, set back under the bay', () => { expect(flat.see(0.5, 2, 1)).toBeLessThan(-1.2); expect(flat.see(1.4, 3.9, 1)).toBeGreaterThan(-0.95); expect(flat.see(0, 8.2, 1)).toBeGreaterThan(0.1) })
  it('has a great arched window with a stone rail, narrow ones at either side on two floors', () => { expect(flat.see(0.25, 10.5, 1)).toBeLessThan(-0.2); expect(flat.see(0, 8.9, 1)).toBeGreaterThan(0); for (const e of [-1, 1]) for (const v of [10.9, 14.4]) expect(corner.see(e * 2.1 + 0.15, v, 0.3), `${e}, ${v}`).toBeLessThan(-0.15) })
  it('has a gable before the upper window, a shield on it and an urn', () => { expect(flat.see(0.5, 13.6, 1)).toBeGreaterThan(0.1); const figures = parroco.figures!(lies), [x, z] = turned(axis, 0, P.FLAT.w + 0.2); expect(figures.filter((f) => f.name === 'cartela' && Math.hypot(f.x - x, f.z - z) < 0.1).length).toBe(1); expect(flat.see(0, 15, 1)).toBeGreaterThan(0.1) })
  it('carries a turret, flat before and round behind, higher than all else', () => { const front = facing(s, { from: turned(axis, 0, P.TURRET.front), turn: BAY.turn }, base); for (const u of [-1, -0.9, 0.9, 1]) expect(front.see(u, 23.2, 0.5), `${u}`).toBeGreaterThan(-0.01); expect(front.see(0.1, 22.3, 0.5)).toBeLessThan(-0.2); const [x, z] = turned(axis, 0, P.TURRET.w); expect(over(s, all, x, z)).toBeCloseTo(P.TURRET.cornice[1], 1); expect(highest(near(all, x, z, 3))).toBeGreaterThan(27) })
})
describe('its roofs', () => {
  it('have little houses with urns on the rail over the ends of both fronts and beside the bows', () => { for (const [, front, { pins }, name] of fronts) for (const u of pins) { const [x, z] = spot(front, u, 0.14); expect(highest(near(all, x, z, 0.25)), `${name} ${u}`).toBeGreaterThan(24.4) } })
  it('cover it wherever it stands', () => { let n = 0; for (let x = 468; x < 492; x += 0.55) for (let z = -131; z < -100; z += 0.55) if (within(CUT.parroco, x, z) > 0.25) { n++; expect(over(s, all, x, z), `${x}, ${z}`).toBeGreaterThan(16.5) } expect(n).toBeGreaterThan(300) })
  it('are made of numbers, and the house of no more faces than the PC can bear', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(140_000) })
})
