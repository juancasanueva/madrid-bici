/** What stands on the houses of the Plaza Mayor: slopes of slate with a window over every bay, chimneys, and the four towers with their spires. */
import { dice } from '../../core/dice'
import { paint, STUFF, type P3, type Paint, type Shape } from '../shape'
import type { Thing } from '../thing'
import { GRANITE, lit, SMOOTH } from './arcades'
import { bays, DEEP, FLOOR, HIGH, reach, RIDGE, SIDES, type Bay, type Way } from './places'

const SLATE = paint([0.075, 0.082, 0.095], 'slate', { rough: 0.5 }), LEAD = paint([0.3, 0.31, 0.32], 'plain', { rough: 0.55, metal: 0.2 }), WHITE = paint([0.72, 0.71, 0.67], 'plain', { rough: 0.6 }), IRON = paint([0.02, 0.021, 0.022], 'plain', { rough: 0.5 })
const OCHRE = paint([0.52, 0.4, 0.25], 'plain', { rough: 0.9 }), CLAY = paint([0.42, 0.2, 0.13], 'brick', { rough: 0.9 }), GOLD = paint([0.85, 0.6, 0.22], 'plain', { rough: 0.25, metal: 0.95 })
export const RED = lit(paint([0.38, 0.122, 0.095], 'plain', { rough: 0.9, shade: 0.3 }))
/** The eaves and the ridge: metres before the front, and over the cornice. */
const EAVES: [number, number] = [0.12, 0.17], TOP: [number, number] = [-DEEP - 0.3, RIDGE]
/** How high the slope lies over the cornice, so far before (or behind) the front. */
export const slope = (w: number) => EAVES[1] + ((EAVES[0] - w) / (EAVES[0] - TOP[0])) * (TOP[1] - EAVES[1])

/** A window with a lit room or a drawn blind behind it, see landmarks.ts. */
export function pane(s: Shape, u0: number, v0: number, u1: number, v1: number, w: number, own: number) {
  const k = ([[u0, v0], [u1, v0], [u1, v1], [u0, v1]] as const).map(([u, v]) => s.corner([u, v, w], [0, 0, 1], { tone: [u === u0 ? 0 : 1, v === v0 ? 0 : 1, own], feel: [0.07, 0, 0, STUFF.glass] }))
  s.idx.push(k[0], k[1], k[2], k[0], k[2], k[3])
}

/** A window in the roof under a lid of lead. */
function dormer(s: Shape, u: number, own: number) {
  const half = 0.56, w = -1.3, low = HIGH + slope(w) - 0.1, top = HIGH + 2.5, back = -4
  s.box(u - half, low, back, u + half, top, w, LEAD, 'fktb').box(u - half - 0.1, top, back, u + half + 0.1, top + 0.09, w + 0.16, LEAD, 'k')
  s.box(u - half, low, w - 0.12, u + half, low + 0.16, w + 0.04, WHITE, 'k').box(u - half, top - 0.12, w - 0.12, u + half, top, w + 0.02, WHITE, 'kt')
  for (const [a, b] of [[-half, -half + 0.13], [half - 0.13, half], [-0.035, 0.035]]) s.box(u + a, low + 0.16, w - 0.12, u + b, top - 0.12, w, WHITE, 'ktb')
  pane(s, u - half + 0.1, low + 0.14, u + half - 0.1, top - 0.1, w - 0.06, own)
}
function chimney(s: Shape, u: number, w: number, r: ReturnType<typeof dice>) {
  const y = HIGH + slope(w), top = HIGH + RIDGE + r.range(0.5, 1.1), wide = r.range(0.5, 0.95)
  s.box(u - wide, y - 0.5, w - 0.32, u + wide, top, w + 0.32, r.chance(0.5) ? CLAY : OCHRE, 'b').box(u - wide - 0.07, top, w - 0.39, u + wide + 0.07, top + 0.1, w + 0.39, SMOOTH)
  for (let i = -1; i <= 1; i++) s.lathe([[0.1, top + 0.1], [0.1, top + 0.42], [0.13, top + 0.45], [0.05, top + 0.47]], 8, CLAY, u + i * wide * 0.6, w)
}

/** Half as wide as a tower, how deep, and how high up to its eaves. */
export const TOWER = { half: 2.5, deep: 4.8, high: 5 }
/** The clock over the eaves of the Panadería: its middle, how large, and how far it stands before the wall. */
const CLOCK = { v: 6.35, r: 0.62, w: 0.05 }
/** A tower at u: walls between pillars of granite, a window on every side one sees, a broad roof, a lantern and a needle of slate. */
export function tower(s: Shape, u: number, wall: Paint, clock: boolean, own: number) {
  const { half, deep, high } = TOWER, y = HIGH, top = y + high, mid = -deep / 2, P = 0.62
  s.box(u - half + 0.1, y, -deep + 0.1, u + half - 0.1, top, -0.1, wall, 'tb')
  for (const [a, b] of [[u - half, u - half + P], [u + half - P, u + half]]) for (const [c, d] of [[-deep, -deep + P], [-P, 0]]) s.box(a, y, c, b, top - 0.3, d, GRANITE, 'tb')
  s.box(u - half - 0.08, top - 0.3, -deep - 0.08, u + half + 0.08, top - 0.12, 0.08, SMOOTH).box(u - half - 0.42, top - 0.12, -deep - 0.42, u + half + 0.42, top + 0.06, 0.42, SMOOTH)
  // To the front a window with a stone frame, and a railing before it.
  frame(s, u, y + 0.35, -0.1, 1.2, 2.75, own)
  s.box(u - 1.05, y + 0.2, -0.1, u + 1.05, y + 0.32, 0.5, SMOOTH, 'k')
  rail(s, [[u - 1, 0.42], [u + 1, 0.42]], y + 0.32, 0.95)
  // Four curved slopes up to an eight-sided lantern, over it a thin spire with a gilt ball and a vane.
  const square = (r: number, v: number): P3[] => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8, k = r / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); return [u + Math.cos(a) * k, v, mid - Math.sin(a) * k * (deep / 2 / half)] })
  const eight = (r: number, v: number): P3[] => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; return [u + Math.cos(a) * r, v, mid - Math.sin(a) * r] })
  const steps = (rings: P3[][], p: Paint) => { for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < 8; i++) { const h = (i + 1) % 8; s.flat([rings[j][i], rings[j][h], rings[j + 1][h], rings[j + 1][i]], p) } }
  const t = top + 0.06
  steps([square(half + 0.4, t), square(half - 0.35, t + 0.55), square(half - 1.05, t + 1.35), eight(1.12, t + 2.1)], SLATE)
  steps([eight(1.24, t + 2.1), eight(1.24, t + 2.22), eight(0.98, t + 2.3)], LEAD); steps([eight(0.88, t + 2.3), eight(0.88, t + 3.3)], SLATE)
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, c = Math.cos(a), k = Math.sin(a); s.bar([u + c * 0.8, t + 2.45, mid - k * 0.8], [u + c * 0.8, t + 3.05, mid - k * 0.8], 0.34, 0.09, i % 2 ? LEAD : WHITE, [c, 0, -k]) }
  steps([eight(1.18, t + 3.3), eight(1.2, t + 3.4), eight(0.86, t + 3.62), eight(0.62, t + 4.1), eight(0.46, t + 4.7), eight(0.05, t + 9)], SLATE)
  s.lathe([[0, t + 8.95], [0.16, t + 9.05], [0.21, t + 9.2], [0.16, t + 9.36], [0, t + 9.44]], 10, GOLD, u, mid).bar([u, t + 9.4, mid], [u, t + 11, mid], 0.045, 0.045, IRON, [1, 0, 0])
  s.bar([u - 0.38, t + 10.3, mid], [u + 0.38, t + 10.3, mid], 0.04, 0.04, IRON).flat([[u + 0.05, t + 10.55, mid], [u + 0.6, t + 10.62, mid], [u + 0.6, t + 10.82, mid], [u + 0.05, t + 10.86, mid]], IRON, true)
  if (clock) dial(s, u, y + CLOCK.v, CLOCK.w)
}

/** A window between stone jambs, wide and high, standing on v; own tells its room from the others. */
export function frame(s: Shape, u: number, v: number, w: number, wide: number, high: number, own: number, head = true) {
  const h = wide / 2, j = 0.26, out = w + 0.12
  for (const e of [-1, 1]) { const [a, b] = [u + e * h, u + e * (h + j)].sort((p, q) => p - q); s.box(a, v, w - 0.05, b, v + high, out, SMOOTH, 'kb') }
  s.box(u - h - j, v + high, w - 0.05, u + h + j, v + high + 0.28, out, SMOOTH, 'k')
  if (head) s.box(u - h - j - 0.14, v + high + 0.28, w - 0.05, u + h + j + 0.14, v + high + 0.42, out + 0.2, SMOOTH, 'k')
  pane(s, u - h, v, u + h, v + high, w + 0.012, own)
  for (const [a, b] of [[-h, -h + 0.07], [h - 0.07, h], [-0.045, 0.045]]) s.box(u + a, v, w, u + b, v + high, w + 0.05, WHITE, 'ktb')
  for (const k of [0.02, 0.74, 0.98]) s.box(u - h, v + high * k - 0.03, w, u + h, v + high * k + 0.03, w + 0.045, WHITE, 'k')
}

/** Iron along a line of places [u, w], from v, so high: two rails, thin bars between them. */
export function rail(s: Shape, line: [number, number][], v: number, high: number, gap = 0.13) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap))
    for (const [y, t] of [[v + high, 0.045], [v + 0.08, 0.028]] as const) s.bar([a[0], y, a[1]], [b[0], y, b[1]], t, t, IRON)
    for (let k = 0; k <= n; k++) { const t = k / n, u = a[0] + (b[0] - a[0]) * t, w = a[1] + (b[1] - a[1]) * t, d = k % 12 ? 0.008 : 0.018; s.box(u - d, v, w - d, u + d, v + high, w + d, IRON, 'tb') }
  }
}

/** A white dial in a ring of stone, twenty to eight. */
function dial(s: Shape, u: number, v: number, w: number) {
  const { r } = CLOCK, n = 24, at = (a: number, k: number, z: number): P3 => [u + Math.sin(a) * k, v + Math.cos(a) * k, z]
  s.box(u - r - 0.22, v - r - 0.35, w - 0.9, u + r + 0.22, v + r * 0.4, w, SMOOTH, 'k')
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2]
    s.flat([at(b, r, w + 0.1), at(a, r, w + 0.1), at(a, r + 0.2, w + 0.1), at(b, r + 0.2, w + 0.1)], SMOOTH).flat([at(b, r + 0.2, w + 0.1), at(a, r + 0.2, w + 0.1), at(a, r + 0.2, w - 0.8), at(b, r + 0.2, w - 0.8)], SMOOTH).flat([at(0, 0, w + 0.05), at(b, r, w + 0.05), at(a, r, w + 0.05)], paint([0.78, 0.77, 0.71], 'lamp', { rough: 0.4, glow: 0.35 }))
  }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; s.bar(at(a, r * 0.8, w + 0.06), at(a, r * 0.94, w + 0.06), 0.045, 0.012, IRON, [0, 0, 1]) }
  for (const [a, k, t] of [[(20 / 60) * Math.PI * 2, 0.8, 0.035], [(7.33 / 12) * Math.PI * 2, 0.52, 0.055]]) s.bar(at(a, -0.1, w + 0.075), at(a, r * k, w + 0.075), t, 0.012, IRON, [0, 0, 1])
}

function build(s: Shape, k: number, list: Bay[]) {
  const side = SIDES[k], r = dice(k * 97 + 13)
  s.stand(side.x, FLOOR, side.z, side.turn)
  const [a, b] = reach(k, EAVES[0]), [c, d] = reach(k, TOP[0]), y = HIGH + EAVES[1], top = HIGH + TOP[1]
  s.flat([[a, y, EAVES[0]], [b, y, EAVES[0]], [d, top, TOP[0]], [c, top, TOP[0]]], SLATE).flat([[d, HIGH - 0.5, TOP[0]], [c, HIGH - 0.5, TOP[0]], [c, top, TOP[0]], [d, top, TOP[0]]], OCHRE)
  s.box(c, top - 0.06, TOP[0] - 0.09, d, top + 0.06, TOP[0] + 0.12, LEAD, 'lr')
  for (const o of list) {
    const u = (o.u0 + o.u1) / 2
    if (o.tower) { if (o.house === 'carniceria') tower(s, u, RED, false, r.next()); continue }
    for (const at of o.make === 'great' ? [u - 1.65, u + 1.65] : [u]) dormer(s, at, r.next())
    if (!o.house && r.chance(0.3)) chimney(s, o.u0, r.range(-5, -4), r)
  }
}

/** The roofs, one thing for each side; the towers of the Panadería belong to its front. */
export const roofs = (ways: Way[]): Thing[] => SIDES.map((side, k) => ({ name: `roof ${side.name}`, holes: [], posts: [], room: [], lamps: [], build: (s: Shape) => build(s, k, bays(k, ways)) }))
