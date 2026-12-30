import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { academia, academy } from '../src/city/academia'
import { FENCES, garden, GATE as POSTS, HEDGES, NOOK } from '../src/city/academia/garden'
import { BAY, THREE } from '../src/city/academia/hall'
import { ACADEMY, at, GARDEN, HOUSES, inGarden, PAVED, type Part } from '../src/city/academia/places'
import { BASE, CORNICE, DEEP, HIGH, LOW, MAIN, TOP } from '../src/city/academia/plan'
import { COLUMNS, from, HALF, OUT, PORCH, STEPS } from '../src/city/academia/porch'
import { CHIMNEYS, COURT, over as tiles, RIDGE, UP } from '../src/city/academia/roofs'
import { BALCONY, BAYS, FIELDS, GATE, PANELS, PRADO, WAY } from '../src/city/academia/walls'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { Shape } from '../src/city/shape'
import { divided, type Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, type Point } from './solid'
import { field, ground, land, town } from './town'

const PARTS: Part[] = Object.values(HOUSES)
const floor = new Floor(ground(), land), tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the axes of the Academia', () => {
  it('run along the Calle de Felipe IV towards the Prado and out to the street', () => { const [u, w] = axes(ACADEMY, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[0]).toBeLessThan(ACADEMY.x); expect(at(0, 10)[1]).toBeLessThan(ACADEMY.z) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/academia.py', 'utf8'); for (const n of [ACADEMY.x, ACADEMY.z, ACADEMY.turn, ...PARTS.map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...PARTS.flatMap((p) => p.ring), ...GARDEN, ...PAVED]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Academia', () => {
  it('lets nobody through its walls, and everybody along the street and up to the porch', () => {
    for (const [u, w] of [[0, -4], [-15, -3], [18, -20], [0, -24], [-26, -15], [-10, -15]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 2.2], [-20, 2.2], [20, 2.2], [28.5, -14]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the house only what throws shade, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let seen = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(ACADEMY, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!PARTS.some((p) => within(p.ring, ...spot) > 0.4)) continue
      seen++; expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64)
    }
    expect(seen).toBeGreaterThan(12)
  })
  it('has a garden of grass before the porch, a paved way to it from the gate, trees beside that way and none in it', () => {
    const paved = new Set(([[27, -7], [27, -14], [27, -24], [37, -6]] as Spot[]).map(([u, w]) => tag(u, w))), grass = new Set(([[38, -20], [40, -13], [27, -2], [33, -26]] as Spot[]).map(([u, w]) => tag(u, w)))
    expect(paved.size).toBe(1); expect(grass.size).toBe(1); expect([...grass][0]).not.toBe([...paved][0]); expect(inGarden(...at(30, -14))).toBe(true); expect(inGarden(...at(30, 3))).toBe(false)
    const trees = town.trees.map((t) => axes(ACADEMY, t[0], t[1])), mine = trees.filter((p) => within(GARDEN, ...p) > 0); expect(mine.length).toBeGreaterThan(6); for (const p of mine) expect(within(PAVED, ...p), String(p)).toBeLessThan(0)
  })
  it('has planes along the pavement, none before the door nor in the road', () => {
    const row = town.trees.filter((t) => { const [u, w] = axes(ACADEMY, t[0], t[1]); return Math.abs(u) < 22 && w > 1 && w < 10 }); expect(row.length).toBeGreaterThan(4)
    for (const t of row) { expect(Math.abs(axes(ACADEMY, t[0], t[1])[0])).toBeGreaterThan(3); expect(field.road(t[0], t[1]), String(t)).toBeLessThan(-0.4) }
  })
})

const lies = (x: number, z: number) => floor.at(x, z), built = (t: { build: (s: Shape, g: typeof lies) => unknown }) => { const s = new Shape(); t.build(s, lies); return s }
const seen = (list: Point[], u0: number, u1: number, v0: number, v1: number) => list.filter(([u, v]) => u >= u0 && u <= u1 && v >= v0 && v <= v1), sound = (s: Shape) => s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite) && s.tone.every(Number.isFinite)
const house = built(academy), all = measured(house, ACADEMY, BASE), street = all.filter((p) => p[2] > -0.8 && p[2] < 1.4)

describe('the walls of the Academia', () => {
  it('have eleven bays on the street, three floors of windows, one of them the door', () => {
    expect(sound(house)).toBe(true); expect(BAYS).toHaveLength(11); expect(BAYS[5]).toBe(0); expect(BAYS[1] - BAYS[0]).toBeCloseTo(3.75, 6)
    for (const c of BAYS) for (const [half, sill, head] of c ? [LOW, MAIN, HIGH] : [HIGH]) for (const u of [c - half, c + half]) for (const v of [sill, head]) expect(street.some((p) => Math.abs(p[0] - u) < 0.01 && Math.abs(p[1] - v) < 0.01), `${u}, ${v}`).toBe(true)
  })
  it('go down to the pavement all round and up to the gutter', () => {
    const [E, W, S, B] = HOUSES.main.ring as Spot[], [near_, , , far] = HOUSES.hall.ring as Spot[]
    for (const [a, b] of [[E, W], [W, S], [S, B], [far, near_]] as [Spot, Spot][]) {
      for (const [u, w] of [a, b]) { const list = near(all, u, w, 1.2); expect(Math.min(...list.map((p) => p[1])), `${u}, ${w}`).toBeCloseTo(DEEP, 1); expect(highest(list), `${u}, ${w}`).toBeGreaterThan(TOP - 0.05) }
      for (const [u, w] of divided([a, b], 1)) expect(lies(...at(u, w)) - BASE, `${u}, ${w}`).toBeGreaterThan(DEEP + 0.3)
    }
  })
  it('have the door in the middle under a balcony, the name between them, a globe on either side', () => {
    const name = seen(street, -1.75, 1.75, 6.35, 6.62).filter((p) => p[2] > 0.22 && p[2] < 0.26); expect(name.length).toBeGreaterThan(300); expect(WAY.half).toBeLessThan(GATE); expect(highest(street.filter((p) => p[2] > 0.9 && p[2] < BALCONY.out + 0.1 && Math.abs(p[0]) < BALCONY.half + 0.1 && p[1] < 9))).toBeCloseTo(BALCONY.rail, 1)
    expect(academy.halos).toHaveLength(2); for (const h of academy.halos!) { const [u, w] = axes(ACADEMY, h.x, h.z); expect(Math.abs(u)).toBeCloseTo(GATE + 0.3, 3); expect(w).toBeGreaterThan(0.3) }
  })
  it('have a carved field between every two windows of the top floor, on the hall the arms of Spain', () => {
    const figures = academy.figures!(lies), many = (n: string) => figures.filter((f) => f.name === n).length; expect(FIELDS).toHaveLength(BAYS.length + 1); expect(many('royal')).toBe(1); expect(many('rosette') + many('quill')).toBeGreaterThan(FIELDS.length * 2 + PANELS.length)
    for (const f of figures.filter((q) => q.name === 'quill')) expect(f.y - BASE).toBeGreaterThan(TOP - 3); for (const c of PANELS) for (const w of PRADO) expect(Math.abs(c - w), `${c}, ${w}`).toBeGreaterThan(HIGH[0] + 0.66)
  })
  it('have three great bays on the Calle de Moreto, an arch over a ledge over a barred window', () => {
    const [near_, , , far] = HOUSES.hall.ring as Spot[], mid: Spot = [(near_[0] + far[0]) / 2, (near_[1] + far[1]) / 2]; for (const c of THREE) { const list = near(all, mid[0], mid[1] + c, 1.5); for (const v of [BAY.ledge, BAY.tablets, BAY.shields]) expect(list.some((p) => Math.abs(p[1] - v) < 0.06), `${c}, ${v}`).toBe(true) }
    const f = academy.figures!(lies).find((q) => q.name === 'royal')!; expect(Math.hypot(axes(ACADEMY, f.x, f.z)[1] - mid[1])).toBeLessThan(0.3)
  })
})

describe('the porch of the Academia', () => {
  it('has four columns between floor and beam, a gable over them', () => {
    for (const u of COLUMNS.u) { const [a, b] = from(u, COLUMNS.w), list = near(all, a, b, 0.95).filter((p) => p[1] < PORCH.beam + 0.01 && p[1] > PORCH.floor - 0.01); expect(highest(list), `${u}`).toBeCloseTo(PORCH.beam, 1); expect(Math.min(...list.map((p) => p[1])), `${u}`).toBeCloseTo(PORCH.floor, 1); expect(Math.abs(u)).toBeLessThan(HALF) }
    const top = near(all, ...from(0, OUT), 1).filter((p) => p[1] < PORCH.apex + 0.6); expect(highest(top)).toBeCloseTo(PORCH.apex + 0.52, 1)
  })
  it('has steps no higher than a foot can climb, down to the garden', () => {
    const rise = (PORCH.floor - PORCH.yard) / STEPS.many; expect(rise).toBeLessThan(0.2); const w = STEPS.from + (STEPS.many - 1) * STEPS.deep + 0.3; for (const u of [-5, 0, 5]) { const [x, z] = at(...from(u, w)); expect(Math.abs(lies(x, z) - BASE - PORCH.yard), `${u}`).toBeLessThan(0.4) }
    for (let i = 0; i < STEPS.many; i++) expect(over(house, all, ...from(3, STEPS.from + (i - 0.5) * STEPS.deep)), `${i}`).toBeGreaterThan(PORCH.floor - i * rise - 0.01)
  })
  it('has a crucible of bronze on its top, a sphinx of stone on either side, the flag behind them', () => {
    const f = academy.figures!(lies), top = f.filter((q) => q.name === 'crucible'), two = f.filter((q) => q.name === 'sphinx'); expect(top).toHaveLength(1); expect(two).toHaveLength(2); expect(top[0].of).toBe('umber'); expect(two.every((q) => q.of === 'cream')).toBe(true); expect(top[0].y).toBeGreaterThan(two[0].y + 1.4)
    const [, flag] = academy.flags!(lies), [u, w] = axes(ACADEMY, flag.x, flag.z), [a, b] = from(0, 1.45); expect(Math.hypot(u - a, w - b)).toBeLessThan(0.3); expect(flag.y - BASE).toBeGreaterThan(TOP + 1)
  })
})

describe('the roofs of the Academia', () => {
  it('leave no hole over its rooms', () => { const parts = [HOUSES.main, HOUSES.hall]; for (let u = -29; u < 22; u += 1.7) for (let w = -29; w < 0; w += 1.7) if (parts.some((p) => within(p.ring as Spot[], u, w) > 0.6)) expect(over(house, all, u, w), `${u}, ${w}`).toBeGreaterThan(TOP - 0.2) })
  it('rise from the gutter to the court and to the raised block with its glass', () => {
    expect(over(house, all, 5, -5)).toBeGreaterThan(over(house, all, 5, -1) + 1); expect(over(house, all, 5, -6.9)).toBeLessThan(RIDGE + 0.7); expect(over(house, all, -13.2, -15)).toBeGreaterThan(UP.glass - 0.5); expect(HOUSES.raised.eaves).toBe(UP.eaves); expect(over(house, all, 8.2, -15.6)).toBeLessThan(RIDGE + 1.4); expect(within(COURT, 8.2, -15.6)).toBeGreaterThan(0)
  })
  it('carry chimneys that stand in them', () => { for (const c of CHIMNEYS) { expect(within(HOUSES.main.ring as Spot[], ...c), String(c)).toBeGreaterThan(0.6); expect(over(house, all, ...c)).toBeGreaterThan(tiles(c) + 1.4); expect(tiles(c)).toBeGreaterThan(CORNICE[1]) } })
})

describe('the garden of the Academia', () => {
  const s = built(garden), rails = measured(s, ACADEMY, BASE), free = (u: number, w: number) => { const [x, z] = at(u, w); return Math.min(...garden.posts.map((p) => Math.hypot(p.x - x, p.z - z) - p.r)) }
  it('has a railing all along its edge that follows the pavement', () => { expect(sound(s)).toBe(true); for (const line of FENCES) for (const [u, w] of divided(line, 2)) { const list = near(rails, u, w, 1.8), y = lies(...at(u, w)) - BASE; expect(Math.min(...list.map((p) => p[1])), `${u}, ${w}`).toBeLessThan(y); expect(highest(list) - y, `${u}, ${w}`).toBeGreaterThan(2); expect(highest(list) - y, `${u}, ${w}`).toBeLessThan(3.6) } })
  it('has one gate, wide enough to ride through, and a free way from it to the steps', () => {
    expect(Math.hypot(POSTS[0][0] - POSTS[1][0], POSTS[0][1] - POSTS[1][1])).toBeGreaterThan(3.4); for (const [u, w] of [[42.7, -1.86], [40.5, -4], [37, -7.4], [33.6, -9.6], [31.4, -13]] as Spot[]) { expect(free(u, w), `${u}, ${w}`).toBeGreaterThan(0.95); expect(field.wall(...at(u, w))).toBeGreaterThan(1) }
    for (const line of FENCES) for (const p of divided(line, 0.4)) expect(free(...p), String(p)).toBeLessThan(0.1); for (const p of divided(NOOK, 0.4)) expect(free(...p), String(p)).toBeLessThan(0.1)
  })
  it('has hedges beside that way, in the grass', () => { const green = new Shape(); garden.leafy!(green, lies); expect(sound(green)).toBe(true); expect(green.corners).toBeGreaterThan(2000); for (const line of HEDGES) for (const p of divided(line, 1)) { expect(within(GARDEN, ...p), String(p)).toBeGreaterThan(0.4); expect(within(PAVED, ...p), String(p)).toBeLessThan(0) } })
  it('stands in the game with the house', () => { expect(academia).toEqual([academy, garden]); expect(new Set(academia.map((t) => t.name)).size).toBe(2) })
})
