import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { sheets } from '../src/city/flag'
import { chamber, row, senado, senate } from '../src/city/senado'
import { CENTRE, GABLE, PILLARS, POINT, ROUND, UPPER } from '../src/city/senado/church'
import { CLOTHS, flags, LINE, PAIR, poles, ROW } from '../src/city/senado/flags'
import { AXIS, BAYS, COLUMNS, DOORS } from '../src/city/senado/front'
import { FENCES, garden, LAMPS } from '../src/city/senado/garden'
import { angle, COLUMNS as HALLS, FLOOR, GLASS, NAME, PITCH } from '../src/city/senado/hall'
import { DIE, monument, SHAFT } from '../src/city/senado/monument'
import { at, BED, CORNER, GARDEN, HALL, HOUSES, LEVEL, PAVED, ring, SENATE, TERRACE, WINGS, type Part } from '../src/city/senado/places'
import { BASE, CORNICE, TOP } from '../src/city/senado/plan'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, type Point } from './solid'
import { field, ground, land, town } from './town'

const PARTS: Part[] = Object.values(HOUSES), MODERN: Part[] = Object.values(WINGS)
const floor = new Floor(ground(), land), tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the axes of the Senate', () => {
  it('run along its front and out to the square, and back again', () => { const [u, w] = axes(SENATE, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(10, 0)[1]).toBeLessThan(SENATE.z); expect(at(0, 10)[0]).toBeGreaterThan(SENATE.x) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/senado.py', 'utf8'); for (const n of [SENATE.x, SENATE.z, SENATE.turn, HALL.r, HALL.from, HALL.to, HALL.drum, HALL.heads, LEVEL, ...[...PARTS, ...MODERN].map((p) => p.eaves)]) expect(py).toContain(String(n))
    for (const [u, w] of [...[...PARTS, ...MODERN].flatMap((p) => p.ring), ...GARDEN, ...PAVED, ...TERRACE, [HALL.u, HALL.w], CORNER]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`); expect(py).toContain(`(${BED.u}, ${BED.w}, ${BED.r})`)
  })
})

describe('the ground of the Senate', () => {
  it('lets nobody through its houses, and everybody up to the porch and along the back', () => {
    for (const [u, w] of [[8, -5], [30, -5], [70, -5], [50, -20], [30, -20], [87, -30], [50, -40], [30, -80], [44, -60], [80, -80]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[8, 1.8], [30, 1.8], [49.4, 1.8], [80, 1.8], [50, 10], [20, -50], [93.5, -20]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the houses only what throws shade, and no shop in them', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')), at_ = (p: Part, s: Spot) => within(p.ring, ...s) > 0.5; let old = 0, late = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const spot = axes(SENATE, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2), round = Math.hypot(spot[0] - HALL.u, spot[1] - HALL.w) < HALL.r - 1 && spot[0] < 45
      if (![...PARTS, ...MODERN].some((p) => at_(p, spot)) && !round) continue
      const b = walls[o + WALL.block] * BLOCK.width; round ? late++ : old++; expect(blocks[b + BLOCK.flags] >> 3, String(spot)).toBeGreaterThanOrEqual(64)
    }
    expect(old).toBeGreaterThan(30); expect(late).toBeGreaterThan(15)
  })
  it('has a garden of grass about a paved forecourt, planes in the grass, and no tree before the porch', () => {
    const paved = new Set(([[10, 4], [30, 6], [49.4, 6], [75, 5], [41, 18], [60, 20], [33.8, 31.6]] as Spot[]).map(([u, w]) => tag(u, w))), grass = new Set(([[10, 15], [26, 24], [70, 25], [55, 40], [50.5, 19.2]] as Spot[]).map(([u, w]) => tag(u, w)))
    expect(paved.size).toBe(1); expect(grass.size).toBe(1); expect([...grass][0]).not.toBe([...paved][0])
    const trees = town.trees.map((t) => axes(SENATE, t[0], t[1])).filter((p) => within(GARDEN, ...p) > 0); expect(trees.length).toBeGreaterThan(20); for (const p of trees) expect(within(PAVED, ...p), String(p)).toBeLessThan(0)
  })
  it('has a level terrace under the columns of the hall, over the Calle de Bailén', () => {
    for (const deg of [145, 160, 180, 195, 250]) expect(floor.at(...at(...ring(deg, HALL.r + 1.2))), String(deg)).toBeCloseTo(LEVEL, 1)
    expect(land.at(...at(0, -72))).toBeLessThan(LEVEL - 1)
  })
})

const lies = (x: number, z: number) => floor.at(x, z), built = (t: { build: (s: Shape, g: typeof lies) => unknown }) => { const s = new Shape(); t.build(s, lies); return s }
const seen = (list: Point[], u0: number, u1: number, v0: number, v1: number) => list.filter(([u, v]) => u >= u0 && u <= u1 && v >= v0 && v <= v1), sound = (s: Shape) => s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite) && s.tone.every(Number.isFinite)

describe('the Senate', () => {
  const s = built(senate), all = measured(s, SENATE, BASE), facing = all.filter(([, , w]) => w > -0.8 && w < 3)
  it('stands on its plot, no further out than the steps of its doors', () => { expect(sound(s)).toBe(true); for (const [u, v, w] of all) expect(Math.max(...PARTS.map((p) => within(p.ring, u, w))), `${u}, ${v}, ${w}`).toBeGreaterThan(-2.4) })
  it('reaches down to the ground all round', () => {
    for (const [u, w] of [[8, 0.1], [20, 0.2], [30, 0.1], [60, 0.2], [84, 0.2], [93, -34.5], [95.2, -43.6], [50, -43.7], [5, -43.7], [0, -38], [0, -30], [-4.1, -1]] as Spot[]) { const foot = near(all, u, w, 11).reduce((m, p) => Math.min(m, p[1]), 99); expect(foot, `${u}, ${w}`).toBeLessThan(land.at(...at(u, w)) - BASE) }
  })
  it('is closed under its roofs', () => { for (let u = -3; u < 95; u += 1.7) for (let w = -43; w < 0; w += 1.7) { const list = PARTS.filter((p) => within(p.ring, u, w) > 0.6); if (list.length) expect(over(s, all, u, w), `${u}, ${w}`).toBeGreaterThan(Math.max(...list.map((p) => p.eaves)) - 1.2) } })
  it('has a window in every bay of all three floors, and three more over the porch', () => {
    const panes = (v0: number, v1: number) => { const us = facing.filter(([, v, w]) => v > v0 && v < v1 && w < -0.12).map(([u]) => u); return [...BAYS, ...DOORS.map((d) => AXIS + d)].filter((c) => us.some((u) => Math.abs(u - c) < 0.75)).length }
    expect(panes(1.3, 3.3)).toBeGreaterThanOrEqual(BAYS.length); expect(panes(5.95, 7.7)).toBeGreaterThanOrEqual(BAYS.length); expect(panes(11.2, 12.15)).toBe(BAYS.length + 3)
  })
  it('has a cornice over the first floor that comes forward over the four columns of the porch', () => {
    const out = (u0: number, u1: number) => Math.max(...seen(facing, u0, u1, CORNICE[0], CORNICE[1]).map((p) => p[2])); expect(out(45, 54)).toBeGreaterThan(out(60, 76) + 0.9); expect(out(22.3, 40)).toBeCloseTo(0.75, 1)
    for (const c of COLUMNS) for (const v of [2, 7.5]) expect(seen(facing, AXIS + c - 0.4, AXIS + c + 0.4, v - 1.6, v + 1.6).filter((p) => p[2] > 0.9).length, `${c} ${v}`).toBeGreaterThan(8); expect(highest(near(all, 65, 0, 3))).toBeCloseTo(TOP + 0.66, 1)
  })
  it('has the old church at its left: four pillars, a round window, a gable over the name, two points with balls', () => {
    expect(highest(seen(facing, CENTRE - 3, CENTRE + 3, 0, 24).filter((p) => p[2] > 0.5))).toBeCloseTo(GABLE.tip, 0); for (const e of [-1, 1]) expect(highest(near(all, CENTRE + e * PILLARS[1], -0.42, 0.4))).toBeCloseTo(POINT.top, 1)
    expect(seen(facing, CENTRE - 2.6, CENTRE + 2.6, 14.6, 15.5).filter((p) => p[2] > 0.015 && p[2] < 0.08).length).toBeGreaterThan(60); expect(near(all, CENTRE, 0, 1.6).filter((p) => Math.abs(Math.hypot(p[0] - CENTRE, p[1] - ROUND.v) - ROUND.r) < 0.01).length).toBeGreaterThan(40)
    expect(senate.figures!(lies).filter((f) => f.name === 'capital')).toHaveLength(4); expect(senate.figures!(lies).filter((f) => f.name === 'royal')).toHaveLength(1); expect(UPPER.top).toBeLessThan(GABLE.tip)
  })
})

describe('the flags of the Senate', () => {
  const list = flags(lies)
  it('are nineteen in a row and two higher ones, each on a pole of its own', () => {
    expect(list).toHaveLength(21); expect(new Set(ROW).size).toBe(19); expect(new Set(list.map((f) => f.cloth)).size).toBe(21); expect(row.posts).toHaveLength(21)
    list.forEach((f, i) => { const [u, w] = axes(SENATE, f.x, f.z), [a, b] = i < 19 ? poles[i] : [PAIR.u[i - 19], PAIR.w]; expect(u).toBeCloseTo(a, 5); expect(w).toBeCloseTo(b, 5); expect(f.y - lies(f.x, f.z)).toBeGreaterThan(i < 19 ? LINE.high - 0.3 : PAIR.high - 0.3) })
  })
  it('blow side by side: none reaches the cloth of the next', () => { const [a, b] = list, l = Math.hypot(...a.way), apart = Math.abs((b.x - a.x) * a.way[1] - (b.z - a.z) * a.way[0]) / l; expect(apart).toBeGreaterThan(0.45) })
  it('are painted in their own colours, those of the country left as they are', () => {
    const all = sheets(Object.values(CLOTHS)), at_ = (k: number, u: number, v: number) => [...all.subarray(((k * 64 + Math.floor(v * 64)) * 96 + Math.floor(u * 96)) * 4).subarray(0, 4)], names = Object.keys(CLOTHS)
    expect(all).toHaveLength(names.length * 96 * 64 * 4); const [r, g, b, a] = at_(names.indexOf('andalucia'), 0.1, 0.9); expect(g).toBeGreaterThan(r + 50); expect(g).toBeGreaterThan(b + 30); expect(a).toBe(255); expect(Math.min(...at_(names.indexOf('andalucia'), 0.1, 0.5))).toBeGreaterThan(200)
    const eu = at_(0, 0.03, 0.03); expect(eu[2]).toBeGreaterThan(eu[0] + 100); expect(Array.from({ length: 96 }, (_, i) => at_(0, (i + 0.5) / 96, 0.833)[0]).some((x) => x > 200)).toBe(true); expect(list[19].cloth).toBeUndefined()
  })
})

describe('the garden of the Senate', () => {
  it('has a fence with three gates one can ride through', () => { for (const [u, w] of [[-3.9, 2.6], [33.3, 33.4], [83.9, 3.2]] as Spot[]) { const [x, z] = at(u, w); for (const p of garden.posts) expect(Math.hypot(p.x - x, p.z - z) - p.r, `${u}`).toBeGreaterThan(1.3) } const s = built(garden), all = measured(s, SENATE, BASE); expect(sound(s)).toBe(true); for (const line of FENCES) for (const p of line) { const y = lies(...at(...p)) - BASE; expect(highest(near(all, ...p, 0.3)) - y).toBeGreaterThan(1.2) } })
  it('has lamps that stand on the paving', () => { for (const [u, w, v] of LAMPS) expect(lies(...at(u, w)) - BASE, `${u}`).toBeCloseTo(v, 0); expect(senado.filter((t) => t.name.startsWith('lantern'))).toHaveLength(LAMPS.length) })
  it('has the statesman on his column, twelve metres up, the figures at its foot before and behind', () => {
    const s = built(monument), y = lies(...at(BED.u, BED.w)), all = measured(s, SENATE, y), f = monument.figures!(lies), of = (n: string) => f.find((q) => q.name === n)!; expect(sound(s)).toBe(true); expect(highest(all)).toBeCloseTo(SHAFT.stand, 1); expect(of('canovas').y - y).toBeCloseTo(SHAFT.stand, 1)
    const [a] = axes(SENATE, of('historia').x, of('historia').z), [b] = axes(SENATE, of('duelo').x, of('duelo').z); expect(a).toBeLessThan(BED.u - 1); expect(b).toBeGreaterThan(BED.u + 1); expect(DIE.cornice).toBeLessThan(SHAFT.foot); for (const [u, , w] of all) expect(Math.hypot(u - BED.u, w - BED.w)).toBeLessThan(BED.r)
  })
})

describe('the round hall', () => {
  const s = built(chamber), all = measured(s, SENATE, BASE), out = (p: Point) => Math.hypot(p[0] - HALL.u, p[2] - HALL.w)
  it('has sixteen columns under a drum in nine double bands', () => {
    expect(sound(s)).toBe(true); expect(HALLS.many).toBe(16); expect((HALL.drum - HALL.heads) / PITCH).toBeCloseTo(9, 1); for (let i = 0; i < HALLS.many; i++) { const list = near(all, ...ring(angle(i), HALLS.far), 0.6).filter((p) => p[1] < HALL.heads + 0.05); expect(highest(list)).toBeCloseTo(HALL.heads, 1); expect(Math.min(...list.map((p) => p[1]))).toBeLessThan(FLOOR + 0.05) }
    for (let d = HALL.from + 2; d < HALL.to - 2; d += 7) { const list = near(all, ...ring(d, HALL.r), 1.6).filter((p) => p[1] > HALL.heads - 0.01 && out(p) > HALL.r - 0.1); expect(new Set(list.map((p) => p[1].toFixed(2))).size, `${d}`).toBeGreaterThan(18) }
  })
  it('has glass behind them and its name in steel on the drum', () => { const glass = all.filter((p) => Math.abs(out(p) - 22.28) < 0.12 && p[1] > GLASS[0] - 0.01 && p[1] < GLASS[1] + 0.01); expect(glass.length).toBeGreaterThan(200); const name = near(all, ...ring(NAME.deg), 4.2).filter((p) => out(p) > HALL.r + 0.1 && p[1] > NAME.foot - 0.05 && p[1] < NAME.foot + NAME.high + 0.05); expect(name.length).toBeGreaterThan(100) })
  it('is closed under its roofs', () => { const whole = [...Array.from({ length: 40 }, (_, i) => ring(HALL.to - ((HALL.to - HALL.from) * i) / 39)), CORNER] as Spot[]; for (let u = 22; u < 108; u += 2.3) for (let w = -111; w < -46; w += 2.3) { const top = Math.max(...MODERN.filter((p) => within(p.ring, u, w) > 0.7).map((p) => p.eaves), within(whole, u, w) > 0.7 ? HALL.drum : -99); if (top > -99) expect(over(s, all, u, w), `${u}, ${w}`).toBeGreaterThan(top - 0.9) } })
  it('lets nobody onto its terrace', () => { const [x, z] = at(6.4, -62); expect(chamber.posts.some((p) => Math.hypot(p.x - x, p.z - z) < 1)).toBe(true); expect(chamber.shut).toHaveLength(1); const from = near(all, 6.6, -63.5, 1); expect(Math.min(...from.map((p) => p[1]))).toBeLessThan(land.at(...at(4.6, -64)) - BASE) })
})
