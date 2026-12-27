import { Triangle, Vector3 } from 'three'
import { beforeAll, describe, expect, it } from 'vitest'
import * as house from '../src/city/cibeles/linares'
import { bank, beside as before, RAILS } from '../src/city/cibeles/bank'
import * as money from '../src/city/cibeles/bank/plan'
import * as buena from '../src/city/cibeles/buenavista'
import { palace } from '../src/city/cibeles/palace'
import * as post from '../src/city/cibeles/palace/plan'
import { ARCADE, inArcade } from '../src/city/cibeles/palace/wings'
import * as wall from '../src/city/cibeles/garden'
import { cibeles } from '../src/city/cibeles'
import type { Figure } from '../src/city/oriente/figures'
import { Shape } from '../src/city/shape'
import { inside } from '../src/city/streets'
import type { Spot, Thing } from '../src/city/thing'
import marks from '../data/landmarks.json'
import { land } from './town'

const ground = (x: number, z: number) => land.at(x, z) + 0.13
const beside = ([ax, az]: Spot, [bx, bz]: Spot, x: number, z: number) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - t * dx, z - az - t * dz) }
/** How far a point lies from the nearest wall: from its triangles, not only from their corners. */
const near = new Triangle(), spot = new Vector3(), hit = new Vector3()
const away = ({ pos, idx }: Shape, x: number, y: number, z: number, most = 4) => {
  let best = most; spot.set(x, y, z)
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3
    if (Math.min(pos[a], pos[b], pos[c]) - x > best || x - Math.max(pos[a], pos[b], pos[c]) > best || Math.min(pos[a + 1], pos[b + 1], pos[c + 1]) - y > best || y - Math.max(pos[a + 1], pos[b + 1], pos[c + 1]) > best || Math.min(pos[a + 2], pos[b + 2], pos[c + 2]) - z > best || z - Math.max(pos[a + 2], pos[b + 2], pos[c + 2]) > best) continue
    near.a.fromArray(pos, a); near.b.fromArray(pos, b); near.c.fromArray(pos, c); best = Math.min(best, near.closestPointToPoint(spot, hit).distanceTo(spot))
  }
  return best
}
const outside = (ring: Spot[], x: number, z: number) => (inside(ring, x, z) ? 0 : Math.min(...ring.map((p, i) => beside(p, ring[(i + 1) % ring.length], x, z))))
/** name as in data/landmarks.json; reach: how far cornices, bays and railings come over the plot; street: corners along the streets; most: triangles in thousands; out: how far carved work may stand out from the plot. */
const ALL: { name: string; thing: Thing; foot: number; hull: Spot[]; top: number; reach: number; street: Spot[]; windows: number; most?: number; out?: number }[] = [
  { name: 'linares', thing: house.linares, foot: house.FOOT, hull: house.OUTLINE, top: 22.6, reach: 6.5, street: house.HULL.slice(0, 6), windows: 45 },
  { name: 'buenavista', thing: buena.buenavista, foot: buena.FOOT, hull: buena.HULL, top: buena.RIDGE, reach: 3, street: buena.HULL, windows: 200 },
  { name: 'cibeles', thing: palace, foot: post.FOOT, hull: post.HULL, top: post.TOP, reach: 6, street: post.HULL, windows: 400, most: 180, out: 5 },
  { name: 'banco', thing: bank, foot: money.FOOT, hull: money.HULL, top: 32, reach: 3, street: money.HULL, windows: 250, most: 235 },
]
const shapes = new Map<string, Shape>(), figures = new Map<string, Figure[]>()
beforeAll(() => { for (const { name, thing } of ALL) { const s = new Shape(); thing.build(s, ground); shapes.set(name, s); figures.set(name, thing.figures?.(ground) ?? []) } })

describe('the palaces about the Plaza de Cibeles', () => {
  it('are all put up', () => { const all = cibeles(ground); for (const { thing } of ALL) expect(all).toContain(thing) })
  it('stand on their plots, whole, as high as they are', () => {
    for (const { name, foot, hull, top, reach, most = 130 } of ALL) {
      const { pos, nor, idx } = shapes.get(name)!
      let far = 0, high = -Infinity, low = Infinity
      for (let i = 0; i < pos.length; i += 3) { far = Math.max(far, outside(hull, pos[i], pos[i + 2])); high = Math.max(high, pos[i + 1] - foot); low = Math.min(low, pos[i + 1] - foot) }
      expect(pos.every(Number.isFinite) && nor.every(Number.isFinite), name).toBe(true)
      expect(far, name).toBeLessThan(reach); expect(Math.abs(high - top), `${name} ${high}`).toBeLessThan(1.5); expect(low, name).toBeGreaterThan(-8)
      expect(idx.length / 3, name).toBeLessThan(most * 1000)
    }
  })
  it('go down into the ground along the streets', () => {
    for (const { name, street } of ALL) street.slice(1).forEach((b, k) => {
      const { pos } = shapes.get(name)!, a = street[k], along = [0, 0.25, 0.5, 0.75, 1].map((q) => land.at(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q)); let low = Infinity
      for (let i = 0; i < pos.length; i += 3) if (beside(a, b, pos[i], pos[i + 2]) < 1.2) low = Math.min(low, pos[i + 1])
      expect(low, `${name} from ${a}`).toBeLessThan(Math.min(...along))
    })
  })
  it('hide the plain blocks of the records, or those in their courts lie lower than those that are hidden', () => {
    for (const { name, foot } of ALL) { let hidden = 0; for (const mark of (marks as { house?: string; part?: string; high: number; foot?: number; ring: number[][] }[]).filter((m) => m.house === name && m.part === 'opera')) {
      expect(mark.foot, name).toBe(foot)
      if (name === 'banco' && mark.ring.every(([x, z]) => money.HULL.every((p, i) => beside(p, money.HULL[(i + 1) % money.HULL.length], x, z) > 15))) { expect(mark.high).toBeLessThan(hidden); continue }
      const { pos } = shapes.get(name)!; let high = -Infinity
      for (let i = 0; i < pos.length; i += 3) if (outside(mark.ring as Spot[], pos[i], pos[i + 2]) < 1.8) high = Math.max(high, pos[i + 1] - foot)
      expect(high, `${name} ${mark.high}`).toBeGreaterThan(mark.high); hidden = Math.max(hidden, mark.high)
    } }
  })
  it('have many windows, each with a number of its own', () => {
    for (const { name, windows } of ALL) { const { feel, tone } = shapes.get(name)!, seen = new Set<number>(); for (let i = 0; i < feel.length; i += 4) if (feel[i + 3] === 6) seen.add(tone[(i / 4) * 3 + 2]); expect(seen.size, name).toBeGreaterThan(windows) }
  })
  it('carry what is carved on their walls and roofs, none of it in the air or twice in one place', () => {
    for (const { name, foot, hull, top, out = 3 } of ALL) {
      const list = figures.get(name)!, { pos } = shapes.get(name)!
      expect(new Set(list.map((f) => `${f.name} ${f.x.toFixed(2)} ${f.y.toFixed(2)} ${f.z.toFixed(2)}`)).size, name).toBe(list.length)
      for (const f of list) {
        expect(outside(hull, f.x, f.z), `${name} ${f.name}`).toBeLessThan(out); expect(f.y - foot, f.name).toBeGreaterThan(1); expect(f.y - foot, f.name).toBeLessThan(top)
        expect(away(shapes.get(name)!, f.x, f.y, f.z), `${name} ${f.name} at ${f.x.toFixed(1)}, ${f.z.toFixed(1)}`).toBeLessThan(1.2)
      }
    }
  })
})

describe('the Palacio de Linares', () => {
  const { MIDDLE, RAILING } = house, way = [-Math.sin(MIDDLE.turn), Math.cos(MIDDLE.turn)]
  const named = (name: string) => figures.get('linares')!.filter((f) => f.name === name)
  it('has its arms over the door, a winged woman on either side, all looking at the square', () => {
    const [arms] = named('mantle'), [a] = named('victory_a'), [b] = named('victory_b')
    for (const f of [arms, a, b]) expect(Math.cos(f.turn - MIDDLE.turn)).toBeGreaterThan(0.97)
    expect((arms.x - MIDDLE.x) * way[0] + (arms.z - MIDDLE.z) * way[1]).toBeGreaterThan(MIDDLE.r - 1)
    const right = (f: Figure) => (f.x - arms.x) * Math.cos(MIDDLE.turn) + (f.z - arms.z) * Math.sin(MIDDLE.turn)
    expect(right(a)).toBeCloseTo(-right(b), 1); expect(right(a)).toBeLessThan(-2)
  })
  it('rests its balcony on four pairs of heads, and carries urns along both fronts', () => { expect(named('bracket')).toHaveLength(8); expect(named('urn').length).toBeGreaterThanOrEqual(12) })
  it('has a railing before its doors that nobody rides through', () => {
    const { posts, shut } = house.linares
    for (let i = 0; i + 1 < RAILING.length; i++) for (let t = 0; t < 1; t += 0.05) { const x = RAILING[i][0] + (RAILING[i + 1][0] - RAILING[i][0]) * t, z = RAILING[i][1] + (RAILING[i + 1][1] - RAILING[i][1]) * t; expect(posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.3)).toBe(true) }
    expect(inside(shut![0], 870.5, -181)).toBe(true); expect(inside(shut![0], 864, -176)).toBe(false)
  })
  it('has a middle that is round between the two slanted walls', () => {
    const on = (a: number): Spot => { const t = MIDDLE.turn - a; return [MIDDLE.x - Math.sin(t) * MIDDLE.r, MIDDLE.z + Math.cos(t) * MIDDLE.r] }, [, , l, r] = house.HULL
    for (const [a, p] of [[-MIDDLE.half, l], [MIDDLE.half, r]] as const) { const [x, z] = on(a); expect(Math.hypot(x - p[0], z - p[1])).toBeLessThan(0.12) }
  })
})

describe('the garden of the Palacio de Buenavista', () => {
  const { garden, WALL, GREAT, PIERS, STATUE, GROUNDS, HIGH } = wall, s = new Shape(); garden.build(s, ground)
  const every = (step: number, look: (x: number, z: number) => void) => { for (let i = 0; i + 1 < WALL.length; i++) { const [a, b] = [WALL[i], WALL[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step); for (let k = 0; k <= n; k++) look(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n) } }
  it('is shut by a railing without a gap: nobody rides in, nobody is put behind it', () => {
    every(0.3, (x, z) => expect(garden.posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.3), `${x.toFixed(1)}, ${z.toFixed(1)}`).toBe(true))
    for (const [x, z] of [[STATUE.x, STATUE.z], [675, -200], [760, -230]]) expect(inside(garden.shut![0], x, z)).toBe(true)
    for (const [x, z] of [[694, -134], [752, -152], [801, -132], [800, -235]]) expect(inside(GROUNDS, x, z)).toBe(false)
  })
  it('stands on its granite foot everywhere, however the street climbs', () => {
    const { pos } = s
    every(3, (x, z) => { let low = Infinity, high = -Infinity; for (let i = 0; i < pos.length; i += 3) if (Math.hypot(pos[i] - x, pos[i + 2] - z) < 2.6) { low = Math.min(low, pos[i + 1]); high = Math.max(high, pos[i + 1]) } expect(low, `${x.toFixed(1)}, ${z.toFixed(1)}`).toBeLessThan(ground(x, z) - 0.05); expect(high).toBeGreaterThan(ground(x, z) + HIGH.rail - 0.5) })
    expect(pos.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(150000)
  })
  it('has its great gate where the walk to the palace begins, with the two figures and the shield over it, looking at the street', () => {
    const great = PIERS.filter((p) => p.gate === 'great'); expect(great).toHaveLength(1); expect(great[0].at).toEqual(WALL[GREAT])
    const list = garden.figures!(ground), [arms] = list.filter((f) => f.name === 'arms')
    for (const name of ['resting', 'warrior']) { const [f] = list.filter((o) => o.name === name); expect(Math.hypot(f.x - arms.x, f.z - arms.z)).toBeLessThan(1.6); expect(f.y - ground(f.x, f.z)).toBeGreaterThan(4) }
    expect(-Math.sin(arms.turn) * (801 - arms.x) + Math.cos(arms.turn) * (-110 - arms.z)).toBeGreaterThan(0)
    expect(Math.hypot(STATUE.x - WALL[GREAT][0], STATUE.z - WALL[GREAT][1])).toBeLessThan(40)
  })
  it('keeps its piers apart, a gate never runs into the next pier', () => { PIERS.slice(1).forEach((p, i) => { const q = PIERS[i]; expect(Math.hypot(p.at[0] - q.at[0], p.at[1] - q.at[1]) - p.half - q.half, `${p.at}`).toBeGreaterThan(1.5) }) })
})

describe('the Palacio de Cibeles', () => {
  const named = (name: string) => figures.get('cibeles')!.filter((f) => f.name === name), { MIDDLE } = post, right = (f: { x: number; z: number }) => (f.x - MIDDLE.x) * Math.cos(MIDDLE.turn) + (f.z - MIDDLE.z) * Math.sin(MIDDLE.turn), before = (f: { x: number; z: number }) => (f.z - MIDDLE.z) * Math.cos(MIDDLE.turn) - (f.x - MIDDLE.x) * Math.sin(MIDDLE.turn)
  it('has the arms of the realm under the great arch, in the middle, a ring of eleven shields about them', () => {
    const [arms] = named('royal'); expect(right(arms)).toBeCloseTo(0, 1); expect(Math.cos(arms.turn - MIDDLE.turn)).toBeGreaterThan(0.99)
    const ring = named('escut').filter((f) => Math.abs(Math.hypot(right(f), f.y - post.FOOT - 12) - 2.82) < 0.05 && Math.abs(before(f)) < 1.2); expect(ring).toHaveLength(11)
  })
  it('stands on six piers with crowned heads towards the Paseo del Prado', () => { const heads = named('crest').filter((f) => f.y - post.FOOT < 9), step = (ARCADE.to - ARCADE.from) / ARCADE.many; expect(heads).toHaveLength(ARCADE.many + 1); heads.forEach((f, i) => { const [x, z] = inArcade(ARCADE.from + step * i, 0.1); expect(Math.hypot(f.x - x, f.z - z)).toBeLessThan(0.05) }) })
  it('keeps riders out of its arcade, and everybody else', () => {
    const { posts, shut } = palace
    for (let u = ARCADE.from; u < ARCADE.to; u += 0.2) { const [x, z] = inArcade(u, 0.2); expect(posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.3)).toBe(true) }
    expect(inside(shut![0], ...inArcade(18, -2))).toBe(true); expect(inside(shut![0], ...inArcade(18, 3))).toBe(false)
  })
  it('lets nothing plain stand in the arcade or before its doors', () => {
    const plain = (marks as { house?: string; part?: string; ring: number[][] }[]).filter((m) => m.house === 'cibeles' && m.part === 'opera').map((m) => m.ring as Spot[])
    for (const p of [inArcade(18, -4.5), inArcade(7, -2), inArcade(30, -4.9), [MIDDLE.x + 0.782, MIDDLE.z + 0.624] as Spot]) for (const ring of plain) expect(inside(ring, ...p), `${p}`).toBe(false)
  })
})

describe('the Banco de España', () => {
  const { WALLS, PARTS, FOOT, FLOOR, PARAPET } = money, SQUARE = 5, WEST = 10, named = (name: string) => figures.get('banco')!.filter((f) => f.name === name)
  /** Where something stands before a wall: along it, and out from it. */
  const on = (wall: number, f: { x: number; z: number }): Spot => { const { left: [x, z], turn } = WALLS[wall], [dx, dz] = [f.x - x, f.z - z]; return [dx * Math.cos(turn) + dz * Math.sin(turn), dz * Math.cos(turn) - dx * Math.sin(turn)] }
  const plain = (marks as { house?: string; part?: string; ring: number[][] }[]).filter((m) => m.house === 'banco' && m.part === 'opera').map((m) => m.ring as Spot[])
  it('goes all the way round, one stretch after the other', () => {
    PARTS.forEach((list, i) => { let u = 0; for (const p of list) { expect(p.from, `wall ${i}`).toBeCloseTo(u, 5); expect(p.to).toBeGreaterThan(p.from); u = p.to } expect(u, `wall ${i}`).toBeCloseTo(WALLS[i].long, 5) })
    const kinds = (wall: number) => PARTS[wall].filter((p) => p.kind !== 'bare').map((p) => (p.kind === 'arches' ? p.many : p.kind))
    expect(kinds(4)).toEqual(['pavilion', 13, 'middle', 13, 'pavilion']); expect([6, 7, 8].flatMap(kinds)).toEqual(['pavilion', 9, 'middle', 9, 'pavilion'])
  })
  it('has the clock between two winged children over the corner of the square, the arms over the one in the west and over both middles', () => {
    const half = WALLS[SQUARE].long / 2, children = [...named('genius_a'), ...named('genius_b')].map((f) => on(SQUARE, f)[0] - half); expect(children).toHaveLength(2); expect(children[0]).toBeCloseTo(-children[1], 3)
    const arms = named('wealth'); expect(arms).toHaveLength(3); expect(on(WEST, arms.find((f) => Math.abs(on(WEST, f)[1]) < 1)!)[0]).toBeCloseTo(WALLS[WEST].long / 2, 2)
    for (const f of [...arms, ...named('genius_a')]) expect(f.y - FOOT).toBeGreaterThan(PARAPET)
  })
  it('carries the ball of gold on its iron tower, behind the clock and higher than anything beside it', () => {
    const { pos } = shapes.get('banco')!; let high = 0
    for (let i = 0; i < pos.length; i += 3) { const [u, w] = on(SQUARE, { x: pos[i], z: pos[i + 2] }); if (Math.abs(u - WALLS[SQUARE].long / 2) < 1.1 && w < -2.3 && w > -4.5) high = Math.max(high, pos[i + 1] - FOOT) }
    expect(high).toBeGreaterThan(29); expect(high).toBeLessThan(31)
  })
  it('shows a carved panel, a head in a ring and a crowned head on both piers of both corners', () => {
    for (const wall of [SQUARE, WEST]) for (const name of ['pillar', 'medusa']) { const list = named(name).map((f) => on(wall, f)).filter(([u, w]) => Math.abs(w) < 1 && u > 0 && u < WALLS[wall].long).map(([u]) => u - WALLS[wall].long / 2).sort((a, b) => a - b); expect(list, name).toHaveLength(2); expect(list[0]).toBeCloseTo(-list[1], 3) }
    expect(named('medal_a').length).toBe(named('medal_b').length); expect(named('maid').length).toBeGreaterThan(8)
  })
  it('keeps everybody behind the railing before its arches, and leaves its doors free', () => {
    expect(RAILS).toHaveLength(4)
    for (const { wall, from, to } of RAILS) for (let u = from; u <= to; u += 0.25) { const [x, z] = before(wall, u, 1.75); expect(bank.posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.3)).toBe(true) }
    PARTS.forEach((list, wall) => { for (const p of list) if (p.kind === 'corner' || p.kind === 'middle' || p.kind === 'pavilion') { const [x, z] = before(wall, (p.from + p.to) / 2, 1.8); expect(bank.posts.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 0.5), `${wall}`).toBe(false) } })
  })
  it('lets nothing plain stand in its doors, its loggias and its windows', () => { PARTS.forEach((list, wall) => { for (const p of list) for (let k = 0; k < p.many; k++) for (const ring of plain) expect(inside(ring, ...before(wall, p.from + ((k + 0.5) * (p.to - p.from)) / p.many, -1.25)), `${wall} ${p.kind}`).toBe(false) }) })
  it('has its flags over both middles', () => { const flags = bank.flags!(ground); expect(flags).toHaveLength(2); for (const f of flags) expect(f.y - FOOT).toBeGreaterThan(FLOOR + 20) })
})
