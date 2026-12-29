/** The twin towers across the square: bronze glass between long ribs, hung from a head of green metal, over a low dark hall. */
import { small } from '../../core/small'
import { lid, oblong, run } from '../espana/mould'
import { glassy } from '../espana/houses/plan'
import { paint, type Shape } from '../shape'
import { divided, type Spot, type Thing } from '../thing'
import { HALL, PLATES, TOWERS } from './places'

const BRONZE = paint([0.36, 0.17, 0.07], 'plain', { rough: 0.1, metal: 0.86 }), LINE = paint([0.03, 0.017, 0.01], 'plain', { rough: 0.5, metal: 0.4 }), RIB = paint([0.36, 0.3, 0.235], 'plain', { rough: 0.6 }), ROOM = paint([0.4, 0.2, 0.07], 'lamp', { glow: 0.36 })
const GREEN = paint([0.2, 0.35, 0.265], 'plain', { rough: 0.55, metal: 0.15 }), SEAM = paint([0.13, 0.24, 0.18], 'plain', { rough: 0.6, metal: 0.15 }), BAND = paint([0.12, 0.1, 0.088], 'stone', { rough: 0.6 }), DARK = paint([0.02, 0.018, 0.017], 'plain', { rough: 0.6 })
/** How high the glass begins and ends, the green head over it, the block on both heads and the two horns. */
export const GLASS = { from: 11.4, to: 101.5 }, CAP = { from: 104.6, to: 109.4 }, PLUG = 120.6, HORN = 127.5
const FLOOR = 3.35
const chance = (i: number, j: number) => { const k = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return k - Math.floor(k) }

/** An outline with round corners. */
function rounded(u0: number, u1: number, w0: number, w1: number, r: number, n = small ? 3 : 7): Spot[] {
  const bend = (u: number, w: number, from: number): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const a = from + ((i / n) * Math.PI) / 2; return [u + Math.cos(a) * r, w + Math.sin(a) * r] })
  return [...bend(u1 - r, w0 + r, -Math.PI / 2), ...bend(u1 - r, w1 - r, 0), ...bend(u0 + r, w1 - r, Math.PI / 2), ...bend(u0 + r, w0 + r, Math.PI)].reverse()
}

function tower(s: Shape, [u0, w0, u1, w1]: (typeof PLATES)[number], seed: number) {
  const { from, to } = GLASS, top = CAP.from + 0.6, line = oblong(u0, u1, w0, w1), turn = s.turn, [x, y, z] = s.place([0, 0, 0])
  run(s, line, [[-2, 8], [-2, from]], DARK); lid(s, line, from, LINE, true); run(s, line, [[0, from], [0, to]], BRONZE); run(s, line, [[-0.9, to], [-0.9, top]], DARK); lid(s, line, to, LINE)
  // Each side in turn, its left end first.
  const sides: [Spot, number, number][] = [[[u0, w1], u1 - u0, 0], [[u1, w1], w1 - w0, -Math.PI / 2], [[u1, w0], u1 - u0, Math.PI], [[u0, w0], w1 - w0, Math.PI / 2]]
  sides.forEach(([[u, w], long, way], k) => {
    const c = Math.cos(turn), q = Math.sin(turn); s.stand(x + u * c - w * q, y, z + u * q + w * c, turn + way)
    const bays = Math.round(long / 2.4), bay = long / bays, floors = Math.round((to - from) / FLOOR), high = (to - from) / floors
    for (let i = 0; i <= bays; i++) s.box(i * bay - 0.13, from - 0.5, 0, i * bay + 0.13, top, 0.5, RIB, 'kt')
    for (let j = 1; j < floors; j += small ? 2 : 1) s.box(0, from + j * high - 0.11, 0, long, from + j * high + 0.11, 0.05, LINE, small ? 'klrtb' : 'klr')
    if (!small) for (let i = 0; i < bays; i++) s.box((i + 0.5) * bay - 0.035, from, 0, (i + 0.5) * bay + 0.035, to, 0.06, LINE, 'ktb')
    // Offices where somebody still sits at a lamp.
    for (let j = 0; j < floors; j++) for (let i = 0; i < bays * 2; i++) { if (chance(i + k * 31 + seed * 7, j + Math.floor(i / 3) * 5) < 0.955) continue; const a = (i * bay) / 2 + 0.16, v = from + j * high; s.flat([[a, v + 0.3, 0.02], [a + bay / 2 - 0.32, v + 0.3, 0.02], [a + bay / 2 - 0.32, v + high - 0.35, 0.02], [a, v + high - 0.35, 0.02]], ROOM) }
  })
  s.stand(x, y, z, turn)
  // The head: it swells out over the ribs, its edges worn round.
  const cap = rounded(u0 - 0.5, u1 + 0.5, w0 - 0.5, w1 + 0.5, 0.9)
  lid(s, cap, CAP.from, SEAM, true); run(s, cap, [[0, CAP.from], [2.6, CAP.from + 1.5], [2.9, CAP.from + 1.9], [3, CAP.from + 2.4], [3, CAP.to - 1.1], [2.8, CAP.to - 0.4], [2.3, CAP.to - 0.05], [1.8, CAP.to]], GREEN); lid(s, rounded(u0 - 2.3, u1 + 2.3, w0 - 2.3, w1 + 2.3, 2.7), CAP.to, GREEN)
  if (!small) for (const v of [CAP.from + 2.7, CAP.from + 3.1, CAP.from + 3.5]) run(s, cap, [[3, v], [3.03, v + 0.02], [3.03, v + 0.08], [3, v + 0.1]], SEAM)
}

export const towers: Thing = {
  name: 'the twin towers of Colón', holes: [], posts: [], room: [], closed: true, lamps: [],
  build(s, ground) {
    const y = ground(TOWERS.x + 14, TOWERS.z + 18); s.stand(TOWERS.x, y, TOWERS.z, TOWERS.turn)
    // The hall: glass on the street, a heavy band of dark stone over it, a second row of windows under the roof.
    glassy(s, divided([...HALL, HALL[0]].map(([u, w]): Spot => [u * 0.965, w * 0.95]), 2.6), 0, 4.3, 0.31, LINE, [0.62])
    lid(s, HALL, 4.3, DARK, true); run(s, HALL, [[-1, 4.3], [0.2, 4.3], [0.5, 4.9], [0.5, 6], [0.2, 6.3], [-0.5, 6.35], [-0.5, 7.1], [0.3, 7.2], [0.6, 7.6], [0.6, 8.7], [0.4, 8.9], [-1, 8.9]], BAND); lid(s, HALL, 8.88, BAND)
    PLATES.forEach((p, i) => tower(s, p, i))
    // On both heads the ribbed block that ties them, and its two horns.
    const plug = (u: number, w: number, from: number, to: number, r: number) => {
      const line = rounded(-u, u, -w, w, r); run(s, line, [[0.5, from], [0.5, from + 0.5], [0, from + 0.7], [0, to - 0.4], [-0.25, to - 0.05], [-0.5, to]], GREEN); lid(s, rounded(-u + 0.5, u - 0.5, -w + 0.5, w - 0.5, r - 0.4), to, GREEN)
      for (let v = from + 1.2; v < to - 0.5; v += small ? 1.2 : 0.6) run(s, line, [[0, v], [0.05, v + 0.03], [0.05, v + 0.12], [0, v + 0.15]], SEAM)
    }
    plug(9.4, 5.2, CAP.to - 0.6, 114.4, 2.4); plug(6.8, 3.6, 114.3, PLUG, 2.2)
    for (const u of [-5, 5]) s.lathe([[1.25, PLUG - 0.4], [1.25, PLUG + 1.2], [1.1, PLUG + 1.4], [1.1, HORN - 1.4], [0.9, HORN - 0.5], [0.5, HORN - 0.05], [0, HORN]], small ? 10 : 18, GREEN, u, 0)
    s.lathe([[0.06, HORN - 0.1], [0.03, HORN + 3.4]], 4, LINE, 5, 0); s.stand(0, 0, 0)
  },
}
