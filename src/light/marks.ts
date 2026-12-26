/** What lies on every square metre of ground and shines on it from close by, painted once while the city is built; see `Bake.marks`. */
import type { Crown } from '../city/trees'
import { H, W } from '../city/map'
import { dice } from '../core/dice'

/** foot: how high the ground is under the tree. */
export type Standing = Crown & { foot: number }

/** Shade, fallen leaves and pools of light in one picture, a point a metre. */
export function marks(crowns: Standing[], sun: readonly number[], pools: Pool[]): Uint8Array<ArrayBuffer> {
  const shade = leafShade(crowns, sun), fall = leafFall(crowns), light = spread(pools, W, H), data = new Uint8Array(W * H * 4)
  for (let i = 0; i < light.length; i++) { data[i * 4] = shade[i * 4]; data[i * 4 + 1] = fall[i * 4]; data[i * 4 + 2] = fall[i * 4 + 1]; data[i * 4 + 3] = light[i] }
  return data
}

/** A place that is lit from close by: r is how far the light reaches, power 1 a bright shop window. */
export interface Pool { x: number; z: number; r: number; power?: number }

/** All pools seen from above, a point a metre. */
export function spread(pools: Pool[], wide: number, deep: number): Uint8Array {
  const sum = new Float32Array(wide * deep)
  for (const { x, z, r, power = 1 } of pools) {
    const u = x + wide / 2, v = z + deep / 2
    for (let j = Math.max(Math.floor(v - r), 0); j <= Math.min(Math.ceil(v + r), deep - 1); j++) for (let i = Math.max(Math.floor(u - r), 0); i <= Math.min(Math.ceil(u + r), wide - 1); i++) {
      const d = Math.hypot(i - u, j - v) / r
      if (d < 1) sum[j * wide + i] += power * (1 - d * d) ** 2
    }
  }
  const out = new Uint8Array(sum.length)
  // Many lights close together get brighter only slowly.
  for (let i = 0; i < out.length; i++) out[i] = Math.min(255, Math.round((1 - Math.exp(-sum[i] * 2.2)) * 260))
  return out
}

/** What falls out of shop windows onto the pavement. */
export const shopPools = (shops: { x: number; z: number; nx: number; nz: number; trade: number; wide: number }[]): Pool[] =>
  shops.map((s) => ({ x: s.x + s.nx * 1.3, z: s.z + s.nz * 1.3, r: 2.2 + s.wide * 0.35, power: s.trade === 6 ? 0.35 : 0.6 }))

/** The dappled shade of all trees on the ground, seen from above, for where the sharp shadows do not reach. */
function leafShade(crowns: Standing[], sun: readonly number[]) {
  const canvas = new OffscreenCanvas(W, H)
  const pen = canvas.getContext('2d', { willReadFrequently: true })!
  pen.fillStyle = '#fff'
  pen.fillRect(0, 0, W, H)
  pen.translate(W / 2, H / 2)
  const flatWay = Math.hypot(sun[0], sun[2]), rise = sun[1] / flatWay, bearing = Math.atan2(sun[2], sun[0])
  for (const t of crowns) {
    const r = dice(t.seed)
    const away = (t.y - t.foot) / rise
    const x = t.x - (sun[0] / flatWay) * away, z = t.z - (sun[2] / flatWay) * away
    // A low sun draws the crown out along its way.
    const long = Math.min((t.high - t.clear) / 2 / rise / t.r, 2.2), c = Math.cos(bearing), s = Math.sin(bearing)
    for (let i = 0; i < 22; i++) {
      const a = r.next() * 6.28, d = Math.sqrt(r.next()) * t.r * 0.8, u = Math.cos(a) * d * long, w = Math.sin(a) * d
      pen.fillStyle = 'rgba(0,0,0,0.34)'
      pen.beginPath()
      pen.ellipse(x + c * u - s * w, z + s * u + c * w, t.r * 0.36, t.r * 0.24, bearing, 0, 7)
      pen.fill()
    }
  }
  return pen.getImageData(0, 0, W, H).data
}

/** Where leaves come to lie, seen from above. First colour: under the crowns; second: as far as the wind takes them. */
function leafFall(crowns: Crown[]) {
  const canvas = new OffscreenCanvas(W, H)
  const pen = canvas.getContext('2d', { willReadFrequently: true })!
  pen.fillStyle = '#000'
  pen.fillRect(0, 0, W, H)
  pen.translate(W / 2, H / 2)
  pen.globalCompositeOperation = 'lighter'
  const blob = (x: number, z: number, r: number, inner: string) => {
    const g = pen.createRadialGradient(x, z, r * 0.15, x, z, r)
    g.addColorStop(0, inner)
    g.addColorStop(1, '#000')
    pen.fillStyle = g
    pen.fillRect(x - r, z - r, r * 2, r * 2)
  }
  for (const t of crowns) if (!t.evergreen) { blob(t.x, t.z, t.r * 1.5 + 0.8, 'rgb(190,0,0)'); blob(t.x, t.z, t.r * 2 + 13, 'rgb(0,120,0)') }
  return pen.getImageData(0, 0, W, H).data
}
