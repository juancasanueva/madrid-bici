import { readFileSync, statSync } from 'node:fs'
import { expect, test } from 'vitest'
import { AXLE } from '../src/ride/cockpit'

const path = 'public/models/cockpit.glb'
const file = readFileSync(path)
const long = file.readUInt32LE(12)
const model = JSON.parse(file.subarray(20, 20 + long).toString())
const parts = Object.fromEntries(model.nodes.map((n: any) => [n.name, model.meshes[n.mesh].primitives]))
const box = (name: string) => {
  const all = parts[name].map((p: any) => model.accessors[p.attributes.POSITION])
  return { min: [0, 1, 2].map((i) => Math.min(...all.map((a: any) => a.min[i]))), max: [0, 1, 2].map((i) => Math.max(...all.map((a: any) => a.max[i]))) }
}

test('the cockpit has every part the ride moves on its own', () => {
  expect(Object.keys(parts).sort()).toEqual(['armL', 'armR', 'bar', 'frame', 'handL', 'handR', 'wheel'])
})

test('the wheel is centred on the axle it turns about', () => {
  const { min, max } = box('wheel')
  expect((min[1] + max[1]) / 2).toBeCloseTo(AXLE.y, 2)
  expect((min[2] + max[2]) / 2).toBeCloseTo(AXLE.z, 2)
  expect(min[1]).toBeGreaterThan(-0.01)
})

test('there is a hand on each side of the bar, about its height', () => {
  const left = box('handL'), right = box('handR'), bar = box('bar')
  expect(left.max[0]).toBeLessThan(0)
  expect(right.min[0]).toBeGreaterThan(0)
  expect(left.min[0]).toBeCloseTo(-right.max[0], 3)
  expect(right.min[1]).toBeLessThan(1.205)
  expect(right.max[1]).toBeGreaterThan(1.205)
  expect(bar.max[0]).toBeGreaterThan(right.min[0])
})

test('materials carry the pictures their finish reads', () => {
  for (const m of model.materials) {
    if (m.name === 'glove' || m.name === 'skin') {
      expect(m.pbrMetallicRoughness.baseColorTexture, m.name).toBeDefined()
      expect(m.normalTexture, m.name).toBeDefined()
    } else if (m.name !== 'screen' && m.name !== 'label') expect(m.occlusionTexture, m.name).toBeDefined()
  }
  expect(model.materials.map((m: any) => m.name)).toEqual(expect.arrayContaining(['screen', 'label', 'metal', 'paint', 'rubber', 'brass', 'glove', 'skin']))
  for (const name of ['handL', 'handR', 'armL', 'armR']) for (const p of parts[name]) expect(p.attributes.COLOR_0, name).toBeDefined()
})

test('it stays light', () => {
  const count = Object.values(parts).flat().reduce((sum: number, p: any) => sum + model.accessors[p.indices].count / 3, 0)
  expect(count).toBeLessThan(125_000)
  expect(statSync(path).size).toBeLessThan(6 * 1024 * 1024)
})
