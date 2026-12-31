/** The gabled front of the church on the Calle de Alcalá: the great door under its arch, the Virgin in a niche over it, the round window like a flower between the two saints of the order, the shield under the gable, scrolls along its edge and a cross of stone on its point. */
import { small } from '../../core/small'
import { cell, disc, hoop } from '../almudena/body'
import { jambs } from '../academia/plan'
import { along, whorl } from '../armeria/iron'
import { dragged } from '../cibeles/masonry'
import { coin, quad } from '../cortes/plan'
import { slab } from '../espana/mould'
import { moulding, pane } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { ridged, studded } from '../villa/brickwork'
import { block, boss, both, brow, carve, CLAY, CORNICE, CREAMY, CROSS, crowned, DARK, DARKER, DOOR, EVEN, fine, footing, FRIEZE, GILT, GRANITE, HALF, medal, niche, on, PALER, pillar, pinnacle, PLINTH, quoins, RED, round, SHADED, soffit, STAMP, STEP, STRING, string, TIP, TOP, UPPER, wall, worn } from './plan'

/** The great door, the niche over it, the round window, the niches of the two saints: where they are, half as wide, where their rounds begin. */
export const DOORWAY = { half: 1.28, from: 4.24 }, NICHE = { half: 0.55, foot: 7.27, from: 8.76 }, ROSE = { v: 12.62, r: 1.27, out: 1.58 }, SAINT = { u: 3.98, half: 0.6, foot: 11.1, from: 13 }

/** The door: two leaves of dark wood, a worn carving in the round over them, a deep arch of clay between pillars that carry a shelf. */
function door(s: Shape) {
  const { half: r, from } = DOORWAY, deep = 0.5
  round(s, -HALF, HALF, PLINTH, 6.95, 0, r, from, PLINTH, 0, RED); jambs(s, [-r, r, -0.2, from], 0.1, deep + 0.1, CLAY); soffit(s, 0, r, from, 0.02, deep, CLAY)
  studded(s, [-r, r, -0.2, from - 0.12], -deep, DOOR); s.box(-r, from - 0.12, -deep, r, from + 0.1, -deep + 0.16, CLAY, 'klr'); worn(s, 0, r, from + 0.08, -deep + 0.05, 1)
  for (const [k, wide, out] of [[r, 0.3, 0.1], [r + 0.3, 0.12, 0.2], [r + 0.42, 0.28, 0.15]]) { hoop(s, 0, from, k, 0, wide, out, CLAY, false, fine(28)); both((e) => block(s, e * k, e * (k + wide), PLINTH, from, out, CLAY)) }
  both((e) => { block(s, e * (r - 0.02), e * (r + 0.74), PLINTH, PLINTH + 0.42, 0.26); block(s, e * (r - 0.02), e * (r + 0.74), from - 0.16, from, 0.26); medal(s, e * 1.86, 6.02, 0.36)
    // Corners of leaves beside the arch.
    if (!small) for (const [x, y, a] of [[0.95, 6.25, 0], [1.88, 5.05, 1]] as const) { const p: P3[] = a ? [[e * x, y, 0.04], [e * (x + 0.42), y + 0.5, 0.04], [e * x, y + 0.5, 0.04]] : [[e * x, y, 0.04], [e * (x + 0.5), y + 0.42, 0.04], [e * (x - 0.36), y + 0.42, 0.04]]; s.flat(p, CLAY, true); boss(s, e * (x + (a ? 0.14 : 0.04)), y + 0.3, 0.05, 0.1, PALER) }
    for (const u of [2.7, 3.22]) { block(s, e * (u - 0.24), e * (u + 0.24), PLINTH, 2.05, 0.1); quad(s, Math.min(e * (u - 0.15), e * (u + 0.15)), Math.max(e * (u - 0.15), e * (u + 0.15)), 1.1, 1.85, 0.104, EVEN); pillar(s, e * u, 2.05, 6.18, 0.19) }
    block(s, e * 2.44, e * 3.48, 6.18, 6.26, 0.24); block(s, e * 2.5, e * 3.42, 6.26, 6.95, 0.12); carve(s, 'cherub', e * 2.96, 6.62, 0.13, 0.42) })
  const shelf = (a: number, b: number, w: number) => moulding(s, a, b, [[0, 6.9], [w + 0.08, 6.92], [w + 0.1, 7.02], [w + 0.28, 7.12], [w + 0.32, 7.25], [0, 7.29]], CLAY); shelf(-3.6, 3.6, 0); both((e) => shelf(Math.min(e * 2.36, e * 3.62), Math.max(e * 2.36, e * 3.62), 0.16)); quad(s, -HALF, HALF, 6.9, 7.27, 0, RED)
}
/** Our Lady in her niche, between two flat pillars and two scrolls with vases beside them. */
function lady(s: Shape) {
  const { half: r, foot, from } = NICHE, top = CORNICE[0]
  round(s, -1.02, 1.02, foot, top, 0, r, from, foot, 0.03, CLAY); niche(s, 0, r, foot, from, 0.03, 0.5); hoop(s, 0, from, r, 0.03, 0.09, 0.05, CLAY, false, fine(16))
  quad(s, -HALF, -1.02, foot, FRIEZE - 0.1, 0, RED); quad(s, 1.02, HALF, foot, FRIEZE - 0.1, 0, RED); block(s, -0.32, 0.32, foot, foot + 0.2, 0.2); carve(s, 'virgin', 0, foot + 0.2, -0.06, 0.8)
  // Twelve stars about her head.
  if (!small) s.tube(along(16, (t): P3 => { const a = t * Math.PI * 2; return [Math.cos(a) * 0.2, foot + 1.72 + Math.sin(a) * 0.2, -0.03] }), 0.012, GILT, 4)
  both((e) => { pillar(s, e * 0.82, foot, FRIEZE - 0.06, 0.14, 0.03); block(s, e * 0.62, e * 1.04, FRIEZE - 0.06, FRIEZE + 0.02, 0.2)
    const line: Spot[] = small ? [[1.04, 0], [2.4, 0], [2.3, 0.4], [1.5, 0.75], [1.35, 1.5], [1.04, 1.5]] : [[1.04, 0], [2.42, 0], [2.52, 0.22], [2.4, 0.46], [2.12, 0.5], [1.86, 0.62], [1.7, 0.86], [1.66, 1.12], [1.56, 1.36], [1.34, 1.5], [1.04, 1.46]]
    slab(s, line.map(([u, v]): Spot => [e * u, foot + v]), 0, 0.07, CLAY, false, 'k'); if (!small) { whorl(s, e * 2.22, foot + 0.24, 0.1, 0.22, Math.PI / 2, e * -1.4, 0.05, CLAY); whorl(s, e * 1.36, foot + 1.28, 0.1, 0.2, -Math.PI / 2, e * 1.3, 0.05, CLAY); s.tube([[e * 2.2, foot + 0.48, 0.09], [e * 1.86, foot + 0.6, 0.09], [e * 1.66, foot + 0.9, 0.09], [e * 1.6, foot + 1.24, 0.09]], 0.045, CLAY, 5); boss(s, e * 1.42, foot + 0.42, 0.075, 0.2, PALER); boss(s, e * 1.76, foot + 0.26, 0.075, 0.13, PALER); boss(s, e * 1.3, foot + 0.84, 0.075, 0.13, PALER) }
    pinnacle(s, e * 2.96, foot + 0.02, 0.24, 0.86, CLAY) })
}
/** The round window: a flower of eight looped petals of pale stone, half of them drops, half of them lances. */
function rose(s: Shape) {
  const { v, r, out } = ROSE, pale = CREAMY, w = 0.04
  cell(s, -1.87, 1.87, STRING[1], UPPER - 0.1, w, disc(0, v, r), 0.42, CLAY, PALER); pane(s, [-r, r, v - r, v + r], w - 0.36, 0.7); hoop(s, 0, v, r, w, out - r, 0.16, pale, true, fine(40))
  // Lead between the panes.
  if (!small) for (let i = -4; i <= 4; i++) { const x = i * 0.28, h = Math.sqrt(r * r - x * x); s.box(x - 0.012, v - h, w - 0.35, x + 0.012, v + h, w - 0.33, DARK, 'ktb').box(-h, v + x - 0.012, w - 0.35, h, v + x + 0.012, w - 0.33, DARK, 'klr') }
  const at = (a: number, d: number, q = 0): P3 => [Math.sin(a) * d + Math.cos(a) * q, v + Math.cos(a) * d - Math.sin(a) * q, w - 0.12]
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4
    if (k % 2) s.tube(along(small ? 8 : 22, (t): P3 => { const q = t * Math.PI * 2; return at(a, 0.28 + 0.44 * (1 - Math.cos(q)), 0.36 * Math.sin(q) * Math.abs(Math.sin(q / 2))) }), 0.052, pale, small ? 4 : 6)
    else { s.tube([at(a, 0), at(a, 0.6), at(a, 1), at(a, r)], [0.05, 0.05, 0.075, 0.03], pale, small ? 4 : 6); if (!small) for (const e of [-1, 1]) s.tube([at(a, 0.42, e * 0.02), at(a, 0.5, e * 0.13), at(a, 0.4, e * 0.2), at(a, 0.32, e * 0.14)], 0.032, pale, 5) }
  }
  coin(s, 0, v, w - 0.05, 0.1, pale)
  // Flat rounds in the corners of the field.
  both((e) => { for (const y of [STRING[1] + 0.36, UPPER - 0.46]) hoop(s, e * 1.44, y, 0.24, w, 0.05, 0.04, CLAY, true, fine(16)) })
}
/** A saint in his niche under a shell, small pillars beside it, a drop under its foot. */
function saint(s: Shape, e: 1 | -1) {
  const { half: r, foot, from } = SAINT, c = e * SAINT.u, [a, b] = e > 0 ? [1.87, HALF] : [-HALF, -1.87]
  round(s, a, b, STRING[1], UPPER - 0.1, c, r, from, foot, 0, RED); niche(s, c, r, foot, from, 0, 0.52); hoop(s, c, from, r, 0, 0.2, 0.13, CLAY, false, fine(20)); if (!small) hoop(s, c, from, r + 0.2, 0, 0.07, 0.2, CLAY, false, fine(20))
  for (const q of [-1, 1]) { const u = c + q * (r + 0.13); block(s, u - 0.11, u + 0.11, STRING[1], from - 0.12, 0.08); block(s, u - 0.17, u + 0.17, from - 0.12, from, 0.17); if (!small) for (let v = STRING[1] + 0.3; v < from - 0.3; v += 0.27) boss(s, u, v, 0.08, 0.07, PALER) }
  block(s, c - 0.5, c + 0.5, foot - 0.2, foot + 0.1, 0.3, GRANITE); block(s, c - 0.42, c + 0.42, foot + 0.1, foot + 0.2, 0.24, CREAMY); carve(s, e < 0 ? 'alferez' : 'abad', c, foot + 0.2, -0.02, 1)
  // The drop under it.
  s.flat([[c - 0.62, STRING[0] - 0.02, 0.06], [c - 0.3, STRING[0] - 0.24, 0.05], [c, STRING[0] - 0.42, 0.04], [c + 0.3, STRING[0] - 0.24, 0.05], [c + 0.62, STRING[0] - 0.02, 0.06]], CLAY); boss(s, c, STRING[0] - 0.17, 0.06, 0.13, PALER)
}
/** The upper floor with its cornice, which goes round to the sides over the wings. */
function upper(s: Shape) {
  const low = CORNICE[1]
  quad(s, -HALF, HALF, low, STRING[1], 0, RED); string(s, -HALF, HALF, STRING); rose(s); both((e) => { saint(s, e); for (const u of [2.18, 2.68]) { pillar(s, e * u, STRING[1], UPPER - 0.12, 0.2); block(s, e * (u - 0.27), e * (u + 0.27), STRING[0] - 0.02, STRING[1] + 0.02, 0.24, GRANITE) } quoins(s, e * HALF, e > 0 ? -1 : 1, low, UPPER - 0.12) })
  crowned(s, -HALF, HALF, UPPER, TOP, { l: 1, r: 1 }); if (!small) for (const u of [-5.65, -2.43, 2.43, 5.65]) brow(s, u - 0.62, u + 0.62, TOP, 0.13)
  if (!small) for (const u of [-5.65, -2.43, 2.43, 5.65]) carve(s, 'cherub', u, (UPPER + TOP[0]) / 2 - 0.02, 0.06, 0.24)
  // The fan of a shell over the lower cornice, two vases beside it.
  slab(s, along(fine(16), (t): Spot => { const a = Math.PI * (1 - t); return [Math.cos(a) * 0.74, low + 0.03 + Math.sin(a) * 0.74] }), 0, 0.12, CLAY, false, 'k'); hoop(s, 0, low + 0.03, 0.5, 0.12, 0.2, 0.08, CLAY, false, fine(16)); const n = small ? 5 : 9; for (let i = 0; i < n; i++) { const a = (Math.PI * (i + 0.5)) / n; s.bar([Math.cos(a) * 0.12, low + 0.06 + Math.sin(a) * 0.12, 0.13], [Math.cos(a) * 0.48, low + 0.06 + Math.sin(a) * 0.48, 0.13], 0.09, 0.07, PALER, [0, 0, 1]) }
  boss(s, 0, low + 0.86, 0.08, 0.16, CLAY); both((e) => pinnacle(s, e * 1.05, low + 0.02, 0.24, 0.62, CLAY))
}

/** The crown on the shield: a ring with eight leaves, bows that meet under a ball with a cross. */
function crown(s: Shape, v: number, w: number) {
  s.lathe([[0.28, 0], [0.31, 0.03], [0.31, 0.12], [0.28, 0.15]].map(([r, y]) => [r, v + y] as const), small ? 6 : 14, GILT, 0, w); if (small) { s.lathe([[0.28, 0.15], [0.36, 0.34], [0.05, 0.5], [0.07, 0.58], [0, 0.66]].map(([r, y]) => [r, v + y] as const), 6, GILT, 0, w); return }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, on = (r: number, y: number): P3 => [Math.sin(a) * r, v + y, w + Math.cos(a) * r]; s.lathe([[0.02, 0.14], [0.05, 0.22], [0, 0.3]].map(([r, y]) => [r, v + y] as const), 4, GILT, Math.sin(a) * 0.3, w + Math.cos(a) * 0.3); s.tube([on(0.29, 0.13), on(0.37, 0.3), on(0.3, 0.44), on(0.14, 0.48), on(0, 0.46)], 0.022, GILT, 4) }
  s.lathe([[0.24, 0.12], [0.27, 0.28], [0.16, 0.4], [0, 0.44]].map(([r, y]) => [r, v + y] as const), 10, STAMP, 0, w); s.lathe([[0, 0.45], [0.06, 0.52], [0, 0.59]].map(([r, y]) => [r, v + y] as const), 6, GILT, 0, w); s.box(-0.012, v + 0.57, w - 0.012, 0.012, v + 0.74, w + 0.012, GILT).box(-0.05, v + 0.64, w - 0.012, 0.05, v + 0.665, w + 0.012, GILT)
}
/** The gable: red between its sloping cornices, the shield of the king with the chain about it, scrolls of leaves climbing to the cross. */
function gable(s: Shape) {
  const foot = TOP[1] + 0.02, half = HALF + 0.55, peak = TIP - 0.55, lean = Math.atan2(peak - foot, half), up = (u: number) => foot + (peak - foot) * (1 - Math.abs(u) / half)
  s.flat([[-half, foot - 0.05, 0], [half, foot - 0.05, 0], [0, peak + 0.1, 0]], RED); dragged(s, [[-half, foot], [0, peak], [half, foot]], [[0, 0], [0.02, 0.14], [0.14, 0.2], [0.18, 0.44], [0.3, 0.46], [0.36, 0.55], [0.46, 0.57], [0.5, -0.3]], DARKER)
  // The shield: white, the arms on a shield of clay, a chain of gold about it and a crown on it.
  const v = 16.95, r = 0.84; s.flat(along(fine(30), (t): P3 => { const a = t * Math.PI * 2; return [Math.cos(a) * r, v + Math.sin(a) * r, 0.09] }).slice(0, -1), CREAMY); hoop(s, 0, v, r, 0, 0.05, 0.1, CREAMY, true, fine(30))
  both((e) => { block(s, e * 0.3, e * 0.68, v - 0.03, v + 0.03, 0.12, STAMP); if (!small) whorl(s, e * 0.62, v + 0.08, 0.11, 0.08, 0, 1, 0.02, STAMP) }); block(s, -0.03, 0.03, v - 0.66, v - 0.3, 0.12, STAMP)
  slab(s, [[-0.32, v + 0.4], [-0.32, v - 0.12], [-0.22, v - 0.33], [0, v - 0.45], [0.22, v - 0.33], [0.32, v - 0.12], [0.32, v + 0.4]], 0.09, 0.17, CLAY, false, 'k'); for (const [x, y, q] of [[-0.15, 0.2, PALER], [0.15, 0.2, SHADED], [-0.13, -0.12, SHADED], [0.13, -0.12, PALER]] as const) boss(s, x, v + y, 0.17, 0.11, q)
  const links = small ? 12 : 30; for (let i = 0; i < links; i++) { const a = (i / links) * Math.PI * 2, d = r - 0.08; boss(s, Math.cos(a) * d, v + Math.sin(a) * d, 0.1, i % 2 ? 0.075 : 0.05, GILT) }
  boss(s, 0, v - r - 0.12, 0.08, 0.17, GILT); crown(s, v + r - 0.05, 0.13)
  both((e) => { pinnacle(s, e * 2.02, foot, 0.26, 0.62, CLAY); pinnacle(s, e * (half - 0.32), foot + 0.36, 0.16, 0.92, DARKER) })
  // Scrolls up both edges: a wave of leaves, every curl smaller than the one before.
  const many = small ? 4 : 6
  both((e) => { for (let i = 0; i < many; i++) {
    const t = (i + 0.9) / (many + 0.9), u = e * half * (1 - t) * 0.94, k = 0.58 - 0.14 * t, base = up(u) + 0.52 / Math.cos(lean), c: P3 = [u, base + k * 0.62, 0.2]
    whorl(s, c[0], c[1], 0.2, k * 0.62, e > 0 ? -0.5 : Math.PI + 0.5, e * 1.25, k * 0.2, PALER)
    const low = up(u + e * k * 1.5) + 0.5 / Math.cos(lean), high = up(u - e * k * 0.5) + 0.5 / Math.cos(lean); slab(s, [[u + e * k * 1.5, low], [u - e * k * 0.7, high], [u - e * k * 0.5, high + k * 0.7], [u + e * k * 0.1, base + k * 1.2], [u + e * k * 0.9, base + k * 0.75]], 0.05, 0.22, CLAY)
    if (!small) boss(s, u, c[1], 0.24, k * 0.3, PALER)
  } })
  // The cross on its foot.
  const [a, b] = [peak + 0.42, CROSS]; block(s, -0.42, 0.42, a, a + 0.42, 0.42, DARKER, 'b', -0.3); block(s, -0.32, 0.32, a + 0.42, a + 0.56, 0.36, DARKER, 'b', -0.24); block(s, -0.1, 0.1, a + 0.56, b - 0.2, 0.16, CLAY, 'b', -0.04); block(s, -0.72, 0.72, b - 0.92, b - 0.72, 0.16, CLAY, '', -0.04)
  for (const [x, y] of [[-0.8, b - 0.82], [0.8, b - 0.82], [0, b - 0.12]]) { s.lathe([[0, y - 0.2], [0.2, y - 0.08], [0.22, y + 0.06], [0, y + 0.24]], small ? 4 : 7, CLAY, x, 0.06); if (!small) both((e) => s.lathe([[0, y - 0.1], [0.11, y], [0, y + 0.12]], 5, CLAY, x + e * (x ? 0 : 0.2), 0.06)) }
}
export function front(s: Shape) {
  on(s, 0, STEP); footing(s, -HALF, HALF, -1.4, [[-DOORWAY.half - 0.74, DOORWAY.half + 0.74]]); both((e) => { block(s, e * DOORWAY.half, e * (DOORWAY.half + 0.74), -1.4, PLINTH, 0.28, GRANITE, 'kb'); quoins(s, e * HALF, e > 0 ? -1 : 1, PLINTH, FRIEZE - 0.14) })
  s.box(-DOORWAY.half, -1.4, -0.5, DOORWAY.half, 0.02, 0.2, GRANITE, 'kb'); door(s); lady(s); crowned(s, -HALF, HALF, FRIEZE, CORNICE, { gap: [-1.02, 1.02] }); if (!small) for (const u of [-5.65, -0.82, 0.82, 5.65]) brow(s, u - 0.5, u + 0.5, CORNICE, 0.12); if (!small) both((e) => carve(s, 'cherub', e * 5.65, (FRIEZE + CORNICE[0]) / 2, 0.06, 0.22)); upper(s); gable(s)
  // Its sides over the wings, back to the block under the dome, and its roof of tiles.
  for (const [a, b, l, r] of [[[HALF, STEP], [HALF, -3.3], 1, 0], [[-HALF, -3.3], [-HALF, STEP], 0, 1]] as [Spot, Spot, number, number][]) { const long = wall(s, a, b), low = CORNICE[1] - 0.4; quad(s, 0, long, low, UPPER, 0, RED); crowned(s, 0, long, UPPER, TOP, { l, r }); quoins(s, l ? 0 : long, l ? 1 : -1, CORNICE[1], UPPER - 0.12) }
  on(s, 0, 0); ridged(s, [-HALF, -3.4, HALF, 0], TOP[1], TIP - 0.12, 'w', 0.42, [0, 0])
}
