/** The cube of red brick over the old cloister of San Jerónimo, 2007: a row of tall windows under a slab, doors of bronze below, a grid of steel at the corner towards the church; the low house before it with a terrace on its roof. */
import { small } from '../../core/small'
import { own } from '../espana/houses/plan'
import { grid, lid } from '../espana/mould'
import { glazed, plain, reveal } from '../oriente/opera/plan'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { band, facing, pierced, window_, type Block, type Opening } from './gothic'
import { ANNEX, CUBE } from './places'

const BRICK = paint([0.31, 0.088, 0.045], 'brick', { rough: 0.86 }), SHADE = paint([0.2, 0.06, 0.034], 'brick', { rough: 0.9, shade: 0.35 }), CONCRETE = paint([0.5, 0.49, 0.46], 'stone', { rough: 0.82 }), PALE = paint([0.58, 0.56, 0.52], 'stone', { rough: 0.8 }), CREAM = paint([0.6, 0.47, 0.32], 'plain', { rough: 0.88 })
const STEEL = paint([0.16, 0.17, 0.17], 'plain', { rough: 0.45, metal: 0.25 }), BRONZE = paint([0.03, 0.026, 0.02], 'plain', { rough: 0.6, metal: 0.2 }), LEAFY = paint([0.062, 0.056, 0.04], 'plain', { rough: 0.95, shade: 0.15 }), ZINC = paint([0.13, 0.135, 0.14], 'plain', { rough: 0.55, metal: 0.25 }), GRAVEL = paint([0.33, 0.31, 0.28], 'plain', { rough: 0.95 })
/** How far its walls go down on the side of the street; from here on they are brick; the edge of the roof. */
const DEEP = -2, BASE = 5.1, EDGE = 18.9, ROOF = 18.62
const BODY: Block = { x0: CUBE.west, z0: CUBE.north + 0.3, x1: CUBE.east, z1: CUBE.south }
/** Along the western front, measured on the map: the row of windows, from and to, how many; the slab over them; the doors; the low window; the grid at the corner. */
const ROW = { from: 434.2, to: 459.8, many: 11, foot: 9.5, head: 15.4 }, SLAB = 15.85, DOORS = [447.6, 456], LOW = [450.7, 453, 5.5, 7], GRID = { to: 431.6, foot: 10.4, head: 18.3, out: 0.55 }

function west(s: Shape) {
  const long = facing(s, BODY, 'w'), at = (z: number) => z - BODY.z0, { from, to, many, foot, head } = ROW, deep = 0.75, d = (to - from) / many
  const doors = [at(DOORS[0]), at(DOORS[1]), -0.4, 5.05], low = [at(LOW[0]), at(LOW[1]), LOW[2], LOW[3]], row = [at(from), at(to), foot, head], peep = [at(432.4), at(433.6), 16.6, 17.8]
  plain(s, 0, long, DEEP, BASE, [doors], CONCRETE); plain(s, 0, long, BASE, EDGE, [low, row, peep], BRICK)
  reveal(s, row, 0, deep, SHADE); reveal(s, low, 0, 0.3, STEEL); glazed(s, low, -0.3, own(61, 0), 1, [], 0.06, STEEL); reveal(s, peep, 0, 0.3, SHADE); glazed(s, peep, -0.3, own(61, 1), 1, [], 0.05, STEEL)
  for (let i = 0; i < many; i++) {
    const a = at(from) + d * i, b = a + d, k = 0.31, hole = [a + (i ? k : 0.1), b - (i + 1 < many ? k : 0.1), foot, head]
    if (i) s.box(a - k, foot, -deep, a + k, head, -0.12, BRICK, 'ktb')
    glazed(s, hole, -deep + 0.05, own(62, i), 1, [], 0.07, STEEL)
    // Blinds of thin steel before the glass.
    const n = small ? 4 : 11; for (let j = 1; j < n; j++) { const v = foot + ((head - foot) * j) / n; s.box(hole[0], v - 0.025, -deep + 0.2, hole[1], v + 0.025, -deep + 0.34, STEEL, 'klrb') }
  }
  s.box(at(433.6), SLAB - 0.12, -0.02, at(460.4), SLAB + 0.1, 0.95, PALE, 'k')
  // The doors: leaves of bronze over and over, in tall panels.
  s.flat([[doors[0], doors[2], -0.5], [doors[1], doors[2], -0.5], [doors[1], doors[3], -0.5], [doors[0], doors[3], -0.5]], BRONZE); reveal(s, doors, 0, 0.5, CONCRETE)
  const panels = 6, wide = (doors[1] - doors[0]) / panels, cols = small ? 14 : 44, rows = small ? 8 : 26
  // Every place of the cast lies as deep as chance will have it, as ivy does on a wall.
  grid(s, Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, i): P3 => [doors[0] + ((doors[1] - doors[0]) * i) / cols, doors[3] - ((doors[3] - doors[2]) * j) / rows, -0.49 + (own(67 + j, i) * 0.6 + own(167 + (j >> 1), i >> 1) * 0.4) * 0.11])), LEAFY)
  for (let i = 0; i <= panels; i++) s.box(doors[0] + wide * i - 0.035, doors[2], -0.5, doors[0] + wide * i + 0.035, doors[3], -0.26, BRONZE, 'ktb')
  // A grid of steel before dark glass, round the corner.
  for (const side of ['w', 'n'] as const) {
    const all = facing(s, BODY, side), [a, b] = side === 'w' ? [-GRID.out, at(GRID.to)] : [all - 6, all + GRID.out], w = GRID.out, cols = Math.round((b - a) / 1.35), lines = small ? 6 : 13
    glazed(s, [a, b, GRID.foot, GRID.head], w - 0.12, own(63, side === 'w' ? 0 : 1), cols, [], 0.05, STEEL)
    for (let j = 0; j <= lines; j++) { const v = GRID.foot + ((GRID.head - GRID.foot) * j) / lines; s.box(a, v - 0.04, w - 0.12, b, v + 0.04, w + 0.06, STEEL, 'k') } for (let i = 0; i <= cols; i++) { const u = a + ((b - a) * i) / cols; s.box(u - 0.04, GRID.foot, w - 0.1, u + 0.04, GRID.head, w + 0.08, STEEL, 'k') }
    const end = side === 'w' ? b : a; s.flat(side === 'w' ? [[end, GRID.foot, w], [end, GRID.foot, 0], [end, GRID.head, 0], [end, GRID.head, w]] : [[end, GRID.foot, 0], [end, GRID.foot, w], [end, GRID.head, w], [end, GRID.head, 0]], STEEL)
    s.flat([[a, GRID.foot, 0], [b, GRID.foot, 0], [b, GRID.foot, w], [a, GRID.foot, w]], STEEL).flat([[a, GRID.head, w], [b, GRID.head, w], [b, GRID.head, 0], [a, GRID.head, 0]], STEEL)
  }
}
/** The other sides: bare brick with a few windows. */
function others(s: Shape) {
  for (const side of ['s', 'e', 'n'] as const) {
    const long = facing(s, BODY, side), holes = side === 'n' ? [] : Array.from({ length: side === 's' ? 5 : 4 }, (_, i) => { const c = long * (0.12 + i * 0.19); return [c - 0.7, c + 0.7, i % 2 ? 12.4 : 8.6, i % 2 ? 15.4 : 11.2] })
    plain(s, 0, long, DEEP, BASE, [], side === 's' ? CONCRETE : BRICK); plain(s, 0, long, BASE, EDGE, holes, BRICK)
    holes.forEach((h, i) => { reveal(s, h, 0, 0.4, SHADE); glazed(s, h, -0.4, own(side === 's' ? 64 : 65, i), 1, [0.5], 0.05, STEEL) })
  }
}
function roof(s: Shape) {
  s.stand(0, 0, 0); const { x0, z0, x1, z1 } = BODY, k = 0.45, on = (x: number, y: number, z: number): P3 => [x, y, z]
  s.flat([on(x0, ROOF, z1), on(x1, ROOF, z1), on(x1, ROOF, z0), on(x0, ROOF, z0)], GRAVEL)
  s.box(x0, ROOF - 0.1, z0, x0 + k, EDGE, z1, PALE, 'lb').box(x1 - k, ROOF - 0.1, z0, x1, EDGE, z1, PALE, 'rb').box(x0 + k, ROOF - 0.1, z0, x1 - k, EDGE, z0 + k, PALE, 'klrb').box(x0 + k, ROOF - 0.1, z1 - k, x1 - k, EDGE, z1, PALE, 'flrb')
  // The light well of the old cloister under its hood of zinc.
  const [a, b, c, d] = [960, 984, 430, 456], low = ROOF + 0.9, high = ROOF + 2.3, m = 5
  s.box(a, ROOF, c, b, low, d, ZINC, 'tb').flat([on(a, low, d), on(b, low, d), on(b - m, high, d - m), on(a + m, high, d - m)], ZINC).flat([on(b, low, c), on(a, low, c), on(a + m, high, c + m), on(b - m, high, c + m)], ZINC).flat([on(a, low, c), on(a, low, d), on(a + m, high, d - m), on(a + m, high, c + m)], ZINC).flat([on(b, low, d), on(b, low, c), on(b - m, high, c + m), on(b - m, high, d - m)], ZINC).flat([on(a + m, high, d - m), on(b - m, high, d - m), on(b - m, high, c + m), on(a + m, high, c + m)], ZINC)
  if (!small) for (let x = a + m; x <= b - m; x += 1.4) s.bar([x, low + 0.03, d], [x, high + 0.03, d - m], 0.06, 0.06, STEEL).bar([x, low + 0.03, c], [x, high + 0.03, c + m], 0.06, 0.06, STEEL)
}
/** The low house before it: brick with a coping of pale stone, a terrace on top. */
const OUTLINE: Spot[] = [[ANNEX.west, ANNEX.bend], [ANNEX.inner, ANNEX.bend], [ANNEX.inner, ANNEX.south], [CUBE.west + 0.6, ANNEX.south], [CUBE.west + 0.6, CUBE.north], [ANNEX.west, CUBE.north]]
function annex(s: Shape) {
  const { top } = ANNEX
  OUTLINE.forEach((p, i) => {
    const q = OUTLINE[(i + 1) % OUTLINE.length], long = Math.hypot(q[0] - p[0], q[1] - p[1])
    s.stand(p[0], 0, p[1], Math.atan2(q[1] - p[1], q[0] - p[0])); if (i === 3) return
    s.flat([[0, DEEP, 0], [long, DEEP, 0], [long, top - 0.3, 0], [0, top - 0.3, 0]], BRICK).box(-0.05, top - 0.3, -0.4, long + 0.05, top, 0.05, PALE, 'b')
  })
  s.stand(0, 0, 0); lid(s, OUTLINE, top - 0.42, GRAVEL)
  // A way in, in the wall that lies back.
  s.stand(ANNEX.inner, 0, ANNEX.bend, Math.PI / 2).box(1.4, 0.6, 0, 3.4, 3.7, 0.04, STEEL, 'kb').box(1.55, 0.6, 0.04, 2.36, 3.55, 0.07, BRONZE, 'kb').box(2.44, 0.6, 0.04, 3.25, 3.55, 0.07, BRONZE, 'kb')
}
/** A cream wall with a round window closes the way between the church and the cube, a hood of zinc over it. */
const LINK: Block = { x0: 970, z0: 419.35, x1: 987, z1: CUBE.north + 0.4 }
function link(s: Shape) {
  const long = facing(s, LINK, 'w'), c = long / 2, high: Opening = { c, foot: 10.2, from: 10.9, r: 1.45, rise: 1.45 }, low: Opening = { c, foot: 5.6, from: 6.7, r: 1.3, rise: 1.3 }
  pierced(s, 0, long, 3.8, 9.4, [low], CREAM, 0.4, CREAM); pierced(s, 0, long, 9.4, 14.4, [high], CREAM, 0.4, CREAM)
  for (const [h, seed] of [[high, 0], [low, 1]] as const) { window_(s, h, -0.35, own(66, seed), STEEL, true, 1); band(s, h, 0.2, 0.05, PALE) }
  s.box(0, 14.4, -0.3, long, 16, -0.2, ZINC, 'kb'); s.stand(0, 0, 0)
  const flat = (y: number, x0: number, what: Paint) => s.flat([[x0, y, LINK.z1], [LINK.x1, y, LINK.z1], [LINK.x1, y, LINK.z0], [x0, y, LINK.z0]], what); flat(14.4, LINK.x0, PALE); flat(16, LINK.x0 + 0.2, ZINC)
  s.flat([[LINK.x1, 3.8, LINK.z1], [LINK.x1, 3.8, LINK.z0], [LINK.x1, 16, LINK.z0], [LINK.x1, 16, LINK.z1]], CREAM)
}

export const cube: Thing = {
  name: 'cube over the cloister of San Jerónimo', holes: [], room: [], lamps: [],
  posts: fence([[ANNEX.west + 0.6, CUBE.north], [ANNEX.west + 0.6, ANNEX.bend], [ANNEX.inner + 0.4, ANNEX.bend + 0.2], [ANNEX.inner + 0.4, ANNEX.south]], 0.4),
  build(s) { west(s); others(s); roof(s); annex(s); link(s); s.stand(0, 0, 0) },
}
