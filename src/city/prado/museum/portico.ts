/** The portico of Velázquez: six great columns under a plain beam with the name of the house, a ceiling of stone with diamonds and coins under the ledge, the block with the relief on top, the flag. */
import { small } from '../../../core/small'
import { grown, lid, run } from '../../espana/mould'
import { ledge } from '../../oriente/opera/plan'
import type { P3, Paint, Shape } from '../../shape'
import type { Spot } from '../../thing'
import { along, barred, BRICK, carve, DARK, EAVES, FLOOR, FOOT, FRIEZE, GALLERY, LEAD, lettered, moulding, on, own, PALE, pane, plain, PORTICO, reveal, SASH, SHADED, shaft, SMOOTH, STONE, teeth, WEST, ZINC, type Form } from './plan'

/** The columns from the middle outwards; how far they stand before the axes' zero; their beam from and to, the edge of its ledge. */
export const COLUMNS = [-8.5, -5.23, -1.96, 1.96, 5.23, 8.5], ROW = -1.8, BEAM = 9.65, TOP = 12.78
const THICK = 0.6, OUT = 1.28, { half: HALF, front: FRONT, wall: WALL } = PORTICO
/** The block with the relief: half as wide as it is, its front; the field of the relief: half its width, from, to. */
export const RELIEF = { half: 6.05, front: -2.5, field: 5.28, from: 13.32, to: 15.46 }
const ENTABLATURE: Form = [[-0.3, BEAM], [0, BEAM], [0, 10.24], [0.09, 10.28], [0.09, 10.42], [0, 10.44], [0, 11.5], [0.08, 11.55], [0.08, 11.66], [0.12, 11.67], [0.12, 11.96], [0.24, 12.02], [1.06, 12.04], [1.06, 12.36], [1.14, 12.42], [1.24, 12.6], [OUT, 12.66], [OUT, TOP]]
const UPPER: Form = [[0, 15.72], [0.1, 15.74], [0.1, 15.98], [0.2, 16.04], [0.34, 16.2], [0.4, 16.24], [0.4, 16.44], [0.52, 16.5], [0.98, 16.56], [1, 16.9], [1.1, 16.98], [1.18, 17.3], [1.18, EAVES]]
const flat = (s: Shape, [a, b, c, d]: number[], w: number, what: Paint) => s.flat([[a, c, w], [b, c, w], [b, d, w], [a, d, w]], what)

/** A slit framed in brick, in a field of white stone. */
function slit(s: Shape, c: number, v0: number, v1: number, half = 0.2, bars = true) {
  const hole = [c - half, c + half, v0, v1]
  s.box(c - half - 0.78, v0 - 0.8, 0, c + half + 0.78, v1 + 0.76, 0.03, PALE, 'k').box(c - half - 0.32, v0 - 0.34, 0.03, c + half + 0.32, v1 + 0.34, 0.04, BRICK, 'k'); flat(s, hole, 0.044, DARK); if (bars) barred(s, hole, 0.06, 0.13, [0.5])
}
/** Under the ledge, by turns: a diamond with a rose, twelve coins; laid out along a line and across it, seen from below. */
function soffit(s: Shape, long: number, v: number) {
  if (small) return
  along(0, long, 0.64, (u, i) => {
    const w = 0.64, p = (x: number, y: number, d = 0): P3 => [u + x, v - d, w + y], q = 0.27, down = (a: P3, b: P3, c: P3, d: P3) => s.flat([a, b, c, d], SMOOTH)
    for (const [x0, y0, x1, y1] of [[-0.32, -q - 0.05, 0.32, -q], [-0.32, q, 0.32, q + 0.05], [-0.32, -q, -q, q], [q, -q, 0.32, q]]) down(p(x0, y0, 0.03), p(x1, y0, 0.03), p(x1, y1, 0.03), p(x0, y1, 0.03))
    const coin = (x: number, y: number, r: number, n: number) => { s.flat(Array.from({ length: n }, (_, k): P3 => { const a = (k / n) * Math.PI * 2; return p(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.035) }), SMOOTH); for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, b = ((k + 1) / n) * Math.PI * 2; s.flat([p(x + Math.cos(b) * r, y + Math.sin(b) * r, 0.035), p(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.035), p(x + Math.cos(a) * r, y + Math.sin(a) * r), p(x + Math.cos(b) * r, y + Math.sin(b) * r)], SHADED) } }
    if (i % 2) { for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) coin(-0.18 + a * 0.12, -0.15 + b * 0.15, 0.05, 6); return }
    for (const [x0, y0, x1, y1] of [[0, -1, 1, 0], [1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1]]) { const k = 0.23, m = 0.15; down(p(x0 * m, y0 * m, 0.035), p(x0 * k, y0 * k, 0.035), p(x1 * k, y1 * k, 0.035), p(x1 * m, y1 * m, 0.035)); s.flat([p(x1 * k, y1 * k, 0.035), p(x0 * k, y0 * k, 0.035), p(x0 * k, y0 * k), p(x1 * k, y1 * k)], SHADED) }
    coin(0, 0, 0.09, 8); coin(0, 0, 0.04, 6)
  })
}

/** What stands behind the columns: a wall with flat piers, the great door deep in its middle, two smaller ones. */
function inside(s: Shape, foot: number) {
  const door = [-1.5, 1.5, foot, 6.6], doors = [-3.6, 3.6].map((c) => [c - 0.75, c + 0.75, foot, 3.5]), deep = 1.3
  plain(s, -HALF, HALF, -1, BEAM, [door, ...doors], STONE); reveal(s, door, 0, deep, SMOOTH)
  // Grey leaves with panels, lights over them.
  s.box(-1.5, foot, -deep - 0.1, 1.5, 4.7, -deep, SASH, 'kb').box(-1.5, 4.7, -deep, 1.5, 4.95, -deep + 0.16, SMOOTH, 'klr'); pane(s, [-1.5, 1.5, 4.95, 6.6], -deep, 0.789); barred(s, [-1.5, 1.5, 4.95, 6.6], -deep + 0.06, 0.3, [0.5])
  for (const e of [-1, 1]) for (const [a, b] of [[0.3, 1.5], [1.75, 3.2], [3.45, 4.5]]) s.box(e < 0 ? -1.35 : 0.15, a, -deep, e < 0 ? -0.15 : 1.35, b, -deep + 0.05, SASH, 'k')
  for (const h of doors) { reveal(s, h, 0, 0.3, SMOOTH); s.box(h[0], h[2], -0.35, h[1], h[3], -0.3, SASH, 'kb'); for (const [a, b] of [[0.4, 1.6], [1.8, 3.3]]) for (const e of [0, 1]) s.box(h[0] + 0.1 + e * 0.68, a, -0.3, h[0] + 0.72 + e * 0.68, b, -0.26, SASH, 'k'); s.box(h[0] - 0.22, h[3], 0, h[1] + 0.22, h[3] + 0.3, 0.1, SMOOTH, 'k'); const c = (h[0] + h[1]) / 2; s.box(c - 1.05, 4.4, 0, c + 1.05, 5.7, 0.05, PALE, 'k') }
  moulding(s, -HALF, HALF, [[0, 6.1], [0.1, 6.14], [0.16, 6.5], [0.24, 6.6], [0.24, 6.8], [0, 6.9]], SMOOTH, 0, 0, '')
  for (const c of [-7.05, -3.6, 3.6, 7.05]) slit(s, c, 7.9, 8.5, 0.24)
  for (const u of COLUMNS) { s.box(u - 0.52, foot, 0, u + 0.52, 9, 0.16, SMOOTH, 'ktb').box(u - 0.6, 9, 0, u + 0.6, 9.4, 0.24, PALE, 'k').box(u - 0.68, 9.4, 0, u + 0.68, BEAM, 0.32, PALE, 'kt') }
}

export function portico(s: Shape, ground: number) {
  const foot = 0.16, high = small ? 10 : 30
  on(s, 0, 0, WEST)
  // The step, the columns, two square piers on either side.
  s.box(-HALF - 0.6, -1.6, WALL - 1.3, HALF + 0.6, foot, -0.7, STONE, 'kb').box(-HALF - 0.95, -1.6, WALL, HALF + 0.95, Math.max(ground + 0.1, 0.02), -0.3, STONE, 'kb')
  for (const u of COLUMNS) { shaft(s, u, ROW, foot, 8.95, THICK, high); s.lathe([[THICK * 0.86, 8.93], [THICK * 0.99, 8.97], [THICK * 0.99, 9.04], [THICK * 0.88, 9.08], [THICK * 0.9, 9.16], [THICK * 1.12, 9.3], [THICK * 1.3, 9.4], [THICK * 1.32, 9.44]], high, PALE, u, ROW).box(u - 0.84, 9.44, ROW - 0.84, u + 0.84, BEAM, ROW + 0.84, PALE, 't') }
  for (const e of [-1, 1]) {
    const c = e * 8.5, w = WALL + 1.15, box = (k: number): Spot[] => [[c - k, w + k], [c + k, w + k], [c + k, w - k], [c - k, w - k]]
    s.box(c - 0.55, foot, w - 0.55, c + 0.55, 9, w + 0.55, SMOOTH, 'tb'); run(s, box(0.55), [[0.1, foot], [0.1, foot + 0.3], [0, foot + 0.42]], SMOOTH); run(s, box(0.55), [[0, 8.86], [0.06, 8.9], [0.06, 8.98], [0.02, 9.02], [0.05, 9.14], [0.22, 9.34], [0.24, 9.44], [0.3, 9.44], [0.3, BEAM]], PALE)
  }
  s.flat([[-HALF, BEAM, WALL], [HALF, BEAM, WALL], [HALF, BEAM, FRONT], [-HALF, BEAM, FRONT]], SHADED); for (const u of COLUMNS) s.box(u - 0.5, BEAM - 0.02, WALL, u + 0.5, BEAM + 0.02, ROW - 0.6, SMOOTH, 'ktflr')
  on(s, 0, WALL, WEST); inside(s, foot)
  let mark = s.corners
  // The beam goes round three sides; its ledge ends against the block behind.
  on(s, 0, 0, WEST); const back = WALL - 1.25, line: Spot[] = [[-HALF, back], [-HALF, FRONT], [HALF, FRONT], [HALF, back]]
  run(s, line, ENTABLATURE, SMOOTH, false)
  for (const e of [-1, 1]) { const cap = ENTABLATURE.map(([o, v]): P3 => [e * (HALF + o), v, back]); s.flat(e < 0 ? cap : cap.reverse(), SMOOTH) }
  lid(s, [[-HALF - OUT, back], [-HALF - OUT, FRONT + OUT], [HALF + OUT, FRONT + OUT], [HALF + OUT, back]], TOP, LEAD)
  on(s, 0, FRONT, WEST); teeth(s, -HALF - 0.1, HALF + 0.1, 11.68, 11.93, 0.1, 0.25, 0.22); lettered(s, 'MUSEO DEL PRADO', 0, 10.62, 0.01, 0.7, 0.09, 0.3)
  on(s, -HALF - 1.2, FRONT, WEST); soffit(s, HALF * 2 + 2.4, 12.03)
  for (const e of [-1, 1]) {
    const long = FRONT - back; on(s, e * HALF, e > 0 ? FRONT : back, e > 0 ? 1 : 3); teeth(s, 0, long, 11.68, 11.93, 0.1, 0.25, 0.22); soffit(s, long - (small ? 0 : 0.02), 12.03)
    // Fields with three grooves each over a row of drops, on the sides only.
    for (const q of [0.1, 0.42, 0.74]) { const c = (e > 0 ? q : 1 - q) * long; s.box(c - 0.42, 10.44, 0, c + 0.42, 11.5, 0.05, SMOOTH, 'k'); if (!small) for (const d of [-0.2, 0.06]) s.box(c + d, 10.44, 0.05, c + d + 0.14, 11.36, 0.055, SHADED, 'klrtb'); if (!small) for (let k = 0; k < 6; k++) s.lathe([[0.05, 10.12], [0.03, 10.24]], 5, SMOOTH, c - 0.33 + k * 0.132, 0.05) }
  }
  ledge(s, mark, FOOT, BEAM - 3); mark = s.corners

  // The block behind, from the ground to its cornice: windows like slits in brick and white stone.
  for (const e of [-1, 1]) {
    const long = WALL - GALLERY.front, more = GALLERY.front - GALLERY.top; on(s, e * HALF, e > 0 ? WALL : GALLERY.front, e > 0 ? 1 : 3)
    plain(s, 0, long, -2, EAVES, [], STONE); on(s, e * HALF, e > 0 ? WALL : GALLERY.top, e > 0 ? 1 : 3); plain(s, 0, long + more, 13, EAVES, [], STONE)
    on(s, e * HALF, e > 0 ? WALL : GALLERY.front, e > 0 ? 1 : 3); const c = e > 0 ? 1.75 : long - 1.75
    slit(s, c, 2.6, 4.2, 0.16, false); slit(s, c, 7.95, 9.5, 0.16); slit(s, c, 14.3, 14.95, 0.2); moulding(s, 0, long, [[0, 5.92], [0.06, 5.93], [0.06, 6.3], [0.14, 6.35], [0.18, 6.5], [0.28, 6.55], [0.3, 6.74], [0.36, 6.8], [0.36, 6.9], [0, FLOOR]], SMOOTH, 0, 0, '')
    for (const [a, b] of [[0, 0.7]]) { const [p, q] = e > 0 ? [a, b] : [long - b, long - a]; s.box(p, 13, 0, q, 15.72, 0.09, SMOOTH, 'ktb') }
    // The part of its front beside the relief, and the sides of the relief's own block.
    on(s, 0, WALL, WEST); const [a, b] = e > 0 ? [RELIEF.half, HALF] : [-HALF, -RELIEF.half]; plain(s, a, b, TOP - 0.4, EAVES, [], STONE); slit(s, (a + b) / 2 - e * 0.2, 14.3, 14.95, 0.2); s.box(e > 0 ? HALF - 0.7 : -HALF - 0.09, TOP, 0, e > 0 ? HALF + 0.09 : -HALF + 0.7, 15.72, 0.09, SMOOTH, 'ktb')
    const deep = RELIEF.front - WALL; on(s, e * RELIEF.half, e > 0 ? RELIEF.front : WALL, e > 0 ? 1 : 3); plain(s, 0, deep, TOP - 0.4, EAVES, [], STONE); slit(s, e > 0 ? deep - 1.35 : 1.35, 14.3, 14.95, 0.24); s.box(e > 0 ? -0.09 : deep - 0.85, TOP, 0, e > 0 ? 0.85 : deep + 0.09, 15.72, 0.09, SMOOTH, 'ktb')
  }
  on(s, 0, RELIEF.front, WEST); const { half, field, from, to } = RELIEF, hole = [-field, field, from, to]
  plain(s, -half, half, TOP - 0.4, EAVES, [hole], STONE); reveal(s, hole, 0, 0.26, SMOOTH); flat(s, hole, -0.26, PALE); carve(s, 'homage', 0, from + 0.005, -0.255); for (const e of [-1, 1]) s.box(e < 0 ? -half - 0.09 : field + 0.16, TOP, 0, e < 0 ? -field - 0.16 : half + 0.09, 15.72, 0.09, SMOOTH, 'ktb')
  s.box(-half - 0.09, TOP, 0, half + 0.09, TOP + 0.34, 0.16, SMOOTH, 'kb')
  // One cornice round all of it, and the stepped roofs of zinc.
  on(s, 0, 0, WEST); const hull: Spot[] = [[-HALF, GALLERY.top], [-HALF, WALL], [-half, WALL], [-half, RELIEF.front], [half, RELIEF.front], [half, WALL], [HALF, WALL], [HALF, GALLERY.top]]
  run(s, hull, UPPER, SMOOTH, false); ledge(s, mark, FOOT, TOP); lid(s, grown([...hull], 1.18), EAVES + 0.01, LEAD)
  steps(s, [[-half - 0.2, RELIEF.front + 0.2], [half + 0.2, RELIEF.front + 0.2], [half + 0.2, WALL - 1], [-half - 0.2, WALL - 1]], [[0, EAVES], [0, 17.8], [-0.9, 17.9], [-0.9, 18.25], [-1.5, 18.4]]); steps(s, [[-HALF + 0.2, WALL - 0.1], [HALF - 0.2, WALL - 0.1], [HALF - 0.2, GALLERY.top - 2], [-HALF + 0.2, GALLERY.top - 2]], [[0, EAVES], [0, 17.75], [-3.2, 18.9]])
  s.lathe([[0.09, 17.4], [0.045, MAST.top], [0.08, MAST.top + 0.05], [0.001, MAST.top + 0.2]], 6, ZINC, 0, MAST.w)
}
function steps(s: Shape, line: Spot[], form: Form) { run(s, line, form, ZINC); const [o, v] = form[form.length - 1]; lid(s, grown(line, o), v, ZINC) }
export const MAST = { w: -5.2, top: 25.2 }
/** The number behind a pane that no other has. */
export const seedOf = (i: number) => own(i, 77)
export { FRIEZE, carve }
