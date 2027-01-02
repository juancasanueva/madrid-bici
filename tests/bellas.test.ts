import { describe, expect, it } from 'vitest'
import { bellas } from '../src/city/bellas'
import { ALCALA, CUT, HALL, REAR, RIERA, STEP, TABLES, TURRET } from '../src/city/bellas/places'
import * as P from '../src/city/bellas/plan'
import { AWNING, CAFE, DOOR, PORCH } from '../src/city/bellas/street'
import { BOW, GLASS, PIER, ROW, SIDE } from '../src/city/bellas/terraces'
import { LEDGES, LOGGIA, MAST, SIDES, STAIRS, WINDOW } from '../src/city/bellas/tower'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { Shape } from '../src/city/shape'
import { facing, highest, measured, near, over } from './solid'
import { ground, land, road, wall } from './town'

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), s = new Shape(); bellas.build(s, lies)
const north = facing(s, ALCALA, 0), east = facing(s, RIERA, 0), rear = facing(s, REAR, 0), side = facing(s, SIDE, 0), bow = facing(s, BOW, 0), figures = bellas.figures!(lies), named = (name: string) => figures.filter((f) => f.name === name)
const all = measured(s, { x: 0, z: 0, turn: 0 }, 0), spot = (front: typeof ALCALA, u: number, w: number) => P.onMap(front, u, w), tower = Object.entries(SIDES).map(([name, front]) => ({ name, front, look: facing(s, front, 0) }))

describe('the fronts of the Círculo de Bellas Artes', () => {
  it('are whole walls from the pavement to the terrace, but for the porch at the corner', () => {
    for (const [look, front, name, from, to] of [[north, ALCALA, 'Alcalá', 0, 29.16], [east, RIERA, 'Casa Riera', 0, 41.1], [rear, REAR, 'rear', 0, 17.9]] as const) for (let u = from + 0.15; u < to - 0.1; u += 0.31) for (let v = lies(...spot(front, u, 0.5)) + 0.07; v < ((front === ALCALA && (u < 0.7 || u > 28.5)) || (front === RIERA && u > 39.7) ? 31.4 : 34); v += 0.37) expect(look.see(u, v, 4), `${name} ${u}, ${v}`).toBeGreaterThan(-3.3)
  })
  it('have their great columns in pairs between five tall windows, under a far cornice', () => {
    for (const [look, row, name] of [[north, P.NORTH, 'Alcalá'], [east, P.EAST, 'Casa Riera']] as const) {
      expect(row.bays.length).toBe(5); expect(row.pairs.length).toBe(4); for (const c of [...row.pairs.flatMap((p) => [p - 0.5, p + 0.5]), ...row.singles]) for (const v of [18, 20, 23]) expect(look.see(c, v, 2), `${name} ${c}, ${v}`).toBeGreaterThan(-0.15)
      for (const c of row.bays) { expect(look.see(c + 0.5, 15.9, 0.02), `${name} ${c}`).toBeLessThan(-0.9); expect(look.see(c, P.CORNICE - 0.1, 2), `${name} ${c}`).toBeGreaterThan(0.8) }
    }
  })
  it('have a carved panel over every tall window on the Calle de Alcalá, garlands on the side street', () => {
    for (const c of P.NORTH.bays) { const [x, z] = spot(ALCALA, c, -0.9); expect(figures.filter((f) => ['pintura', 'concierto', 'escultura'].includes(f.name) && Math.hypot(f.x - x, f.z - z) < 0.5 && f.y > P.PANELS[0] - 0.1 && f.y < P.PANELS[1]).length, `${c}`).toBe(1) } expect(named('swag').length).toBeGreaterThanOrEqual(5)
  })
  it('have cloths with what is on before four of those windows', () => { const before = P.NORTH.bays.filter((c) => north.see(c, 19, 2) > -0.45); expect(before.length).toBe(4) })
})
describe('its ground floor', () => {
  it('has a porch cut out of the corner, in it one stout column on a block', () => {
    const [x, z] = spot(ALCALA, 0.66, -0.66); for (const v of [8.4, 9]) { expect(north.see(0.66, v, 1)).toBeGreaterThan(-0.35); expect(north.see(PORCH - 0.5, v, 1)).toBeLessThan(-2) } expect(highest(near(all, x, z, 0.5).filter(([, y]) => y < 9.7))).toBeGreaterThan(9)
  })
  it('has a long awning over the pavement before the café, high enough to walk under', () => { for (const c of CAFE) { expect(north.see(c, 9.5, 4), `${c}`).toBeGreaterThan(1); const [x, z] = spot(ALCALA, c, AWNING.out - 0.1), low = near(all, x, z, 1.6).filter(([, y]) => y < 9.4).reduce((m, p) => Math.min(m, p[1]), Infinity); expect(low - lies(x, z), `${c}`).toBeGreaterThan(1.95) } })
  it('has room for tables before the awning, off the road', () => { for (const t of TABLES) { const [x, z] = [t.x + t.nx * 4.3, t.z + t.nz * 4.3]; expect(road(x, z)).toBeLessThan(-3); expect(wall(x, z)).toBeGreaterThan(3.9); expect(AWNING.out).toBeLessThan(4.3 - 0.9) } })
  it('has its doors on the side street under a flat roof', () => { const c = (DOOR[0] + DOOR[1]) / 2, [x, z] = spot(RIERA, c, 0.5), low = lies(x, z); expect(east.see(c, low + 1.2, 1)).toBeLessThan(-0.2); let roof = 0; for (let v = low + 2.6; v < low + 4.5; v += 0.05) if (east.see(c, v, 4) > 1.2) roof++; expect(roof).toBeGreaterThan(2) })
})
describe('what stands on its terrace', () => {
  it('has tall windows behind columns and a row of square ones over them', () => {
    const w = STEP.w[1]; for (const { at, columns } of GLASS) { for (const c of columns) expect(north.see(c, 40.5, 0), `${c}`).toBeGreaterThan(w - 0.25); for (let i = 0; i + 1 < columns.length; i++) expect(north.see((columns[i] + columns[i + 1]) / 2, 41, 0)).toBeLessThan(w - 0.4); expect(north.see(at[0] - 0.4, 40, 0)).toBeCloseTo(w, 1) } for (const [a, b] of ROW) expect(north.see((a + b) / 2 + 0.1, 44.5, 0), `${a}`).toBeLessThan(w - 0.3)
  })
  it('swells out in a round wall with seven columns over the side street', () => { for (const u of [-5.7, -3.8, -1.9, 0, 1.9, 3.8, 5.7]) expect(bow.see(u, 40.5, 1), `${u}`).toBeGreaterThan(-0.3); for (const u of [-4.75, -0.95, 2.85]) expect(bow.see(u, 41.5, 1), `${u}`).toBeLessThan(-0.4); for (let u = -8.4; u < 8.4; u += 0.3) for (let v = 35.9; v < 48; v += 0.5) expect(bow.see(u, v, 1), `${u}, ${v}`).toBeGreaterThan(-0.8) })
  it('carries a woman with a spear on a pier, the highest but for the tower', () => { const [one] = named('atenea'), [x, z] = spot(SIDE, (PIER.u[0] + PIER.u[1]) / 2, 0.4); expect(Math.hypot(one.x - x, one.z - z)).toBeLessThan(0.5); expect(one.y).toBeCloseTo(STEP.top + 0.5, 1); expect(side.see(21.6, 46, 3)).toBeCloseTo(PIER.out, 1) })
  it('has a hall in the south', () => { const [x, z] = spot(ALCALA, (HALL.u[0] + HALL.u[1]) / 2, -45); expect(over(s, all, x, z)).toBeGreaterThan(HALL.top - 1) })
})
describe('its tower', () => {
  it('has an arched window in a wider arch on every side, dark ledges at its corners', () => {
    for (const { name, look } of tower) { expect(look.see(WINDOW.c + 0.3, 52.5, 1), name).toBeLessThan(-0.5); expect(look.see(WINDOW.c + 2.1, 52.5, 1), name).toBeCloseTo(-0.32, 1); expect(look.see(0.3, 53, 0.1), name).toBeCloseTo(0, 1); for (const u of [0.5, 7]) expect(look.see(u, LEDGES[1] - 0.05, 1), `${name} ${u}`).toBeGreaterThan(0.25) }
    expect(figures.filter((f) => f.y > 50.5 && f.name.startsWith('muse')).length).toBe(4)
  })
  it('is open at the top behind four columns on every side; the stairs stand before that in the south', () => { for (const { name, look } of tower) { for (const u of [-2, -0.67, 0.67, 2]) expect(look.see(WINDOW.c + u, 59, 1), `${name} ${u}`).toBeGreaterThan(-0.4); for (const u of [-1.3, 0, 1.3]) if (name !== 'south') expect(look.see(WINDOW.c + u, LOGGIA[0] + 1.5, 1), `${name} ${u}`).toBeLessThan(-2) } })
  it('ends in steps and a mast, with a round one for the stairs beside it', () => { const [x, z] = spot(ALCALA, (TURRET.u[0] + TURRET.u[1]) / 2, (TURRET.w[0] + TURRET.w[1]) / 2); expect(over(s, all, x + 1.2, z + 1.2)).toBeCloseTo(66.6, 1); expect(highest(all)).toBeCloseTo(MAST, 1); expect(over(s, all, ...spot(ALCALA, ...STAIRS.at))).toBeCloseTo(STAIRS.top, 1) })
})
describe('its roofs', () => {
  it('cover it wherever it stands', () => { let n = 0; for (let x = 486; x < 535; x += 0.9) for (let z = -40; z < 30; z += 0.9) if (within(CUT, x, z) > 2.2) { n++; expect(over(s, all, x, z), `${x}, ${z}`).toBeGreaterThan(30) } expect(n).toBeGreaterThan(1000) })
  it('are made of numbers, and the house of few faces', () => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(80_000) })
})
