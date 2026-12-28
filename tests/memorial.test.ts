import { beforeAll, describe, expect, it } from 'vitest'
import { within } from '../src/city/espana/planting'
import { lealtad } from '../src/city/lealtad'
import { garden, LANTERNS, PITS } from '../src/city/lealtad/garden'
import { memorial, PLATFORM, TIP } from '../src/city/lealtad/memorial'
import { BEDS, by, GATES, MONUMENT, ROUND } from '../src/city/lealtad/places'
import type { Figure } from '../src/city/oriente/figures'
import { Shape } from '../src/city/shape'
import type { Spot } from '../src/city/thing'
import { land, town } from './town'

const ground = (x: number, z: number) => land.at(x, z) + 0.13
const own = (x: number, z: number): Spot => { const c = Math.cos(MONUMENT.turn), s = Math.sin(MONUMENT.turn), dx = x - MONUMENT.x, dz = z - MONUMENT.z; return [dx * c + dz * s, -dx * s + dz * c] }
let s: Shape, round: Shape, figures: Figure[]
beforeAll(() => { s = new Shape(); memorial.build(s, ground); round = new Shape(); garden.build(round, ground); figures = memorial.figures!(ground) })
const box = ({ pos }: Shape, test: (u: number, v: number, w: number) => boolean) => { let low = Infinity, high = -Infinity, many = 0; for (let i = 0; i < pos.length; i += 3) { const [u, w] = own(pos[i], pos[i + 2]); if (test(u, pos[i + 1], w)) { low = Math.min(low, pos[i + 1]); high = Math.max(high, pos[i + 1]); many++ } } return { low, high, many } }

describe('the memorial of the second of May', () => {
  it('is one of the things of the square', () => { const all = lealtad(ground).map((t) => t.name); expect(all).toContain(memorial.name); expect(all).toContain(garden.name) })
  it('is as high and as wide as the real one, in no more triangles than it needs', () => {
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true)
    const all = box(s, () => true); expect(all.high).toBeCloseTo(TIP, 1); expect(TIP).toBeCloseTo(27.7, 1); expect(all.low).toBeLessThan(land.at(MONUMENT.x, MONUMENT.z))
    // The obelisk stands over the middle, slender.
    expect(box(s, (u, v, w) => v > 14 && Math.hypot(u, w) > 1.1).many).toBe(0)
    expect(box(s, (u, v, w) => v > 2.6 && v < 8.4 && Math.max(Math.abs(u), Math.abs(w)) > 7.3 && Math.abs(Math.abs(u) - 3.3) > 0.4).many).toBe(0)
    expect(s.idx.length / 3).toBeLessThan(26_000)
  })
  it('has stairs on all four sides: the great ones to the promenade, short ones cut into the platform', () => {
    const steps = (list: number[]) => new Set(list.map((v) => Math.round(v * 50))).size
    const at = (test: (u: number, w: number) => boolean) => { const list: number[] = []; for (let i = 0; i < s.pos.length; i += 3) { const [u, w] = own(s.pos[i], s.pos[i + 2]); if (s.nor[i + 1] > 0.99 && s.pos[i + 1] < PLATFORM - 0.05 && s.pos[i + 1] > 0.3 && test(u, w)) list.push(s.pos[i + 1]) } return list }
    expect(steps(at((u, w) => Math.abs(u) < 3.1 && w > 7 && w < 12.6))).toBeGreaterThanOrEqual(8)
    for (const test of [(u: number, w: number) => u > 4.9 && Math.abs(w) < 1.95, (u: number, w: number) => u < -4.9 && Math.abs(w) < 1.95, (u: number, w: number) => w < -4.9 && Math.abs(u) < 1.95]) expect(steps(at(test))).toBeGreaterThanOrEqual(3)
  })
  it('carries Patriotism to the promenade and Virtue, Valour and Constancy on the other sides, the medal and three wreaths', () => {
    const place = (name: string) => { const f = figures.find((g) => g.name === name)!; return [...own(f.x, f.z), f.y, f.turn] as const }
    const [u0, w0, y0, t0] = place('patria'); expect(Math.abs(u0)).toBeLessThan(0.1); expect(w0).toBeGreaterThan(1); expect(y0).toBeCloseTo(9.3, 0); expect(Math.cos(t0 - MONUMENT.turn)).toBeCloseTo(1, 3)
    expect(place('virtud')[0]).toBeGreaterThan(1); expect(place('valor')[0]).toBeLessThan(-1); expect(place('constancia')[1]).toBeLessThan(-1)
    expect(figures.filter((f) => f.name === 'laurels')).toHaveLength(1); expect(figures.filter((f) => f.name === 'wreath')).toHaveLength(3)
  })
  it('lets nobody ride through the platform, the stairs or up to the sarcophagus', () => {
    const free = (x: number, z: number) => Math.min(...memorial.posts.map((p) => Math.hypot(p.x - x, p.z - z) - p.r))
    for (let a = 0; a < Math.PI * 2; a += 0.05) { const reach = Math.abs(Math.sin(a)) < 0.35 && Math.cos(a) > 0 ? 12.4 : 7.4; let hit = false; for (let r = 16; r > reach - 1.2; r -= 0.1) if (free(...by(Math.sin(a) * r, Math.cos(a) * r)) < 0.35) hit = true; expect(hit, `${a}`).toBe(true) }
    expect(memorial.shut!.some((ring) => within(ring, MONUMENT.x, MONUMENT.z) > 0)).toBe(true)
  })
})

describe('the garden about it', () => {
  it('has a railing all round with open gates where the ways go through', () => {
    const free = (x: number, z: number) => Math.min(...garden.posts.map((p) => Math.hypot(p.x - x, p.z - z) - p.r))
    for (const { at, wide } of GATES) expect(free(...at), `${at}`).toBeGreaterThan(wide / 2 - 0.6)
    for (let i = 0; i < ROUND.length; i++) for (const t of [0, 0.5]) { const [a, b] = [ROUND[i], ROUND[(i + 1) % ROUND.length]], x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (GATES.every((g) => Math.hypot(g.at[0] - x, g.at[1] - z) > g.wide / 2 + 0.6)) expect(free(x, z), `${x}, ${z}`).toBeLessThan(0.2) }
    const high = box(round, (u, v, w) => Math.abs(Math.hypot(u, w) - 31.7) < 0.6); expect(high.many).toBeGreaterThan(2000)
    expect(round.idx.length / 3).toBeLessThan(60_000)
  })
  it('has hedges about every lawn, kerbs about the young trees, and lanterns that stand in nobody’s way', () => {
    const green = new Shape(); garden.leafy!(green, ground); expect(green.idx.length / 3).toBeLessThan(40_000)
    for (const bed of BEDS) { const [a, b] = [bed[0], bed[1]], x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; let best = Infinity; for (let i = 0; i < green.pos.length; i += 3) best = Math.min(best, Math.hypot(green.pos[i] - x, green.pos[i + 2] - z)); expect(best, `${x}, ${z}`).toBeLessThan(1) }
    for (const [x, z] of PITS) expect(town.trees.some((t) => Math.hypot(t[0] - x, t[1] - z) < 0.3), `${x}, ${z}`).toBe(true)
    for (const [x, z] of LANTERNS) { for (const t of town.trees) expect(Math.hypot(t[0] - x, t[1] - z), `${t}`).toBeGreaterThan(1.2); for (const g of GATES) expect(Math.hypot(g.at[0] - x, g.at[1] - z)).toBeGreaterThan(1.6) }
  })
})
