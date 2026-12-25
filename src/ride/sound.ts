/** All sound is made here as it is heard: wind, tyres, freewheel, the hum of the city, sparrows and a bell. */
export class Sound {
  on = true
  private ctx: AudioContext | null = null
  private main!: GainNode
  private wind!: { gain: GainNode; filter: BiquadFilterNode }
  private tyre!: { gain: GainNode; filter: BiquadFilterNode }
  private hum!: GainNode
  private leaves!: GainNode
  private engine!: { gain: GainNode; a: OscillatorNode; b: OscillatorNode; pan: StereoPannerNode }
  private noise!: AudioBuffer
  private clicked = 0
  private bird = 3

  /** Browsers allow sound only after a touch or a key. */
  wake() {
    if (this.ctx) { if (this.ctx.state === 'suspended' && this.on) void this.ctx.resume(); return }
    const ctx = (this.ctx = new AudioContext())
    this.main = ctx.createGain()
    this.main.gain.value = this.on ? 0.8 : 0
    const press = ctx.createDynamicsCompressor()
    this.main.connect(press).connect(ctx.destination)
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
    this.hum = layer('lowpass', 170, 0.4).gain
    this.leaves = layer('highpass', 3200, 0.3).gain
    const gain = ctx.createGain(), pan = ctx.createStereoPanner(), soft = ctx.createBiquadFilter(), a = ctx.createOscillator(), b = ctx.createOscillator()
    gain.gain.value = 0; soft.frequency.value = 320; a.type = 'sawtooth'; b.type = 'triangle'
    a.connect(soft); b.connect(soft); soft.connect(gain).connect(pan).connect(this.main)
    a.start(); b.start()
    this.engine = { gain, a, b, pan }
  }

  toggle() {
    this.on = !this.on
    this.wake()
    this.main.gain.setTargetAtTime(this.on ? 0.8 : 0, this.ctx!.currentTime, 0.08)
    return this.on
  }

  update(dt: number, s: { speed: number; pedalling: boolean; rolled: number; rough: number; green: number; car: { near: number; side: number; speed: number } | null }) {
    const ctx = this.ctx
    if (!ctx || ctx.state !== 'running') return
    const now = ctx.currentTime, v = Math.abs(s.speed)
    this.wind.gain.gain.setTargetAtTime(Math.min((v / 13) ** 2, 1) * 0.42, now, 0.12)
    this.wind.filter.frequency.setTargetAtTime(300 + v * 55, now, 0.12)
    this.tyre.gain.gain.setTargetAtTime(Math.min(v / 8, 1) * (0.045 + s.rough * 0.16), now, 0.06)
    this.tyre.filter.frequency.setTargetAtTime(700 + v * 95 - s.rough * 420, now, 0.08)
    this.hum.gain.setTargetAtTime(0.3 - s.green * 0.14, now, 0.8)
    this.leaves.gain.setTargetAtTime(s.green * 0.022, now, 0.8)
    const near = s.car ? Math.max(0, 1 - s.car.near / 26) : 0
    this.engine.gain.gain.setTargetAtTime(near * near * 0.13, now, 0.1)
    if (s.car) {
      this.engine.a.frequency.setTargetAtTime(38 + s.car.speed * 5, now, 0.15)
      this.engine.b.frequency.setTargetAtTime(76 + s.car.speed * 10.3, now, 0.15)
      this.engine.pan.pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, s.car.side)), now, 0.08)
    }
    // The freewheel ticks when the legs rest.
    if (!s.pedalling && v > 0.8) {
      if (Math.abs(s.rolled - this.clicked) > 0.105) { this.clicked = s.rolled; this.tick(3400, 0.035, 0.012) }
    } else this.clicked = s.rolled
    this.bird -= dt
    if (this.bird < 0) {
      this.bird = 0.8 + Math.random() * (7 - 5 * s.green)
      if (Math.random() < 0.35 + s.green * 0.6) this.chirp()
    }
  }

  private tick(hz: number, loud: number, long: number) {
    const ctx = this.ctx!, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime
    s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = 5
    g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.0001, t + long)
    s.connect(f).connect(g).connect(this.main); s.start(t, Math.random() * 3, long + 0.01)
  }
  private chirp() {
    const ctx = this.ctx!, pan = ctx.createStereoPanner(), base = 2700 + Math.random() * 1700, loud = 0.012 + Math.random() * 0.02
    pan.pan.value = Math.random() * 1.6 - 0.8
    pan.connect(this.main)
    const notes = 1 + Math.floor(Math.random() * 4)
    for (let i = 0; i < notes; i++) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * (0.1 + Math.random() * 0.04)
      o.frequency.setValueAtTime(base * (1 + Math.random() * 0.12), t); o.frequency.exponentialRampToValueAtTime(base * 0.74, t + 0.07)
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085)
      o.connect(g).connect(pan); o.start(t); o.stop(t + 0.1)
    }
  }
  bump(hard: number) { if (this.ctx?.state === 'running') this.tick(150, Math.min(hard, 1) * 1.1, 0.11) }
  bell() {
    this.wake()
    const ctx = this.ctx!
    for (const [late, loud] of [[0, 1], [0.13, 0.75]]) for (const [hz, k, long] of [[2140, 0.12, 1.5], [3310, 0.06, 0.9], [5480, 0.035, 0.45], [2162, 0.07, 1.7]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + late
      o.frequency.value = hz
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(k * loud, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + long)
      o.connect(g).connect(this.main); o.start(t); o.stop(t + long + 0.05)
    }
  }
}
