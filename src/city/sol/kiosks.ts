/** Two round kiosks: glass from the counter to the roof, a flat disc for a hat, all they sell in rows of colour inside. */
import { dice } from '../../core/dice'
import { paint, type P3, type Shape } from '../shape'
import { letter } from '../strokes'
import { fence, turned, type Thing } from '../thing'
import { KIOSKS } from './places'

const R = 2.05, HIGH = 2.75, SIDES = 16, BRIM = 2.75
const STEEL = paint([0.5, 0.51, 0.52], 'plain', { rough: 0.28, metal: 0.9 }), DARK = paint([0.035, 0.037, 0.04], 'plain', { rough: 0.45 }), ROOF = paint([0.13, 0.15, 0.165], 'plain', { rough: 0.35, metal: 0.5 }), FLOOR = paint([0.2, 0.19, 0.18], 'stone', { rough: 0.6 }), WHITE = paint([0.7, 0.69, 0.66], 'plain', { rough: 0.5 })
const SPINES = [[0.62, 0.05, 0.04], [0.78, 0.5, 0.05], [0.04, 0.2, 0.5], [0.72, 0.7, 0.64], [0.05, 0.36, 0.22], [0.6, 0.2, 0.42], [0.9, 0.32, 0.08], [0.1, 0.42, 0.58], [0.08, 0.08, 0.09], [0.66, 0.56, 0.3]]
const angle = (i: number) => ((i + 0.5) / SIDES) * Math.PI * 2, spot = (i: number, r: number): [number, number] => [Math.sin(angle(i)) * r, Math.cos(angle(i)) * r]

function kiosk(s: Shape, k: (typeof KIOSKS)[number], ground: (x: number, z: number) => number, seed: number): P3[][] {
  const glass: P3[][] = [], rnd = dice(seed)
  s.stand(k.x, ground(k.x, k.z), k.z, k.turn)
  s.lathe([[R + 0.1, -0.4], [R + 0.1, 0.1], [R + 0.04, 0.12]], 32, DARK).lathe([[R + 0.04, 0.12], [0, 0.121]], 32, FLOOR)
  // The front has no pane but a counter with sweets and papers.
  for (let i = 0; i < SIDES; i++) {
    const [u0, w0] = spot(i, R), [u1, w1] = spot(i + 1, R), front = i === SIDES - 1 || i === SIDES - 2 || i === 0
    s.bar([u0, 0.12, w0], [u0, HIGH, w0], 0.05, 0.09, STEEL, [u0, 0, w0]).bar([u0, 0.18, w0], [u1, 0.18, w1], 0.07, 0.12, STEEL).bar([u0, HIGH - 0.05, w0], [u1, HIGH - 0.05, w1], 0.07, 0.1, STEEL)
    const pane = (v0: number, v1: number) => glass.push(([[u0, v0, w0], [u1, v0, w1], [u1, v1, w1], [u0, v1, w0]] as P3[]).map((p) => s.place(p)))
    if (!front) { pane(0.24, HIGH - 0.1); continue }
    pane(0.24, 0.98)
    const [a0, b0] = spot(i, R + 0.16), [a1, b1] = spot(i + 1, R + 0.16), [c0, d0] = spot(i, R - 0.42), [c1, d1] = spot(i + 1, R - 0.42)
    s.flat([[a0, 1.04, b0], [a1, 1.04, b1], [c1, 1.04, d1], [c0, 1.04, d0]], STEEL).flat([[a0, 0.98, b0], [a1, 0.98, b1], [a1, 1.04, b1], [a0, 1.04, b0]], STEEL).flat([[c0, 0.98, d0], [c1, 0.98, d1], [a1, 0.98, b1], [a0, 0.98, b0]], DARK)
    for (let n = 0; n < 5; n++) { const t = (n + 0.5) / 5, [u, w] = [a0 + (a1 - a0) * t, b0 + (b1 - b0) * t].map((v) => v * 0.95), tone = rnd.pick(SPINES); s.box(u - 0.05, 1.04, w - 0.07, u + 0.05, 1.04 + rnd.range(0.03, 0.16), w + 0.05, paint(tone, 'plain', { rough: 0.5, glow: 0.12 }), 'b') }
  }
  // Shelves round a core, lit from above; their goods in colours, no two alike.
  s.lathe([[0.95, 0.12], [0.95, HIGH]], 24, paint([0.5, 0.46, 0.4], 'plain', { rough: 0.8, glow: 0.12 }))
  for (let row = 0; row < 7; row++) {
    const y = 0.34 + row * 0.33, n = 34
    s.lathe([[0.95, y - 0.02], [1.24, y - 0.02], [1.24, y], [0.95, y]], 24, WHITE)
    for (let i = 0; i < n; i++) if (rnd.chance(0.93)) {
      const a = (i / n) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), wide = rnd.range(0.06, 0.098), high = rnd.range(0.17, 0.28), at = (u: number, v: number, r: number): P3 => [d * r + c * u, y + v, c * r - d * u], what = paint(rnd.pick(SPINES).map((v) => v * rnd.range(0.7, 1.15)), 'plain', { rough: 0.4, glow: 0.42 })
      s.flat([at(-wide, 0, 1.22), at(wide, 0, 1.22), at(wide, high, 1.17), at(-wide, high, 1.17)], what)
      if (rnd.chance(0.6)) s.flat([at(-wide * 0.7, high * 0.62, 1.186), at(wide * 0.7, high * 0.62, 1.186), at(wide * 0.7, high * 0.86, 1.178), at(-wide * 0.7, high * 0.86, 1.178)], paint([0.8, 0.78, 0.72], 'plain', { glow: 0.3 }))
    }
  }
  // Postcards on a turning stand beside the counter.
  const [pu, pw] = [1.75, 2.35]
  s.lathe([[0.2, 0], [0.2, 0.03], [0.02, 0.05], [0.02, 1.72], [0, 1.74]], 10, DARK, pu, pw)
  for (let row = 0; row < 6; row++) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), y = 0.5 + row * 0.2, at = (u: number, v: number, r: number): P3 => [pu + d * r + c * u, y + v, pw + c * r - d * u]; s.flat([at(-0.05, 0, 0.17), at(0.05, 0, 0.17), at(0.05, 0.15, 0.15), at(-0.05, 0.15, 0.15)], paint(rnd.pick(SPINES), 'plain', { rough: 0.3 }), true) }
  // The hat: a ring of light under it, its edge a band with the word in lit letters.
  s.lathe([[0, HIGH - 0.02], [R - 0.2, HIGH - 0.02]].reverse() as [number, number][], 32, WHITE).lathe([[R - 0.62, HIGH - 0.035], [R - 0.86, HIGH - 0.035]], 32, paint([1, 0.92, 0.78], 'lamp', { glow: 2.4 }))
  s.lathe([[R - 0.2, HIGH - 0.02], [BRIM - 0.12, HIGH + 0.05]].map(([r, y]) => [r, y] as [number, number]).reverse(), 40, WHITE).lathe([[BRIM - 0.12, HIGH + 0.05], [BRIM, HIGH + 0.08], [BRIM, HIGH + 0.36], [BRIM - 0.06, HIGH + 0.4], [0, HIGH + 0.52]], 40, ROOF)
  for (const turn of [0, Math.PI]) letter(s, k.word, 0.17, 0.03, paint([1, 0.86, 0.6], 'lamp', { glow: 1.7 }), (u, v) => { const a = turn + u / BRIM; return [Math.sin(a) * (BRIM + 0.012), HIGH + 0.135 + v, Math.cos(a) * (BRIM + 0.012)] })
  return glass
}

export const kiosks: Thing[] = KIOSKS.map((k, i) => ({
  name: 'kiosk',
  holes: [],
  posts: [...fence(Array.from({ length: 16 }, (_, n) => { const [u, w] = spot(n, R - 0.25); return turned(k, u, w) }), 0.42, true), { x: k.x, z: k.z, r: 1.5 }, { x: turned(k, 1.75, 2.35)[0], z: turned(k, 1.75, 2.35)[1], r: 0.25 }],
  room: [{ x: k.x, z: k.z, r: 3.1 }],
  lamps: [{ x: k.x, z: k.z, high: 2.5, power: 0.55, tone: [1, 0.9, 0.74], reach: 8 }],
  build: (s, ground) => kiosk(s, k, ground, 40 + i),
}))
