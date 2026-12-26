/**
 * The light of everything that burns in the streets after sunset, worked out once: for every square metre of the map how
 * much light comes in there and from where. The shaders make one lamp out of that again, see `Bake.lamplight`.
 */
import { DataUtils } from 'three/src/extras/DataUtils.js'
import { KIND, type Shop } from '../city/shops'

export type Tone = readonly [number, number, number]
/** high: metres over the street; power: light on the ground right below it, 1 as much as the open sky by day; reach: metres. */
export interface Lamp { x: number; z: number; high: number; power: number; tone: Tone; reach: number }

/** Rows that are worked out in one go. */
export const STRIP = 60
/** Closer than this to a wall a ray has run into it. */
const TOUCH = 0.12

/** The strips a lamp shines on, first and last. deep: rows of the picture; apart: metres from one to the next. */
const strips = (l: Lamp, deep: number, apart: number) => [Math.max(Math.floor(((l.z - l.reach) / apart + deep / 2) / STRIP), 0), Math.min(Math.floor(((l.z + l.reach) / apart + deep / 2) / STRIP), Math.ceil(deep / STRIP) - 1)]

/** Cuts the map into so many parts, from row to row, with as much work in one as in the other. */
export function shares(lamps: Lamp[], deep: number, many: number, apart = 1): [from: number, to: number][] {
  const work = new Float64Array(Math.ceil(deep / STRIP)).fill(1)
  for (const l of lamps) { const [a, b] = strips(l, deep, apart); for (let s = a; s <= b; s++) work[s] += l.reach ** 3 / (b - a + 1) }
  const all = work.reduce((a, b) => a + b, 0), ends = [0]
  let sum = 0
  work.forEach((w, s) => { sum += w; if (ends.length < many && (sum >= (all * ends.length) / many || work.length - s - 1 <= many - ends.length) && s + 1 < work.length) ends.push(s + 1) })
  return ends.map((s, i) => [s * STRIP, i + 1 < ends.length ? ends[i + 1] * STRIP : deep])
}

/**
 * Two pictures one above the other, in half precision: colour of the light and height of the lamp;
 * way to the lamp and its distance. Where several shine, height, way and distance are those of the light as a whole.
 */
export class Lamplight {
  readonly data: Uint16Array<ArrayBuffer>
  private row: number
  /** What is added up for a strip, used again for the next. */
  private sum?: Float32Array
  private readonly by: Lamp[][]

  /** wide, deep: points of a picture. wall: metres from a place to the nearest wall, 0 inside houses. first, last: only these rows, beginning with a strip. apart: metres from one point to the next. */
  constructor(readonly lamps: Lamp[], readonly wide: number, readonly deep: number, private readonly wall: (x: number, z: number) => number, private readonly first = 0, private readonly last = deep, private readonly apart = 1) {
    this.data = new Uint16Array(wide * (last - first) * 8)
    this.row = first
    this.by = Array.from({ length: Math.ceil(deep / STRIP) }, () => [])
    for (const l of lamps) { const [a, b] = strips(l, deep, apart); for (let s = a; s <= b; s++) this.by[s].push(l) }
  }

  get done() { return this.row >= this.last }

  /** The next strip. */
  step() {
    const { wide, deep, data, first, last, apart } = this, from = this.row, to = Math.min(from + STRIP, last), sum = (this.sum ??= new Float32Array(wide * STRIP * 8)).fill(0).subarray(0, wide * (to - from) * 8)
    for (const l of this.by[from / STRIP] ?? []) {
      const u = l.x / apart + wide / 2, v = l.z / apart + deep / 2, reach = l.reach / apart, h2 = l.high * l.high, all = (l.tone[0] + l.tone[1] + l.tone[2]) / 3
      for (let j = Math.max(Math.floor(v - reach), from); j < Math.min(Math.ceil(v + reach), to); j++) for (let i = Math.max(Math.floor(u - reach), 0); i < Math.min(Math.ceil(u + reach), wide); i++) {
        const dx = (u - i - 0.5) * apart, dz = (v - j - 0.5) * apart, d2 = dx * dx + dz * dz, rim = 1 - d2 / (l.reach * l.reach)
        if (rim <= 0) continue
        const far = Math.sqrt(d2)
        if (far > 1.5 && !this.sees(l, -dx / far, -dz / far, far)) continue
        const power = ((l.power * h2) / (d2 + h2)) * rim * rim, k = ((j - from) * wide + i) * 8, w = power * all
        for (let c = 0; c < 3; c++) sum[k + c] += power * l.tone[c]
        sum[k + 3] += w * l.high; sum[k + 4] += w * dx; sum[k + 5] += w * dz; sum[k + 6] += w * far; sum[k + 7] += w
      }
    }
    for (let n = 0; n < sum.length / 8; n++) {
      const k = n * 8, w = sum[k + 7]
      if (w < 1e-5) continue
      const a = ((from - first) * wide + n) * 4, b = a + wide * (last - first) * 4
      for (let c = 0; c < 3; c++) data[a + c] = DataUtils.toHalfFloat(sum[k + c])
      data[a + 3] = DataUtils.toHalfFloat(sum[k + 3] / w)
      for (let c = 0; c < 3; c++) data[b + c] = DataUtils.toHalfFloat(sum[k + 4 + c] / w)
    }
    this.row = to
  }

  /** Whether no house stands between a lamp and a place. The first metre is left out, as many lamps hang on walls, and the last, so that the light reaches the foot of a wall, between whose points none may be dark. */
  private sees(l: Lamp, wx: number, wz: number, far: number) {
    for (let t = 1; t < far - 1.6 * this.apart;) {
      const free = this.wall(l.x + wx * t, l.z + wz * t)
      if (free < TOUCH) return false
      t += Math.max(free, 0.6)
    }
    return true
  }
}

const WARM: Tone = [1, 0.8, 0.56], COOL: Tone = [0.94, 0.97, 1]
/** A colour as light: its brightest part is 1. */
const pure = ([r, g, b]: Tone): Tone => { const m = Math.max(r, g, b, 1e-3); return [r / m, g / m, b / m] }

/** What falls out of shop windows, and from the signs over them. A shop has a window or more, `sign` is its number. */
export function shopLamps(shops: { x: number; z: number; nx: number; nz: number; trade: number; wide: number; sign?: number }[], signs: Pick<Shop, 'kind' | 'board' | 'ink' | 'glow' | 'down' | 'seed'>[]): Lamp[] {
  const out: Lamp[] = [], hung = new Set<number>()
  for (const s of shops) {
    const sign = signs[s.sign ?? -1], open = 1 - (sign?.down ?? 0)
    // Banks and hotels keep a softer light; some shops have white tubes.
    const power = (s.trade === 6 ? 0.28 : 0.62) * open, tone = sign && sign.seed > 0.72 ? COOL : WARM
    if (power > 0.02) out.push({ x: s.x + s.nx * 0.9, z: s.z + s.nz * 0.9, high: 1.9, power, tone, reach: 8 + s.wide })
    if (!sign?.glow || hung.has(s.sign!)) continue
    hung.add(s.sign!)
    out.push({ x: s.x + s.nx * 1.1, z: s.z + s.nz * 1.1, high: 3.2, power: 0.17, tone: sign.kind === KIND.halo ? WARM : pure(sign.kind === KIND.box ? sign.board : sign.ink), reach: 8 })
  }
  return out
}
