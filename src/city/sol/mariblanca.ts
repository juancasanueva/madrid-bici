/** The Mariblanca: a woman of white marble with a child, on a column older than most of the houses round it. */
import { paint, type P3, type Shape } from '../shape'
import { fence, turned, type Thing } from '../thing'
import { MARIBLANCA } from './places'

const MARBLE = paint([0.62, 0.6, 0.55], 'stone', { rough: 0.6 }), WORN = paint([0.5, 0.465, 0.395], 'stone', { rough: 0.8, shade: 0.12 }), DARK = paint([0.055, 0.05, 0.045], 'plain', { rough: 0.55, metal: 0.4 }), GRANITE = paint([0.3, 0.29, 0.275], 'stone', { rough: 0.85 })
const FOOT = { ...MARIBLANCA, turn: Math.atan2(-0.96, 0.28) }

/** What stands upright and is not a post: at a height so wide and so deep, its middle, and how much its folds stand out. */
type Section = [high: number, wide: number, deep: number, u: number, w: number, fold: number]
function sections(list: Section[], y: number): Section {
  const j = Math.max(list.findIndex((a) => a[0] >= y), 1), a = list[j - 1], b = list[j], t = Math.min(Math.max((y - a[0]) / (b[0] - a[0]), 0), 1), k = t * t * (3 - 2 * t)
  return a.map((v, i) => v + (b[i] - v) * k) as Section
}
/** Folds of cloth round a body: deep and slow at the hem, fine at the breast. */
function draped(s: Shape, list: Section[], size: number, u0: number, v0: number, w0: number, seed: number) {
  const from = list[0][0], to = list[list.length - 1][0], rows = Math.round((to - from) / 0.035), n = 56
  s.skin(Array.from({ length: rows + 1 }, (_, j) => {
    const y = from + ((to - from) * j) / rows, [, wide, deep, u, w, fold] = sections(list, y)
    return Array.from({ length: n }, (_, i): P3 => {
      const a = (i / n) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), wave = Math.sin(8 * a + 1.6 * Math.sin(2 * a + seed) + y * 1.3) * 0.62 + Math.sin(15 * a + y * 2.6 + seed) * 0.38, r = 1 + fold * wave
      return [u0 + (u + c * wide * r) * size, v0 + y * size, w0 + (w - d * deep * r) * size]
    })
  }), MARBLE)
}
function head(s: Shape, u: number, v: number, w: number, r: number, turn: number) {
  const n = 20, c = Math.cos(turn), d = Math.sin(turn)
  s.skin(Array.from({ length: 15 }, (_, j) => {
    const t = (j / 14) * Math.PI, y = -Math.cos(t), k = Math.sin(t)
    return Array.from({ length: n }, (_, i): P3 => {
      const a = (i / n) * Math.PI * 2, x = Math.cos(a) * k * 0.8, z0 = -Math.sin(a) * k, front = Math.max(z0, 0)
      // Chin, nose and brow, and hair that stands out behind.
      const z = z0 * 0.95 + front ** 6 * (Math.exp(-(((y + 0.1) / 0.16) ** 2)) * 0.26 - Math.exp(-(((y - 0.2) / 0.1) ** 2)) * 0.06) - (z0 < 0 ? 0.14 * k : 0)
      return [u + (x * c - z * d) * r, v + (y * 1.16 - front * 0.06) * r, w + (x * d + z * c) * r]
    })
  }), MARBLE)
  // The hair, rolled round the brow and tied in a knot.
  s.tube(Array.from({ length: 17 }, (_, i): P3 => { const a = Math.PI * (-0.08 + (1.16 * i) / 16), x = Math.cos(a) * 0.86, z = Math.sin(a) * 0.5 - 0.18, y = 0.5 + Math.sin(a) * 0.32; return [u + (x * c - z * d) * r, v + y * r, w + (x * d + z * c) * r] }), Array.from({ length: 17 }, (_, i) => r * (0.17 + 0.05 * Math.sin(i * 2.4))), MARBLE, 8)
  s.lathe([[0, -0.42], [0.3, -0.26], [0.4, 0], [0.28, 0.27], [0, 0.4]].map(([a, b]) => [a * r, v + (0.35 + b) * r] as [number, number]), 12, MARBLE, u + 1.05 * d * r, w - 1.05 * c * r)
}

function woman(s: Shape, y: number) {
  // Her weight on one leg, the other knee forward.
  draped(s, [[0, 0.25, 0.21, 0, 0, 0.13], [0.06, 0.235, 0.2, 0, 0, 0.13], [0.45, 0.195, 0.175, 0.01, 0.02, 0.12], [0.62, 0.195, 0.18, 0.02, 0.035, 0.1], [0.92, 0.2, 0.15, 0.035, 0.01, 0.05], [1.1, 0.148, 0.115, 0.02, 0, 0.035], [1.27, 0.168, 0.13, 0, 0.012, 0.035], [1.4, 0.182, 0.1, -0.01, 0, 0.02], [1.47, 0.12, 0.075, -0.01, -0.005, 0.01], [1.51, 0.056, 0.056, -0.01, 0, 0], [1.6, 0.05, 0.052, -0.01, 0.008, 0]], 1, 0, y, 0, 0.4)
  // The mantle runs from her hip across to the shoulder, its edge rolled.
  const roll = (from: number, to: number, r: number, lift: number) => s.tube(Array.from({ length: 23 }, (_, i): P3 => { const a = from + ((to - from) * i) / 22, up = 0.93 + lift * (0.5 + 0.5 * Math.cos(a)); const [, wide, deep, u, w] = sections([[0, 0.25, 0.21, 0, 0, 0], [0.92, 0.215, 0.165, 0.035, 0.01, 0], [1.1, 0.165, 0.13, 0.02, 0, 0], [1.42, 0.19, 0.115, -0.01, 0, 0]], up); return [u + Math.cos(a) * wide, y + up, w + Math.sin(a) * deep] }), Array.from({ length: 23 }, (_, i) => r * (0.75 + 0.35 * Math.sin(i * 1.7))), MARBLE, 8)
  roll(0, Math.PI * 2, 0.034, 0.08); roll(0.2, Math.PI * 1.9, 0.026, 0.13); roll(-0.5, Math.PI * 0.95, 0.024, 0.42)
  draped(s, [[0.58, 0.225, 0.2, 0.02, 0.03, 0.09], [0.75, 0.222, 0.185, 0.03, 0.02, 0.07], [0.94, 0.208, 0.158, 0.035, 0.01, 0.04]], 1, 0, y, 0, 2.2)
  head(s, -0.012, y + 1.725, 0.012, 0.105, 0.35)
  // One hand at her breast, the other on the child.
  s.tube([[-0.165, y + 1.4, 0], [-0.225, y + 1.3, 0.01], [-0.255, y + 1.14, 0.045], [-0.2, y + 1.17, 0.14], [-0.1, y + 1.25, 0.175], [-0.05, y + 1.28, 0.165]], [0.06, 0.055, 0.045, 0.04, 0.032, 0.03], MARBLE, 9)
  s.tube([[0.15, y + 1.4, 0], [0.215, y + 1.3, 0], [0.26, y + 1.14, 0.02], [0.29, y + 1.02, 0.09], [0.3, y + 0.96, 0.13]], [0.06, 0.055, 0.045, 0.034, 0.03], MARBLE, 9)
  // The child leans on her.
  draped(s, [[0, 0.1, 0.09, 0, 0, 0.1], [0.3, 0.085, 0.08, 0, 0, 0.09], [0.5, 0.1, 0.082, -0.01, 0, 0.05], [0.66, 0.088, 0.066, -0.015, 0, 0.02], [0.72, 0.04, 0.04, -0.015, 0.005, 0], [0.76, 0.034, 0.034, -0.015, 0.01, 0]], 1, 0.33, y, 0.07, 1.1)
  head(s, 0.31, y + 0.83, 0.085, 0.082, -0.3)
  s.tube([[0.25, y + 0.66, 0.08], [0.2, y + 0.72, 0.13], [0.15, y + 0.8, 0.16]], [0.032, 0.028, 0.022], MARBLE, 7)
  s.box(-0.36, y - 0.09, -0.27, 0.46, y + 0.01, 0.29, MARBLE, 'b')
}

/** A shield under a crown between scrolls, raised from the drum. */
function arms(s: Shape, y: number, r: number) {
  const n = 26, bump = (a: number, b: number) => {
    const oval = Math.hypot(a / 0.52, (b + 0.08) / 0.6), rim = Math.exp(-(((oval - 1) / 0.13) ** 2)) * 0.075, shield = oval < 1 ? 0.05 + 0.02 * Math.sin(a * 21) * Math.sin(b * 19) + (Math.abs(a) < 0.04 || Math.abs(b + 0.08) < 0.04 ? 0.02 : 0) : 0
    const scroll = Math.max(0, Math.sin(Math.atan2(b, a) * 9 + oval * 7)) * Math.exp(-(((oval - 1.3) / 0.2) ** 2)) * 0.07, crown = b > 0.55 && Math.abs(a) < 0.34 ? 0.06 + 0.03 * Math.cos(a * 27) : 0
    return Math.max(rim, shield, scroll, crown) * Math.max(0, 1 - Math.max(Math.abs(a), Math.abs(b)) ** 12)
  }
  s.sheet(Array.from({ length: n + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i): P3 => { const a = (i / n) * 2 - 1, b = 1 - (j / n) * 2, t = (a * 0.44) / r, d = r - 0.012 + bump(a, b); return [Math.sin(t) * d, y + b * 0.52, Math.cos(t) * d] })), MARBLE)
}

export const mariblanca: Thing = {
  name: 'mariblanca',
  holes: [],
  posts: fence(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return turned(FOOT, Math.cos(a) * 1.15, Math.sin(a) * 1.15) }), 0.4, true).concat({ ...MARIBLANCA, r: 1 }),
  room: [{ ...MARIBLANCA, r: 2 }],
  lamps: [0, 1, 2].map((k) => { const [x, z] = turned(FOOT, Math.sin(k * 2.1) * 1.7, Math.cos(k * 2.1) * 1.7); return { x, z, high: 0.4, power: 0.22, tone: [1, 0.86, 0.66], reach: 7 } }),
  build(s, ground) {
    const y = ground(MARIBLANCA.x, MARIBLANCA.z), n = 40
    s.stand(MARIBLANCA.x, y, MARIBLANCA.z, FOOT.turn)
    s.lathe([[1.5, -0.4], [1.5, 0.13], [1.47, 0.16], [1.12, 0.16], [1.12, 0.31], [1.09, 0.34], [0.8, 0.34]], n, GRANITE)
    s.lathe([[0.8, 0.34], [0.8, 0.46], [0.74, 0.56], [0.7, 0.62], [0.7, 0.66]], n, WORN).lathe([[0.7, 0.66], [0.72, 0.68], [0.72, 0.86], [0.66, 0.89]], n, DARK)
    s.lathe([[0.66, 0.89], [0.645, 1], [0.625, 3.95]], n, WORN).lathe([[0.63, 3.95], [0.66, 3.98], [0.66, 4.1], [0.74, 4.16], [0.74, 4.22], [0.57, 4.26]], n, DARK)
    s.lathe([[0.57, 4.26], [0.56, 5.3]], n, WORN).lathe([[0.57, 5.3], [0.6, 5.33], [0.6, 5.42], [0.67, 5.48], [0.67, 5.54], [0.5, 5.58], [0, 5.58]], n, DARK)
    arms(s, 4.78, 0.565)
    woman(s, 5.67)
  },
}
