import { statSync } from 'node:fs'
import { expect, test } from 'vitest'
import { AXLE, PAGES, parts } from '../src/ride/cockpit'
import { pack } from './files'

const all = parts(pack('models/cockpit.bin.gz')), names = [...new Set(all.map((p) => p.name))]
const box = (name: string) => {
  const min = [9, 9, 9], max = [-9, -9, -9]
  for (const { geometry } of all.filter((p) => p.name === name)) {
    const at = geometry.attributes.position.array
    for (let i = 0; i < at.length; i++) { min[i % 3] = Math.min(min[i % 3], at[i]); max[i % 3] = Math.max(max[i % 3], at[i]) }
  }
  return { min, max }
}

test('the cockpit has every part the ride moves on its own', () => {
  expect(names.sort()).toEqual(['armL', 'armR', 'bar', 'frame', 'handL', 'handR', 'wheel'])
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

test('every part points at its own corners, with normals of one length and a place in its picture', () => {
  for (const { name, material, geometry: { attributes, index } } of all) {
    const many = attributes.position.count, what = `${name} ${material}`
    expect(Math.max(...index!.array), what).toBe(many - 1)
    for (const key of ['normal', 'uv', 'color']) expect(attributes[key].count, what).toBe(many)
    let off = 0
    for (let i = 0; i < many; i++) if (Math.abs(Math.hypot(attributes.normal.getX(i), attributes.normal.getY(i), attributes.normal.getZ(i)) - 1) > 0.02) off++
    expect(off, what).toBe(0)
  }
})

test('it is made of the materials its finish knows, and its pictures are there', () => {
  expect([...new Set(all.map((p) => p.material))]).toEqual(expect.arrayContaining(['screen', 'label', 'metal', 'paint', 'rubber', 'brass', 'glove', 'skin']))
  for (const path of Object.values(PAGES)) expect(statSync(`public/${path}`).size, path).toBeGreaterThan(20_000)
  // Hands and arms are darker where they are closed in.
  for (const { material, geometry } of all) if (material === 'glove' || material === 'skin') expect(Math.min(...geometry.attributes.color.array), material).toBeLessThan(160)
})

test('it stays light', () => {
  expect(all.reduce((sum, p) => sum + p.geometry.index!.count / 3, 0)).toBeLessThan(125_000)
  expect(['models/cockpit.bin.gz', ...Object.values(PAGES)].reduce((sum, path) => sum + statSync(`public/${path}`).size, 0)).toBeLessThan(2.5 * 1024 * 1024)
})
