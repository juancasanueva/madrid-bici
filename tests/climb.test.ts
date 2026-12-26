import { describe, expect, it } from 'vitest'
import { climb, Climbs, KINDS, tellClimb, type Climb } from '../src/limit/climb'

const box = (text: string | null = null) => ({ text, getItem() { return this.text }, setItem(_: string, v: string) { this.text = v } })
const at = (over: Partial<Climb>): Climb => ({ held: 0, tried: 64, end: null, ...over })

describe('the climb', () => {
  const steps = async (take: (n: number) => Promise<void>, most = 256) => {
    const noted: Climb[] = [], rests: number[] = []
    const last = await climb({ step: 64, most, take, note: (c) => noted.push({ ...c }), rest: async () => { rests.push(noted.length) } })
    return { noted, last, rests }
  }
  it('writes down every step before it is taken, and gives that a moment to be kept', async () => {
    const taken: number[] = [], { noted, rests } = await steps(async (n) => { taken.push(n) }, 128)
    expect(taken).toEqual([64, 64])
    expect(noted).toEqual([at({}), at({ held: 64, tried: 128 }), at({ held: 128, tried: 128, end: 'enough' })])
    expect(rests).toEqual([1, 2])
  })
  it('ends where the browser refuses, and says why', async () => {
    let n = 0
    const { last } = await steps(async () => { if (++n === 3) throw new Error('out of memory') })
    expect(last).toEqual(at({ held: 128, tried: 192, end: 'refused', why: 'out of memory' }))
  })
  it('knows a lost graphics card from a refusal', async () => {
    const { last } = await steps(async () => { throw Object.assign(new Error('gone'), { lost: true }) })
    expect(last.end).toBe('lost')
  })
})

describe('what was measured', () => {
  it('is kept, and the page that comes back knows that it was thrown out', () => {
    const b = box(), first = new Climbs(() => b)
    first.set('graphics', at({ held: 1472, tried: 1536 }))
    const next = new Climbs(() => b)
    expect(next.get('graphics')).toEqual(at({ held: 1472, tried: 1536, end: 'thrown out' }))
    expect(new Climbs(() => b).get('graphics')!.end).toBe('thrown out')
  })
  it('goes on with what is still missing, until there is nothing left', () => {
    const c = new Climbs(() => box())
    for (const kind of KINDS) { expect(c.next).toBe(kind); c.set(kind, at({ end: 'enough' })) }
    expect(c.next).toBeNull()
    c.clear()
    expect(c.next).toBe(KINDS[0])
  })
  it('does not count when somebody leaves the page half way', () => {
    const b = box(), c = new Climbs(() => b)
    c.set('graphics', at({ end: 'refused' }))
    c.set('script', at({ held: 640, tried: 704 }))
    c.leave()
    const next = new Climbs(() => b)
    expect([next.get('graphics')?.end, next.get('script'), next.next]).toEqual(['refused', undefined, 'script'])
  })
  it('makes nothing of what is no measurement, and needs no storage', () => {
    for (const odd of ['{', 'null', '7', '{"graphics":7,"noon":1}', '{"graphics":{"held":"x","tried":1,"end":null}}']) expect(new Climbs(() => box(odd)).next).toBe('graphics')
    const none = new Climbs(() => { throw new Error('no storage') })
    none.set('graphics', at({ end: 'enough' }))
    expect(none.next).toBe('script')
  })
  it('is told in plain words', () => {
    expect(tellClimb(at({ held: 1472, tried: 1536, end: 'thrown out' }))).toBe('1472 MB were fine, thrown out at 1536 MB')
    expect(tellClimb(at({ held: 128, tried: 192, end: 'refused', why: 'out of memory' }))).toBe('128 MB were fine, refused at 192 MB: out of memory')
    expect(tellClimb(at({ held: 128, tried: 192, end: 'lost', why: 'gone' }))).toBe('128 MB were fine, graphics lost at 192 MB: gone')
    expect(tellClimb(at({ held: 4096, tried: 4096, end: 'enough' }))).toBe('4096 MB were fine, more was not tried')
    expect(tellClimb(at({}))).toBe('measuring, 0 MB so far')
  })
})
