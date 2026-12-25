/** Keeps the ride smooth: where the pictures come too slowly, they are drawn at a lower resolution, one step at a time. */
export interface Step { scale: number; ratio: number }
/** Share of the window's resolution before it is brought up again, and the most pixels a point on the screen may take. */
export const STEPS: Step[] = [{ scale: 0.7, ratio: 1.5 }, { scale: 0.6, ratio: 1.25 }, { scale: 0.55, ratio: 1 }, { scale: 0.45, ratio: 1 }]
const SLOW = 1 / 40, WATCH = 2.5, REST = 1.5

export class Ease {
  private at = 0
  private sum = 0
  private count = 0
  private rest = 3
  /** Told the time since the last picture; answers with the next step to take, if any. */
  feel(dt: number): number | null {
    // A hidden window or a hitch while loading says nothing about the machine.
    if (dt > 0.3) { this.sum = this.count = 0; this.rest = Math.max(this.rest, REST); return null }
    if ((this.rest -= dt) > 0 || this.at === STEPS.length - 1) return null
    this.sum += dt
    this.count++
    if (this.sum < WATCH) return null
    const slow = this.sum / this.count > SLOW
    this.sum = this.count = 0
    if (!slow) return null
    this.rest = REST
    return ++this.at
  }
}
