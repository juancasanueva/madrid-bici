/** Keeps the ride smooth: where the pictures come too slowly, light effects go first, then resolution, one step at a time. */
export interface Step {
  /** The most of the window's resolution, each way, that is drawn before the picture is brought up again. */
  scale: number
  /** The most points drawn, millions: large windows are drawn a little coarser. */
  points: number
  /** The most pixels a point on the screen may take. */
  ratio: number
  /** Shafts of light in the haze. */
  shafts: boolean
  /** Soft shade in corners and where things meet the ground. */
  hollows: boolean
  /** Things near by mirrored in the wet ground, not only houses and sky. */
  mirrors: boolean
  /** Share of the leaves in the air. */
  leaves: number
}
export const STEPS: Step[] = [
  { scale: 1, points: 1.55, ratio: 1.5, shafts: true, hollows: true, mirrors: true, leaves: 1 },
  { scale: 0.85, points: 1.35, ratio: 1.25, shafts: false, hollows: true, mirrors: true, leaves: 0.6 },
  { scale: 0.72, points: 1.1, ratio: 1, shafts: false, hollows: true, mirrors: false, leaves: 0.45 },
  { scale: 0.6, points: 0.9, ratio: 1, shafts: false, hollows: false, mirrors: false, leaves: 0.3 },
  { scale: 0.48, points: 0.6, ratio: 1, shafts: false, hollows: false, mirrors: false, leaves: 0.2 },
]
/** How finely a window of so many points is drawn. */
export const fine = (step: Step, wide: number, high: number) => Math.min(step.scale, Math.sqrt((step.points * 1e6) / (wide * high)))
const SLOW = 1 / 40, WATCH = 2.5, REST = 1.5
/** The most seconds one picture counts for. */
const HALT = 0.5

export class Ease {
  private at = 0
  private sum = 0
  private count = 0
  private late = 0
  private rest = 3
  /** Told the time since the last picture; answers with the next step to take, if any. */
  feel(dt: number): number | null {
    // Most pictures have to be late: a hidden window or a hitch is a single one and says nothing about the machine.
    const took = Math.min(dt, HALT)
    if ((this.rest -= took) > 0 || this.at === STEPS.length - 1) return null
    this.sum += took
    this.count++
    if (dt > SLOW) this.late++
    if (this.sum < WATCH) return null
    const slow = this.late * 2 > this.count
    this.sum = this.count = this.late = 0
    if (!slow) return null
    this.rest = REST
    return ++this.at
  }
}
