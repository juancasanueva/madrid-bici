/** The doorway of the Hospicio, drawn by Pedro de Ribera in 1721: two stages of stone and a gable. Below, the door between carved jambs and pillars that grow wider upwards; over a ledge that bows, Saint Ferdinand in a niche between oval lights; on top a gable with a small light, two halves of a round gable of the eaves swinging up to it. The carving itself comes from tools/figures/hospicio.py; here are the wall and the stones that bear it. */
import { dragged, low } from '../cibeles/masonry'
import { grid, run, slab } from '../espana/mould'
import { DARK as NIGHT, glazed, LIVELY, pane, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { TAKEN } from './front'
import { MIDDLE } from './places'
import { along, both, carve, IRON, OAK, on, plain, PLAIN, PLINTH, small, STONE, WALL } from './plan'

/** Its door, the ledge over the first stage, the niche, the cornice over the second, how wide each is, to one side of the middle. */
export const PORTAL = { door: [1.5, 4.2], half: 4.1, ledge: 6.72, stage: 7.1, niche: [0.86, 10], light: [2.92, 8.96], cornice: 11.38, gable: 11.74, tip: 17.1 } as const
/** Where the halves of the round gable stand up from the eaves, where they end, how thick they are. */
const HALF = { from: 3.9, to: 3, foot: 10.92, bend: 12.15, thick: 0.95 } as const
const mirrored = (line: Spot[], e: 1 | -1): Spot[] => (e > 0 ? line : line.map(([u, v]): Spot => [-u, v]).reverse())

/** The wall it stands before: red, but for the lower stage; over the eaves only as deep as the gable. */
function behind(s: Shape) {
  const { door: [half, head], stage, niche: [n], light: [far, at] } = PORTAL, t = TAKEN
  plain(s, -t, t, -0.6, stage, [[-4.1, 4.1, -0.6, stage]], WALL); plain(s, -t, t, stage, HALF.foot, [[-n, n, stage, PORTAL.niche[1] + n], ...[-far, far].map((u) => [u - 0.34, u + 0.34, at - 0.56, at + 0.56])], WALL)
  plain(s, -4.1, 4.1, -0.6, stage, [[-half, half, -0.6, head]], PLAIN, 0.14); both((e) => { s.box(e > 0 ? 4.1 : -t, -0.6, 0, e > 0 ? t : -4.1, PLINTH, 0.1, PLAIN, 'k'); s.flat(e > 0 ? [[4.1, -0.6, 0.14], [4.1, -0.6, 0], [4.1, stage, 0], [4.1, stage, 0.14]] : [[-4.1, -0.6, 0], [-4.1, -0.6, 0.14], [-4.1, stage, 0.14], [-4.1, stage, 0]], PLAIN) })
  const side: Spot[] = [[t, 11.95], [3.98, 12.1], [3.76, 12.7], [3.2, 13.06], [2.9, 12.72], [2.45, 12.52], [2, 12.46]]
  slab(s, [[-t, HALF.foot], [t, HALF.foot], ...side, ...mirrored(side, -1)], -0.55, 0, WALL)
  // Oval lights behind bars.
  for (const u of [-far, far]) { reveal(s, [u - 0.34, u + 0.34, at - 0.56, at + 0.56], 0, 0.24, STONE); pane(s, [u - 0.34, u + 0.34, at - 0.56, at + 0.56], -0.24, NIGHT); along(u - 0.24, u + 0.24, 0.12, (a) => s.box(a - 0.01, at - 0.56, 0.01, a + 0.01, at + 0.56, 0.03, IRON, 'ktb')); if (!small) along(at - 0.45, at + 0.45, 0.15, (v) => s.box(u - 0.33, v - 0.009, 0.005, u + 0.33, v + 0.009, 0.035, IRON, 'klr')) }
}
/** The way in: panes in iron deep in the wall, the leaves of the old door folded open. */
function entrance(s: Shape) {
  const [half, head] = PORTAL.door; reveal(s, [-half, half, -0.6, head], 0.36, 1.25, STONE); s.box(-half, -0.6, -0.9, half, 0.1, 0.55, STONE, 'kb'); glazed(s, [-half, half, 0.1, head], -0.86, LIVELY, 4, [0.62], 0.055, IRON)
  both((e) => { const [a, b] = e > 0 ? [half - 0.09, half] : [-half, 0.09 - half]; s.box(a, 0.12, -0.8, b, 3.7, 0.12, OAK, 'b'); if (!small) for (const [v0, v1] of [[0.35, 1.15], [1.3, 2.3], [2.45, 3.45]]) for (const [w0, w1] of [[-0.72, -0.4], [-0.28, 0.04]]) s.box(e > 0 ? a - 0.03 : b, v0, w0, e > 0 ? a : b + 0.03, v1, w1, OAK, e > 0 ? 'r' : 'l') })
}
/** The first stage: blocks at the foot, jambs, pillars with their pieces of beam, curtains beside them, the ledge that bows over the arms. */
function lower(s: Shape) {
  const { ledge, half } = PORTAL
  both((e) => {
    const across = (a: number, b: number): [number, number] => (e > 0 ? [a, b] : [-b, -a]), block = (a: number, b: number, v0: number, v1: number, out: number, skip = 'k', what = STONE) => { const [p, q] = across(a, b); s.box(p, v0, 0, q, v1, out, what, skip) }
    block(1.5, 2.52, -0.6, 0.76, 0.76, 'kb', PLAIN); block(1.5, 2.58, 0.76, 0.9, 0.84); block(1.5, 2.46, 0.9, 3.4, 0.4); carve(s, 'jamba', e * 1.98, 0.9, 0.48)
    block(3.06, 4.34, -0.6, 0.28, 1.08, 'kb', PLAIN); block(3.14, 4.26, 0.28, 1.12, 0.98, 'k', PLAIN); block(3.04, 4.36, 1.12, 1.3, 1.08); block(3.14, 4.24, 1.3, 6.3, 0.34); if (!small) for (let v = 1.8; v < 6.2; v += 0.5) block(3.135, 4.245, v, v + 0.014, 0.344, 'klrtb', PLAIN); carve(s, 'estipite', e * 3.7, 1.3, 0.42)
    // The beam over each pillar, the ledge breaking forward with it.
    block(3.12, 4.28, 6.28, ledge, 0.86); block(3.06, 4.34, 6.4, 6.52, 0.92); for (const [v0, v1, out, more] of [[ledge, 6.8, 0.96, 0.06], [6.8, 6.94, 1.04, 0.12], [6.94, PORTAL.stage, 1.18, 0.24]]) block(3.12 - more, 4.28 + more, v0, v1, out)
    block(0.82, 3.12, 6.5, ledge, 0.42, 'k'); block(1.62, 2.7, 3.3, 6.5, 0.36, 'k'); carve(s, 'cortina', e * 4.78, 2.32, 0.09)
  })
  s.box(-1.7, 4.2, 0, 1.7, 6.6, 0.36, STONE, 'k'); carve(s, 'dintel', 0, 3.55, 0.42)
  const bow = low(0, ledge, 1.4, 0.36, small ? 8 : 18); dragged(s, [[-half - 0.05, ledge], ...bow, [half + 0.05, ledge]], [[0, 0], [0, 0.44], [0.06, 0.5], [0.1, 0.68], [0.2, 0.74], [0.22, 0.88], [0.34, 0.94], [0.38, 0.9], [0.38, 0]], STONE)
}
/** The second stage: the niche with its shell, its frame, who stands in it. */
function upper(s: Shape) {
  const { stage, niche: [r, spring], cornice } = PORTAL, deep = 0.72, n = small ? 8 : 18, rib = small ? 18 : 54, m = small ? 4 : 8, turns = 9
  grid(s, [stage, spring].map((v) => Array.from({ length: n + 1 }, (_, i): P3 => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * (r + 0.02), v, -Math.sin(a) * deep] })), STONE)
  // Ribs run out from behind the head of the saint to the arch.
  grid(s, Array.from({ length: m + 1 }, (_, j) => { const q = Math.max(j / m, 0.04); return Array.from({ length: rib + 1 }, (_, i): P3 => { const a = Math.PI * (1 - i / rib), wave = 0.1 * q * Math.abs(Math.sin(a * turns)) ** 0.7; return [Math.cos(a) * (r + 0.02) * q, spring + Math.sin(a) * (r + 0.02) * q, -deep * Math.sqrt(1 - q * q) + wave * Math.min(1, (1 - q) * 4)] }) }), STONE)
  s.box(-r, stage - 0.05, -deep, r, stage + 0.05, 0.3, STONE, 'kb'); carve(s, 'hornacina', 0, stage, 0.1); carve(s, 'fernando', 0, stage + 0.32, -0.06, 0.98)
  const line: Spot[] = [[-2.62, 0], [-2.62, 0.56], [-1.56, 0.56], [-1.56, 0.34], [1.56, 0.34], [1.56, 0.56], [2.62, 0.56], [2.62, 0]]
  run(s, line, [[-0.55, cornice], [0, cornice], [0.05, cornice + 0.05], [0.08, cornice + 0.12], [0.26, cornice + 0.2], [0.32, cornice + 0.28], [0.34, cornice + 0.37], [-0.6, cornice + 0.4]], STONE, false)
}
/** The gable, and the eaves that swing up to it from both sides, a vase on each end. */
function top(s: Shape) {
  const { gable } = PORTAL, right: Spot[] = [[1.75, 0], [1.72, 0.3], [1.22, 0.62], [0.96, 1], [0.92, 1.7], [1.06, 2.1], [1.4, 2.32], [1.5, 2.6], [1.2, 2.96], [0.6, 3.3], [0.42, 4.1], [0.16, 4.7]]
  slab(s, [...right, ...mirrored(right, -1)].map(([u, v]): Spot => [u, v + gable]), -0.5, 0.06, STONE); carve(s, 'atico', 0, gable, 0.3)
  pane(s, [-0.36, 0.36, gable + 0.6, gable + 1.8], 0.075, NIGHT); along(-0.24, 0.24, 0.12, (u) => s.box(u - 0.01, gable + 0.6, 0.12, u + 0.01, gable + 1.8, 0.14, IRON, 'ktb')); for (const v of [0.85, 1.05, 1.25, 1.45]) s.box(-0.34, gable + v, 0.115, 0.34, gable + v + 0.018, 0.145, IRON, 'klr')
  const { from, to, foot, bend, thick } = HALF, r = from - to, n = small ? 5 : 12, arc: Spot[] = [...Array.from({ length: n + 1 }, (_, i): Spot => { const a = (Math.PI / 2) * (1 - i / n); return [to + Math.cos(a) * r, bend + Math.sin(a) * r] }), [from, foot]], hollow: Spot[] = [[1.7, 12.44], [2.1, 12.46], [2.5, 12.53], [2.8, 12.65], [3.05, 12.85], [3.22, 13.1]]
  both((e) => {
    dragged(s, mirrored(arc, e), [[0, -0.55], [0, 0.4], [0.07, 0.46], [0.12, 0.3], [0.52, 0.3], [0.58, 0.42], [0.72, 0.56], [0.88, 0.62], [thick, 0.6], [thick, -0.55], [0.002, -0.55]], STONE); dragged(s, mirrored(hollow, e), [[-0.08, -0.55], [-0.08, 0.16], [0, 0.2], [0.06, 0.32], [0.14, 0.34], [0.16, -0.55], [-0.078, -0.55]], STONE)
    const u = e * 3.4, v = bend + Math.sqrt((r + thick) ** 2 - 0.4 ** 2) - 0.06; s.box(u - 0.24, v, -0.2, u + 0.24, v + 0.2, 0.28, STONE, 'b').lathe([[0.2, 0.2], [0.21, 0.28], [0.1, 0.34], [0.09, 0.62], [0.14, 0.7], [0.27, 0.78], [0.3, 0.88], [0.24, 0.95], [0.1, 1], [0.15, 1.08], [0.17, 1.18], [0.1, 1.28], [0.04, 1.36], [0, 1.4]].map(([q, h]) => [q, v + h] as const), small ? 6 : 12, STONE, u, 0.04)
  })
}

export function portal(s: Shape) { on(s, MIDDLE, 0); behind(s); entrance(s); lower(s); upper(s); top(s); on(s, 0, 0) }
