import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { layout } from '../src/city/layout'
import { longoria } from '../src/city/longoria'
import { AXES, block, COLUMNS, MIDDLE, PAIR, SOUTH } from '../src/city/longoria/fronts'
import { at, BACK, behind, CORNER, DEEP, LEFT, PLOT as WHOLE, RAILING, RIGHT, ROUND, WING } from '../src/city/longoria/places'
import { BOW, BOX, DOME, GALLERY, PAVILIONS, ROOMS, TERRACE, WALLS } from '../src/city/longoria/garden'
import { BASE, CROWN, FLOOR, ROOF } from '../src/city/longoria/plan'
import { along as way, COPING, GATES, IRONWORK, kept, STREETS, stretches } from '../src/city/longoria/rail'
import { FIELDS, OUT, WINDOWS } from '../src/city/longoria/tower'
import type { Figure } from '../src/city/oriente/figures'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, type Point } from './solid'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }

/** Its whole plot, the round tower without its bow. */
const PLOT: Spot[] = [...RIGHT, ...BACK, ...[...LEFT].reverse()]

describe('the axes of the Palacio Longoria', () => {
  it('run from its round tower out to the crossing, and back again', () => { const [u, w] = axes(CORNER, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); const [a, b] = axes(CORNER, 526.7, -806.6); expect(Math.abs(a)).toBeLessThan(4); expect(b).toBeGreaterThan(15) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/longoria.py', 'utf8'); for (const n of [CORNER.x, CORNER.z, CORNER.turn, ROUND, ...DEEP]) expect(py).toContain(String(n))
    for (const [u, w] of [...RIGHT, ...LEFT, ...BACK, ...WING, ...RAILING]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Palacio Longoria', () => {
  it('lets nobody through the house, and leaves the strip behind its railing free of walls', () => {
    for (const [u, w] of [[0, 0], [0, 3], [10, -8], [-10, -8], [23, -18], [-22, -18], [8, -18], [0, -19]] as [number, number][]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 9.5], [15, -3], [-15, -2]] as [number, number][]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('has no shops behind its gates, in the walls of the houses about its garden', () => { const { shops } = layout({ blocks: new Float32Array(unpacked('city/blocks.bin.gz')), walls: wallTable(pack('city/walls.bin.gz')), land, town } as any); expect(shops.length).toBeGreaterThan(1000); expect(shops.filter((s) => behind(s.x + s.nx, s.z + s.nz))).toEqual([]) })
  it('keeps of the house only what throws shade, the round tower among it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0, bow = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const [u, w] = axes(CORNER, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2), r = Math.hypot(u, w); if (within(PLOT, u, w) < 0.35 && r > ROUND) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3, `${u}, ${w}`).toBeGreaterThanOrEqual(64); if (r < ROUND && w > 0) { bow++; expect(r).toBeLessThan(ROUND - 0.4) }
    }
    expect(many).toBeGreaterThan(12); expect(bow).toBeGreaterThan(6); expect(high).toBeGreaterThan(13)
  })
})

type Box = [u0: number, u1: number, v0: number, v1: number, w0: number, w1: number]
/** The faces that have their middle in a box, by the axes of the tower. */
const inBox = (s: Shape, all: Point[], [u0, u1, v0, v1, w0, w1]: Box) => { let n = 0; for (let i = 0; i < s.idx.length; i += 3) { const p = [0, 1, 2].map((k) => all[s.idx[i + k]]), c = [0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3); if (c[0] > u0 && c[0] < u1 && c[1] > v0 && c[1] < v1 && c[2] > w0 && c[2] < w1) n++ } return n }
/** A front from its left end to its right: a place so far along it and so far out. */
const along = ([a, b]: [Spot, Spot]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t: Spot = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { long: l, to: (d: number, out: number): Spot => [a[0] + t[0] * d - t[1] * out, a[1] + t[1] * d + t[0] * out], from: ([u, w]: Spot): Spot => [(u - a[0]) * t[0] + (w - a[1]) * t[1], -(u - a[0]) * t[1] + (w - a[1]) * t[0]] } }
const FRONTS: { name: string; line: [Spot, Spot]; middle: number; end: [Spot, Spot] }[] = [{ name: 'Calle de Fernando VI', line: [RIGHT[0], RIGHT[1]], middle: AXES[MIDDLE], end: [RIGHT[2], RIGHT[3]] }, { name: 'Calle de Pelayo', line: [LEFT[1], LEFT[0]], middle: Math.hypot(LEFT[1][0] - LEFT[0][0], LEFT[1][1] - LEFT[0][1]) - AXES[MIDDLE], end: [LEFT[3], LEFT[2]] }]

/** How far before the railing a place lies: out in the street above nought. */
const before = (u: number, w: number) => Math.max(...STREETS.map(({ a, b }) => along([a, b]).from([u, w])[1]))

describe('the Palacio Longoria', () => {
  const house = longoria.find((t) => t.name === 'Palacio Longoria')!, pavement = (x: number, z: number) => floor.at(x, z); let s: Shape, all: Point[], list: Figure[]
  const plan = (f: Figure): Spot => axes(CORNER, f.x, f.z)
  beforeAll(() => { s = new Shape(); house.build(s, pavement); all = measured(s, CORNER, BASE); list = house.figures!(pavement) })

  it('stands on its plot, as high as the crown on its tower, in no more than it needs', () => {
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.corners).toBeGreaterThan(40_000); expect(s.corners).toBeLessThan(260_000)
    expect(highest(near(all, 0, 0, ROUND + 1))).toBeCloseTo(CROWN[1], 0); const crest = list.filter((f) => f.name === 'cresta'); expect(crest).toHaveLength(8); for (const f of crest) { expect(Math.hypot(...plan(f))).toBeCloseTo(4.95, 2); expect(f.y - BASE).toBeCloseTo(CROWN[1], 1) }
for (const [u, v, w] of all) if (within(PLOT, u, w) < -1.6 && Math.hypot(u, w) > ROUND + 1.6 && !PAVILIONS.some((p) => Math.hypot(u - p.u, w - p.w) < p.r + 0.6)) throw new Error(`${u}, ${v}, ${w} stands off its plot`)
  })
  it('goes into the ground all along both streets, though one of them climbs', () => {
    for (const { line, end } of FRONTS) for (const pair of [line, end]) { const f = along(pair); for (let d = 0.3; d < f.long; d += 0.9) { const [u, w] = f.to(d, 0), y = pavement(...at(...f.to(d, 0.5))) - BASE, foot = all.filter((p) => { const [a, b] = f.from([p[0], p[2]]); return Math.abs(b) < 0.03 && Math.abs(a - d) < 3 }).reduce((m, p) => Math.min(m, p[1]), 99); expect(foot, `${u}, ${w}`).toBeLessThan(y - 0.2) } }
  })
  it('has a round tower on the corner: three doors, a window over each, a pair of small ones above, a balcony all about it', () => {
    for (const a of WINDOWS) {
      const place = (r: number): Spot => [Math.sin(a) * r, Math.cos(a) * r], wall = (v: number) => near(all, ...place(ROUND), 0.3).some((p) => Math.abs(p[1] - v) < 0.2 && Math.abs(Math.hypot(p[0], p[2]) - ROUND) < 0.01)
      for (const v of [1.5, 7, 12.2]) expect(wall(v), `${a}, ${v}`).toBe(false); for (const v of [1.5, 7, 12.2]) expect(near(all, ...place(ROUND - 0.5), 1.3).some((p) => Math.abs(p[1] - v) < 2.7), `${a}, ${v} behind`).toBe(true)
      const [u, w] = place(ROUND + OUT - 0.3); expect(over(s, all, u, w)).toBeCloseTo(FLOOR[1], 1)
    }
    const women = list.filter((f) => f.name === 'dama' && Math.hypot(...plan(f)) < ROUND + 0.2); expect(women).toHaveLength(FIELDS.length); for (const f of women) { const [u, w] = plan(f); expect(Math.min(...FIELDS.map((a) => Math.abs(Math.atan2(u, w) - a)))).toBeLessThan(0.01); expect(Math.min(...WINDOWS.map((a) => Math.abs(Math.atan2(u, w) - a)))).toBeGreaterThan(0.4) }
  })
  it('has five windows and as many round ones in the roof along each street, a hood on two columns over the balcony in the middle', () => {
    for (const { name, line, middle, end } of FRONTS) {
      const f = along(line), here = list.filter((g) => { const [d, o] = f.from(plan(g)); return d > 0 && d < f.long && Math.abs(o) < 1.2 }), of = (n: string) => here.filter((g) => g.name === n)
      expect(of('oculo'), name).toHaveLength(5); expect(of('corona'), name).toHaveLength(4); expect(of('dosel'), name).toHaveLength(1); expect(f.from(plan(of('dosel')[0]))[0]).toBeCloseTo(middle, 2)
      for (const e of [-1, 1]) { const [u, w] = f.to(middle + e * COLUMNS.u, COLUMNS.w), shaft = near(all, u, w, 0.3); expect(highest(shaft)).toBeGreaterThan(COLUMNS.to - 0.1); expect(shaft.some((p) => Math.abs(p[1] - COLUMNS.from) < 0.05)).toBe(true) }
      for (const x of [-4, 0, 4]) expect(near(all, ...f.to(middle + x, 0.35), 0.8).some((p) => Math.abs(p[1] - FLOOR[1]) < 0.03), `${name}, ${x}`).toBe(true)
      const g = along(end); expect(list.filter((k) => { const [d, o] = g.from(plan(k)); return k.name === 'remate' && d > 0 && d < g.long && Math.abs(o) < 0.4 })).toHaveLength(4); for (const x of PAIR) expect(inBox(s, all, [g.to(g.long / 2 + x, 0)[0] - 0.3, g.to(g.long / 2 + x, 0)[0] + 0.3, 6, 8, g.to(g.long / 2 + x, 0)[1] - 0.12, g.to(g.long / 2 + x, 0)[1] + 0.3])).toBe(0)
    }
  })
it('stays behind its railing as far up as one walks', () => { for (const [u, v, w] of all) { const y = pavement(...at(u, w)) - BASE; if (v < y + 2.4 && v > y + 0.1 && before(u, w) > -0.5) throw new Error(`${u}, ${v}, ${w} stands in the street`) } })
  it('is lit from its balconies, its carvings with it', () => { expect(list.length).toBeGreaterThan(90); expect(list.length).toBeLessThan(260); expect(list.every((f) => f.of === 'honeyed' && f.lit)).toBe(true); expect(house.lamps.length).toBeGreaterThanOrEqual(5) })

  it('is closed from above: roofs over the fronts, terraces behind them, the wing with its gallery, the dome of glass', () => {
    for (const { line } of FRONTS) { const f = along(line); for (const d of [2, 8, 14]) { expect(over(s, all, ...f.to(d, -3))).toBeCloseTo(ROOF - 0.15, 0); expect(over(s, all, ...f.to(d, -0.5))).toBeGreaterThan(12) } }
    for (const e of [1, -1] as const) { const c = block(e), m = [0, 1].map((k) => c.reduce((n, p) => n + p[k], 0) / 4) as Spot; expect(over(s, all, ...m)).toBeCloseTo(CROWN[1] - 0.45, 1); expect(over(s, all, (m[0] * 2 + c[0][0]) / 3, (m[1] * 2 + c[0][1]) / 3)).toBeCloseTo(CROWN[1] - 0.45, 1) }
    expect(over(s, all, 0.3, 0.2)).toBeCloseTo(CROWN[1], 1); expect(over(s, all, DOME.u + 0.05, DOME.w + 0.03)).toBeGreaterThan(DOME.top); expect(over(s, all, DOME.u + 3, DOME.w)).toBeGreaterThan(TERRACE + 1); expect(over(s, all, -9, -14)).toBeCloseTo(TERRACE, 1); expect(over(s, all, BOW.u, BOW.w - 2)).toBeCloseTo(BOW.top + 0.15, 1)
    const [a, b, c, d] = WING, mid = (t: number): Spot => [((a[0] + d[0]) / 2) * t + ((b[0] + c[0]) / 2) * (1 - t), ((a[1] + d[1]) / 2) * t + ((b[1] + c[1]) / 2) * (1 - t)]; expect(over(s, all, ...mid(0.6))).toBeCloseTo(GALLERY[2], 0); expect(over(s, all, ...mid(0.1))).toBeCloseTo(BOX + 0.14, 1); expect(over(s, all, 10, -24)).toBeCloseTo(ROOMS, 0); expect(WALLS).toBeLessThan(BOX)
    for (const p of PAVILIONS) expect(over(s, all, p.u + 0.1, p.w + 0.1)).toBeCloseTo(10.27, 1)
  })
  it('is as rich on the side to the garage: four tall windows over a long balcony', () => {
    const [a, , , d] = block(-1), f = along([d, a]); expect(f.long).toBeGreaterThan(14); for (const u of SOUTH) { const [x, z] = f.to(u + 0.45, 0); expect(inBox(s, all, [x - 0.2, x + 0.2, 6, 8, z - 0.1, z + 0.2])).toBe(0); expect(over(s, all, ...f.to(u, 1.0))).toBeLessThan(CROWN[1] + 1.6); expect(near(all, ...f.to(u, 0.6), 1.2).some((p) => Math.abs(p[1] - FLOOR[1]) < 0.03)).toBe(true) }
  })
})

describe('the railing of the Palacio Longoria', () => {
  const rail = longoria.find((t) => t.name.startsWith('railing'))!, pavement = (x: number, z: number) => floor.at(x, z); let s: Shape, all: Point[]
  beforeAll(() => { s = new Shape(); rail.build(s, pavement); all = measured(s, CORNER, BASE) })
  it('follows both streets, a wall as high as a hip with iron as high again on it', () => {
    expect(s.pos.every(Number.isFinite)).toBe(true); expect(s.corners).toBeLessThan(70_000)
    for (const w of STREETS) for (const [p, q] of stretches(w)) for (let t = p + 0.6; t < q - 0.5; t += 2.5) { const [u, z] = way(w, t), y = pavement(...at(...way(w, t, 0.55))) - BASE, here = near(all, u, z, 1.7), stone = here.filter((c) => c[1] < y + COPING + 0.02); expect(highest(stone)).toBeCloseTo(y + COPING, 1); expect(Math.min(...here.map((c) => c[1])), `${t}`).toBeLessThan(y - 0.4); expect(highest(here)).toBeGreaterThan(y + COPING + IRONWORK - 0.15) }
  })
  it('has a gate beside the tower on each street and one to the garage, all of them shut, between pillars that roll over', () => {
    for (const w of STREETS) for (const [p, q] of w.e > 0 ? [GATES.near] : [GATES.near, GATES.far]) { const y = pavement(...at(...way(w, (p + q) / 2, 0.55))) - BASE; for (const t of [p + 0.3, (p + q) / 2, q - 0.3]) expect(near(all, ...way(w, t), 1.2).some((c) => c[1] > y + 0.9 && c[1] < y + 2.8)).toBe(true); for (const t of [p - GATES.pillar / 2, q + GATES.pillar / 2]) expect(highest(near(all, ...way(w, t), 0.6))).toBeGreaterThan(pavement(...at(...way(w, t, 0.55))) - BASE + 2.55) }
  })
  it('lets no wheel through, nor anybody be put behind it, and stands clear of the carriageway', () => {
    const line = kept(); for (const [i, p] of line.entries()) if (i) expect(Math.hypot(p.x - line[i - 1].x, p.z - line[i - 1].z)).toBeLessThan(p.r * 2)
    expect(rail.posts).toHaveLength(line.length); expect(rail.shut).toHaveLength(1); for (const [u, w] of [[0, 7], [-20, -10], [20, -10], [0, -30], [-25, -24], [10, -35]] as Spot[]) expect(within(WHOLE, u, w), `${u}, ${w}`).toBeGreaterThan(0); for (const [u, w] of [[0, 10], [-20, -5], [20, -5]] as Spot[]) expect(within(WHOLE, u, w)).toBeLessThan(0)
    for (const p of line) expect(tag(p.x, p.z), `${axes(CORNER, p.x, p.z)}`).toBeGreaterThan(0); for (const [u, , w] of all) expect(before(u, w)).toBeLessThan(0.4)
  })
})
