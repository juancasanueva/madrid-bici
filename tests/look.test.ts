import { afterEach, describe, expect, it, vi } from 'vitest'
import { Look } from '../src/look/surfaces'

/** Files that come when the test lets them. */
const files = vi.hoisted(() => ({ come: new Map<string, (out: unknown) => void>() }))
vi.mock('../src/core/load', () => {
  const get = (path: string) => new Promise((come) => files.come.set(path, come))
  return {
    json: async () => ({ size: 1, layers: ['asphalt'], cut: [], mean: [[0.5, 0.5, 0.5]], sky: { rows: 1, height: 2, elevation: 30, u: 0.4 }, dusk: { u: 0.6 } }),
    picture: get, bytes: get, squares: get,
  }
})
afterEach(() => files.come.clear())
const sky = async (hour: 'afternoon' | 'evening', name: string) => {
  const end = hour === 'evening' ? '-evening' : ''
  files.come.get(`look/sky${end}.webp`)!(name)
  files.come.get(`look/light${end}.bin.gz`)!(new ArrayBuffer(8))
  await new Promise((go) => setTimeout(go))
}

describe('the sky', () => {
  it('hangs as soon as it has come', async () => {
    const look = await new Look().load('evening')
    await sky('evening', 'dusk')
    expect(look.sky.image).toBe('dusk')
  })
  it('of an hour that is over does not hang itself over the new one', async () => {
    const look = await new Look().load('evening'), turned = look.dawn('afternoon')
    await sky('afternoon', 'day')
    await turned
    await sky('evening', 'dusk')
    expect(look.sky.image).toBe('day')
  })
  it('comes back with its hour', async () => {
    const look = await new Look().load('evening')
    await sky('evening', 'dusk')
    const turned = look.dawn('afternoon')
    await sky('afternoon', 'day')
    await turned
    await look.dawn('evening')
    expect(look.sky.image).toBe('dusk')
  })
})
