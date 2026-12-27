import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { handheld, LESSER, lesser, sides, strands } from '../src/core/small'

const IPAD = { vendor: 'Apple Computer, Inc.', maxTouchPoints: 5 }, MAC = { vendor: 'Apple Computer, Inc.', maxTouchPoints: 0 }, PC = { vendor: 'Google Inc.', maxTouchPoints: 10 }, ANDROID = { vendor: 'Google Inc.', maxTouchPoints: 5 }
describe('the small city', () => {
  it('is for phones and tablets, an iPad with a mouse among them', () => {
    expect([handheld(IPAD, true, null), handheld(IPAD, false, null), handheld(ANDROID, true, null)]).toEqual([true, true, true])
  })
  it('is not for computers, not even those with a touch screen', () => {
    expect([handheld(MAC, false, null), handheld(PC, false, null)]).toEqual([false, false])
  })
  it('can be asked for, and sent away', () => {
    expect([handheld(MAC, false, '1'), handheld(MAC, false, ''), handheld(IPAD, true, '0')]).toEqual([true, true, false])
  })
  it('takes the halved pictures where there are some, and all else as it is', () => {
    expect(lesser({ path: 'look/people.avif', kind: 'picture' }, true)).toEqual({ path: 'small/look/people.avif', kind: 'picture' })
    expect(lesser({ path: 'look/rooms.avif', kind: 'squares', wide: 512, deep: 256 }, true)).toEqual({ path: 'small/look/rooms.avif', kind: 'squares', wide: 512, deep: 256 })
    expect(lesser({ path: 'city/meta.json', kind: 'bytes' }, true)).toEqual({ path: 'city/meta.json', kind: 'bytes' })
  })
  it('leaves a computer the whole pictures', () => {
    for (const path of Object.keys(LESSER)) expect([lesser({ path, kind: 'picture' }, false).path, lesser({ path, kind: 'picture' }).path]).toEqual([path, path])
  })
})

/** Width and height as an AVIF or a WebP tells them. */
function size(path: string): [number, number] {
  const b = readFileSync(join(__dirname, '../public', path))
  if (path.endsWith('.avif')) { const at = b.indexOf('ispe'); return [b.readUInt32BE(at + 8), b.readUInt32BE(at + 12)] }
  // Without loss: after a mark of one byte fourteen bits each, less one.
  if (b.toString('latin1', 12, 16) === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1] }
  const at = b.indexOf(Buffer.from([0x9d, 0x01, 0x2a]))
  return [b.readUInt16LE(at + 3) & 0x3fff, b.readUInt16LE(at + 5) & 0x3fff]
}
describe('every smaller picture', () => {
  for (const [path, by] of Object.entries(LESSER)) it(`${path} is there, ${by === 2 ? 'half' : 'a quarter of'} the size`, () => {
    expect(existsSync(join(__dirname, '../public/small', path))).toBe(true)
    const [w, h] = size(path)
    expect(size(`small/${path}`)).toEqual([w / by, h / by])
  })
})

describe('round things on a small screen', () => {
  it('get fewer sides, but corners stay corners', () => {
    expect([4, 6, 8].map((n) => sides(n, true))).toEqual([4, 6, 8])
    for (const n of [10, 12, 16, 24, 40]) { expect(sides(n, true)).toBeLessThan(n); expect(sides(n, true)).toBeGreaterThanOrEqual(8); expect(sides(n, true) % 2).toBe(0) }
    for (const n of [3, 4, 5, 6, 8, 14]) { expect(strands(n, true)).toBeGreaterThanOrEqual(3); expect(strands(n, true)).toBeLessThanOrEqual(n) }
  })
  it('stay as they are on a large one', () => { for (const n of [4, 9, 16, 40]) { expect(sides(n, false)).toBe(n); expect(strands(n, false)).toBe(n) } })
})
