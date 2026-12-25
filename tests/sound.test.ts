import { existsSync, readFileSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { street } from '../src/ride/sound'

describe('street', () => {
  it('gives a sound back as strong as it was, after a moment, and fades away', () => {
    const rate = 16000, power = (a: Float32Array, from = 0, to = a.length) => a.slice(from, to).reduce((e, v) => e + v * v, 0)
    for (const s of street(rate)) {
      expect(power(s)).toBeGreaterThan(0.85)
      expect(power(s)).toBeLessThan(1.15)
      expect(power(s, 0, rate * 0.01)).toBe(0)
      expect(power(s, rate * 0.9)).toBeLessThan(power(s, 0, rate * 0.3) / 100)
    }
  })
})

describe('the recordings', () => {
  const table = JSON.parse(readFileSync('public/sound/sound.json', 'utf8')), files = ['people', 'terrace', 'traffic', 'sparrows', 'things']
  it('are all there, and small enough to come while one rides', () => {
    for (const f of files) expect(existsSync(`public/sound/${f}.mp3`)).toBe(true)
    expect(files.reduce((n, f) => n + statSync(`public/sound/${f}.mp3`).size, 0)).toBeLessThan(3e6)
  })
  it('have a place in the table for everything the city says', () => {
    for (const b of ['people', 'terrace', 'traffic', 'sparrows']) expect(table.beds[b][1] - table.beds[b][0]).toBeGreaterThan(10)
    for (const l of ['fountain', 'bus', 'motor', 'roll']) expect(table.loops[l][1]).toBeGreaterThan(table.loops[l][0])
    for (const w of ['glass', 'cup', 'air', 'open', 'close', 'step', 'horn', 'stroke', 'siren', 'blackbird', 'bell', 'click']) {
      expect(table.single[w]?.length, w).toBeGreaterThan(0)
      for (const [from, to] of table.single[w]) expect(to).toBeGreaterThan(from)
    }
  })
})
