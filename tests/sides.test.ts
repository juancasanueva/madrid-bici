import { describe, expect, it } from 'vitest'
import { benches, WOODEN } from '../src/city/oriente/benches'
import { garden } from '../src/city/oriente/garden'
import { lamps } from '../src/city/oriente/lamps'
import { own } from '../src/city/oriente/places'
import { melgar, noval, PLAY, planter, playground, sides } from '../src/city/oriente/sides'
import { Shape } from '../src/city/shape'
import { town } from './town'

const flat = () => 0

describe('the gardens beside the Plaza de Oriente', () => {
  it('have the corporal on his block, the woman and the flag behind him, people fighting on all four sides', () => {
    const list = noval.figures!(flat), soldier = list.find((f) => f.name === 'soldier')!
    expect(list.map((f) => f.name).sort()).toEqual(['fray_a', 'fray_a', 'fray_b', 'fray_b', 'glory', 'soldier'])
    expect(soldier.y).toBeGreaterThan(5)
    for (const f of list.filter((f) => f.name.startsWith('fray'))) expect(f.y).toBeLessThan(soldier.y - 2)
    expect(own(soldier.x, soldier.z)[1]).toBeCloseTo(-93.6, 0)
  })
  it('have the officer look to the palace, and a soldier who reaches up to him with his back to those who come', () => {
    const [bust, man] = melgar.figures!(flat)
    expect(Math.cos(bust.turn - man.turn)).toBeCloseTo(-1)
    expect(own(man.x, man.z)[0]).toBeLessThan(own(bust.x, bust.z)[0] - 0.3)
    expect(man.y).toBeLessThan(bust.y)
  })
  it('stand on nothing that is there already', () => {
    const others = [...garden, benches, ...lamps].flatMap((t) => t.posts), hits: string[] = []
    for (const thing of sides) for (const p of thing.posts) for (const q of others) if (Math.hypot(p.x - q.x, p.z - q.z) < (p.r + q.r) * 0.72) hits.push(`${thing.name} at ${own(p.x, p.z).map((v) => v.toFixed(1))}`)
    expect([...new Set(hits)]).toEqual([])
  })
  it('leave the trees room', () => {
    const near = town.trees.map(([x, z]) => own(x, z)).filter(([u, w]) => u > -72 && u < 46 && Math.abs(w) < 128), hits: string[] = []
    for (const thing of [noval, melgar, planter, playground, benches]) for (const p of thing.posts) { const [u, w] = own(p.x, p.z); for (const [a, b] of near) if (Math.hypot(a - u, b - w) < p.r + 0.3) hits.push(`${thing.name}: tree at ${a.toFixed(1)}, ${b.toFixed(1)}`) }
    expect([...new Set(hits)]).toEqual([])
  })
  it('have a way into the playground, wide enough to walk and closed to nobody', () => {
    const [from, to] = PLAY.gate
    expect(playground.posts.filter((p) => { const [u, w] = own(p.x, p.z); return Math.abs(u - PLAY.u0) < 1.5 && w - p.r < to - 0.6 && w + p.r > from + 0.6 })).toEqual([])
  })
  it('have benches that look into the avenue', () => {
    for (const [, w, turn] of WOODEN) { if (w === -80.2) expect(Math.cos(turn!)).toBeCloseTo(-1); if (w === -107.3) expect(Math.cos(turn!)).toBeCloseTo(1) }
  })
  it('are made of proper corners', () => { for (const thing of sides) { const s = new Shape(); thing.build(s, flat); expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite), thing.name).toBe(true); expect(s.corners, thing.name).toBeLessThan(60000) } })
})
