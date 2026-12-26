import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Mural } from '../src/title/mural'
import { AHEAD, play, type Word } from '../src/title/play'

/** A wall that only counts how often it is drawn, and a display whose beats the test gives. */
let beats: ((t: number) => void)[] = []
beforeEach(() => { beats = []; vi.stubGlobal('self', { requestAnimationFrame: (go: (t: number) => void) => beats.push(go) }) })
afterEach(() => vi.unstubAllGlobals())
const beat = (many = 1) => { for (let i = 0; i < many; i++) for (const go of beats.splice(0)) go(i * 16) }
function wall(first: Word & { paced?: boolean }) {
  const told: string[] = [], mural = { drawn: 0, draw() { this.drawn++ }, fit() {}, tiles: { share: 0, ready: false, pointer: null, poses: [], fired: false, empty: false, fall() {} } }
  return { mural, told, hear: play(mural as unknown as Mural, first, (word) => told.push(word)) }
}

describe('a wall that waits for the page', () => {
  it('holds still while the page takes no pictures', () => {
    const { mural, told } = wall({ paced: true })
    beat(100)
    expect(mural.drawn).toBe(AHEAD)
    expect(told).toEqual(Array(AHEAD).fill('drawn'))
  })
  it('goes on as soon as the page has seen one, and only once a beat', () => {
    const { mural, hear } = wall({ paced: true })
    beat(100)
    for (let i = 0; i < AHEAD; i++) hear({ seen: true })
    beat()
    expect(mural.drawn).toBe(AHEAD + 1)
    beat(100)
    expect(mural.drawn).toBe(2 * AHEAD)
  })
  it('never halts for a page that keeps up', () => {
    const { mural, hear } = wall({ paced: true })
    for (let i = 0; i < 50; i++) { beat(); hear({ seen: true }) }
    expect(mural.drawn).toBe(50)
  })
  it('stays gone once all tiles have fallen', () => {
    const { mural, told, hear } = wall({ paced: true })
    mural.tiles.empty = true
    beat()
    hear({ seen: true })
    beat(5)
    expect(mural.drawn).toBe(1)
    expect(told).toContain('fallen')
  })
})
it('a wall that nobody asked to wait draws on without the page, and says nothing of it', () => {
  const { mural, told } = wall({})
  beat(100)
  expect(mural.drawn).toBe(100)
  expect(told).toEqual([])
})
