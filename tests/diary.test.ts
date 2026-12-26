import { describe, expect, it } from 'vitest'
import { crashed, Diary, tellStart } from '../src/core/diary'

const box = (text: string | null = null) => ({ text, getItem() { return this.text }, setItem(_: string, v: string) { this.text = v } })
/** A game that got as far as the shaders. */
const begun = () => {
  const b = box(), time = { now: 100 }, d = new Diary(() => b, () => time.now)
  d.begin()
  d.note('building the city')
  time.now = 104.26
  d.note('making the shaders')
  time.now = 109.5
  d.beat()
  return { b, time, d, next: () => new Diary(() => b).last }
}

describe('the diary', () => {
  it('knows nothing the first time', () => {
    expect(new Diary(() => box()).last).toBeNull()
    expect(crashed(null)).toBe(false)
  })
  it('tells the next start how far the game got before it was thrown out', () => {
    const last = begun().next()
    expect(crashed(last)).toBe(true)
    expect(last!.steps).toEqual([['building the city', 0], ['making the shaders', 4.3]])
    expect(last!.till).toBe(9.5)
    expect(tellStart(last!)).toBe('Stopped while making the shaders, about 10 seconds after the start.')
  })
  it('takes nobody who closes the page or leaves for another app for a crash', () => {
    const { d, next } = begun()
    d.leave()
    expect(crashed(next())).toBe(false)
    expect(tellStart(next()!)).toBe('Closed while making the shaders, about 10 seconds after the start.')
    d.back()
    expect(crashed(next())).toBe(true)
  })
  it('keeps what went wrong, whatever happens afterwards, and does not call it a crash', () => {
    for (const [end, word] of [['failed', 'Went wrong'], ['lost', 'Lost the graphics']] as const) {
      const { d, time, next } = begun()
      d.stop(end, 'no memory')
      expect(d.start).toEqual(next())
      time.now += 60
      d.beat(3)
      d.note('riding')
      d.leave()
      d.back()
      expect([next()!.end, next()!.why, crashed(next())]).toEqual([end, 'no memory', false])
      expect(tellStart(next()!)).toBe(`${word} while making the shaders, about 10 seconds after the start: no memory`)
    }
  })
  it('keeps the first thing the graphics card complained of, and goes on', () => {
    const { d, next } = begun()
    d.fault('too many textures')
    d.fault('and then this')
    expect([next()!.fault, crashed(next())]).toEqual(['too many textures', true])
  })
  it('counts the pictures a second between two beats', () => {
    const { d, time, next } = begun()
    d.beat(10)
    expect(next()!.pace).toBeUndefined()
    time.now += 2
    d.beat(70)
    expect(next()!.pace).toBe(30)
    expect(tellStart(next()!)).toBe('Stopped while making the shaders, about 12 seconds after the start, at 30 pictures a second.')
  })
  it('forgets the last start only when a new one begins', () => {
    const { b, next } = begun(), again = new Diary(() => b)
    expect(crashed(next())).toBe(true)
    again.begin()
    expect(again.last!.steps).toHaveLength(2)
    expect(next()!.steps).toEqual([])
    expect(tellStart(next()!)).toBe('Stopped while starting, about 0 seconds after the start.')
  })
  it('makes nothing of what is no diary, and writes on where the browser keeps nothing', () => {
    for (const odd of ['{', 'null', '7', '[]', '{"steps":3}', '{"steps":[["a"]],"till":1,"end":null}']) expect(new Diary(() => box(odd)).last).toBeNull()
    const d = new Diary(() => { throw new Error('no storage') })
    expect(d.last).toBeNull()
    expect(() => { d.begin(); d.note('building the city'); d.beat(3); d.leave() }).not.toThrow()
  })
})
