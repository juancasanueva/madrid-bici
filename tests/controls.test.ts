import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { Controls } from '../src/ride/controls'

let now = 0
beforeEach(() => {
  now = 1000
  const page = new EventTarget()
  vi.stubGlobal('addEventListener', page.addEventListener.bind(page))
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  vi.stubGlobal('innerWidth', 400)
  vi.spyOn(performance, 'now').mockImplementation(() => now)
})
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

const thing = () => Object.assign(new EventTarget(), { setPointerCapture() {} }) as unknown as HTMLElement
const touch = (on: HTMLElement, type: string, pointerId: number, clientX: number, clientY: number, pointerType = 'touch') =>
  on.dispatchEvent(Object.assign(new Event(`pointer${type}`), { pointerId, clientX, clientY, pointerType }))

// WebKit on iPhones and iPads begins to count touches at a random number, below nothing in half of all starts.
for (const id of [0, 1, 7, -1, -2, -1437226410, 2147483647]) {
  test(`a thumb laid on the left pedals until it is lifted, whatever its number: ${id}`, () => {
    const view = thing(), controls = new Controls(view), stick = vi.fn()
    controls.onThumb = stick
    expect(controls.read(0.016).go).toBe(0)
    touch(view, 'down', id, 100, 500)
    expect(controls.read(0.016)).toEqual({ go: 1, brake: 0, steer: 0, sprint: false })
    expect(stick).toHaveBeenLastCalledWith(100, 500, 0, 0, true)
    touch(view, 'move', id, 162, 500)
    expect(controls.read(0.016).steer).toBeGreaterThan(0.9)
    touch(view, 'move', id, 100, 562)
    expect(controls.read(0.016)).toMatchObject({ go: 0, brake: 1 })
    touch(view, 'move', id, 100, 438)
    expect(controls.read(0.016)).toMatchObject({ go: 1, sprint: true })
    touch(view, 'up', id, 100, 438)
    expect(controls.read(0.016)).toEqual({ go: 0, brake: 0, steer: 0, sprint: false })
    expect(stick).toHaveBeenLastCalledWith(100, 500, 0, 0, false)
  })

  test(`a finger on the right looks around and does not pedal: ${id}`, () => {
    const view = thing(), controls = new Controls(view)
    touch(view, 'down', id, 300, 400)
    touch(view, 'move', id, 350, 400)
    expect(controls.look.turn).toBeCloseTo(0.21)
    expect(controls.read(0.016).go).toBe(0)
    // As long as it stays there, the eyes do too.
    for (let i = 0; i < 200; i++) controls.read(0.016)
    expect(controls.look.turn).toBeCloseTo(0.21)
    touch(view, 'up', id, 350, 400)
    for (let i = 0; i < 400; i++) controls.read(0.016)
    expect(controls.look.turn).toBeLessThan(0.01)
  })
}

test('one thumb rides while another finger looks around', () => {
  const view = thing(), controls = new Controls(view)
  touch(view, 'down', -20, 100, 500)
  touch(view, 'down', -19, 120, 400)
  touch(view, 'move', -19, 170, 400)
  expect(controls.look.turn).toBeCloseTo(0.21)
  expect(controls.read(0.016)).toMatchObject({ go: 1, steer: 0 })
  touch(view, 'cancel', -20, 100, 500)
  expect(controls.read(0.016).go).toBe(0)
})

test('a mouse looks around on the left as well', () => {
  const view = thing(), controls = new Controls(view)
  touch(view, 'down', 1, 100, 500, 'mouse')
  touch(view, 'move', 1, 150, 500, 'mouse')
  expect(controls.look.turn).toBeCloseTo(0.21)
  expect(controls.read(0.016).go).toBe(0)
})

test('a thumb that rests on the round map rides, a tap on it is still a tap', () => {
  const controls = new Controls(thing()), map = thing()
  controls.rideOn(map)
  touch(map, 'down', -5, 70, 670)
  expect(controls.read(0.016).go).toBe(1)
  now += 120
  touch(map, 'up', -5, 71, 670)
  expect(controls.read(0.016).go).toBe(0)
  expect(controls.rode).toBe(false)

  now += 1000
  touch(map, 'down', -4, 70, 670)
  now += 900
  touch(map, 'up', -4, 70, 670)
  expect(controls.rode).toBe(true)
  // The click comes along with the lifting; one later is meant.
  now += 1000
  expect(controls.rode).toBe(false)

  touch(map, 'down', -3, 70, 670)
  touch(map, 'move', -3, 100, 670)
  now += 90
  touch(map, 'up', -3, 100, 670)
  expect(controls.rode).toBe(true)
})

test('a mouse on the round map is only a click', () => {
  const controls = new Controls(thing()), map = thing()
  controls.rideOn(map)
  touch(map, 'down', 1, 70, 670, 'mouse')
  touch(map, 'move', 1, 120, 670, 'mouse')
  now += 900
  touch(map, 'up', 1, 120, 670, 'mouse')
  expect(controls.look.turn).toBe(0)
  expect(controls.read(0.016).go).toBe(0)
  expect(controls.rode).toBe(false)
})
