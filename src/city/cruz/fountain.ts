/** The fountain of Orpheus before the Palacio de Santa Cruz: a basin with eight sides, a tall pedestal with the shield of the town, garlands and niches, four thin jets, and on top the singer with his viol and his dog. */
import { small } from '../../core/small'
import { arched, cell } from '../almudena/body'
import { Carver } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { lid, run } from '../espana/mould'
import type { Jet } from '../jets'
import { framed } from '../oriente/opera/plan'
import type { Seat } from '../seats'
import { paint, Shape, type P3 } from '../shape'
import { cut, inside, octagon } from '../stand'
import { fence, turned, type Spot, type Thing } from '../thing'
import type { Axes } from '../villa/places'
import { ORFEO, PALACE, RIM } from './places'

type Ground = (x: number, z: number) => number
/** It stands a little askew to the palace, and looks at it. */
export const STAND: Axes = { ...ORFEO, turn: PALACE.turn + 0.28 }
/** How high the rim goes, and the water; the pedestal: its ledge with the garlands, the cornice over the niches, the top on which he stands. */
export const HIGH = { rim: 0.62, water: 0.42, ledge: [1.66, 2.02], cornice: 3.2, attic: 3.68, top: 4.36 } as const
/** Half as wide as the ledge is. */
const LEDGE = 0.735
const STONE = paint([0.47, 0.445, 0.395], 'stone', { rough: 0.78 }), RIMMED = paint([0.4, 0.385, 0.355], 'stone', { rough: 0.74 }), SHADE = paint([0.33, 0.31, 0.275], 'stone', { rough: 0.85, shade: 0.35 }), WATER = paint([0.02, 0.036, 0.028], 'water', { rough: 0.08 }), LEAD = paint([0.05, 0.055, 0.052], 'plain', { rough: 0.5, metal: 0.5 })
const carved = new Carver(), at = (u: number, w: number) => turned(STAND, u, w)
/** The square falls a little to the west: its foot lies as high as the middle of the ground about it, its step reaches down to the lowest. */
export const footing = (ground: Ground) => { let y = 0; for (let i = 0; i < 12; i++) y += ground(...at(Math.sin((i * Math.PI) / 6) * (RIM + 0.5), Math.cos((i * Math.PI) / 6) * (RIM + 0.5))) / 12; return y + 0.04 }

function build(s: Shape, ground: Ground) {
  const y = footing(ground), { on, sides } = inside(STAND, y), n = small ? 8 : 16; carved.list = []
  on(s, 0, 0); const rim = octagon(RIM), { ledge: [l0, l1], cornice, attic, top } = HIGH
  run(s, rim, [[0.5, -0.5], [0.5, 0.09], [0.47, 0.12], [0.03, 0.12], [0.02, 0.2], [0, 0.23], [0, 0.42], [0.04, 0.45], [0.09, 0.49], [0.1, 0.56], [0.06, HIGH.rim], [-0.3, HIGH.rim], [-0.35, 0.57], [-0.3, 0.5], [-0.28, 0.45], [-0.28, 0.1]], RIMMED); lid(s, octagon(RIM - 0.27), HIGH.water, WATER)
  // The lower stage swings out to its foot; over it the ledge with a spout at every corner.
  const foot = cut(0.33, 0.04); run(s, foot, [[0.2, 0.05], [0.2, 0.4], [0.12, 0.46], [0.09, 0.62], [0.05, 0.85], [0.02, 1.1], [0, 1.42], [0.05, 1.45], [0.06, 1.5], [0.16, 1.55], [0.3, 1.6], [0.385, l0]], STONE); run(s, cut(LEDGE, 0.05), [[-0.03, l0], [0, l0 + 0.03], [0, l0 + 0.09], [-0.05, l0 + 0.12], [-0.06, l1 - 0.08], [-0.02, l1 - 0.05], [-0.03, l1], [-0.3, l1 + 0.02]], STONE)
  sides(s, [0, 0], 0.35, () => { carved.put(s, 'escut', 0, 0.98, 0.02, 0.42) })
  sides(s, [0, 0], LEDGE - 0.05, () => {
    // Two garlands of leaves on every side, tied up in the middle and at the corners.
    for (const e of [-1, 1]) { const p = (t: number): P3 => [e * (0.03 + t * 0.62), l1 - 0.06 - 0.19 * Math.sin(t * Math.PI), 0.02 + 0.03 * Math.sin(t * Math.PI)], m = small ? 5 : 11; s.tube(Array.from({ length: m + 1 }, (_, i) => p(i / m)), Array.from({ length: m + 1 }, (_, i) => 0.026 + 0.034 * Math.sin((i / m) * Math.PI) + (i % 2) * 0.008), STONE, small ? 4 : 6) }
    s.lathe([[0, l1 - 0.12], [0.05, l1 - 0.09], [0.055, l1 - 0.04], [0, l1]], 6, STONE, 0, 0.03)
  })
  for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2, r = LEDGE * Math.SQRT2 - 0.07; on(s, Math.sin(a) * r, Math.cos(a) * r, a); s.lathe([[0, l0 + 0.06], [0.08, l0 + 0.09], [0.1, l0 + 0.17], [0.07, l0 + 0.25], [0, l0 + 0.28]], small ? 6 : 10, STONE).tube([[0, l0 + 0.16, 0.04], [0, l0 + 0.17, 0.2]], 0.018, LEAD, 5) }
  // The main stage: flat pillars in pairs, a niche with a round head on every side.
  sides(s, [0, 0], 0.485, () => {
    const h = 0.485, r = 0.195; cell(s, -h, h, l1 - 0.02, cornice - 0.2, 0, arched(0, r, 2.14, 2.6), 0.15, STONE, SHADE, n); quad(s, -r, r, 2.14, 2.6 + r, -0.15, SHADE)
    for (const e of [-1, 1]) for (const [a, b] of [[0.25, 0.345], [0.375, h + 0.02]]) { const [x, z] = e > 0 ? [a, b] : [-b, -a]; s.box(x, l1, 0, z, cornice - 0.24, 0.025, STONE, 'ktb').box(x - 0.012, l1, 0, z + 0.012, l1 + 0.09, 0.04, STONE, 'kb').box(x - 0.012, cornice - 0.32, 0, z + 0.012, cornice - 0.22, 0.04, STONE, 'k') }
  })
  on(s, 0, 0); run(s, cut(0.485, 0.002), [[0, cornice - 0.24], [0.035, cornice - 0.22], [0.035, cornice - 0.14], [0.06, cornice - 0.11], [0.12, cornice - 0.07], [0.13, cornice - 0.02], [0.13, cornice], [-0.04, cornice + 0.02]], STONE)
  run(s, cut(0.45, 0.002), [[0.02, cornice], [0.02, cornice + 0.05], [0, cornice + 0.07], [0, attic - 0.1], [0.03, attic - 0.08], [0.05, attic - 0.03], [0.05, attic], [-0.12, attic + 0.01]], STONE); if (!small) sides(s, [0, 0], 0.45, () => framed(s, [-0.26, 0.26, cornice + 0.17, attic - 0.19], 0, 0.05, 0.018, STONE))
  on(s, 0, 0); run(s, cut(0.3, 0.09), [[0.12, attic - 0.01], [0.12, attic + 0.07], [0.04, attic + 0.12], [0, attic + 0.2], [0.005, attic + 0.34], [0.05, attic + 0.46], [0.09, attic + 0.5], [0.1, attic + 0.58], [0.13, attic + 0.61], [0.13, top - 0.03], [0.09, top], [-0.05, top]], STONE); lid(s, cut(0.27, 0.08), top, STONE)
  on(s, 0, 0, Math.PI); carved.put(s, 'orfeo', 0, top - 0.01, 0); s.stand(0, 0, 0)
}

/** Where the four jets come down, metres from the middle. */
const FALLS = 1.62
export const fountain: Thing = {
  name: 'Fuente de Orfeo', holes: [], posts: fence(octagon(RIM + 0.12).map(([u, w]) => at(u, w)), 0.4, true), shut: [octagon(RIM - 0.2).map(([u, w]) => at(u, w))], room: [{ x: ORFEO.x, z: ORFEO.z, r: RIM + 1 }],
  lamps: [-1, 1].map((e) => { const [x, z] = at(e * 1.5, -0.9); return { x, z, high: 0.9, power: 0.3, reach: 6, tone: [1, 0.88, 0.68] } }),
  build,
  figures: (ground) => { if (!carved.list.length) build(new Shape(), ground); return carved.list.map((f) => ({ ...f, of: 'white', lit: false })) },
  // People rest on the rim, their backs to the water.
  seats: (ground) => { const y = footing(ground), list: Seat[] = []; for (const k of [0, 1, 3, 4, 6]) for (const e of k % 2 ? [0] : [-0.42, 0.34]) { const a = (k * Math.PI) / 4, [x, z] = at(Math.sin(a) * (RIM - 0.06) + Math.cos(a) * e, Math.cos(a) * (RIM - 0.06) - Math.sin(a) * e), [X, Z] = at(Math.sin(a) * 9, Math.cos(a) * 9); list.push({ x, z, high: y + HIGH.rim, look: Math.atan2(X - ORFEO.x, -(Z - ORFEO.z)), of: 'ledge', with: list, taken: null }) } return list },
  jets: (ground) => {
    const y = footing(ground), from = LEDGE * Math.SQRT2 + 0.13, v = HIGH.ledge[0] + 0.17
    return [{ x: ORFEO.x, z: ORFEO.z, jets: Array.from({ length: 4 }, (_, k): Jet => { const a = Math.PI / 4 + (k * Math.PI) / 2, p = (r: number, h: number): [number, number, number] => { const [x, z]: Spot = at(Math.sin(a) * r, Math.cos(a) * r); return [x, y + h, z] }; return { a: p(from, v), b: p(from + FALLS - 1.05, HIGH.water), top: (v - HIGH.water) / 4 + 0.05, share: 0.32 } }) }]
  },
}
