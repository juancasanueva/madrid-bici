import * as THREE from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { FIGURES, forms, PACKS, rows } from '../src/city/oriente/figures'
import { DECK, monument, rim } from '../src/city/oriente/monument'
import { at, ORIGIN, own } from '../src/city/oriente/places'
import { FREE, Shape, STUFF } from '../src/city/shape'
import { pack } from './files'

const files = PACKS.map((path) => pack(path)), shapes = new Map(files.flatMap((file) => [...forms(file)])), flat = () => 5

describe('the statues of the two squares', () => {
  it('come in three forms each, from fine to coarse', () => {
    expect([...shapes.keys()].sort()).toEqual([...FIGURES].sort())
    for (const [name, list] of shapes) { expect(list, name).toHaveLength(3); const many = list.map((g) => g.index!.count); expect(many[0], name).toBeGreaterThan(many[1] * 2); expect(many[1], name).toBeGreaterThan(many[2] * 2) }
  })
  it('leave out the finest where there is little memory', () => { for (const [name, list] of files.flatMap((file) => [...forms(file, 1)])) { expect(list).toHaveLength(2); expect(list[0].index!.count, name).toBe(shapes.get(name)![1].index!.count) } })
  it('are as large in every form, and look outwards', () => {
    const box = (g: THREE.BufferGeometry) => new THREE.Box3().setFromBufferAttribute(g.attributes.position as THREE.BufferAttribute), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3()
    for (const [name, list] of shapes) {
      const [fine, , coarse] = list.map(box)
      for (const side of ['min', 'max'] as const) expect(fine[side].distanceTo(coarse[side]), name).toBeLessThan(0.16)
      for (const g of list) {
        const p = g.attributes.position, skin = g.attributes.skin, I = g.index!.array
        let wrong = 0, all = 0
        for (let i = 0; i < I.length; i += 3) {
          a.fromBufferAttribute(p, I[i]); b.fromBufferAttribute(p, I[i + 1]).sub(a); c.fromBufferAttribute(p, I[i + 2]).sub(a); b.cross(c)
          n.set(0, 0, 0); for (const k of [0, 1, 2]) n.add(a.set(skin.getX(I[i + k]), skin.getY(I[i + k]), skin.getZ(I[i + k]))); all += b.length(); if (b.dot(n) < 0) wrong += b.length()
        }
        expect(wrong / all, name).toBeLessThan(0.06)
      }
    }
  })
  it('know which of them lamps shine up at after sunset', () => {
    const [dark, bright] = [false, true].map((lit) => rows([{ name: 'lion', x: 0, y: 0, z: 0, turn: 0, of: 'bronze', lit }], shapes).records[11])
    expect(dark).toBeLessThan(1); expect(bright).toBeGreaterThanOrEqual(1); expect(bright % 1).toBeCloseTo(dark)
  })
  it('fit into the balls by which they are left out', () => {
    const { records, of } = rows([{ name: 'lion', x: 10, y: 2, z: -4, turn: 1.1, size: 1.5, of: 'bronze' }], shapes), p = shapes.get('lion')![0].attributes.position, c = Math.cos(1.1), s = Math.sin(1.1)
    expect(FIGURES[of[0]]).toBe('lion')
    for (let i = 0; i < p.count; i += 50) { const x = p.getX(i) * 1.5, y = p.getY(i) * 1.5, z = p.getZ(i) * 1.5; expect(Math.hypot(10 + x * c - z * s - records[12], 2 + y - records[13], -4 + x * s + z * c - records[14])).toBeLessThan(records[15] + 0.01) }
  })
})

describe('the monument to Felipe IV', () => {
  const figures = monument.figures!(flat), s = new Shape()
  monument.build(s, flat)
  const placed = figures.map((f) => ({ ...f, u: own(f.x, f.z)[0], w: own(f.x, f.z)[1], look: [-Math.sin(f.turn - ORIGIN.turn), Math.cos(f.turn - ORIGIN.turn)] }))
  it('carries a horse that leaps towards the opera, and four lions that look away from it', () => {
    const [horse] = placed.filter((f) => f.name === 'horse'), lions = placed.filter((f) => f.name === 'lion')
    expect(horse.look[0]).toBeCloseTo(1); expect(horse.y - 5).toBeGreaterThan(7)
    expect(lions).toHaveLength(4)
    for (const l of lions) { expect(l.look[1] * Math.sign(l.w)).toBeCloseTo(1); expect(Math.abs(l.u)).toBeGreaterThan(2.6) }
  })
  it('is lit from its foot in the evening, the wall of the basin is not', () => {
    expect(figures.every((f) => f.lit)).toBe(true)
    const high = (i: number) => s.pos[i * 3 + 1] - 5, dark = Array.from({ length: s.corners }, (_, i) => i).filter((i) => { const stuff = s.feel[i * 4 + 3] % 128; return stuff === FREE + STUFF.stone || stuff === FREE + STUFF.blocks })
    expect(dark.length).toBeGreaterThan(100); expect(Math.max(...dark.map(high))).toBeLessThan(2.3)
  })
  it('has no gap on any side below the platform', () => {
    const mesh = new THREE.Mesh(s.build(), new THREE.MeshBasicMaterial()), ray = new THREE.Raycaster()
    for (const side of [1, -1]) for (const u of [-4.2, -2, 0, 3.1]) for (let v = 0.04; v < DECK.high; v += 0.06) {
      const [x, z] = at(u, side * 14), [p, q] = at(u, 0)
      ray.set(new THREE.Vector3(x, 5 + v, z), new THREE.Vector3(p - x, 0, q - z).normalize())
      const [hit] = ray.intersectObject(mesh)
      expect(hit?.distance, `${u} ${v.toFixed(2)}`).toBeLessThan(14 - DECK.w + 0.01)
    }
  })
  it('has a river god on both sides that looks over his shells', () => {
    const gods = placed.filter((f) => f.name.startsWith('god'))
    expect(gods).toHaveLength(2)
    for (const g of gods) expect(g.look[0] * Math.sign(g.u)).toBeCloseTo(1)
  })
  it('lets no water rise from nowhere: all of it falls, inside the basins', () => {
    const all = monument.jets!(flat).flatMap((f) => f.jets)
    expect(all.length).toBeGreaterThan(100)
    for (const { a, b, top } of all) { expect(a[1]).toBeGreaterThan(b[1]); expect(top).toBeCloseTo((a[1] - b[1]) / 4); const [u, w] = own(b[0], b[2]); expect(Math.hypot(u / 13.3, w / 8.9)).toBeLessThan(0.95) }
  })
  it('stands behind a wall nobody rides over', () => {
    for (let k = 0; k < 720; k++) {
      const a = (k / 720) * Math.PI * 2, reach = (r: number) => [ORIGIN.x + Math.cos(a) * r, ORIGIN.z + Math.sin(a) * r]
      // Going inwards from outside one has to meet a post.
      let met = false
      for (let r = 17; r > 6 && !met; r -= 0.05) { const [x, z] = reach(r); met = monument.posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.3) }
      expect(met, `${k}`).toBe(true)
    }
  })
  it('has a rim that ends at the platform', () => { for (const side of [1, -1]) { const line = rim(side); expect(Math.abs(line[0][0])).toBeCloseTo(DECK.u); expect(Math.abs(line[0][1])).toBeLessThan(DECK.w) } })
  it('is made of proper corners', () => { expect(s.pos.every(Number.isFinite)).toBe(true); expect(s.nor.every(Number.isFinite)).toBe(true); expect(s.corners).toBeLessThan(90000) })
})
