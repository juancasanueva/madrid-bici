import { describe, expect, it } from 'vitest'
import { Crew } from '../src/core/crew'

/** Workers that do what they are told: they double a number, lose a negative one, and the broken ones never run. */
class Hand {
  onmessage: ((e: any) => void) | null = null
  onerror: ((e: any) => void) | null = null
  gone = false
  constructor(private readonly runs = true) {}
  postMessage({ id, job }: { id: number; job: number }) {
    setTimeout(() => {
      if (!this.runs) this.onerror?.(new Error('no workers here'))
      else this.onmessage?.({ data: job < 0 ? { id, lost: 'too small' } : { id, out: job * 2 } })
    })
  }
  terminate() { this.gone = true }
}
const crew = (hands: Hand[], here: number[] = []) => { let i = 0; return new Crew<number>(() => hands[i++] as unknown as Worker, hands.length, async (n) => { here.push(n); return { out: n * 2, give: [] } }) }

describe('a crew of workers', () => {
  it('hands back what belongs to each job', async () => {
    const c = crew([new Hand(), new Hand()])
    expect(await Promise.all([1, 2, 3, 4, 5].map((n) => c.do(n)))).toEqual([2, 4, 6, 8, 10])
  })
  it('tells of what got lost, and goes on', async () => {
    const c = crew([new Hand()])
    await expect(c.do(-1)).rejects.toThrow('too small')
    expect(await c.do(4)).toBe(8)
  })
  it('does the work itself where a worker does not run', async () => {
    const here: number[] = [], c = crew([new Hand(false), new Hand()], here)
    expect(await Promise.all([1, 2, 3, 4].map((n) => c.do(n)))).toEqual([2, 4, 6, 8])
    expect(here.sort()).toHaveLength(2)
    expect(await c.do(9)).toBe(18)
  })
  it('goes home', () => {
    const hands = [new Hand(), new Hand()]
    crew(hands).dismiss()
    expect(hands.every((h) => h.gone)).toBe(true)
  })
  it('does what still comes itself once it has sent its workers home, also what they had begun', async () => {
    const here: number[] = [], c = crew([new Hand(), new Hand()], here), begun = c.do(3)
    c.dismiss()
    expect([await begun, await c.do(4)]).toEqual([6, 8])
    expect(here).toEqual([3, 4])
  })
})
