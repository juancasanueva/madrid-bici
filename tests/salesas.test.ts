import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { at, ARMS, BEDS, BODY, CHOIR, CHURCH, COURT, DEEP, DOME, FLIGHTS, GATE, NAVE, PLATFORM, RAILING, ROUND, SIDE, STEPS, TOWERS, WALK, WALLS, YARDS } from '../src/city/salesas/places'
import { church } from '../src/city/salesas/church'
import { court as justice, EAST, ENTRY, NICHE as HOLLOW, NORTH, POLE, VASES, WEST } from '../src/city/salesas/court'
import { HEAD, IRONWORK, STRETCHES } from '../src/city/salesas/rail'
import { LANTERNS, lights, MANY, PALMS, PLANTED, yard } from '../src/city/salesas/yard'
import { DOORS, HALF, NICHES, OUT } from '../src/city/salesas/portal'
import { CORNICE as LEDGE, FOOT, RAIL, UPPER } from '../src/city/salesas/walls'
import { ARCH, CEILING, GATE as ARCHWAY, LINE, MEDAL, NICHE } from '../src/city/salesas/front'
import { ATTIC, BASE, BEAM, CORNICE, DOMED, GABLE, HEADS, HIGH, RIDGE, TOWERED } from '../src/city/salesas/plan'
import { Floor } from '../src/city/floor'
import { Shape } from '../src/city/shape'
import { turned, type Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over, type Point } from './solid'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), SLABS = 2, GRASS = 4
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }
const court = (u: number, w: number): Spot => turned(COURT, u, w)

describe('the axes of the Salesas', () => {
  it('run along the church front and out to its gate, and back again', () => {
    const [u, w] = axes(CHURCH, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6)
    // The corner of the court stands where the railing ends.
    const [a, b] = axes(CHURCH, ...court(...WALLS[0])); expect(a).toBeCloseTo(15.6, 1); expect(b).toBeCloseTo(40.9, 1)
  })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/salesas.py', 'utf8'); for (const n of [CHURCH.x, CHURCH.z, CHURCH.turn, COURT.x, COURT.z, COURT.turn, DEEP, ROUND]) expect(py).toContain(String(n))
    for (const [u, w] of [...BODY, ...TOWERS, DOME, ...WALLS, ...YARDS.flat(), ...RAILING, ...BEDS, GATE, SIDE, WALK, FLIGHTS, PLATFORM]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
    for (const s of [...STEPS, NAVE, ARMS, CHOIR]) expect(py).toContain(`(${s.join(', ')})`)
  })
})

describe('the ground of the Salesas', () => {
  it('rises from the street over three flights of steps to the platform before the church', () => {
    for (const w of [36, 25, 14]) { expect(floor.at(...at(0, w)), `w ${w}`).toBeCloseTo(STEPS[0][2], 2); expect(floor.tag).toBe(SLABS) }
    for (const w of [11, 10.5, 9.9]) expect(floor.at(...at(0, w)), `w ${w}`).toBeCloseTo(STEPS[1][2], 2)
    for (const [out, inner, high] of STEPS.slice(1)) expect(floor.at(...at(0, (out + inner) / 2)), `${out}`).toBeLessThan(high - 0.2)
    for (const [u, w] of [[0, 5], [-8, 3], [8, 1]]) expect(floor.at(...at(u, w)), `${u}, ${w}`).toBeCloseTo(STEPS[2][2], 2)
    // Up from the street without a jump, and up from the side street as well.
    const street = floor.at(...at(0, 40)); expect(street).toBeLessThan(STEPS[0][2] - 0.3); expect(street).toBeGreaterThan(STEPS[0][2] - 1)
    expect(Math.abs(floor.at(...at(-14, 20)) - floor.at(...at(-15.6, 20)))).toBeLessThan(0.35)
  })
  it('has beds beside the walk that rise with the steps', () => {
    for (const [w, high] of BEDS.slice(1, 3)) for (const u of [-12, 11]) expect(floor.at(...at(u, w)), `${u}, ${w}`).toBeCloseTo(high, 1)
    for (const [u, w, high] of [[-10, 34, 18.2], [10, 30, 18.2], [-10, 14, 18.3], [12, 3, 19.5]]) { expect(floor.at(...at(u, w)), `${u}, ${w}`).toBeCloseTo(high, 0); expect(floor.tag).toBe(GRASS) }
  })
  it('lets nobody through the church and the court, and everybody into the forecourt', () => {
    for (const [u, w] of [[0, -8], DOME, [-13, -3], [13, -3], [-14, -40], [0, -43]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[-30, -10], [30, -5], [-30, -60], [0, -50], [37, -95], [-16, -108], [-60, -95]] as Spot[]) expect(field.wall(...court(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 3], [0, 20], [3, 30], [-10, 20]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1.5)
  })
  it('keeps of both houses only what throws shade, and no shop in them', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let church = 0, high = 0, justice = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const x = (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, z = (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2, b = walls[o + WALL.block] * BLOCK.width
      const a = within(BODY, ...axes(CHURCH, x, z)) > 0.35, c = within(WALLS, ...axes(COURT, x, z)) > 0.35; if (!a && !c) continue
      if (a) { church++; high = Math.max(high, blocks[b + BLOCK.high]) } else justice++
      expect(blocks[b + BLOCK.flags] >> 3, `${x}, ${z}`).toBeGreaterThanOrEqual(64)
    }
    expect(church).toBeGreaterThan(20); expect(high).toBeGreaterThan(30); expect(justice).toBeGreaterThan(20)
  })
  it('has magnolias, a cypress and round shrubs in its beds, none on the walk', () => {
    const own = town.trees.filter(([x, z]) => { const [u, w] = axes(CHURCH, x, z); return within([...RAILING, [15.6, 0]], u, w) > 0 }); expect(own.length).toBeGreaterThan(10)
    for (const [x, z] of own) { const [u, w] = axes(CHURCH, x, z); expect(w > STEPS[1][0] ? Math.abs(u) - WALK[1] : u < 0 ? PLATFORM[0] - u : u - FLIGHTS[1], `${u.toFixed(1)}, ${w.toFixed(1)}`).toBeGreaterThan(0.8) }
  })
})

/** Whether no face has its middle in a box. */
const clear = (s: Shape, all: Point[], u0: number, u1: number, v0: number, v1: number, w0: number, w1: number) => { for (let i = 0; i < s.idx.length; i += 3) { const p = [0, 1, 2].map((k) => all[s.idx[i + k]]), [u, v, w] = [0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3); if (u > u0 && u < u1 && v > v0 && v < v1 && w > w0 && w < w1) return false } return true }

describe('the church of the Salesas', () => {
  const s = new Shape(); church.build(s, () => 0); const all = measured(s, CHURCH, BASE), figures = church.figures!()
  const placed = (name: string) => figures.filter((f) => f.name === name).map((f) => [...axes(CHURCH, f.x, f.z), f.y - BASE] as const)
  it('stands on its plot, as high as the cross on its dome, in no more than it needs', () => {
    expect(all.every(([u, , w]) => within(BODY, u, w) > -1.6)).toBe(true); expect(highest(all)).toBeCloseTo(DOMED.cross, 0); expect(s.corners).toBeLessThan(75000); expect(s.pos.slice(0, s.corners * 3).every(Number.isFinite)).toBe(true)
  })
  it('is open under its three arches as far as the great door', () => {
    for (const [c, r, v] of [[0, ARCHWAY.half, ARCHWAY.spring], [ARCH.at, ARCH.half, ARCH.spring], [-ARCH.at, ARCH.half, ARCH.spring]]) expect(clear(s, all, c - r + 0.15, c + r - 0.15, 0.3, v, -3.6, 0.6), `${c}`).toBe(true)
    expect(over(s, all.map(([u, v, w]): Point => [u, v > CEILING + 0.5 ? -9 : v, w]), 3, -2)).toBeCloseTo(CEILING, 1)
  })
  it('has a head of leaves on each of its eight great pillars, under a beam that stands out over them', () => {
    const heads = placed('capital'); expect(heads).toHaveLength(8); for (const [, w, v] of heads) { expect(v).toBeCloseTo(HEADS, 2); expect(w).toBeGreaterThan(0.2) }
    for (const [u] of heads) expect(LINE.some(([a, w], i) => i + 1 < LINE.length && w > 0.3 && a < u && LINE[i + 1][0] > u && LINE[i + 1][1] === w), `${u}`).toBe(true); expect(BEAM - HEADS).toBeCloseTo(1.22, 1)
  })
  it('shows the Visitation over its door, saints in the niches beside it, angels on its gable who look to the cross', () => {
    const [[u, w, v]] = placed('visitation'); expect(u).toBeCloseTo(0, 2); expect(v).toBeCloseTo(MEDAL.v, 2); expect(Math.abs(w)).toBeLessThan(0.4)
    for (const [name, side] of [['teresa', -1], ['john', 1]] as const) { const [[a, b, c]] = placed(name); expect(a).toBeCloseTo(side * NICHE.at, 2); expect(b).toBeLessThan(0); expect(c).toBeGreaterThan(NICHE.foot) }
    const angels = figures.filter((f) => f.name === 'adoring'); expect(angels).toHaveLength(2)
    for (const f of angels) { const [a] = axes(CHURCH, f.x, f.z), t = f.turn - CHURCH.turn; expect(-Math.sin(t) * -Math.sign(a), `${a}`).toBeGreaterThan(0.5); expect(f.y - BASE).toBeGreaterThan(ATTIC[1]); expect(over(s, all, a, axes(CHURCH, f.x, f.z)[1])).toBeGreaterThan(f.y - BASE - 0.1) }
    for (const name of ['posy', 'tables', 'garland'] as const) expect(placed(name), name).toHaveLength(2)
  })
  it('has a gable between two low towers with their caps', () => {
    const top = (u: number, w: number, r: number) => highest(near(all, u, w, r)); expect(top(0, -0.2, 1)).toBeGreaterThan(GABLE + 1.5)
    for (const [a, b] of TOWERS) { const c = (a + b) / 2; expect(top(c, -3.05, 0.6)).toBeCloseTo(TOWERED.tip, 0); expect(over(s, all, c + 1, -3.5)).toBeGreaterThan(TOWERED.cornice[1]) }
  })
  it('is closed to the rain: zinc over nave, arms, choir and the rooms on the street, tiles over the chapels, lead over the drum', () => {
    for (const [u, w, low, high] of [[0.5, -12, RIDGE - 0.5, RIDGE + 0.3], [-10, -27, RIDGE - 0.5, RIDGE + 0.3], [10, -27, RIDGE - 0.5, RIDGE + 0.3], [-5, -10, HIGH, RIDGE], [-12, -17, CORNICE[1], 16.6], [-14, -30, CORNICE[1], 16.6], [-10, -42, CORNICE[1], 17.3], [3, -42, 14, 17.3], [10, -15, 12, 14.5], [13.5, -8, 13.4, 13.8], [DOME[0] + 3, DOME[1], 27, DOMED.foot], [-9, -3, 13.4, 14.4]]) { const v = over(s, all, u, w); expect(v, `${u}, ${w}`).toBeGreaterThan(low - 0.05); expect(v, `${u}, ${w}`).toBeLessThan(high) }
  })
  it('goes down into the ground along the street, which falls to its corner', () => {
    for (let t = 0.02; t < 1; t += 0.12) { const u = BODY[7][0] + (BODY[0][0] - BODY[7][0]) * t, w = BODY[7][1] * (1 - t), foot = near(all, u, w, 3).reduce((m, p) => Math.min(m, p[1]), 9); expect(foot + BASE, `${t}`).toBeLessThan(floor.at(...at(u - 1.5, w)) + 0.01) }
  })
  it('keeps out of the way of whoever walks past it', () => { expect(all.filter(([u, v, w]) => v > 0.3 && v < 2.1 && within(BODY, u, w) < -0.75)).toHaveLength(0) })
})

describe('the court beside the Salesas', () => {
  const s = new Shape(); justice.build(s, () => 0); const all = measured(s, COURT, FOOT), figures = justice.figures!()
  const placed = (name: string) => figures.filter((f) => f.name === name).map((f) => [...axes(COURT, f.x, f.z), f.y - FOOT] as const)
  /** A place on one of its walls: so far along it from the left, so far out. */
  const along = (i: number, t: number, out = 0): Spot => { const a = WALLS[i], b = WALLS[(i + 1) % WALLS.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [x, y] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + x * t - y * out, a[1] + y * t + x * out] }
  it('stands on its plot in no more than it needs', () => {
    // Only the roof of glass over its door reaches out further, high over the heads.
    const far = all.filter(([u, v, w]) => within(WALLS, u, w) <= (v > 7 && v < 9 ? -2.2 : -1.6)); expect(far.length ? far[0].join(' ') : '').toBe(''); expect(highest(all)).toBeCloseTo(POLE.top, 0); expect(s.corners).toBeLessThan(130000); expect(s.pos.slice(0, s.corners * 3).every(Number.isFinite)).toBe(true)
  })
  it('goes down into the ground on every street, and its rail runs round it at one height', () => {
    WALLS.forEach((a, i) => {
      const b = WALLS[(i + 1) % WALLS.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 6) return
      for (const t of i === WEST ? [0.4, 0.7, 0.95] : [0.1, 0.5, 0.9]) {
        const [u, w] = along(i, t * l), low = near(all, u, w, 6).reduce((m, p) => Math.min(m, p[1]), 99); expect(low + FOOT, `wall ${i} at ${t}`).toBeLessThan(floor.at(...court(...along(i, t * l, 1.2))) + 0.02)
        const top = over(s, all, ...along(i, t * l, -0.2)); expect(top, `wall ${i} at ${t}`).toBeGreaterThan(RAIL - 0.1); if (i !== NORTH && i !== EAST) expect(top, `wall ${i} at ${t}`).toBeLessThan(RAIL + 0.1)
      }
    })
  })
  it('has three doors in the middle of its front on the square, on the ground before it, that stand open to nobody', () => {
    for (const k of [-1, 0, 1]) {
      const t = ENTRY + k * DOORS, [u, w] = along(NORTH, t, OUT - 0.47), foot = floor.at(...court(...along(NORTH, t, 1.6))) - FOOT, leaf = all.filter((p) => Math.hypot(p[0] - u, p[2] - w) < HALF + 0.1), low = leaf.reduce((m, p) => Math.min(m, Math.abs(p[1] - foot)), 9); expect(low, `door ${k}`).toBeLessThan(0.25)
      expect(field.wall(...court(...along(NORTH, t, -2))), `door ${k}`).toBeLessThan(0)
    }
  })
  it('has jurists in its niches, Justice with two others over the gable, and Our Lady on the forecourt', () => {
    for (const [name, e] of [['james', -1], ['paul', 1]] as const) { const [[u, w]] = placed(name), [a, b] = along(NORTH, ENTRY + e * NICHES); expect(Math.hypot(u - a, w - b), name).toBeLessThan(0.6); expect(within(WALLS, u, w), name).toBeGreaterThan(0) }
    const ways = [NORTH, EAST].map((i) => { const a = WALLS[i], b = WALLS[(i + 1) % WALLS.length]; return along(i, i === NORTH ? ENTRY : Math.hypot(b[0] - a[0], b[1] - a[1]) / 2) })
    const over_ = placed('patria'); expect(over_).toHaveLength(2); for (const [u, w, v] of over_) { expect(Math.min(...ways.map(([a, b]) => Math.hypot(u - a, w - b)))).toBeLessThan(1.2); expect(v).toBeGreaterThan(RAIL) }
    const [[u, w, v]] = placed('virgin'), [a, b] = along(WEST, HOLLOW.at); expect(Math.hypot(u - a, w - b)).toBeLessThan(0.6); expect(v).toBeGreaterThan(HOLLOW.foot); expect(axes(CHURCH, ...court(u, w))[1]).toBeGreaterThan(5)
  })
  it('carries a vase on every corner of its wings and a flag over its entrance', () => {
    const high = placed('vase').filter(([, , v]) => v > RAIL); expect(high).toHaveLength(VASES.length); for (const [u, w] of high) expect(over(s, all, u + 0.03, w + 0.02)).toBeCloseTo(RAIL + 0.16, 1)
    const [f] = justice.flags!(() => 0), [u, w] = axes(COURT, f.x, f.z); expect(u).toBeCloseTo(POLE.u, 3); expect(w).toBeCloseTo(POLE.w, 3); expect(f.y - FOOT).toBeLessThan(POLE.top)
  })
  it('is closed to the rain but for its courtyards, whose walls go down behind the roofs', () => {
    for (const [u, w] of [[0, -5], [30, -10], [30, -50], [30, -95], [-30, -30], [13, -70], [-30, -107], [-55, -95], [0, -89]] as Spot[]) { const v = over(s, all, u, w); expect(v, `${u}, ${w}`).toBeGreaterThan(LEDGE[1]); expect(v, `${u}, ${w}`).toBeLessThan(UPPER + 3) }
    for (const yard of YARDS) { const [u, w] = [0, 1].map((k) => yard.reduce((m, p) => m + p[k], 0) / yard.length); expect(over(s, all, u, w), `${u}, ${w}`).toBe(-Infinity) }
  })
  it('keeps out of the way of whoever walks past it', () => { expect(all.filter(([u, v, w]) => { const y = v + FOOT - floor.at(...court(u, w)); return y > 0.3 && y < 2.1 && within(WALLS, u, w) < -0.75 })).toHaveLength(0) })
})

describe('the forecourt of the Salesas', () => {
  const high = (x: number, z: number) => floor.at(x, z), s = new Shape(); yard.build(s, high); const all = measured(s, CHURCH, 0), figures = yard.figures!(high)
  const kept = (u: number, w: number) => { const [x, z] = at(u, w); return yard.posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.3) }
  it('stands behind its railing in no more than it needs', () => {
    expect(all.every(([u, , w]) => within([[-15.7, -0.6], ...RAILING.slice(1), [16.2, 40.8], [16.2, -0.6]], u, w) > -0.75)).toBe(true); expect(s.corners).toBeLessThan(90000); expect(s.pos.slice(0, s.corners * 3).every(Number.isFinite)).toBe(true)
  })
  it('has a wall that goes into the ground along both streets, higher than a wheel, iron and pillars with roses on it', () => {
    let pillars = 0
    for (const { top, line } of STRETCHES) for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l, out = (t: number, o: number): Spot => [a[0] + x * t - y * o, a[1] + y * t + x * o], street = high(...at(...out(l / 2, 1.2)))
      expect(top - street, `${a}`).toBeGreaterThan(0.85); expect(top - street, `${a}`).toBeLessThan(2.1); expect(near(all, ...out(l / 2, 0.4), 3).some((p) => p[1] < street - 0.3), `${a}`).toBe(true); pillars++
      // Leaves of a palm reach over it at the corner.
      expect(highest(near(all, ...out(l / 2, 0), 0.5).filter((p) => p[1] < top + IRONWORK + 0.02)), `${a}`).toBeCloseTo(top + IRONWORK, 1)
    }
    expect(pillars).toBeGreaterThan(9); expect(figures.filter((f) => f.name === 'bouquet').length).toBe(STRETCHES.reduce((n, { line }) => n + line.length, 0) - 1)
    for (const f of figures) expect(STRETCHES.some(({ top }) => Math.abs(top + HEAD - f.y) < 1e-6)).toBe(true)
  })
  it('lets nobody through the railing, and everybody through its two gates', () => {
    for (const { line } of STRETCHES) for (let i = 0; i + 1 < line.length; i++) for (const t of [0.1, 0.37, 0.71]) expect(kept(line[i][0] + (line[i + 1][0] - line[i][0]) * t, line[i][1] + (line[i + 1][1] - line[i][1]) * t)).toBe(true)
    for (let w = 43; w > 13.6; w -= 0.25) for (const u of [-1.2, 0.2, 1.6]) expect(kept(u, w), `${u}, ${w}`).toBe(false); for (let u = -17; u < -2; u += 0.25) expect(kept(u, 20.1), `${u}`).toBe(false)
    // Wheels end before the upper flights.
    for (let u = FLIGHTS[0]; u <= FLIGHTS[1]; u += 0.3) expect(kept(u, STEPS[1][0] + 0.35), `${u}`).toBe(true)
  })
  it('has steps that lie on the ground as it is told to all who walk on it', () => {
    const lows = [high(...at(0.2, STEPS[0][0] + 0.1)), STEPS[0][2], STEPS[1][2]], low = all.map(([u, v, w]): Point => [u, v < STEPS[2][2] + 0.1 ? v : -9, w])
    STEPS.forEach(([out, inner, top], k) => { for (let i = 0; i < MANY[k]; i++) { const w = out - ((i + 0.5) * (out - inner)) / MANY[k], v = over(s, low, 0.31, w), g = high(...at(0.31, w)); expect(v - g, `flight ${k}, step ${i}`).toBeGreaterThan(0); expect(v - g, `flight ${k}, step ${i}`).toBeLessThan(0.2); expect(v).toBeGreaterThan(lows[k]); expect(v).toBeLessThan(top + 0.03) } })
  })
  it('has lanterns on the ground and on the blocks beside the steps, palms in the beds, none of them in the way', () => {
    LANTERNS.forEach(({ high: h, spots }, i) => { expect(lights[i].lamps).toHaveLength(2); for (const [u, w] of spots) { const g = i ? over(s, all, u, w) : high(...at(u, w)); expect(Math.abs(g - h), `${u}, ${w}`).toBeLessThan(0.16) } })
    for (const [u, w] of [...PALMS, ...LANTERNS[0].spots]) expect(PLANTED.some((bed) => within(bed, u, w) > 0.3), `${u}, ${w}`).toBe(true)
  })
  it('is green on both sides of the walk, and leaves the walk free', () => {
    const g = new Shape(); yard.leafy!(g, high); const green = measured(g, CHURCH, 0); expect(g.corners).toBeGreaterThan(2000); expect(g.corners).toBeLessThan(40000)
    for (const [u, , w] of green) expect(PLANTED.some((bed) => within(bed, u, w) > -0.35), `${u.toFixed(1)}, ${w.toFixed(1)}`).toBe(true)
  })
})
