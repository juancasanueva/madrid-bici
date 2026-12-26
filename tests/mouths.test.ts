import { describe, expect, it } from 'vitest'
import { pierced } from '../src/city/hole'
import { KERB, type Mesh } from '../src/city/data'
import { holeOf, mouth, mouthsOf, postsOf } from '../src/city/mouths'
import { Shape } from '../src/city/shape'
import { band, strokes } from '../src/city/strokes'
import { ground, land, road, town, wall } from './town'

/** A floor of n by n squares of a metre, in two groups. */
const floor = (n: number): Mesh => {
  const pos: number[] = [], idx: number[] = []
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) pos.push(i, i * 0.1, j)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2) }
  return { pos: new Float32Array(pos), tag: new Float32Array(pos.length / 3).fill(2), idx: new Uint32Array(idx), info: { points: pos.length / 3, index: idx.length, width: 4, groups: [[0, idx.length / 2], [idx.length / 2, idx.length / 2]] } }
}
const areas = ({ pos, idx, info }: Mesh) => info.groups.map(([start, count]) => { let sum = 0; for (let t = start; t < start + count; t += 3) { const [a, b, c] = [0, 1, 2].map((k) => idx[t + k] * 3); sum += ((pos[b + 2] - pos[a + 2]) * (pos[c] - pos[a]) - (pos[b] - pos[a]) * (pos[c + 2] - pos[a + 2])) / 2 } return sum })
const under = ({ pos, idx }: Mesh, x: number, z: number) => { for (let t = 0; t < idx.length; t += 3) { const p = [0, 1, 2].map((k) => idx[t + k] * 3), s = p.map((a, i) => { const b = p[(i + 1) % 3]; return (pos[b] - pos[a]) * (z - pos[a + 2]) - (pos[b + 2] - pos[a + 2]) * (x - pos[a]) }); if (s.every((v) => v <= 1e-6)) return true } return false }

describe('holes in the ground', () => {
  const hole: [number, number][] = [[2.3, 3.2], [6.1, 2.4], [6.9, 6.2], [3.1, 7]], big = floor(10), cut = pierced(big, [hole])
  it('take out what lies in them and nothing else', () => {
    const size = Math.abs(hole.reduce((s, p, i) => { const q = hole[(i + 1) % 4]; return s + p[0] * q[1] - q[0] * p[1] }, 0)) / 2
    expect(areas(big).reduce((a, b) => a + b)).toBeCloseTo(100, 4)
    expect(areas(cut).reduce((a, b) => a + b)).toBeCloseTo(100 - size, 3)
    expect(under(cut, 4.5, 4.7)).toBe(false)
    for (const [x, z] of [[1, 1], [2.2, 3.1], [7, 6.4], [4.5, 7.2], [4, 2.5]]) expect(under(cut, x, z), `${x},${z}`).toBe(true)
  })
  it('leave the squares of the ground whole, their heights and what they are made of', () => {
    expect(cut.info.groups.length).toBe(2)
    expect(cut.info.groups.reduce((s, [, n]) => s + n, 0)).toBe(cut.idx.length)
    expect(cut.info.groups[1][0]).toBe(cut.info.groups[0][1])
    for (let i = 0; i < cut.tag.length; i++) { expect(cut.pos[i * 3 + 1]).toBeCloseTo(cut.pos[i * 3] * 0.1, 4); expect(cut.tag[i]).toBe(2) }
  })
  it('leave a ground without holes as it was', () => { expect(pierced(big, [])).toBe(big) })
})

it('open the real ground of the city, and only there', () => {
  const mesh = ground(), holes = mouthsOf(town, wall, road).filter((m) => !m.lift).map(holeOf), cut = pierced(mesh, holes)
  expect(cut.info.groups.length).toBe(mesh.info.groups.length)
  const sum = (m: Mesh) => areas(m).reduce((a, b) => a + b), gone = Math.abs(sum(mesh)) - Math.abs(sum(cut)), size = holes.reduce((s, h) => s + Math.hypot(h[1][0] - h[0][0], h[1][1] - h[0][1]) * Math.hypot(h[2][0] - h[1][0], h[2][1] - h[1][1]), 0)
  expect(Math.abs(gone - size) / size).toBeLessThan(0.02)
})

describe('letters of a single line', () => {
  it('know every name of a station', () => { for (const [, , , name] of town.metro) expect(() => strokes(name.toUpperCase())).not.toThrow() })
  it('follow one another without touching', () => {
    const { lines, wide } = strokes('SOL'), xs = lines.map((l) => l.map((p) => p[0]))
    expect(Math.max(...xs[0])).toBeLessThan(Math.min(...xs[1])); expect(Math.max(...xs[1])).toBeLessThan(Math.min(...xs[2]))
    expect(Math.max(...xs.flat())).toBeLessThanOrEqual(wide + 1e-6)
    expect(() => strokes('€')).toThrow()
  })
  it('get a band of one width', () => { for (const [[ax, ay], [bx, by]] of band([[0, 0], [1, 0], [2, 0]], 0.2)) expect(Math.hypot(ax - bx, ay - by)).toBeCloseTo(0.2, 6) })
})

describe('ways down to the Metro', () => {
  const all = mouthsOf(town, wall, road), stairs = all.filter((m) => !m.lift)
  it('are found all over the centre, four of them in the Puerta del Sol', () => {
    expect(stairs.length).toBeGreaterThan(30)
    expect(stairs.filter((m) => m.x > -190 && m.x < 10 && m.z > 95 && m.z < 180).length).toBe(4)
  })
  it('open where people walk: no house and no carriageway over the hole', () => {
    for (const m of all) for (const [x, z] of m.lift ? [[m.x, m.z]] : holeOf(m)) { expect(wall(x, z), `${m.name} ${x} ${z}`).toBeGreaterThan(0.3); expect(road(x, z), `${m.name} ${x} ${z}`).toBeLessThan(0) }
  })
  it('keep off each other', () => { for (const a of all) for (const b of all) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(3) })
  it('are fenced off all round, and nobody stands over the steps', () => {
    for (const m of stairs.slice(0, 8)) {
      const posts = postsOf(m), [a, b, c, d] = holeOf(m), shut = (x: number, z: number, more: number) => posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + more)
      for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) {
        const u = i / 20, v = j / 20, at = [0, 1].map((k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v), rim = i % 20 === 0 || j % 20 === 0
        expect(shut(at[0], at[1], rim ? 0.12 : 0.3), `${m.name} ${u} ${v}`).toBe(true)
      }
    }
  })
  it('go down more than two metres into a lit passage, and rise over the pavement with an arch', () => {
    for (const m of stairs) {
      const s = new Shape(), at = (x: number, z: number) => land.at(x, z) + KERB
      mouth(s, m, at)
      const ys = s.pos.filter((_, i) => i % 3 === 1), y = at(m.x, m.z)
      expect(Math.min(...ys)).toBeLessThan(y - 2.2); expect(Math.max(...ys)).toBeGreaterThan(y + 3)
      expect(s.pos.every(Number.isFinite)).toBe(true); expect(s.nor.every(Number.isFinite)).toBe(true)
      // The passage lies wholly below the pavement and shines.
      const lit = s.feel.filter((_, i) => i % 4 === 2).some((g, i) => g > 0.5 && s.pos[i * 3 + 1] < y - 0.4)
      expect(lit).toBe(true)
      expect(s.idx.length / 3).toBeLessThan(6000)
    }
  })
})
