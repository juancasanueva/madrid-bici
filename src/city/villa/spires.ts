/** The towers of the old town hall over its cornice: a storey of brick between pillars of granite with windows and arms, a roof of slate that swings out over them, a lantern, a needle, a red ball and a cross of iron. */
import { small } from '../../core/small'
import { cross } from '../almudena/towers'
import { square } from '../almudena/plan'
import { coin, quad } from '../cortes/plan'
import { before, own, street } from '../espana/houses/plan'
import { run } from '../espana/mould'
import { glazed, plain } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import { at, HALL, SPIRES } from './places'
import { around, BASE, BRICK, COPPER, CROWN, drops, EAVES, HEADS, INK, LEAD, NECK, noble, on, pier, shield, SLAT, SLATE, SPIRED, TOPPED, WHITE, WOOD, ZINC } from './plan'

/** How wide the pillars at the corner of the house are, and those at the other end; the foot of the windows. */
export const WIDE = 1.55, SLIM = 1.1, SILL = 10.85
/** The sides one sees from the street, for each tower: the corner of the house at its right end, at its left end. */
const SEEN = [[3, 0], [0, 1], [1, 2]]

/** A small window in the roof, its foot at v, its front at w: walls of lead, a hood of slate with four slopes, a bud on top. */
export function dormer(s: Shape, c: number, v: number, w: number, half: number, high: number, deep: number, seed: number, louvred = false) {
  s.box(c - half, v - 0.7, w - deep, c + half, v + high, w, LEAD, 'kfbt')
  const hole = [c - half + 0.12, c + half - 0.12, v + 0.12, v + high - 0.14]
  plain(s, c - half, c + half, v - 0.7, v + high, [hole], LEAD, w)
  if (louvred) { quad(s, hole[0], hole[1], hole[2], hole[3], w - 0.12, SLAT); if (!small) for (let y = hole[2]; y < hole[3] - 0.05; y += 0.15) s.flat([[hole[0], y, w - 0.03], [hole[1], y, w - 0.03], [hole[1], y + 0.12, w - 0.11], [hole[0], y + 0.12, w - 0.11]], WOOD) } else glazed(s, hole, w - 0.12, seed, 2, [], 0.05, WOOD)
  const o = 0.17, top = v + high + half * 0.95, a = [c - half - o, v + high, w + o] as const, b = [c + half + o, v + high, w + o] as const, back = w - deep, r = w - half * 0.8
  s.flat([[...a], [...b], [c, top, r]], SLATE).flat([[...b], [b[0], v + high, back], [c, top, back], [c, top, r]], SLATE).flat([[a[0], v + high, back], [...a], [c, top, r], [c, top, back]], SLATE)
  s.box(a[0], v + high - 0.12, back, b[0], v + high, w + o, LEAD, 'kt')
  s.lathe([[0.06, top - 0.06], [0.03, top + 0.12], [0.09, top + 0.22], [0.02, top + 0.32], [0, top + 0.55]], small ? 4 : 6, LEAD, c, r)
}

/** One side of the storey over the cornice; corner: at which end of it the corner of the house lies, 0 where it looks over the roofs. */
function side(s: Shape, long: number, corner: -1 | 0 | 1, seed: number) {
  const l = corner < 0 ? WIDE : SLIM, r = corner > 0 ? WIDE : SLIM, c = (l + long - r) / 2, foot = EAVES[1] + 0.02, high = CROWN[0]
  plain(s, 0, long, foot, high, corner ? [[c - 0.8, c + 0.8, SILL, SILL + 2.7]] : [], BRICK)
  pier(s, 0, l, foot, high); pier(s, long - r, long, foot, high); drops(s, l / 2, high + 0.3, 0.95, 0.3); drops(s, long - r / 2, high + 0.3, 0.95, 0.3)
  if (corner) noble(s, c, SILL, { half: 0.8, high: 2.7, round: true, rail: 1.72, shut: seed % 3 !== 1 })
  shield(s, c, 15.32, 0.16, 0.66, true); for (const e of [-1, 1]) shield(s, c + e * 1.72, 15.95, 0.02, 0.74)
}

/** What bears a needle: a box of lead with louvres on its four sides, or with a clock on three of them. */
function lamp(s: Shape, u: number, w: number, clock: boolean, head: number) {
  const h = 0.98, n = NECK
  run(s, square(1.34), [[0.06, n - 0.5], [0.06, n + 0.06], [0.12, n + 0.1], [0.12, n + 0.22], [-0.1, n + 0.32], [h - 1.34 + 0.04, n + 0.42]], LEAD); run(s, square(h), [[0, n + 0.4], [0, n + 2.75]], ZINC)
  for (let k = 0; k < 4; k++) {
    on(s, HALL, BASE, u, w, -(k * Math.PI) / 2)
    for (const e of [-1, 1]) s.box(e * (h - 0.13) - 0.13, n + 0.42, h - 0.1, e * (h - 0.13) + 0.13, n + 2.72, h + 0.06, LEAD, 'ktb')
    s.box(-0.6, n + 0.62, h, 0.6, n + 0.74, h + 0.05, LEAD, 'k').box(-0.6, n + 2.36, h, 0.6, n + 2.48, h + 0.05, LEAD, 'k')
    if (clock && k < 2) {
      const v = n + 1.55; coin(s, 0, v, h + 0.05, 0.6, LEAD, small ? 10 : 20); coin(s, 0, v, h + 0.065, 0.53, WHITE, small ? 10 : 20)
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, [x0, y0] = [Math.sin(a), Math.cos(a)]; s.bar([x0 * 0.4, v + y0 * 0.4, h + 0.075], [x0 * 0.49, v + y0 * 0.49, h + 0.075], i % 3 ? 0.025 : 0.05, 0.012, INK, [0, 0, 1]) }
      for (const [a, l, t] of [[5.05, 0.27, 0.05], [2.1, 0.41, 0.035]]) s.bar([0, v, h + 0.085], [Math.sin(a) * l, v + Math.cos(a) * l, h + 0.085], t, 0.012, INK, [0, 0, 1])
    } else { quad(s, -0.46, 0.46, n + 0.78, n + 2.32, h + 0.012, SLAT); if (!small) for (let y = n + 0.8; y < n + 2.25; y += 0.16) s.flat([[-0.46, y, h + 0.075], [0.46, y, h + 0.075], [0.46, y + 0.13, h + 0.018], [-0.46, y + 0.13, h + 0.018]], WOOD) }
  }
  on(s, HALL, BASE, u, w)
  run(s, square(h), [[0, n + 2.7], [0.1, n + 2.74], [0.12, n + 2.92], [0.42, n + 3.05], [0.46, n + 3.2], [0.5, n + 3.3], [0.12, n + 3.46], [-0.2, n + 3.72], [-0.38, n + 4.06]], LEAD)
  // The needle on its block.
  const f = n + 4.04; run(s, square(0.6), [[0, f], [0.03, f + 0.02], [0.03, f + 0.16], [-0.04, f + 0.2], [-0.04, f + 0.42], [0.04, f + 0.48], [0.04, f + 0.58], [-0.14, f + 0.66], [-0.42, head - 3.02], [-0.36, head - 2.98], [-0.36, head - 2.9], [-0.6, head - 2.88]], LEAD)
}
/** The third one is turned on a lathe: a drum with a small dome over it, a second one on that. */
function onion(s: Shape, head: number) {
  const n = NECK, k = small ? 8 : 14
  s.lathe([[1.3, n - 0.5], [1.3, n], [1.36, n + 0.06], [1.36, n + 0.2], [0.95, n + 0.36], [0.84, n + 0.5], [0.84, n + 1.9], [0.92, n + 1.95], [0.94, n + 2.08], [1.22, n + 2.2], [1.26, n + 2.36]], k, LEAD).lathe([[1.24, n + 2.36], [1.14, n + 2.66], [0.84, n + 2.96], [0.5, n + 3.2], [0.4, n + 3.42]], k, SLATE)
  s.lathe([[0.4, n + 3.4], [0.52, n + 3.48], [0.52, n + 3.58], [0.36, n + 3.7], [0.36, n + 4.1], [0.56, n + 4.2], [0.58, n + 4.32], [0.4, n + 4.6], [0.18, n + 4.86], [0.26, n + 4.98], [0.26, n + 5.06], [0.12, n + 5.2], [0.08, head - 2.9]], k, LEAD)
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2, c = Math.cos(a), z = Math.sin(a), q = 0.12; s.flat([[c * 0.86 - z * q, n + 0.7, z * 0.86 + c * q], [c * 0.86 + z * q, n + 0.7, z * 0.86 - c * q], [c * 0.86 + z * q, n + 1.72, z * 0.86 - c * q], [c * 0.86 - z * q, n + 1.72, z * 0.86 + c * q]], SLAT, true) }
}

export function spires(s: Shape) {
  SPIRED.forEach((line, i) => {
    street(line.map(([u, w]) => at(HALL, u, w)), true).forEach((wall, k) => { before(s, wall, BASE); side(s, wall.long, k === SEEN[i][0] ? 1 : k === SEEN[i][1] ? -1 : 0, i * 3 + k) })
    on(s, HALL, BASE); around(s, line, TOPPED)
    run(s, line, [[0.78, CROWN[1] + 0.02], [0.86, CROWN[1] + 0.06], [0.84, CROWN[1] + 0.13], [0.2, CROWN[1] + 0.5], [-0.7, CROWN[1] + 1.12], [-1.6, CROWN[1] + 1.95], [-2.3, CROWN[1] + 2.86], [-2.6, NECK - 0.1]], SLATE)
    const [u, w] = SPIRES[i], top = HEADS[i]
    for (let k = 0; k < 4; k++) { on(s, HALL, BASE, u, w, -(k * Math.PI) / 2); dormer(s, 0, CROWN[1] + 0.72, 3.5, 0.46, 0.78, 1.7, own(i, k), true) }
    on(s, HALL, BASE, u, w); if (i < 2) lamp(s, u, w, i === 1, top); else onion(s, top)
    const r = i < 2 ? 0.36 : 0.27, v = top - 2.62; s.lathe(Array.from({ length: (small ? 6 : 10) + 1 }, (_, k): [number, number] => { const a = -Math.PI / 2 + (k / (small ? 6 : 10)) * Math.PI; return [Math.max(Math.cos(a) * r, 0), v + Math.sin(a) * r] }), small ? 8 : 14, COPPER)
    cross(s, v + r - 0.05, top, 0.72, i < 2)
  })
}
