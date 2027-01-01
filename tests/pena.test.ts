import { describe, expect, it } from 'vitest'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { pena } from '../src/city/granvia'
import * as P from '../src/city/granvia/pena/plan'
import { CORNER, CUT, LOW, MARQUES, VIA } from '../src/city/granvia/places'
import { Shape } from '../src/city/shape'
import { turned } from '../src/city/thing'
import { about } from '../src/city/wound'
import { facing, highest, measured, near, over } from './solid'
import { ground, land } from './town'

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), base = LOW.pena, s = new Shape(); pena.build(s, lies)
const corner = facing(s, CORNER, base), fronts = [[facing(s, VIA, base), VIA, P.GRAN_VIA, 'Gran Vía'], [facing(s, MARQUES, base), MARQUES, P.SIDE, 'Marqués']] as const, figures = pena.figures!(lies), named = (name: string) => figures.filter((f) => f.name === name)
const rows = [P.FIRST, P.SECOND, P.THIRD, P.FOURTH] as const, all = measured(s, { x: 0, z: 0, turn: 0 }, base), spot = (front: typeof VIA, u: number, w: number) => turned({ x: front.from[0], z: front.from[1], turn: front.turn }, u, w)

describe('the fronts of La Gran Peña', () => {
  it('are whole walls from the pavement to the cornice, round the corner', () => {
    for (const [look, , f, name] of fronts) for (let u = 0.12; u < f.long - 0.05; u += 0.29) for (let v = 0.5; v < 25.2; v += 0.37) expect(look.see(u, v, 2.5), `${name} ${u}, ${v}`).toBeGreaterThan(-0.9)
    for (let u = -9.7; u < 9.75; u += 0.29) for (let v = 0.5; v < 25.2; v += 0.37) expect(corner.see(u, v, 2.5), `corner ${u}, ${v}`).toBeGreaterThan(-0.9)
  })
  it('go down to the pavement', () => { for (const [look, front, f, name] of fronts) for (let u = 0.2; u < f.long; u += 0.6) expect(look.see(u, lies(...spot(front, u, 0.5)) - base + 0.07, 1), `${name} ${u}`).toBeGreaterThan(-0.9); for (let u = -9.6; u < 9.7; u += 0.6) { const [x, z] = about(CORNER, u, 0.5); expect(corner.see(u, lies(x, z) - base + 0.07, 1), `corner ${u}`).toBeGreaterThan(-0.9) } })
  it('leave no slit where the round corner meets them, from whichever side one looks', () => {
    for (const [a, b] of [[[438, -92], [449.3, -116.4]], [[470, -146], [459.9, -125.1]], [[425, -100], [449.2, -116.5]]] as const) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), look = facing(s, { from: [b[0], b[1]], turn: Math.atan2(-(b[0] - a[0]) / l, (b[1] - a[1]) / l) + Math.PI }, base); for (let u = -1.2; u < 1.2; u += 0.07) for (const v of [3, 8, 12.3, 16, 20]) expect(look.see(u, v), `${a} ${u}, ${v}`).toBeGreaterThan(-6) }
  })
  it('have four rows of windows over one another, four to a front and five round the corner', () => {
    for (const [look, , { axes }, name] of fronts) for (const x of axes) for (const [v0, v1] of rows) expect(look.see(x + 0.3, v1 - 0.4, 0), `${name} ${x}, ${v0}`).toBeLessThan(-0.15); for (const x of P.ROUND) for (const [v0, v1] of rows) expect(corner.see(x + 0.3, v1 - 0.4, 0), `corner ${x}, ${v0}`).toBeLessThan(-0.15)
  })
  it('have a glazed storey that lies forward over the street, on a ledge over consoles', () => {
    for (const [look, , { axes }, name] of fronts) { for (const x of axes) { expect(look.see(x + 0.2, 7.5, 2), `${name} ${x}`).toBeGreaterThan(0.4); expect(look.see(x + 0.2, 7.5, 2), `${name} ${x}`).toBeLessThan(0.9) } for (const g of P.gaps(axes)) { expect(look.see(g, 8, 2), `${name} ${g}`).toBeGreaterThan(0.85); expect(look.see(g, 5.2, 2), `${name} ${g}`).toBeGreaterThan(0.8) } for (const x of axes) expect(look.see(x, 6, 2)).toBeGreaterThan(1.1) }
    for (const x of P.ROUND) { expect(corner.see(x + 0.2, 7.5, 2)).toBeGreaterThan(0.4); expect(corner.see(x, 6, 2)).toBeGreaterThan(1.1) }
  })
  it('have stone rails in the windows of the street', () => { for (const [look, , { axes }, name] of fronts) for (const x of axes) { expect(look.see(x, 2.2, 1), `${name} ${x}`).toBeGreaterThan(-0.1); expect(look.see(x + 0.15, 3.4, 1), `${name} ${x}`).toBeLessThan(-0.2) } })
  it('have one long balcony, and under every window of the third row one of its own', () => { for (const [look, , { axes }, name] of fronts) { for (let u = axes[0] - 1; u < axes[3] + 1; u += 0.5) expect(look.see(u, 14.7, 2), `${name} ${u}`).toBeGreaterThan(0.7); for (const x of axes) expect(look.see(x, 18.4, 2), `${name} ${x}`).toBeGreaterThan(0.6); for (const g of P.gaps(axes).slice(1, 4)) expect(look.see(g, 18.4, 2), `${name} ${g}`).toBeLessThan(0.1) } for (const x of P.ROUND) expect(corner.see(x, 18.4, 2)).toBeGreaterThan(0.6) })
  it('have pavilions with two tall pillars with heads of leaves, and a tower with two arches on each', () => {
    expect(named('capitel').length).toBe(8)
    for (const [look, , { towers }, name] of fronts) for (const c of towers) { for (const e of [-1.84, 1.84]) for (const v of [13.5, 16.5, 19.5]) expect(look.see(c + e, v, 2), `${name} ${c}, ${v}`).toBeGreaterThan(P.PROUD); for (const v of [13, 17, 20.5]) expect(look.see(c + 0.25, v, 2), `${name} ${c}, ${v}`).toBeLessThan(0.35); for (const e of [-0.8, 0.8]) expect(look.see(c + e + 0.2, 27.6, 1), `${name} ${c}`).toBeLessThan(-0.1); expect(look.see(c, 27.6, 1), `${name} ${c}`).toBeGreaterThan(0.05) }
  })
})
describe('its roofs', () => {
  it('have four towers of one height, higher than the round storey between them', () => { for (const [, front, { towers }, name] of fronts) for (const c of towers) { const [x, z] = spot(front, c, -2.5); expect(over(s, all, x, z), `${name} ${c}`).toBeCloseTo(P.TOP[1], 0) } expect(over(s, all, 453.3, -121.9)).toBeGreaterThan(30); expect(over(s, all, 453.3, -121.9)).toBeLessThan(P.TOP[1]) })
  it('have the shield of the club over the middle of the corner, trees and umbrellas on the terrace', () => { const shield = named('cartela').filter((f) => f.y - base > 25); expect(shield.length).toBe(1); const [x, z] = about(CORNER, 0, 0.4); expect(Math.hypot(shield[0].x - x, shield[0].z - z)).toBeLessThan(0.1); for (const u of [-3.1, 3.1, 7.1]) { const [a, b] = about(CORNER, u, -0.55); expect(highest(near(all, a, b, 0.3)), `${u}`).toBeGreaterThan(27.5) } })
  it('cover it wherever it stands', () => { let n = 0; for (let x = 426; x < 461; x += 0.9) for (let z = -149; z < -114; z += 0.9) if (within(CUT.pena, x, z) > 0.4) { n++; expect(over(s, all, x, z), `${x}, ${z}`).toBeGreaterThan(20) } expect(n).toBeGreaterThan(250) })
  it('are made of numbers, and the house of no more faces than the PC can bear', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(140_000) })
})
