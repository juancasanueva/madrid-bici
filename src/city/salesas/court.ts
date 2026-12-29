/** The old convent of the Salesas beside its church, since 1870 the Palacio de Justicia, today the Tribunal Supremo: long walls with a base in grooved courses, rows of windows under hoods, a rail with vases about its flat roofs, courtyards behind them. */
import { ShapeUtils, Vector2 } from 'three/webgpu'
import { small } from '../../core/small'
import { low as bow } from '../cibeles/masonry'
import { along, quad } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { run, slab } from '../espana/mould'
import { plain, pane } from '../oriente/opera/plan'
import type { Figure } from '../oriente/figures'
import { paint, Shape } from '../shape'
import { turned, type Spot, type Thing } from '../thing'
import { walled } from '../villa'
import { portal } from './portal'
import { COURT, WALLS, YARDS } from './places'
import { BAND, bays, carve, carved, corner, CORNICE, courses, FOOT, niche, on, PALE, RAIL, ROWS, spread, STONE, TRIM, UPPER, wall } from './walls'

const DECK = paint([0.3, 0.29, 0.27], 'plain', { rough: 0.95 }), MAST = paint([0.42, 0.42, 0.42], 'plain', { rough: 0.45, metal: 0.4 })

/** How low its walls reach: under the pavement that lies lowest before each. */
const LOW = [-1.4, -1.5, -1.2, -1.2, -0.8, -0.8, -0.4, -0.4, 0.3, 0.3, 1.8, 3, 3.2, 3.4, 3.4, 3, 2.8, 3.2, 3.2, 2.6, 2.6, 0.3]
/** The wall to the Plaza de la Villa de París, and the middle of its entrance; the one to the Calle del Marqués de la Ensenada with a front of its own. */
export const NORTH = 12, EAST = 5, WEST = 21, ENTRY = 31.7, WIDE = 13.6
/** The fifth bay on the forecourt holds a niche. */
export const NICHE = { at: 50.9 - 21.34, half: 0.95, foot: 10.8, spring: 13.8 }

function outside(s: Shape) {
  WALLS.forEach((a, i) => {
    const l = wall(s, a, WALLS[(i + 1) % WALLS.length]), foot = LOW[i], lower = i < 8 && i !== EAST
    if (l < 6) { plain(s, 0, l, foot, BAND[0], [], STONE); plain(s, 0, l, BAND[0], CORNICE[0] + 0.1, [], PALE); s.box(0, BAND[0], 0, l, BAND[1], 0.14, TRIM, 'klr'); courses(s, 0, l, foot + 1.6, BAND[0] - 0.05, []); return }
    if (i === NORTH) { bays(s, 0, ENTRY - WIDE, spread(0, ENTRY - WIDE), foot, 110, false); bays(s, ENTRY + WIDE, l, spread(ENTRY + WIDE, l), foot, 140, false); portal(s, ENTRY, 4.2, WIDE, true); corner(s, 0, 0.7); corner(s, l - 0.7, l); return }
    if (i === EAST) { portal(s, l / 2, 0.2, l / 2, false); return }
    if (i === WEST) {
      // Beside the forecourt; its northern end stands against the church.
      const start = 10, at = Array.from({ length: 9 }, (_, k) => l - 3.34 - 4.5 * k).reverse(), c = NICHE.at, near = 2.2
      plain(s, 0, start, foot, CORNICE[0] + 0.1, [], PALE); bays(s, start, c - near, at.filter((u) => u < c - 1), foot, 210, true); bays(s, c + near, l, at.filter((u) => u > c + 1), foot, 230, true)
      plain(s, c - near, c + near, foot, BAND[0], [], STONE); s.box(c - near, BAND[0], 0, c + near, BAND[1], 0.14, TRIM, 'klr'); courses(s, c - near, c + near, foot + 1.6, BAND[0] - 0.05, []); quad(s, c - near, c + near, BAND[0], 10, 0, PALE)
      niche(s, c, near, NICHE.foot, NICHE.spring, NICHE.half); carve(s, 'virgin', c, NICHE.foot + 0.3, -0.3, 1.35); for (const e of [-1, 1]) { s.box(c + e * 1.5 - 0.3, 10.1, 0, c + e * 1.5 + 0.3, 13.9, 0.22, TRIM, 'kb').box(c + e * 1.5 - 0.36, 13.9, 0, c + e * 1.5 + 0.36, 14.2, 0.32, TRIM, 'k'); carve(s, 'vase', c + e * 1.75, 14.95, 0.05, 0.55) }
      s.box(c - 1.95, 10, 0, c + 1.95, 10.25, 0.4, TRIM, 'k').box(c - 1.95, 14.55, 0, c + 1.95, 14.85, 0.45, TRIM, 'k'); slab(s, bow(c, 14.85, 1.5, 0.7, small ? 5 : 11), 0, 0.35, TRIM, false, 'k'); corner(s, l - 0.9, l); return
    }
    bays(s, 0, l, spread(0, l), foot, 11 * i, lower); corner(s, 0, 0.8); corner(s, l - 0.8, l)
  })
}
/** Where its vases stand, on the corners of the wings. */
export const VASES: Spot[] = [[-35.2, -0.35], [39.65, -0.35], [39.3, -19], [39.5, -83.4], [39.5, -101.5], [15.4, -101.5], [14.7, -112], [-48.1, -111.9], [-48.1, -102.1], [-69, -101.4], [-26.4, -0.35], [22.4, -0.35]]
function crowned(s: Shape) {
  on(s, 0, 0); const [low, high] = CORNICE
  run(s, WALLS, [[0, low - 0.55], [0.06, low - 0.5], [0.08, low - 0.3], [0.02, low - 0.26], [0.02, low - 0.05], [0.12, low], [0.15, low + 0.2], [0.42, low + 0.36], [0.46, low + 0.6], [0.6, low + 0.76], [0.62, high], [-0.1, high + 0.04]], TRIM)
  run(s, WALLS, [[-0.02, high], [-0.02, high + 0.34], [-0.4, high + 0.34]], STONE); run(s, WALLS, [[-0.36, RAIL - 0.22], [-0.02, RAIL - 0.22], [0.05, RAIL - 0.18], [0.05, RAIL - 0.03], [-0.44, RAIL], [-0.44, RAIL - 0.22]], STONE)
  WALLS.forEach((a, i) => {
    const l = wall(s, a, WALLS[(i + 1) % WALLS.length]), from = i === WEST ? 10 : 0; if (l < 6 || i === EAST) { s.box(0, high + 0.34, -0.36, l, RAIL - 0.2, -0.06, STONE, 'tb'); return }
    const n = Math.round((l - from) / 4.5), step = (l - from) / n
    for (let k = 0; k < n; k++) {
      const u = from + k * step, solid = i === NORTH && u + step > ENTRY - WIDE + 1 && u < ENTRY + WIDE - 1
      if (solid) { s.box(u, high + 0.34, -0.36, u + step, RAIL - 0.2, -0.06, STONE, 'tb'); continue }
      // Turned posts between solid blocks.
      s.box(u, high + 0.34, -0.36, u + 0.75, RAIL - 0.2, 0, STONE, 'tb').box(u + step - 0.75, high + 0.34, -0.36, u + step, RAIL - 0.2, 0, STONE, 'tb'); along(u + 0.75, u + step - 0.75, 0.3, (x) => s.box(x - 0.07, high + 0.34, -0.3, x + 0.07, RAIL - 0.2, -0.12, STONE, 'tb'), 1.6)
    }
  })
  on(s, 0, 0); for (const [u, w] of VASES) { s.box(u - 0.48, high + 0.3, w - 0.48, u + 0.48, RAIL + 0.16, w + 0.48, STONE, 'b'); carve(s, 'vase', u, RAIL + 0.16, w, 0.86) }
}

/** Upper storeys that stand back from the walls, over the long wings and between the courtyards. */
const SET: [number, number, number, number][] = [[-32, -24, -98, -5.5], [9.6, 17.4, -98, -5.5], [-24, 9.6, -53, -40.5]]
/** Small houses for stairs and lifts on them. */
const HUTS: [number, number, number][] = [[-28, -12, 2.2], [13.5, -20, 2.4], [13.5, -76, 2.1], [-28, -72, 2.2], [-6, -46.5, 2.3]]
function roofs(s: Shape) {
  on(s, 0, 0); const v = CORNICE[1] + 0.05, points = (l: Spot[]) => l.map(([u, w]) => new Vector2(u, w)), all = [WALLS, ...YARDS], k = all.flat().map(([u, w]) => s.corner([u, v, w], [0, 1, 0], DECK)), flat = points(all.flat())
  for (const [a, b, c] of ShapeUtils.triangulateShape(points(WALLS), YARDS.map(points))) { const [p, q, r] = [flat[a], flat[b], flat[c]], up = (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x) < 0; s.idx.push(k[a], ...(up ? [k[b], k[c]] : [k[c], k[b]])) }
  // The walls of the courtyards.
  for (const [i, yard] of YARDS.entries()) yard.forEach((a, j) => {
    const l = wall(s, a, yard[(j + 1) % yard.length]); quad(s, 0, l, -1, v, 0, PALE); if (l < 8) return
    for (const c of spread(0, l)) for (const [a0, a1] of ROWS.slice(1)) { pane(s, [c - 0.6, c + 0.6, a0, a1], 0.01, own(i * 7 + j, c + a0)); for (const [p, q, r, t] of [[c - 0.8, c - 0.6, a0, a1], [c + 0.6, c + 0.8, a0, a1], [c - 0.8, c + 0.8, a1, a1 + 0.2], [c - 0.8, c + 0.8, a0 - 0.2, a0], [c - 0.04, c + 0.04, a0, a1]]) quad(s, p, q, r, t, 0.02, TRIM) }
  })
  for (const [u0, u1, w0, w1] of SET) {
    const line: Spot[] = [[u0, w1], [u1, w1], [u1, w0], [u0, w0]]; line.forEach((a, i) => { const l = wall(s, a, line[(i + 1) % 4]); quad(s, 0, l, v, UPPER, 0, PALE); if (l > 9) for (const c of spread(0, l, 4)) { pane(s, [c - 0.45, c + 0.45, v + 0.9, v + 2.1], 0.01, own(i, c)); s.box(c - 0.55, v + 0.8, 0, c + 0.55, v + 0.9, 0.08, TRIM, 'k') } })
    on(s, 0, 0); s.box(u0 - 0.35, UPPER, w0 - 0.35, u1 + 0.35, UPPER + 0.22, w1 + 0.35, STONE, 'b').flat([[u0, UPPER + 0.225, w1], [u1, UPPER + 0.225, w1], [u1, UPPER + 0.225, w0], [u0, UPPER + 0.225, w0]], DECK)
  }
  on(s, 0, 0); for (const [u, w, h] of HUTS) s.box(u - 1.7, UPPER, w - 1.6, u + 1.7, UPPER + h, w + 1.6, PALE, 'b').box(u - 1.95, UPPER + h, w - 1.85, u + 1.95, UPPER + h + 0.18, w + 1.85, STONE, '')
}

/** The pole behind the three over its entrance: on the plan of the court, where its foot and its head are. */
export const POLE = { u: WALLS[NORTH][0] - ENTRY, w: WALLS[NORTH][1] + 3.2, foot: CORNICE[1], top: 28 } as const
const flying = () => { const [x, z] = turned(COURT, POLE.u, POLE.w); return { x, z, y: FOOT + POLE.top - 0.2, way: [0.86, 0.5] as [number, number], long: 2.6 } }

let list: Figure[] = []
const build = (s: Shape) => { carved.list = []; outside(s); crowned(s); roofs(s); on(s, POLE.u, POLE.w); s.lathe([[0.09, POLE.foot], [0.045, POLE.top], [0.07, POLE.top + 0.06], [0, POLE.top + 0.14]], small ? 6 : 10, MAST); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: 'granite', lit: f.name !== 'vase' || undefined })) }
export const court: Thing = { name: 'Tribunal Supremo', holes: [], posts: [], room: walled(COURT, WALLS), lamps: [], build, figures: () => { if (!list.length) build(new Shape()); return list }, flags: () => [flying()] }
