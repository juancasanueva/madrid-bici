/** Tells what houses hide from the street, so that great models far behind them are not drawn. */
import { type Box3, DataUtils } from 'three/webgpu'
import { throughs } from './herd'

/** Metres of a square of the map; its lowest point counts, so that a gap is never taken for a wall. */
const CELL = 4
/** Metres from one look at the heights to the next. */
const STRIDE = 3
/** Metres a roof has to stand over the line of sight. */
const OVER = 1
/** The most metres between two lines of sight to a thing: no gap between houses may lie unseen between them. */
const APART = 5
/** What is part of a house or stands close before one is not hidden by it. */
const CLOSE = 6

/** Metres from the eye to where a line enters a box; less than nought from inside, and without end if it passes by. */
function entered(eye: { x: number; z: number }, ex: number, ez: number, { min, max }: Box3) {
  const a = (min.x - eye.x) / ex, b = (max.x - eye.x) / ex, c = (min.z - eye.z) / ez, d = (max.z - eye.z) / ez
  const from = Math.max(Math.min(a, b), Math.min(c, d))
  return from > Math.min(Math.max(a, b), Math.max(c, d)) ? Infinity : from
}

export class Skyline {
  private readonly low: Float32Array
  private readonly cols: number
  private readonly rows: number

  constructor(private readonly wide: number, private readonly high: number) {
    this.cols = Math.floor(wide / CELL)
    this.rows = Math.floor(high / CELL)
    this.low = new Float32Array(this.cols * this.rows).fill(Infinity)
  }

  /** Takes in a strip of the map as seen from above, `from` metres from its north edge and `deep` metres wide, with `fine` points a metre. Its rows may be padded at the end. Whole numbers are half floats. */
  lay(heights: Float32Array | Uint16Array, from: number, deep: number, fine: number) {
    const long = Math.floor(heights.length / (deep * fine)), per = CELL * fine, half = heights instanceof Uint16Array
    for (let j = 0; j < deep * fine; j++) {
      const row = Math.floor((from + j / fine) / CELL)
      if (row >= this.rows) break
      for (let i = 0; i < this.cols * per; i++) {
        const k = row * this.cols + Math.floor(i / per), y = half ? DataUtils.fromHalfFloat(heights[j * long + i]) : heights[j * long + i]
        if (y < this.low[k]) this.low[k] = y
      }
    }
    return this
  }

  /** A place where one sees through under a roof. */
  open(x: number, z: number) { this.low[Math.floor((z + this.high / 2) / CELL) * this.cols + Math.floor((x + this.wide / 2) / CELL)] = -Infinity }

  /** Whether a house stands in the way from the eye to a place, that many metres before it at the latest. */
  private blocked(eye: { x: number; y: number; z: number }, x: number, y: number, z: number, before: number) {
    const dx = x - eye.x, dy = y - eye.y, dz = z - eye.z, long = Math.hypot(dx, dz), { low, cols, rows } = this
    for (let s = STRIDE; s < long - before; s += STRIDE) {
      const t = s / long, i = Math.floor((eye.x + dx * t + this.wide / 2) / CELL), j = Math.floor((eye.z + dz * t + this.high / 2) / CELL)
      if (i < 0 || j < 0 || i >= cols || j >= rows) continue
      if (low[j * cols + i] > eye.y + dy * t + OVER) return true
    }
    return false
  }

  /** Whether houses hide all of a thing: its middle, how far it reaches to the sides, its top, the ways that lead through houses, and the house it is a piece of. That one does not hide it: the map knows nothing of its porches. */
  hides(eye: { x: number; y: number; z: number }, x: number, z: number, r: number, top: number, gates: [number, number, number, number, number][], whole?: Box3) {
    const dx = x - eye.x, dz = z - eye.z, long = Math.hypot(dx, dz)
    if (long < r + CLOSE) return false
    // A round thing fills this angle to each side of its middle, more than its middle alone would.
    const spread = Math.asin(r / long), turn = Math.atan2(dz, dx)
    for (let n = Math.ceil((2 * spread * long) / APART), k = 0; k <= n; k++) {
      const off = spread * ((2 * k) / n - 1), middle = long * Math.cos(off), half = Math.sqrt(Math.max(r * r - (long * Math.sin(off)) ** 2, 0)), ex = Math.cos(turn + off), ez = Math.sin(turn + off)
      // Its near side stands highest in the picture; seen from over its top, its far side.
      const near = middle - half, to = top > eye.y ? near : middle + half
      if (!this.blocked(eye, eye.x + ex * to, top, eye.z + ez * to, to - (whole ? Math.min(near, entered(eye, ex, ez, whole)) : near) + CLOSE)) return false
    }
    // Through a way under a house one may see its foot, if one sees that way.
    return !throughs(gates, eye.x, eye.z).some(([gx, gz, half, deep]) => {
      const wx = gx - eye.x, wz = gz - eye.z, to = Math.hypot(wx, wz)
      // In such a way there is a roof overhead, but nothing is hidden.
      if (to < deep + half + 2.5) return true
      const off = Math.abs(Math.atan2(wx * dz - wz * dx, wx * dx + wz * dz))
      if (to > long + r || off >= spread + Math.asin(Math.min((half + 0.8) / to, 1))) return false
      // As high as the line to the top of the thing, where it stands nearest, runs over the way.
      const y = eye.y + Math.max(top - eye.y, 0) * Math.min(to / (long - r), 1)
      return [-1, 0, 1].some((side) => !this.blocked(eye, gx - (wz / to) * half * side, y, gz + (wx / to) * half * side, deep + half + CLOSE))
    })
  }
}
