/** The square before CaixaForum: benches like boxes of steel, open at both ends, and the low wall of pale stone that keeps feet from the garden. */
import { row } from '../oriente/seating'
import type { P3, Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { before, garden, LONG } from './garden'
import { KERBSTONE, RUST, STEELS } from './plan'

/** Where the benches stand, on the map, and how they are turned. */
export const BENCHES = [[800, 797.2, 0.12], [781.4, 803.4, 1.3], [787.1, 804.8, 0.2], [790.9, 805.6, 0.2], [794.7, 806.5, 0.24], [801.6, 802.2, 1.45], [798.6, 791.8, -0.2]].map(([x, z, turn]) => ({ x, z, turn }))
const SEAT = 0.45, WIDE = 2.3, DEEP = 0.62
/** The low wall before the garden: from where to where along it, how far before the house. */
export const SILL = { from: 5.2, to: LONG - 0.2, w: 1.55, thick: 0.34 } as const
const foot = (): Spot[] => [before(0, 0.62), before(SILL.from, 0.62), before(SILL.from, SILL.w + SILL.thick), before(SILL.to, SILL.w + SILL.thick), before(LONG + 0.1, 0.2)]

export const square: Thing = {
  name: 'garden of CaixaForum', holes: [], lamps: [],
  posts: [...fence(foot(), 0.3), ...BENCHES.flatMap(({ x, z, turn }) => [-0.8, 0, 0.8].map((u) => ({ x: x + Math.cos(turn) * u, z: z + Math.sin(turn) * u, r: 0.42 })))],
  shut: [[before(0, 0), before(0, 0.9), before(SILL.from, 0.9), before(SILL.from, 2), before(LONG, 2), before(LONG, 0)]],
  room: [...Array.from({ length: 11 }, (_, i) => { const [x, z] = before(i * 1.9, 1); return { x, z, r: 1.6 } }), ...BENCHES.map(({ x, z }) => ({ x, z, r: 1.7 }))],
  seats: (ground) => BENCHES.flatMap((b) => row(ground, 0, 0, 0, WIDE, SEAT, { back: 0.12, both: true, step: 0.75, from: b })),
  build(s: Shape, ground) {
    for (const { x, z, turn } of BENCHES) {
      s.stand(x, ground(x, z), z, turn); const [a, b, t] = [WIDE / 2, DEEP / 2, 0.035]
      s.box(-a, SEAT - t, -b, a, SEAT, b, STEELS[2]).box(-a, 0, -b, a, t, b, STEELS[1]).box(-a, t, b - t, a, SEAT - t, b, STEELS[1], 'tb').box(-a, t, -b, a, SEAT - t, -b + t, STEELS[1], 'tb')
    }
    // Level on top while the pavement falls away to the Paseo; behind it earth, as high as a hand.
    s.stand(0, 0, 0); const n = 8, high = ground(...before(SILL.from, SILL.w)) + 0.42, put = (i: number, w: number, y: number): P3 => { const [x, z] = before(SILL.from + ((SILL.to - SILL.from) * i) / n, w); return [x, y, z] }, { w, thick } = SILL
    for (let i = 0; i < n; i++) {
      const low = [i, i + 1].map((k) => { const [x, , z] = put(k, w + thick, 0); return ground(x, z) - 0.06 })
      s.flat([put(i, w + thick, low[0]), put(i + 1, w + thick, low[1]), put(i + 1, w + thick, high), put(i, w + thick, high)], KERBSTONE)
      s.flat([put(i, w + thick, high), put(i + 1, w + thick, high), put(i + 1, w, high), put(i, w, high)], KERBSTONE)
      s.flat([put(i, w, high - 0.14), put(i + 1, w, high - 0.14), put(i + 1, 0, high - 0.05), put(i, 0, high - 0.05)], RUST[0])
    }
    for (const [i, e] of [[0, -1], [n, 1]]) { const y = ground(...before(e < 0 ? SILL.from : SILL.to, w)) - 0.06, q = [put(i, 0, y), put(i, w + thick, y), put(i, w + thick, high), put(i, 0, high)]; s.flat(e < 0 ? q : q.reverse(), KERBSTONE) }
  },
  leafy: garden,
}
