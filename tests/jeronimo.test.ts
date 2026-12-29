import { readFileSync } from 'node:fs'
import { Triangle, Vector3 } from 'three'
import { beforeAll, describe, expect, it } from 'vitest'
import { jeronimos } from '../src/city/jeronimos'
import { church } from '../src/city/jeronimos/church'
import { cube } from '../src/city/jeronimos/cube'
import { ANNEX, CHURCH, CUBE, level, STAIRS, YARD } from '../src/city/jeronimos/places'
import { yard } from '../src/city/jeronimos/yard'
import { MONUMENT } from '../src/city/lealtad/places'
import { lively } from '../src/city/lively'
import type { Figure } from '../src/city/oriente/figures'
import { Shape } from '../src/city/shape'
import { inside } from '../src/city/streets'
import type { Spot, Thing } from '../src/city/thing'
import marks from '../data/landmarks.json'
import { land, town } from './town'

const ground = (x: number, z: number) => land.at(x, z) + 0.13
type Mass = { house?: string; high: number; foot?: number; ring: number[][] }
const massesOf = (house: string) => (marks as Mass[]).filter((m) => m.house === house)
const built = (thing: Thing) => { const s = new Shape(); thing.build(s, ground); return s }
/** All heights at which a line straight down at a place goes through what is built, the highest first; up: only what looks to the sky. */
function under({ pos, nor, idx }: Shape, x: number, z: number, up = false) {
  const out: number[] = []
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3], [ax, az, bx, bz, cx, cz] = [pos[a], pos[a + 2], pos[b], pos[b + 2], pos[c], pos[c + 2]]
    if (Math.min(ax, bx, cx) > x || Math.max(ax, bx, cx) < x || Math.min(az, bz, cz) > z || Math.max(az, bz, cz) < z) continue
    const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-7) continue
    const k = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, l = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d
    if (k < 0 || l < 0 || k + l > 1 || (up && nor[a + 1] < 0.2)) continue
    out.push(k * pos[a + 1] + l * pos[b + 1] + (1 - k - l) * pos[c + 1])
  }
  return out.sort((p, q) => q - p)
}
/** The highest point within r metres of a place. */
const tip = ({ pos }: Shape, x: number, z: number, r: number) => { let high = -Infinity; for (let i = 0; i < pos.length; i += 3) if (Math.hypot(pos[i] - x, pos[i + 2] - z) < r) high = Math.max(high, pos[i + 1]); return high }
const near = new Triangle(), spot = new Vector3(), hit = new Vector3()
const away = ({ pos, idx }: Shape, x: number, y: number, z: number, most = 3) => {
  let best = most; spot.set(x, y, z)
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => idx[i + k] * 3)
    if ([0, 1, 2].some((k) => { const v = [x, y, z][k], q = [pos[a + k], pos[b + k], pos[c + k]]; return Math.min(...q) - v > best || v - Math.max(...q) > best })) continue
    near.a.fromArray(pos, a); near.b.fromArray(pos, b); near.c.fromArray(pos, c); best = Math.min(best, near.closestPointToPoint(spot, hit).distanceTo(spot))
  }
  return best
}
/** No roof of the plain blocks may be seen: something of the house lies over it everywhere. */
function covers(house: string, s: Shape) {
  const masses = massesOf(house); expect(masses.length).toBeGreaterThan(1)
  for (const m of masses) {
    const xs = m.ring.map((p) => p[0]), zs = m.ring.map((p) => p[1]), lid = m.high + (m.foot ?? 0)
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
      const x = Math.min(...xs) + ((i + 0.52) / 6) * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + ((j + 0.47) / 5) * (Math.max(...zs) - Math.min(...zs))
      if (inside(m.ring as Spot[], x, z)) expect(under(s, x, z, true)[0] ?? -99, `${lid} at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBeGreaterThan(lid)
    }
  }
}
/** Along a line the walls go down into the ground. */
function rooted(s: Shape, a: Spot, b: Spot) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4), l = Math.hypot(b[0] - a[0], b[1] - a[1]), [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
  for (let k = 0; k < n; k++) {
    let low = Infinity
    for (let i = 0; i < s.idx.length; i += 3) {
      const q = [0, 1, 2].map((j) => s.idx[i + j] * 3), t = q.map((c) => ((s.pos[c] - a[0]) * dx + (s.pos[c + 2] - a[1]) * dz) / l), off = q.map((c) => Math.abs((s.pos[c] - a[0]) * dz - (s.pos[c + 2] - a[1]) * dx))
      if (Math.max(...off) < 1.6 && Math.min(...t) < (k + 0.9) / n && Math.max(...t) > (k + 0.1) / n) low = Math.min(low, ...q.map((c) => s.pos[c + 1]))
    }
    const at = [k / n, (k + 1) / n].map((t) => land.at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    expect(low, `${a} to ${b}, ${k}`).toBeLessThan(Math.min(...at))
  }
}

describe('the church of San Jerónimo', () => {
  let s: Shape, figures: Figure[]
  beforeAll(() => { s = built(church); figures = church.figures!(ground) })
  it('is put up with its churchyard and the cube over the cloister', () => { const all = jeronimos.map((t) => t.name); for (const t of [church, yard, cube]) expect(all).toContain(t.name) })
  it('stands on its plot, sound, in no more triangles than it needs', () => {
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(120_000)
    for (let i = 0; i < s.pos.length; i += 3) { expect(s.pos[i]).toBeGreaterThan(947); expect(s.pos[i]).toBeLessThan(1009.5); expect(s.pos[i + 2]).toBeGreaterThan(393.5); expect(s.pos[i + 2]).toBeLessThan(421.5) }
  })
  it('is as high as in the photographs: gable, corners, rows of pinnacles, both towers', () => {
    for (const [x, z, r, high] of [[952.1, CHURCH.z, 0.6, 33.2], [952.6, 401.4, 1.4, 33.9], [952.6, 413.6, 1.4, 33.9], [949, 401.6, 1.3, 26.6], [949, 413.4, 1.3, 26.6], [952.4, 395.2, 1.2, 24.8], [952.4, 419.8, 1.2, 24.8], [967.5, 395, 1, 24], [982.5, 395, 1, 24], [989, 396, 1.4, 32], [1002.9, 399.3, 1.6, 52], [1002.9, 415.6, 1.6, 52]] as const) expect(Math.abs(tip(s, x, z, r) - high), `${x}, ${z}: ${tip(s, x, z, r)}`).toBeLessThan(0.7)
  })
  it('goes down into the ground on all sides', () => { rooted(s, [952.1, 395.4], [952.1, 419.4]); rooted(s, [953, 395.4], [988, 395.4]); rooted(s, [953, 419.4], [988, 419.4]); rooted(s, [989, 397.6], [1005, 397.6]); rooted(s, [1007, 404], [1007, 411]) })
  it('hides the plain blocks of the records, from above too', () => covers('jeronimos', s))
  it('has windows in the front, the aisles, the nave and the towers', () => {
    const seen = new Set<number>(); for (let i = 0; i < s.feel.length; i += 4) if (s.feel[i + 3] % 128 === 6) seen.add(s.tone[(i / 4) * 3 + 2])
    expect(seen.size).toBeGreaterThan(28)
  })
  it('has a porch one can look into, with a door at its end', () => {
    // At the height of the eye nothing but the bars of the gate is before the back wall.
    const wall = (y: number, z: number) => { let first = Infinity; for (let i = 0; i < s.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => s.idx[i + k] * 3), [ay, az, by, bz, cy, cz] = [s.pos[a + 1], s.pos[a + 2], s.pos[b + 1], s.pos[b + 2], s.pos[c + 1], s.pos[c + 2]], d = (bz - cz) * (ay - cy) + (cy - by) * (az - cz); if (Math.abs(d) < 1e-7) continue; const k = ((bz - cz) * (y - cy) + (cy - by) * (z - cz)) / d, l = ((cz - az) * (y - cy) + (ay - cy) * (z - cz)) / d; if (k >= 0 && l >= 0 && k + l <= 1) first = Math.min(first, k * s.pos[a] + l * s.pos[b] + (1 - k - l) * s.pos[c]) } return first }
    for (const u of [-4.9, -4.2, 4.2, 4.9]) expect(wall(8.6, CHURCH.z + u), `${u}`).toBeGreaterThan(951)
    for (const u of [-6.4, 6.4]) expect(wall(8.6, CHURCH.z + u), `${u}`).toBeLessThan(948.4)
    expect(under(s, 950, CHURCH.z + 1, true).some((y) => Math.abs(y - level(950)) < 0.35)).toBe(true)
  })
  it('has carving on it, and none of it in the air', () => {
    expect(figures.length).toBeGreaterThan(2)
    for (const f of figures) expect(away(s, f.x, f.y, f.z), `${f.name} at ${f.x.toFixed(1)}, ${f.y.toFixed(1)}, ${f.z.toFixed(1)}`).toBeLessThan(0.6)
  })
})

describe('the churchyard', () => {
  let s: Shape
  beforeAll(() => { s = built(yard) })
  it('has a floor over the slope of the land, up to the walls of the church', () => {
    for (let x = YARD.west + 0.5; x < 951.6; x += 1.5) for (const z of [387, 393, 400, 406, 410, 415, 421]) {
      if (x > 947.6 && z > 400 && z < 415) continue
      const [top] = under(s, x, z, true).filter((y) => y < level(x) + 0.35); expect(top, `${x}, ${z}`).toBeGreaterThan(level(x) - 0.1); expect(top, `${x}, ${z}`).toBeGreaterThan(land.at(x, z))
    }
  })
  it('has that floor over the pavement of the city on all sides of the church', () => {
    for (const [z0, z1, x0, x1] of [[386, 394, 953, 1010], [420.4, 423, 953, 1010], [396, 420, 1008.4, 1010.4]]) for (let i = 0; i <= 12; i++) for (const t of [0, 0.5, 1]) {
      const x = x0 + ((x1 - x0) * i) / 12, z = z0 + (z1 - z0) * t, [top] = under(s, x, z, true).filter((y) => y < level(x) + 0.35); expect(top, `${x}, ${z}`).toBeGreaterThan(ground(x, z))
    }
  })
  it('has stairs down to the street, one low step after the other', () => {
    for (const z of [404, 407.4, 411]) {
      let last = ground(STAIRS.foot - 0.3, 407), steps = 0
      for (let x = STAIRS.foot; x < YARD.west + 0.6; x += 0.05) { const [y] = under(s, x, z, true).filter((q) => q < 5.6); if (y === undefined || y < last + 0.02) continue; expect(y - last, `${x}, ${z}`).toBeLessThan(0.21); last = y; steps++ }
      expect(last).toBeGreaterThan(level(YARD.west) - 0.05); expect(steps).toBeGreaterThanOrEqual(STAIRS.steps - 1)
    }
  })
  it('is shut off: nobody rides or walks into it, or up the stairs', () => {
    const r = 0.3, free = (x: number, z: number) => yard.posts.concat(cube.posts).every((p) => Math.hypot(p.x - x, p.z - z) > p.r + r), blocked = (x: number, z: number) => massesOf('jeronimos').concat(massesOf('claustro')).some((m) => inside(m.ring as Spot[], x, z)) || !free(x, z)
    const step = 0.4, seen = new Set<string>(), queue: [number, number][] = [[0, 0]], from: Spot = [932, 384]; seen.add('0,0')
    while (queue.length) { const [i, j] = queue.pop()!; for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]] as const) { const x = from[0] + a * step, z = from[1] + b * step, key = `${a},${b}`; if (x < 928 || x > 1016 || z < 380 || z > 468 || seen.has(key) || blocked(x, z)) continue; seen.add(key); queue.push([a, b]) } }
    const open = (x: number, z: number) => seen.has(`${Math.round((x - from[0]) / step)},${Math.round((z - from[1]) / step)}`)
    for (const [x, z] of [[930, 407], [960, 382], [1014, 400], [945, 455]] as const) expect(open(x, z), `outside ${x}, ${z}`).toBe(true)
    for (const [x, z] of [[945, 407], [938, 407], [945, 390], [970, 390], [1003, 390], [1009, 408], [1000, 421], [970, 421.5], [945, 418]] as const) expect(open(x, z), `inside ${x}, ${z}`).toBe(false)
    for (const [x, z] of [[945, 407], [938, 407], [970, 390], [1003, 390]] as const) expect(yard.shut!.some((ring) => inside(ring, x, z)), `${x}, ${z}`).toBe(true)
  })
  it('has people sitting on the stairs, on a step each', () => {
    const seats = yard.seats!(ground); expect(seats.length).toBeGreaterThan(5)
    for (const q of seats) { const [y] = under(s, q.x, q.z, true).filter((v) => v < 5.6); expect(Math.abs(q.high - y), `${q.x}, ${q.z}`).toBeLessThan(0.06) }
  })
  it('stands in few triangles', () => { expect(s.pos.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeLessThan(45_000) })
})

describe('the cube over the old cloister', () => {
  let s: Shape
  beforeAll(() => { s = built(cube) })
  it('is as high and as wide as it is, with the low house before it', () => {
    expect(Math.abs(tip(s, CUBE.west, CUBE.south - 0.3, 1.2) - 18.9)).toBeLessThan(0.3); expect(Math.abs(tip(s, ANNEX.west, ANNEX.bend, 1) - ANNEX.top)).toBeLessThan(0.3)
    for (let i = 0; i < s.pos.length; i += 3) { expect(s.pos[i]).toBeGreaterThan(ANNEX.west - 0.6); expect(s.pos[i]).toBeLessThan(CUBE.east + 0.8); expect(s.pos[i + 2]).toBeGreaterThan(418.5); expect(s.pos[i + 2]).toBeLessThan(CUBE.south + 0.9) }
    expect(s.idx.length / 3).toBeLessThan(16_000)
  })
  it('goes down into the ground', () => { rooted(s, [CUBE.west, 443], [CUBE.west, 461]); rooted(s, [952, CUBE.south], [988, CUBE.south]); rooted(s, [ANNEX.west, 424], [ANNEX.west, 437]); rooted(s, [CUBE.east, 425], [CUBE.east, 461]) })
  it('hides the plain blocks of the records, from above too', () => covers('claustro', s))
  it('has a row of eleven tall windows', () => { const seen = new Set<number>(); for (let i = 0; i < s.feel.length; i += 4) if (s.feel[i + 3] % 128 === 6 && s.pos[(i / 4) * 3] < CUBE.west + 0.8) seen.add(s.tone[(i / 4) * 3 + 2]); expect(seen.size).toBeGreaterThanOrEqual(11) })
})

describe('the new places of the Paseo del Prado', () => {
  it('draw people: before the stairs of the church, about the memorial', () => { const much = lively(town); for (const [x, z] of [[928, 407], [934, 396], [MONUMENT.x + 14, MONUMENT.z], [MONUMENT.x, MONUMENT.z - 18]] as const) expect(much(x, z), `${x}, ${z}`).toBeGreaterThan(0.4) })
  it('are sights to be found from where one can ride', () => {
    const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }
    expect(sights.length).toBe(40); expect(new Set(sights.map((s) => s.name)).size).toBe(40)
    for (const [name, x, z] of [['San Jerónimo el Real', 928, 407], ['San Jerónimo el Real', 928, 386], ['Monumento a los Caídos por España', MONUMENT.x - 24, MONUMENT.z]] as const) { const s = sights.find((q) => q.name === name); expect(s, name).toBeDefined(); expect(Math.hypot(x - s!.x, z - s!.z), name).toBeLessThan(s!.near) }
  })
})
