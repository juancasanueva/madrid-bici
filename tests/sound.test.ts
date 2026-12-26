import { existsSync, readFileSync, statSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Sound, street } from '../src/ride/sound'

describe('street', () => {
  it('gives a sound back as strong as it was, after a moment, and fades away', () => {
    const rate = 16000, power = (a: Float32Array, from = 0, to = a.length) => a.slice(from, to).reduce((e, v) => e + v * v, 0)
    for (const s of street(rate)) {
      expect(power(s)).toBeGreaterThan(0.85)
      expect(power(s)).toBeLessThan(1.15)
      expect(power(s, 0, rate * 0.01)).toBe(0)
      expect(power(s, rate * 0.9)).toBeLessThan(power(s, 0, rate * 0.3) / 100)
    }
  })
})

describe('the recordings', () => {
  const table = JSON.parse(readFileSync('public/sound/sound.json', 'utf8')), files = ['people', 'terrace', 'traffic', 'sparrows', 'things']
  it('are all there, and small enough to come while one rides', () => {
    for (const f of files) expect(existsSync(`public/sound/${f}.mp3`)).toBe(true)
    expect(files.reduce((n, f) => n + statSync(`public/sound/${f}.mp3`).size, 0)).toBeLessThan(3e6)
  })
  it('have a place in the table for everything the city says', () => {
    for (const b of ['people', 'terrace', 'traffic', 'sparrows']) expect(table.beds[b][1] - table.beds[b][0]).toBeGreaterThan(10)
    for (const l of ['fountain', 'bus', 'motor', 'roll']) expect(table.loops[l][1]).toBeGreaterThan(table.loops[l][0])
    for (const w of ['glass', 'cup', 'air', 'open', 'close', 'step', 'horn', 'stroke', 'siren', 'blackbird', 'bell', 'click']) {
      expect(table.single[w]?.length, w).toBeGreaterThan(0)
      for (const [from, to] of table.single[w]) expect(to).toBeGreaterThan(from)
    }
  })
})

/** An audio context without a loudspeaker, which notes what was started. */
class Mute {
  static started: string[] = []
  state = 'running'; currentTime = 0; sampleRate = 8000; destination = {}
  private node(kind: string): any {
    const value = () => ({ value: 0, setTargetAtTime() {}, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} })
    const node: any = { connect: (to: any) => to, start: () => Mute.started.push(kind), stop() {} }
    for (const k of ['gain', 'pan', 'frequency', 'Q', 'playbackRate', 'threshold', 'knee', 'ratio', 'attack', 'release']) node[k] = value()
    return node
  }
  createGain() { return this.node('gain') }
  createStereoPanner() { return this.node('pan') }
  createBiquadFilter() { return this.node('filter') }
  createDynamicsCompressor() { return this.node('press') }
  createConvolver() { return this.node('walls') }
  createOscillator() { return this.node('tone') }
  createBufferSource() { return this.node('recording') }
  createBuffer(_: number, n: number) { const d = new Float32Array(n); return { getChannelData: () => d, copyToChannel() {} } }
  async decodeAudioData(bytes: ArrayBuffer) { if (!bytes.byteLength) throw new Error('empty'); return {} }
  async suspend() { this.state = 'suspended' }
  async resume() { this.state = 'running' }
}

describe('Sound', () => {
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks() })
  const settle = () => vi.advanceTimersByTimeAsync(30000)
  /** lost: how often a file does not arrive before it does. */
  const start = async (lost: Record<string, number> = {}) => {
    const asked: string[] = []
    vi.useFakeTimers()
    vi.stubGlobal('AudioContext', Mute)
    vi.stubGlobal('document', { addEventListener() {}, hidden: false })
    vi.stubGlobal('fetch', async (url: string) => {
      const name = url.split('/').at(-1)!
      asked.push(name)
      if ((lost[name] ?? 0) > 0) { lost[name]--; throw new TypeError('Failed to fetch') }
      return { ok: true, json: async () => JSON.parse(readFileSync('public/sound/sound.json', 'utf8')), arrayBuffer: async () => new ArrayBuffer(8) }
    })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {}), sound = new Sound()
    sound.load()
    return { sound, warn, asked }
  }
  const rings = (sound: Sound) => { Mute.started = []; sound.bell(); return Mute.started.filter((k) => k !== 'gain') }

  it('rings the bell at the very first key, before any recording is there', async () => {
    const { sound } = await start()
    expect(rings(sound)).toContain('tone')
    await settle()
    expect(rings(sound)).toEqual(['recording'])
  })
  it('rings no bell while it is switched off, now or later', async () => {
    const { sound } = await start()
    sound.wake()
    await settle()
    sound.toggle()
    await settle()
    expect(rings(sound)).toEqual([])
    sound.toggle()
    expect(rings(sound)).toEqual(['recording'])
  })
  it('is silent from the first key on, if it was so on the last ride, until it is switched on', async () => {
    const { sound } = await start()
    sound.on = false
    sound.wake()
    await settle()
    expect((sound as any).ctx.state).toBe('suspended')
    expect(rings(sound)).toEqual([])
    expect(sound.toggle()).toBe(true)
    expect((sound as any).ctx.state).toBe('running')
    expect(rings(sound)).toEqual(['recording'])
  })
  it('asks again for what did not arrive, and rings on without it', async () => {
    const once = await start({ 'things.mp3': 1 })
    once.sound.wake()
    await settle()
    expect(once.asked.filter((n) => n === 'things.mp3').length).toBe(2)
    expect(rings(once.sound)).toEqual(['recording'])
    expect(once.warn).not.toHaveBeenCalled()
    const never = await start({ 'sound.json': 99 })
    never.sound.wake()
    await settle()
    expect(never.asked.filter((n) => n === 'sound.json').length).toBe(3)
    expect(never.warn).toHaveBeenCalledTimes(1)
    expect(rings(never.sound)).toContain('tone')
  })
})
