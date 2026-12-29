/** The house of Cisneros from 1537: field stones between courses of brick, granite at the corners, a tower with three arches at its top, a door between columns under carved stone, and the bridge that joins it to the town hall. */
import { small } from '../../core/small'
import { dragged, pediment } from '../cibeles/masonry'
import { coin, curl } from '../cortes/plan'
import { finial } from '../almudena/body'
import { cross } from '../almudena/towers'
import { balcony, before, bracket, own, quoins, rounded, street } from '../espana/houses/plan'
import { run, slab } from '../espana/mould'
import { framed, glazed, moulding, reveal } from '../oriente/opera/plan'
import { barred, shaft } from '../prado/museum/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { GREY, holed, light, OLD, PALE, pierced, PIPE, roofed, RUBBLE, steps } from './brickwork'
import { banner } from './cloth'
import { CISNEROS, CORNER, WING, at } from './places'
import { arm, carve, DARK, IRON, on, SHADED, SMOOTH, WOOD } from './plan'

/** Its foot over the sea; the eaves of its tower and of its wing over that, and the top of the tower over the sea. */
export const FOOT = 4.3, HIGH = 16.4, WIDE = 12.6, TALLEST = FOOT + 19.6
/** The three arches, metres along the front of the tower. */
export const LOGGIAS = [2.12, 3.85, 5.58]
/** The door along the wing: its middle, half as wide, its head. */
export const DOOR = { c: 4.46, half: 1.15, head: 3.9 } as const
/** The bridge: its two sides on the map, from the town hall to the house; its arch: half as wide, where it begins, how high it rises; the foot of its gable. */
export const CROSSING: Record<'near' | 'far', [Spot, Spot]> = { near: [[-690.4, 340.78], [-688.15, 346.62]], far: [[-694.95, 341.62], [-693.65, 346.75]] }
export const ARCHWAY = { r: 2.45, from: 3.05, rise: 1.55, deck: 5.6, top: 9.9 } as const
/** Lanterns: along the tower or the wing, and how high. */
export const LIGHTS: [part: 0 | 1, u: number, v: number][] = [[0, 1.45, 3.7], [0, 6.35, 3.7], [1, 1.75, 4.15], [1, 7.15, 4.15]]
const CORNERS = street(CORNER.map(([u, w]) => at(CISNEROS, u, w)), true), SIDES = street(WING.map(([u, w]) => at(CISNEROS, u, w)), true)

/** The storey with the arches: smooth granite, columns between them, a ledge at their foot. */
function open(s: Shape, l: number, mids: number[]) {
  const [v0, sill, spring, r] = [11.5, 12.85, 14.35, 0.64], c = mids[1], a = c - 2.62, b = c + 2.62, n = small ? 7 : 14
  holed(s, 0, a, v0, HIGH, [], PALE); holed(s, b, l, v0, HIGH, [], PALE); holed(s, a, b, v0, sill, [], PALE); let from = a
  mids.forEach((m, k) => { const to = k < 2 ? (m + mids[k + 1]) / 2 : b, bow = Array.from({ length: n + 1 }, (_, i): Spot => { const t = Math.PI - (Math.PI * i) / n; return [m + Math.cos(t) * r, spring + Math.sin(t) * r] })
    pierced(s, from, to, sill, HIGH, [[m - r, sill], ...bow, [m + r, sill]], 0.42, PALE); rounded(s, m, sill, spring, r, -0.4, own(k, 5), WOOD, 2); dragged(s, bow, [[0.02, 0], [0.02, 0.05], [0.19, 0.08], [0.21, 0]], SMOOTH, false); from = to })
  for (const u of [mids[0] - 0.865, (mids[0] + c) / 2, (c + mids[2]) / 2, mids[2] + 0.865]) { shaft(s, u, 0.02, sill, spring - 0.26, 0.105, small ? 5 : 9, SMOOTH, SMOOTH); s.box(u - 0.17, spring - 0.26, -0.1, u + 0.17, spring, 0.2, SMOOTH, 'k') }
  moulding(s, a - 0.1, b + 0.1, [[0, sill - 0.2], [0.14, sill - 0.12], [0.16, sill], [0, sill + 0.03]], SMOOTH); moulding(s, a - 0.1, b + 0.1, [[0, spring + 1], [0.06, spring + 1.02], [0.12, spring + 1.12], [0, spring + 1.16]], SMOOTH)
}

function tower(s: Shape) {
  CORNERS.forEach((wall, i) => {
    before(s, wall, FOOT); const l = wall.long, front = i === 0, lane = i === 3, c = l / 2 + (front ? -0.06 : 0), above = i === 1 || i === 2
    const low = [c - 1.21, c + 0.85].map((u) => [u - 0.45, u + 0.45, 1.35, 3.15]), tiny = [c - 0.36, c + 0.36, 4.7, 5.95], great = [c - 0.62, c + 0.62, 7.1, 9.55], holes = front || lane ? [...low, tiny, great] : []
    if (above) holed(s, 0, l, i === 1 ? WIDE - 0.4 : -1, 11.5, [], RUBBLE); else { holed(s, 0, l, -1.2, 1.2, [], GREY); holed(s, 0, l, 1.2, 11.5, holes, RUBBLE); moulding(s, 0, l, [[0, 1.12], [0.05, 1.14], [0.05, 1.24], [0, 1.28]], SMOOTH, 0, 0, '') }
    if (holes.length) { low.forEach((h, k) => light(s, h, own(k, 3 + i), { arch: OLD, cage: true })); light(s, tiny, own(2, 3 + i), { arch: OLD, sill: true }); rich(s, c, great, own(3, i)) }
    if (front || lane) open(s, l, front ? LOGGIAS : LOGGIAS.map((u) => u - LOGGIAS[1] + c)); else holed(s, 0, l, 11.5, HIGH, [], PALE)
    for (const [u, e] of [[0, -1], [l, 1]] as const) if (!above || (i === 2 && e < 0)) quoins(s, u, 1.25, 11.5, 1.1, 0.045, PALE, e, 0.28)
  })
  on(s, CISNEROS, FOOT); run(s, CORNER, [[0, HIGH - 0.35], [0.06, HIGH - 0.33], [0.06, HIGH - 0.12], [0.16, HIGH - 0.02], [0.18, HIGH + 0.08], [0.36, HIGH + 0.18], [0.38, HIGH + 0.3], [-0.05, HIGH + 0.34]], SMOOTH); roofed(s, CORNER, HIGH + 0.32, 1.65, 3.7, 0.58)
  const [x, z] = [(CORNER[0][0] + CORNER[2][0]) / 2, (CORNER[0][1] + CORNER[2][1]) / 2]; on(s, CISNEROS, FOOT, x, z); s.lathe([[0.42, HIGH + 1.7], [0.3, HIGH + 2.05], [0.16, HIGH + 2.2], [0.24, HIGH + 2.36], [0.06, HIGH + 2.6]], 8, DARK); cross(s, HIGH + 2.5, TALLEST - FOOT - 0.35, 0.5)
}
/** The great window of the tower: half columns, a frieze, a carved gable, urns, a balcony of iron. */
function rich(s: Shape, c: number, h: number[], seed: number) {
  const [a, b, v0, v1] = h; reveal(s, h, 0, 0.34, SMOOTH); glazed(s, h, -0.34, seed, 2, [0.4, 0.72], 0.05, WOOD); framed(s, h, 0, 0.2, 0.09, SMOOTH)
  for (const e of [-1, 1]) { const u = e < 0 ? a - 0.38 : b + 0.38; shaft(s, u, 0.16, v0 + 0.02, v1 - 0.12, 0.1, small ? 5 : 9, SMOOTH, SMOOTH); s.box(u - 0.17, v1 - 0.12, 0, u + 0.17, v1 + 0.1, 0.33, SMOOTH, 'k'); finial(s, u, v1 + 0.6, 0.2, 0.48, SMOOTH) }
  moulding(s, a - 0.6, b + 0.6, [[0, v1 + 0.08], [0.24, v1 + 0.1], [0.24, v1 + 0.24], [0.2, v1 + 0.27], [0.2, v1 + 0.42], [0.36, v1 + 0.5], [0.4, v1 + 0.62], [0, v1 + 0.66]], SMOOTH); pediment(s, c, v1 + 0.64, 0.74, 0.86, 0.26, SMOOTH); coin(s, c, v1 + 0.98, 0.09, 0.17, SHADED); finial(s, c, v1 + 1.42, 0.12, 0.34, SMOOTH)
  balcony(s, c, 1.22, v0, 0.7, SMOOTH, 1, 0.12)
}

/** The door of the house: columns on pedestals, a beam, over it a field with arms whose edges swing in, two urns on slender shafts. */
function door(s: Shape) {
  const { c, half, head } = DOOR, w = 0.42
  for (const e of [-1, 1]) {
    const u = c + e * (half + 0.42); s.box(u - 0.42, -1, 0, u + 0.42, 0.62, w + 0.24, PALE, 'kb').box(u - 0.4, 0.62, 0, u + 0.4, head, 0.2, PALE, 'k'); shaft(s, u + e * 0.08, w - 0.06, 0.62, head - 0.3, 0.17, small ? 7 : 14, SMOOTH, SMOOTH); s.lathe([[0.15, head - 0.34], [0.2, head - 0.28], [0.16, head - 0.22], [0.28, head - 0.04]], small ? 7 : 12, SMOOTH, u + e * 0.08, w - 0.06).box(u + e * 0.08 - 0.3, head - 0.06, 0, u + e * 0.08 + 0.3, head + 0.04, w + 0.24, SMOOTH, 'k')
    const x = c + e * half, p: P3[] = [[x, -1, 0.2], [x, -1, -0.7], [x, head, -0.7], [x, head, 0.2]]; s.flat(e < 0 ? p : p.reverse(), SMOOTH)
    // The urns on their slim shafts.
    const o = c + e * (half + 0.55); s.box(o - 0.17, head + 0.72, 0, o + 0.17, head + 0.98, 0.4, SMOOTH, 'k').lathe([[0.1, head + 0.98], [0.13, head + 1.06], [0.075, head + 1.16], [0.1, head + 1.5], [0.075, head + 1.86], [0.13, head + 1.94], [0.06, head + 2.02]], small ? 5 : 9, SMOOTH, o, 0.2); finial(s, o, head + 2, 0.2, 0.52, SMOOTH)
  }
  s.flat([[c - half, head, -0.7], [c + half, head, -0.7], [c + half, head, 0.2], [c - half, head, 0.2]], SHADED).box(c - half - 0.82, head, 0, c + half + 0.82, head + 0.06, 0.2, PALE, 'kt')
  run(s, [[c - half - 0.86, 0], [c - half - 0.86, w + 0.16], [c + half + 0.86, w + 0.16], [c + half + 0.86, 0]], [[-0.3, head + 0.02], [0, head + 0.03], [0, head + 0.2], [-0.05, head + 0.24], [-0.05, head + 0.44], [0.1, head + 0.54], [0.14, head + 0.66], [-0.6, head + 0.74]], SMOOTH, false)
  const v = head + 0.7, n = small ? 5 : 10, wing = (e: number): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const t = i / n; return [c + e * (1.42 - 0.86 * Math.sin((t * Math.PI) / 2)), v + 1.42 * (1 - Math.cos((t * Math.PI) / 2))] })
  slab(s, [...wing(-1).reverse(), ...wing(1)], 0, 0.14, PALE, false, 'k'); dragged(s, wing(-1), [[0, 0.1], [0, 0.26], [0.1, 0.28], [0.12, 0.1]], SMOOTH); dragged(s, wing(1).reverse(), [[0, 0.1], [0, 0.26], [0.1, 0.28], [0.12, 0.1]], SMOOTH); s.box(c - 0.66, v + 1.4, 0, c + 0.66, v + 1.54, 0.3, SMOOTH, 'k')
  carve(s, 'escut', c, v + 0.72, 0.16, 0.8); if (!small) for (const e of [-1, 1]) s.tube([[c + e * 0.5, v + 0.62, 0.16], [c + e * 0.72, v + 0.46, 0.2], [c + e * 0.98, v + 0.34, 0.2], [c + e * 1.1, v + 0.18, 0.2], [c + e * 0.96, v + 0.12, 0.2]], [0.04, 0.07, 0.08, 0.06, 0.03], SMOOTH, 5)
  // A gate of iron, one leaf of it open, with a fan of scrolls over it; behind it a hall with a door of glass.
  barred(s, [c - half, c, -0.6, head - 0.75], -0.4, 0.13, [0.03, 0.4, 0.52, 0.97]); s.box(c - half, head - 0.8, -0.44, c + half, head - 0.72, -0.36, IRON, 'lr'); if (!small) for (let k = -3; k <= 3; k++) s.tube([[c + k * 0.32 - 0.12, head - 0.7, -0.4], [c + k * 0.32 + 0.12, head - 0.5, -0.4], [c + k * 0.32 - 0.1, head - 0.3, -0.4], [c + k * 0.32 + 0.1, head - 0.08, -0.4]], 0.02, IRON, 4)
  glazed(s, [c - half, c + half, -0.6, head], -0.7, 0.33, 2, [0.62], 0.08, WOOD)
}

function wing(s: Shape) {
  const [front, west, back] = SIDES, l = front.long, { c, half, head } = DOOR
  before(s, front, FOOT); const sash = (m: number, w: number, v0: number, v1: number) => [m - w / 2, m + w / 2, v0, v1]
  const rails = [sash(c, 1, 7, 9.15), sash(10.3, 1, 7, 9.15), sash(13.7, 1, 7, 9.15), sash(23.9, 0.9, 7, 8.9)], cages = [sash(10.2, 0.95, 1.5, 3.2), sash(13.7, 1, 1.4, 3.3)], sills = [sash(1.75, 0.8, 7.3, 8.5), sash(1.35, 0.62, 4.95, 5.75), sash(7.75, 0.8, 7.3, 8.5), sash(10.3, 0.8, 5, 6), sash(13.7, 0.8, 5, 6), sash(10, 0.72, 10.35, 11.15), sash(13.7, 0.72, 10.35, 11.15)], flush = [sash(1.05, 0.95, 1.35, 2.4), sash(7.9, 0.7, 1.5, 2.3), sash(23.9, 0.9, 0.9, 2.6)], holes = [...rails, ...cages, ...sills, ...flush], way = sash(c, half * 2, -1, head)
  holed(s, 0, c - 1.7, -1.2, 1.05, holes, GREY); holed(s, c + 1.7, l, -1.2, 1.05, holes, GREY); holed(s, 0, l, 1.05, WIDE, [...holes, [way[0], way[1], 1.05, head]], RUBBLE); holed(s, c - 1.7, c + 1.7, -1.2, 1.05, [[way[0], way[1], -1.2, 1.05]], GREY)
  rails.forEach((h, k) => light(s, h, own(k, 21), { arch: OLD, rail: true })); cages.forEach((h, k) => light(s, h, own(k, 22), { arch: OLD, cage: true })); sills.forEach((h, k) => light(s, h, own(k, 23), { arch: OLD, sill: true })); flush.forEach((h, k) => light(s, h, own(k, 24), { arch: OLD, bars: true }))
  door(s)
  // Two small arches in one frame of stone under the eaves.
  { const r = 0.27, sill = 10.75, spring = 11.45, frame = [c - 0.86, c + 0.86, sill - 0.05, spring + 0.6]; s.box(frame[0], frame[2], 0, frame[1], frame[3], 0.05, PALE, 'k'); for (const e of [-1, 1]) { slab(s, [[c + e * 0.36 - r, sill], [c + e * 0.36 + r, sill], ...Array.from({ length: 9 }, (_, i): Spot => { const t = (Math.PI * i) / 8; return [c + e * 0.36 + Math.cos(t) * r, spring + Math.sin(t) * r] })], 0.05, 0.058, DARK, false, 'k') } shaft(s, c, 0.1, sill, spring, 0.06, 6, SMOOTH, SMOOTH); s.box(c - 1.02, sill - 0.2, 0, c + 1.02, sill - 0.04, 0.24, SMOOTH, 'k') }
  // Three flags over the door.
  for (const [i, kind] of (['spain', 'red', 'crimson'] as const).entries()) banner(s, [c - 0.32 + i * 0.32, 7.5, 0.45], [c - 0.6 + i * 0.6, 9.35, 1.02], kind, i + 4, 1.5)
  s.box(8.75, 0.4, 0.03, 8.85, WIDE, 0.13, PIPE, 'ktb'); quoins(s, l, 1.1, WIDE - 0.2, 1, 0.045, OLD, 1, 0.26)
  before(s, west, FOOT); { const list = [2.2, 6.2].flatMap((m) => [sash(m, 0.95, 1.3, 3.1), sash(m, 0.95, 4.7, 6.1), sash(m, 1, 7.4, 9.4)]); holed(s, 0, west.long, -1.4, 1.05, [], GREY); holed(s, 0, west.long, 1.05, WIDE, list, RUBBLE); list.forEach((h, k) => light(s, h, own(k, 25), { arch: OLD, cage: k % 3 === 0, rail: k % 3 === 2, sill: k % 3 === 1 })) }
  before(s, back, FOOT); { const list = [3, 8, 13, 18, 22.4].flatMap((m) => [sash(m, 0.95, 4.7, 6.1), sash(m, 1, 7.4, 9.2)]); holed(s, 0, back.long, -1.4, WIDE, list, RUBBLE); list.forEach((h, k) => light(s, h, own(k, 26), { arch: OLD, sill: true })) }
  on(s, CISNEROS, FOOT); steps(s, [WING[3], WING[0], WING[1], WING[2], WING[3]].slice(1), WIDE - 0.02, 3, 0.1, 0.13, OLD, false); roofed(s, WING, WIDE + 0.28, 2, 3.7, 0.62, [3])
}

/** The bridge over the Calle de Madrid: a flat arch of stone on brackets, over it a wall with a window under a pediment, and a gable that swings up in the middle. */
function bridge(s: Shape) {
  const { r, from, rise, deck, top } = ARCHWAY, n = small ? 10 : 22
  for (const [k, [a, b]] of [[0, [CROSSING.near[1], CROSSING.near[0]]], [1, [CROSSING.far[0], CROSSING.far[1]]]] as [number, [Spot, Spot]][]) {
    const wall = street([a, b])[0], l = wall.long, c = l / 2, bow = Array.from({ length: n + 1 }, (_, i): Spot => { const t = Math.PI - (Math.PI * i) / n; return [c + Math.cos(t) * r, from + Math.sin(t) * rise] }); before(s, wall, FOOT)
    // Up to the arch its feet are part of the houses; the wall over it.
    const hole = [c - 0.52, c + 0.52, 6.35, 8.2]; pierced(s, 0, l, from, deck, bow, 0.4, RUBBLE); holed(s, 0, l, deck, top - 1.2, [hole], RUBBLE); dragged(s, bow, [[0, -0.02], [0, 0.1], [0.46, 0.1], [0.5, 0.16], [0.58, 0.16], [0.6, 0]], PALE, false)
    for (const e of [-1, 1]) { const u = c + e * (r + 0.22); s.box(u - 0.24, from - 0.2, -0.4, u + 0.24, from + 0.02, 0.18, SMOOTH, 'k'); bracket(s, u, from - 0.2, 0.34, 0.75, 0.22, PALE) }
    moulding(s, 0, l, [[0, deck - 0.3], [0.08, deck - 0.27], [0.12, deck - 0.14], [0, deck - 0.1]], PALE, 0, 0, '')
    // The gable: level at both ends, two hollows, a round crown.
    const bend = (x: number) => { const d = Math.abs(x - c) / (l / 2); return top - 1.2 + (d < 0.3 ? 1.25 + 0.42 * Math.sqrt(1 - (d / 0.3) ** 2) : d < 0.42 ? 1.25 : d < 0.72 ? 0.55 + 0.7 * (1 - Math.sin(((d - 0.42) / 0.3) * Math.PI * 0.5)) : 0.55) }, line = Array.from({ length: (small ? 12 : 32) + 1 }, (_, i): Spot => { const x = (l * i) / (small ? 12 : 32); return [x, bend(x)] })
    slab(s, [[0, top - 1.2], [l, top - 1.2], ...[...line].reverse()], -0.35, 0, RUBBLE); dragged(s, line, [[-0.05, 0], [-0.05, 0.1], [0.12, 0.14], [0.16, 0.14], [0.16, -0.45], [0, -0.45], [0, -0.35]], PALE, false)
    reveal(s, hole, 0, 0.25, SMOOTH); glazed(s, hole, -0.25, own(k, 91), 2, [0.5], 0.05, WOOD); framed(s, hole, 0, 0.2, 0.09, SMOOTH, 0.14); if (!small) framed(s, [hole[0] - 0.2, hole[1] + 0.2, hole[2], hole[3] + 0.2], 0, 0.1, 0.05, PALE); pediment(s, c, 8.42, 0.95, 0.72, 0.3, SMOOTH)
    if (k === 0) for (const e of [-1, 1]) curl(s, c + e * 0.62, 6.2, 0.42, 0.18, 0.16, 0, PALE)
  }
  // The vault between both arches, the roof behind the gables, both drawn from face to face on the map.
  const [N, F] = [CROSSING.near, CROSSING.far], face = ([a, b]: [Spot, Spot], u: number, v: number): P3 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = 0.5 + u / l; return [a[0] + (b[0] - a[0]) * t, FOOT + v, a[1] + (b[1] - a[1]) * t] }; s.stand(0, 0, 0)
  for (let i = 0; i < n; i++) { const p = (k: number): Spot => { const t = Math.PI - (Math.PI * k) / n; return [Math.cos(t) * r, from + Math.sin(t) * rise] }, [a, b] = [p(i), p(i + 1)]; s.flat([face(N, a[0], a[1]), face(N, b[0], b[1]), face(F, b[0], b[1]), face(F, a[0], a[1])], SHADED) }
  const at4 = (v: number): P3[] => [[N[0], v], [N[1], v], [F[1], v], [F[0], v]].map(([q, y]) => [(q as Spot)[0], FOOT + (y as number), (q as Spot)[1]]); s.flat(at4(top - 0.85).reverse(), PALE)
}

export function cisneros(s: Shape) { tower(s); wing(s); bridge(s); for (const [part, u, v] of LIGHTS) { before(s, (part ? SIDES : CORNERS)[0], FOOT); arm(s, u, v) } }
/** Where the lanterns are on the map, and how high over the sea. */
export const flames = () => LIGHTS.map(([part, u, v]) => { const w = (part ? SIDES : CORNERS)[0], c = Math.cos(w.turn), n = Math.sin(w.turn); return { x: w.left[0] + c * u - n, z: w.left[1] + n * u + c, y: FOOT + v + 0.4 } })
