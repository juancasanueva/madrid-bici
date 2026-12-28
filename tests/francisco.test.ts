import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { francisco } from '../src/city/francisco'
import { CHAPELS, DOME, LANTERN } from '../src/city/francisco/dome'
import { ARCH, BAYS, COLUMNS, SAINTS, STEPS, WINDOW } from '../src/city/francisco/front'
import { BASE, BELT, CORNICE, EAVES, FLOOR, OUTLINE, RAIL } from '../src/city/francisco/plan'
import { DOORS, WALL as BACK } from '../src/city/francisco/porch'
import { GAP, LAMPS, PILLARS, SEATS, SHRUBS } from '../src/city/francisco/square'
import { TOWER as BELFRY } from '../src/city/francisco/towers'
import { at, axes, BED, BOW, CHOIR, face, ISLAND, NORTH, ORIGIN, RAILING, RIM, ROUND, SOUTH, TOWER, TOWERS } from '../src/city/francisco/places'
import { SPOTS } from '../src/city/landmarks'
import { Shape, STUFF } from '../src/city/shape'
import { divided } from '../src/city/thing'
import { pack, unpacked } from './files'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), SLABS = 2, GRASS = 4, KERB = 7, PAVED = 8, SOIL = 14
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }

describe('the axes of San Francisco el Grande', () => {
  it('run from the middle of its dome out into the square, and back again', () => {
    expect(at(0, 0)).toEqual([ORIGIN.x, ORIGIN.z])
    for (const [u, w] of [[45, 30], [-20, -60]] as const) { const [a, b] = axes(...at(u, w)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(w, 6) }
    // The front is a bow from the one wing to the other, its middle farthest out.
    expect(face(0)[1]).toBeCloseTo(34.2, 1); for (const [d, wing] of [[BOW.r * BOW.half, NORTH[0]], [-BOW.r * BOW.half, SOUTH[0]]] as const) { const [u, w] = face(d); expect(Math.hypot(u - wing[0], w - wing[1]), `${d}`).toBeLessThan(0.5) }
  })
  it('are written down alike for the build of the city', () => { const py = readFileSync('tools/city/francisco.py', 'utf8'); for (const n of [ORIGIN.x, ORIGIN.z, ORIGIN.turn, ROUND, TOWER, RIM, ...Object.values(BOW), ...Object.values(BED), ...[TOWERS, NORTH, SOUTH, CHOIR, RAILING, ISLAND].flat(2)]) expect(py, `${n}`).toContain(String(n)) })
})

describe('the ground of the Plaza de San Francisco', () => {
  it('has a round bed the cars drive about, a paved island beside it, and slabs behind the railing', () => {
    expect(tag(BED.x, BED.z)).toBe(SOIL); expect(tag(BED.x, BED.z - BED.r + 0.12)).toBe(KERB); for (const [x, z] of [[-974, 803], at(0, 39), at(-10, 37), at(12, 36.5)]) expect(tag(x, z), `${x}, ${z}`).toBe(SLABS)
    expect(field.road(BED.x, BED.z)).toBeLessThan(-3); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; expect(field.road(BED.x + Math.cos(a) * 6.4, BED.z + Math.sin(a) * 6.4), `${i}`).toBeGreaterThan(0) }
  })
  it('has the cedar and the cypresses of the garden across the street', () => {
    const near = town.trees.filter(([x, z]) => x > -1016 && x < -994 && z > 776 && z < 796); expect(near).toHaveLength(6); expect(near.filter((t) => t[2] === 2)).toHaveLength(3); expect(near.filter((t) => t[2] === 8)).toHaveLength(1)
    for (const [x, z] of near) expect(tag(x, z), `${x}, ${z}`).toBe(GRASS)
  })
  it('lets nobody through the church, and leaves the place before it open', () => {
    for (const [u, w] of [[0, 0], [0, 20], [-24, 0], [25, 5], [0, -30], [24, 26], [-22, 26]] as const) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[0, 36], [-12, 34], [0, 45], [15, 36]] as const) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(0)
  })
  it('keeps of the house only what throws shade, as high as its dome, and the old model no longer stands there', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      const [u, w] = axes((walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)
      if (Math.hypot(u, w) > 28 || within([...NORTH, ...CHOIR.slice(1, 3).reverse(), ...[...SOUTH].reverse()], u, w) < 0.4) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3, `${u}, ${w}`).toBeGreaterThanOrEqual(40)
    }
    expect(many).toBeGreaterThan(20); expect(high).toBeGreaterThan(45); expect(SPOTS.some((s) => s.name === 'francisco')).toBe(false)
  })
})

describe('San Francisco el Grande', () => {
  const pavement = (x: number, z: number) => land.at(x, z) + 0.13, [house] = francisco, s = new Shape(); let all: [number, number, number][] = []
  /** Along the bow of the front from its middle, and before it. */
  const bow = (u: number, w: number) => [Math.atan2(u - BOW.u, w - BOW.w) * BOW.r, Math.hypot(u - BOW.u, w - BOW.w) - BOW.r] as const
  beforeAll(() => { house.build(s, pavement); all = Array.from({ length: s.corners }, (_, i) => { const [u, w] = axes(s.pos[i * 3], s.pos[i * 3 + 2]); return [u, s.pos[i * 3 + 1] - BASE, w] }) })
  it('stands on its plot, as high as it is, in no more than it needs', () => {
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.corners).toBeLessThan(240_000)
    for (const [u, v, w] of all) if (within(OUTLINE, u, w) < -1.9 && bow(u, w)[1] > STEPS.start + STEPS.many * STEPS.deep + 0.6) throw new Error(`${u}, ${v}, ${w} stands in the street`)
    expect(all.reduce((m, [, v]) => Math.max(m, v), 0)).toBeCloseTo(LANTERN.point, 1); expect(LANTERN.point).toBeGreaterThan(71); expect(LANTERN.point).toBeLessThan(73)
  })
  it('has a front in a bow with two rows of columns, one over the other, and three open arches between them', () => {
    expect(COLUMNS).toHaveLength(4); expect(BAYS).toHaveLength(3)
    for (const [low, high] of [[3, 8], [14, 18.5]]) for (const d of COLUMNS) { const near = all.filter(([u, v, w]) => { const [a, out] = bow(u, w); return v > low && v < high && Math.abs(a - d) < 0.6 && out > 0.2 && out < 1.2 }); expect(near.length, `${d}, ${low}`).toBeGreaterThan(20) }
    // Nothing of the wall lies in an arch, over the gates.
    for (const c of BAYS) for (let i = 0; i < s.idx.length; i += 3) {
      const p = [0, 1, 2].map((k) => all[s.idx[i + k]]); if (p.every(([u, v, w]) => { const [a, out] = bow(u, w); return Math.abs(out) < 0.05 && Math.abs(a - c) < ARCH.r - 0.1 && v > FLOOR + 0.1 && v < ARCH.spring })) throw new Error(`${c} is walled up`)
    }
    const panes = all.filter(([, v], i) => s.feel[i * 4 + 3] % 32 === STUFF.glass && v > WINDOW.foot - 0.1 && v < WINDOW.head + 0.1).map(([u, , w]) => bow(u, w)).filter(([, out]) => out > -0.8 && out < 0.1); for (const c of BAYS) expect(panes.some(([a]) => a < c - 0.8 && a > c - 1.4) && panes.some(([a]) => a > c + 0.8 && a < c + 1.4), `${c}`).toBe(true)
    expect(FLOOR).toBeLessThan(ARCH.spring); expect(ARCH.spring + ARCH.r).toBeLessThan(BELT[0]); expect(BELT[1]).toBeLessThan(WINDOW.foot); expect(WINDOW.head).toBeLessThan(CORNICE[0]); expect(CORNICE[1]).toBeLessThan(RAIL)
  })
  it('bears six saints and its arms over the front, all of them looking out over the square', () => {
    const figures = house.figures!(pavement), saints = figures.filter((f) => SAINTS.some((q) => q.name === f.name)); expect(saints).toHaveLength(6); expect(new Set(saints.map((f) => f.name)).size).toBe(6)
    for (const f of [...saints, ...figures.filter((g) => g.name === 'royal')]) { const [u, w] = axes(f.x, f.z), [d, out] = bow(u, w); expect(f.y - BASE).toBeGreaterThan(RAIL - 0.1); expect(out).toBeGreaterThan(-1.6); expect(Math.abs(Math.sin(f.turn - ORIGIN.turn + d / BOW.r))).toBeLessThan(0.05) }
    expect(figures.filter((f) => f.name === 'royal')).toHaveLength(1)
  })
  it('has seven doors of carved walnut behind gates of iron, the middle one open to who walks in', () => {
    expect(DOORS).toHaveLength(7); expect(new Set(DOORS.map((d) => Math.sign(d.d) * Math.round(Math.abs(d.d) * 10))).size).toBe(7)
    const wood = all.filter((_, i) => { const [r, g, b] = [0, 1, 2].map((k) => s.tone[i * 3 + k]); return r > g * 1.6 && g > b * 1.3 && r < 0.2 }).filter(([, v]) => v < 8).map(([u, , w]) => bow(u, w)).filter(([, out]) => Math.abs(out - BACK) < 0.6)
    for (const { d, half } of DOORS) { expect(wood.filter(([a]) => Math.abs(a - d) < half + 0.1).length, `${d}`).toBeGreaterThan(80); expect(house.figures!(pavement).filter((f) => f.of === 'walnut' && Math.abs(bow(...axes(f.x, f.z))[0] - d) < half).length, `${d}`).toBeGreaterThanOrEqual(2) }
    const way = (c: number, half: number) => all.filter(([u, v, w]) => { const [a, out] = bow(u, w); return Math.abs(a - c) < half && out < -0.05 && out > -1.6 && v > FLOOR + 0.2 && v < FLOOR + 2.6 }).length
    expect(way(0, 1)).toBe(0); expect(way(-7.4, 1)).toBeGreaterThan(20); expect(way(7.4, 1)).toBeGreaterThan(20)
  })
  it('is closed under its dome all round: whoever looks at the drum, the dome and its lantern sees nothing through them', () => {
    // The farthest corner in every direction and height is where the curve is.
    for (let k = 0; k < 24; k++) for (const v of [38, 40, 43, 46, 48]) {
      const a = (k / 24) * Math.PI * 2, r = DOME.r * Math.sqrt(1 - ((v - DOME.foot) / DOME.high) ** 2), near = all.filter(([u, y, w]) => Math.abs(y - v) < 1.6 && Math.abs(Math.sin(Math.atan2(u, w) - a)) < 0.22 && Math.cos(Math.atan2(u, w) - a) > 0 && Math.abs(Math.hypot(u, w) - r) < 2.4); expect(near.length, `${k}, ${v}`).toBeGreaterThan(3)
    }
    expect(DOME.foot + DOME.high).toBeGreaterThan(LANTERN.foot); expect(LANTERN.r).toBeLessThan(DOME.r / 3)
  })
  it('has two towers alike with a cross on each, and six small domes round the great one', () => {
    for (const [c, w] of TOWERS) { const own = all.filter(([a, , b]) => Math.hypot(a - c, b - w) < 5); expect(own.reduce((m, [, v]) => Math.max(m, v), 0), `${c}`).toBeCloseTo(BELFRY.point, 1) }
    for (const side of [-1, 1]) for (const [deg] of CHAPELS) { const a = (deg / 180) * Math.PI * side, near = all.filter(([u, v, w]) => v > 20 && Math.hypot(u, w) > ROUND + 1.6 && Math.abs(Math.atan2(u, w) - a) < 0.14); expect(near.reduce((m, [, v]) => Math.max(m, v), 0), `${side * deg}`).toBeGreaterThan(29) }
  })
  it('has three rows of four windows on either wing beside the front, and goes down into the ground on every side', () => {
    for (const [a, b] of [[NORTH[0], NORTH[1]], [SOUTH[1], SOUTH[0]]]) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), panes: string[] = []; for (let i = 0; i < s.corners; i++) if (s.feel[i * 4 + 3] % 32 === STUFF.glass) { const [u, v, w] = all[i], t = ((u - a[0]) * (b[0] - a[0]) + (w - a[1]) * (b[1] - a[1])) / l, d = Math.abs(((u - a[0]) * (b[1] - a[1]) - (w - a[1]) * (b[0] - a[0])) / l); if (d < 0.7 && t > 0 && t < l && v < EAVES) panes.push(`${t.toFixed(2)} ${v.toFixed(2)}`) }
      expect(panes.length, `${a}`).toBe(48)
    }
    OUTLINE.forEach((a, i) => {
      const b = OUTLINE[(i + 1) % OUTLINE.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [u, w] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      const low = all.reduce((m, [p, v, q]) => { const t = ((p - a[0]) * (b[0] - a[0]) + (q - a[1]) * (b[1] - a[1])) / l, d = Math.abs(((p - a[0]) * (b[1] - a[1]) - (q - a[1]) * (b[0] - a[0])) / l); return t > -0.5 && t < l + 0.5 && d < 0.8 ? Math.min(m, v) : m }, 9)
      expect(low, `${i}`).toBeLessThan(pavement(...at(u, w)) - BASE)
      for (let k = 0; k <= Math.ceil(l); k++) { const t = Math.min(k / l, 1), [x, z] = at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); expect(house.room.some((r) => Math.hypot(r.x - x, r.z - z) < r.r + 0.3), `${i}: ${k}`).toBe(true) }
    })
  })
  it('leads up to the porch in steps that follow the front, and no wheel climbs them', () => {
    for (const d of [-13, 0, 13]) expect(FLOOR - STEPS.many * STEPS.high, `${d}`).toBeLessThan(pavement(...at(...face(d, STEPS.start + STEPS.many * STEPS.deep))) - BASE)
    expect(STEPS.high).toBeLessThan(0.18)
    for (const [u, w] of divided(Array.from({ length: 21 }, (_, i) => face((i - 10) * 1.4, STEPS.start + STEPS.many * STEPS.deep)), 0.5)) { const [x, z] = at(u, w); expect(house.posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.4), `${u}, ${w}`).toBe(true) }
    expect(house.shut!.some((ring) => within(ring, ...at(...face(3, 2))) > 0)).toBe(true); expect(house.shut!.some((ring) => within(ring, ...at(0, 40)) > 0)).toBe(false)
  })
})

describe('the Plaza de San Francisco', () => {
  const pavement = (x: number, z: number) => land.at(x, z) + 0.13, posts = francisco.flatMap((t) => t.posts), blocked = (u: number, w: number, r = 0.35) => { const [x, z] = at(u, w); return posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + r) }
  it('is fenced off with iron between pillars of granite that bear balls, open before the middle arch', () => {
    expect(PILLARS.length).toBeGreaterThanOrEqual(10); for (const [u, w] of PILLARS) expect(blocked(u, w, 0), `${u}, ${w}`).toBe(true)
    for (const [u, w] of divided(RAILING, 0.6)) if (Math.hypot(u - (GAP[0][0] + GAP[1][0]) / 2, w - (GAP[0][1] + GAP[1][1]) / 2) > 2.4) expect(blocked(u, w), `${u}, ${w}`).toBe(true)
    // Room for who comes with a bicycle.
    const [u, w] = [(GAP[0][0] + GAP[1][0]) / 2, (GAP[0][1] + GAP[1][1]) / 2]; expect(Math.abs(u - BOW.u)).toBeLessThan(1.2); for (const k of [-1, 0, 1, 2]) expect(blocked(u, w + k, 0.7), `${k}`).toBe(false)
  })
  it('has three shrubs clipped like drums in its round bed, and green about the garden across the street', () => {
    expect(SHRUBS).toHaveLength(3); for (const [x, z, r] of SHRUBS) expect(Math.hypot(x - BED.x, z - BED.z) + r).toBeLessThan(BED.r - RIM)
    const s = new Shape(); for (const t of francisco) t.leafy?.(s, pavement); expect(s.corners).toBeGreaterThan(1200); expect(s.corners).toBeLessThan(60_000)
    for (let i = 0; i < s.corners; i += 7) { const [x, y, z] = [0, 1, 2].map((k) => s.pos[i * 3 + k]); if (y - pavement(x, z) > 3.2) throw new Error(`${axes(x, z)}: ${y - pavement(x, z)}`); if (field.road(x, z) > 0.4) throw new Error(`${axes(x, z)} grows over the street`) }
  })
  it('has benches, lamps and people about it, all off the carriageway and clear of the trees', () => {
    expect(SEATS.length).toBeGreaterThanOrEqual(4); expect(LAMPS.length).toBeGreaterThanOrEqual(5)
    for (const [x, z] of [...SEATS.map(([x, z]) => [x, z]), ...LAMPS]) { expect(field.road(x, z), `${axes(x, z)}`).toBeLessThan(-0.5); expect(field.wall(x, z), `${axes(x, z)}`).toBeGreaterThan(0.3); for (const [a, b] of town.trees) expect(Math.hypot(a - x, b - z), `${axes(x, z)}`).toBeGreaterThan(1.1) }
    expect(francisco.flatMap((t) => t.seats?.(pavement) ?? []).length).toBeGreaterThanOrEqual(SEATS.length); const tours = francisco.flatMap((t) => t.tours ?? []); expect(tours.length).toBeGreaterThanOrEqual(1); for (const { x, z } of tours) expect([SLABS, PAVED]).toContain(tag(x, z))
    for (const lamp of francisco.flatMap((t) => t.lamps)) { expect(lamp.high).toBeGreaterThan(0.2); expect(lamp.power).toBeLessThanOrEqual(1.2) }
  })
})
