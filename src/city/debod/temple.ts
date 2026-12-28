/** The Templo de Debod: a house of sandstone with leaning walls, four columns between low screens before its hall, a door with jambs of its own, and the lower chapel beside it. */
import { small } from '../../core/small'
import { dice } from '../../core/dice'
import type { Lamp } from '../../light/lamps'
import { lit } from '../mayor/arcades'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { fence, type Thing } from '../thing'
import { at, HIGH, LEVEL } from './places'
import { ashlar, battered, corner, crown, here, hued, JOINT, LEAD, NEW, SAND, upright } from './stone'
import { figure, signs, sun, swell } from './reliefs'

/** Half the width at the foot, how deep, how far the walls lean in a metre; up to where they go, and the cornice over them. */
export const BODY = { half: 6.2, deep: 19.8, lean: 0.04, wall: 5.83, crown: 0.87, out: 0.36 }
/** Half the opening of the hall, up to the beam; the screens in it; the door between its jambs. */
export const HALL = { half: 4.5, beam: 5.13, screen: 2.53, door: 0.74, jamb: 0.64, head: 3.64, back: -3.7, glass: -1.02 }
/** The columns stand so far to both sides of the door. */
export const COLUMNS = [1.38, 3.03]
export const CHAPEL = { west: -12.08, east: -6.1, front: -1.15, deep: 4.45, wall: 3.95, crown: 0.5 }
const FOOT = LEVEL + HIGH.terrace
/** Within it is dark by day; lamps on the floor light the walls after sunset. */
const INNER = lit(paint([0.17, 0.115, 0.066], 'stone', { rough: 0.9, shade: 0.8 })), CARVED = lit(paint([0.25, 0.172, 0.102], 'stone', { rough: 0.85, shade: 0.55 })), DARK: Paint = paint([0.02, 0.016, 0.013], 'plain', { rough: 0.9, shade: 0.6 }), BRONZE = lit(paint([0.09, 0.06, 0.035], 'plain', { rough: 0.45, metal: 0.6 }))

/** Four sides with a cornice about a roof of lead. half, deep: at the foot; the shape stands at the middle of the front. */
function house(s: Shape, u: number, w: number, half: number, deep: number, lean: number, wall: number, high: number, out: number, seed: number, front: (s: Shape) => void, sides: readonly number[]) {
  const top = half - lean * wall, back = deep / 2 - lean * wall, r = dice(seed)
  for (const k of sides) {
    const wide = k % 2 ? deep / 2 : half, turn = (k * Math.PI) / 2
    // The four sides, seen from outside, from the front round by the left.
    const [du, dw] = [[0, 0], [-half, -deep / 2], [0, -deep], [half, -deep / 2]][k]
    here(s, u + du, w + dw, FOOT, turn)
    if (k) ashlar(s, battered(-wide, wide, lean, lean, lean), 0, wall, r, { long: 1.3 }); else front(s)
    s.box(-wide - 0.03, -0.35, -0.3, wide + 0.03, 0.07, 0.07, hued(r, NEW), 'kb')
    const c = lean * wall, move = [[0, -c], [c, 0], [0, c], [-c, 0]][k], e = k % 2 ? back : top
    here(s, u + du + move[0], w + dw + move[1], FOOT, turn)
    // Blocks of the cornice, each a little other than the next.
    const many = Math.round((e * 2) / 1.5); for (let i = 0; i < many; i++) { const a = -e + (2 * e * i) / many, b = -e + (2 * e * (i + 1)) / many; crown(s, a, b, wall, high, out, hued(r, SAND, 0.05), i ? 0 : 1, i + 1 < many ? 0 : 1) }
  }
  here(s, u, w - deep / 2, FOOT + wall + high)
  const [a, b] = [top + out + 0.03, back + out + 0.03]
  s.box(-a, 0, -b, a, 0.045, b, LEAD, 'b')
  // Seams of the sheets of lead.
  const n = Math.round(b * 2 / 1.1); for (let i = 1; i < n; i++) { const z = -b + (2 * b * i) / n; s.box(-a, 0.045, z - 0.02, a, 0.075, z + 0.02, LEAD, 'b') }
  for (const [x, z, p, q] of [[-half, 0, -top, -lean * wall], [half, 0, top, -lean * wall], [-half, -deep, -top, -deep + lean * wall], [half, -deep, top, -deep + lean * wall]]) { here(s, u, w, FOOT); corner(s, [x, 0, z], [p, wall + 0.02, q]) }
}

/** The two inner capitals: palm leaves in two rounds that roll over at their tips. The two outer ones were never finished: the mason had only cut the blocks out of which such leaves were to come. */
export function capital(s: Shape, u: number, w: number, v: number, carved: boolean, r: ReturnType<typeof dice>, whole = true) {
  const n = small ? 16 : 32, what = hued(r, SAND, 0), tau = Math.PI * 2
  // Bands that tie the bundle.
  for (let i = 0; i < 3; i++) s.lathe([[0.335, v - 0.2 + i * 0.06], [0.362, v - 0.18 + i * 0.06], [0.335, v - 0.15 + i * 0.06]], small ? 10 : 18, what, u, w)
  if (carved) {
    s.lathe([[0.33, v - 0.02], [0.35, v + 0.2], [0.4, v + 0.42], [0.47, v + 0.62], [0.56, v + 0.79], [0.55, v + 0.87], [0.3, v + 0.87]], small ? 10 : 20, what, u, w)
    // Along its way from the bell to its tip: how far from the middle, how high, how wide.
    const leaf = (a: number, way: [number, number, number][], thick: number) => {
      const c = Math.cos(a), d = Math.sin(a)
      s.skin(way.map(([rad, h, wide]) => [[wide, 0], [wide * 0.6, thick * 0.6], [0, thick], [-wide * 0.6, thick * 0.6], [-wide, 0], [0, -thick]].map(([side, out]): P3 => [u + c * (rad + out) - d * side, v + h, w + d * (rad + out) + c * side])), what)
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * tau, big = i % 2
      leaf(a + tau / 16, [[0.34, 0, 0.09], [0.4, 0.14, 0.125], [0.47, 0.26, 0.14], [0.545, 0.345, 0.12], [0.575, 0.33, 0.09], [0.56, 0.285, 0.05]], 0.035)
      leaf(a, [[0.4, 0.3, 0.07], [0.47, 0.48, 0.12], [0.56, 0.64, big ? 0.19 : 0.15], [0.66, 0.77, big ? 0.2 : 0.15], [0.715, 0.775, big ? 0.17 : 0.12], [0.715, 0.7, 0.07]], 0.04)
      if (!small) { const c = Math.cos(a), d = Math.sin(a); for (const [rad, h] of [[0.6, 0.655], [0.52, 0.52]]) s.tube([[u + c * rad - d * 0.1, v + h + 0.05, w + d * rad + c * 0.1], [u + c * (rad + 0.03), v + h, w + d * (rad + 0.03)], [u + c * rad + d * 0.1, v + h + 0.05, w + d * rad - c * 0.1]], 0.014, what, 4) }
    }
  } else {
    // Eight lobes that end sharply: 0 between them, 1 on them.
    const ring = (h: number, rad: number, lobe: number, turn = 0): P3[] => Array.from({ length: n }, (_, i) => { const a = -(i / n) * tau, k = rad - lobe * (Math.cos(a * 8 + turn) > 0.2 ? 0 : 1); return [u + Math.cos(a) * k, v + h, w + Math.sin(a) * k] })
    const tier = (...rings: P3[][]) => { s.flat([...rings[0]].reverse(), what); s.skin(rings, what); s.flat(rings[rings.length - 1], what) }
    s.lathe([[0.34, v - 0.02], [0.37, v + 0.09], [0.43, v + 0.13], [0.43, v + 0.2], [0.49, v + 0.24]], small ? 10 : 20, what, u, w)
    tier(ring(0.22, 0.47, 0.03), ring(0.25, 0.53, 0.035), ring(0.37, 0.555, 0.04), ring(0.4, 0.53, 0.04))
    s.lathe([[0.45, v + 0.36], [0.5, v + 0.72]], small ? 8 : 16, what, u, w)
    tier(ring(0.4, 0.53, 0.06, Math.PI), ring(0.56, 0.585, 0.09, Math.PI), ring(0.58, 0.58, 0.09, Math.PI))
    tier(ring(0.56, 0.62, 0.13), ring(0.59, 0.665, 0.16), ring(0.71, 0.69, 0.17), ring(0.73, 0.68, 0.17))
    tier(ring(0.72, 0.66, 0.02), ring(0.75, 0.72, 0.035), ring(0.84, 0.725, 0.04), ring(0.87, 0.69, 0.03))
  }
  s.box(u - 0.35, v + 0.86, w - 0.35, u + 0.35, v + (whole ? 1.01 : 0.88), w + 0.35, hued(r, SAND, 0), whole ? 't' : '')
  return what
}

/** A low wall between two columns: blocks, a frame of rolls, a hollow on top. */
function screen(s: Shape, u0: number, u1: number, w: number, r: ReturnType<typeof dice>) {
  const top = HALL.screen, body = top - 0.3
  here(s, 0, w, FOOT); ashlar(s, upright(u0, u1), 0.2, body, r, { course: 0.5, long: 0.8, proud: 0.008 })
  s.box(u0 - 0.02, 0, -0.45, u1 + 0.02, 0.2, 0.06, hued(r), 'kb')
  const line: P3[] = [[u0 + 0.14, 0.22, 0.02], [u0 + 0.14, body - 0.16, 0.02], [u1 - 0.14, body - 0.16, 0.02], [u1 - 0.14, 0.22, 0.02]]
  s.tube(line, 0.03, hued(r, SAND, 0), 5)
  // Worn low reliefs in the panel are more felt than seen.
  crown(s, u0, u1, body - 0.02, 0.32, 0.1, hued(r), 0, 0, 0.12)
  s.flat([[u0, top, 0.1], [u1, top, 0.1], [u1, top, -0.42], [u0, top, -0.42]], hued(r)).flat([[u1, 0.2, -0.42], [u0, 0.2, -0.42], [u0, top, -0.42], [u1, top, -0.42]], JOINT)
}

function front(s: Shape) {
  const r = dice(1968), { half, lean, wall } = BODY, { beam, door, jamb, head } = HALL, wide = (v: number) => half - lean * v
  for (const e of [-1, 1]) {
    here(s, 0, 0, FOOT)
    ashlar(s, { from: (v) => (e < 0 ? -wide(v) : HALL.half), to: (v) => (e < 0 ? -HALL.half : wide(v)), back: (v) => -lean * v }, 0, beam, r, { long: 0.95 })
    // The side of the pier towards the hall.
    here(s, e * HALL.half, 0, FOOT, (e * Math.PI) / 2)
    ashlar(s, e < 0 ? { from: () => 0, to: () => 1.05, back: () => 0 } : { from: () => -1.05, to: () => 0, back: () => 0 }, 0, beam, r, { long: 1.05 })
  }
  here(s, 0, 0, FOOT); ashlar(s, { from: (v) => -wide(v), to: wide, back: (v) => -lean * v }, beam, wall, r, { course: 0.7, long: 1.75 })
  const w = -lean * beam
  s.flat([[-HALL.half, beam, w], [-HALL.half, beam, w - 1], [HALL.half, beam, w - 1], [HALL.half, beam, w]], hued(r))
  // A small block of signs on the beam, a plain one on the cornice.
  const mark = -lean * 5.45 + 0.03; s.box(-0.24, 5.3, mark - 0.05, 0.24, 5.62, mark + 0.05, hued(r, NEW), 'k'); here(s, 0, mark + 0.05, FOOT); signs(s, -0.22, 0.22, 5.32, 5.6, 7, SAND, 0.012)
  here(s, 0, 0, FOOT); s.box(-0.36, 6.06, 0, 0.36, 6.42, 0.12, hued(r, SAND, 0), 'k')
  for (const e of [-1, 1]) {
    const span = (a: number, b: number): [number, number] => (e < 0 ? [-b, -a] : [a, b])
    screen(s, ...span(COLUMNS[1] + 0.2, HALL.half), -0.14, r); screen(s, ...span(door + jamb, COLUMNS[1] - 0.2), -0.14, r)
    // The jamb of the door with a hollow of its own that looks to the other one.
    const [a, b] = span(door, door + jamb), inner = e < 0 ? b : a
    here(s, 0, 0.06, FOOT); ashlar(s, upright(a, b), 0, head - 0.42, r, { course: 0.55, long: 0.7, proud: 0.01 }); crown(s, a, b, head - 0.44, 0.44, 0.13, hued(r), e < 0 ? 0 : 1, e < 0 ? 1 : 0, 0.13)
    s.box(a, head - 0.44, -0.86, b, head - 0.001, 0, hued(r), 'fb')
    s.tube([[e < 0 ? a + 0.07 : b - 0.07, 0, 0.02], [e < 0 ? a + 0.07 : b - 0.07, head - 0.5, 0.02]], 0.03, hued(r, SAND, 0), 5)
    here(s, inner, 0, FOOT, (e * Math.PI) / 2); ashlar(s, { from: () => (e < 0 ? -0.06 : -0.8), to: () => (e < 0 ? 0.8 : 0.06), back: () => 0 }, 0, head - 0.42, r, { long: 0.86 }); crown(s, e < 0 ? -0.06 : -0.8, e < 0 ? 0.8 : 0.06, head - 0.44, 0.44, 0.13, hued(r), e < 0 ? 1 : 0, e < 0 ? 0 : 1, 0.13)
    here(s, e * (door + jamb), 0, FOOT, (-e * Math.PI) / 2); ashlar(s, { from: () => (e < 0 ? -0.8 : -0.06), to: () => (e < 0 ? 0.06 : 0.8), back: () => 0 }, HALL.screen - 0.05, head, r, { long: 0.86 })
    here(s, 0, 0, FOOT)
    for (const [i, c] of COLUMNS.entries()) {
      const u = e * c, z = -0.5, drums = [0, 0.95, 1.8, 2.6, 3.4, 4.13]
      for (let k = 0; k + 1 < drums.length; k++) s.lathe([[0.352 - drums[k] * 0.003, drums[k] + 0.006], [0.352 - drums[k + 1] * 0.003, drums[k + 1] - 0.006]], small ? 12 : 24, hued(r, SAND, 0.2), u, z)
      s.lathe([[0.336, 0], [0.336, 4.13]], small ? 8 : 14, JOINT, u, z)
      capital(s, u, z, 4.13, i === 0, r)
    }
  }
  // The threshold, and a bar of bronze that holds the glass of the door.
  s.box(-door, 0, -0.9, door, 0.04, 0.1, hued(r, NEW), 'b').box(-door, 2.42, HALL.glass - 0.06, door, 2.56, HALL.glass + 0.06, BRONZE)
}

/** The hall behind the columns, with what is carved on its walls. */
function hall(s: Shape) {
  const { half, beam, back } = HALL, gate = 0.82, high = 3.05
  here(s, 0, 0, FOOT)
  s.flat([[-half, 0.02, -0.2], [half, 0.02, -0.2], [half, 0.02, back], [-half, 0.02, back]], INNER).flat([[-half, beam, back], [half, beam, back], [half, beam, -0.6], [-half, beam, -0.6]], INNER)
  for (const e of [-1, 1]) {
    here(s, 0, back, FOOT)
    const [a, b] = e < 0 ? [-half, -gate - 0.36] : [gate + 0.36, half]
    s.flat([[Math.min(a, e < 0 ? a : gate), 0, 0], [Math.max(b, e < 0 ? -gate : b), 0, 0], [Math.max(b, e < 0 ? -gate : b), beam, 0], [Math.min(a, e < 0 ? a : gate), beam, 0]], INNER)
    const m = (f: number) => (e < 0 ? b - (b - a) * f : a + (b - a) * f), to = e < 0 ? 1 : -1
    // The king comes from the door; before him a god on his throne, and a goddess stands behind it.
    figure(s, m(0.2), 2.62, 1.36, -to as 1 | -1, 'king', CARVED); figure(s, m(0.62), 2.62, 1.36, to, 'seated', CARVED); figure(s, m(0.88), 2.62, 1.36, to, 'goddess', CARVED)
    swell(s, [[a, 2.58], [b, 2.58]], 0.022, 0.018, CARVED); swell(s, [[a, 4.98], [b, 4.98]], 0.022, 0.018, CARVED); signs(s, a + 0.08, b - 0.08, 4.42, 4.9, 31 + e, CARVED)
    figure(s, m(0.24), 0.45, 1.62, -to as 1 | -1, 'king', CARVED); figure(s, m(0.66), 0.45, 1.62, to, 'god', CARVED)
    swell(s, [[e * (gate + 0.05), 0], [e * (gate + 0.05), high + 0.2]], 0.035, 0.03, CARVED)
    // The two short walls.
    here(s, e * half, back / 2 - 0.5, FOOT, (e * Math.PI) / 2)
    const l = -back / 2 + 0.5 - 0.02
    s.flat([[-l, 0, 0], [l, 0, 0], [l, beam, 0], [-l, beam, 0]], INNER)
    figure(s, -0.75 * e, 2.62, 1.36, e as 1 | -1, 'king', CARVED); figure(s, 0.45 * e, 2.62, 1.36, -e as 1 | -1, 'god', CARVED); figure(s, 1.15 * e, 2.62, 1.36, -e as 1 | -1, 'goddess', CARVED); signs(s, -1.5, 1.5, 4.42, 4.9, 47 + e, CARVED)
  }
  here(s, 0, back, FOOT)
  s.flat([[-gate, high, 0], [gate, high, 0], [gate, beam, 0], [-gate, beam, 0]], INNER)
  sun(s, 0, high + 0.42, 0.16, [0.86, 0.86], CARVED, () => 0.01, 0.045); swell(s, [[-gate - 0.3, high + 0.08], [gate + 0.3, high + 0.08]], 0.03, 0.03, CARVED); swell(s, [[-gate - 0.4, high + 0.78], [gate + 0.4, high + 0.78]], 0.04, 0.05, CARVED)
  s.flat([[-gate, 0, -1.2], [gate, 0, -1.2], [gate, high, -1.2], [-gate, high, -1.2]], DARK).flat([[-gate, 0.02, 0], [gate, 0.02, 0], [gate, 0.02, -1.2], [-gate, 0.02, -1.2]], INNER)
  for (const e of [-1, 1]) s.flat(e < 0 ? [[-gate, 0, 0], [-gate, 0, -1.2], [-gate, high, -1.2], [-gate, high, 0]] : [[gate, 0, -1.2], [gate, 0, 0], [gate, high, 0], [gate, high, -1.2]], INNER)
}
/** Glass closes the hall between the columns and in the door. */
const glazing = (s: Shape): P3[][] => {
  here(s, 0, HALL.glass, FOOT); const at_ = (u0: number, v0: number, u1: number, v1: number) => [[u0, v0, 0], [u1, v0, 0], [u1, v1, 0], [u0, v1, 0]].map((p) => s.place(p as unknown as P3))
  const edges = [-HALL.half, -2.2, -HALL.door, HALL.door, 2.2, HALL.half]
  return edges.slice(1).map((b, i) => at_(edges[i], i === 2 ? 2.56 : HALL.screen - 0.05, b, HALL.beam))
}

const lamps: Lamp[] = [[-3.3, 2.2, 0.4, 0.55, 9], [3.3, 2.2, 0.4, 0.55, 9], [-2.7, -2.1, 1.9, 6, 7], [2.7, -2.1, 1.9, 6, 7]].map(([u, w, high, power, reach]) => { const [x, z] = at(u, w); return { x, z, high, power, tone: [1, 0.74, 0.46], reach } })

export const temple: Thing = {
  name: 'debod', holes: [], room: [], lamps,
  // Its own walls keep everybody out; only the steps of the terrace lie before them.
  posts: fence([at(-0.9, 0.35), at(0.9, 0.35)], 0.3),
  build(s) {
    const { half, deep, lean, wall, crown: high, out } = BODY
    house(s, 0, 0, half, deep, lean, wall, high, out, 1972, front, [0, 1, 2, 3])
    const { west, east, front: w, deep: d } = CHAPEL
    house(s, (west + east) / 2, w, (east - west) / 2, d, 0.03, CHAPEL.wall, CHAPEL.crown, 0.22, 1960, (t) => ashlar(t, battered((west - east) / 2, (east - west) / 2, 0.03, 0.03, 0.03), 0, CHAPEL.wall, dice(5), { long: 1.4, course: 0.46 }), [0, 1, 2])
    hall(s)
    const glass = glazing(s); s.stand(0, 0, 0); return glass
  },
}
