/** Tells what houses hide from the street, so that great models far behind them are not drawn. */
import { DataUtils } from 'three/webgpu'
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

  /** Whether houses hide all of a thing: its middle, how far it reaches to the sides, its top, and the ways that lead through houses. */
  hides(eye: { x: number; y: number; z: number }, x: number, z: number, r: number, top: number, gates: [number, number, number, number, number][]) {
    const dx = x - eye.x, dz = z - eye.z, long = Math.hypot(dx, dz)
    if (long < r + CLOSE) return false
    for (let n = Math.ceil((2 * r) / APART), k = 0; k <= n; k++) {
      const side = r * ((2 * k) / n - 1)
      if (!this.blocked(eye, x - (dz / long) * side, top, z + (dx / long) * side, r + CLOSE)) return false
    }
    // Through a way under a house one may see its foot, if one sees that way.
    return !throughs(gates, eye.x, eye.z).some(([gx, gz, half, deep]) => {
      const wx = gx - eye.x, wz = gz - eye.z, t = Math.min(Math.max((wx * dx + wz * dz) / (long * long), 0), 1), to = Math.hypot(wx, wz)
      // In such a way there is a roof overhead, but nothing is hidden.
      if (to < deep + half + 2.5) return true
      if (t === 0 || Math.hypot(wx - dx * t, wz - dz * t) >= half + r * t + 0.8) return false
      // As high as the line to the top of the thing, where it stands nearest, runs over the way.
      const y = eye.y + Math.max(top - eye.y, 0) * Math.min(to / (long - r), 1)
      return [-1, 0, 1].some((side) => !this.blocked(eye, gx - (wz / to) * half * side, y, gz + (wx / to) * half * side, deep + half + CLOSE))
    })
  }
}
