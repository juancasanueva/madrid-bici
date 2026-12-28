/** The memorial of the second of May of 1808: a platform with stairs on all sides, the body of brown sandstone with the sarcophagus in its niche, four statues about the foot of an obelisk. Heights were read from photographs, in the metres of the map: they do not follow the ground. */
import { small } from '../../core/small'
import type { Lamp } from '../../light/lamps'
import { Carver } from '../cibeles/masonry'
import { lid, run, slab } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { plan, tier } from '../prado/monuments'
import { paint, Shape, type P3, type Paint } from '../shape'
import { band, letter, write } from '../strokes'
import { fence, type Spot, type Thing } from '../thing'
import { by, MONUMENT } from './places'

const GRANITE = lit(paint([0.32, 0.316, 0.3], 'blocks', { rough: 0.85 })), SMOOTH = lit(paint([0.36, 0.354, 0.335], 'stone', { rough: 0.8 })), GREY = lit(paint([0.29, 0.288, 0.275], 'blocks', { rough: 0.85 })), BROWN = lit(paint([0.36, 0.232, 0.122], 'blocks', { rough: 0.9 })), DEEP = lit(paint([0.17, 0.1, 0.05], 'blocks', { rough: 0.95, shade: 0.5 }))
const WHITE = lit(paint([0.52, 0.5, 0.45], 'stone', { rough: 0.72 })), TABLET = lit(paint([0.6, 0.585, 0.55], 'plain', { rough: 0.55 })), INK = lit(paint([0.022, 0.02, 0.018], 'plain', { rough: 0.7 })), CUT = lit(paint([0.09, 0.08, 0.066], 'stone', { rough: 0.9 }))
const BOWL = paint([0.022, 0.021, 0.02], 'plain', { rough: 0.35, metal: 0.45 }), POST = paint([0.075, 0.08, 0.085], 'plain', { rough: 0.4, metal: 0.4 }), FIRE = paint([1, 0.36, 0.06], 'lamp', { glow: 2.2 }), HEART = paint([1, 0.72, 0.3], 'lamp', { glow: 3.2 })

/** The platform: how far its eight sides stand from the middle, its floor; the stairs cut into three of them and the great ones before the fourth. */
export const PLATFORM = 2, SIDE = 7.2, SHORT = { half: 1.85, back: 5.1 }, GREAT = { half: 3, steps: 10, end: 12.2, foot: 0.3 }
/** The tip of the obelisk. */
export const TIP = 27.7
const PLINTH = 3.1, BODY = 2.72, NICHE = { half: 1.58, top: 5.7, deep: 1.75, foot: 3.62 }, CORNICE = 3.06, SLAB = 6.85, DRUM = 2.16, LEDGE = 8.65, BLOCK = 9.2, DIE = 1
const edge = SIDE * Math.tan(Math.PI / 8)
const carved = new Carver()
const n = (fine: number, rough: number) => (small ? rough : fine)

/** From here on things are built as seen from one side: 0 the promenade, then on to the right as one faces it: south, east, north. */
const side = (s: Shape, k: number) => s.stand(MONUMENT.x, 0, MONUMENT.z, MONUMENT.turn - (k * Math.PI) / 2)

/** The outline of the platform with the three stairs cut out of it. */
const outline = (): Spot[] => [0, 1, 2, 3].flatMap((k): Spot[] => {
  const turn = ([u, w]: Spot): Spot => (k === 0 ? [u, w] : k === 1 ? [w, -u] : k === 2 ? [-u, -w] : [-w, u]), { half, back } = SHORT
  return ([[-edge, SIDE], ...(k ? [[-half, SIDE], [-half, back], [half, back], [half, SIDE]] : []), [edge, SIDE]] as Spot[]).map(turn)
})
function platform(s: Shape, low: number) {
  side(s, 0); run(s, outline(), [[0, low], [0, PLATFORM - 0.03], [-0.03, PLATFORM]], GRANITE); lid(s, outline(), PLATFORM, SMOOTH)
  const { half, steps, end, foot } = GREAT, rise = (PLATFORM - foot) / steps, tread = (end - SIDE) / (steps - 1)
  for (let i = 0; i < steps - 1; i++) s.box(-half, low, SIDE, half, foot + rise * (i + 1), end - tread * i, i % 2 ? SMOOTH : GRANITE, 'kb')
  for (const k of [1, 2, 3]) { side(s, k); const many = 6, up = (PLATFORM - 0.7) / many, deep = (SIDE - SHORT.back) / many; for (let i = 0; i < many - 1; i++) s.box(-SHORT.half, low, SHORT.back, SHORT.half, 0.7 + up * (i + 1), SIDE - 0.12 - deep * i, SMOOTH, 'lrkb') }
  // An urn with stone flames over each of the four corners.
  const at = (SIDE - 0.95) * Math.SQRT1_2
  for (const [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    side(s, 0); const [u, w] = [a * at, b * at], ring = (r: number) => plan(r, r).map(([x, z]): Spot => [x + u, z + w])
    tier(s, ring(0.56), [[0, PLATFORM], [0, 2.52], [-0.02, 2.55]], SMOOTH); tier(s, ring(0.4), [[0, 2.55], [0, 2.72], [-0.03, 2.76]], BROWN)
    s.lathe([[0.3, 2.76], [0.3, 2.82], [0.2, 2.88], [0.16, 2.95], [0.2, 3], [0.38, 3.08], [0.52, 3.2], [0.54, 3.28], [0.5, 3.35], [0.36, 3.42], [0.27, 3.47], [0.25, 3.52], [0.28, 3.56], [0.27, 3.6], [0.2, 3.62]], n(28, 12), WHITE, u, w)
    for (let i = 0; i < n(7, 1); i++) { const a = i * 2.4, r = i ? 0.09 : 0, k = i ? 0.62 + 0.24 * Math.abs(Math.sin(i * 3.1)) : 1; s.tube([[u + Math.cos(a) * r, 3.55, w + Math.sin(a) * r], [u + Math.cos(a + 0.8) * r * 1.7, 3.55 + 0.2 * k, w + Math.sin(a + 0.8) * r * 1.7], [u + Math.cos(a + 2) * r * 0.9, 3.55 + 0.38 * k, w + Math.sin(a + 2) * r * 0.9], [u, 3.55 + 0.52 * k, w]], [0.1, 0.11, 0.06, 0.008], SMOOTH, 6) }
  }
}

/** The fire that never goes out, in a bowl of black bronze at the head of the stairs. */
function fire(s: Shape) {
  side(s, 0); const w = PLINTH + 0.62
  s.box(-0.3, PLATFORM, w - 0.3, 0.3, PLATFORM + 0.12, w + 0.3, BOWL, 'b').lathe([[0.21, 2.12], [0.21, 2.17], [0.12, 2.24], [0.1, 2.32], [0.16, 2.38], [0.33, 2.46], [0.39, 2.56], [0.4, 2.62], [0.36, 2.62], [0.28, 2.54], [0, 2.52]], n(28, 12), BOWL, 0, w)
  for (let i = 0; i < n(6, 4); i++) { const a = i * 2.4, r = i ? 0.12 : 0, k = i ? 0.5 + 0.3 * Math.abs(Math.sin(i * 3.1)) : 0.85; s.lathe([[0.05, 2.52], [0.085, 2.52 + 0.13 * k], [0.06, 2.52 + 0.3 * k], [0.02, 2.52 + 0.46 * k], [0, 2.52 + 0.56 * k]], 6, i % 2 ? FIRE : HEART, Math.cos(a) * r, w + Math.sin(a) * r) }
}

/** The body with its niche, seen from the front; the lion's shallow one behind; the tablets on the sides. */
function body(s: Shape) {
  side(s, 0); run(s, plan(PLINTH, PLINTH), [[0, PLATFORM], [0, 3.36], [-0.02, 3.39]], GRANITE); run(s, plan(PLINTH, PLINTH), [[-0.02, 3.39], [-0.04, 3.45], [-0.14, 3.5], [-0.26, 3.54], [-0.34, 3.62], [-0.38, 3.64]], WHITE)
  const wall = (half: number, foot: number, top: number, deep: number, back: Paint) => {
    const face = (u0: number, v0: number, u1: number, v1: number) => s.flat([[u0, v0, BODY], [u1, v0, BODY], [u1, v1, BODY], [u0, v1, BODY]], BROWN), w = BODY - deep
    face(-BODY, 3.6, -half, 6.3); face(half, 3.6, BODY, 6.3); face(-half, top, half, 6.3); if (foot > 3.6) face(-half, 3.6, half, foot)
    s.flat([[-half, top, BODY], [-half, top, w], [-half, foot, w], [-half, foot, BODY]], DEEP).flat([[half, foot, BODY], [half, foot, w], [half, top, w], [half, top, BODY]], DEEP).flat([[-half, top, w], [half, top, w], [half, top, BODY], [-half, top, BODY]], DEEP).flat([[-half, foot, BODY], [half, foot, BODY], [half, foot, w], [-half, foot, w]], SMOOTH)
    s.flat([[-half, foot, w], [half, foot, w], [half, top, w], [-half, top, w]], back)
  }
  wall(NICHE.half, NICHE.foot, NICHE.top, NICHE.deep, DEEP); sarcophagus(s)
  write(s, 'HONOR A TODOS LOS QUE DIERON SU VIDA POR ESPAÑA', 0, 3.02, PLINTH, 0.16, 0.034, INK, 0.006, false, 0.22)
  for (const e of [-1, 1]) torch(s, e * (NICHE.half + BODY) / 2)
  side(s, 2); wall(1.75, 4.2, 5.95, 0.42, WHITE); s.box(-1.75, 4.1, BODY - 0.4, 1.75, 4.22, BODY + 0.05, WHITE, 'kb'); for (const e of [-1, 1]) torch(s, e * 2.24)
  // The lion walks to the right, half out of the wall, the shield under his paw.
  side(s, 2); { const [x, , z] = s.place([-0.25, 0, BODY - 0.24]); carved.list.push({ name: 'strider_a', x, y: 4.24, z, turn: s.turn - Math.PI / 2, size: 0.8 }) }
  if (!small) { const [x, y, z] = [1.28, 4.78, BODY - 0.1]; for (const [r, w] of [[0.54, 0.06], [0.42, 0.1], [0.12, 0.15]]) { const line = Array.from({ length: 20 }, (_, i): Spot => [x + Math.cos((i / 20) * Math.PI * 2) * r * 0.86, y + Math.sin((i / 20) * Math.PI * 2) * r]); slab(s, line, z - 0.12, z + w, WHITE, false, 'k') } }
  const words = { 1: ['LAS CENIZAS', 'DE LAS VÍCTIMAS DEL 2 DE MAYO DE 1808', 'DESCANSAN EN ESTE CAMPO DE LEALTAD,', 'REGADO CON SU SANGRE.', '¡HONOR ETERNO AL PATRIOTISMO!'], 3: ['A LOS MÁRTIRES', 'DE LA INDEPENDENCIA ESPAÑOLA', 'LA NACIÓN AGRADECIDA.', 'CONCLUIDO POR LA M.H. VILLA DE MADRID', 'EN EL AÑO DE 1840.'] }
  for (const k of [1, 3] as const) {
    side(s, k); s.flat([[-BODY, 3.6, BODY], [BODY, 3.6, BODY], [BODY, 6.3, BODY], [-BODY, 6.3, BODY]], BROWN)
    // A moulding of its own stone about the white marble.
    for (const [u0, v0, u1, v1] of [[-1.78, 4.18, 1.78, 4.26], [-1.78, 5.6, 1.78, 5.68], [-1.78, 4.26, -1.7, 5.6], [1.7, 4.26, 1.78, 5.6]]) s.box(u0, v0, BODY, u1, v1, BODY + 0.05, BROWN, 'kb')
    s.flat([[-1.7, 4.26, BODY + 0.012], [1.7, 4.26, BODY + 0.012], [1.7, 5.6, BODY + 0.012], [-1.7, 5.6, BODY + 0.012]], TABLET)
    words[k].forEach((line, i) => write(s, line, 0, 5.34 - i * 0.25, BODY + 0.012, 0.135, 0.026, INK, 0.005, false, line.length > 32 ? 0.17 : 0.26))
  }
}

/** Of white marble: a trough that swells below, a lid like a roof, two scrolls on lions' paws before it and behind. */
function sarcophagus(s: Shape) {
  const front = BODY - 0.18, back = BODY - 1.4, mid = (front + back) / 2, deep = (front - back) / 2
  tier(s, plan(1.02, deep * 0.75, mid), [[0, 3.62], [0, 3.8]], SMOOTH)
  // The trough, a little longer above than below: its section is swept along it.
  const curve = Array.from({ length: n(9, 5) }, (_, i): Spot => { const t = i / (n(9, 5) - 1); return [Math.sin(0.3 + t * 1.27) * deep * 0.93, 4.16 + (1 - Math.cos(t * 1.45)) * 0.62] }), ring = [...curve.map(([w, v]): Spot => [mid + w, v]), ...curve.map(([w, v]): Spot => [mid - w, v]).reverse()]
  slab(s, ring, -1.2, 1.2, WHITE, true)
  for (const e of [-1, 1]) slab(s, ring.map(([w, v]): Spot => [mid + (w - mid) * 1.05, v + 0.015]), e > 0 ? 1.12 : -1.28, e > 0 ? 1.28 : -1.12, WHITE, true)
  slab(s, [[-1.24, 4.72], [1.24, 4.72], [1.24, 4.84], [1.3, 4.86], [1.3, 4.97], [0.98, 5.1], [0, 5.42], [-0.98, 5.1], [-1.3, 4.97], [-1.3, 4.86], [-1.24, 4.84]], back, front, WHITE)
  for (const e of [-1, 1]) for (const f of small ? [1] : [1, -1]) {
    const u = e * 0.58, w = f > 0 ? front : back
    // An S that rolls over the edge of the lid and swells down to the paw, ribs along it.
    const spine: Spot[] = [[-0.06, 4.93], [0.06, 4.97], [0.15, 4.93], [0.17, 4.83], [0.1, 4.74], [0.045, 4.62], [0.05, 4.46], [0.03, 4.3], [-0.05, 4.14], [-0.13, 4.02], [-0.15, 3.94]], pairs = band(spine, 0.11)
    for (const [g, half, out] of small ? [[0, 0.15, 0]] : [[0, 0.15, 0], [-0.105, 0.032, 0.022], [0, 0.032, 0.022], [0.105, 0.032, 0.022]]) { const line = [...pairs.map(([p]) => p), ...pairs.map(([, q]) => q).reverse()].map(([a, v]): Spot => [w + (a + out) * f, v + out * 0.4]); slab(s, line, u + g - half, u + g + half, WHITE, true) }
    s.lathe([[0.1, 3.8], [0.15, 3.84], [0.14, 3.93], [0.1, 4.02], [0.12, 4.1]], n(12, 7), WHITE, u, w - 0.12 * f)
    if (!small) for (const g of [-0.09, -0.03, 0.03, 0.09]) s.tube([[u + g, 3.92, w - 0.06 * f], [u + g, 3.89, w + 0.02 * f], [u + g, 3.82, w + 0.05 * f]], [0.036, 0.04, 0.022], WHITE, 5)
  }
}
/** A torch turned upside down, as the ancients put them on graves. */
function torch(s: Shape, u: number) {
  const w = BODY + 0.02
  s.lathe([[0.12, 4.38], [0.15, 4.42], [0.15, 4.5], [0.12, 4.52], [0.125, 4.6], [0.05, 5.62], [0.02, 5.68], [0, 5.69]], n(12, 7), WHITE, u, w)
  if (!small) for (let i = 0; i < 6; i++) { const a = i * 1.05; s.bar([u + Math.cos(a) * 0.125, 4.62, w + Math.sin(a) * 0.125], [u + Math.cos(a) * 0.055, 5.6, w + Math.sin(a) * 0.055], 0.022, 0.016, WHITE, [Math.cos(a), 0, Math.sin(a)]) }
  for (let i = 0; i < n(5, 1); i++) { const a = i * 2.4, r = 0.05; s.tube([[u + Math.cos(a) * r, 4.42, w + Math.sin(a) * r], [u + Math.cos(a + 1) * r * 1.8, 4.3, w + Math.sin(a + 1) * r * 1.8], [u + Math.cos(a + 2) * r, 4.17, w + Math.sin(a + 2) * r]], [0.075, 0.08, 0.012], WHITE, 5) }
}

/** The cornice, four bowed gables with a palm leaf on every corner, the drum with eight sides. */
function crown(s: Shape) {
  side(s, 0); const o = CORNICE - BODY
  run(s, plan(BODY, BODY), [[0, 6.26], [0.06, 6.28], [0.08, 6.34], [0.16, 6.4], [0.27, 6.52], [o, 6.6], [o, SLAB]], SMOOTH); lid(s, plan(CORNICE, CORNICE), SLAB, GREY)
  for (const k of [0, 1, 2, 3]) {
    side(s, k)
    const bow = Array.from({ length: n(17, 9) }, (_, i): Spot => { const u = -2.5 + (i / (n(17, 9) - 1)) * 5; return [-u, SLAB + 0.06 + 0.6 * (1 - (u / 2.5) ** 2)] })
    slab(s, [[-2.5, SLAB], [2.5, SLAB], ...bow], DRUM - 0.35, CORNICE - 0.06, GREY)
    for (const e of [-1, 1]) {
      const r = 0.64, u0 = e * CORNICE, quarter = Array.from({ length: n(9, 5) }, (_, i): Spot => { const a = (i / (n(9, 5) - 1)) * Math.PI * 0.5; return [u0 - e * Math.sin(a) * r, SLAB + Math.cos(a) * r] }), line = [[u0, SLAB] as Spot, ...quarter]
      slab(s, line, CORNICE - 0.3, CORNICE, SMOOTH)
      if (!small) for (let i = 0; i < 6; i++) { const a = 0.16 + i * 0.25, p = (d: number, w: number): P3 => [u0 - e * (0.05 + Math.sin(a) * d), SLAB + 0.05 + Math.cos(a) * d, CORNICE + w]; s.tube([p(0.12, 0), p(0.32, 0.03), p(0.5, 0.01)], [0.018, 0.042, 0.022], WHITE, 5) }
    }
    if (k) carved.put(s, 'wreath', 0, 7.12, CORNICE - 0.05, 0.92); else carved.put(s, 'laurels', 0, 7.24, CORNICE - 0.05, 0.98)
  }
  side(s, 0); const d = DRUM * Math.tan(Math.PI / 8), eight: Spot[] = [[-d, DRUM], [d, DRUM], [DRUM, d], [DRUM, -d], [d, -DRUM], [-d, -DRUM], [-DRUM, -d], [-DRUM, d]]
  tier(s, eight, [[0, SLAB], [0, LEDGE - 0.03], [-0.03, LEDGE]], BROWN)
}

const NAMES = [['patria', 'PATRIOTISMO'], ['virtud', 'VIRTUD'], ['constancia', 'CONSTANCIA'], ['valor', 'VALOR']] as const
/** The four about the foot of the obelisk, its pedestal, and the obelisk. */
function needle(s: Shape) {
  side(s, 0)
  tier(s, plan(1.25, 1.25), [[0, LEDGE], [0, 9.12], [-0.03, 9.16], [-0.07, 9.18], [-0.12, 9.28], [-0.2, 9.36], [-0.25, 9.4]], SMOOTH)
  run(s, plan(DIE, DIE), [[0, 9.38], [0, 11.5]], GREY); run(s, plan(DIE, DIE), [[0, 11.48], [0.04, 11.5], [0.05, 11.58], [0.12, 11.66], [0.24, 11.78], [0.3, 11.82], [0.3, 12.04], [0.26, 12.1]], SMOOTH)
  lid(s, plan(1.26, 1.26), 12.1, SMOOTH); tier(s, plan(1, 1), [[0, 12.09], [0, 12.4], [-0.05, 12.46], [-0.18, 12.55]], SMOOTH)
  NAMES.forEach(([name, word], k) => {
    side(s, k); s.box(-0.56, LEDGE, DIE, 0.56, BLOCK, 1.95, SMOOTH, 'kb'); carved.put(s, name, 0, BLOCK + 0.12, 1.45)
    if (!small) write(s, word, 0, BLOCK - 0.16, 1.95, 0.095, 0.018, CUT)
  })
  side(s, 0)
  // Courses of brown stone, no two of one colour, a dark joint between them.
  const foot = 12.55, top = 26, wide = (v: number) => 0.72 - (0.18 * (v - foot)) / (top - foot), courses = 11, up = (top - foot) / courses
  const ring = (v: number): P3[] => plan(wide(v), wide(v)).map(([u, w]) => [u, v, w])
  for (let i = 0; i < courses; i++) for (const [v0, v1, what] of [[foot + i * up, foot + (i + 1) * up - 0.02, null], [foot + (i + 1) * up - 0.02, foot + (i + 1) * up, CUT]] as const) {
    const a = ring(v0), b = ring(v1)
    for (let k = 0; k < 4; k++) { const t = 0.93 + 0.16 * (Math.sin(i * 12.9 + k * 4.1) * 0.5 + 0.5), j = (k + 1) % 4; s.flat([a[k], a[j], b[j], b[k]], what ?? lit(paint([0.39 * t, 0.29 * t, 0.185 * t], 'stone', { rough: 0.88 }))) }
  }
  const last = ring(top), tip = lit(paint([0.4, 0.3, 0.19], 'stone', { rough: 0.88 })); for (let k = 0; k < 4; k++) s.flat([last[k], last[(k + 1) % 4], [0, TIP, 0]], tip)
  ;['DOS', 'DE', 'MAYO'].forEach((word, i) => letter(s, word, 0.32, 0.058, INK, (u, v) => { const y = 15.1 - i * 0.62 + v; return [u, y, wide(y) + 0.008] }))
}

/** Posts of grey steel up both sides of the great stairs, two tall ones on each side beside the platform; flags fly from the first. */
const MASTS: { u: number; w: number; top: number }[] = [-1, 1].flatMap((e) => [{ u: e * 3.3, w: SIDE + 0.25, top: 8.3 }, { u: e * 3.3, w: SIDE + 0.8, top: 8.3 }, ...[1.45, 2.1, 2.75, 3.4, 4.05, 4.7].map((d) => ({ u: e * 3.3, w: SIDE + d, top: 3.1 - (d - 0.6) * 0.34 }))])
const masts = (s: Shape, low: number) => { side(s, 0); for (const { u, w, top } of MASTS) s.lathe([[0.06, low], [0.06, 0.55], [0.048, 0.56], [0.044, top - 0.1], [0.06, top - 0.08], [0.066, top - 0.02], [0.05, top + 0.04], [0, top + 0.06]], n(8, 5), POST, u, w) }

const rim: Spot[] = [[-edge, SIDE], [edge, SIDE], [SIDE, edge], [SIDE, -edge], [edge, -SIDE], [-edge, -SIDE], [-SIDE, -edge], [-SIDE, edge]], map = (line: Spot[]) => line.map((p) => by(...p))
const stairs: Spot[] = [[-GREAT.half - 0.45, SIDE], [-GREAT.half - 0.45, GREAT.end + 0.1], [GREAT.half + 0.45, GREAT.end + 0.1], [GREAT.half + 0.45, SIDE]]
function build(s: Shape, ground: (x: number, z: number) => number) {
  const low = Math.min(...map([...rim, ...stairs]).map((p) => ground(...p))) - 0.4
  carved.list = []; platform(s, low); fire(s); body(s); crown(s); needle(s); masts(s, low); s.stand(0, 0, 0)
}

export const memorial: Thing = {
  name: 'memorial of the second of May', holes: [],
  posts: [...fence(map(rim), 0.4, true), ...fence(map(stairs), 0.35)], shut: [map(rim), map(stairs)], room: [{ x: MONUMENT.x, z: MONUMENT.z, r: SIDE + 1.5 }, ...[9, 11.5].map((w) => ({ x: by(0, w)[0], z: by(0, w)[1], r: 4 }))],
  lamps: [
    // Four in the ground before the corners, that shine up at the statues; the fire.
    ...[[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]): Lamp => { const [x, z] = by(a * 5.9, b * 5.9); return { x, z, high: 2.6, power: 0.8, reach: 15, tone: [1, 0.86, 0.66] } }),
    { x: by(0, PLINTH + 0.7)[0], z: by(0, PLINTH + 0.7)[1], high: 2.4, power: 0.45, reach: 7, tone: [1, 0.55, 0.2] },
  ],
  build,
  figures: (ground) => { if (!carved.list.length) build(new Shape(), ground); return carved.list.map((f): Figure => ({ ...f, of: f.name === 'strider_a' ? 'colmenar' : 'white', lit: true })) },
  flags: () => MASTS.filter((m) => m.w === SIDE + 0.25).map(({ u, w, top }) => { const [x, z] = by(u, w); return { x, y: top - 0.1, z, way: [0.94, 0.34] as Spot, long: 1.9 } }),
}
