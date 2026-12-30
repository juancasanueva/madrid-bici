/** The row of flags before the Senate: one of each region and of the two cities across the sea, those of the country and of Europe on higher poles in a small bed of grass. Their colours are painted, the coats of arms only hinted at. */
import { small } from '../../core/small'
import type { Cloth, Flag } from '../flag'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { at } from './places'
import { on, SLAB, STEEL } from './plan'

type Tone = readonly [number, number, number]
const RED: Tone = [0.56, 0.012, 0.02], GOLD: Tone = [0.84, 0.5, 0.012], WHITE: Tone = [0.76, 0.76, 0.74], GREEN: Tone = [0.004, 0.2, 0.05], LEAF: Tone = [0.02, 0.3, 0.06], BLUE: Tone = [0.006, 0.06, 0.36], SKY: Tone = [0.05, 0.3, 0.66], CRIMSON: Tone = [0.3, 0.006, 0.05], PURPLE: Tone = [0.13, 0.015, 0.16], BLACK: Tone = [0.012, 0.012, 0.014]
/** Bands over one another from the top down, or side by side from the pole on, each so wide. */
const bands = (tones: Tone[], parts = tones.map(() => 1), upright = false): Cloth => (u, v) => { const all = parts.reduce((a, b) => a + b, 0); let at_ = (upright ? u : 1 - v) * all; for (const [i, p] of parts.entries()) { if (at_ < p) return tones[i]; at_ -= p } return tones[tones.length - 1] }
const BARS = bands([GOLD, RED, GOLD, RED, GOLD, RED, GOLD, RED, GOLD])
/** A round mark or a square one about a place, in the measure of the height. */
const near = (u: number, v: number, c: number, m: number, r: number) => Math.hypot((u - c) * 1.5, v - m) < r, boxed = (u: number, v: number, c: number, m: number, r: number) => Math.abs((u - c) * 1.5) < r && Math.abs(v - m) < r
/** Arms seen from afar: a shield of two tones under a crown of gold. */
const armed = (of: Cloth, c: number, a: Tone, b: Tone, k = 1): Cloth => (u, v) => { const x = ((u - c) * 1.5) / k, y = (v - 0.5) / k; if (Math.abs(x) < 0.1 && y < 0.1 && y > -0.13 + x * x * 5) return x * y > 0 ? a : b; if (Math.abs(x) < 0.09 && y >= 0.115 && y < 0.17) return GOLD; return of(u, v) }
/** A star of five points about a place. */
const starred = (u: number, v: number, c: number, m: number, r: number) => { const x = (u - c) * 1.5, y = v - m, d = Math.hypot(x, y); if (d > r) return false; const a = Math.abs((((Math.atan2(x, y) / (Math.PI * 2)) * 5 + 5.5) % 1) - 0.5) * 2; return d < r * (1 - 0.6 * a) }
export const CLOTHS = {
  europe: (u, v) => { for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; if (starred(u, v, 0.5 + (Math.sin(a) * 0.333) / 1.5, 0.5 + Math.cos(a) * 0.333, 0.062)) return GOLD } return [0.002, 0.022, 0.32] },
  extremadura: armed(bands([LEAF, WHITE, BLACK]), 0.5, GOLD, RED, 0.8), galicia: armed((u, v) => (Math.abs(v - (1 - u)) < 0.13 ? SKY : WHITE), 0.5, SKY, GOLD, 0.9), andalucia: armed(bands([GREEN, WHITE, GREEN]), 0.5, GOLD, WHITE, 0.8),
  asturias: (u, v) => { const x = (u - 0.42) * 1.5, y = v - 0.5; return (Math.abs(x) < 0.035 + Math.abs(y) * 0.06 && Math.abs(y) < 0.36) || (Math.abs(y - 0.08) < 0.035 + Math.abs(x) * 0.08 && Math.abs(x) < 0.26) ? GOLD : [0.01, 0.13, 0.48] },
  cantabria: armed(bands([WHITE, RED]), 0.5, BLUE, SKY), rioja: armed(bands([RED, WHITE, LEAF, GOLD]), 0.5, GOLD, LEAF, 0.8), murcia: (u, v) => { for (const c of [0.1, 0.21]) for (const m of [0.7, 0.87]) if (boxed(u, v, c, m, 0.055)) return GOLD; for (let i = 0; i < 7; i++) if (boxed(u, v, 0.72 + (i % 3) * 0.1, 0.32 - Math.floor(i / 3) * 0.11, 0.036)) return GOLD; return CRIMSON },
  valencia: (u, v) => (u < 0.24 ? (Math.abs(u - 0.215) < 0.008 ? GOLD : boxed(u, v, 0.1, 0.5, 0.06) ? GOLD : BLUE) : BARS(u, v)), aragon: armed(BARS, 0.36, WHITE, RED, 1.1), mancha: (u, v) => (u < 0.42 ? (boxed(u, v, 0.21, 0.5, 0.13) && !boxed(u, v, 0.21, 0.42, 0.045) ? GOLD : CRIMSON) : WHITE),
  canarias: armed(bands([WHITE, SKY, GOLD], undefined, true), 0.5, SKY, WHITE, 0.9), navarra: (u, v) => { const x = (u - 0.5) * 1.5, y = v - 0.5, m = Math.max(Math.abs(x), Math.abs(y)); return m < 0.24 && (m > 0.21 || Math.abs(x) < 0.016 || Math.abs(y) < 0.016 || Math.abs(Math.abs(x) - Math.abs(y)) < 0.02) ? GOLD : [0.5, 0.008, 0.015] },
  baleares: (u, v) => (u < 0.34 && v > 0.5 ? (boxed(u, v, 0.17, 0.75, 0.13) && !boxed(u, v, 0.17, 0.69, 0.035) ? WHITE : PURPLE) : BARS(u, v)), madrid: (u, v) => { for (let i = 0; i < 7; i++) if (starred(u, v, i < 4 ? 0.26 + i * 0.16 : 0.34 + (i - 4) * 0.16, i < 4 ? 0.65 : 0.35, 0.12)) return WHITE; return [0.6, 0.008, 0.02] },
  leon: (u, v) => { const castle = u < 0.5 === v > 0.5, c = u < 0.5 ? 0.25 : 0.75, m = v > 0.5 ? 0.75 : 0.25; return castle ? (boxed(u, v, c, m, 0.14) && !boxed(u, v, c, m - 0.08, 0.05) ? GOLD : RED) : near(u, v, c, m, 0.13) && !near(u, v, c + 0.05, m - 0.07, 0.06) ? PURPLE : WHITE },
  vasco: (u, v) => (Math.abs(u - 0.5) < 0.042 || Math.abs(v - 0.5) < 0.062 ? WHITE : Math.min(Math.abs(v - u), Math.abs(v - 1 + u)) < 0.075 ? LEAF : RED), catalunya: BARS, ceuta: armed((u, v) => (Math.floor(((Math.atan2(v - 0.5, (u - 0.5) * 1.5) / Math.PI) * 4 + 8) % 8) % 2 ? BLACK : WHITE), 0.5, BLUE, WHITE, 1.1), melilla: armed(() => [0.2, 0.46, 0.72], 0.5, BLUE, WHITE, 1.3),
} satisfies Record<string, Cloth>
/** The order they hang in; the row on the pavement: from where to where, how far before the wall, how high. */
export const ROW = Object.keys(CLOTHS).filter((k) => k !== 'europe') as (keyof typeof CLOTHS)[], LINE = { from: 23.6, to: 39.6, w: 2.9, high: 4.7 } as const
/** The two high ones and the grass they stand in. */
export const PAIR = { u: [25.9, 27.3], w: 6.7, high: 8.1, bed: [2, 1.15] } as const
export const poles: Spot[] = ROW.map((_, i): Spot => [LINE.from + ((LINE.to - LINE.from) * i) / (ROW.length - 1), LINE.w])
/** They all blow to the right and out over the square, side by side, so none ever touches the next. */
const way = (() => { const [x, z] = at(0, 0), [a, b] = at(0.8, 0.62); return [a - x, b - z] as [number, number] })()
export const flags = (ground: (x: number, z: number) => number): Flag[] => {
  const put = ([u, w]: Spot, high: number, long: number, cloth?: Cloth): Flag => { const [x, z] = at(u, w); return { x, y: ground(x, z) + high, z, way, long, cloth } }
  return [...poles.map((p, i) => put(p, LINE.high - 0.12, 1.42, CLOTHS[ROW[i]])), put([PAIR.u[0], PAIR.w], PAIR.high - 0.15, 2.2), put([PAIR.u[1], PAIR.w], PAIR.high - 0.15, 2.2, CLOTHS.europe)]
}
export function masts(s: Shape, ground: (x: number, z: number) => number) {
  const one = (p: Spot, high: number, r: number) => { on(s, ...p, 0, ground(...at(...p))); s.lathe([[r * 2.4, -0.1], [r * 2.4, 0.05], [r, 0.09], [r * 0.8, high], [r * 1.5, high + 0.02], [r * 1.2, high + 0.08], [0, high + 0.11]], small ? 5 : 8, STEEL) }
  for (const p of poles) one(p, LINE.high, 0.032); for (const u of PAIR.u) one([u, PAIR.w], PAIR.high, 0.045)
  const m = (PAIR.u[0] + PAIR.u[1]) / 2, n = small ? 12 : 28, [a, b] = PAIR.bed; on(s, m, PAIR.w, 0, ground(...at(m, PAIR.w))); for (let i = 0; i < n; i++) { const p = (k: number, v: number): [number, number, number] => { const t = (i + k) * ((Math.PI * 2) / n); return [Math.cos(t) * a, v, -Math.sin(t) * b] }; s.bar(p(0, 0.05), p(1, 0.05), 0.14, 0.16, SLAB) }
}
