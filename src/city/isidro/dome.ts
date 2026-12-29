/** The great dome of San Isidro, the first one in Spain that was built of wood and plaster under slate, by Brother Francisco Bautista: a square over the crossing, a white drum with eight sides, a course of sunk panels, slate in eight curved fields, a lantern between scrolls, a needle of lead with a ball and a vane. */
import { small } from '../../core/small'
import { cross } from '../almudena/towers'
import { quad } from '../cortes/plan'
import { opened, own } from '../espana/houses/plan'
import { lid, run, slab } from '../espana/mould'
import { framed, ledge, plain } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { ARMED, BASE, DOMED, eight, LEAD, octagon, on, RIB, RIM, SHADED, sides, SLATE, WHITE, ZINC, type Form } from './plan'
import { CROSSING, DOME, DRUM } from './places'

/** From the middle out to a side of the drum, and half as wide as that side is; the same of the lantern. */
const FAR = DRUM * Math.cos(Math.PI / 8), SIDE = DRUM * Math.sin(Math.PI / 8), LAMP = 2.1, PANE = LAMP * Math.tan(Math.PI / 8)
const { square, drum, attic, foot, sill, cornice, cap, neck, ball, vane } = DOMED

/** A sunk field in a raised edge. */
function field(s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, thick = 0.09, out = 0.05) {
  for (const [a, b, c, d] of [[u0, u1, v0, v0 + thick], [u0, u1, v1 - thick, v1], [u0, u0 + thick, v0 + thick, v1 - thick], [u1 - thick, u1, v0 + thick, v1 - thick]]) s.box(a, c, w, b, d, w + out, RIM, 'k')
}
/** A curved roof of slate in eight fields with a rib on every edge: rows of how far out and how high. */
function hood(s: Shape, rows: Spot[], rib: number) {
  const rim = octagon(1), at = ([x, z]: Spot, [r, y]: Spot): P3 => [x * r, y, z * r]
  rim.forEach((a, i) => { const b = rim[(i + 1) % 8]; for (let j = 0; j + 1 < rows.length; j++) { s.flat([at(a, rows[j]), at(b, rows[j]), at(b, rows[j + 1]), at(a, rows[j + 1])], SLATE); s.bar(at(a, rows[j]), at(a, rows[j + 1]), rib, rib * 0.55, RIB) } })
}

export function dome(s: Shape) {
  const [u, w] = DOME, from = s.corners
  // The square under it, white, with a pillar at every corner.
  sides(s, DOME, CROSSING, () => { quad(s, -CROSSING, CROSSING, ARMED[0] - 1, square - 0.5, 0, WHITE); for (const e of [-1, 1]) { s.box(e * (CROSSING - 0.55) - 0.55, ARMED[0] - 1, 0, e * (CROSSING - 0.55) + 0.55, square - 0.8, 0.09, RIM, 'kb'); field(s, e * 5.2 - 2.9, e * 5.2 + 2.9, 21.6, square - 1.5, 0) } })
  on(s, u, w); run(s, [[-CROSSING, CROSSING], [CROSSING, CROSSING], [CROSSING, -CROSSING], [-CROSSING, -CROSSING]], [[0, square - 0.9], [0.1, square - 0.84], [0.12, square - 0.5], [0.34, square - 0.34], [0.4, square - 0.06], [-0.4, square + 0.02], [-3, square + 0.5]], RIM)
  // The drum: pillars at its corners, a window in an eared frame on every side.
  const v0 = square, hole = [-0.82, 0.82, 27.2, 30.1]
  eight(s, DOME, FAR, (k) => {
    plain(s, -SIDE, SIDE, v0, drum - 0.9, [hole], WHITE); opened(s, hole, 0.42, own(91, k), RIM, SHADED, 2, [0.34, 0.68]); framed(s, hole, 0, 0.26, 0.1, RIM); s.box(-1.3, hole[3] + 0.02, 0, 1.3, hole[3] + 0.36, 0.08, RIM, 'k').box(-1.36, hole[2] - 0.3, 0, 1.36, hole[2] - 0.06, 0.2, RIM, 'k')
    for (const e of [-1, 1]) { s.box(e * (SIDE - 0.5) - 0.5, v0, 0, e * (SIDE - 0.5) + 0.5, drum - 0.9, 0.13, WHITE, 'kbt').box(e * (SIDE - 0.5) - 0.54, v0, 0, e * (SIDE - 0.5) + 0.54, v0 + 0.55, 0.2, RIM, 'kb').box(e * (SIDE - 0.5) - 0.54, drum - 1.15, 0, e * (SIDE - 0.5) + 0.54, drum - 0.95, 0.2, RIM, 'k'); if (!small) field(s, Math.min(e * 1.62, e * 2.62), Math.max(e * 1.62, e * 2.62), 26.5, drum - 1.7, 0) }
  })
  on(s, u, w); const around: Form = [[0, drum - 0.95], [0.16, drum - 0.92], [0.18, drum - 0.62], [0.3, drum - 0.5], [0.34, drum - 0.36], [0.72, drum - 0.2], [0.78, drum - 0.02], [-0.5, drum + 0.14]]; run(s, octagon(FAR), around, RIM)
  // The course over it.
  eight(s, DOME, FAR - 0.25, (k) => { const h = (FAR - 0.25) * Math.tan(Math.PI / 8); quad(s, -h, h, drum, attic, 0, WHITE); field(s, -h + 0.9, h - 0.9, drum + 0.9, attic - 1.05, 0, 0.12, 0.07); for (const e of [-1, 1]) s.box(e * (h - 0.42) - 0.42, drum, 0, e * (h - 0.42) + 0.42, attic - 0.3, 0.07, WHITE, 'kbt'); if (!k && !small) s.box(-0.02, drum, 0.1, 0.02, foot - 5, 0.14, RIB, 'tb') })
  on(s, u, w); run(s, octagon(FAR - 0.25), [[0, attic - 0.55], [0.1, attic - 0.5], [0.12, attic - 0.28], [0.34, attic - 0.12], [0.4, attic + 0.06], [-0.4, attic + 0.12]], RIM)
  // Slate, steep at its foot and flat at the top, a little drawn out over the gutter.
  const n = small ? 6 : 13, end = Math.acos(2.95 / 9.15), high = (foot - attic - 0.1) / Math.sin(end); hood(s, [[9.42, attic + 0.02], ...Array.from({ length: n + 1 }, (_, i): Spot => { const a = (i / n) * end; return [Math.cos(a) * 9.15, attic + 0.12 + Math.sin(a) * high] })], 0.24)
  // The lantern: a step of lead, windows between scrolls that prop its corners.
  run(s, octagon(2.7), [[0.24, foot - 0.3], [0.3, foot + 0.1], [0.34, foot + 0.5], [0.62, foot + 0.72], [0.66, foot + 1], [0.3, foot + 1.12], [0.2, sill - 0.1], [-0.4, sill]], LEAD)
  eight(s, DOME, LAMP, (k) => { const h = [-0.44, 0.44, sill + 0.35, 48.15]; plain(s, -PANE, PANE, sill - 0.1, cornice - 0.4, [h], WHITE); opened(s, h, 0.2, own(97, k), RIM, SHADED, 1, [0.5]); field(s, -0.52, 0.52, 48.5, cornice - 0.75, 0, 0.07, 0.04); s.box(-0.54, h[3], 0, 0.54, h[3] + 0.14, 0.08, RIM, 'k') })
  eight(s, DOME, LAMP / Math.cos(Math.PI / 8), () => { const curve: Spot[] = [[-0.1, sill - 0.05], [0.72, sill - 0.05], [0.78, sill + 0.3], [0.6, sill + 0.66], [0.34, sill + 1], [0.22, sill + 1.6], [0.3, sill + 2.1], [0.2, sill + 2.4], [-0.1, sill + 2.45]]; slab(s, curve, -0.17, 0.17, RIM, true); s.box(-0.14, sill + 2.4, -0.2, 0.14, cornice - 0.4, 0.05, RIM, 'kbt') }, Math.PI / 8)
  on(s, u, w); run(s, octagon(LAMP), [[0, cornice - 0.45], [0.14, cornice - 0.4], [0.16, cornice - 0.2], [0.34, cornice - 0.08], [0.38, cornice + 0.08], [-0.3, cornice + 0.14]], RIM)
  hood(s, [[2.4, cornice + 0.1], [2.26, cornice + 0.4], [2, cornice + 0.95], [1.62, cornice + 1.5], [1.2, cornice + 2.02], [0.72, cap - 0.1]], 0.12)
  run(s, octagon(0.62), [[0.14, cap - 0.24], [0.3, cap - 0.1], [0.34, cap + 0.12], [0.14, cap + 0.26], [0, cap + 0.7], [-0.1, cap + 1.5], [-0.26, neck - 0.8], [-0.1, neck - 0.66], [-0.08, neck - 0.42], [-0.34, neck - 0.3], [-0.52, neck]], LEAD); ledge(s, from, BASE, attic)
  s.lathe(Array.from({ length: 9 }, (_, i): Spot => { const a = -Math.PI / 2 + (i / 8) * Math.PI; return [Math.cos(a) * 0.58, ball + 0.05 + Math.sin(a) * 0.58] }), small ? 10 : 18, ZINC); cross(s, ball + 0.6, vane, 0.7, true); lid(s, octagon(0.3), neck, LEAD)
}
