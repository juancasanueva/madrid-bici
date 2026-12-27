/** The white hotel on the south-east side, 2017: a grid of white fins before dark glass, a dark storey drawn in, and a second box of fins that floats over it. */
import { small } from '../../../core/small'
import { lit } from '../../mayor/arcades'
import { moulding, pane, plain, type Wall } from '../../oriente/opera/plan'
import { paint, type Shape } from '../../shape'
import { turned, type Spot, type Thing } from '../../thing'
import { before, NIGHT, own, railing, street } from './plan'
import { lid } from '../mould'

/** From left to right as seen from the square. */
export const HULL: Spot[] = [[-751.2, -538.6], [-787.4, -511.6], [-771.3, -481.9], [-744.9, -498.1], [-749.5, -506.8], [-755.6, -514.3], [-761.6, -515.3], [-743.9, -528.6]]
export const FOOT = -6.2, GROUND = 5.2, DECK = 32.6, BOX = 36.4, TOP = 54.4
const [FRONT] = street(HULL, true)
/** The box on top, by its corners along the front and behind it. */
const UPPER = ([[4.4, -0.3], [41.6, -0.3], [41.6, -21], [21, -21], [21, -14.5], [4.4, -14.5]] as Spot[]).map(([u, w]) => turned({ x: FRONT.left[0], z: FRONT.left[1], turn: FRONT.turn }, u, w)), DRAWN = ([[6.2, -2.6], [39.8, -2.6], [39.8, -19.5], [22.5, -19.5], [22.5, -13], [6.2, -13]] as Spot[]).map(([u, w]) => turned({ x: FRONT.left[0], z: FRONT.left[1], turn: FRONT.turn }, u, w))
const FIN = lit(paint([0.6, 0.6, 0.585], 'plain', { rough: 0.55 })), PANEL = paint([0.27, 0.28, 0.28], 'plain', { rough: 0.6 }), COPPER = paint([0.2, 0.085, 0.05], 'plain', { rough: 0.45, metal: 0.25 }), DARK = paint([0.06, 0.063, 0.066], 'plain', { rough: 0.4 })

/** One wall of the grid from v0 to v1: windows and grey panels by turns, floor bands, and fins over all of it. */
function grid(s: Shape, wall: Wall, v0: number, v1: number, seed: number) {
  const { long } = wall, floors = Math.round((v1 - v0) / 3.05), h = (v1 - v0) / floors, bays = Math.max(1, Math.round(long / 2.8)), wide = long / bays, fins = small ? 3 : 6
  for (let j = 0; j < floors; j++) for (let i = 0; i < bays; i++) {
    const a = i * wide, v = v0 + j * h, left = (i * 7 + j * 3) % 5 < 2, x = left ? a : a + wide * 0.5
    pane(s, [x, x + wide * 0.5, v + 0.25, v + h - 0.1], -0.3, own(seed + i, j)); s.flat([[left ? a + wide * 0.5 : a, v, -0.29], [left ? a + wide : a + wide * 0.5, v, -0.29], [left ? a + wide : a + wide * 0.5, v + h, -0.29], [left ? a + wide * 0.5 : a, v + h, -0.29]], PANEL).flat([[x, v, -0.29], [x + wide * 0.5, v, -0.29], [x + wide * 0.5, v + 0.25, -0.29], [x, v + 0.25, -0.29]], PANEL)
  }
  for (let j = 0; j <= floors; j++) { const v = v0 + j * h; s.box(0, v - 0.09, -0.3, long, v + 0.09, 0.02, FIN, 'k') }
  for (let i = 0; i <= bays * fins; i++) { const u = (i * long) / (bays * fins), k = i % fins ? 0.045 : 0.1; s.box(Math.max(u - k, 0), v0, -0.3, Math.min(u + k, long), v1, 0.12, FIN, 'ktb') }
}

export const hotel: Thing = {
  name: 'white hotel', holes: [], lamps: [], room: [], posts: [],
  build(s) {
    const y = FOOT, all = street(HULL, true)
    all.forEach((wall, i) => {
      before(s, wall, y)
      if (i < 4 || i === 7) {
        grid(s, wall, GROUND, DECK, i * 100)
        // The ground storey: glass drawn in behind white posts, a strip of copper over the door.
        const n = Math.max(1, Math.round(wall.long / 4))
        for (let k = 0; k < n; k++) { const a = (wall.long * k) / n, b = (wall.long * (k + 1)) / n; pane(s, [a + 0.2, b - 0.2, 0.2, 3.9], -0.9, k % 3 ? 0.789 : 0.7); s.box(b - 0.2, -3, -0.92, b + 0.2, GROUND, -0.5, i ? FIN : COPPER, 'ktb') }
        s.box(0, -3, -0.94, wall.long, 0.2, -0.7, DARK, 'kb').flat([[0, 3.9, -0.9], [wall.long, 3.9, -0.9], [wall.long, GROUND, -0.9], [0, GROUND, -0.9]], i ? DARK : COPPER).flat([[0, GROUND, -0.95], [wall.long, GROUND, -0.95], [wall.long, GROUND, 0], [0, GROUND, 0]], FIN)
      } else plain(s, 0, wall.long, -3, DECK, [], PANEL)
      moulding(s, 0, wall.long, [[0.12, DECK - 0.1], [0.14, DECK + 1], [-0.12, DECK + 1], [-0.14, DECK]], FIN, wall.l, wall.r, '')
    })
    s.stand(0, y, 0); lid(s, HULL, DECK + 0.02, PANEL)
    // The storey between the two boxes.
    street(DRAWN, true).forEach((wall, i) => { before(s, wall, y); const n = Math.round(wall.long / 2.4); for (let k = 0; k < n; k++) pane(s, [(wall.long * k) / n + 0.05, (wall.long * (k + 1)) / n - 0.05, DECK, BOX], 0, own(i * 30 + k, 5)); s.flat([[0, DECK, -0.02], [wall.long, DECK, -0.02], [wall.long, BOX, -0.02], [0, BOX, -0.02]], NIGHT) })
    s.stand(0, y, 0); lid(s, UPPER, BOX, DARK, true); lid(s, UPPER, TOP, PANEL)
    street(UPPER, true).forEach((wall, i) => { before(s, wall, y); grid(s, wall, BOX, TOP, 700 + i * 60) })
    before(s, all[0], y); railing(s, [[0.3, -0.2], [all[0].long - 0.3, -0.2]], DECK + 1, 0.3, 1.2)
    s.stand(0, 0, 0)
  },
}
