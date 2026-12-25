/** Turns the city from one hour to another: sky, light and lamps change behind closed eyes. */
import type * as THREE from 'three/webgpu'
import type { Look } from '../look/surfaces'
import type { Bake } from './bake'
import { dark, other, strike, type Hour } from './hour'
import type { Lamplight } from './lamps'

const pause = () => new Promise<void>((go) => setTimeout(go))
/** How long the eyes take to close and to open again, milliseconds. */
const SHUT = 420, OPEN = 900

export class Day {
  private busy = false
  /** Told when another hour begins. */
  onHour: (hour: Hour) => void = () => {}

  constructor(public hour: Hour, private readonly bake: Bake, private readonly look: Look, private readonly sun: THREE.DirectionalLight) {}

  /** Works out the light of both hours, before the first picture. */
  async begin(renderer: THREE.WebGPURenderer, lamps: Lamplight, progress: (share: number) => void) {
    while (!lamps.done) { lamps.step(); progress(lamps.share * 0.2); await pause() }
    await this.bake.light(renderer, this.look.sun, lamps, (s) => progress(0.2 + s * 0.8))
    this.set()
  }

  private set() {
    const { hour, bake, look, sun } = this
    strike(hour, bake)
    bake.show(hour)
    bake.sun.value.copy(hour === 'evening' ? look.dusk : look.sun)
    // Without a sun nothing need be drawn from its side.
    sun.shadow.autoUpdate = hour === 'afternoon'
  }

  /** On to the other hour. */
  async turn() {
    if (this.busy) return
    this.busy = true
    const next = other(this.hour)
    try {
      await this.look.prepare(next)
      await fade(1, SHUT)
      await this.look.dawn(next)
      this.hour = next
      this.set()
      this.onHour(next)
      await fade(0, OPEN)
    } catch (error) {
      // The other sky could not be fetched: everything stays as it is.
      console.warn('The hour does not change:', error)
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
