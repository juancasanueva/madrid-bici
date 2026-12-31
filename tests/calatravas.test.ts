import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { calatravas, church } from '../src/city/calatravas'
import { dome, FOOT as DRUMFOOT, LAMP, SHELL } from '../src/city/calatravas/dome'
import { DOORWAY, front, NICHE, ROSE, SAINT } from '../src/city/calatravas/front'
import { at, BLOCK as SQUARE, CALATRAVAS, DOME, DRUM, FOOT, HOUSES, type Part } from '../src/city/calatravas/places'
import { BASE, CORNICE, CROSS, HALF, PLINTH, STEP, TIP, TOP } from '../src/city/calatravas/plan'
import { GATE, LIGHTS, wings } from '../src/city/calatravas/wings'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, type Point } from './solid'
import { field, ground, land } from './town'

const PARTS: Part[] = Object.values(HOUSES)

describe('the axes of the church of the Calatravas', () => {
  it('run along the Calle de Alcalá to the east and out to it', () => { const [u, w] = axes(CALATRAVAS, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[0]).toBeGreaterThan(CALATRAVAS.x); expect(at(0, 10)[1]).toBeGreaterThan(CALATRAVAS.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/calatravas.py', 'utf8'); for (const n of [CALATRAVAS.x, CALATRAVAS.z, CALATRAVAS.turn, FOOT, SQUARE.half, SQUARE.eaves, DRUM.far, DRUM.eaves, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), DOME]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the church', () => {
  it('lets nobody through its walls, and everybody along the street before it', () => {
    for (const [u, w] of [[-10, -2], [0, -2], [15, -2], [0, -10], [10, -12], [20, -12], [5, -25]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const u of [-10, 0, 10, 20]) { expect(field.wall(...at(u, 2.6)), String(u)).toBeGreaterThan(1.5); expect(field.road(...at(u, 2.6)), String(u)).toBeLessThan(0) }
  })
  it('keeps of the house only what throws shade, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(CALATRAVAS, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!PARTS.some((p) => within(p.ring, ...spot) > 0.5)) continue // the shed in the yard ends inside the back wall
      seen++; high = Math.max(high, walls[o + WALL.to]); expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(54)
    }
    expect(seen).toBeGreaterThan(20); expect(high).toBeGreaterThan(33)
  })
  it('falls with the street to the east', () => { expect(land.at(...at(0, 2))).toBeCloseTo(FOOT, 0); expect(land.at(...at(-13, 2)) - land.at(...at(22, 2))).toBeGreaterThan(0.7) })
})

const floor = new Floor(ground(), land), lies = (x: number, z: number) => floor.at(x, z), built = (part: (s: Shape) => unknown) => { const s = new Shape(); part(s); return s }, points = (s: Shape) => measured(s, CALATRAVAS, BASE), inBox = (all: Point[], [a, b, c, d]: number[], w0: number, w1: number) => all.filter(([u, v, w]) => u > a && u < b && v > c && v < d && w > w0 && w < w1)
/** How far the nearest thing stands behind the wall where one looks straight at it. */
const behind = (s: Shape, all: Point[], u: number, v: number) => {
  let best = -Infinity
  for (let i = 0; i < s.idx.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => all[s.idx[i + k]]), d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-7) continue
    const p = ((b[1] - c[1]) * (u - c[0]) + (c[0] - b[0]) * (v - c[1])) / d, q = ((c[1] - a[1]) * (u - c[0]) + (a[0] - c[0]) * (v - c[1])) / d; if (p < 0 || q < 0 || p + q > 1) continue
    best = Math.max(best, p * a[2] + q * b[2] + (1 - p - q) * c[2])
  }
  return best
}
const whole = built((s) => church.build(s, lies)), all = points(whole), carved = church.figures!(lies), named = (name: string) => carved.filter((f) => f.name === name).map((f) => ({ ...f, at: axes(CALATRAVAS, f.x, f.z), v: f.y - BASE }))

describe('the red front of the church', () => {
  const s = built(front), mine = points(s)
  it('is a whole wall between its corners, the door and the window set back in it', () => {
    for (let u = -5.9; u < 6; u += 0.47) for (let v = PLINTH + 0.1; v < TOP[0]; v += 0.53) { const w = behind(s, mine, u, v), open = (Math.abs(u) < DOORWAY.half && v < 5.6) || (Math.abs(u) < NICHE.half && v > NICHE.foot && v < CORNICE[0]) || Math.hypot(u, v - ROSE.v) < ROSE.r || (Math.abs(Math.abs(u) - SAINT.u) < SAINT.half && v > SAINT.foot && v < 13.7); expect(w, `${u}, ${v}`).toBeGreaterThan(open ? -0.65 : STEP - 0.02); expect(w).toBeLessThan(STEP + 0.75) }
    expect(behind(s, mine, 0.5, 2)).toBeLessThan(STEP - 0.3); expect(behind(s, mine, 0.55, ROSE.v + 0.1)).toBeLessThan(STEP)
  })
  it('ends in a gable with a cross on its point', () => { expect(highest(mine)).toBeCloseTo(CROSS + 0.12, 1); for (const e of [-1, 1]) { expect(highest(inBox(mine, e > 0 ? [5.6, 7, 15, 20] : [-7, -5.6, 15, 20], -1, 1.2))).toBeLessThan(TIP - 1.2); expect(behind(s, mine, e * 3, 16.4)).toBeGreaterThan(STEP - 0.02) } expect(near(mine, 0, STEP + 0.06, 0.5).some((p) => p[1] > TIP)).toBe(true) })
  it('has a flower of eight petals in its round window', () => { for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, d = k % 2 ? 1.16 : 0.9; expect(behind(s, mine, Math.sin(a) * d, ROSE.v + Math.cos(a) * d), String(k)).toBeGreaterThan(STEP - 0.2) } })
  it('has Our Lady over the door and a saint on either side of the window, each in a niche', () => {
    const [lady] = named('virgin'), [left] = named('alferez'), [right] = named('abad'); expect(lady.at[0]).toBeCloseTo(0, 3); expect(lady.v).toBeGreaterThan(NICHE.foot); expect(lady.v + 2.01 * lady.size!).toBeLessThan(CORNICE[0] + 0.1)
    for (const [f, e] of [[left, -1], [right, 1]] as const) { expect(f.at[0]).toBeCloseTo(e * SAINT.u, 3); expect(f.v).toBeGreaterThan(SAINT.foot); expect(f.v + 2.1 * f.size!).toBeLessThan(SAINT.from + SAINT.half); expect(Math.abs(f.at[1])).toBeLessThan(0.3) }
  })
})
describe('the wings of the church', () => {
  const s = built(wings), mine = points(s)
  it('go down to the pavement along the street, which falls away from them', () => { for (let u = -13.5; u < 22.8; u += 0.9) { const [x, z] = at(u, 0.4), foot = lies(x, z) - BASE, wall = behind(whole, all, u, foot - 0.06); expect(wall, String(u)).toBeGreaterThan(-0.8); expect(wall, String(u)).toBeLessThan(0.6) } })
  it('have a second door under an arch and three caged windows over the band', () => { expect(behind(s, mine, GATE.u + 0.5, 2.6)).toBeLessThan(-0.6); expect(behind(s, mine, GATE.u + GATE.half + 0.2, 2.6)).toBeGreaterThan(0.05); for (const u of LIGHTS) { expect(inBox(mine, [u - 1, u + 1, 6.1, 8.4], 0.1, 0.2).length, String(u)).toBeGreaterThan(40); expect(behind(s, mine, u + 0.07, 7.02)).toBeLessThan(0.15) } })
  it('carry beasts two by two along the edge of the roof, a shield between them that they look at', () => {
    const [beasts, shields] = [named('grifo'), named('rodela')]; expect(beasts).toHaveLength(shields.length * 2); expect(shields.length).toBeGreaterThan(4)
    for (const g of shields) { const pair = beasts.filter((b) => Math.abs(b.at[1] - g.at[1]) < 0.1 && Math.abs(b.at[0] - g.at[0]) < 2.2).sort((a, b) => a.at[0] - b.at[0]); expect(pair).toHaveLength(2); expect(pair[0].at[0] + pair[1].at[0]).toBeCloseTo(2 * g.at[0], 3); expect(Math.cos(pair[0].turn - CALATRAVAS.turn)).toBeCloseTo(1, 3); expect(Math.cos(pair[1].turn - CALATRAVAS.turn)).toBeCloseTo(-1, 3); expect(over(whole, all, g.at[0], g.at[1])).toBeCloseTo(g.v, 1) }
  })
  it('have a bell that hangs free in its little house', () => { expect(behind(s, mine, GATE.u + 0.2, 10.55)).toBeLessThan(0.36); const bell = inBox(mine, [15.1, 16.1, 10.5, 11.3], -0.45, 0.45); expect(bell.length).toBeGreaterThan(30) })
})
describe('the dome of the church', () => {
  const s = built(dome), mine = points(s), [du, dw] = DOME
  it('rises on eight sides over a square block, slate over cream walls, its cross over forty metres', () => { expect(highest(mine)).toBeGreaterThan(40); expect(highest(mine)).toBeLessThan(43); expect(over(s, mine, du + 6.6, dw + 6.6)).toBeCloseTo(SQUARE.eaves + 0.13, 1); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; expect(over(s, mine, du + Math.sin(a) * (DRUM.far - 0.2), dw + Math.cos(a) * (DRUM.far - 0.2)), String(k)).toBeGreaterThan(DRUM.eaves - 0.3); expect(over(s, mine, du + Math.sin(a) * 4, dw + Math.cos(a) * 4)).toBeGreaterThan(27) } })
  it('has no hole between drum, shell and lantern', () => { for (let r = 0.2; r < 7.2; r += 0.35) for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8 + 0.03; expect(over(s, mine, du + Math.sin(a) * r, dw + Math.cos(a) * r), `${r}, ${k}`).toBeGreaterThan(r < LAMP.far ? LAMP.eaves : DRUMFOOT) } expect(SHELL[0][1]).toBeLessThan(DRUM.eaves + 0.1) })
  it('can be seen over the gable from the other side of the street', () => { const eye: Spot = [0, 26], high = 1.8, slope = (v: number, w: number) => (v - high) / (eye[1] - w); expect(slope(DRUM.eaves, dw + DRUM.far)).toBeGreaterThan(slope(CROSS, STEP) * 0.9); expect(slope(LAMP.eaves, dw)).toBeGreaterThan(slope(CROSS, STEP)) })
})
describe('the church as a whole', () => {
  it('leaves no hole over its rooms', () => { for (let u = -13.4; u < 22.6; u += 1.3) for (let w = -21; w < -0.4; w += 1.3) if (PARTS.some((p) => within(p.ring, u, w) > 0.5)) expect(over(whole, all, u, w), `${u}, ${w}`).toBeGreaterThan(8) })
  it('stands within its walls but for cornices, and keeps the pavement free', () => { for (const [u, v, w] of all) if (v < 3) expect(w, `${u}, ${v}`).toBeLessThan(0.56) })
  it('is sound: every corner a number, every facet a face', () => { expect(whole.pos.every(Number.isFinite)).toBe(true); expect(Math.max(...[...whole.idx].slice(0, 5000))).toBeLessThan(whole.corners); expect(whole.idx.length % 3).toBe(0) })
  it('stands in the game once, with lamps that do not stand in anybody\'s way', () => { expect(calatravas).toEqual([church]); for (const l of church.lamps) expect(l.high).toBeGreaterThan(3); expect(HALF).toBeLessThan(6.2) })
})
describe('Iglesia de las Calatravas as a sight', () => {
  it('is found by riding up to it', () => { const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }, s = sights.find((q) => q.name === 'Iglesia de las Calatravas')!; for (const [x, z] of [at(0, 3), at(15, 4)] as Spot[]) { expect(Math.hypot(x - s.x, z - s.z)).toBeLessThan(s.near); expect(field.wall(x, z)).toBeGreaterThan(1) } })
})
