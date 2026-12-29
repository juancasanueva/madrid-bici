/** What is on at the theatre: four plays nobody has written, each with a picture of a few plain shapes. They hang as long banners between the windows and in the cases beside the doors. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { IRON } from '../encarnacion/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'

const cloth = (r: number, g: number, b: number): Paint => paint([r, g, b], 'plain', { rough: 0.75 })
const NIGHT = cloth(0.02, 0.028, 0.06), INK = cloth(0.022, 0.02, 0.022), PAPER = cloth(0.62, 0.575, 0.47), MOON = cloth(0.72, 0.62, 0.34), BLUE = cloth(0.03, 0.13, 0.33), SKY = cloth(0.2, 0.36, 0.46), RED = cloth(0.36, 0.035, 0.025), WHITE = cloth(0.68, 0.66, 0.6), CLAY = cloth(0.3, 0.1, 0.05), TEAL = cloth(0.03, 0.17, 0.17), GLOW = cloth(0.75, 0.5, 0.16)

/** A sheet of paper one wide and one high, its foot at 0; everything on it lies a little before the last. */
class Sheet {
  private layer = 0
  private readonly s: Shape; private readonly at: readonly [number, number, number, number]; private readonly w: number
  constructor(s: Shape, at: readonly [number, number, number, number], w: number) { this.s = s; this.at = at; this.w = w }
  private spot(x: number, y: number): P3 { const [a, b, c, d] = this.at; return [a + (b - a) * x, c + (d - c) * y, this.w + this.layer * 0.007] }
  fill(points: Spot[], what: Paint) { this.layer++; this.s.flat(points.map(([x, y]) => this.spot(x, y)), what); return this }
  box(x0: number, y0: number, x1: number, y1: number, what: Paint) { return this.fill([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], what) }
  /** A round of so many parts of the width. */
  round(x: number, y: number, r: number, what: Paint, from = 0, to = Math.PI * 2, tall = 1) {
    const [a, b, c, d] = this.at, k = ((b - a) / (d - c)) * tall, n = small ? 10 : 22; return this.fill(Array.from({ length: n + (to - from > 6 ? 0 : 1) }, (_, i): Spot => { const t = from + ((to - from) * i) / n; return [x + Math.cos(t) * r, y + Math.sin(t) * r * k] }), what)
  }
  /** Lines of the title, from the top down, each as large as the width lets it be. */
  say(lines: string[], y: number, what: Paint, most = 0.17) {
    const [a, b, c, d] = this.at; this.layer++; let v = c + (d - c) * y
    for (const line of lines) { const high = Math.min((b - a) * most, ((b - a) * 0.84) / (line.length * 0.82)); v -= high; write(this.s, line, (a + b) / 2, v, this.w + this.layer * 0.007, high, high * 0.17, what); v -= high * 0.42 }
    return this
  }
}

const PLAYS: ((p: Sheet) => void)[] = [
  // Houses that stand on their own mirror image, a lit window in one of them.
  (p) => {
    p.box(0, 0, 1, 1, NIGHT).box(0, 0.12, 1, 0.38, cloth(0.05, 0.08, 0.14)); for (const [x, high, k] of [[0.12, 0.2, SKY], [0.38, 0.27, WHITE], [0.66, 0.17, SKY]] as const) {
      const house = (t: number): Spot[] => [[x, 0.38], [x + 0.22, 0.38], [x + 0.22, 0.38 + t * high * 0.72], [x + 0.11, 0.38 + t * high], [x, 0.38 + t * high * 0.72]]; p.fill(house(1), k).fill(house(-0.8).reverse(), TEAL)
    }
    p.box(0.46, 0.46, 0.54, 0.52, GLOW).box(0.46, 0.27, 0.54, 0.31, GLOW).say(['LA CASA', 'DE LOS', 'ESPEJOS'], 0.95, PAPER)
  },
  // Roofs under a great moon, a cat on the ridge.
  (p) => {
    p.box(0, 0, 1, 1, INK).round(0.6, 0.55, 0.3, MOON).fill([[0, 0.2], [1, 0.2], [1, 0.34], [0.74, 0.42], [0.44, 0.33], [0.24, 0.4], [0, 0.32]], CLAY).fill([[0, 0], [1, 0], [1, 0.24], [0.6, 0.31], [0.3, 0.22], [0, 0.27]], cloth(0.12, 0.045, 0.03))
    p.fill([[0.66, 0.41], [0.82, 0.41], [0.8, 0.455], [0.76, 0.48], [0.77, 0.5], [0.79, 0.525], [0.755, 0.512], [0.73, 0.525], [0.725, 0.5], [0.7, 0.46]], INK).fill([[0.68, 0.41], [0.69, 0.425], [0.6, 0.425], [0.56, 0.455], [0.54, 0.45], [0.58, 0.412]], INK); for (const x of [0.16, 0.5, 0.78]) p.box(x, 0.1, x + 0.09, 0.15, GLOW)
    p.say(['NOCHE DE', 'TEJADOS'], 0.95, MOON)
  },
  // A blue parasol seen from the side, its shade on the sand.
  (p) => {
    p.box(0, 0, 1, 1, PAPER).box(0, 0, 1, 0.16, GLOW).round(0.55, 0.13, 0.26, cloth(0.4, 0.25, 0.08), 0, 7, 0.24).box(0.49, 0.13, 0.515, 0.56, INK).round(0.5, 0.45, 0.42, BLUE, 0, Math.PI, 0.8); for (const [a, b] of [[0.16, 0.34], [0.52, 0.7]]) p.fill([[a, 0.45], [b, 0.45], [0.5, 0.566]], SKY)
    p.round(0.5, 0.568, 0.025, RED).say(['LA', 'SOMBRILLA', 'AZUL'], 0.95, BLUE, 0.2)
  },
  // The front of an old tram with its lamp.
  (p) => {
    p.box(0, 0, 1, 1, RED).fill([[0.3, 0], [0.7, 0], [0.56, 0.2], [0.44, 0.2]], INK).box(0.22, 0.17, 0.78, 0.36, PAPER).box(0.22, 0.17, 0.78, 0.2, INK).fill([[0.22, 0.36], [0.78, 0.36], [0.78, 0.5], [0.7, 0.545], [0.3, 0.545], [0.22, 0.5]], BLUE); for (const [a, b] of [[0.27, 0.41], [0.43, 0.57], [0.59, 0.73]]) p.box(a, 0.38, b, 0.49, GLOW)
    p.round(0.5, 0.28, 0.08, GLOW).box(0.36, 0.505, 0.64, 0.535, INK).box(0.49, 0.545, 0.51, 0.62, INK).say(['EL ULTIMO', 'TRANVIA'], 0.95, PAPER, 0.2)
  },
]
/** A long banner before the wall, between two poles of iron. */
export function banner(s: Shape, u0: number, u1: number, v0: number, v1: number, w: number, which: number) {
  for (const v of [v0, v1]) { s.bar([u0 - 0.06, v, w], [u1 + 0.06, v, w], 0.045, 0.045, IRON); for (const u of [u0 + 0.1, u1 - 0.1]) s.bar([u, v, 0], [u, v, w], 0.025, 0.025, IRON) }
  s.flat([[u1, v0, w - 0.012], [u0, v0, w - 0.012], [u0, v1, w - 0.012], [u1, v1, w - 0.012]], INK); PLAYS[which % PLAYS.length](new Sheet(s, [u0, u1, v0, v1], w))
}
/** A case of iron on the wall with a bill in it. */
export function bill(s: Shape, u0: number, u1: number, v0: number, v1: number, which: number) {
  s.box(u0 - 0.05, v0 - 0.05, 0, u1 + 0.05, v1 + 0.05, 0.03, IRON, 'k'); quad(s, u0, u1, v0, v1, 0.033, PAPER); PLAYS[which % PLAYS.length](new Sheet(s, [u0 + 0.02, u1 - 0.02, v0 + 0.02, v1 - 0.02], 0.034))
}
export const TITLES = PLAYS.length
