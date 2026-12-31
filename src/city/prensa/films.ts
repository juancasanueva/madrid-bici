/** What the cinema of the Palacio de la Prensa shows: films nobody has made, on lit panels, all drawn with a few flat shapes. */
import { coin } from '../cortes/plan'
import { paint, type Paint, type Shape } from '../shape'
import { strokes, write } from '../strokes'
import type { Spot } from '../thing'
import { fine } from './plan'

const hue = (r: number, g: number, b: number, glow = 0.62): Paint => paint([r, g, b], 'lamp', { rough: 0.35, glow })
const NIGHT = hue(0.012, 0.022, 0.075), TEAL = hue(0.008, 0.095, 0.12), EMBER = hue(0.86, 0.2, 0.03), GOLD = hue(1, 0.6, 0.09), PAPER = hue(0.92, 0.84, 0.66), RED = hue(0.62, 0.022, 0.018), BLACK = hue(0.006, 0.006, 0.008, 0.02), PLUM = hue(0.1, 0.015, 0.09), ROSE = hue(0.45, 0.05, 0.07), BEAM = hue(0.14, 0.17, 0.27), WHITE = hue(1, 0.97, 0.9)
/** Draws on a panel: from its left foot, in parts of its height, each layer a little before the one below. */
type Draw = (x: number, y: number, l?: number) => [number, number, number]
const LAYER = 0.004
function shapes(s: Shape, u: number, v: number, k: number, w: number) {
  const at: Draw = (x, y, l = 1) => [u + x * k, v + y * k, w + l * LAYER]
  return {
    at, area: (x0: number, x1: number, y0: number, y1: number, what: Paint, l = 1) => s.flat([at(x0, y0, l), at(x1, y0, l), at(x1, y1, l), at(x0, y1, l)], what),
    form: (line: Spot[], what: Paint, l = 1) => s.flat(line.map(([x, y]) => at(x, y, l)), what),
    disc: (x: number, y: number, r: number, what: Paint, l = 1) => coin(s, u + x * k, v + y * k, w + l * LAYER, r * k, what, fine(26)),
    text: (words: string, x: number, y: number, high: number, what: Paint, wide = 9) => { const h = Math.min(high, wide / strokes(words).wide); write(s, words, u + x * k, v + y * k, w + LAYER * 5, h * k, h * k * 0.15, what, 0.003) },
  }
}
type Panel = ReturnType<typeof shapes>
/** The cylinders of a press and the paper that runs through them. */
const press = (p: Panel, x: number, y: number, k: number) => { for (const [dx, dy, r] of [[-0.5, 0.16, 0.34], [0.12, -0.2, 0.26], [0.6, 0.22, 0.3]] as const) { p.disc(x + dx * k, y + dy * k, r * k, EMBER, 2); p.disc(x + dx * k, y + dy * k, r * k * 0.8, TEAL, 3); p.disc(x + dx * k, y + dy * k, r * k * 0.62, GOLD, 4); p.disc(x + dx * k, y + dy * k, r * k * 0.16, BLACK, 5) } p.form([[x - k * 1.1, y - 0.36 * k], [x - 0.44 * k, y - 0.24 * k], [x - 0.44 * k, y - 0.17 * k], [x - k * 1.1, y - 0.27 * k]], PAPER, 2); p.form([[x + 0.1 * k, y + 0.05 * k], [x + 1.1 * k, y + 0.56 * k], [x + 1.1 * k, y + 0.64 * k], [x + 0.1 * k, y + 0.12 * k]], PAPER, 1) }
/** Towers before a setting sun. */
const skyline = (p: Panel, x0: number, x1: number, y: number, k: number) => { const heights = [0.3, 0.46, 0.36, 0.74, 0.62, 0.4, 0.52, 0.28, 0.44], d = (x1 - x0) / heights.length; heights.forEach((h, i) => { p.area(x0 + i * d, x0 + (i + 1) * d, y, y + h * k, BLACK, 3); for (let j = 0; j < 5; j++) if ((i * 7 + j * 5) % 4 === 1 && 0.08 + j * 0.12 < h - 0.06) p.area(x0 + (i + 0.3) * d, x0 + (i + 0.45) * d, y + (0.08 + j * 0.12) * k, y + (0.13 + j * 0.12) * k, GOLD, 4) }) }
/** A drop of ink. */
const drop = (p: Panel, x: number, y: number, k: number, what: Paint) => { p.disc(x, y, 0.3 * k, what, 2); p.form([[x - 0.285 * k, y + 0.1 * k], [x + 0.285 * k, y + 0.1 * k], [x + 0.1 * k, y + 0.48 * k], [x, y + 0.78 * k], [x - 0.1 * k, y + 0.48 * k]], what, 2) }
/** A reporter's hat, a card in its band. */
const hat = (p: Panel, x: number, y: number, k: number) => { p.form(Array.from({ length: 22 }, (_, i): Spot => { const a = (i / 22) * Math.PI * 2; return [x + Math.cos(a) * 0.66 * k, y + Math.sin(a) * 0.13 * k] }), BLACK, 3); p.form([[x - 0.38 * k, y], [x + 0.38 * k, y], [x + 0.33 * k, y + 0.42 * k], [x + 0.1 * k, y + 0.36 * k], [x - 0.12 * k, y + 0.44 * k], [x - 0.33 * k, y + 0.36 * k]], BLACK, 3); p.form([[x - 0.375 * k, y + 0.09 * k], [x + 0.375 * k, y + 0.09 * k], [x + 0.365 * k, y + 0.18 * k], [x - 0.365 * k, y + 0.18 * k]], RED, 4); p.form([[x + 0.16 * k, y + 0.1 * k], [x + 0.34 * k, y + 0.13 * k], [x + 0.3 * k, y + 0.34 * k], [x + 0.12 * k, y + 0.3 * k]], PAPER, 5) }

/** The films on the canopy: each fills a panel so many times as wide as it is high. */
export const FILMS: { name: string; draw(p: Panel, wide: number): void }[] = [
  { name: 'LA ULTIMA ROTATIVA', draw: (p, a) => { p.area(0, a, 0, 1, TEAL, 0); press(p, a * 0.26, 0.5, 0.44); p.text('LA ULTIMA', a * 0.75, 0.56, 0.17, PAPER, a * 0.42); p.text('ROTATIVA', a * 0.75, 0.26, 0.22, GOLD, a * 0.44) } },
  { name: 'CALLAO 1929', draw: (p, a) => { [PLUM, ROSE, EMBER].forEach((what, i) => p.area(0, a, i === 2 ? 0 : 0.72 - i * 0.3, 1 - i * 0.28 - (i === 2 ? 0.02 : 0), what, 0)); p.disc(a * 0.5, 0.34, 0.24, GOLD, 1); skyline(p, 0, a, 0, 0.62); p.text('CALLAO 1929', a * 0.5, 0.76, 0.17, WHITE, a * 0.86) } },
  { name: 'TINTA FRESCA', draw: (p, a) => { p.area(0, a, 0, 1, PAPER, 0); drop(p, a * 0.24, 0.36, 0.78, BLACK); p.disc(a * 0.09, 0.2, 0.045, BLACK); p.disc(a * 0.08, 0.7, 0.035, BLACK); p.text('TINTA', a * 0.7, 0.55, 0.25, BLACK, a * 0.5); p.text('FRESCA', a * 0.7, 0.2, 0.25, RED, a * 0.5) } },
  { name: 'NOCHE DE PRENSA', draw: (p, a) => { p.area(0, a, 0, 1, NIGHT, 0); p.form([[a * 0.08, 0], [a * 0.14, 0], [a * 0.42, 1], [a * 0.22, 1]], BEAM); p.form([[a * 0.42, 0], [a * 0.48, 0], [a * 0.3, 1], [a * 0.12, 1]], BEAM, 2); hat(p, a * 0.27, 0.34, 0.6); p.text('NOCHE DE', a * 0.74, 0.58, 0.18, GOLD, a * 0.44); p.text('PRENSA', a * 0.74, 0.24, 0.25, WHITE, a * 0.44) } },
]
/** A film on a lying panel. */
export const film = (s: Shape, k: number, u0: number, u1: number, v0: number, v1: number, w: number) => { const high = v1 - v0; FILMS[k % FILMS.length].draw(shapes(s, u0, v0, high, w), (u1 - u0) / high) }
/** One that stands, at the doors: its picture, its name, when it begins. */
export function bill(s: Shape, k: number, u0: number, u1: number, v0: number, v1: number, w: number) {
  const high = v1 - v0, a = (u1 - u0) / high, p = shapes(s, u0, v0, high, w), m = a / 2
  if (k % 2) { p.area(0, a, 0, 1, RED, 0); p.disc(m, 0.62, a * 0.4, EMBER); hat(p, m, 0.5, a * 0.66); p.text('NOCHE DE', m, 0.27, 0.09, PAPER, a * 0.8); p.text('PRENSA', m, 0.13, 0.12, WHITE, a * 0.8) } else { p.area(0, a, 0, 1, TEAL, 0); press(p, m, 0.66, a * 0.46); p.text('LA ULTIMA', m, 0.31, 0.08, PAPER, a * 0.8); p.text('ROTATIVA', m, 0.17, 0.11, GOLD, a * 0.84) }
  p.text(k % 2 ? '17 20 22' : '14 18 21', m, 0.045, 0.05, PAPER, a * 0.6)
}
