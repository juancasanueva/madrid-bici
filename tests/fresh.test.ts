import { describe, expect, it, vi } from 'vitest'
import { program, renew } from '../src/core/fresh'

const page = (name: string) => `<!doctype html><link rel="stylesheet" href="./assets/style-1.css"><script type="module" crossorigin src="./assets/${name}.js"></script>`
/** A browser that started with the program `mine` while the server has the page `theirs`. */
function browser(mine: string | null, theirs: string | Error, kept = new Map<string, string>()) {
  const ask = vi.fn(async (_: string, __?: RequestInit) => { if (theirs instanceof Error) throw theirs; return new Response(theirs) }), reload = vi.fn()
  return { ask, reload, kept, from: { mine: mine && `./assets/${mine}.js`, where: 'https://a.b/?small=1', ask, reload, box: () => ({ getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) }) } }
}

describe('a page out of the memory of the browser', () => {
  it('is loaded afresh when the server has another program', async () => {
    const b = browser('index-old', page('index-new'))
    expect(await renew(b.from)).toBe(true)
    // The server is asked, not the memory; then the memory gets the new page.
    expect(b.ask.mock.calls).toEqual([['https://a.b/?small=1', { cache: 'no-store' }], ['https://a.b/?small=1', { cache: 'reload' }]])
    expect(b.reload).toHaveBeenCalledOnce()
  })
  it('stays when it is the one the server has', async () => {
    const b = browser('index-new', page('index-new'))
    expect(await renew(b.from)).toBe(false)
    expect([b.ask.mock.calls.length, b.reload.mock.calls.length]).toEqual([1, 0])
  })
  it('is not loaded again and again where something in between holds on to the old one', async () => {
    const kept = new Map<string, string>()
    for (const [theirs, loaded] of [['index-new', true], ['index-new', false], ['index-newer', true]] as const) {
      const b = browser('index-old', page(theirs), kept)
      expect(await renew(b.from)).toBe(loaded)
      expect(b.reload).toHaveBeenCalledTimes(loaded ? 1 : 0)
    }
  })
  it('stays without a network, before the page of a hotel, and where it cannot be told or kept', async () => {
    const shut = browser('index-old', page('index-new'))
    shut.from.box = () => { throw new Error('private') }
    for (const b of [browser('index-old', new Error('offline')), browser('index-old', '<h1>Sign in to the network</h1>'), browser(null, page('index-new')), shut]) {
      expect(await renew(b.from)).toBe(false)
      expect(b.reload).not.toHaveBeenCalled()
    }
    const gone = browser('index-old', page('index-new'))
    gone.ask.mockResolvedValue(new Response(page('index-new'), { status: 503 }))
    expect(await renew(gone.from)).toBe(false)
  })
})
it('finds the program in the page as it is written and as it is built', async () => {
  const { readFileSync } = await import('node:fs')
  expect(program(readFileSync('index.html', 'utf8'))).toBe('/src/main.ts')
  expect(program(page('index-new'))).toBe('./assets/index-new.js')
  expect(program('<p>nothing</p>')).toBeNull()
})
