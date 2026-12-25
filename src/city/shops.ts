/** How each shop dresses its front: what the front is made of, which kind of sign it has, the colours of both. */
import type { dice } from '../core/dice'
import type { Way } from './layout'
import { drawingOf, LINES, LONG, SIGNS_A_TRADE, wordOf } from './signs'

/** What stands round the panes: the wall of the house, painted wood, sawn stone, polished marble, sheet metal, painted tiles. */
export const FRONT = { plain: 0, wood: 1, stone: 2, marble: 3, metal: 4, tiles: 5 }
/**
 * Signs. painted: brush on a board; raised: solid letters before it; lit: letters with lamps inside; halo: dark letters
 * lit from behind; box: a box of light; glass: gold leaf behind black glass; enamel: a glazed plate; brass: metal on
 * marble; neon: bent tubes.
 */
export const KIND = { painted: 0, raised: 1, lit: 2, halo: 3, box: 4, glass: 5, enamel: 6, brass: 7, neon: 8 }
/** Signs that hang out over the pavement: none, a disc, a square box, a tall one with a word on it. */
export const BLADE = { none: 0, disc: 1, square: 2, tall: 3 }
/** Which pictures of tools/assets/rooms.py go with each trade; those from HOMES on are for the floors above. */
export const ROOMS = [[0, 1, 2, 3], [0, 4, 6, 5], [8, 9, 10, 11], [12, 13, 14], [15], [5, 6, 2], [17], [18, 19], [9, 10, 11, 14, 16]]
export const HOMES = 20
const BANK = 6, HOTEL = 7, CHEMIST = 4

type RGB = [number, number, number]
export interface Shop {
  trade: number; line: number; room: number; front: number; kind: number; blade: number
  colour: RGB; board: RGB; ink: RGB
  /** Height of the letters, metres. */
  size: number
  /** Light of the sign's own, 0 to 1. */
  glow: number
  /** How far the iron shutter is down, 0 to 1. */
  down: number
  /** Little lamps on bent arms over the board. */
  lamps: boolean
  wide: number; high: number; seed: number
}

const rgb = (hex: number): RGB => [16, 8, 0].map((s) => (((hex >> s) & 255) / 255) ** 2.2) as RGB
const grey = (c: RGB) => c[0] * 0.21 + c[1] * 0.72 + c[2] * 0.07
const apart = (a: RGB, b: RGB) => { const [x, y] = [grey(a) + 0.02, grey(b) + 0.02]; return Math.max(x, y) / Math.min(x, y) }

const PAINTS = [0x1f3b2c, 0x5a1a1c, 0x1d2c44, 0x26221f, 0x6b4427, 0x7a2f1f, 0x2d4a4f, 0xe0d6bf, 0x8a9a86, 0x3b2a4a, 0x9c7a3a, 0x16181a]
const LIMES = [0xcfc4ae, 0xb9ac95, 0xa89a86, 0xd8d0c0], MARBLES = [0x2b2a2c, 0x1f2a26, 0x4a2622, 0xcfc6b4, 0x8d8a86], METALS = [0x26282a, 0x3b3d3f, 0xa9acad, 0x4a3a2c, 0x1d2a36, 0xe4e3de, 0x702019], TILES = [0xe9e4d6, 0xd9e0dc, 0x2f5a78, 0x3f6b52]
const LIGHT = [0xf2ead6, 0xf5f3ee, 0xe8c56a], DARK = [0x1b1a1a, 0x4a1512, 0x14263f, 0x123322], BRIGHT = [0xd8231f, 0x1d5fae, 0xe8a317, 0xf4f1ea, 0xe0569a, 0x188a6a, 0xf07a1c]
const GOLD = rgb(0xd9ab5a), GREEN = rgb(0x18a558)

type Dice = ReturnType<typeof dice>
/** One of the numbers, each as likely as its weight. */
function weigh(r: Dice, all: Record<number, number>): number {
  const list = Object.entries(all), sum = list.reduce((s, [, w]) => s + w, 0)
  let at = r.next() * sum
  for (const [k, w] of list) if ((at -= w) < 0) return Number(k)
  return Number(list[0][0])
}
const { painted, raised, lit, halo, box, glass, enamel, brass, neon } = KIND
/** Which signs suit which fronts. */
const SUIT: Record<number, Record<number, number>> = {
  [FRONT.plain]: { [box]: 2.4, [lit]: 2, [raised]: 2, [enamel]: 1.5, [painted]: 1, [halo]: 0.7 },
  [FRONT.wood]: { [painted]: 4, [glass]: 3, [raised]: 1.5, [enamel]: 1 },
  [FRONT.stone]: { [halo]: 2, [raised]: 3, [brass]: 1.5, [lit]: 1.2 },
  [FRONT.marble]: { [brass]: 4, [halo]: 2, [raised]: 1, [glass]: 1 },
  [FRONT.metal]: { [lit]: 3, [box]: 1.6, [halo]: 2.2, [raised]: 1.4 },
  [FRONT.tiles]: { [enamel]: 3, [painted]: 2, [raised]: 1.4 },
}

/** wide, high: the board, metres. way: how the house was built, 'none' for the old ones. */
export function designShop(r: Dice, trade: number, wide: number, high: number, way: Way): Shop {
  const pick = Math.floor(r.next() * SIGNS_A_TRADE) % SIGNS_A_TRADE, line = trade * SIGNS_A_TRADE + pick, [name, face] = LINES[line]
  const old = way === 'none', eats = trade < 2, chemist = name === 'Farmacia'
  const front = old ? weigh(r, { [FRONT.wood]: trade === BANK ? 0.5 : 4, [FRONT.stone]: 1.8, [FRONT.marble]: 1.2, [FRONT.metal]: 1.3, [FRONT.tiles]: eats ? 2 : 0.15, [FRONT.plain]: 1.8 })
    : weigh(r, { [FRONT.metal]: 3.5, [FRONT.stone]: 2.2, [FRONT.marble]: 1.8, [FRONT.plain]: 2, [FRONT.wood]: 0.4 })
  const kind = chemist ? r.pick([lit, box, box, halo]) : face === 'script' && r.chance(0.62) ? neon : trade === BANK && r.chance(0.6) ? r.pick([lit, box, halo]) : weigh(r, SUIT[front])
  const colour = rgb(r.pick([[0xb9ac95], PAINTS, LIMES, MARBLES, METALS, TILES][front]))
  let board = colour, ink = rgb(r.pick(LIGHT)), glow = 0
  if (kind === painted) { if (r.chance(0.35)) board = rgb(r.pick(PAINTS)); if (r.chance(0.4)) ink = GOLD }
  else if (kind === raised) { if (front === FRONT.plain || r.chance(0.3)) board = rgb(r.pick(METALS)); ink = r.chance(0.3) ? GOLD : r.chance(0.5) ? rgb(r.pick(BRIGHT)) : rgb(r.pick(LIGHT)) }
  else if (kind === lit) { if (front !== FRONT.metal || r.chance(0.4)) board = rgb(r.pick([0x1b1c1e, 0x2a2d30, 0x20303a, 0x3a1c1a])); ink = rgb(r.pick(BRIGHT)); glow = 1 }
  else if (kind === halo) { if (front === FRONT.plain) board = rgb(r.pick([0x3b3d3f, 0x6a6660, 0x4a3a2c])); ink = rgb(0x222325); glow = 1; if (apart(ink, board) < 2.6) ink = rgb(0xd9d7d0) }
  else if (kind === box) { board = rgb(r.pick(BRIGHT)); ink = rgb(0xf6f4ee); glow = 1 }
  else if (kind === glass) { board = rgb(r.pick([0x0d0d0f, 0x0d0d0f, 0x10241c, 0x2a0d10])); ink = GOLD }
  else if (kind === enamel) { board = rgb(r.pick([0xece8dc, 0x1c3f86, 0x1c3f86, 0x7a1a18, 0xe3b23a])); ink = rgb(0xf1eee4) }
  else if (kind === brass) { if (front !== FRONT.marble) board = rgb(r.pick(MARBLES)); ink = grey(board) > 0.16 ? rgb(0x3a2716) : GOLD }
  else { board = rgb(r.pick([0x16171a, 0x241a1a, 0x18222a])); ink = rgb(r.pick([0xff5a6e, 0xff8a3a, 0x7fd0ff, 0xfff0d0, 0xff4fa0])); glow = 1 }
  if (chemist) { if (kind === box) { board = GREEN; ink = rgb(0xffffff) } else { board = rgb(kind === lit ? 0x16201b : 0xe4e3de); ink = kind === lit ? GREEN : rgb(0x0c6a38) } }
  // Whatever else, the name can be read.
  if (apart(ink, board) < 2.6) ink = rgb(grey(board) > 0.18 ? r.pick(DARK) : 0xf5f3ee)
  if (apart(ink, board) < 2.6) ink = rgb(grey(board) > 0.18 ? 0x101010 : 0xffffff)
  const fill = kind === enamel || kind === box ? 0.56 : kind === painted || kind === glass ? 0.62 : 0.68
  const hangs = trade === CHEMIST ? 0 : trade === HOTEL ? 0.75 : old ? 0.42 : 0.28
  return {
    trade, line, front, kind, colour, board, ink, glow, wide, high, seed: r.next(),
    room: r.pick(ROOMS[trade]), size: Math.min(high * fill, (wide - 0.3) / LONG[line]),
    blade: !r.chance(hangs) ? BLADE.none : trade === HOTEL || (trade < 8 && r.chance(0.12)) ? BLADE.tall : r.chance(0.5) ? BLADE.disc : BLADE.square,
    down: trade === BANK || trade === HOTEL || chemist ? 0 : r.chance(0.07) ? 1 : r.chance(0.07) ? r.range(0.25, 0.6) : 0,
    lamps: (kind === painted || kind === raised || kind === enamel) && r.chance(old ? 0.5 : 0.2),
  }
}

/** The line of the sheet with the word for a tall sign. */
export const bladeWord = (s: Shop) => { const name = LINES[s.line][0]; return wordOf(name.startsWith('Hostal') ? 9 : name.startsWith('Café') ? 10 : s.trade) }
/** Groups of four numbers a shop takes in the table of the shaders. */
export const SHOP = 5
export const shopRow = (s: Shop) => { const word = bladeWord(s); return [s.line, LONG[s.line], s.kind, s.room, ...s.colour, s.front, ...s.board, s.size, ...s.ink, s.glow, s.high, word + LONG[word] / 32, s.seed, drawingOf(s.line)] }
