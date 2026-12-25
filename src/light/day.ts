/** Turns the city from one hour to another: sky, light and lamps change behind closed eyes. */
import type * as THREE from 'three/webgpu'
import type { Look } from '../look/surfaces'
import type { Bake } from './bake'
import { dark, other, strike, type Hour } from './hour'
import type { Lamplight } from './lamps'

const pause = () => new Promise<void>((go) => setTimeout(go))
const SHUT = 420, OPEN = 900

export class Day {
  private busy = false
  /** Told when another hour begins. */
  onHour: (hour: Hour) => void = () => {}

  constructor(public hour: Hour, private readonly renderer: THREE.WebGPURenderer, private readonly bake: Bake, private readonly look: Look, private readonly sun: THREE.DirectionalLight, private readonly lamps: Lamplight) {}

  /** Everything for the hour it is now, before the first picture. */
  async begin(progress: (share: number) => void) {
    const { hour, bake, look, sun } = this
    strike(hour, bake)
    bake.sun.value.copy(hour === 'evening' ? look.dusk : look.sun)
    // Without a sun nothing need be drawn from its side.
    sun.shadow.autoUpdate = hour === 'afternoon'
    if (hour === 'evening') await this.kindle((s) => progress(s * 0.4))
    await bake.light(this.renderer, hour === 'evening' ? this.lamps : null, (s) => progress(hour === 'evening' ? 0.4 + s * 0.6 : s))
  }

  /** Works out the light of the lamps, a little at a time. */
  private async kindle(progress: (share: number) => void = () => {}) {
    while (!this.lamps.done) { this.lamps.step(); progress(this.lamps.share); await pause() }
  }

  /** On to the other hour. */
  async turn() {
    if (this.busy) return
    this.busy = true
    const next = other(this.hour)
    try {
      // What takes long is done while the ride goes on.
      await this.look.prepare(next)
      if (next === 'evening') await this.kindle()
      await fade(1, SHUT)
      this.hour = next
      await this.look.dawn(next)
      await this.begin(() => {})
      this.onHour(next)
      await fade(0, OPEN)
    } finally {
      dark.value = 0
      this.busy = false
    }
  }
}

const fade = (to: number, long: number) => new Promise<void>((done) => {
  const from = dark.value, since = performance.now()
  const go = () => { const t = Math.min((performance.now() - since) / long, 1); dark.value = from + (to - from) * t * t * (3 - 2 * t); if (t < 1) requestAnimationFrame(go); else done() }
  go()
})
