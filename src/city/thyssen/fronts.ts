/** The two fronts of the palace on the streets, the great door on the Plaza de Cánovas, and the banners that tell what is shown inside. */
import { small } from '../../core/small'
import { quad, teeth } from '../cortes/plan'
import { DARK } from '../encarnacion/plan'
import { bracket } from '../espana/houses/plan'
import { run } from '../espana/mould'
import { balusters, column, framed, moulding, plain, reveal, strip } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { letter, write } from '../strokes'
import type { Spot } from '../thing'
import { studded } from '../villa/brickwork'
import { HOUSES } from './places'
import { block, BLOCKS, both, CROWN, DEEP, front, GRANITE, METAL, OAK, on, wall } from './plan'

const RING = HOUSES.palace.ring as Spot[]
/** The long front: its windows from the corner on, its piers. */
export const PRADO = [3.55, ...Array.from({ length: 15 }, (_, i) => 8.95 + 4.357 * i), 75.35], STRIPS: Spot[] = [[0, 1.4], [5.7, 7.1], [71.8, 73.2], [77.5, 78.9]]
/** The front on the plaza, from its far end to the corner: its windows, the door in the middle: half as wide, its sill and head, the columns beside it, how far they stand from its axis. */
export const PLAZA = Array.from({ length: 9 }, (_, i) => 3.52 + 4.32 * i), DOOR = { u: 20.8, half: 1.03, sill: 0.62, head: 4.15, column: 1.7, r: 0.34, top: 4.83, strip: 2.38 } as const
/** Where the banners hang: along the Paseo del Prado across the pavement, on the plaza flat before the wall; from which height to which. */
export const FLAGS = [11.13, 28.56, 45.99, 63.4], SHEETS = [PLAZA[1], PLAZA[7]], HUNG = [5.8, 15.4] as const

const cloth = (r: number, g: number, b: number): Paint => paint([r, g, b], 'plain', { rough: 0.8 })
const PAPER = cloth(0.68, 0.66, 0.6), SHOWS = [
  { ground: cloth(0.03, 0.2, 0.13), other: cloth(0.62, 0.46, 0.1), title: 'LUZ DE OTOÑO', under: 'PAISAJES DEL PARQUE' },
  { ground: cloth(0.02, 0.17, 0.21), other: cloth(0.6, 0.2, 0.07), title: 'EL COLOR AZUL', under: 'SALA DE VERANO' },
  { ground: cloth(0.17, 0.045, 0.19), other: cloth(0.62, 0.36, 0.34), title: 'FORMAS PURAS', under: 'PAPEL Y LÁPIZ' },
] as const
/** A long banner of cloth between two places and two heights, seen from its front: a field of colour, a few plain shapes, a title that runs up along it. */
function banner(s: Shape, a: number, b: number, which: number) {
  const [v0, v1] = HUNG, { ground, other, title, under } = SHOWS[which % 3], wide = b - a, n = small ? 10 : 26, round = (u: number, v: number, r: number, what: Paint, from = 0, to = Math.PI * 2, w = 0.01) => s.flat(Array.from({ length: to - from > 6 ? n : n + 1 }, (_, i): P3 => { const t = from + ((to - from) * i) / n; return [u + Math.cos(t) * r, v + Math.sin(t) * r, w] }), what)
  quad(s, a, b, v0, v1, 0, ground); const m = (a + b) / 2, r = wide / 2
  if (which % 3 === 0) { round(m, v1 - r - 0.2, r * 0.72, other); for (const [k, h] of [[0, 0.9], [1, 0.62], [2, 0.36]]) s.flat([[a, v0 + 1.3 + k * 0.5, 0.01 + k * 0.004], [b, v0 + 1.3 + k * 0.5, 0.01 + k * 0.004], [b, v0 + 1.3 + k * 0.5 + h * 0.4, 0.01 + k * 0.004], [a, v0 + 1.3 + k * 0.5 + h, 0.01 + k * 0.004]], k === 1 ? other : PAPER) }
  else if (which % 3 === 1) { for (let k = 0; k < 4; k++) round(m, v1 - r - 0.2, r * (0.86 - k * 0.2), k % 2 ? ground : other, 0, Math.PI * 2, 0.01 + k * 0.004); round(a, v0 + 1.4, r * 1.2, PAPER, 0, Math.PI / 2, 0.01); s.flat([[a, v0 + 1.4, 0.014], [a + r * 1.2, v0 + 1.4, 0.014], [a, v0 + 1.4 + r * 1.2, 0.014]], other) }
  else { s.flat([[a, v1 - wide, 0.01], [b, v1 - wide, 0.01], [b, v1, 0.01]], other); round(m, v1 - r, r * 0.42, PAPER, 0, Math.PI * 2, 0.016); quad(s, a + wide * 0.2, a + wide * 0.5, v0 + 1.3, v0 + 2.6, 0.01, other); quad(s, a + wide * 0.5, a + wide * 0.8, v0 + 1.3, v0 + 1.95, 0.01, PAPER) }
  // The title climbs from below, the line under it runs beside it.
  const up = (text: string, u: number, high: number, thick: number) => letter(s, text, high, thick, PAPER, (x, y) => [u - y, v0 + 5.2 + x, 0.024]); up(title, m + 0.06, wide * 0.2, 0.045); if (!small) up(under, b - wide * 0.17, wide * 0.085, 0.018); write(s, 'MUSEO', m, v0 + 0.55, 0.02, wide * 0.13, 0.032, PAPER)
}

/** The door: two fluted columns on their feet carry a beam and a balcony of stone; over it strips of granite climb past the window to a small tablet. */
function door(s: Shape, m: number) {
  const { half, sill, head, column: at, r, top, strip: far } = DOOR, hole = [m - half, m + half, sill, head]; plain(s, m - far, m + far, DEEP, 5.24, [hole], GRANITE, 0.09); reveal(s, hole, 0.09, 0.6, GRANITE); studded(s, hole, -0.48, OAK); framed(s, hole, 0.09, 0.2, 0.05, GRANITE); block(s, m - far, m + far, head + 0.1, 4.66, 0.16); write(s, 'PALACIO DE VILLAHERMOSA', m, 4.31, 0.165, 0.15, 0.024, DARK, 0.01)
  s.box(m - far - 0.2, DEEP, 0, m + far + 0.2, sill, 1.05, BLOCKS, 'kb').box(m - far - 0.55, DEEP, 1.05, m + far + 0.55, sill - 0.17, 1.4, BLOCKS, 'kb').box(m - far - 0.9, DEEP, 1.4, m + far + 0.9, sill - 0.34, 1.75, BLOCKS, 'kb')
  both((e) => {
    const u = m + e * at, w = 0.52; s.box(u - 0.5, sill, 0, u + 0.5, 1.1, w + 0.5, GRANITE, 'kb').box(u - 0.54, 1.1, 0, u + 0.54, 1.2, w + 0.54, GRANITE, 'k'); column(s, u, w, 1.2, top, r, 'rolled', GRANITE, small ? 8 : 18); if (!small) for (let i = 0; i < 9; i++) { const a = Math.PI * (0.06 + (0.88 * i) / 8), x = Math.cos(a), z = Math.sin(a); s.bar([u + x * (r + 0.004), 1.75, w + z * (r + 0.004)], [u + x * (r * 0.87 + 0.004), 4.3, w + z * (r * 0.87 + 0.004)], 0.05, 0.03, GRANITE, [x, 0, z]) }
    s.box(u - 0.4, sill, 0.09, u + 0.4, top, 0.2, GRANITE, 'kb')
  })
  moulding(s, m - far, m + far, [[0, top], [0.9, top], [0.9, top + 0.3], [0.95, top + 0.33], [0.95, top + 0.68], [1.02, top + 0.74], [1.18, top + 0.9], [1.22, 5.9], [1.22, 5.98], [0, 6]], GRANITE); const front = 0.98; balusters(s, m - far + 0.3, m + far - 0.3, 5.98, front, 0.92, GRANITE, 0.28); both((e) => { const u = m + e * (far - 0.12); s.box(u - 0.2, 5.98, front - 0.2, u + 0.2, 6.95, front + 0.2, GRANITE, 'b'); s.box(u - 0.1, 5.98, 0, u + 0.1, 6.14, front - 0.2, GRANITE, 'kb').box(u - 0.1, 6.72, 0, u + 0.1, 6.9, front - 0.2, GRANITE, 'k'); for (const w of small ? [] : [0.25, 0.55]) s.lathe([[0.07, 6.14], [0.05, 6.22], [0.1, 6.36], [0.05, 6.6], [0.07, 6.72]], 5, GRANITE, u, w) })
  both((e) => { block(s, m + e * 1.5, m + e * far, 6, 10.7, 0.1); if (!small) block(s, m + e * 1.66, m + e * (far - 0.16), 6.4, 10.4, 0.14); bracket(s, m + e * 1.94, 10.72, 0.5, 0.5, 0.2, GRANITE) }); moulding(s, m - far - 0.05, m + far + 0.05, strip(10.7, 11.14, 0.3), GRANITE, 0.5, 0.5)
}

/** The long front on the Paseo del Prado. */
function prado(s: Shape) {
  const l = wall(s, RING[0], RING[1]); front(s, l, { bays: PRADO, piers: STRIPS, ground: (u) => Math.max(0, (u - 40) * 0.0066 + 0.14), seed: 3 }); teeth(s, 0.1, l - 0.1, 16.14, 16.4, 0.14, 0.3, 0.34, GRANITE)
}
function plaza(s: Shape) { const l = wall(s, RING[9], RING[0]); front(s, l, { bays: PLAZA, piers: [[0, 1.4], [l - 1.4, l]], doors: [4], bare: [4], seed: 31, low: [[DOOR.u - DOOR.half, DOOR.u + DOOR.half, DOOR.sill, DOOR.head]] }); teeth(s, 0.1, l - 0.1, 16.14, 16.4, 0.14, 0.3, 0.34, GRANITE); door(s, DOOR.u) }
/** The banners on their poles. */
function banners(s: Shape) {
  const [v0, v1] = HUNG; FLAGS.forEach((u, i) => {
    on(s, u, 0, Math.PI / 2); banner(s, -2.4, -0.3, i); on(s, u, 0, -Math.PI / 2); banner(s, 0.3, 2.4, i); on(s, u, 0); for (const v of [v0 - 0.04, v1 + 0.04]) s.bar([0, v, 0], [0, v, 2.52], 0.06, 0.06, METAL)
  })
  wall(s, RING[9], RING[0]); const [x, y, z] = s.place([0, 0, 0.92]); s.stand(x, y, z, s.turn); SHEETS.forEach((c, i) => { banner(s, c - 1.05, c + 1.05, i + 1); s.flat([[c + 1.05, v0, -0.01], [c - 1.05, v0, -0.01], [c - 1.05, v1, -0.01], [c + 1.05, v1, -0.01]], SHOWS[(i + 1) % 3].ground); for (const v of [v0 - 0.04, v1 + 0.04]) { s.box(c - 1.12, v - 0.03, -0.04, c + 1.12, v + 0.03, 0.02, METAL); both((e) => s.box(c + e * 0.9 - 0.025, v - 0.025, -0.92, c + e * 0.9 + 0.025, v + 0.025, -0.03, METAL)) } })
}
/** The cornice along all three fronts. */
function crown(s: Shape) { on(s, 0, 0); run(s, [RING[9], RING[0], RING[1], RING[2]], CROWN, GRANITE, false) }
export function fronts(s: Shape) { prado(s); plaza(s); banners(s); crown(s); on(s, 0, 0) }
