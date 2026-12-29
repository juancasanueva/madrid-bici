import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { cruz } from '../src/city/cruz'
import { AXES, HIGH } from '../src/city/cruz/front'
import { BALL, BASE, CROWN, EAVES, RIDGE, SPIRE, TIP } from '../src/city/cruz/plan'
import { at, BACK, BRIDGE, COURTS, HALF, HOUSE, ORFEO, PALACE, RIM, TOWER, YOUNG } from '../src/city/cruz/places'
import { COLUMNS, GABLE, GATES, MAST, WIDE } from '../src/city/cruz/portal'
import { MIDDLE, WINDOW } from '../src/city/cruz/towers'
import { Floor } from '../src/city/floor'
import { Shape, STUFF } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, type Point } from './solid'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), SLABS = 2, WATER = 6
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }

describe('the axes of the Palacio de Santa Cruz', () => {
  it('run along its front and out to the square, and back again', () => { const [u, w] = axes(PALACE, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); const [a, b] = axes(PALACE, ORFEO.x, ORFEO.z); expect(a).toBeCloseTo(16.5, 0); expect(b).toBeCloseTo(21.3, 0) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/cruz.py', 'utf8'); for (const n of [PALACE.x, PALACE.z, PALACE.turn, TOWER, RIM, HALF, BACK]) expect(py).toContain(String(n))
    for (const [u, w] of [...HOUSE, ...YOUNG, BRIDGE, [ORFEO.x, ORFEO.z]]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
    for (const c of COURTS) expect(py).toContain(`(${c.join(', ')})`)
  })
})

describe('the ground of the Palacio de Santa Cruz', () => {
  it('lets nobody through both houses, and everybody round the fountain and up to the front', () => {
    for (const [u, w] of [[0, -4], [-27, -4], [27, -4], [0, -20], [25, -30], [-25, -30], [0, -60], [-27, -75], [27, -73]] as [number, number][]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 4], [-20, 5], [20, 5], [16, 28], [8, 21]] as [number, number][]) { expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1.5); expect(tag(...at(u, w))).toBeLessThan(9) }
  })
  it('is paved where the fountain stands, which brings a basin of its own', () => {
    for (const [x, z] of [[0, 0], [2, 0], [0, -2], [-1.5, 1.5]]) expect(tag(ORFEO.x + x, ORFEO.z + z)).not.toBe(WATER)
    for (let k = 0; k < 12; k++) expect(tag(ORFEO.x + Math.sin(k / 2) * 3.6, ORFEO.z + Math.cos(k / 2) * 3.6)).toBe(SLABS)
    expect(town.ponds.some((p) => p.some(([x, z]) => Math.hypot(x - ORFEO.x, z - ORFEO.z) < 6))).toBe(false)
  })
  it('keeps of the palace only what throws shade', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const [u, w] = axes(PALACE, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (![HOUSE, YOUNG].some((r) => within(r, u, w) > 0.35)) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3, `${u}, ${w}`).toBeGreaterThanOrEqual(64)
    }
    expect(many).toBeGreaterThan(8); expect(high).toBeGreaterThan(20)
  })
})

const pavement = (x: number, z: number) => floor.at(x, z)
const find = (name: string) => cruz.find((t) => t.name === name)!

describe('the Palacio de Santa Cruz', () => {
  const palace = find('Palacio de Santa Cruz'); let s: Shape, all: Point[]
  beforeAll(() => { s = new Shape(); palace.build(s, pavement); all = measured(s, PALACE, BASE) })
  const free = (u0: number, u1: number, v0: number, v1: number, w0: number, w1: number) => { for (let i = 0; i < s.idx.length; i += 3) { const p = [0, 1, 2].map((k) => all[s.idx[i + k]]), c = [0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3); if (c[0] > u0 && c[0] < u1 && c[1] > v0 && c[1] < v1 && c[2] > w0 && c[2] < w1) return false } return true }
  const feet = (a: Spot, b: Spot, many = 9) => Array.from({ length: many }, (_, k) => { const t = 0.03 + (k * 0.94) / (many - 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], u = a[0] + (b[0] - a[0]) * t, w = a[1] + (b[1] - a[1]) * t; return { u, w, foot: near(all, u, w, l * 0.6 + 1).filter((p) => Math.abs((p[0] - u) * o[0] + (p[2] - w) * o[1]) < 0.02).reduce((m, p) => Math.min(m, p[1]), 99) } })

  it('stands on its plot, as high as the crosses on its towers, in no more than it needs', () => {
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.corners).toBeGreaterThan(60_000); expect(s.corners).toBeLessThan(260_000)
    for (const e of [-1, 1]) { const tower = near(all, e * MIDDLE[0], MIDDLE[1], 1); expect(highest(tower)).toBeCloseTo(TIP, 1); expect(tower.some((p) => Math.abs(p[1] - BALL) < 0.3)).toBe(true) }
    const [u0, u1, w0] = [all.reduce((m, p) => Math.min(m, p[0]), 0), all.reduce((m, p) => Math.max(m, p[0]), 0), all.reduce((m, p) => Math.min(m, p[2]), 0)]; expect(u0).toBeGreaterThan(-HALF - 1); expect(u1).toBeLessThan(HALF + 1); expect(w0).toBeGreaterThan(BACK - 1)
  })
  it('keeps out of the way of whoever walks past it', () => { for (const [u, v, w] of all) { const y = pavement(...at(u, w)) - BASE; if (v < y + 2.4 && v > y + 0.1 && -within(HOUSE, u, w) > 0.3 && !(Math.abs(u) < WIDE + 0.15 && w < 2.05)) throw new Error(`${u}, ${v}, ${w} stands in the street`) } })
  it('has three gates between six columns that no wheel goes through, the one to the right open', () => {
    expect(palace.posts).toHaveLength(COLUMNS.length * 2); for (const p of palace.posts) { const [u, w] = axes(PALACE, p.x, p.z), y = pavement(p.x, p.z) - BASE; expect(COLUMNS.some(([a, b]) => Math.abs(Math.abs(u) - a) < 0.01 && Math.abs(w - b) < 0.01)).toBe(true); expect(near(all, u, w, 0.7).some((q) => q[1] < y)).toBe(true) }
    const shut = GATES.map(([a, b, c, d]) => !free(a + 0.15, b - 0.15, c + 0.2, d - 0.4, -0.55, 0.35)); expect(shut).toEqual([true, true, false])
  })
  it('has the arms of the king and an angel over the door, a shield on each side of a tower that looks to a street', () => {
    const list = palace.figures!(pavement), of = (n: string) => list.filter((f) => f.name === n), [angel] = of('angel'); expect(of('angel')).toHaveLength(1); expect(angel.y - BASE).toBeCloseTo(GABLE.angel, 6); expect(Math.abs(axes(PALACE, angel.x, angel.z)[0])).toBeLessThan(0.05); expect(angel.turn).toBeCloseTo(PALACE.turn, 6)
    const arms = [...of('fleece'), ...of('royal')].map((f) => ({ at: axes(PALACE, f.x, f.z), v: f.y - BASE })), high = arms.filter((a) => a.v > WINDOW[1]); expect(high).toHaveLength(4); expect(high.filter((a) => Math.abs(a.at[1]) < 0.1).map((a) => Math.round(Math.abs(a.at[0])))).toEqual([27, 27]); expect(high.filter((a) => Math.abs(Math.abs(a.at[0]) - HALF) < 0.1)).toHaveLength(2); expect(arms.some((a) => Math.abs(a.at[0]) < 0.05 && a.v > EAVES[0] - 0.2)).toBe(true)
  })
  it('is closed to the rain: slate over the front and the towers, glass over its courts', () => {
    for (const u of [-20, -12.3, 12.3, 20]) { expect(over(s, all, u, -1.5), `${u}`).toBeGreaterThan(EAVES[1] + 1); expect(over(s, all, u, -4), `${u}`).toBeGreaterThan(RIDGE - 1.2) }
    for (const [u, w] of [[29.5, -15], [-29.5, -20], [10, -33], [-10, -33], [0, -20], [0, -8], [25, -20], [-25, -20], [12, -30]]) { const v = over(s, all, u, w); expect(v, `${u}, ${w}`).toBeGreaterThan(EAVES[1]); expect(v, `${u}, ${w}`).toBeLessThan(RIDGE + 0.2) }
    for (const [a, b, c, d] of COURTS) for (const [p, q] of [[0.5, 0.5], [0.1, 0.1], [0.9, 0.2]]) { const v = over(s, all, a + (c - a) * p + 0.03, b + (d - b) * q + 0.05); expect(v).toBeGreaterThan(14); expect(v).toBeLessThan(17.6) }
    for (const e of [-1, 1]) for (const [u, w, low, high] of [[4.2, 0.3, CROWN[1], 22.7], [0.3, -4.2, CROWN[1], 22.7], [3, 3, CROWN[1], 25], [0.7, 0.4, SPIRE, 34]]) { const v = over(s, all, e * MIDDLE[0] + u, MIDDLE[1] + w); expect(v, `${u}, ${w}`).toBeGreaterThan(low); expect(v, `${u}, ${w}`).toBeLessThan(high) }
  })
  it('goes down into the ground along all its walls, with the streets that fall to the west', () => {
    for (const [a, b] of [[HOUSE[0], [-WIDE, 0]], [[WIDE, 0], HOUSE[1]], [HOUSE[1], HOUSE[2]], [HOUSE[2], HOUSE[3]], [HOUSE[3], HOUSE[0]]] as [Spot, Spot][]) for (const { u, w, foot } of feet(a, b)) expect(foot, `${u}, ${w}`).toBeLessThan(pavement(...at(u, w)) - BASE)
  })
  it('has a window with a balcony over each window of the ground floor, on both halves of the front alike', () => {
    const glass = all.filter((p, i) => s.feel[i * 4 + 3] === STUFF.glass && p[2] > -0.5 && p[2] < 0 && p[1] > HIGH[0] && p[1] < HIGH[1]); for (const e of [-1, 1]) for (const c of AXES) { expect(glass.some((p) => Math.abs(p[0] - e * c) < 1.1), `${e * c}`).toBe(true); expect(highest(near(all, e * c, 0.45, 1.6).filter((p) => p[2] > 0.4 && p[1] < 9))).toBeCloseTo(HIGH[0] + 1, 0) }
  })
  it('flies its flag behind the angel and lights its door from both sides', () => { const [flag] = palace.flags!(pavement), [u, w] = axes(PALACE, flag.x, flag.z); expect(u).toBeCloseTo(0, 6); expect(w).toBeCloseTo(MAST.w, 6); expect(flag.y - BASE).toBeGreaterThan(GABLE.angel + 5); const at = palace.lamps.map((l) => axes(PALACE, l.x, l.z)); expect(at[0][0] + at[2][0]).toBeCloseTo(0, 6); for (const [, w] of at) expect(w).toBeGreaterThan(0.5) })
})
