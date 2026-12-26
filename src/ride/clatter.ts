/** Glazed tiles that come off a wall and break on the ground: many small bells of clay, none in tune, each soon dull. */
import { dice } from '../core/dice'

/** Seconds: the first tiles come loose at once, the first land after `DOWN`, the last pieces lie still at the end. */
const LONG = 3.2, DOWN = 0.62
/** How a piece of fired clay rings: parts of its lowest tone, how loud, how long. */
const RING = [[1, 1, 1], [2.32, 0.7, 0.6], [4.25, 0.42, 0.34], [6.63, 0.2, 0.2]]

/** Left and right ear, never louder than 1. */
export function clatter(rate: number, seed = 7): [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] {
  const r = dice(seed), n = Math.round(rate * LONG), out = [new Float32Array(n), new Float32Array(n)] as [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>]
  const hit = (at: number, loud: number, tone: number, long: number, crack: number) => {
    const from = Math.round(at * rate), side = r.next(), ears = [Math.sqrt(1 - side), Math.sqrt(side)]
    for (const [part, high, stay] of RING) {
      const hz = tone * part * r.range(0.97, 1.03)
      if (hz > rate * 0.42) continue
      // Each value follows from the two before it.
      const last = Math.min(n - from, Math.round(long * stay * 7 * rate)), fade = Math.exp(-1 / (long * stay * rate)), turn = (2 * Math.PI * hz) / rate, a = 2 * fade * Math.cos(turn), b = -fade * fade
      let one = 0, two = -Math.sin(turn) / fade * loud * high
      for (let i = 0; i < last; i++) { const v = a * one + b * two; two = one; one = v; out[0][from + i] += v * ears[0]; out[1][from + i] += v * ears[1] }
    }
    // The blow itself, before anything rings.
    let soft = 0
    for (let i = 0, last = Math.min(n - from, Math.round(rate * 0.02)); i < last; i++) {
      soft += ((r.next() * 2 - 1) - soft) * 0.55
      const v = soft * loud * crack * Math.exp(-i / (rate * 0.0028)) * Math.min(1, i / (rate * 0.0003))
      out[0][from + i] += v * ears[0]; out[1][from + i] += v * ears[1]
    }
  }
  // Mortar lets go: small dry ticks in a wave.
  for (let i = 0; i < 26; i++) hit(r.next() ** 1.3 * 0.85, r.range(0.03, 0.1), r.range(2600, 4200), 0.006, 2.2)
  // On the ground: most in the first second, whole tiles deep, splinters high; each hops once or twice more.
  for (let i = 0; i < 64; i++) {
    const at = DOWN + (r.next() + r.next()) * 0.62, whole = r.chance(0.35), loud = r.range(0.16, 0.6) * (whole ? 1.25 : 0.7), tone = whole ? r.range(850, 1500) : r.range(1700, 3600), long = whole ? 0.03 : 0.02
    hit(at, loud, tone, long, whole ? 2.4 : 1.3)
    let later = at, wait = r.range(0.07, 0.16), less = loud
    while (r.chance(0.62) && later < LONG - 0.5) { later += wait; wait *= 0.62; less *= 0.42; hit(later, less, tone * r.range(1, 1.25), long, 1) }
  }
  let most = 0
  for (const side of out) for (const v of side) most = Math.max(most, Math.abs(v))
  // The loudest blows are held back a little, as ears do, and the last sample is silence.
  for (const side of out) for (let i = 0; i < n; i++) side[i] = Math.tanh((side[i] / most) * 2.2) / Math.tanh(2.2) * Math.min(1, (n - 1 - i) / (rate * 0.05))
  return out
}
