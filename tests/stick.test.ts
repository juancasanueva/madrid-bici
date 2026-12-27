import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { Stick } from '../src/ui/stick'

class Thing {
  className = ''; textContent = ''; style: Record<string, string> = {}; children: Thing[] = []; over: Thing | null = null
  classList = { toggle: (name: string, on: boolean) => { const all = new Set(this.className.split(' ').filter(Boolean)); if (on) all.add(name); else all.delete(name); this.className = [...all].join(' ') } }
  append(it: Thing) { it.over = this; this.children.push(it) }
  remove() { this.over!.children = this.over!.children.filter((it) => it !== this); this.over = null }
}
let ui: Thing
beforeEach(() => { ui = new Thing(); vi.stubGlobal('document', { createElement: () => new Thing() }) })
afterEach(() => vi.unstubAllGlobals())
const build = () => { const it = new Stick(ui as unknown as HTMLElement), stick = ui.children[0]; return { it, stick, knob: stick.children[0], words: () => stick.children.slice(1).map((c) => c.textContent) } }

test('it lies there from the start and says what to do', () => {
  const { stick, words } = build()
  expect(stick.className).toBe('stick')
  expect(stick.style.inset ?? '').toBe('')
  expect(words()).toEqual(['Hold to pedal'])
})

test('it comes under the thumb and goes back when the thumb is lifted', () => {
  const { it, stick, knob } = build()
  it.follow(100, 500, 0.5, -1, true)
  expect(stick.className).toBe('stick on')
  expect(stick.style.inset).toBe('438px auto auto 38px')
  expect(knob.style.transform).toBe('translate(21px, -42px)')
  it.follow(100, 500, 0, 0, false)
  expect(stick.className).toBe('stick')
  expect(stick.style.inset).toBe('')
  expect(knob.style.transform).toBe('')
})

test('a finger that only looks around leaves it where it is', () => {
  const { it, stick } = build()
  it.follow(0, 0, 0, 0, false)
  expect(stick.className).toBe('stick')
  expect(stick.style.inset).toBe('')
})

test('the words stay until the first few metres are ridden, then go for good', () => {
  const { it, words } = build()
  it.ride(0)
  for (let i = 0; i < 40; i++) it.ride(0.1)
  expect(words()).toEqual(['Hold to pedal'])
  // Rolling back is not riding.
  it.ride(-3)
  expect(words()).toEqual(['Hold to pedal'])
  for (let i = 0; i < 12; i++) it.ride(0.1)
  expect(words()).toEqual([])
  it.follow(100, 500, 0, 0, true); it.follow(100, 500, 0, 0, false); it.ride(8)
  expect(words()).toEqual([])
})
