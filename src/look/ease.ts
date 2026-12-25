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
/** The pace of a display unless known better, and the slowest there is; seconds between two pictures. */
const USUAL = 1 / 60, SLOWEST = 1 / 23
const SLOW = 1 / 40, WATCH = 2.5, REST = 1.5
/** The most seconds one picture counts for. */
const HALT = 0.5

/** Seconds between two pictures of the display, from the times, in milliseconds, at which the page was asked for one. */
export function pace(times: number[]) {
  const waits = times.slice(1).map((t, i) => (t - times[i]) / 1000).sort((a, b) => a - b)
  // The page is busy while it loads and misses many; a few of the shortest waits may be hiccups.
  const one = waits[Math.floor(waits.length / 10)]
  return waits.length < 20 || one > SLOWEST ? USUAL : one
}
/** Notes the pace of the display from now on; the answer stops it and tells. */
export function listen() {
  const times: number[] = []
  let on = true
  const note = (now: number) => { times.push(now); if (on) requestAnimationFrame(note) }
  requestAnimationFrame(note)
  return () => { on = false; return pace(times) }
}

export class Ease {
  private at = 0
  private sum = 0
  private waits: number[] = []
  private rest = 3
  /** A display that shows few pictures a second is not a slow machine. */
  constructor(private pace = USUAL) {}
  /** The longest a picture may take. */
  private get slow() { return Math.max(SLOW, this.pace * 1.25) }

  /** The window may have been moved to another display. */
  private look(waits: number[]) {
    const quick = waits[Math.floor(waits.length / 10)]
    if (quick < this.pace * 0.9) this.pace = quick
    // Late pictures of a slow machine come at two, three or four beats of the display, now so and now so. Those of a slower display come evenly, at a beat of its own.
    const late = waits.filter((t) => t > this.slow), middle = late[late.length >> 1], beats = middle / this.pace
    const even = late[Math.floor(late.length * 0.75)] - late[Math.floor(late.length * 0.25)] < middle * 0.15
    if (even && middle < SLOWEST && Math.abs(beats - Math.round(beats)) > 0.15) this.pace = middle
  }

  /** Told the time since the last picture; answers with the next step to take, if any. */
  feel(dt: number): number | null {
    // Most pictures have to be late: a hidden window or a hitch is a single one and says nothing about the machine.
    const took = Math.min(dt, HALT)
    if ((this.rest -= took) > 0 || this.at === STEPS.length - 1) return null
    this.sum += took
    this.waits.push(dt)
    if (this.sum < WATCH) return null
    const waits = this.waits.sort((a, b) => a - b)
    this.sum = 0
    this.waits = []
    this.look(waits)
    if (waits.filter((t) => t > this.slow).length * 2 <= waits.length) return null
    this.rest = REST
    return ++this.at
  }
}
