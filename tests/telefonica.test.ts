import { describe, expect, it } from 'vitest'
import { before } from '../src/city/canalejas/plan'
import { Floor } from '../src/city/floor'
import { Shape } from '../src/city/shape'
import { telefonica } from '../src/city/telefonica'
import { BALCONY, NICHE, POLES, SUMMIT, UPSTAIRS } from '../src/city/telefonica/door'
import { CUT, DEEP, EAST, FOURTEEN, HIGH, LOW, RISE, STRIP, TOP, TOWER, TWELVE, UPPER, VIA, WEST } from '../src/city/telefonica/places'
import { AXIS, COLUMNS, HIGHS, LEDGE, NOBLE, ROWS, SHOW, STREET, STRING, STRIPS, TOPS, UPPER_LIGHT } from '../src/city/telefonica/plan'
import { DOORWAY, FEET } from '../src/city/telefonica/street'
import { ARMS, CORNICE, DIAL, FACES, PINNACLE, SIDES, SMALL } from '../src/city/telefonica/tower'
import { within } from '../src/city/espana/planting'
import { facing, highest, levels, looking, measured, near, over } from './solid'
import { ground, land } from './town'

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), s = new Shape(); telefonica.build(s, lies)
const all = measured(s, { x: 0, z: 0, turn: 0 }, 0), figures = telefonica.figures!(lies), named = (name: string) => figures.filter((f) => f.name === name)
const NAMES = ['Valverde', 'its corner', 'Gran Vía', 'the other corner', 'Fuencarral'], looks = STREET.map((front, i) => ({ name: NAMES[i], front, foot: FEET[i], look: facing(s, front, 0) })), [valverde, west, via, east, fuencarral] = looks
const door = (c: number) => Math.abs(c - AXIS) < 2

describe('the walls of the Edificio Telefónica', () => {
  it('are whole from the pavement to the cornice over the corners, all round', () => {
    for (const { name, front, look } of looks) for (let u = 0.12; u < front.long - 0.1; u += 0.47) for (let v = lies(...before(front, u, 0.5)) + 0.07; v < LOW - 0.1; v += 0.53) expect(look.see(u, v, 4), `${name} ${u.toFixed(2)}, ${v.toFixed(2)}`).toBeGreaterThan(-1.7)
    for (let i = 3; i + 1 < CUT.length; i++) { const [a, b] = [CUT[i], CUT[i + 1]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const; expect(over(s, all, m[0] - 0.02, m[1])).toBeGreaterThan(-Infinity) }
  })
  it('have twelve windows in a row on the Gran Vía, those of the balcony left out below', () => {
    expect(COLUMNS.via.length).toBe(12); for (const c of COLUMNS.via) for (const i of [0, 1, 2, 3, 4, 5]) if (!(door(c) && i < 2)) expect(via.look.see(c + 0.2, (ROWS[i][0] * 2 + ROWS[i][1]) / 3, 0.02), `${c} row ${i}`).toBeLessThan(-0.15)
    for (const c of COLUMNS.via.slice(3, 9)) for (const i of [6, 7, 8, 9]) expect(via.look.see(c + 0.2, (ROWS[i][0] * 2 + ROWS[i][1]) / 3, 0.02), `${c} row ${i}`).toBeLessThan(-0.15)
  })
  it('have rows of windows in the side streets too, and one in every corner that is cut off', () => {
    for (const [{ name, look }, list] of [[valverde, COLUMNS.valverde], [fuencarral, COLUMNS.fuencarral], [west, [WEST.long / 2]], [east, [EAST.long / 2]]] as const) for (const c of list) for (const i of [0, 1, 2, 3, 4]) expect(look.see(c + 0.2, (ROWS[i][0] * 2 + ROWS[i][1]) / 3, 0.02), `${name} ${c} row ${i}`).toBeLessThan(-0.15)
  })
  it('stand on a ledge over street floors with display windows and smaller ones over them', () => {
    for (const { name, front, foot, look } of looks) { for (const u of [1, front.long / 2 + 0.7, front.long - 1]) expect(look.see(u, LEDGE[1] - 0.1, 3), name).toBeGreaterThan(0.7); for (const [c, half] of foot.bays) { expect(look.see(c + half * 0.3, SHOW[0] + 1, 0), `${name} ${c}`).toBeLessThan(-0.3); expect(look.see(c + 0.2, UPPER_LIGHT[1] - 0.5, 0), `${name} ${c}`).toBeLessThan(-0.2) } }
  })
})
describe('its edges', () => {
  it('swing over every carved window at the corners, with the arms under each wave', () => {
    const flat = (look: typeof via.look, u: number) => { let v = LOW + 3; while (v > LOW && look.see(u, v, 0.2) < -1) v -= 0.05; return v }
    for (const c of [6.22, 9.1]) expect(flat(via.look, c) - flat(via.look, 7.85), `${c}`).toBeGreaterThan(0.4); expect(named('escudete').length).toBeGreaterThanOrEqual(6 + 2 + 4)
  })
  it('carry shells between urns over the outermost windows', () => { const shells = named('venera'); expect(shells.length).toBe(6); for (const f of shells) expect(f.y).toBeGreaterThan(LOW) })
  it('go back step by step: the corners, the strips, twelve floors, fourteen', () => {
    for (const u of [3, 38]) { expect(via.look.see(u, LOW + 5, 1), `${u}`).toBeLessThan(-2.4); expect(via.look.see(u, HIGH - 1, 1), `${u}`).toBeGreaterThan(-6) } expect(via.look.see((RISE[0] + RISE[1]) / 2, HIGH - 1, 1)).toBeGreaterThan(-0.1)
    for (const [{ name, look }, [a, b], [n, m]] of [[valverde, STRIPS.valverde, NOBLE.valverde], [fuencarral, STRIPS.fuencarral, NOBLE.fuencarral]] as const) { for (const u of [a + 1, (a + b) / 2, b - 1]) expect(look.see(u, STRIP - 0.5, 1), name).toBeGreaterThan(-0.3); for (const u of [n, m]) expect(look.see(u - 0.3, STRIP - 0.3, 1), name).toBeLessThan(-0.9) }
  })
  it('are whole walls up there as well', () => {
    for (const [list, v0, v1] of [[HIGHS, LOW + 0.1, HIGH - 0.1], [TOPS, HIGH - 1, UPPER - 0.1]] as const) for (const { at } of list) { const look = facing(s, at, 0); for (let u = 0.7; u < at.long - 0.65; u += 0.45) for (let v = v0; v < v1; v += 0.5) expect(look.see(u, v, 0.8), `${at.from} ${u.toFixed(2)}, ${v.toFixed(2)}`).toBeGreaterThan(-0.6) }
  })
  it('are covered: no roof is missing behind them', () => {
    for (let x = 30; x < 82; x += 2.3) for (let z = -283; z < -233; z += 2.3) { const top = over(s, all, x, z); if (within(FOURTEEN, x, z) > 0.6) expect(top, `${x}, ${z}`).toBeGreaterThan(UPPER - 1.3); else if (within(TWELVE, x, z) > 0.6) expect(top, `${x}, ${z}`).toBeGreaterThan(HIGH - 1.7); else if (within(CUT, x, z) > 0.6) expect(top, `${x}, ${z}`).toBeGreaterThan(LOW - 0.1) }
  })
  it('have the string over the fifth row round both corners', () => { for (const { look, name } of [west, via, east]) for (const u of [0.3, 1.2]) expect(look.see(u, STRING[1] - 0.1, 2), name).toBeGreaterThan(0.2) })
})
describe('its doorway on the Gran Vía', () => {
  const low = lies(...before(VIA, AXIS, 0.5)), [a, b, , top] = DOORWAY
  it('is a high door in the middle of the front, in a frame that stands out, the shield over it', () => {
    expect((a + b) / 2).toBeCloseTo(AXIS, 1); expect(top - low).toBeGreaterThan(7); for (const v of [low + 0.6, low + 2, low + 6]) expect(via.look.see(AXIS - 0.6, v, 0.5), `${v}`).toBeLessThan(-0.6)
    for (const u of [a - 0.2, b + 0.2]) expect(via.look.see(u, low + 3, 1), `${u}`).toBeGreaterThan(0.2); const [shield, ...more] = named('portada'); expect(more.length).toBe(0); expect(shield.y).toBeGreaterThan(top); expect(shield.y).toBeLessThan(BALCONY.floor)
  })
  it('carries a balcony that swells out over it, with a rail of iron and two flags', () => {
    expect(via.look.see(AXIS, BALCONY.floor - 0.1, 4)).toBeGreaterThan(BALCONY.out - 0.3); expect(via.look.see(AXIS, BALCONY.floor - 0.1, 4) - via.look.see(AXIS + 6, BALCONY.floor - 0.1, 4)).toBeGreaterThan(0.6); let bars = 0; for (let u = AXIS - 2; u < AXIS + 2; u += 0.01) if (via.look.see(u, BALCONY.rail - 0.6, 4) > 1.1) bars++; expect(bars).toBeGreaterThan(20)
    const [x, z] = before(VIA, AXIS + 1, 1); expect(over(s, all, x, z)).toBeCloseTo(BALCONY.floor, 0); const flags = telefonica.flags!(lies); expect(flags.length).toBe(POLES.length); expect(flags[0].cloth).toBeUndefined(); expect(flags[1].cloth!(0.5, 0.02)[2]).toBeGreaterThan(0.1)
  })
  it('has on the balcony a door of glass between columns, a niche, a small gable with a crest', () => {
    const [p, q, v0, v1] = UPSTAIRS; expect(via.look.see((p + q) / 2 + 0.3, v0 + (v1 - v0) * 0.6, 0.3)).toBeLessThan(-0.15); for (const e of [-1, 1]) expect(via.look.see(AXIS + e * 2.12, 36, 1.2), `${e}`).toBeGreaterThan(0.7)
    expect(via.look.see(AXIS, NICHE.v, 0.6)).toBeLessThan(via.look.see(AXIS + 1.15, NICHE.v, 0.9)); expect(via.look.see(AXIS, SUMMIT[1] + 0.1, 2)).toBeGreaterThan(0.4); expect(via.look.see(AXIS, SUMMIT[1] + 0.8, 2)).toBeLessThan(0.1); expect(named('copete').length).toBe(1)
  })
})
describe('its tower', () => {
  const front = facing(s, SIDES[0], 0), c = TOWER.long / 2
  it('stands on the front with two rows of four small windows and the arms of the country under a hood', () => {
    for (const u of SMALL) for (const v of [79, 81.2]) expect(front.see(u + 0.15, v, 0.12), `${u}, ${v}`).toBeLessThan(-0.15); const [arms, ...more] = named('reales'), [x, z] = before(TOWER, c, 0); expect(more.length).toBe(0); expect(Math.hypot(arms.x - x, arms.z - z)).toBeLessThan(0.3); expect(arms.y).toBeCloseTo(ARMS.v, 1)
    expect(front.see(c, CORNICE[0] + 0.5, 2)).toBeLessThan(0.3); expect(front.see(1.5, CORNICE[1] - 0.1, 2)).toBeGreaterThan(0.5)
  })
  it('has whole walls on all sides, down to the roofs it stands on', () => { SIDES.forEach((side, i) => { const look = facing(s, side, 0); for (let u = 0.3; u < side.long; u += 0.6) for (let v = i === 2 ? UPPER : HIGH; v < TOP - 0.3; v += 0.6) expect(look.see(u, v, 0.3), `${i} ${u}, ${v}`).toBeGreaterThan(-0.8) }) })
  it('shows an open clock on each of its four sides, whose ring looks to the street', () => {
    expect(FACES.length).toBe(4); for (const face of FACES) {
      const look = facing(s, face, 0), mid = face.long / 2, at = (a: number, k: number) => look.see(mid + Math.sin(a) * k, DIAL.v + Math.cos(a) * k, 1); for (const a of [0.27, 1.3, 2.9, 4, 5.9]) { expect(at(a, DIAL.r - 0.1)).toBeGreaterThan(0.02); expect(at(a, DIAL.r * 0.66)).toBeLessThan(0.02) }
      const ring = looking(look, mid, DIAL.v, DIAL.r); expect(ring.out).toBeGreaterThan(30); expect(ring.back).toBe(0)
    }
    expect(telefonica.halos!.length).toBe(32)
  })
  it('ends in an urn over every clock and four pinnacles', () => {
    for (const e of [-1, 1]) for (const g of [-1, 1]) { const [x, z] = before(TOWER, c + e * PINNACLE.at, -DEEP / 2 + g * PINNACLE.at); expect(highest(near(all, x, z, 0.4))).toBeCloseTo(PINNACLE.top, 0) }
    for (const face of FACES) { const [x, z] = before(face, face.long / 2, -0.9); expect(highest(near(all, x, z, 0.4))).toBeGreaterThan(107.5) }
  })
})
describe('the whole house', () => {
  it('keeps the roof behind its windows where the walls go up past it', () => { for (const c of COLUMNS.via.slice(3, 9)) { const [x, z] = before(VIA, c, -0.15); expect(levels(s, all, x, z).some((v) => Math.abs(v - LOW - 0.04) < 0.01), `${c}`).toBe(false) } })
  it('is no heavier than other great houses', () => { expect(s.idx.length / 3).toBeLessThan(140_000) })
})
