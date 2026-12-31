/** The two gates of the garden, both of granite: the royal one on the promenade, a round arch between Doric columns under a gable, always shut; and the Puerta de Murillo opposite the Prado Museum, a porch of columns between two pavilions, through which one rides in. */
import { small } from '../../core/small'
import { band } from '../armeria/iron'
import { dragged } from '../cibeles/masonry'
import { quad, teeth } from '../cortes/plan'
import { lid, oblong, run, slab } from '../espana/mould'
import { pierced, pointed } from '../jeronimos/gothic'
import { lantern, ring } from '../mayor/arcades'
import type { Shape } from '../shape'
import { write } from '../strokes'
import { divided, type Spot, type Thing } from '../thing'
import { at, ORIGIN } from './places'
import { block, both, DARK, fine, GRANITE, INK, IRON, LEAD, NORTH, on, PALE, placed, SHADED, SMOOTH, WEST, WORN, type Ground } from './plan'
import { MURILLO, ROYAL } from './railing'

/** A column of the plainest kind: a round base on a slab, a shaft that swells a little, a ring, a head. */
export function tuscan(s: Shape, u: number, w: number, v0: number, v1: number, r: number, what = SMOOTH, n = fine(20)) {
  s.box(u - r * 1.36, v0, w - r * 1.36, u + r * 1.36, v0 + r * 0.32, w + r * 1.36, what, 'b')
  s.lathe([[r * 1.3, v0 + r * 0.32], [r * 1.36, v0 + r * 0.46], [r * 1.3, v0 + r * 0.62], [r * 1.1, v0 + r * 0.7], [r, v0 + r * 0.86], [r, v0 + (v1 - v0) * 0.36], [r * 0.96, v0 + (v1 - v0) * 0.62], [r * 0.85, v1 - r * 1.15], [r * 0.93, v1 - r * 1.1], [r * 0.93, v1 - r * 0.98], [r * 0.85, v1 - r * 0.92], [r * 0.85, v1 - r * 0.66], [r * 0.95, v1 - r * 0.6], [r * 1.18, v1 - r * 0.32]], n, what, u, w)
  s.box(u - r * 1.24, v1 - r * 0.32, w - r * 1.24, u + r * 1.24, v1, w + r * 1.24, what, 't')
}
/** Iron bars in an opening, each up to where `top` says; two bands across and rings between them at the foot. */
export function bars(s: Shape, a: number, b: number, foot: number, top: (u: number) => number, w: number, rails: number[], gap = small ? 0.28 : 0.14) {
  const n = Math.max(2, Math.round((b - a) / gap)), step = (b - a) / n
  for (let i = 0; i <= n; i++) { const u = a + i * step, k = i && i < n ? 0.0125 : 0.024; s.box(u - k, foot, w - k, u + k, top(Math.min(Math.max(u, a + 0.03), b - 0.03)), w + k, IRON, 'tb') }
  for (const v of rails) s.box(a, v - 0.024, w - 0.026, b, v + 0.024, w + 0.026, IRON, 'lr')
  if (!small) for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * step; band(s, Array.from({ length: 9 }, (_, k) => [c + Math.cos((k / 8) * Math.PI * 2) * step * 0.42, foot + 0.17 + Math.sin((k / 8) * Math.PI * 2) * 0.1] as const), w, 0.014, IRON) }
}

/** Heights of the royal gate: pedestals, the spring of the arch, the beam on the columns, the cornice, the ends and the top of the gable; the wings. */
const R = { base: 1, spring: 3.35, beam: 5, frieze: 5.3, cornice: 6.05, eaves: 6.42, apex: 7.95, wing: 4.15, top: 4.6 } as const
const ARCH = { r: 1.36, half: 3.1, deep: 0.56 } as const, COLUMN = { u: 1.98, w: 1.02, r: 0.37 } as const, DOOR = { u: 4.5, half: 0.7, foot: 0.22, head: 2.95 } as const
/** What the letters say was written when the garden moved here in 1781. */
const WORDS = ['CAROLVS III P·P· BOTANICES INSTAVRATOR', 'CIVIVM SALVTI ET OBLECTAMENTO', 'ANNO MDCCLXXXI']

/** One of its two faces; they are alike. */
function face(s: Shape, front: boolean) {
  const { r, half, deep } = ARCH, hole = { c: 0, foot: -0.4, from: R.spring, r, rise: r }
  pierced(s, -half, half, -0.5, R.frieze, [hole], GRANITE, deep, SMOOTH, deep)
  ring(s, 0, r, R.spring, 0.3, deep, 0.07, PALE, fine(18)); both((e) => block(s, e * r, e * (r + 0.3), 1, R.spring - 0.24, deep + 0.05, SMOOTH, 'kb'))
  // The band where the arch begins, and the foot.
  both((e) => { block(s, e * (r - 0.05), e * (half + 0.05), R.spring - 0.24, R.spring, deep + 0.1, SMOOTH, '', -0.02); block(s, e * (r - 0.03), e * (half + 0.05), -0.5, 0.95, deep + 0.05, SMOOTH, 'kb', -0.02) })
  both((e) => {
    const { u, w, r: k } = COLUMN, line = oblong(e * u - 0.52, e * u + 0.52, w - 0.52, w + 0.52)
    run(s, line, [[0.05, -0.5], [0.05, 0.2], [0, 0.25], [0, R.base - 0.14], [0.05, R.base - 0.1], [0.05, R.base]], GRANITE); lid(s, oblong(e * u - 0.57, e * u + 0.57, w - 0.57, w + 0.57), R.base, SMOOTH); tuscan(s, e * u, w, R.base, R.beam, k, SMOOTH)
  })
  // Over the columns the beam comes forward, over it the gable.
  const reach = COLUMN.u + 0.46, out = COLUMN.w + 0.42, line: Spot[] = [[-half, 0], [-half, deep], [-reach, deep], [-reach, out], [reach, out], [reach, deep], [half, deep], [half, 0]]
  run(s, line, [[0, R.beam], [0, R.frieze - 0.05], [0.05, R.frieze - 0.04], [0.05, R.frieze + 0.02], [0, R.frieze + 0.03], [0, R.cornice]], SMOOTH, false); lid(s, [[-reach, deep], [-reach, out], [reach, out], [reach, deep]], R.beam, SHADED, true)
  if (front) WORDS.forEach((text, i) => write(s, text, 0, R.cornice - 0.2 - i * 0.2, out + 0.004, 0.135, 0.022, INK, 0.006))
  const wide = half + 0.02, far = out + 0.02, edge: Spot[] = [[-wide, 0], [-wide, far], [wide, far], [wide, 0]]
  run(s, edge, [[-0.02, R.cornice], [0.06, R.cornice + 0.03], [0.08, R.cornice + 0.1]], SMOOTH, false); run(s, edge, [[0.4, R.cornice + 0.14], [0.4, R.cornice + 0.24], [0.48, R.cornice + 0.27], [0.55, R.eaves]], SMOOTH, false)
  lid(s, [[-wide - 0.4, 0], [-wide - 0.4, far + 0.4], [wide + 0.4, far + 0.4], [wide + 0.4, 0]], R.cornice + 0.14, SHADED, true); lid(s, edge, R.cornice, SHADED, true)
  teeth(s, -wide, wide, R.cornice + 0.03, R.cornice + 0.14, far, far + 0.16, 0.2, SMOOTH)
  // The field of the gable, its slopes, and lead behind them.
  const eaves = R.eaves, tip = R.apex, end = wide + 0.52, w = far - 0.1; s.flat([[-end, eaves, far + 0.5], [end, eaves, far + 0.5], [end, eaves, w], [-end, eaves, w]], SMOOTH); slab(s, [[-end + 0.2, eaves], [end - 0.2, eaves], [0, tip - 0.1]], w - 0.1, w, GRANITE, false, 'k')
  dragged(s, [[-end, eaves], [0, tip - 0.3], [end, eaves]], ([[-0.1, 0], [-0.1, 0.1], [0, 0.12], [0, 0.46], [0.12, 0.5], [0.2, 0.56], [0.3, 0.6], [0.32, 0.52], [0.32, 0]] as const).map(([a, o]) => [a, w + o] as const), SMOOTH)
  if (!small) for (let i = 0; i < 22; i++) both((e) => { const k = (i + 0.5) / 22, u = e * (end - 0.5) * (1 - k), v = eaves + 0.04 + (tip - 0.34 - eaves) * (0.12 + k * 0.86); block(s, u - 0.055, u + 0.055, v - 0.08, v, w + 0.42, SMOOTH, 'kt', w) })
  both((e) => s.flat(e < 0 ? [[-end, eaves + 0.33, 0], [-end, eaves + 0.33, w + 0.52], [0, tip + 0.05, w + 0.52], [0, tip + 0.05, 0]] : [[0, tip + 0.05, 0], [0, tip + 0.05, w + 0.52], [end, eaves + 0.33, w + 0.52], [end, eaves + 0.33, 0]], LEAD))
  // The wings with their square doors.
  both((e) => {
    const [a, b] = [e * half, e * ROYAL.half].sort((p, q) => p - q), c = e * DOOR.u, k = 0.45, door = { c, foot: DOOR.foot, from: DOOR.head, r: DOOR.half, rise: 0.001 }
    pierced(s, a, b, -0.5, R.wing, [door], GRANITE, k, SMOOTH, k); block(s, a, b, -0.5, 0.2, k + 0.05, SMOOTH, 'kb', k)
    for (const [p, q, v0, v1] of [[-DOOR.half - 0.24, -DOOR.half, DOOR.foot, DOOR.head + 0.24], [DOOR.half, DOOR.half + 0.24, DOOR.foot, DOOR.head + 0.24], [-DOOR.half, DOOR.half, DOOR.head, DOOR.head + 0.24]]) s.box(c + p, v0, k, c + q, v1, k + 0.05, PALE, 'k')
    block(s, c - DOOR.half - 0.32, c + DOOR.half + 0.32, DOOR.head + 0.24, DOOR.head + 0.36, k + 0.12, PALE, 'k', k)
    const ends: Spot[] = e > 0 ? [[half, k], [ROYAL.half, k], [ROYAL.half, 0]] : [[-ROYAL.half, 0], [-ROYAL.half, k], [-half, k]]; run(s, ends, [[0, R.wing], [0.05, R.wing + 0.04], [0.05, R.wing + 0.2], [0.14, R.wing + 0.28], [0.18, R.wing + 0.32], [0.18, R.top - 0.05], [0.1, R.top]], SMOOTH, false)
    s.flat([[a, R.top, k + 0.12], [b, R.top, k + 0.12], [b, R.top + 0.1, 0], [a, R.top + 0.1, 0]], LEAD); s.flat(e > 0 ? [[ROYAL.half, -0.5, k], [ROYAL.half, -0.5, 0], [ROYAL.half, R.top + 0.1, 0], [ROYAL.half, R.top, k]] : [[-ROYAL.half, -0.5, 0], [-ROYAL.half, -0.5, k], [-ROYAL.half, R.top, k], [-ROYAL.half, R.top + 0.1, 0]], GRANITE)
  })
}

export const royal: Thing = {
  name: 'royal gate of the botanical garden', holes: [], lamps: [], room: divided([placed(ROYAL.u, ROYAL.w, WEST, -6, 0), placed(ROYAL.u, ROYAL.w, WEST, 6, 0)], 2).map(([x, z]) => ({ x, z, r: 2.4 })),
  posts: [...divided([placed(ROYAL.u, ROYAL.w, WEST, -5.8, 0), placed(ROYAL.u, ROYAL.w, WEST, 5.8, 0)], 0.7).map(([x, z]) => ({ x, z, r: 0.5 })), ...[-1, 1].flatMap((e) => [-1, 1].map((d) => { const [x, z] = placed(ROYAL.u, ROYAL.w, WEST, e * COLUMN.u, d * COLUMN.w); return { x, z, r: 0.66 } }))],
  build(s, ground) {
    const [x, z] = at(ROYAL.u, ROYAL.w), y = ground(x, z)
    on(s, ROYAL.u, ROYAL.w, y, WEST); face(s, true); s.box(-ARCH.r, -0.4, -0.7, ARCH.r, 0.06, 0.7, WORN, 'blr')
    // Two leaves, shut for good, and a grille in each of the doors beside them.
    const over = (u: number) => R.spring + Math.sqrt(Math.max(ARCH.r ** 2 - u * u, 0)) - 0.32; bars(s, -ARCH.r + 0.02, -0.02, 0.1, over, 0, [0.13, 0.42, 1.3, 1.5, 3.05]); bars(s, 0.02, ARCH.r - 0.02, 0.1, over, 0, [0.13, 0.42, 1.3, 1.5, 3.05]); band(s, pointed(0, R.spring - 0.32, ARCH.r - 0.03, ARCH.r - 0.03, 8), 0, 0.05, IRON)
    both((e) => bars(s, e * DOOR.u - DOOR.half + 0.02, e * DOOR.u + DOOR.half - 0.02, DOOR.foot, () => DOOR.head - 0.35, 0, [DOOR.foot + 0.03, DOOR.foot + 0.3, 1.5, DOOR.head - 0.38]))
    on(s, ROYAL.u, ROYAL.w, y, WEST + Math.PI); face(s, false); s.stand(0, 0, 0)
  },
}

/** Heights of the Puerta de Murillo: the band where the arches begin, the beam on the columns, the brackets, the cornice, the board with the name. */
const M = { band: 2.95, beam: 4.45, frieze: 4.95, bracket: 5.12, cornice: 5.72, top: 6.12, roof: 6.4, board: 7.1 } as const
const DEEP = MURILLO.deep / 2, INNER = 4.6, PILLARS = [-3.6, -1.5, 1.5, 3.6] as const, LINE = DEEP - 0.5, THICK = 0.36, OPEN = { c: 7.08, r: 1.12, foot: 0.72, from: 3.02 } as const
/** A great scroll that carries the cornice, seen from its side. */
const BRACKET: Spot[] = [[0, M.bracket], [0.1, M.bracket + 0.02], [0.17, M.bracket + 0.1], [0.19, M.bracket + 0.22], [0.27, M.bracket + 0.34], [0.42, M.bracket + 0.4], [0.5, M.bracket + 0.5], [0.5, M.cornice], [0, M.cornice]]

/** One of its two long sides; they are alike but for the name. */
function side(s: Shape, front: boolean) {
  const half = MURILLO.half, u0 = INNER
  both((e) => {
    const [a, b] = [e * u0, e * half].sort((p, q) => p - q), c = e * OPEN.c, hole = { c, foot: OPEN.foot, from: OPEN.from, r: OPEN.r, rise: OPEN.r }
    pierced(s, a, b, -0.6, M.frieze, [hole], GRANITE, THICK, SMOOTH, DEEP); ring(s, c, OPEN.r, OPEN.from, 0.24, DEEP, 0.05, SMOOTH, fine(14))
    for (const [p, q] of [[a, c - OPEN.r], [c + OPEN.r, b]]) { s.box(p - (p === a ? 0.06 : 0), M.band - 0.16, DEEP - THICK, q + (q === b ? 0.06 : 0), M.band + 0.06, DEEP + 0.08, SMOOTH); s.box(p, -0.6, DEEP, q, 0.62, DEEP + 0.05, SMOOTH, 'kb') }
    block(s, c - OPEN.r, c + OPEN.r, -0.6, 0.62, DEEP + 0.05, SMOOTH, 'kb', DEEP); block(s, c - OPEN.r - 0.05, c + OPEN.r + 0.05, 0.62, 0.74, DEEP + 0.1, SMOOTH, 'k', DEEP - 0.2)
    // Grilles, and the dark of the rooms behind them.
    const over = (u: number) => OPEN.from + Math.sqrt(Math.max(OPEN.r ** 2 - (u - c) ** 2, 0)); bars(s, c - OPEN.r + 0.02, c + OPEN.r - 0.02, OPEN.foot, over, DEEP - 0.2, [0.8, 1.08, M.band, 2.1]); quad(s, c - OPEN.r, c + OPEN.r, OPEN.foot, OPEN.from + OPEN.r, DEEP - THICK + 0.01, DARK)
  })
  for (const u of PILLARS) tuscan(s, u, LINE, 0.12, M.beam, 0.36)
  // The beam over them, a plain frieze, brackets, the cornice.
  s.box(-u0, M.beam, LINE - 0.42, u0, M.frieze, LINE + 0.42, SMOOTH, 'tlr'); const ends = half, line: Spot[] = [[-ends, 0], [-ends, DEEP], [ends, DEEP], [ends, 0]]
  run(s, line, [[0, M.frieze - 0.02], [0.06, M.frieze], [0.06, M.frieze + 0.1], [0, M.bracket], [0, M.cornice]], SMOOTH, false)
  run(s, line, [[0.56, M.cornice], [0.56, M.cornice + 0.16], [0.62, M.cornice + 0.2], [0.7, M.top - 0.08], [0.72, M.top]], SMOOTH, false); lid(s, [[-ends - 0.56, 0], [-ends - 0.56, DEEP + 0.56], [ends + 0.56, DEEP + 0.56], [ends + 0.56, 0]], M.cornice, SHADED, true)
  const gap = small ? 0.9 : 0.46, n = Math.round((2 * half) / gap); for (let i = 0; i <= n; i++) { const u = -half + 0.1 + ((2 * half - 0.2) * i) / n; slab(s, BRACKET.map(([w, v]): Spot => [w + DEEP, v]), u - 0.1, u + 0.1, SMOOTH, true) }
  lid(s, [[-ends - 0.72, 0], [-ends - 0.72, DEEP + 0.72], [ends + 0.72, DEEP + 0.72], [ends + 0.72, 0]], M.top, LEAD); run(s, [[-ends + 0.1, 0], [-ends + 0.1, DEEP - 0.1], [ends - 0.1, DEEP - 0.1], [ends - 0.1, 0]], [[0, M.top], [0, M.roof], [-0.05, M.roof + 0.03]], LEAD, false); lid(s, [[-ends + 0.15, 0], [-ends + 0.15, DEEP - 0.15], [ends - 0.15, DEEP - 0.15], [ends - 0.15, 0]], M.roof + 0.03, LEAD)
  // The board with the name.
  s.box(-2.95, M.top, DEEP - 0.55, 2.95, M.board, DEEP - 0.02, SMOOTH, 'b').box(-3.02, M.board, DEEP - 0.62, 3.02, M.board + 0.1, DEEP + 0.05, SMOOTH, '')
  if (front) { write(s, 'CONSEJO SUPERIOR DE INVESTIGACIONES CIENTIFICAS', 0, M.board - 0.3, DEEP - 0.016, 0.125, 0.022, INK, 0.006); write(s, 'REAL JARDIN BOTANICO', 0, M.top + 0.2, DEEP - 0.016, 0.28, 0.045, INK, 0.006) }
}
/** The short ends: outside a plain wall, towards the porch one with a door; between the columns iron, in the middle two leaves folded back. */
function ends(s: Shape, y: number) {
  both((e) => {
    const u = e * MURILLO.half, w = DEEP, out = (x: number, z0: number, z1: number, v0: number, v1: number, what: typeof SMOOTH, look: number) => s.flat(look > 0 ? [[x, v0, z1], [x, v0, z0], [x, v1, z0], [x, v1, z1]] : [[x, v0, z0], [x, v0, z1], [x, v1, z1], [x, v1, z0]], what)
    out(u, -w, w, -0.6, M.frieze, GRANITE, e); s.box(Math.min(u, u + e * 0.08), M.band - 0.16, -w - 0.08, Math.max(u, u + e * 0.08), M.band + 0.06, w + 0.08, SMOOTH); s.box(Math.min(u, u + e * 0.05), -0.6, -w - 0.05, Math.max(u, u + e * 0.05), 0.62, w + 0.05, SMOOTH)
    const a = e * INNER; out(a, -w, w, -0.6, M.frieze, GRANITE, -e); s.box(Math.min(a, a - e * 0.06), 0, -0.62, Math.max(a, a - e * 0.06), 2.6, 0.62, PALE); s.box(Math.min(a, a - e * 0.075), 0, -0.48, Math.max(a, a - e * 0.075), 2.45, 0.48, IRON)
    const n = 8; for (let i = 0; i <= n; i++) { const c = -w + 0.1 + ((2 * w - 0.2) * i) / n; s.box(Math.min(u, u + e * 0.45), M.bracket + 0.1, c - 0.1, Math.max(u, u + e * 0.45), M.cornice, c + 0.1, SMOOTH, 't') }
    // Iron from column to column; in the middle one passes.
    for (const [p, q] of [[1.86, 3.24], [3.96, INNER]]) { const [k, l] = [e * p, e * q].sort((x, y) => x - y); bars(s, k, l, 0.14, () => 2.95, -LINE, [0.2, 0.45, 1.5, 2.9]) }
    const [x, z] = placed(MURILLO.u, MURILLO.w, NORTH, e * 1.1, -LINE); s.stand(x, y, z, ORIGIN.turn + NORTH - Math.PI / 2); bars(s, 0.05, 1.2, 0.14, () => 2.95, 0, [0.2, 0.45, 1.5, 2.9]); on(s, MURILLO.u, MURILLO.w, y, NORTH)
  })
  const v = M.frieze - 0.12; s.flat([[-INNER, v, -DEEP], [INNER, v, -DEEP], [INNER, v, DEEP], [-INNER, v, DEEP]], SHADED)
}

/** Where a lantern hangs in the porch. */
const LAMP = { v: 3.85, power: 0.75 }
export const murillo = (lies: Ground): Thing => {
  const p = (a: number, b: number) => placed(MURILLO.u, MURILLO.w, NORTH, a, b), [lx, lz] = p(0, 0), high = lies(lx, lz), around = (e: number): Spot[] => [p(e * (INNER + 0.3), -DEEP + 0.3), p(e * (MURILLO.half - 0.3), -DEEP + 0.3), p(e * (MURILLO.half - 0.3), DEEP - 0.3), p(e * (INNER + 0.3), DEEP - 0.3), p(e * (INNER + 0.3), -DEEP + 0.3)]
  return {
    name: 'Puerta de Murillo', holes: [], room: [-8, -5, -2, 0, 2, 5, 8].map((a) => { const [x, z] = p(a, 0); return { x, z, r: 3.4 } }),
    posts: [...[-1, 1].flatMap((e) => divided(around(e), 0.7).map(([x, z]) => ({ x, z, r: 0.42 }))), ...PILLARS.flatMap((u) => [-1, 1].map((e) => { const [x, z] = p(u, e * LINE); return { x, z, r: 0.46 } })), ...[-1, 1].flatMap((e) => divided([p(e * 1.9, -LINE), p(e * INNER, -LINE)], 0.5).map(([x, z]) => ({ x, z, r: 0.22 })))],
    lamps: [{ x: lx, z: lz, high: LAMP.v, power: LAMP.power, tone: [1, 0.76, 0.48], reach: 18 }], halos: [{ x: lx, y: high + LAMP.v, z: lz, r: 0.7, tone: [0.62, 0.42, 0.19] }],
    build(s, ground) {
      const y = ground(lx, lz); on(s, MURILLO.u, MURILLO.w, y, NORTH); side(s, true); ends(s, y); lantern(s, 0, LAMP.v + 0.25, 0, M.frieze - 0.12 - LAMP.v - 0.25, 1.5); for (const e of [-1, 1]) s.box(e > 0 ? 0 : -INNER, -0.5, -DEEP + 0.05, e > 0 ? INNER : 0, 0.02, DEEP - 0.05, WORN, 'b')
      on(s, MURILLO.u, MURILLO.w, y, 0); side(s, false); s.stand(0, 0, 0)
    },
  }
}
