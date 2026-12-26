import { describe, expect, it } from 'vitest'
import { Settings } from '../src/ui/settings'

const box = (text: string | null = null) => ({ text, getItem() { return this.text }, setItem(_: string, v: string) { this.text = v } })

describe('Settings', () => {
  it('begin in the evening, with sound, and with puddles in the streets', () => {
    const s = new Settings(() => box())
    expect([s.get('puddles'), s.get('hour'), s.get('sound')]).toEqual([true, 'evening', true])
  })
  it('are kept for the next ride', () => {
    const b = box(), s = new Settings(() => b)
    s.set('puddles', false)
    s.set('hour', 'afternoon')
    s.set('sound', false)
    const next = new Settings(() => b)
    expect([next.get('puddles'), next.get('hour'), next.get('sound')]).toEqual([false, 'afternoon', false])
  })
  it('make nothing of what is no setting', () => {
    for (const odd of ['{', 'null', '7', '[]', '{"puddles":"no","hour":"noon","more":1}']) {
      const b = box(odd), s = new Settings(() => b)
      expect([s.get('puddles'), s.get('hour')]).toEqual([true, 'evening'])
      s.set('puddles', false)
      expect(JSON.parse(b.text!)).toEqual({ puddles: false, hour: 'evening', sound: true })
    }
  })
  it('hold for this ride where the browser keeps nothing', () => {
    const s = new Settings(() => { throw new Error('no storage') })
    s.set('puddles', false)
    expect(s.get('puddles')).toBe(false)
  })
})
