/** The two small fountains between the western beds: a bowl of warm stone on a baluster, a jet in the middle, a basin with eight sides. */
import { fall, type Jet } from '../jets'
import { paint, type P3, type Shape } from '../shape'
import { fence, turned, type Spot, type Thing } from '../thing'
import { ORIGIN } from './places'

export const BASINS: Spot[] = [[-32.9, -25.3], [-32.9, 24.6]]
/** From the middle to the middle of a side of the rim, how thick and how high it is; how high the water lies. */
const RIM = { r: 1.7, thick: 0.3, high: 0.5 }, WATER = 0.25, BOWL = { r: 0.86, high: 1.72 }
const STONE = paint([0.5, 0.42, 0.315], 'stone', { rough: 0.75 }), WARM = paint([0.56, 0.4, 0.28], 'stone', { rough: 0.6 }), POOL = paint([0.02, 0.036, 0.03], 'water', { rough: 0.08 })

const eight = (r: number, v: number): P3[] => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2, d = r / Math.cos(Math.PI / 8); return [Math.cos(a) * d, v, -Math.sin(a) * d] })
function basin(s: Shape) {
  const { r, thick, high } = RIM, t = thick / 2, form: [number, number][] = [[r + t, -0.2], [r + t, high - 0.13], [r + t + 0.05, high - 0.1], [r + t + 0.05, high - 0.02], [r + t + 0.02, high], [r - t - 0.02, high], [r - t - 0.05, high - 0.02], [r - t - 0.05, high - 0.08], [r - t, high - 0.12], [r - t, 0]]
  for (let i = 0; i + 1 < form.length; i++) { const a = eight(...form[i]), b = eight(...form[i + 1]); for (let k = 0; k < 8; k++) { const j = (k + 1) % 8; s.flat([a[k], a[j], b[j], b[k]], STONE) } }
}
function bowl(s: Shape) {
  for (const [h, v0, v1] of [[0.42, 0, 0.42], [0.34, 0.42, 0.52]]) s.box(-h, v0, -h, h, v1, h, WARM, 'b')
  s.box(-0.27, 0.52, -0.27, 0.27, 0.66, 0.27, WARM, 'b')
  s.lathe([[0.25, 0.66], [0.25, 0.71], [0.2, 0.74], [0.17, 0.78]], 24, WARM)
  // The baluster: ribs that swell and draw in again.
  const ribs = (r: number, v: number, out: number): P3[] => Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2, d = r + out * Math.abs(Math.sin((i / 4) * Math.PI)); return [Math.cos(a) * d, v, -Math.sin(a) * d] })
  s.skin([ribs(0.15, 0.78, 0), ribs(0.18, 0.86, 0.02), ribs(0.185, 0.96, 0.022), ribs(0.15, 1.1, 0.016), ribs(0.115, 1.24, 0.01), ribs(0.11, 1.32, 0)], WARM)
  s.lathe([[0.11, 1.32], [0.15, 1.35], [0.15, 1.39], [0.12, 1.42], [0.2, 1.46], [0.42, 1.51], [0.66, 1.59], [0.8, 1.67], [BOWL.r, BOWL.high], [BOWL.r + 0.02, BOWL.high + 0.03], [BOWL.r, BOWL.high + 0.055], [0.8, BOWL.high + 0.05], [0.74, 1.71], [0.6, 1.66]], 44, WARM)
  s.lathe([[0.79, BOWL.high + 0.02], [0, BOWL.high + 0.02]], 40, POOL).lathe([[0.13, 1.68], [0.13, 1.78], [0.09, 1.82], [0.08, 1.92], [0.12, 1.98], [0.1, 2.04], [0.03, 2.07]], 16, WARM)
}

export const basins: Thing = {
  name: 'small fountains', holes: [], lamps: [],
  posts: BASINS.flatMap(([u, w]) => fence(eight(RIM.r, 0).map(([a, , b]) => turned(ORIGIN, u + a, w + b)), 0.3, true)),
  room: BASINS.map(([u, w]) => { const [x, z] = turned(ORIGIN, u, w); return { x, z, r: 2.6 } }),
  build(s, ground) { for (const [u, w] of BASINS) { const [x, z] = turned(ORIGIN, u, w); s.stand(x, ground(x, z), z, ORIGIN.turn); basin(s); bowl(s) } s.stand(0, 0, 0) },
  jets: (ground) => BASINS.map(([u, w]) => {
    const [x, z] = turned(ORIGIN, u, w), y = ground(x, z), top: [number, number, number] = [x, y + 2.07, z]
    const jets: Jet[] = [{ a: top, b: [x + 0.1, y + BOWL.high + 0.03, z], top: 0.62, share: 0.8 }, { a: top, b: [x - 0.05, y + BOWL.high + 0.03, z + 0.09], top: 0.5, share: 0.6 }]
    // The bowl runs over here and there.
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + Math.sin(i * 5.1) * 0.12, c = Math.cos(a), d = Math.sin(a), r = BOWL.r + 0.02; jets.push(fall([x + c * r, y + BOWL.high + 0.02, z + d * r], [x + c * (r + 0.1), y + WATER, z + d * (r + 0.1)], 0.12 + 0.2 * Math.abs(Math.sin(i * 3.7)), true)) }
    return { x, z, jets }
  }),
}
