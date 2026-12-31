/** Old vines on hoops of iron in the yard behind the pavilion: one walks under them; in autumn their leaves are red. */
import { small } from '../../core/small'
import { paint, type P3, type Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { at, ORIGIN } from './places'
import { AFAR, fine, IRON } from './plan'

/** Rows of them: along the yard from w to w, the middle and half the width of the walk under them. */
const ROWS = [{ from: -74, to: -9.5, u: 158.3 }, { from: 6, to: 45, u: 158.6 }] as const, HALF = 1.55, SPRING = 1.55, STEP = 2.6
const LEAVES = [[0.3, 0.035, 0.02], [0.36, 0.075, 0.025], [0.22, 0.02, 0.02], [0.42, 0.17, 0.035], [0.2, 0.16, 0.035], [0.32, 0.05, 0.03]].map((tone) => paint(tone, 'plain', { rough: 0.72 })), WOOD = paint([0.075, 0.052, 0.036], 'plain', { rough: 0.95 })
const hoops = ROWS.flatMap(({ from, to, u }) => { const n = Math.round((to - from) / STEP); return Array.from({ length: n + 1 }, (_, i): Spot => [u, from + ((to - from) * i) / n]) })

/** A number from 0 to 1, always the same for the same leaf. */
const chance = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
/** One leaf of a vine about a place, looking out along `way`, turned and tilted by chance. */
function one(s: Shape, [x, y, z]: P3, way: P3, i: number) {
  const r = (small ? 0.085 : 0.075) + chance(i, 1) * 0.05, tilt = (k: number) => (chance(i, k) - 0.5) * 1.3, n = [way[0] + tilt(2), way[1] + tilt(3), way[2] + tilt(4)], a = chance(i, 5) * Math.PI * 2
  // Two ways that lie in the leaf.
  const l = Math.hypot(n[0], n[1], n[2]), m = n.map((v) => v / l), p = Math.abs(m[1]) < 0.8 ? [m[2], 0, -m[0]] : [0, -m[2], m[1]], q = Math.hypot(p[0], p[1], p[2]), e = p.map((v) => v / q), f = [m[1] * e[2] - m[2] * e[1], m[2] * e[0] - m[0] * e[2], m[0] * e[1] - m[1] * e[0]]
  const at = (t: number, d: number): P3 => { const c = Math.cos(a + t) * d * r, b = Math.sin(a + t) * d * r; return [x + e[0] * c + f[0] * b, y + e[1] * c + f[1] * b, z + e[2] * c + f[2] * b] }, what = LEAVES[Math.floor(chance(i, 6) * 3 + chance(Math.floor(i / 160), 7) * 3.99) % LEAVES.length]
  if (small) { s.flat([[0, 1.15], [1.25, 0.78], [2.5, 0.85], [3.78, 0.85], [5.03, 0.78]].map(([t, d]) => at(t, d)), what); return }
  // Three lobes that meet at the stalk.
  for (const [t, d, wide] of [[0, 1.25, 0.5], [1.15, 1, 0.52], [-1.15, 1, 0.52]] as const) s.flat([at(Math.PI, 0.35), at(t - wide, d * 0.62), at(t, d), at(t + wide, d * 0.62)], what)
}

export const vines: Thing = {
  name: 'vines of the botanical garden', until: AFAR, holes: [], lamps: [], room: hoops.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 1.4 } }),
  posts: hoops.flatMap(([u, w]) => [-1, 1].map((e) => { const [x, z] = at(u + e * HALF, w); return { x, z, r: 0.16 } })),
  build(s, ground) {
    const n = fine(10), form = (t: number): Spot => [Math.cos(t) * HALF, SPRING + Math.sin(t) * (HALF * 0.72)]
    for (const { from, to, u } of ROWS) {
      const mine = hoops.filter(([a, w]) => a === u && w >= from - 0.1 && w <= to + 0.1), foot = mine.map(([a, w]) => ground(...at(a, w)))
      mine.forEach(([a, w], i) => { const [x, z] = at(a, w); s.stand(x, foot[i], z, ORIGIN.turn); s.tube([[HALF, -0.4, 0], ...Array.from({ length: n + 1 }, (_, k): P3 => { const [p, v] = form((k / n) * Math.PI); return [p, v, 0] }), [-HALF, -0.4, 0]], 0.026, IRON, small ? 4 : 5) })
      // Wires from hoop to hoop.
      s.stand(0, 0, 0); for (const t of [0.02, 0.2, 0.36, 0.5, 0.64, 0.8, 0.98]) { const [p, v] = form(t * Math.PI); for (let i = 0; i + 1 < mine.length; i++) { const [a, b] = [at(u + p, mine[i][1]), at(u + p, mine[i + 1][1])]; s.bar([a[0], foot[i] + v, a[1]], [b[0], foot[i + 1] + v, b[1]], 0.012, 0.012, IRON) } }
    }
    // Up most legs climbs an old stem; its leaves hang about it and lie on the wires, thicker here and thinner there.
    hoops.forEach(([u, w], i) => {
      const [x, z] = at(u, w), y = ground(x, z); s.stand(x, y, z, ORIGIN.turn)
      for (const e of [-1, 1]) {
        if ((i * 3 + e + 1) % 5 < 2) continue
        const line = Array.from({ length: 8 }, (_, k): P3 => { const v = k * 0.3 - 0.1, [p, h] = v < SPRING ? [HALF, v] : form((v - SPRING) * 0.62), a = k * 1.9 + i; return [e * (p + 0.02) + Math.cos(a) * 0.045, h, Math.sin(a) * 0.055] })
        s.tube(line, [0.05, 0.042, 0.036, 0.033, 0.028, 0.024, 0.018, 0.01], WOOD, small ? 4 : 6)
        const many = small ? 14 : 58; for (let k = 0; k < many; k++) { const j = i * 640 + (e + 1) * 160 + k, t = 0.3 + 0.7 * Math.sqrt(chance(j, 8)), at = line[Math.floor(t * 6.99)], a = chance(j, 9) * Math.PI * 2, d = 0.06 + chance(j, 10) * 0.2 * t; one(s, [at[0] + Math.cos(a) * d, at[1] + chance(j, 11) * 0.3, at[2] + Math.sin(a) * d], [Math.cos(a), 0.35, Math.sin(a)], j) }
      }
      if (i === hoops.length - 1 || hoops[i + 1][0] !== u) return
      const next = hoops[i + 1], rise = ground(...at(...next)) - y, long = next[1] - w, many = small ? 40 : 260
      for (let k = 0; k < many; k++) {
        const j = i * 640 + 400 + k, a = (0.1 + 0.8 * chance(j, 12)) * Math.PI, b = chance(j, 13), thick = Math.sin((w + b * long) * 1.9 + Math.cos(a) * 2.4) + Math.sin((w + b * long) * 0.83 - a * 2.1 + 1); if (thick < chance(j, 14) * 1.6 - 1) continue
        const [p, v] = form(a), hang = chance(j, 15) ** 3 * 0.35; one(s, [p, v + rise * b + 0.05 - hang, b * long], [Math.cos(a) * 0.8, 0.9, 0], j)
      }
    })
    s.stand(0, 0, 0)
  },
}
