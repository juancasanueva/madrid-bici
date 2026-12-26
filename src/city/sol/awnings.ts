/** White cloths high over the benches, drawn tight between masts of steel, each a little higher or lower than the next. */
import { paint, unit, type P3, type Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { AWNINGS } from './places'

const CLOTH = paint([0.74, 0.72, 0.68], 'cloth', { rough: 0.85 }), HEM = paint([0.62, 0.6, 0.565], 'cloth', { rough: 0.8 }), STEEL = paint([0.5, 0.5, 0.49], 'plain', { rough: 0.34, metal: 0.85 }), WIRE = paint([0.3, 0.3, 0.3], 'plain', { rough: 0.35, metal: 0.8 }), PLATE = paint([0.2, 0.2, 0.2], 'plain', { rough: 0.5, metal: 0.6 })
const MAST = 5.75, R = 0.062

/** A place so far along a line, 0 to 1. */
function along(line: Spot[], t: number): Spot {
  const long = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1])), all = long.reduce((a, b) => a + b)
  let left = Math.min(Math.max(t, 0), 1) * all
  for (let i = 0; i < long.length; i++) { if (left <= long[i] || i === long.length - 1) { const k = left / long[i], [a, b] = [line[i], line[i + 1]]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] } left -= long[i] }
  return line[0]
}
/** The cloths of an awning: four corners each, over the ground, one side and then the other. */
const cloths = ({ left, right, cloths: n }: (typeof AWNINGS)[number], kind: number) => Array.from({ length: n }, (_, i) => {
  const a = (i + 0.03) / n, b = (i + 0.97) / n, lift = [0, 0.55, 0.15, 0.6][(i + kind) % 4], tilt = i % 2 ? 0.34 : -0.3
  return [[along(left, a), 4.7 + lift], [along(left, b), 4.7 + lift + tilt], [along(right, b), 4.7 + lift + 0.1], [along(right, a), 4.7 + lift - tilt * 0.7]] as [Spot, number][]
})
/** Where the masts stand: at the ends and between every two cloths. */
export const masts = AWNINGS.flatMap(({ left, right, cloths: n }) => [left, right].flatMap((line) => Array.from({ length: n + 1 }, (_, i) => along(line, i / n))))

export const awnings: Thing = {
  name: 'awnings',
  holes: [],
  posts: masts.map(([x, z]) => ({ x, z, r: 0.16 })),
  room: masts.map(([x, z]) => ({ x, z, r: 0.5 })),
  lamps: [],
  build(s: Shape, ground) {
    s.stand(0, 0, 0)
    for (const [x, z] of masts) {
      const y = ground(x, z)
      s.lathe([[0.17, y - 0.05], [0.17, y + 0.02], [0.075, y + 0.03]], 12, PLATE, x, z).lathe([[0.078, y + 0.02], [0.074, y + 1.2], [R, y + MAST - 0.1], [R, y + MAST], [0, y + MAST + 0.03]], 10, STEEL, x, z)
    }
    AWNINGS.forEach((awning, kind) => {
      for (const quad of cloths(awning, kind)) {
        const p = quad.map(([[x, z], h]): P3 => [x, ground(x, z) + h, z]), n = 12, mid = [0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k] + p[3][k]) / 4)
        // The edges are drawn in between the corners; the middle hangs by a hand.
        const at = (i: number, j: number): P3 => {
          const u = i / n, v = j / n, w = [(1 - u) * (1 - v), u * (1 - v), u * v, (1 - u) * v], q = [0, 1, 2].map((k) => w.reduce((sum, one, m) => sum + one * p[m][k], 0))
          const in_ = 0.075 * (4 * u * (1 - u) * Math.abs(2 * v - 1) ** 3 + 4 * v * (1 - v) * Math.abs(2 * u - 1) ** 3)
          return [q[0] + (mid[0] - q[0]) * in_, q[1] - 0.16 * 16 * u * (1 - u) * v * (1 - v), q[2] + (mid[2] - q[2]) * in_]
        }
        // Looks up from above whichever way the corners run.
        const up = (p[1][2] - p[0][2]) * (p[3][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[3][2] - p[0][2]) > 0
        s.sheet(Array.from({ length: n + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => (up ? at(i, j) : at(n - i, j)))), CLOTH)
        for (const edge of [(k: number) => at(k, 0), (k: number) => at(k, n), (k: number) => at(0, k), (k: number) => at(n, k)]) s.tube(Array.from({ length: n + 1 }, (_, k) => edge(k)), 0.02, HEM, 5)
        // A turnbuckle and a wire from every corner to the nearest mast.
        for (const c of p) {
          const near = masts.reduce((a, b) => (Math.hypot(a[0] - c[0], a[1] - c[2]) < Math.hypot(b[0] - c[0], b[1] - c[2]) ? a : b)), top: P3 = [near[0], Math.min(c[1] + 0.3, ground(...near) + MAST - 0.06), near[1]], way = unit([top[0] - c[0], top[1] - c[1], top[2] - c[2]])
          s.tube([c, top], 0.009, WIRE, 4).tube([c, [c[0] + way[0] * 0.16, c[1] + way[1] * 0.16, c[2] + way[2] * 0.16]], 0.022, STEEL, 6)
        }
      }
    })
  },
}
