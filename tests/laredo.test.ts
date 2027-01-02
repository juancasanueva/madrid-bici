import { describe, expect, it } from 'vitest'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { laredo } from '../src/city/laredo'
import { HIGHER, LOWER } from '../src/city/laredo/gracia'
import { CUT, GRACIA, TOWER, UPPER, VIA } from '../src/city/laredo/places'
import * as P from '../src/city/laredo/plan'
import { AXES, COLUMNS, PAIRS, ROUND } from '../src/city/laredo/tower'
import { FAR, GALLERY, NEAR, PORTAL, STEP } from '../src/city/laredo/via'
import { Shape } from '../src/city/shape'
import { turned } from '../src/city/thing'
import { about } from '../src/city/wound'
import { facing, highest, measured, near, over } from './solid'
import { ground, land } from './town'

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), s = new Shape(); laredo.build(s, lies)
const via = facing(s, VIA, 0), tower = facing(s, TOWER, 0), gracia = facing(s, GRACIA, 0), upper = facing(s, UPPER, 0), figures = laredo.figures!(lies), named = (name: string) => figures.filter((f) => f.name === name)
const all = measured(s, { x: 0, z: 0, turn: 0 }, 0), at = (d: number) => (d * Math.PI * TOWER.r) / 180, spot = (front: typeof VIA, u: number, w: number) => turned({ x: front.from[0], z: front.from[1], turn: front.turn }, u, w)
const long = [[via, VIA, 'Gran Vía'], [gracia, GRACIA, 'Gracia'], [upper, UPPER, 'Gracia, upper part']] as const

describe('the fronts of Gran Vía 1', () => {
  it('are whole walls from the pavement to the cornice, round the tower', () => {
    for (const [look, front, name] of long) for (let u = 0.12; u < front.long - 0.05; u += 0.29) for (let v = 12.6; v < 32.4; v += 0.37) expect(look.see(u, v, 2.5), `${name} ${u}, ${v}`).toBeGreaterThan(-1.6)
    for (let u = at(-112); u < at(106); u += 0.29) for (let v = 10.4; v < 33; v += 0.37) expect(tower.see(u, v, 2.5), `tower ${u}, ${v}`).toBeGreaterThan(-0.9)
  })
  it('go down to the pavement', () => {
    for (const [look, front, name] of long) for (let u = 0.3; u < front.long; u += 0.6) expect(look.see(u, lies(...spot(front, u, 0.5)) + 0.07, 1), `${name} ${u}`).toBeGreaterThan(-0.9)
    for (let u = at(-110); u < at(104); u += 0.6) { const [x, z] = about(TOWER, u, 0.5); expect(tower.see(u, lies(x, z) + 0.07, 1), `tower ${u}`).toBeGreaterThan(-0.9) }
  })
  it('stand one step higher up the street than beside the tower', () => {
    for (const [a, v] of [[NEAR.bays[0], 0], [FAR.bays[0], P.UP]] as const) { expect(via.see(a, P.LEDGE[1] - 0.1 + v, 3), `${a}`).toBeGreaterThan(0.9); expect(via.see(a, P.LEDGE[1] + v + 2, 3), `${a}`).toBeLessThan(0.3) }
  })
  it('have two arched windows and two square ones over one another on every axis', () => {
    for (const [look, axes, up, name] of [[via, [...NEAR.bays, ...NEAR.axes], 0, 'Gran Vía'], [gracia, [...LOWER.bays, ...LOWER.axes], 0, 'Gracia'], [upper, [...HIGHER.bays, ...HIGHER.axes], P.UP, 'upper'], [tower, AXES.map(at), 0, 'tower']] as const) for (const c of axes) for (const v of [20, 24, 27.6, 30.9]) expect(look.see(c + 0.25, v + up, 0), `${name} ${c}, ${v}`).toBeLessThan(-0.1)
  })
})
describe('its tower', () => {
  it('has eight columns with cloth about them, under slabs that carry bows', () => {
    expect(COLUMNS.length).toBe(8); for (const u of COLUMNS) { expect(tower.see(u, 22, 2), `${u}`).toBeGreaterThan(0.6); expect(tower.see(u, 24.3, 2), `${u}`).toBeGreaterThan(0.7) } for (const a of AXES) { expect(tower.see(at(a), 25.2, 2), `${a}`).toBeLessThan(0.3); expect(tower.see(at(a), 25.9, 2), `${a}`).toBeGreaterThan(0.6) }
    const bays = NEAR.bays.length + FAR.bays.length + LOWER.bays.length + HIGHER.bays.length; expect(named('faja').length).toBe(8 + 2 * bays)
  })
  it('has a rail of stone over the shops and one of iron under the gables, all the way round', () => { for (let u = at(-105); u < at(98); u += 0.5) { expect(tower.see(u, P.LEDGE[1] - 0.1, 3), `${u}`).toBeGreaterThan(1.3); expect(tower.see(u, P.RAIL - 0.06, 3), `${u}`).toBeGreaterThan(1.1); expect(tower.see(u, P.SLAB[1] - 0.1, 3), `${u}`).toBeGreaterThan(1.3) } })
  it('has pictures of small stones under its round gables', () => { for (const a of AXES) { expect(tower.see(at(a) + 0.2, 32.9, 1), `${a}`).toBeLessThan(-0.1); expect(tower.see(at(a), P.GABLE.v + 1.5, 2), `${a}`).toBeGreaterThan(0) } })
  it('carries two round temples, the small one on the great one', () => {
    for (const p of ROUND) for (const e of [-7.4, 7.4]) { const [x, z] = about(TOWER, at(p + e), 3.9 - TOWER.r); expect(highest(near(all, x, z, 0.3).filter(([, y]) => y < 39)), `${p}`).toBeGreaterThan(37.5) }
    for (const d of [-81, -27, 27, 81]) expect(tower.see(at(d), 38, 1), `${d}`).toBeLessThan(-2); for (const d of [-90, -45, 0, 45, 90]) expect(tower.see(at(d), 44, 1), `${d}`).toBeLessThan(-3)
    expect(over(s, all, TOWER.x, TOWER.z)).toBeCloseTo(48, 0); expect(PAIRS.length * 2 + 2).toBe(COLUMNS.length)
  })
})
describe('its long front', () => {
  it('has a bay over the door on slanting struts, from the first floor to the roof', () => { for (const v of [19, 22.6, 26.2, 30.2, 33]) expect(via.see(PORTAL.c, v, 3), `${v}`).toBeGreaterThan(1.5); expect(via.see(PORTAL.c - 1, 15, 3)).toBeLessThan(0.5); expect(via.see(PORTAL.c - 0.1, 12.5, 1)).toBeLessThan(-0.2) })
  it('has an open gallery under the roof, its wall back behind slender columns', () => { const [a, b] = GALLERY.u; let open = 0, n = 0; for (let u = a + 0.3; u < b - 0.2; u += 0.3) { n++; if (via.see(u, 32.3, 2) < -1) open++ } expect(open / n).toBeGreaterThan(0.75); for (const u of GALLERY.columns) expect(via.see(u, 32, 2), `${u}`).toBeGreaterThan(0.2) })
  it('has children over its windows, on the cornice and under the balconies, and nobody real on its boards', () => { expect(named('amores').length).toBeGreaterThan(20); expect(named('corro').length).toBeGreaterThan(10); expect(named('telamon').length).toBeGreaterThan(8) })
  it('has a woman over the door and another in the shrine on the roof', () => { for (const [name, v] of [['muse_b', 15.45], ['muse_c', 35.56]] as const) { const [one] = named(name); expect(one.y).toBeCloseTo(v, 1); const [x, z] = spot(VIA, PORTAL.c, 0.5); expect(Math.hypot(one.x - x, one.z - z)).toBeLessThan(1) } })
})
describe('its roofs', () => {
  it('have two turrets of slate, the one over the door higher', () => { const tops = [STEP - 10.3, PORTAL.c].map((u) => highest(near(all, ...spot(VIA, u, -1.5), 2).filter(([, y]) => y > 36))); expect(tops[1]).toBeGreaterThan(tops[0] + 2); expect(tops[1]).toBeCloseTo(41.9, 0) })
  it('cover it wherever it stands', () => { let n = 0; for (let x = 346; x < 409; x += 0.9) for (let z = -126; z < -96; z += 0.9) if (within(CUT, x, z) > 0.4) { n++; expect(over(s, all, x, z), `${x}, ${z}`).toBeGreaterThan(30) } expect(n).toBeGreaterThan(500) })
  it('are made of numbers, and the house of no more faces than the PC can bear', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(140_000) })
})
