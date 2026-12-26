/** Plays what the ears hear: recordings of the city, the few vehicles near by, and the bicycle itself. */
import { dice } from '../core/dice'
import { TOWERS } from '../city/towers'
import { clatter } from './clatter'
import { Ears, hear, reaches, side, Voices, type Ear, type Happening, type World } from './ears'

type Cut = [from: number, to: number]
/** Where in the files each loop and each single sound lies, in seconds; tools/assets/sound.py writes it. */
interface Table { beds: Record<Bed, Cut>; loops: Record<'fountain' | 'bus' | 'motor' | 'roll', Cut>; single: Record<string, Cut[]> }
type Bed = (typeof BEDS)[number]
const BEDS = ['people', 'terrace', 'traffic', 'sparrows'] as const
/** How loud each is at its loudest. The loops all come at the same level. */
const MIX = { people: 1.15, terrace: 1.4, traffic: 0.7, sparrows: 0.45, fountain: 0.9, motor: 1, roll: 1.3, single: 1.2, bicycle: 2.4, walls: 1, shards: 0.26, main: 0.5 }
/** So many vehicles near by sound for themselves. */
const ENGINES = 5
/** How often a recording is asked for, and the seconds between. */
const TRIES = 3, AGAIN = 4
/** Seconds between two looks around, and how soon loudness and side follow. */
const LOOK = 1 / 15, SOON = 0.07

interface Loop { source: AudioBufferSourceNode; gain: GainNode }
interface Slot { motor: Loop | null; kind: string; roll: Loop; soft: BiquadFilterNode; pan: StereoPannerNode }
/** What the bicycle does: metres a second, metres rolled, how rough the ground is. */
export interface Riding { speed: number; pedalling: boolean; rolled: number; rough: number }

/** What the houses of a street give back of a short sound: a few walls near by, then less and less, and ever duller. As strong as the sound itself. */
export function street(rate: number, long = 1.25, seed = 5): [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] {
  const r = dice(seed), n = Math.round(rate * long)
  return [0, 1].map(() => {
    const out = new Float32Array(n)
    let soft = 0
    for (let i = Math.round(rate * 0.012); i < n; i++) {
      const t = i / rate, open = Math.max(0.55 - t * 0.7, 0.06)
      soft += ((r.next() * 2 - 1) * Math.exp(-t * 5.2) - soft) * open
      out[i] = soft
    }
    const wash = Math.sqrt(out.reduce((e, v) => e + v * v, 0))
    for (let i = 0; i < n; i++) out[i] *= 0.8 / wash
    // Seven walls that answer one by one hold the rest of the power.
    const walls = Array.from({ length: 7 }, () => { const t = 0.014 + r.next() * 0.075; return { t, high: (r.chance(0.5) ? 1 : -1) * Math.exp(-t * 14) } }), sum = Math.hypot(...walls.map((w) => w.high))
    for (const w of walls) out[Math.round(w.t * rate)] += (w.high * 0.6) / sum
    return out
  }) as [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>]
}

export class Sound {
  on = true
  /** The last before the loudspeakers; tools/listen.mjs records here. */
  last: AudioNode | null = null
  readonly mix = { ...MIX }
  private ctx: AudioContext | null = null
  private main!: GainNode
  /** What goes in here comes back from the houses. */
  private walls!: GainNode
  private wind!: { gain: GainNode; filter: BiquadFilterNode }
  private tyre!: { gain: GainNode; filter: BiquadFilterNode }
  private noise!: AudioBuffer
  private files: { table: Promise<Table>; of: Map<string, Promise<ArrayBuffer>> } | null = null
  private table: Table | null = null
  private things: AudioBuffer | null = null
  private readonly beds = new Map<string, Loop & { pan: StereoPannerNode }>()
  private readonly slots: Slot[] = []
  private readonly dice = dice(Date.now() % 1e6)
  private readonly ears = new Ears(this.dice, TOWERS)
  private readonly voices = new Voices(ENGINES)
  private since = 0
  private clicked = 0

  /** Fetches the recordings; for after the ride has begun, nobody should wait for them. */
  load() {
    const get = async (name: string, tries = TRIES): Promise<Response> => {
      try {
        const a = await fetch(`./sound/${name}`, { priority: 'low' } as RequestInit)
        if (!a.ok) throw new Error(`${name}: ${a.status}`)
        return a
      } catch (error) {
        if (tries < 2) throw error
        await new Promise((done) => setTimeout(done, AGAIN * 1000))
        return get(name, tries - 1)
      }
    }
    this.files = { table: get('sound.json').then((a) => a.json()), of: new Map(['things', ...BEDS].map((n) => [n, get(`${n}.mp3`).then((a) => a.arrayBuffer())])) }
    // Whoever waits for them later hears of what went wrong; until then it is no fault of the page.
    this.files.table.catch(() => {})
    for (const f of this.files.of.values()) f.catch(() => {})
    if (this.ctx) void this.unpack()
  }

  /** Browsers allow sound only after a touch or a key. */
  wake() {
    if (this.ctx) { if (this.ctx.state === 'suspended' && this.on) void this.ctx.resume(); return }
    const ctx = (this.ctx = new AudioContext())
    this.main = ctx.createGain()
    this.main.gain.value = this.on ? this.mix.main : 0
    const press = (this.last = ctx.createDynamicsCompressor())
    press.threshold.value = -12; press.knee.value = 10; press.ratio.value = 8; press.attack.value = 0.004; press.release.value = 0.22
    this.main.connect(press).connect(ctx.destination)
    const hall = ctx.createConvolver(), back = street(ctx.sampleRate), shape = ctx.createBuffer(2, back[0].length, ctx.sampleRate)
    back.forEach((b, i) => shape.copyToChannel(b, i))
    hall.normalize = false
    hall.buffer = shape
    this.walls = ctx.createGain()
    this.walls.gain.value = 0.2
    this.walls.connect(hall).connect(this.main)
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
    const d = this.noise.getChannelData(0)
    let low = 0
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; low = low * 0.86 + w * 0.14; d[i] = w * 0.35 + low * 1.1 }
    // The loop closes without a click.
    for (let i = 0; i < 2000; i++) { const k = i / 2000; d[i] = d[i] * k + d[d.length - 2000 + i] * (1 - k) }
    const layer = (type: BiquadFilterType, hz: number, q: number) => {
      const s = ctx.createBufferSource(); s.buffer = this.noise; s.loop = true; s.loopEnd = 4 - 2000 / ctx.sampleRate
      const filter = ctx.createBiquadFilter(); filter.type = type; filter.frequency.value = hz; filter.Q.value = q
      const gain = ctx.createGain(); gain.gain.value = 0
      s.connect(filter).connect(gain).connect(this.main)
      s.start(0, Math.random() * 3)
      return { gain, filter }
    }
    this.wind = layer('bandpass', 420, 0.5)
    this.tyre = layer('bandpass', 1500, 0.8)
    // A page nobody looks at is quiet.
    if (!this.on) void ctx.suspend()
    document.addEventListener('visibilitychange', () => { if (document.hidden) void ctx.suspend(); else if (this.on) void ctx.resume() })
    void this.unpack()
  }

  /** Each file plays as soon as it is there; without one, the others still do. */
  private async unpack() {
    const ctx = this.ctx!, files = this.files
    if (!files) return
    this.files = null
    try { this.table = await files.table } catch (error) { console.warn('The sounds of the city are missing:', error); return }
    const table = this.table!
    await Promise.all([...files.of].map(async ([name, file]) => {
      try {
        const buffer = await ctx.decodeAudioData(await file)
        if (name !== 'things') { this.beds.set(name, this.bed(buffer, table.beds[name as Bed])); return }
        this.beds.set('fountain', this.bed(buffer, table.loops.fountain, true))
        for (let i = 0; i < ENGINES; i++) {
          const pan = ctx.createStereoPanner(), soft = ctx.createBiquadFilter(), roll = this.loop(buffer, table.loops.roll)
          roll.gain.connect(soft).connect(pan).connect(this.main)
          pan.connect(this.walls)
          this.slots.push({ motor: null, kind: '', roll, soft, pan })
        }
        this.things = buffer
      } catch (error) { console.warn(`Without ${name}:`, error) }
    }))
  }
  private loop(buffer: AudioBuffer, [from, to]: Cut): Loop {
    const source = this.ctx!.createBufferSource(), gain = this.ctx!.createGain()
    source.buffer = buffer; source.loop = true; source.loopStart = from; source.loopEnd = to
    gain.gain.value = 0
    source.connect(gain)
    source.start(0, from + Math.random() * (to - from))
    return { source, gain }
  }
  private bed(buffer: AudioBuffer, cut: Cut, back = false) {
    const loop = this.loop(buffer, cut), pan = this.ctx!.createStereoPanner()
    loop.gain.connect(pan).connect(this.main)
    if (back) pan.connect(this.walls)
    return { ...loop, pan }
  }

  /** Off, the clock of the audio stands still: whatever were started then would all sound together later. */
  toggle() {
    this.on = !this.on
    this.wake()
    this.main.gain.setTargetAtTime(this.on ? this.mix.main : 0, this.ctx!.currentTime, 0.08)
    if (!this.on) setTimeout(() => { if (!this.on) void this.ctx!.suspend() }, 600)
    return this.on
  }

  update(dt: number, ear: Ear, world: World, bike: Riding | null) {
    const ctx = this.ctx
    if (!ctx || ctx.state !== 'running') return
    this.bicycle(bike)
    this.since += dt
    if (this.since < LOOK) return
    const passed = this.since, now = ctx.currentTime, h = hear(ear, world)
    this.since = 0
    this.walls.gain.setTargetAtTime(h.echo * this.mix.walls, now, 0.5)
    for (const [name, b] of this.beds) {
      const { loud, side: at } = h[name as Bed | 'fountain']
      b.gain.gain.setTargetAtTime(loud * this.mix[name as Bed | 'fountain'], now, 0.25)
      b.pan.pan.setTargetAtTime(at * 0.8, now, 0.2)
    }
    if (!this.things) return
    this.traffic(ear, world, now)
    for (const it of this.ears.happen(passed, ear, world)) this.play(it, ear)
  }

  private traffic(ear: Ear, world: World, now: number) {
    this.voices.of(ear, world.cars).forEach((v, i) => {
      const slot = this.slots[i], kind = !v.car || v.car.kind === 'taxiev' ? '' : v.car.kind === 'bus' ? 'bus' : 'motor'
      if (kind !== slot.kind) {
        // Another engine: the old one fades, the new one comes in.
        if (slot.motor) { slot.motor.gain.gain.setTargetAtTime(0, now, 0.04); slot.motor.source.stop(now + 0.3) }
        slot.motor = kind ? this.loop(this.things!, this.table!.loops[kind as 'bus' | 'motor']) : null
        slot.motor?.gain.connect(slot.soft)
        slot.kind = kind
      }
      slot.motor?.gain.gain.setTargetAtTime(v.motor * this.mix.motor, now, SOON)
      slot.motor?.source.playbackRate.setTargetAtTime(v.pitch * v.shift, now, 0.12)
      slot.roll.gain.gain.setTargetAtTime(v.roll * this.mix.roll, now, SOON)
      slot.roll.source.playbackRate.setTargetAtTime(v.shift * (v.car ? 0.8 + v.car.v * 0.025 : 1), now, 0.12)
      slot.soft.frequency.setTargetAtTime(14000 * 0.09 ** v.dull, now, SOON)
      slot.pan.pan.setTargetAtTime(v.side * 0.9, now, SOON)
    })
  }

  private play(it: Happening, ear: Ear) {
    const loud = it.loud * reaches(ear, it.x, it.z, it.near, it.far) * this.mix.single
    if (loud < 0.004) return
    // Air takes the high tones on a long way.
    const far = Math.hypot(it.x - ear.x, it.z - ear.z, ear.up)
    this.cut(it.what, loud, { late: it.late, rate: it.rate, side: side(ear, it.x, it.z) * 0.9, open: Math.max(16000 * Math.exp(-far / 130), 900), back: 1 + far / 60 })
  }
  /** One of the single sounds of that name. back: how much of it the houses give back. */
  private cut(name: string, loud: number, { late = 0, rate = 1, side: at = 0, open = 20000, back = 1 } = {}) {
    const ctx = this.ctx!, cuts = this.table?.single[name]
    if (!this.things || !cuts) return
    const [from, to] = this.dice.pick(cuts), s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(), pan = ctx.createStereoPanner(), wet = ctx.createGain()
    s.buffer = this.things; s.playbackRate.value = rate
    g.gain.value = loud; f.frequency.value = Math.min(open, ctx.sampleRate / 2.2); pan.pan.value = at; wet.gain.value = Math.min(back, 5)
    s.connect(f).connect(g).connect(pan).connect(this.main)
    pan.connect(wet).connect(this.walls)
    s.start(ctx.currentTime + late, from, to - from)
  }

  private bicycle(b: Riding | null) {
    const now = this.ctx!.currentTime, v = Math.abs(b?.speed ?? 0), rough = b?.rough ?? 0
    this.wind.gain.gain.setTargetAtTime((b ? Math.min((v / 13) ** 2, 1) * 0.42 : 0.03) * this.mix.bicycle, now, 0.12)
    this.wind.filter.frequency.setTargetAtTime(300 + v * 55, now, 0.12)
    this.tyre.gain.gain.setTargetAtTime(Math.min(v / 8, 1) * (0.045 + rough * 0.06) * this.mix.bicycle, now, 0.06)
    this.tyre.filter.frequency.setTargetAtTime(700 + v * 95 - rough * 420, now, 0.08)
    if (!b) return
    // The freewheel ticks when the legs rest.
    if (!b.pedalling && v > 0.8) {
      if (Math.abs(b.rolled - this.clicked) > 0.105) { this.clicked = b.rolled; this.cut('click', 0.045, { rate: 0.95 + Math.random() * 0.1, back: 0 }) }
    } else this.clicked = b.rolled
  }
  bump(hard: number) {
    if (this.ctx?.state !== 'running') return
    const ctx = this.ctx, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime
    s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = 150; f.Q.value = 5
    g.gain.setValueAtTime(Math.min(hard, 1) * 1.1, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11)
    s.connect(f).connect(g).connect(this.main); s.start(t, Math.random() * 3, 0.12)
  }
  /** The tiles of the title page fall. */
  shards() {
    if (!this.on) return
    this.wake()
    const ctx = this.ctx!, fall = clatter(ctx.sampleRate), sound = ctx.createBuffer(2, fall[0].length, ctx.sampleRate), s = ctx.createBufferSource(), g = ctx.createGain()
    fall.forEach((side, i) => sound.copyToChannel(side, i))
    s.buffer = sound; g.gain.value = this.mix.shards
    s.connect(g).connect(this.main)
    g.connect(this.walls)
    s.start()
  }
  bell() {
    this.wake()
    if (!this.on) return
    if (this.things) this.cut('bell', 0.8, { rate: 0.98 + Math.random() * 0.04 })
    else this.chime()
  }
  /** A bell made of tones, for as long as the recorded one is not there. */
  private chime() {
    const ctx = this.ctx!
    for (const [late, loud] of [[0, 1], [0.13, 0.75]]) for (const [hz, high, long] of [[2140, 0.12, 1.5], [3310, 0.06, 0.9], [5480, 0.035, 0.45], [2162, 0.07, 1.7]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + late
      o.frequency.value = hz
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(high * loud, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + long)
      o.connect(g).connect(this.main); o.start(t); o.stop(t + long + 0.05)
    }
  }
}
