import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { at, BEDS, BODY, DRUM, EIGHT, GATE, HOSPICE, LANE, LONG, MIDDLE, RAILING, TOWERS, YARD } from '../src/city/hospicio/places'
import { house } from '../src/city/hospicio'
import { body, CHAPEL, DRUMMED, TOWER } from '../src/city/hospicio/body'
import { DOORS, LEFT, RIGHT, TAKEN } from '../src/city/hospicio/front'
import { BASE, TOP } from '../src/city/hospicio/plan'
import { PORTAL } from '../src/city/hospicio/portal'
import { BARS, BLOCK as STONES, out, SEATS, STRETCHES, strip, WALLED } from '../src/city/hospicio/strip'
import { Floor } from '../src/city/floor'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { axes } from '../src/city/villa/places'
import { pack, unpacked } from './files'
import { highest, measured, near, over } from './solid'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land), SLABS = 2
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }

describe('the axes of the Hospicio', () => {
  it('run along its front and out to the street, and back again', () => { const [u, w] = axes(HOSPICE, ...at(3, 12)); expect(u).toBeCloseTo(3, 6); expect(w).toBeCloseTo(12, 6); expect(at(0, 10)[0]).toBeLessThan(HOSPICE.x) })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/hospicio.py', 'utf8'); for (const n of [HOSPICE.x, HOSPICE.z, HOSPICE.turn, MIDDLE, EIGHT, LONG, LANE]) expect(py).toContain(String(n))
    for (const [u, w] of [...BODY, DRUM, ...RAILING, GATE, ...BEDS.flat()]) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
    for (const s of [...TOWERS, YARD]) expect(py).toContain(`(${s.join(', ')})`)
  })
})

describe('the ground of the Hospicio', () => {
  it('has a strip of slabs before the front, with two beds behind the railing', () => {
    for (const [u, w] of [[-20, 1.5], [-10, 2], [4.7, 3], [4.7, 8], [20, 5], [33, 4]] as Spot[]) expect(tag(...at(u, w)), `${u}, ${w}`).toBe(SLABS)
    for (const [u, w] of [[-2, 7], [-24, 3.1], [20, 12.2], [34.8, 12]] as Spot[]) expect(tag(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(2)
  })
  it('lets nobody through the house, and everybody up to the portal', () => {
    for (const [u, w] of [[0, -5], [-30, -8], [35, -5], [30, -40], DRUM, [25, -11]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeLessThan(0)
    for (const [u, w] of [[4.7, 3], [4.7, 9], [-15, 1.6], [25, 6]] as Spot[]) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(1)
  })
  it('keeps of the house only what throws shade, and no shop in it', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')); let many = 0, high = 0
    for (let o = 0; o < walls.length; o += WALL.width) {
      if (within(BODY, ...axes(HOSPICE, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2)) < 0.35) continue
      const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3).toBeGreaterThanOrEqual(64)
    }
    expect(many).toBeGreaterThan(15); expect(high).toBeGreaterThan(18)
  })
  it('has small round evergreens in the beds, and the way to the portal free', () => {
    const own = town.trees.filter(([x, z]) => within([...RAILING], ...axes(HOSPICE, x, z)) > 0); expect(own.length).toBeGreaterThan(8)
    for (const [x, z, , high] of own) { const [u] = axes(HOSPICE, x, z); expect(Math.abs(u - MIDDLE)).toBeGreaterThan(3); expect(high).toBeLessThan(6) }
  })
})

describe('the Hospicio', () => {
  const s = new Shape(); house.build(s, (x, z) => land.at(x, z)); const all = measured(s, HOSPICE, BASE), statues = house.figures!((x, z) => land.at(x, z)).map((f) => { const [u, w] = axes(HOSPICE, f.x, f.z); return { ...f, u, w, v: f.y - BASE } })
  const of = (name: string) => statues.filter((f) => f.name === name)
  it('stands on its plot, as high as its spire', () => {
    for (const [u, , w] of all) { expect(within(BODY, u, w)).toBeGreaterThan(-1.6) }
    expect(highest(all)).toBeCloseTo(DRUMMED.tip, 1); expect(highest(near(all, ...DRUM, 1))).toBeCloseTo(DRUMMED.tip, 1); expect(highest(near(all, MIDDLE, 0, 3.5))).toBeLessThan(PORTAL.tip + 0.2)
  })
  it('keeps what lies behind the front behind it', () => { const back = new Shape(); body(back); for (const [u, , w] of measured(back, HOSPICE, BASE)) if (Math.abs(u - MIDDLE) < TAKEN) expect(w).toBeLessThan(-0.3) })
  it('goes down into the ground on all sides', () => { BODY.forEach(([u, w], i) => { const [p, q] = BODY[(i + 1) % BODY.length]; for (const t of [0.02, 0.98]) { const a = u + (p - u) * t, b = w + (q - w) * t, low = near(all, a, b, 1.6).reduce((m, x) => Math.min(m, x[1]), Infinity); expect(low, `${a.toFixed(1)}, ${b.toFixed(1)}`).toBeLessThan(land.at(...at(a, b)) - BASE) } }) })
  it('is closed under its roofs, but for the court in the middle', () => {
    for (const [u, w] of [[-30, -7], [-25, -3], [0, -7], [MIDDLE, -1.5], [MIDDLE, -8], [14, -7], [34, -7], [28, -20], [34, -35], [23, -45], [36.5, -47]] as Spot[]) expect(over(s, all, u, w), `${u}, ${w}`).toBeGreaterThan(TOP)
    for (const [u, w] of [[4.7, -25], [2, -20], [8.6, -47], [0, -47]] as Spot[]) expect(over(s, all, u, w), `${u}, ${w}`).toBeGreaterThan(CHAPEL.end)
    for (const [u0, u1, w1, w0] of TOWERS) expect(over(s, all, (u0 + u1) / 2 + 0.3, (w0 + w1) / 2 + 0.2)).toBeGreaterThan(TOWER.top + 1); expect(over(s, all, 13.7, -29.4)).toBeLessThan(1)
  })
  it('has the arms of the king over every window, a child over both side doors', () => {
    expect(of('blazon').map((f) => Math.round(f.u * 10) / 10).sort((a, b) => a - b)).toEqual([...LEFT, ...RIGHT].sort((a, b) => a - b)); for (const f of of('blazon')) { expect(f.v).toBeGreaterThan(9); expect(f.w).toBeLessThan(0.5) }
    expect(of('cherub').map((f) => Math.round(f.u)).sort((a, b) => a - b)).toEqual(DOORS.map(Math.round).sort((a, b) => a - b))
  })
  it('has its carved doorway on the axis of the chapel, the same on both sides', () => {
    for (const name of ['dintel', 'hornacina', 'atico', 'fernando']) { expect(of(name).length, name).toBe(1); expect(of(name)[0].u).toBeCloseTo(DRUM[0], 5) }
    for (const name of ['jamba', 'estipite', 'cortina']) { const [a, b] = of(name); expect(of(name).length, name).toBe(2); expect(a.u + b.u).toBeCloseTo(2 * MIDDLE, 5); expect(a.v).toBeCloseTo(b.v, 5) }
    const [king] = of('fernando'), [hall] = of('hornacina'); expect(king.v).toBeGreaterThan(hall.v + 0.2); expect(king.v + 2.6).toBeLessThan(PORTAL.niche[1] + PORTAL.niche[0]); expect(king.w).toBeLessThan(hall.w); expect(king.w).toBeGreaterThan(-0.4)
  })
  it('leaves the door and the niche open', () => {
    const inside = (u: number, v: number, w: number) => all.some(([a, b, c]) => Math.abs(a - u) < 0.3 && Math.abs(b - v) < 0.3 && c > w); for (const v of [0.6, 1.5, 2.5]) for (const e of [-1, 0, 1]) expect(inside(MIDDLE + e, v, -0.7), `${e}, ${v}`).toBe(false); for (const v of [7.8, 8.6, 9.4]) expect(inside(MIDDLE, v, -0.3)).toBe(false)
  })
  it('is no heavier than the church of the Salesas', () => { expect(s.corners).toBeLessThan(190000) })
})

describe('the garden strip of the Hospicio', () => {
  const s = new Shape(), g = new Shape(), foot = (x: number, z: number) => land.at(x, z); strip.build(s, foot); strip.leafy!(g, foot); const all = measured(s, HOSPICE, BASE), ivy = measured(g, HOSPICE, BASE)
  it('lies behind bars higher than a man on both sides of the gate', () => {
    for (const line of STRETCHES) for (let i = 0; i + 1 < line.length; i++) { const [u, w] = [(line[i][0] + line[i + 1][0]) / 2, (line[i][1] + line[i + 1][1]) / 2], top = highest(near(all, u, w, 0.5)) - (land.at(...at(u, w)) - BASE); expect(top, `${u}, ${w}`).toBeGreaterThan(WALLED.high + BARS - 0.15); expect(top).toBeLessThan(WALLED.high + BARS + 0.3) }
  })
  it('lets walkers through the gate to the portal, and wheels past the front', () => {
    const free = (u: number, w: number) => Math.min(...strip.posts.map((p) => { const [a, b] = axes(HOSPICE, p.x, p.z); return Math.hypot(a - u, b - w) - p.r })); for (let w = 1.5; w < 13; w += 0.5) expect(free(MIDDLE, w), `${w}`).toBeGreaterThan(1.4); for (const u of [-15, -5, 12, 20, 30]) expect(free(u, 1.4), `${u}`).toBeGreaterThan(1.1)
    for (let i = 1; i < RAILING.length - 1; i++) { const [a, b] = RAILING[i]; expect(free(a, b), `${a}, ${b}`).toBeLessThan(0) }
  })
  it('has ivy in its beds and nowhere else', () => { for (const [u, , w] of ivy) expect(Math.max(...BEDS.map((bed) => within(bed, u, w)))).toBeGreaterThan(-0.45); for (const bed of BEDS) expect(ivy.filter(([u, , w]) => within(bed, u, w) > 0).length).toBeGreaterThan(300) })
  it('has blocks to sit on that stand at the edge of the ivy, clear of the walls', () => {
    for (const [u, w] of SEATS) { expect(Math.max(...BEDS.map((bed) => within(bed, u, w))), `${u}`).toBeLessThan(STONES.deep); expect(w - STONES.deep / 2).toBeGreaterThan(1.9); expect(w).toBeLessThan(out(u) - 0.5) }
    const seats = strip.seats!(foot); expect(seats.length).toBeGreaterThan(4); for (const seat of seats) expect(seat.high - land.at(seat.x, seat.z)).toBeCloseTo(STONES.high, 1)
  })
})
