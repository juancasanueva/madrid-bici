import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Title } from '../src/title/title'

/** As much of a page as the title needs. */
class Thing extends EventTarget {
  textContent = ''; hidden = false; inert = false; gone = false; focused = false
  onclick: ((e: object) => void) | null = null
  readonly classes = new Set<string>()
  readonly classList = { add: (c: string) => { this.classes.add(c) }, contains: (c: string) => this.classes.has(c), toggle: (c: string, on: boolean) => { if (on) this.classes.add(c); else this.classes.delete(c) } }
  readonly style = { setProperty() {} }
  readonly dataset: Record<string, string> = {}
  getBoundingClientRect() { return { x: 100, y: 200, width: 40, height: 20 } }
  transferControlToOffscreen() { return {} }
  focus() { this.focused = true }
  remove() { this.gone = true }
}
/** The worker with the wall: remembers what it is told, says nothing by itself. */
class Wall { static last: Wall; told: any[] = []; ended = false; onmessage: ((e: object) => void) | null = null; constructor() { Wall.last = this } postMessage(word: object) { this.told.push(word) } terminate() { this.ended = true } }

let things: Record<string, Thing>, window_: EventTarget
const press = (code: string, more = {}) => { const e = Object.assign(new Event('keydown', { cancelable: true }), { code, repeat: false, ...more }); window_.dispatchEvent(e); return e }
/** A title page before a city that is there; what it gives once somebody wants to ride. */
const waiting = async (direct = false) => {
  const title = new Title(direct), started = { at: undefined as unknown }
  void title.ready().then((at) => { started.at = at })
  await vi.advanceTimersByTimeAsync(1000)
  return started
}

beforeEach(() => {
  vi.useFakeTimers()
  things = {}
  window_ = new EventTarget()
  const root = new Thing()
  vi.stubGlobal('document', { getElementById: (id: string) => (things[id] ??= new Thing()), documentElement: root, baseURI: 'http://city/' })
  vi.stubGlobal('Worker', Wall)
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.stubGlobal('innerWidth', 1000); vi.stubGlobal('innerHeight', 640); vi.stubGlobal('devicePixelRatio', 1)
  for (const name of ['addEventListener', 'removeEventListener'] as const) vi.stubGlobal(name, window_[name].bind(window_))
})
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

describe('the start of the ride', () => {
  it('waits for somebody, with the button in reach and the city behind out of it', async () => {
    const started = await waiting()
    await vi.advanceTimersByTimeAsync(60000)
    expect(started.at).toBeUndefined()
    expect([things.cover.gone, things.go.hidden, things.go.focused, things.line.hidden, things.ui.inert, things.view.inert]).toEqual([false, false, true, true, true, true])
  })
  for (const code of ['Enter', 'NumpadEnter', 'Space']) it(`comes with ${code}, from the middle of the button`, async () => {
    const started = await waiting()
    press(code)
    await vi.advanceTimersByTimeAsync(0)
    expect(started.at).toEqual({ x: 120, y: 210 })
    expect(Wall.last.told.at(-1)).toEqual({ pointer: null, fall: { x: 120, y: 210 } })
    expect([things.ui.inert, things.view.inert]).toEqual([false, false])
  })
  it('comes with a click, from where it was', async () => {
    const started = await waiting()
    things.go.onclick!({ clientX: 111, clientY: 205 })
    await vi.advanceTimersByTimeAsync(0)
    expect(started.at).toEqual({ x: 111, y: 205 })
  })
  it('does not come with other keys, held keys or shortcuts, and the game hears only the hour and the sound', async () => {
    const started = await waiting(), heard: string[] = []
    window_.addEventListener('keydown', (e) => heard.push((e as KeyboardEvent).code))
    for (const code of ['KeyM', 'KeyB', 'KeyC', 'KeyR', 'KeyT', 'KeyN', 'Tab']) press(code)
    press('Enter', { repeat: true })
    press('Enter', { altKey: true })
    press('Space', { ctrlKey: true })
    await vi.advanceTimersByTimeAsync(0)
    expect(started.at).toBeUndefined()
    expect(heard).toEqual(['KeyT', 'KeyN'])
    press('Enter')
    await vi.advanceTimersByTimeAsync(0)
    press('KeyM')
    await vi.advanceTimersByTimeAsync(0)
    expect(heard.at(-1)).toBe('KeyM')
  })
  it('takes the page away when the tiles have fallen, and also when the wall never answers', async () => {
    await waiting()
    press('Enter')
    await vi.advanceTimersByTimeAsync(100)
    expect(things.cover.gone).toBe(false)
    Wall.last.onmessage!({ data: 'fallen' })
    expect([things.cover.gone, Wall.last.ended]).toEqual([true, true])
    things = {}
    await waiting()
    press('Enter')
    await vi.advanceTimersByTimeAsync(5100)
    expect(things.cover.gone).toBe(true)
  })
  it('does not build the wall up again when the window changes during the fall', async () => {
    await waiting()
    window_.dispatchEvent(new Event('resize'))
    expect(Wall.last.told.at(-1)).toEqual({ size: [1000, 640, 1] })
    press('Enter')
    await vi.advanceTimersByTimeAsync(0)
    window_.dispatchEvent(new Event('resize'))
    expect(Wall.last.told.at(-1)).toHaveProperty('fall')
  })
  it('is not asked for where a link goes straight into the city', async () => {
    const started = await waiting(true)
    expect(started.at).toBeNull()
    expect([things.cover.gone, things.ui.inert, things.view.inert]).toEqual([true, false, false])
  })
  it('works before a painting without tiles, too', async () => {
    vi.stubGlobal('Worker', class { constructor() { throw new Error('none') } })
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const started = await waiting()
    expect(things.cover.classes.has('flat')).toBe(true)
    press('Enter')
    await vi.advanceTimersByTimeAsync(1400)
    expect(started.at).toEqual({ x: 120, y: 210 })
    expect(things.cover.gone).toBe(true)
  })
})
