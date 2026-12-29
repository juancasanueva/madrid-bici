/** What lies behind the front of the Teatro Español: the wall along the street to the north, the way in for the players in the east and the south, the high roofs of the house and of the stage with their tiles, the flat ones between them. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { DARK, IRON, pipe } from '../encarnacion/plan'
import { opened, own } from '../espana/houses/plan'
import { lid, run } from '../espana/mould'
import { framed, plain, reveal } from '../oriente/opera/plan'
import type { Paint, Shape } from '../shape'
import type { Spot } from '../thing'
import { CLAY } from '../villa/brickwork'
import { gabled, slope } from '../villa/far'
import { HOUSES, type Name, type Part } from './places'
import { BASE, CHALK, CREAM, GRANITE, GREY, LEDGE, on, PLASTER, SMOOTH, STONE, wall, ZINC } from './plan'
import type { Ground } from './front'

const part = (name: Name): Part => HOUSES[name]
/** The walls that look on a street: which side of which house. */
export const SEEN = ['wing:3', 'lane:5', 'rear:5', 'back:2', 'arm:1'] as const

/** A wall on a street: granite up to the ledge, plaster over it, two rows of windows, small ones in the granite, here and there a door. */
function side(s: Shape, a: Spot, b: Spot, eaves: number, seed: number, ground: Ground) {
  const l = wall(s, a, b), low = (u: number) => ground(a[0] + ((b[0] - a[0]) * u) / l, a[1] + ((b[1] - a[1]) * u) / l) - BASE, n = Math.max(1, Math.round(l / 3.6)), gap = l / n, middle = Array.from({ length: n }, (_, i) => (i + 0.5) * gap)
  const floors = eaves > 13 ? [[6.5, 8.6], [10, 11.7]] : [[6.5, 8.5], [9.4, 10.6]], high = middle.flatMap((c) => floors.map(([v0, v1]) => [c - 0.55, c + 0.55, v0, v1])), gates = middle.filter((_, i) => i % 3 === 1 || n === 1).map((c) => { const v = low(c) + 0.06; return [c - 0.8, c + 0.8, v, v + 2.6] }), lights = middle.filter((_, i) => i % 3 !== 1 && n > 1).map((c) => [c - 0.45, c + 0.45, 3, 3.8])
  const foot = Math.min(low(0), low(l)) - 0.6; plain(s, 0, l, foot, LEDGE, [...gates, ...lights], GRANITE); plain(s, 0, l, LEDGE, eaves, high, PLASTER)
  for (const [i, h] of high.entries()) { opened(s, h, 0.2, own(561 + seed, i), STONE, CHALK, 2, [0.68]); framed(s, h, 0, 0.2, 0.05, STONE, 0.14) }
  for (const h of lights) { reveal(s, h, 0, 0.25, SMOOTH); quad(s, h[0], h[1], h[2], h[3], -0.25, DARK); for (let k = 1; k < (small ? 3 : 7); k++) { const u = h[0] + ((h[1] - h[0]) * k) / (small ? 3 : 7); s.box(u - 0.012, h[2], -0.1, u + 0.012, h[3], -0.076, IRON, 'tb') } }
  for (const h of gates) { reveal(s, h, 0, 0.3, SMOOTH); const m = (h[0] + h[1]) / 2; for (const [x, y] of [[h[0], m - 0.01], [m + 0.01, h[1]]]) { s.box(x, h[2], -0.34, y, h[3], -0.28, CREAM, 'k'); if (!small) for (const [p, q] of [[0.2, 1.1], [1.25, 2.4]]) framed(s, [x + 0.16, y - 0.16, h[2] + p, h[2] + q], -0.28, 0.05, 0.02, CREAM) } framed(s, h, 0, 0.18, 0.05, SMOOTH) }
  const line: Spot[] = [[0, 0], [l, 0]]; run(s, line, [[0, LEDGE - 0.02], [0.12, LEDGE], [0.2, LEDGE + 0.2], [0.2, LEDGE + 0.3], [0, LEDGE + 0.34]], SMOOTH, false); run(s, line, [[0, eaves - 0.5], [0.08, eaves - 0.48], [0.08, eaves - 0.3], [0.3, eaves - 0.2], [0.34, eaves], [-0.4, eaves + 0.03]], STONE, false); if (l > 6) pipe(s, l - 0.5, low(l) + 0.2, eaves - 0.4)
}
/** A roof of two slopes over a range that follows the bend of the street, from a to b, as deep as to u. */
function askew(s: Shape, a: Spot, b: Spot, u: number, eaves: number, ridge: number) {
  const m = ([x]: Spot) => (x + u) / 2; slope(s, [b[0], eaves, b[1]], [a[0], eaves, a[1]], [m(a), ridge, a[1]], [m(b), ridge, b[1]]); slope(s, [u, eaves, a[1]], [u, eaves, b[1]], [m(b), ridge, b[1]], [m(a), ridge, a[1]])
  for (const p of [a, b]) s.flat([[p[0], eaves - 0.2, p[1]], [u, eaves - 0.2, p[1]], [m(p), ridge, p[1]]], GREY, true)
}
export function behind(s: Shape, ground: Ground) {
  for (const [k, name] of (Object.keys(HOUSES) as Name[]).entries()) if (name !== 'front' && name !== 'base') part(name).ring.forEach((a, i, ring) => {
    const id = `${name}:${i}`, b = ring[(i + 1) % ring.length], { eaves } = part(name); if (id === 'wing:0') return; if ((SEEN as readonly string[]).includes(id)) { side(s, a, b, eaves, k * 7 + i, ground); return }
    const l = wall(s, a, b); quad(s, 0, l, Math.min(ground(...a), ground(...b)) - BASE - 0.6, eaves, 0, name === 'house' || name === 'stage' ? GREY : PLASTER)
  })
  on(s, 0, 0); const flat = (name: Name, what: Paint) => lid(s, part(name).ring, part(name).eaves + 0.02, what)
  // The house and the stage under their tiles, the wing along the street.
  gabled(s, [-11.2, -25.6, 10.4, -8], 14.6, 20, 'w', false, 0.3, GREY); gabled(s, [-11.1, -37, 10.2, -25.6], 16, 21.4, 'w', false, 0.3, GREY); askew(s, [-33.2, -9], [-32.1, -30], -28.3, 14.1, 15.2); gabled(s, [-28.4, -30, -17.6, -26], 14.1, 15, 'u', false, 0.1, GREY); askew(s, [-32.1, -30], [-31.4, -41.1], -27, 11.8, 13)
  // A long light of glass over the small hall, flat roofs with the machines that send air into the house.
  flat('hall', ZINC); s.box(-27.2, 10.8, -25.2, -19, 11.3, -10.6, STONE, 'b'); lid(s, [[-26.9, -10.9], [-19.3, -10.9], [-19.3, -24.9], [-26.9, -24.9]], 11.32, CHALK); flat('gap', GREY); flat('rear', GREY); flat('back', GREY); flat('arm', CLAY); flat('lane', GREY)
  for (const [u, w, a, b, base, high] of [[-14.5, -13, 1.6, 2.6, 11, 1.5], [-14.2, -19.5, 1.5, 3, 11, 1.2], [-14.6, -26.5, 1.3, 1.6, 11, 1.8], [-22.5, -33.6, 2.4, 1.6, 11.8, 1.4], [-20, -37.6, 3, 1.5, 11.8, 1.2], [-13.2, -40, 1.5, 1.8, 13.2, 1.5], [-13, -46, 1.6, 2, 13.2, 1.7], [2.6, -45.5, 2, 1.8, 13.2, 2.4]]) s.box(u - a, base, w - b, u + a, base + high, w + b, own(u, w) > 0.5 ? CHALK : ZINC, 'b')
  s.lathe([[3.7, 13.2], [3.7, 14.9], [3.4, 15.1], [0, 15.2]], small ? 10 : 24, CHALK, -5.6, -44.2, 1, [1, 1])
}
