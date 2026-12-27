/** The gardens to both sides of the Plaza de Oriente: the monument to a corporal who fell in 1909, an officer's bust, a stone planter, and the playground under the planes. */
import { BOX, clipped, column } from '../leafy'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { write } from '../strokes'
import { fence, turned, type Spot, type Thing } from '../thing'
import type { Figure } from './figures'
import { at, ORIGIN } from './places'

const SAND = paint([0.56, 0.485, 0.36], 'blocks', { rough: 0.86 }), CUT = paint([0.58, 0.505, 0.38], 'stone', { rough: 0.84 }), LETTERS = paint([0.2, 0.16, 0.11], 'plain', { rough: 0.9 })
const GREY = paint([0.4, 0.4, 0.395], 'stone', { rough: 0.7 }), GRANITE = paint([0.25, 0.25, 0.245], 'blocks', { rough: 0.68 }), DARK = paint([0.115, 0.12, 0.125], 'stone', { rough: 0.36 }), PLAQUE = paint([0.6, 0.58, 0.53], 'stone', { rough: 0.5 }), INK = paint([0.05, 0.045, 0.04], 'plain', { rough: 0.8 })

type Rect = [u0: number, w0: number, u1: number, w1: number]
/** A block whose sides lean, from one rectangle up to another. */
function leaning(s: Shape, v0: number, a: Rect, v1: number, b: Rect, of: Paint, top: Paint | null = of) {
  const p = ([u0, w0, u1, w1]: Rect, v: number): P3[] => [[u0, v, w1], [u1, v, w1], [u1, v, w0], [u0, v, w0]], low = p(a, v0), high = p(b, v1)
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; s.flat([low[i], low[j], high[j], high[i]], of) }
  if (top) s.flat(high, top)
}
const middle = (u: number, w: number): Rect => [-u, -w, u, w]

/** A branch carved out of the stone: a stem and leaves to both sides, each with a ridge. */
function branch(s: Shape, line: [number, number][], w: number, long: number, broad: number, many: number) {
  s.tube(line.map(([u, v]): P3 => [u, v, w + 0.02]), 0.018, CUT, 5)
  for (let i = 0; i < many; i++) {
    const t = ((i + 0.5) / many) * (line.length - 1), k = Math.min(Math.floor(t), line.length - 2), f = t - k, [a, b] = [line[k], line[k + 1]], u = a[0] + (b[0] - a[0]) * f, v = a[1] + (b[1] - a[1]) * f, way = Math.atan2(b[1] - a[1], b[0] - a[0]) + (i % 2 ? -0.75 : 0.75)
    const c = Math.cos(way), d = Math.sin(way), l = long * (1 - 0.35 * (i / many)), p = (x: number, y: number, z: number): P3 => [u + c * x - d * y, v + d * x + c * y, w + z]
    const root = p(0, 0, 0.02), tip = p(l, 0, 0.05), ridge = p(l * 0.45, 0, 0.085), left = p(l * 0.42, broad, 0.015), right = p(l * 0.42, -broad, 0.015)
    s.flat([root, ridge, left], CUT).flat([left, ridge, tip], CUT).flat([root, right, ridge], CUT).flat([right, tip, ridge], CUT)
  }
}

/** Where the corporal stands and looks: to the south, as everything here lies to the axes of the garden. */
export const NOVAL = { u: 0, w: -94, top: 5.5 }
const WORDS = ['INICIADO POR', 'MUJERES ESPAÑOLAS', 'SE ELEVA ESTE MONUMENTO', 'A LA GLORIA DEL SOLDADO', 'LUIS NOVAL', '', 'PATRIA, NO OLVIDES NUNCA', 'A LOS QUE POR TI MUEREN']
const stand = (u: number, w: number, turn = 0) => { const [x, z] = at(u, w); return { x, z, turn: ORIGIN.turn + turn } }
const about = (u: number, w: number, a: number, b: number, r: number, turn = 0) => { const m = stand(u, w, turn); return fence([[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, q]): Spot => turned(m, p, q)), r, true) }

export const noval: Thing = {
  name: 'Cabo Noval', holes: [], lamps: [], posts: about(NOVAL.u, NOVAL.w, 3.35, 3.05, 0.45), room: [{ ...stand(NOVAL.u, NOVAL.w), r: 6 }],
  build(s, ground) {
    const m = stand(NOVAL.u, NOVAL.w)
    s.stand(m.x, ground(m.x, m.z), m.z, m.turn)
    for (const [i, [u, w]] of ([[3.75, 3.45], [3.35, 3.05], [2.95, 2.65]] as const).entries()) s.box(-u, i ? i * 0.19 : -0.3, -w, u, (i + 1) * 0.19, w, GREY, 'b')
    leaning(s, 0.57, middle(2.3, 2.05), 2.15, middle(1.74, 1.55), SAND)
    leaning(s, 2.15, middle(1.55, 1.36), 3.7, middle(1.32, 1.16), CUT, null)
    // The block with the words; behind it, a step lower, stands the woman.
    leaning(s, 3.62, [-1.42, -1.42, 1.36, 1.2], 4.74, [-1.36, -1.36, 1.28, 1.15], SAND, CUT)
    leaning(s, 4.74, [-1.2, -0.95, 1.28, 1.15], NOVAL.top, [-1.14, -0.9, 1.2, 1.12], SAND, CUT)
    s.box(-1.0, 3.86, 1.1, 1.0, NOVAL.top - 0.12, 1.21, CUT, 'k')
    WORDS.forEach((line, i) => { if (line) write(s, line, 0.02, 5.2 - i * 0.165, 1.212, i === 4 ? 0.105 : 0.076, 0.013, LETTERS) })
    branch(s, [[-0.98, 3.75], [-0.93, 4.2], [-0.98, 4.7], [-0.86, 5.15], [-0.55, 5.42]], 1.2, 0.27, 0.06, 13)
    branch(s, [[0.95, 3.75], [0.98, 4.25], [1.0, 4.75], [0.85, 5.2], [0.5, 5.4]], 1.2, 0.34, 0.035, 15)
    s.stand(0, 0, 0)
  },
  figures(ground) {
    const m = stand(NOVAL.u, NOVAL.w), low = ground(m.x, m.z), out: Figure[] = []
    const put = (name: Figure['name'], of: Figure['of'], u: number, v: number, w: number, turn = 0, size = 1) => { const [x, z] = turned(m, u, w); out.push({ name, x, y: low + v, z, turn: m.turn + turn, size, of }) }
    put('soldier', 'bronze', 0.05, NOVAL.top + 0.05, 0.42)
    put('glory', 'sandstone', 0.05, NOVAL.top + 0.02, 0.36)
    put('fray_a', 'sandstone', 0, 2.13, 1.36); put('fray_b', 'sandstone', 0, 2.13, -1.36, Math.PI)
    put('fray_b', 'sandstone', -1.55, 2.13, 0, Math.PI / 2, 0.86); put('fray_a', 'sandstone', 1.55, 2.13, 0, -Math.PI / 2, 0.86)
    return out
  },
}

/** The officer on his tall stone among the planes, looking to the palace. */
export const MELGAR = { u: -56.6, w: 92.4, turn: Math.PI / 2 }
const PLATE = ['AL CAPITÁN', 'ÁNGEL MELGAR', 'Y MATA', '', 'SUS COMPAÑEROS', 'DE PROMOCIÓN', 'EN HOMENAJE', 'AL VALOR', '', 'MCMXI']
export const melgar: Thing = {
  name: 'Melgar', holes: [], lamps: [], posts: about(MELGAR.u, MELGAR.w, 0.9, 0.9, 0.45, MELGAR.turn), room: [{ ...stand(MELGAR.u, MELGAR.w), r: 2.6 }],
  build(s, ground) {
    const m = stand(MELGAR.u, MELGAR.w, MELGAR.turn)
    s.stand(m.x, ground(m.x, m.z), m.z, m.turn)
    leaning(s, -0.3, middle(1.24, 1.24), 1.5, middle(1.24, 1.24), GRANITE, null)
    leaning(s, 1.5, middle(1.24, 1.24), 1.7, middle(1.03, 1.03), GREY)
    leaning(s, 1.7, middle(1.0, 1.0), 1.93, middle(0.99, 0.99), DARK)
    leaning(s, 1.93, middle(0.75, 0.75), 2.3, middle(0.72, 0.72), DARK)
    leaning(s, 2.3, middle(0.62, 0.62), 2.62, middle(0.6, 0.6), DARK, null); leaning(s, 2.62, middle(0.6, 0.6), 2.8, middle(0.5, 0.5), DARK)
    leaning(s, 2.8, middle(0.43, 0.43), 3.2, middle(0.41, 0.41), DARK)
    s.box(-0.29, 3.2, -0.29, 0.29, 4.42, 0.29, DARK)
    for (const u of [-1, 1]) for (const w of [-1, 1]) s.box(u * 0.32 - 0.055, 3.2, w * 0.32 - 0.055, u * 0.32 + 0.055, 4.36, w * 0.32 + 0.055, DARK)
    s.box(-0.4, 4.4, -0.4, 0.4, 4.5, 0.4, DARK, '').box(-0.35, 4.5, -0.35, 0.35, 4.62, 0.35, DARK)
    s.box(-0.27, 0.52, 1.2, 0.27, 1.36, 1.262, PLAQUE, 'k')
    PLATE.forEach((line, i) => { if (line) write(s, line, 0, 1.27 - i * 0.076, 1.264, 0.042, 0.009, INK) })
    s.stand(0, 0, 0)
  },
  figures(ground) {
    const m = stand(MELGAR.u, MELGAR.w, MELGAR.turn), low = ground(m.x, m.z), [x, z] = turned(m, 0.04, 0.5)
    return [{ name: 'bust', x: m.x, y: low + 3.03, z: m.z, turn: m.turn, of: 'verdigris' }, { name: 'reaching', x, y: low + 2.8, z, turn: m.turn + Math.PI, of: 'verdigris' }]
  },
}

/** A frame of stone one can sit on, with shrubs in it. */
const PLANTER = { u: 4.85, w: -70.1, long: 2.45, deep: 1.9, wide: 0.48, high: 0.52 }
export const planter: Thing = {
  name: 'planter', holes: [], lamps: [], posts: about(PLANTER.u, PLANTER.w, PLANTER.long - 0.2, PLANTER.deep - 0.2, 0.35), room: [{ ...stand(PLANTER.u, PLANTER.w), r: 3.4 }],
  build(s, ground) {
    const m = stand(PLANTER.u, PLANTER.w), { long, deep, wide, high } = PLANTER
    s.stand(m.x, ground(m.x, m.z), m.z, m.turn)
    for (const d of [-1, 1]) {
      s.box(-long + 0.06, -0.2, d * (deep - wide / 2) - wide / 2 + 0.06, long - 0.06, high - 0.1, d * (deep - wide / 2) + wide / 2 - 0.06, GREY, 'b').box(-long, high - 0.1, d * (deep - wide / 2) - wide / 2, long, high, d * (deep - wide / 2) + wide / 2, GREY)
      s.box(d * (long - wide / 2) - wide / 2 + 0.06, -0.2, -deep + wide - 0.06, d * (long - wide / 2) + wide / 2 - 0.06, high - 0.1, deep - wide + 0.06, GREY, 'bfk').box(d * (long - wide / 2) - wide / 2, high - 0.1, -deep + wide, d * (long - wide / 2) + wide / 2, high, deep - wide, GREY, 'fk')
    }
    s.box(-long + wide, 0, -deep + wide, long - wide, 0.36, deep - wide, paint([0.13, 0.095, 0.065], 'plain', { rough: 0.98 }), 'bflkr')
    s.stand(0, 0, 0)
  },
  leafy(s, ground) {
    for (const [i, u] of [-1.35, -0.45, 0.45, 1.35].entries()) for (const w of [-0.75, 0.05, 0.8]) { const [x, z] = at(PLANTER.u + u + (w > 0 ? 0.12 : -0.08), PLANTER.w + w); clipped(s, x, z, ground(x, z) + 0.3, column(0.4 + 0.05 * ((i * 7) % 3), 0.62 + 0.08 * ((i * 5) % 3)), BOX) }
  },
}

/** Wood, rope, bright plates and steel: a tower with a slide, swings, a seesaw, animals on springs, a low fence about it all. */
const WOOD = paint([0.42, 0.27, 0.14], 'plain', { rough: 0.75 }), STEEL = paint([0.55, 0.56, 0.57], 'plain', { rough: 0.28, metal: 0.85 }), RED = paint([0.5, 0.035, 0.025], 'plain', { rough: 0.42 }), BLUE = paint([0.03, 0.12, 0.36], 'plain', { rough: 0.42 }), YELLOW = paint([0.62, 0.4, 0.03], 'plain', { rough: 0.42 }), GREEN = paint([0.05, 0.22, 0.08], 'plain', { rough: 0.45 }), RUBBER = paint([0.03, 0.03, 0.032], 'plain', { rough: 0.9 })
export const PLAY = { u0: 1.5, w0: 87.3, u1: 32, w1: 123, gate: [92.5, 95.5] as Spot, tower: [15.5, 95, 0.5] as const, swings: [19, 113, 0.2] as const, seesaw: [26, 98.5, -0.4] as const, springs: [[9, 91.5, 0.6], [20.5, 101, -1], [12.5, 112.5, 1.9]] as [number, number, number][] }
const rim: Spot[] = [[PLAY.u0, PLAY.gate[0]], [PLAY.u0, PLAY.w0], [PLAY.u1, PLAY.w0], [PLAY.u1, PLAY.w1], [PLAY.u0, PLAY.w1], [PLAY.u0, PLAY.gate[1]]]

function tower(s: Shape) {
  for (const u of [-0.75, 0.75]) for (const w of [-0.75, 0.75]) s.box(u - 0.06, -0.2, w - 0.06, u + 0.06, 2.6, w + 0.06, WOOD, 'b')
  s.box(-0.8, 1.28, -0.8, 0.8, 1.36, 0.8, WOOD)
  for (const [k, of] of [[-1, BLUE], [1, YELLOW]] as const) { s.box(k * 0.78 - 0.02, 1.42, -0.69, k * 0.78 + 0.02, 2.08, 0.69, of) }
  // A roof of two plates.
  for (const k of [-1, 1]) s.bar([-0.95, 2.86, k * 0.45], [0.95, 2.86, k * 0.45], 0.04, 1.14, RED, [0, 0.42 * 1, -k], true)
  // Down the front goes the slide, up the back a ladder.
  const line: [number, number][] = [[0.8, 1.36], [1.05, 1.3], [2.5, 0.42], [2.9, 0.3], [3.3, 0.28]]
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]]
    s.flat([[-0.25, b[1], b[0]], [0.25, b[1], b[0]], [0.25, a[1], a[0]], [-0.25, a[1], a[0]]], STEEL, true)
    for (const u of [-0.27, 0.27]) s.bar([u, a[1] + 0.06, a[0]], [u, b[1] + 0.06, b[0]], 0.035, 0.18, RED, [0, 1, 0], true)
  }
  for (const u of [-0.3, 0.3]) s.tube([[u, 0, 3.05], [u, 0.28, 3.05]], 0.025, STEEL, 6)
  for (const u of [-0.32, 0.32]) s.bar([u, -0.1, -1.5], [u, 1.4, -0.8], 0.06, 0.08, WOOD, [0, 1, 0], true)
  for (let i = 1; i < 5; i++) s.tube([[-0.32, i * 0.3 - 0.1, -1.5 + i * 0.14], [0.32, i * 0.3 - 0.1, -1.5 + i * 0.14]], 0.022, STEEL, 6)
}
function swings(s: Shape) {
  s.tube([[-2.1, 2.3, 0], [2.1, 2.3, 0]], 0.045, STEEL, 8)
  for (const u of [-2.1, 2.1]) for (const w of [-0.95, 0.95]) s.tube([[u, 2.3, 0], [u * 1.07, -0.1, w]], 0.045, BLUE, 8)
  for (const u of [-1.0, 1.0]) { for (const d of [-0.21, 0.21]) s.tube([[u + d, 2.3, 0], [u + d, 0.5, 0.05]], 0.008, STEEL, 4); s.box(u - 0.24, 0.45, -0.05, u + 0.24, 0.48, 0.15, RUBBER) }
}
function seesaw(s: Shape) {
  s.box(-0.12, -0.1, -0.12, 0.12, 0.42, 0.12, GREEN, 'b').bar([0, 0.26, -1.55], [0, 0.66, 1.55], 0.18, 0.05, WOOD, [0, 1, 0], true)
  for (const [w, v] of [[-1.35, 0.29], [1.35, 0.64]]) s.box(-0.15, v, w - 0.16, 0.15, v + 0.04, w + 0.16, RED).tube([[-0.16, v + 0.26, w - Math.sign(w) * 0.32], [0, v + 0.3, w - Math.sign(w) * 0.32], [0.16, v + 0.26, w - Math.sign(w) * 0.32]], 0.014, STEEL, 5).tube([[0, v - 0.02, w - Math.sign(w) * 0.32], [0, v + 0.3, w - Math.sign(w) * 0.32]], 0.014, STEEL, 5)
}
/** Two plates cut like a little horse, a seat between them, on a coil. */
function rider(s: Shape, of: Paint) {
  s.tube(Array.from({ length: 41 }, (_, i): P3 => { const a = i * 0.63; return [Math.cos(a) * 0.085, 0.02 + i * 0.009, Math.sin(a) * 0.085] }), 0.014, STEEL, 5)
  const side: [number, number][] = [[-0.42, 0.42], [-0.3, 0.38], [0.3, 0.38], [0.42, 0.62], [0.62, 0.66], [0.64, 0.8], [0.42, 0.94], [0.26, 0.9], [0.18, 0.62], [-0.3, 0.62], [-0.44, 0.72]]
  for (const u of [-0.12, 0.12]) s.flat(side.map(([w, v]): P3 => [u, v, w]), of, true)
  s.box(-0.14, 0.56, -0.24, 0.14, 0.6, 0.1, RUBBER).tube([[-0.24, 0.78, 0.26], [0.24, 0.78, 0.26]], 0.013, STEEL, 5)
}

export const playground: Thing = {
  name: 'playground', holes: [], lamps: [],
  posts: [...fence(rim.map(([u, w]) => at(u, w)), 0.4), ...about(PLAY.tower[0], PLAY.tower[1], 0.7, 0.8, 0.4, PLAY.tower[2]), ...fence([1.5, 3].map((d): Spot => turned(stand(...PLAY.tower), 0, d)), 0.4), ...fence([-2, 2].map((d): Spot => turned(stand(...PLAY.swings), d, 0)), 0.5), ...fence([-1.3, 1.3].map((d): Spot => turned(stand(...PLAY.seesaw), 0, d)), 0.35), ...PLAY.springs.map(([u, w]) => ({ ...stand(u, w), r: 0.5 }))],
  room: [],
  build(s, ground) {
    const here = (m: { x: number; z: number; turn: number }) => s.stand(m.x, ground(m.x, m.z), m.z, m.turn)
    here(stand(...PLAY.tower)); tower(s)
    here(stand(...PLAY.swings)); swings(s)
    here(stand(...PLAY.seesaw)); seesaw(s)
    PLAY.springs.forEach((p, i) => { here(stand(...p)); rider(s, [YELLOW, RED, BLUE][i]) })
    // The fence: round posts, two rails, bars in three colours.
    rim.forEach((a, k) => {
      if (!k) return
      const b = rim[k - 1], long = Math.hypot(a[0] - b[0], a[1] - b[1]), n = Math.round(long / 2.2), m = stand(b[0], b[1], Math.atan2(a[1] - b[1], a[0] - b[0]))
      here(m)
      for (let i = 0; i <= n; i++) s.tube([[(i * long) / n, -0.1, 0], [(i * long) / n, 0.86, 0]], 0.035, GREEN, 6)
      for (const v of [0.16, 0.74]) s.bar([0, v, 0], [long, v, 0], 0.03, 0.045, GREEN, [0, 1, 0], true)
      const bars = Math.round(long / 0.18)
      for (let i = 1; i < bars; i++) s.bar([(i * long) / bars, 0.16, 0.022], [(i * long) / bars, 0.8, 0.022], 0.05, 0.012, i % 9 === 4 ? YELLOW : i % 9 === 7 ? RED : GREEN, [1, 0, 0], true)
    })
    s.stand(0, 0, 0)
  },
}

export const sides: Thing[] = [noval, melgar, planter, playground]
