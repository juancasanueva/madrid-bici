import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { FLAGS, headquarters, navy } from '../src/city/navy'
import { ARCH, MAIN, SILL } from '../src/city/navy/bays'
import { fronts, MONTALBAN, PASEO } from '../src/city/navy/fronts'
import { CANOPY, GATE, granite, PORTAL, SIDES } from '../src/city/navy/gates'
import { at, FOOT, HOUSES, NAVY, type Part } from '../src/city/navy/places'
import { BASE, CORNER, CORNICE, EAVES, OUT, PAVILION, SPRING, STEP, TOP } from '../src/city/navy/plan'
import { AXIS, HALF, LIGHTS, MAST, tower } from '../src/city/navy/tower'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { axes, type Axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, over, sight } from './solid'
import { field, ground, land } from './town'

const PARTS: Part[] = Object.values(HOUSES)

describe('the axes of the Navy headquarters', () => {
  it('run along the Calle de Montalbán to the Paseo del Prado and out to that street', () => { const [u, w] = axes(NAVY, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[0]).toBeLessThan(NAVY.x); expect(at(0, 10)[1]).toBeLessThan(NAVY.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/navy.py', 'utf8'); for (const n of [NAVY.x, NAVY.z, NAVY.turn, FOOT, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of PARTS.flatMap((p) => p.ring)) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Navy headquarters', () => {
  it('lets nobody through its walls, and everybody along its three streets', () => {
    for (const [u, w] of [[-43, -2], [0, -2], [43, -2], [44, -20], [-44, -20], [0, -20], [44, -38]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[-40, 2.4], [0, 3.2], [40, 2.4], [48, -10], [49.2, -34], [-48, -10], [-49.4, -30]] as Spot[]) { expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1.2); expect(field.road(...at(u, w)), `${u}, ${w}`).toBeLessThan(0) }
  })
  it('keeps of the house only what throws shade, the tower too, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(NAVY, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!PARTS.some((p) => within(p.ring, ...spot) > 0.4)) continue
      seen++; high = Math.max(high, walls[o + WALL.to]); expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64)
    }
    expect(seen).toBeGreaterThan(15); expect(high).toBeGreaterThan(45)
  })
  it('climbs from the Paseo along the Calle de Montalbán', () => { expect(land.at(...at(48.5, -21))).toBeCloseTo(FOOT, 0); expect(land.at(...at(-44, 2)) - land.at(...at(44, 2))).toBeGreaterThan(3) })
})

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), built = (part: (s: Shape) => unknown) => { const s = new Shape(); part(s); return s }
/** The axes of one of its streets: u from its left corner, w out of it. */
const front = ([a, b]: [Spot, Spot]): Axes => { const [x, z] = at(...a); return { x, z, turn: NAVY.turn + Math.atan2(b[1] - a[1], b[0] - a[0]) } }, long = ([a, b]: [Spot, Spot]) => Math.hypot(b[0] - a[0], b[1] - a[1])
const whole = built((s) => headquarters.build(s, lies)), all = measured(whole, NAVY, BASE), carved = headquarters.figures!(lies)
const west = front(PASEO), wide = long(PASEO), c = wide / 2, walls = built(fronts), paseo = measured(walls, west, BASE), north = measured(walls, front(MONTALBAN), BASE), stone = built(granite), low = measured(stone, west, BASE), atWalls = sight(walls, paseo), atStone = sight(stone, low)

describe('the front of the Navy headquarters on the Paseo', () => {
  it('has a row of great arches over the granite, the window far back in each, a wider one in the middle', () => { for (const u of [-10.72, -6.5, 0, 6.5, 10.72]) { expect(atWalls(c + u + 0.3, SILL + 1, 0.6), String(u)).toBeLessThan(-0.95); expect(atWalls(c + u + 0.3, SPRING + ARCH[0][1] * 1.12 + 0.45, 0.6), String(u)).toBeGreaterThan(-0.01) } })
  it('has windows in threes, a tall one with a lantern on its sill and a round light in each of six bays', () => { for (let i = 0; i < 6; i++) { const m = CORNER + ((i + 0.5) * (wide - 2 * CORNER)) / 6; for (const d of [-1.08, 0, 1.08]) { expect(atWalls(m + d + 0.1, 15), `${i}`).toBeLessThan(-0.3); expect(atWalls(m + d + 0.54, 15)).toBeGreaterThan(-0.01) } expect(atWalls(m + 0.6, MAIN.foot + 2.6)).toBeLessThan(-0.3); expect(atWalls(m, MAIN.foot + 0.5)).toBeGreaterThan(0.3); expect(atWalls(m + 0.12, 25.4)).toBeLessThan(-0.3) } })
  it('carries a gallery of arches two by two, further out than the wall under it', () => { for (let i = 0; i < 6; i++) { const m = CORNER + ((i + 0.5) * (wide - 2 * CORNER)) / 6; for (const e of [-1, 1]) { expect(atWalls(m + e * 0.78, 30.2)).toBeLessThan(OUT - 0.2); expect(atWalls(m + e * 0.78, 32.5)).toBeGreaterThan(OUT) } } })
  it('has no hole between its corners, from the granite to the top cornice', () => { for (let u = 0.3; u < wide; u += 0.83) for (let v = 7.05; v < EAVES[1]; v += 0.71) expect(atWalls(u, v), `${u}, ${v}`).toBeGreaterThan(-1.2); for (let u = 0.3; u < wide; u += 0.61) for (let v = -0.5; v < 6.8; v += 0.47) expect(atStone(u, v), `${u}, ${v}`).toBeGreaterThan(-1.1) })
  it('has its gate of iron deep in the granite between four wide openings, the anchor over it', () => {
    expect(atStone(c + 0.7, 1.7)).toBeLessThan(-0.4); for (const e of [-1, 1]) { expect(atStone(c + e * (GATE.half + 1), 1.7)).toBeGreaterThan(0.2); for (const u of SIDES.u) expect(atStone(c + e * u + 0.05, 1.7)).toBeLessThan(0) }
    const [arms] = carved.filter((f) => f.name === 'ancla').map((f) => axes(west, f.x, f.z)); expect(arms[0]).toBeCloseTo(c, 3); expect(arms[1]).toBeGreaterThan(0.2)
  })
})
describe('the front on the Calle de Montalbán', () => {
  it('is twice as long, with the arms of the country under the balcony of every pavilion', () => { expect(long(MONTALBAN)).toBeGreaterThan(88); const arms = carved.filter((f) => f.name === 'armada'); expect(arms).toHaveLength(6); for (const u of [PAVILION / 2, long(MONTALBAN) - PAVILION / 2]) expect(arms.some((f) => Math.abs(axes(front(MONTALBAN), f.x, f.z)[0] - u) < 0.01)).toBe(true) })
  it('has no hole between its corners', () => { const behind = sight(walls, north); for (let u = 0.3; u < long(MONTALBAN); u += 1.13) for (let v = 13.7; v < EAVES[1]; v += 0.87) expect(behind(u, v), `${u}, ${v}`).toBeGreaterThan(-0.9) })
  it('opens in a portal under two arches, its door behind them, a canopy on two posts before it', () => {
    const s = built(granite), mine = measured(s, NAVY, BASE), behind = sight(s, mine); expect(behind(0.6, 5, 2)).toBeLessThan(-0.8); expect(behind(PORTAL.outer - 0.4, 6, 2)).toBeGreaterThan(0.1); expect(behind(0, CANOPY.top)).toBeGreaterThan(CANOPY.w - 0.1)
    expect(headquarters.posts).toHaveLength(2); for (const p of headquarters.posts) { const [u, w] = axes(NAVY, p.x, p.z); expect(Math.abs(u)).toBeCloseTo(CANOPY.u, 3); expect(w).toBeCloseTo(CANOPY.w, 3); const foot = lies(p.x, p.z) - BASE; expect(mine.some((q) => Math.hypot(q[0] - u, q[2] - w) < 0.3 && q[1] < foot)).toBe(true); expect(field.road(p.x, p.z)).toBeLessThan(0) }
  })
})
describe('the tower of the Navy headquarters', () => {
  const s = built(tower), mine = measured(s, NAVY, BASE), behind = sight(s, mine)
  it('rises over the roofs with three round windows to every side, four pinnacles and a pole', () => { expect(highest(mine)).toBeCloseTo(MAST + 0.24, 1); expect(AXIS[1] + HALF).toBeCloseTo(0.7, 6); for (const u of [-1.82, 0, 1.82]) expect(behind(u + 0.1, (LIGHTS[0] + LIGHTS[1]) / 2) - AXIS[1] - HALF, String(u)).toBeLessThan(-0.2); for (const a of [-1, 1]) for (const b of [-1, 1]) expect(over(s, mine, a * (HALF - 0.62) + 0.05, AXIS[1] + b * (HALF - 0.62) + 0.05)).toBeGreaterThan(52.5) })
  it('flies the flag from it, and two more over the two ways in', () => { const flags = headquarters.flags!(lies); expect(flags).toHaveLength(3); expect(flags[0].y - BASE).toBeCloseTo(MAST - 0.2, 6); expect(axes(NAVY, ...FLAGS.tower)[0]).toBeCloseTo(0, 6); for (const f of flags) expect(Math.hypot(...f.way)).toBeCloseTo(1, 1) })
})
describe('the Navy headquarters as a whole', () => {
  it('goes down to the pavement on all three streets', () => { for (const [a, b] of [PASEO, MONTALBAN]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = front([a, b]), behind = sight(whole, measured(whole, f, BASE)); for (let u = 0.7; u < l; u += 2.3) { const c0 = Math.cos(f.turn), s0 = Math.sin(f.turn), foot = lies(f.x + u * c0 - 0.6 * s0, f.z + u * s0 + 0.6 * c0) - BASE; expect(behind(u, foot + 0.02), String(u)).toBeGreaterThan(-1.3) } } })
  it('leaves no hole over its rooms', () => { for (let u = -43; u < 43.5; u += 3.1) for (let w = -33; w < -0.4; w += 2.3) expect(over(whole, all, u, w), `${u}, ${w}`).toBeGreaterThan(33) })
  it('stands within its walls but for what hangs out of them, and keeps the pavement free', () => { for (const [u, v, w] of all) if (v < 2.2 && Math.abs(u) > 3 && Math.abs(u) < 44) expect(w, `${u}, ${v}`).toBeLessThan(0.6); for (const [u, v, w] of paseo) if (v < 6) expect(w, `${u}`).toBeLessThan(0.7) })
  it('ends in pavilions higher than the gallery', () => { for (const u of [-40, 40]) expect(over(whole, all, u, -4)).toBeGreaterThan(TOP - 0.4); expect(CORNICE[1]).toBeLessThan(EAVES[0]); expect(STEP).toBeLessThan(0.3) })
  it('is sound: every corner a number, every facet a face', () => { expect(whole.pos.every(Number.isFinite)).toBe(true); expect(whole.idx.length % 3).toBe(0) })
  it('stands in the game once, its lamps high enough for anybody', () => { expect(navy).toEqual([headquarters]); for (const l of headquarters.lamps) expect(l.high).toBeGreaterThan(3) })
})

describe('Cuartel General de la Armada as a sight', () => {
  it('is found by riding up to it', () => { const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }, s = sights.find((q) => q.name === 'Cuartel General de la Armada')!; for (const [x, z] of [at(10, 4), at(44, 5), [820, 34]] as Spot[]) { expect(Math.hypot(x - s.x, z - s.z)).toBeLessThan(s.near); expect(field.wall(x, z)).toBeGreaterThan(1) } })
})
