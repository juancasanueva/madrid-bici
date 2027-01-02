import { describe, expect, it } from 'vitest'
import { correos, europe } from '../src/city/correos'
import { LANE, REAR, SQUARE, STREET, type Row } from '../src/city/correos/fronts'
import { BRACKETS, DOOR, GABLE, POLES, THREE } from '../src/city/correos/middle'
import { AXIS, BACK, BACKWARD, BASE, BENDS, CAGE, CARRETAS, CORREO, COURT, CUT, MIDDLE, SHAFT, SOL, WING } from '../src/city/correos/places'
import { CORNICE, FLOOR, GROUND, LITTLE, MAIN, PARAPET, STRING } from '../src/city/correos/plan'
import { EAVES, RIDGE } from '../src/city/correos/roofs'
import { DIAL, SHAFT_SIDES } from '../src/city/correos/tower'
import { before } from '../src/city/canalejas/plan'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { Shape } from '../src/city/shape'
import { facing, highest, looking, measured, near, over } from './solid'
import { ground, land } from './town'

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), s = new Shape(); correos.build(s, lies)
const all = measured(s, { x: 0, z: 0, turn: 0 }, 0), figures = correos.figures!(lies), named = (name: string) => figures.filter((f) => f.name === name)
const FRONTS: [string, typeof SOL, Row][] = [['square', SOL, SQUARE], ['Correo', CORREO, LANE], ['back', BACK, REAR], ['Carretas', CARRETAS, STREET]], looks = FRONTS.map(([name, front, row]) => ({ name, front, row, look: facing(s, front, 0) })), square = looks[0].look

describe('the fronts of the Casa de Correos', () => {
  it('are whole walls from the pavement to the edge of the roof, round corners and all', () => {
    for (const { name, front, look } of looks) for (let u = 0.15; u < front.long - 0.1; u += 0.43) for (let v = lies(...before(front, u, 0.5)) + 0.07; v < PARAPET - 0.1; v += 0.47) expect(look.see(u, v, 4), `${name} ${u.toFixed(2)}, ${v.toFixed(2)}`).toBeGreaterThan(-0.8)
    BENDS.forEach(({ at, half }, i) => { const look = facing(s, at, 0); for (const u of [-half * 0.8, 0, half * 0.8]) for (let v = 10.2; v < PARAPET - 0.1; v += 0.3) expect(look.see(u, v, 3), `corner ${i} ${u}, ${v}`).toBeGreaterThan(-0.2) })
  })
  it('have a window under a window under a window, three rows all round', () => {
    expect(SQUARE.windows.length).toBe(10); for (const { name, front, row, look } of looks) for (const c of [3.57, ...row.windows, front.long - 3.57]) for (const [v0, v1] of [GROUND, LITTLE, MAIN]) expect(look.see(c + 0.3, v1 - (v1 - v0) * 0.16, 0), `${name} ${c} ${v0}`).toBeLessThan(-0.2)
  })
  it('stand forward at their corners and in the middle of the square, and go back between', () => {
    for (const { name, front, look } of looks) { expect(look.see(1.9, 16, 0.3), name).toBeGreaterThan(-0.02); expect(look.see(WING + 0.3, 16, 0.3), name).toBeLessThan(-BACKWARD + 0.08); expect(look.see(front.long - 1.9, 16, 0.3), name).toBeGreaterThan(-0.02) }
    expect(square.see(MIDDLE[0] + 0.5, 12, 0.3)).toBeGreaterThan(0)
  })
  it('have a cornice under the wall before the roof', () => { for (const { name, look, front } of looks) for (const u of [5.5, front.long / 2 - 9, front.long - 5.5]) expect(look.see(u, CORNICE[1] - 0.08, 2), name).toBeGreaterThan(0.25) })
})
describe('the middle of its front on the square', () => {
  it('has a door a carriage fits through, the head of Hercules over it', () => {
    const low = lies(...before(SOL, AXIS, 0.5)); for (const v of [low + 0.5, 12, 15]) expect(square.see(AXIS - 0.4, v, 0.5), `${v}`).toBeLessThan(-0.3); expect(DOOR.from + DOOR.rise - low).toBeGreaterThan(5); const [x, z] = before(SOL, AXIS, 0), [one] = named('hercules'); expect(Math.hypot(one.x - x, one.z - z)).toBeLessThan(0.1); expect(one.y).toBeGreaterThan(DOOR.from + DOOR.rise)
  })
  it('has three tall windows, no more, behind one long balcony on four brackets with lions', () => {
    expect(THREE.length).toBe(3); for (const c of THREE) expect(square.see(c + 0.3, 21, 0), `${c}`).toBeLessThan(-0.2); for (const u of [28.8, 31, 35.7, 38.5]) expect(square.see(u, 21, 0.2), `${u}`).toBeGreaterThan(-0.01)
    for (let u = MIDDLE[0] + 0.2; u < MIDDLE[1]; u += 0.5) { expect(square.see(u, FLOOR - 0.1, 3), `${u}`).toBeGreaterThan(0.9); expect(square.see(u, FLOOR + 1, 3), `${u}`).toBeGreaterThan(0.8) } expect(named('lionhead').length).toBe(BRACKETS.length)
  })
  it('has the arms of the king in its gable, which ends below the clock', () => {
    const [arms] = named('timpano'), [x, z] = before(SOL, AXIS, 0); expect(Math.hypot(arms.x - x, arms.z - z)).toBeLessThan(0.5); expect(arms.y).toBeCloseTo(CORNICE[1], 1); expect(GABLE.top).toBeLessThan(DIAL.v - DIAL.r - 3)
    for (let v = DIAL.v - DIAL.r; v <= DIAL.v + DIAL.r; v += 0.2) expect(square.see(AXIS, v, 6), `${v}`).toBeLessThan(0.1)
  })
  it('has three flags on the balcony: of the region, of the country, of Europe', () => {
    const flags = correos.flags!(lies); expect(flags.length).toBe(POLES.length); expect(flags[1].cloth).toBeUndefined(); const [a, b] = [flags[0].cloth!(0.5, 0.9), flags[2].cloth!(0.5, 0.02)]; expect(a[0]).toBeGreaterThan(a[2] * 5); expect(b[2]).toBeGreaterThan(b[0] * 5); expect(europe(0.5, 0.5 + 0.33)[0]).toBeGreaterThan(0.5)
  })
})
describe('its clock tower', () => {
  it('stands on a broad foot behind the gable', () => { const { u, w, top } = BASE; for (const [a, b] of [[u[0] + 0.3, w[1] - 0.3], [u[1] - 0.3, w[0] + 0.3]]) expect(over(s, all, ...before(SOL, a, b))).toBeCloseTo(top, 1); expect(SHAFT.top).toBeGreaterThan(top + 6) })
  it('shows the hour on all four sides in a field of brick', () => { for (const front of SHAFT_SIDES) { const look = facing(s, front, 0), c = front.long / 2; const rim = looking(look, c, DIAL.v, DIAL.r + 0.02); expect(rim.out).toBeGreaterThan(30); expect(rim.back).toBe(0); for (const a of [0.3, 1.9, 3.5, 5.1]) expect(look.see(c + Math.sin(a) * DIAL.r * 0.5, DIAL.v + Math.cos(a) * DIAL.r * 0.5, 1)).toBeGreaterThan(0.01); expect(look.see(c, DIAL.v + DIAL.r + 0.05, 1)).toBeGreaterThan(0.1); expect(look.see(c, SHAFT.top - 0.05, 1)).toBeGreaterThan(0.4) } })
  it('carries an open cage with a round roof, in it a ball of gold, three bells before it', () => {
    const [x, z] = before(SOL, CAGE.u, CAGE.w); expect(over(s, all, x + 0.4, z)).toBeGreaterThan(CAGE.top - 0.4); expect(highest(near(all, x, z, 0.3))).toBeGreaterThan(CAGE.top + 2); const look = facing(s, SHAFT_SIDES[0], 0), c = CAGE.u - SHAFT.u[0]; expect(look.see(c, 41, 1)).toBeCloseTo(CAGE.w + 0.34, 0); let free = 0; for (let u = c - 1.5; u < c + 1.5; u += 0.1) if (look.see(u, 41.5, 2) < CAGE.w - 3) free++; expect(free).toBeGreaterThan(8)
  })
})
describe('its roofs', () => {
  it('keep inside the walls: nothing lies out over the cornice', () => { for (const { name, front } of looks) for (const u of [12, front.long / 2 - 9, front.long - 12]) expect(over(s, all, ...before(front, u, 0.28)), `${name} ${u}`).toBeLessThan(CORNICE[1] + 0.03) })
  it('cover it wherever it stands: tiles all round, glass over the court', () => {
    let n = 0; for (let x = -144; x < -69; x += 1.3) for (let z = 165; z < 223; z += 1.3) if (within(CUT, x, z) > 1.2) { n++; const top = over(s, all, x, z), glass = within(COURT, x, z) > 0.5; expect(top, `${x}, ${z}`).toBeGreaterThan(EAVES - 0.2); if (glass) expect(top, `${x}, ${z}`).toBeLessThan(RIDGE + 0.3) } expect(n).toBeGreaterThan(1500)
  })
  it('rise to one ridge half way between the street and the court, and sink from there to the glass', () => {
    for (const { name, front } of looks) for (const u of [18, front.long - 18]) for (const [d, v] of [[2.5, 26.4], [4.5, 27.3], [7.1, RIDGE], [9.5, 27.55], [12, 26.6]]) { const [x, z] = before(front, u, -d); expect(Math.abs(over(s, all, x, z) - v), `${name} ${u}, ${d}`).toBeLessThan(0.5) }
  })
  it('are made of numbers, and the house of few faces', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(110_000) })
})
