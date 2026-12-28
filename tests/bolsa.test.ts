import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { bolsa } from '../src/city/bolsa'
import { ASIDE, at, axes, BED, BODY, GARDEN, HEDGE, OPEN, ORIGIN } from '../src/city/bolsa/places'
import { BASE, EAVES, HALL, SIDES, TOP, WALLS } from '../src/city/bolsa/plan'
import { CAP, CLOCK, COLUMNS, MAST, NAME, R, ROW, STEPS } from '../src/city/bolsa/porch'
import { BENCHES, GATE, LANTERNS } from '../src/city/bolsa/garden'
import { ARCH, DOORS } from '../src/city/bolsa/walls'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { divided } from '../src/city/thing'
import { Shape, STUFF } from '../src/city/shape'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), GRASS = 4
const tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }

describe('the axes of the Bolsa', () => {
  it('run from the middle of its porch out to the square, and back again', () => {
    expect(at(0, 0)).toEqual([ORIGIN.x, ORIGIN.z])
    for (const [u, w] of [[45, 30], [-20, -40]] as const) { const [a, b] = axes(...at(u, w)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(w, 6) }
    // The obelisk of the square lies before it.
    const [u, w] = axes(816, 195.8); expect(w).toBeGreaterThan(60); expect(Math.abs(u)).toBeLessThan(15)
  })
  it('are written down alike for the build of the city', () => { const py = readFileSync('tools/city/bolsa.py', 'utf8'); for (const n of [ORIGIN.x, ORIGIN.z, ORIGIN.turn, OPEN, ...[BODY, GARDEN, BED].flat(2)]) expect(py, `${n}`).toContain(String(n)) })
})

describe('the ground of the Bolsa', () => {
  it('has a garden before its left wing and a bed beside the steps, the pavement between them', () => {
    for (const [u, w] of [[-52, 10], [-58, 20], [-44, 8], [19, 0], [23, 3]] as const) expect(tag(u, w), `${u}, ${w}`).toBe(GRASS)
    for (const [u, w] of [[-10, 9], [0, 12], [10, 9], [-30, 6], [30, 6]] as const) expect(tag(u, w), `${u}, ${w}`).not.toBe(GRASS)
  })
  it('has its old trees, planes along the kerb and young ones before the columns, none of them in the way of the wheels', () => {
    const near = town.trees.map(([x, z, kind, tall]) => [...axes(x, z), kind, tall]).filter(([u, w]) => within(GARDEN, u, w) > 0 || within(BED, u, w) > 0 || (u > -47 && u < 46 && w > -4 && w < 24))
    expect(near).toHaveLength(17); expect(near.filter((t) => t[2] === 0).length).toBeGreaterThanOrEqual(6)
    for (const [u, w, , tall] of near) { expect(field.road(...at(u, w)), `${u}, ${w}`).toBeLessThan(-0.8); if (Math.abs(u) < 13) expect(tall).toBeLessThan(7) }
  })
  it('leaves the porch open, and lets nobody through the house', () => {
    for (const u of [-8, 0, 8]) for (const w of [-2, 2, 8]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(0)
    for (const [u, w] of [[-30, -10], [0, -12], [38, -20], [0, -50], [-20, -35], [20, -38]] as const) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
  })
  it('keeps of the office block that stood there only what throws shade', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const [u, w] = axes((walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      if (within(BODY, u, w) < -0.5) continue
      many++; expect(blocks[walls[o + WALL.block] * BLOCK.width + BLOCK.flags] >> 3, `${u}, ${w}`).toBeGreaterThanOrEqual(40)
    }
    expect(many).toBeGreaterThan(12)
  })
})

describe('the house of the Bolsa', () => {
  const house = bolsa[0], pavement = (x: number, z: number) => land.at(x, z) + 0.13; let s: Shape, all: (readonly [number, number, number])[]
  /** Its corners in the axes of the house: across, over the floor of the porch, out to the square. */
  beforeAll(() => { s = new Shape(); house.build(s, pavement); all = Array.from({ length: s.corners }, (_, i) => { const [u, w] = axes(s.pos[i * 3], s.pos[i * 3 + 2]); return [u, s.pos[i * 3 + 1] - BASE, w] as const }) })

  it('stands on its plot, as high as it is, in no more than it needs', () => {
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.corners).toBeLessThan(220_000)
    const steps = (u: number, w: number) => Math.abs(u) < STEPS.half + 0.5 && w < STEPS.start + STEPS.many * STEPS.deep + 0.2
    for (const [u, v, w] of all) if (within(BODY, u, w) < -1.3 && !steps(u, w)) throw new Error(`${u}, ${v}, ${w} stands in the street`)
    expect(Math.max(...[0, 1].map((k) => all.reduce((m, p) => Math.max(m, k ? p[1] : 0), 0)))).toBeCloseTo(MAST.top + 0.22, 1); expect(TOP).toBeGreaterThan(EAVES[1]); expect(HALL.top).toBeLessThan(EAVES[0])
  })
  it('has six fluted columns of granite with leaves on their heads, and six flat ones behind them', () => {
    expect(COLUMNS).toHaveLength(6); const heads = house.figures!(pavement).filter((f) => f.name === 'corinth'); expect(heads).toHaveLength(12)
    for (const c of COLUMNS) {
      expect(all.filter(([u, v, w]) => v > 2 && v < 6 && Math.hypot(u - c, w - ROW) < R + 0.05).length, `${c}`).toBeGreaterThan(80)
      const own = heads.filter((f) => { const [u, w] = axes(f.x, f.z); return Math.hypot(u - c, w - ROW) < 0.01 }); expect(own).toHaveLength(1); expect(own[0].y).toBeCloseTo(BASE + CAP, 3)
    }
  })
  it('bears its name in letters of gold, and a clock with twelve hours over it', () => {
    expect(NAME.text).toBe('BOLSA DE MADRID')
    const gold = all.filter(([u, v, w], i) => v > NAME.v - 0.05 && v < NAME.v + NAME.high + 0.05 && Math.abs(u) < 8 && w > -0.5 && s.tone[i * 3 + 2] < 0.08 && s.tone[i * 3] > 0.2), us = gold.map(([u]) => u)
    expect(Math.min(...us)).toBeLessThan(-4.4); expect(Math.min(...us)).toBeGreaterThan(-6); expect(Math.max(...us) + Math.min(...us)).toBeCloseTo(0, 0)
    const ink = all.filter(([u, v], i) => Math.hypot(u, v - CLOCK.v) < CLOCK.r && Math.hypot(u, v - CLOCK.v) > CLOCK.r * 0.6 && s.tone[i * 3] < 0.02), hours = new Set(ink.map(([u, v]) => Math.round((Math.atan2(u, v - CLOCK.v) / Math.PI) * 6 + 12) % 12)); expect(hours.size).toBe(12)
  })
  it('stands open behind eleven round arches in one line, wide enough and high enough to walk through', () => {
    const mids = [...ARCH.at.flatMap((m) => [-m, m]), ...DOORS.at]; expect(mids).toHaveLength(11)
    // Nothing of the wall lies in an opening: faces that look to the square there, over the railing.
    for (const c of mids) {
      const half = (Math.abs(c) > 10 ? ARCH.r : DOORS.r) - 0.4
      for (let i = 0; i < s.idx.length; i += 3) { const p = [0, 1, 2].map((k) => all[s.idx[i + k]]); if (p.every(([, , w]) => Math.abs(w + 3.6) < 0.02) && p.every(([u, v]) => Math.abs(u - c) < half && v > 1.2 && v < 3.9)) throw new Error(`${c} is walled up`) }
    }
  })
  it('leads down to the street in steps no higher than one climbs, as far as the pavement falls', () => {
    const treads = [...new Set(all.filter(([u, v, w]) => Math.abs(Math.abs(u) - STEPS.half) < 0.01 && w > STEPS.start - 0.01 && v <= 0.001 && v > -2.6).map(([, v]) => Math.round(v * 1000) / 1000))].sort((a, b) => b - a)
    expect(treads[0]).toBeCloseTo(0, 2); for (let i = 1; i < STEPS.many - 1; i++) expect(treads[i - 1] - treads[i], `${i}`).toBeLessThan(0.18)
    for (const u of [-STEPS.half, 0, STEPS.half]) expect(-STEPS.many * STEPS.high, `${u}`).toBeLessThan(pavement(...at(u, STEPS.start + STEPS.many * STEPS.deep)) - BASE)
    // Wheels stop before them, and nobody of the street is put on them.
    expect(house.shut).toHaveLength(1); expect(house.posts.some((p) => { const [u, w] = axes(p.x, p.z); return Math.abs(u) < 1 && w > 5 && w < 6.5 })).toBe(true)
  })
  it('has windows on every side, goes down into the ground, and nothing of the street stands in its walls', () => {
    const panes: [number, number][] = []; for (let i = 0; i < s.corners; i++) if (s.feel[i * 4 + 3] % 32 === STUFF.glass) panes.push([all[i][0], all[i][2]])
    WALLS.forEach((wall, i) => {
      const [a, b] = [axes(...wall.left), axes(...wall.right)], l = wall.long, near = (u: number, w: number, over = -0.2) => { const t = ((u - a[0]) * (b[0] - a[0]) + (w - a[1]) * (b[1] - a[1])) / l, d = ((u - a[0]) * (b[1] - a[1]) - (w - a[1]) * (b[0] - a[0])) / l; return t > -over && t < l + over && Math.abs(d) < 1.1 }
      if (SIDES.includes(i)) expect(panes.filter((p) => near(...p)).length / 4, `${i}`).toBeGreaterThanOrEqual(Math.round(l / 5) * 3)
      const [u, w] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; expect(all.reduce((m, p) => (near(p[0], p[2], 0.3) ? Math.min(m, p[1]) : m), 9), `${i}`).toBeLessThan(pavement(...at(u, w)) - BASE)
      for (let k = 0; k <= Math.ceil(l); k++) { const t = Math.min(k / l, 1), [x, z] = at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); expect(house.room.some((r) => Math.hypot(r.x - x, r.z - z) < r.r + 0.3), `${i}: ${k}`).toBe(true) }
    })
  })
  it('flies the flag over its arms', () => { const [flag] = house.flags!(pavement); expect(axes(flag.x, flag.z)[0]).toBeCloseTo(0, 6); expect(flag.y).toBeGreaterThan(BASE + 24); expect(house.figures!(pavement).filter((f) => f.name === 'wealth')).toHaveLength(5) })
})

describe('the garden of the Bolsa', () => {
  const pavement = (x: number, z: number) => land.at(x, z) + 0.13, posts = bolsa.flatMap((t) => t.posts), shut = bolsa.flatMap((t) => t.shut ?? []), lines = [HEDGE, ASIDE]
  it('is closed by a hedge from the wing to the steps, away from the wheels, with a wide pavement left before it', () => {
    for (const line of lines) for (const [u, w] of divided(line, 0.8)) { const [x, z] = at(u, w); expect(posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.75), `${u}, ${w}`).toBe(true); expect(field.road(x, z), `${u}, ${w}`).toBeLessThan(-3) }
    for (const [u, w] of divided(GATE, 0.4)) { const [x, z] = at(u, w); expect(posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.3), `${u}, ${w}`).toBe(true) }
    // Nobody is put behind it.
    for (const [u, w] of [[-52, 10], [-30, 5], [-20, 2], [20, 1]] as const) expect(shut.some((ring) => within(ring, ...at(u, w)) > 0), `${u}, ${w}`).toBe(true)
    for (const [u, w] of [[-10, 9.5], [-30, 14], [20, 9]] as const) expect(shut.some((ring) => within(ring, ...at(u, w)) > 0), `${u}, ${w}`).toBe(false)
  })
  it('is green, as high as the hands reach', () => {
    const s = new Shape(); for (const t of bolsa) t.leafy?.(s, pavement); expect(s.corners).toBeGreaterThan(2000); expect(s.corners).toBeLessThan(60_000)
    for (let i = 0; i < s.corners; i += 7) { const [x, y, z] = [0, 1, 2].map((k) => s.pos[i * 3 + k]); if (y - pavement(x, z) > 3.2) throw new Error(`${axes(x, z)}: ${y - pavement(x, z)}`) }
  })
  it('has lanterns over the hedge, and benches that look at the house, clear of the trees', () => {
    expect(LANTERNS.length).toBeGreaterThanOrEqual(6); for (const [u, w] of LANTERNS) expect(Math.min(...lines.flatMap((l) => divided(l, 0.3)).map(([a, b]) => Math.hypot(a - u, b - w))), `${u}, ${w}`).toBeLessThan(1.2)
    expect(bolsa.flatMap((t) => t.lamps).length).toBeGreaterThanOrEqual(LANTERNS.length)
    const seats = bolsa.flatMap((t) => t.seats?.(pavement) ?? []); expect(seats.length).toBeGreaterThanOrEqual(BENCHES.length * 2)
    for (const [u, w] of BENCHES) { const [x, z] = at(u, w); expect(field.road(x, z)).toBeLessThan(-1.5); for (const [a, b] of town.trees) expect(Math.hypot(a - x, b - z), `${u}, ${w}`).toBeGreaterThan(1.7) }
  })
})
