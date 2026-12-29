/** The oval pool about the monument: its kerb of granite, and four small fountains that play in it. */
import { small } from '../../core/small'
import { grown, run } from '../espana/mould'
import type { Fountain, Jet } from '../jets'
import { paint, Shape } from '../shape'
import { fence, turned, type Spot, type Thing } from '../thing'
import { carved, monument, outline, statues } from './monument'
import { ISLAND, OVAL, RIM, RISE, STREET } from './places'

const KERB = paint([0.36, 0.355, 0.34], 'stone', { rough: 0.7 }), LEAD = paint([0.05, 0.055, 0.052], 'plain', { rough: 0.5, metal: 0.5 })
/** Where the water begins, and how high its kerb stands over the walk about it. */
export const EDGE_ = grown(OVAL, -RIM), LIP = 0.42
/** The fountains, each to the right of the monument and before it. */
export const PLAYS: Spot[] = [[-9.6, -9.6], [9.6, -9.6], [-9.6, 9.6], [9.6, 9.6]].map(([u, w]): Spot => [u * 0.86, w * 1.04])
const WHITE: [number, number, number] = [1, 0.9, 0.74], WATER = STREET + RISE

export const basin: Thing = {
  name: 'Columbus over his pool', holes: [], posts: fence(grown(EDGE_, 0.3), 0.4, true), shut: [EDGE_],
  room: OVAL.map(([x, z]) => ({ x, z, r: 1.6 })),
  // One at each corner of the steps, white on the stone; and in the water under every fountain.
  lamps: [
    ...outline(5.6).map(([x, z]) => ({ x, z, high: 1.6, power: 0.42, reach: 12, tone: WHITE })), ...outline(2.6).map(([x, z]) => ({ x, z, high: 9, power: 0.3, reach: 11, tone: WHITE })),
    ...PLAYS.map(([u, w]) => { const [x, z] = turned(ISLAND, u, w); return { x, z, high: 0.7, power: 0.45, reach: 6, tone: [0.8, 0.9, 1] as [number, number, number] } }),
  ],
  build(s) {
    s.stand(0, 0, 0); run(s, EDGE_, [[0.62, STREET - 0.2], [0.62, STREET + LIP - 0.05], [0.57, STREET + LIP], [0.05, STREET + LIP], [0, STREET + LIP - 0.05], [0, STREET - 0.3]], KERB)
    monument(s)
    for (const [u, w] of PLAYS) { const [x, z] = turned(ISLAND, u, w); s.stand(x, WATER, z).lathe([[0.32, -0.3], [0.32, 0.03], [0.26, 0.07], [0.1, 0.08], [0.07, 0.2], [0, 0.2]], small ? 8 : 14, LEAD) }
    s.stand(0, 0, 0)
  },
  figures: () => { if (!carved.list.length) monument(new Shape()); return statues() },
  jets: (): Fountain[] => PLAYS.map(([u, w], i) => {
    const [x, z] = turned(ISLAND, u, w), n = small ? 5 : 8, y = WATER + 0.16
    return { x, z, jets: [{ a: [x, y, z], b: [x + 0.12, WATER, z + 0.1], top: 2.3, share: 0.7 }, ...Array.from({ length: n }, (_, k): Jet => { const a = ((k + i * 0.3) / n) * Math.PI * 2; return { a: [x + Math.cos(a) * 0.12, y, z + Math.sin(a) * 0.12], b: [x + Math.cos(a) * 1.35, WATER, z + Math.sin(a) * 1.35], top: 1.05, share: 0.3, fine: true } })] }
  }),
}
