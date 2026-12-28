/** The round towers at the corners of the hotel: three windows about each storey, balconies all round, a shield over the cornice that swings up to it, a bell of slate with a crown of lead. */
import { small } from '../../../core/small'
import { dragged } from '../../cibeles/masonry'
import { eye, NIGHT, opened, own, SASH } from '../../espana/houses/plan'
import { balusters, moulding, plain } from '../../oriente/opera/plan'
import type { P3, Shape } from '../../shape'
import type { Spot } from '../../thing'
import type { Round } from '../../wound'
import { arched, console_, storeys } from './fronts'
import { carve, EAVES, FLOOR, LEAD, PALE, raise, RAIL, ROOF, SLAB, SLATE, TIP, TOWER, WHITE } from './plan'

const { r: R, reach, axis } = TOWER, AXES = [-axis, 0, axis], HALF = 0.6
/** Its balconies lie a little lower than those of the long fronts. */
const UPPER = 19.85, DRUM = 21.3
/** Height of the cornice over a place on the round wall: it swings up to the shield. */
const swing: Spot[] = [[-Math.PI * R, ROOF], [-3.3, ROOF], [-2.75, ROOF + 0.06], [-2.2, ROOF + 0.28], [-1.75, ROOF + 0.7], [-1.35, ROOF + 1.25], [-1, ROOF + 1.6], [-0.62, ROOF + 1.78]]
const LINE: Spot[] = [...swing, ...swing.map(([u, v]): Spot => [-u, v]).reverse()]
const BELL: [number, number][] = [[2.98, 24.1], [2.96, 24.9], [2.86, 25.8], [2.68, 26.7], [2.4, 27.6], [2.02, 28.4], [1.62, 29.05], [1.36, 29.4]]
const bell = (v: number) => { const i = Math.max(BELL.findIndex(([, y]) => y >= v), 1), [[a, p], [b, q]] = [BELL[i - 1], BELL[i]]; return a + ((b - a) * (v - p)) / (q - p) }

function slabs(s: Shape, v0: number, v1: number, from: number, to: number) { moulding(s, from, to, [[0, v0 - 0.04], [0.82, v0], [0.84, v0 + 0.12], [0.94, v0 + 0.2], [1, v0 + 0.38], [1, v1], [0, v1 + 0.01]], PALE, 0, 0, '') }
function posts(s: Shape, v: number, high: number) { for (let i = 0; i < 4; i++) { const step = (reach * 2) / 4, a = -reach + step * i; balusters(s, a + 0.1, a + step - 0.1, v, 0.82, high, PALE, small ? 0.45 : 0.27); s.box(a + step - 0.1, v, 0.66, a + step + 0.1, v + high - 0.02, 0.98, WHITE, 'b') } }

export function tower(s: Shape, m: Round, seed: number, awnings: boolean, ground: number) {
  const back = Math.PI * R
  raise(s, m, 'crown', (s) => {
    // The drum: small windows, a smooth band, the cornice.
    const holes = AXES.map((c) => [c - 0.62, c + 0.62, DRUM, DRUM + 1.05])
    plain(s, -reach, reach, UPPER, EAVES + 0.3, holes, WHITE, -0.12); plain(s, -back, -reach, UPPER, EAVES + 0.3, [], WHITE, -0.12); plain(s, reach, back, UPPER, EAVES + 0.3, [], WHITE, -0.12)
    holes.forEach((h, i) => { s.box(h[0], h[2], -0.4, h[1], h[3], -0.36, NIGHT, 'klrtb'); opened(s, h, 0.4, own(seed, i + 40), PALE, SASH, 2, []) })
    moulding(s, -back, back, [[-0.12, 22.42], [-0.02, 22.44], [0.04, 22.54], [-0.02, 22.62], [-0.06, 22.64]], PALE, 0, 0, '')
    for (let i = 0; i + 1 < LINE.length; i++) { const [a, b] = [LINE[i], LINE[i + 1]]; s.flat([[a[0], EAVES + 0.3, -0.12], [b[0], EAVES + 0.3, -0.12], [b[0], b[1], -0.12], [a[0], a[1], -0.12]], WHITE).flat([[b[0], EAVES, -0.5], [a[0], EAVES, -0.5], [a[0], a[1], -0.5], [b[0], b[1], -0.5]], WHITE) }
    dragged(s, LINE, [[-0.52, -0.12], [-0.5, 0.04], [-0.34, 0.1], [-0.24, 0.42], [-0.08, 0.5], [-0.04, 0.64], [0.02, 0.66], [0.06, -0.5]], PALE, false)
    // Scrolls down the edges of the visible round, and the shield.
    for (const e of [-1, 1]) carve(s, 'drop', e * 3.95, EAVES - 0.1, 0, 0.62)
    carve(s, 'cartouche', 0, 24.62, 0.3, 1.05); carve(s, 'escut', 0, 26.05, 0.12, 1.55)
    s.box(-0.72, 24.4, -0.5, 0.72, 26.9, 0.06, WHITE, 'b')
    slabs(s, UPPER, UPPER + 0.5, -reach, reach); posts(s, UPPER + 0.5, 0.82)
  })
  raise(s, m, 'body', (s) => {
    const edge = [-reach, -axis / 2, axis / 2, reach]
    AXES.forEach((c, i) => storeys(s, edge[i], edge[i + 1], c, HALF, seed * 10 + i))
    for (const u of [-axis * 1.5, -axis / 2, axis / 2, axis * 1.5]) console_(s, u, 0.78)
    slabs(s, SLAB - 0.12, FLOOR - 0.12, -reach, reach); posts(s, FLOOR - 0.12, RAIL - FLOOR + 0.12)
  })
  raise(s, m, 'foot', (s) => { const edge = [-reach, -axis / 2, axis / 2, reach]; AXES.forEach((c, i) => arched(s, edge[i], edge[i + 1], c, 0.92, awnings || i === 1 ? 'awning' : 'window', seed * 10 + i, ground)) })
  // The bell, its round lights, and the crown.
  const n = small ? 16 : 36
  s.stand(m.x, 0, m.z, m.turn).lathe([[3.7, ROOF - 0.12], [2.98, ROOF + 0.12]], n, LEAD).lathe(BELL, n, SLATE)
  s.lathe([[1.36, 29.36], [1.56, 29.42], [1.6, 29.56], [1.42, 29.66], [1.22, 29.72], [1.2, 30.2], [1.36, 30.28], [1.46, 30.42], [1.4, 30.54], [1.05, 30.66], [0.92, 30.95], [0.7, 31.2], [0.4, 31.36], [0.22, 31.42], [0.2, 31.58], [0.34, 31.7], [0.34, 31.86], [0.16, 32], [0.001, TIP]], small ? 10 : 20, LEAD)
  for (let i = 0; i < (small ? 6 : 14); i++) { const a = (i / (small ? 6 : 14)) * Math.PI * 2, at = (r: number, v: number): P3 => [Math.cos(a) * r, v, Math.sin(a) * r]; s.bar(at(1.24, 29.7), at(1.24, 30.24), 0.14, 0.1, LEAD, [Math.cos(a), 0, Math.sin(a)]) }
  for (const a of [-1.1, 1.1, 2.6]) { const v = 26.7; s.stand(m.x, 0, m.z, m.turn + a); eye(s, 0, v, bell(v) - 0.02, 0.3, 0.14, 0.16, LEAD, NIGHT) }
  s.stand(0, 0, 0)
}
