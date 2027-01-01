import { describe, expect, it } from 'vitest'
import { banked, hispano } from '../src/city/canalejas'
import * as H from '../src/city/canalejas/hispano/plan'
import { BASE, BOW, CUT, JERONIMO, SEVILLA } from '../src/city/canalejas/places'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { about } from '../src/city/wound'
import { facing, highest, measured, near, over } from './solid'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), s = new Shape(); hispano.build(s, lies)
const west = facing(s, JERONIMO, BASE), bow = facing(s, BOW, BASE), east = facing(s, SEVILLA, BASE), figures = hispano.figures!(lies), map = measured(s, { x: 0, z: 0, turn: 0 }, BASE)
const rows = [[west, H.WEST, 'west'], [bow, H.SQUARE, 'square'], [east, H.EAST, 'east']] as const, named = (...names: string[]) => figures.filter((f) => names.includes(f.name)), high = (f: { y: number }) => f.y - BASE
type Look = typeof west
/** The farthest out, or the deepest, that anything stands about a place on a wall. */
const out = (look: Look, u: number, v: number, reach = 1.5) => Math.max(...Array.from({ length: 24 }, (_, i) => look.see(u - 0.12 + i * 0.01, v, reach))), deep = (look: Look, u: number, v: number) => Math.min(...Array.from({ length: 30 }, (_, i) => look.see(u - 0.3 + i * 0.02, v, 0.3)))
const spot = (u: number, w: number): Spot => { const [x, z] = about(BOW, u, w); return [x, z] }

describe('the three fronts of the Banco Hispano Americano', () => {
  it('are whole walls from the pavement to the parapet', () => { for (const [look, row, name] of rows) for (let u = row.a + 0.12; u < row.b - 0.1; u += 0.29) for (let v = 0.95; v < H.PARAPET[0]; v += 0.37) expect(look.see(u, v, 2.4), `${name} ${u}, ${v}`).toBeGreaterThan(-1) })
  it('go down to the pavement, which falls by two metres', () => { for (let u = H.SQUARE.a + 0.2; u < H.SQUARE.b; u += 0.6) expect(bow.see(u, lies(...spot(u, 0.5)) - BASE + 0.07, 1), `${u}`).toBeGreaterThan(-1); for (const [look, front, row] of [[west, JERONIMO, H.WEST], [east, SEVILLA, H.EAST]] as const) for (let u = row.a + 0.2; u < row.b; u += 0.6) { const [x, z] = [front.from[0] + Math.cos(front.turn) * u - Math.sin(front.turn) * 0.5, front.from[1] + Math.sin(front.turn) * u + Math.cos(front.turn) * 0.5]; expect(look.see(u, lies(x, z) - BASE + 0.07, 1), `${u}`).toBeGreaterThan(-1) } })
  it('have a window over the other in every bay, five rows of them', () => {
    expect([H.WEST.axes.length, H.SQUARE.axes.length, H.EAST.axes.length]).toEqual([8, 6, 4])
    for (const [look, { axes }, name] of rows) for (const u of axes) { for (const v of [3, 7.6, 12.6, 16.7]) expect(deep(look, u, v), `${name} ${u}, ${v}`).toBeLessThan(-0.2); expect(deep(look, u + 0.05, 20.8), `${name} ${u}`).toBeLessThan(-0.15) }
  })
  it('have bars of iron before the windows in the street, and a bowl for a light on every pier', () => { for (const [look, { axes, piers }, name] of rows) { for (const u of axes) expect(out(look, u, 3.2, 0.12), `${name} ${u}`).toBeGreaterThan(name === 'east' && u === H.EAST.doors[0] ? -0.35 : -0.15); for (const { u } of piers) expect(out(look, u, 3.72), `${name} ${u}`).toBeGreaterThan(0.45) } })
  it('have vases on consoles before the piers of the first floor', () => { for (const [look, { piers }, name] of rows) for (const { u } of piers) { expect(out(look, u, 6), `${name} ${u}`).toBeGreaterThan(0.5); expect(out(look, u, 6.85), `${name} ${u}`).toBeGreaterThan(0.5); expect(out(look, u, 7.8), `${name} ${u}`).toBeLessThan(0.4) } })
  it('have a long balcony, and a small one under every window over it', () => {
    for (const [look, { a, b, axes }, name] of rows) { for (let u = a + 0.3; u < b - 0.2; u += 0.5) { expect(look.see(u, H.LEDGE[1] - 0.06, 2), `${name} ${u}`).toBeGreaterThan(0.6); expect(look.see(u, H.RAIL - 0.05, 2), `${name} ${u}`).toBeGreaterThan(0.3); expect(look.see(u, H.CORNICE[1] - 0.06, 2), `${name} ${u}`).toBeGreaterThan(0.5) } for (const u of axes) expect(out(look, u, H.BOX[0] - 0.05), `${name} ${u}`).toBeGreaterThan(0.3) }
  })
  it('have flat pillars with heads of leaves through two storeys', () => { for (const [look, { pillars }, name] of rows) for (const [u] of pillars) for (const v of [12, 14, 16.5]) expect(out(look, u, v), `${name} ${u}, ${v}`).toBeGreaterThan(0.08); expect(named('capitel').length).toBe(H.WEST.pillars.length + H.SQUARE.pillars.length + H.EAST.pillars.length + 4); expect(named('corinth').length).toBe(2) })
  it('end in points over the parapet, and in a crest over every pavilion', () => {
    for (const [look, { pillars }, name] of rows) expect(pillars.filter(([u]) => out(look, u, 24.2, 2) > -0.6).length, name).toBeGreaterThan(3)
    const crests = named('blason'); expect(crests.length).toBe(4); for (const f of crests) { expect(high(f)).toBeGreaterThan(22.5); expect(high(f)).toBeLessThan(25) }
  })
  it('meet at two corners without a gap between their ledges', () => { for (const [[x, z], [p, q]] of [[[149.9, 156.64], [0.42, 0.7]], [[169.96, 140.49], [0.53, 0.75]]] as const) { const l = Math.hypot(p, q); for (const d of [0.1, 0.3, 0.5, 0.62]) expect(over(s, map, x + (p / l) * d, z + (q / l) * d), `${x} ${d}`).toBeGreaterThan(H.CORNICE[1] - 0.1) } })
})
describe('its middle', () => {
  it('has a door as high as the street floor behind a gate of iron', () => { for (const v of [0.6, 2, 3.5, 5]) { expect(deep(bow, 0.3, v), `${v}`).toBeLessThan(-0.35); expect(out(bow, 0.3, v, 0), `${v}`).toBeGreaterThan(-0.45) } expect(bow.see(0, 5.95, 1)).toBeGreaterThan(0.02); expect(bow.see(1.2, 5.8, 0.3)).toBeGreaterThan(-0.05) })
  it('has a garlanded head over it, calculation in the niche on the left and economy on the right', () => {
    const [head] = named('flora'), [left] = named('calculo'), [right] = named('economia'); expect([named('flora').length, named('calculo').length, named('economia').length]).toEqual([1, 1, 1]); expect(Math.hypot(head.x - spot(0, 0.1)[0], head.z - spot(0, 0.1)[1])).toBeLessThan(0.3)
    for (const [f, u] of [[left, -2.72], [right, 2.72]] as const) { expect(Math.hypot(f.x - spot(u, 0.1)[0], f.z - spot(u, 0.1)[1])).toBeLessThan(0.3); expect(high(f)).toBeCloseTo(5.8, 0); expect(bow.see(u + 0.1, 7, 0), `${u}`).toBeLessThan(-0.2); expect(out(bow, u, 5.2), `${u}`).toBeGreaterThan(0.6) }
  })
  it('has a column through two storeys over each of them, and an arched top over the crest', () => { for (const u of [-2.72, 2.72]) for (const v of [12, 14, 16.5]) expect(out(bow, u, v), `${u}, ${v}`).toBeGreaterThan(0.35); const top = near(measured(s, { x: spot(0, 0)[0], z: spot(0, 0)[1], turn: BOW.turn }, BASE), 0, 0, 1.5); expect(highest(top)).toBeGreaterThan(25.5); expect(highest(top)).toBeLessThan(26.5) })
})
describe('the lanterns before its door', () => {
  it('stand on the pavement to both sides, clear of the walls and of the lamps of the street, three lights each', () => {
    expect(banked.posts.length).toBe(2); expect(banked.halos!.length).toBe(6)
    for (const { x, z } of banked.posts) { expect(field.road(x, z)).toBeLessThan(-1); expect(field.wall(x, z)).toBeGreaterThan(3); for (const [p, q] of town.lamps) expect(Math.hypot(p - x, q - z)).toBeGreaterThan(4) }
    const t = new Shape(); banked.build(t, lies); const base = banked.posts.map(({ x, z }) => lies(x, z)); expect(t.pos.every(Number.isFinite)).toBe(true); expect(t.pos.reduce((m, v, i) => (i % 3 === 1 ? Math.max(m, v) : m), 0) - Math.max(...base)).toBeGreaterThan(5)
  })
})
describe('the rest of it', () => {
  it('is covered, and closed towards the houses beside it', () => {
    for (let x = 119; x < 179; x += 0.9) for (let z = 120.5; z < 157; z += 0.9) if (within(CUT.hispano, x, z) > 0.35) expect(over(s, map, x, z), `${x}, ${z}`).toBeGreaterThan(22)
    for (const [from, to] of [[[178.73, 125.68], [169.99, 120.89]], [[119.62, 148.62], [119.19, 154.22]]] as const) { const end = facing(s, { from: [...from], turn: Math.atan2(to[1] - from[1], to[0] - from[0]) }, BASE), long = Math.hypot(to[0] - from[0], to[1] - from[1]); for (let u = 0.3; u < long - 0.2; u += 0.5) for (let v = 0.5; v < 22; v += 0.9) expect(end.see(u, v, 0.6), `${u}, ${v}`).toBeGreaterThan(-0.3) }
  })
  it('is made of numbers, and of no more faces than the PC can bear', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(140_000) })
})
