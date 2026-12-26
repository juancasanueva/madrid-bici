/** What the rider has chosen. The browser keeps it for the next ride. */
import type { Hour } from '../light/hour'

export interface Choices {
  /** Water standing in the streets after the rain. */
  puddles: boolean
  hour: Hour
  sound: boolean
}
const USUAL: Choices = { puddles: true, hour: 'evening', sound: true }, KEY = 'madrid-settings'
/** Whatever else is found there is not ours, or no longer. */
const MAY: { [K in keyof Choices]: readonly Choices[K][] } = { puddles: [true, false], hour: ['evening', 'afternoon'], sound: [true, false] }

export class Settings {
  private readonly now: Choices = { ...USUAL }

  constructor(private readonly box: () => Pick<Storage, 'getItem' | 'setItem'> = () => localStorage) {
    try {
      const kept = JSON.parse(this.box().getItem(KEY) ?? '{}')
      for (const k of Object.keys(MAY) as (keyof Choices)[]) if ((MAY[k] as readonly unknown[]).includes(kept?.[k])) Object.assign(this.now, { [k]: kept[k] })
    } catch { /* private windows keep nothing */ }
  }

  get<K extends keyof Choices>(k: K) { return this.now[k] }
  set<K extends keyof Choices>(k: K, to: Choices[K]) {
    this.now[k] = to
    try { this.box().setItem(KEY, JSON.stringify(this.now)) } catch { /* it holds for this ride */ }
  }
}
