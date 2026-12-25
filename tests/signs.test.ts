import { describe, expect, it } from 'vitest'
import { dice } from '../src/core/dice'
import { designShop, FRONT, KIND, SHOP, shopRow } from '../src/city/shops'
import { CARDS, DRAWINGS, drawingOf, lineAt, LINES, LONG, NAMES, SCALE, SHEET, SIGNS_A_TRADE, WORDS, wordOf } from '../src/city/signs'

const made = Array.from({ length: 1800 }, (_, i) => { const r = dice(i * 7 + 3); return designShop(r, i % 9, 2.6 + (i % 17) * 0.5, 0.4 + (i % 5) * 0.1, i % 3 === 0 ? 'none' : i % 3 === 1 ? 'curtain' : 'brick') })

describe('the sheet of letters', () => {
  it('has a line for every name and every word, with its length', () => {
    for (const trade of NAMES) expect(trade.length).toBe(SIGNS_A_TRADE)
    expect(LINES.length).toBe(NAMES.length * SIGNS_A_TRADE + WORDS.length)
    expect(LONG.length).toBe(LINES.length)
    expect(SCALE.length).toBe(LINES.length)
    expect(LINES.length).toBeLessThanOrEqual(SHEET.letters * 4 * SHEET.rows)
    LONG.forEach((l, i) => { expect(l).toBeGreaterThan(1.2); expect(l * (SHEET.row - 2 * SHEET.reach) * SCALE[i]).toBeLessThanOrEqual(SHEET.size - 2 * SHEET.reach + 1) })
  })
  it('gives every line a place of its own', () => {
    const at = LINES.map((_, i) => { const l = lineAt(i); expect(l.layer).toBeLessThan(SHEET.letters); return `${l.layer} ${l.channel} ${l.row}` })
    expect(new Set(at).size).toBe(LINES.length)
    expect(LINES[wordOf(7)][0]).toBe('HOTEL')
  })
  it('knows a drawing for every name', () => {
    for (let i = 0; i < LINES.length; i++) { expect(drawingOf(i)).toBeGreaterThanOrEqual(0); expect(drawingOf(i)).toBeLessThan(16) }
    expect(drawingOf(NAMES[4].findIndex(([n]) => n === 'Farmacia') + 4 * SIGNS_A_TRADE)).toBe(DRAWINGS.leaf)
    expect(new Set(Object.values(CARDS)).size).toBe(Object.keys(CARDS).length)
  })
})

describe('signs', () => {
  it('fit their board with room at both ends and above', () => {
    for (const [i, s] of made.entries()) {
      const wide = 2.6 + (i % 17) * 0.5, high = 0.4 + (i % 5) * 0.1
      expect(s.size * LONG[s.line]).toBeLessThanOrEqual(wide - 0.29)
      expect(s.size).toBeLessThanOrEqual(high * 0.8)
      expect(s.size).toBeGreaterThan(0.1)
    }
  })
  it('name what is sold inside', () => { made.forEach((s, i) => expect(Math.floor(s.line / SIGNS_A_TRADE)).toBe(i % 9)) })
  it('are of every kind, none of them the rule', () => {
    const count = new Map<number, number>()
    for (const s of made) count.set(s.kind, (count.get(s.kind) ?? 0) + 1)
    for (const k of Object.values(KIND)) { expect(count.get(k) ?? 0).toBeGreaterThan(made.length * 0.015); expect(count.get(k)!).toBeLessThan(made.length * 0.3) }
  })
  it('are bent from glass only where the hand runs on', () => { for (const s of made) if (s.kind === KIND.neon) expect(LINES[s.line][1]).toBe('script') })
  it('of a chemist are lit and green', () => {
    for (const s of made) if (LINES[s.line][0] === 'Farmacia') {
      expect([KIND.lit, KIND.box, KIND.halo]).toContain(s.kind)
      const c = s.kind === KIND.box ? s.board : s.ink
      expect(c[1]).toBeGreaterThan(c[0]); expect(c[1]).toBeGreaterThan(c[2])
    }
  })
  it('can be read: letters and board differ in brightness', () => {
    const grey = (c: number[]) => c[0] * 0.21 + c[1] * 0.72 + c[2] * 0.07
    for (const s of made) { const a = grey(s.ink) + 0.02, b = grey(s.board) + 0.02; expect(Math.max(a, b) / Math.min(a, b)).toBeGreaterThan(2.4) }
  })
})

describe('shop fronts', () => {
  it('come in every material, the painted wood in old houses', () => {
    const old = made.filter((_, i) => i % 3 === 0), late = made.filter((_, i) => i % 3 !== 0)
    expect(new Set(old.map((s) => s.front)).size).toBe(Object.keys(FRONT).length)
    expect(old.filter((s) => s.front === FRONT.wood).length).toBeGreaterThan(old.length * 0.25)
    expect(late.filter((s) => s.front === FRONT.wood).length).toBeLessThan(late.length * 0.1)
  })
  it('go to the shaders as one row of numbers', () => { for (const s of made.slice(0, 50)) { const row = shopRow(s); expect(row.length).toBe(SHOP * 4); expect(row.every(Number.isFinite)).toBe(true) } })
})
