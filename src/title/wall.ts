/** Where everything lies on the wall of tiles, for a window of any shape. No drawing in here. */
import sheet from './pieces.json'
import type { Pane } from './spot'

/** What the painting shows of the picture plane one metre before the eye. */
export const PAINTED = { left: -1.45, right: 1.45, foot: -0.65, top: 1.1 }
/** How high the statue on the dome reaches there, and how far to either side. */
const STATUE = { top: 0.69, wing: 0.06 }

export interface Box { x: number; y: number; w: number; h: number }
/** x, y: the middle of the tile. corner and band: pieces of the frame, turned by so many quarters. */
export interface Tile extends Box { kind: 'field' | 'band' | 'corner'; turn: number }
/** The piece of the sheet with its soft rim, and in it what one takes for the thing itself. */
export interface Piece extends Box { name: 'mad' | 'rid' | 'bici' | 'plate'; ink: Box }
/** All in points of the window, from its upper left corner. */
export interface Wall { wide: number; high: number; tile: number; rim: number; tiles: Tile[]; pane: Pane; pieces: Piece[]; write: Box }

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

/** Which part of the painting a window shows: as much as the eye of the rider sees, the tower in the middle. */
export function pane(aspect: number): Pane {
  const wide = PAINTED.right - PAINTED.left, most = PAINTED.top - PAINTED.foot
  const high = Math.min(Math.max(1.349, 0.78 / aspect), wide / aspect, most)
  const top = Math.max(aspect < 1.2 ? 1.06 : 0.95, PAINTED.foot + high)
  return { x: 0, y: top - high / 2, high }
}

export function arrange(wide: number, high: number): Wall {
  const tile = clamp(Math.sqrt((wide * high) / 170), 54, 150), rim = tile / 2, view = pane(wide / high), s = high / view.high
  const cols = Math.max(1, Math.round((wide - rim * 2) / tile)), rows = Math.max(1, Math.round((high - rim * 2) / tile)), w = (wide - rim * 2) / cols, h = (high - rim * 2) / rows
  const tiles: Tile[] = []
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) tiles.push({ kind: 'field', turn: 0, x: rim + (c + 0.5) * w, y: rim + (r + 0.5) * h, w, h })
  for (let c = 0; c < cols; c++) for (const foot of [0, 1]) tiles.push({ kind: 'band', turn: foot * 2, x: rim + (c + 0.5) * w, y: foot ? high - rim / 2 : rim / 2, w, h: rim })
  for (let r = 0; r < rows; r++) for (const right of [0, 1]) tiles.push({ kind: 'band', turn: right ? 1 : 3, x: right ? wide - rim / 2 : rim / 2, y: rim + (r + 0.5) * h, w: rim, h })
  for (const x of [0, 1]) for (const y of [0, 1]) tiles.push({ kind: 'corner', turn: 0, x: x ? wide - rim / 2 : rim / 2, y: y ? high - rim / 2 : rim / 2, w: rim, h: rim })

  // From here on in metres of the picture plane, upwards from the horizon.
  const pieces: Piece[] = [], half = wide / 2 / s - rim / s - 0.03, ceiling = view.y + view.high / 2 - rim / s - 0.02
  const long = (name: 'mad' | 'rid' | 'bici') => sheet[name].long / sheet[name].cap
  // Swashes reach a fifth of the height of a capital over it, and as far below the line.
  const UP = 1.2, DOWN = 0.2
  /** Puts a word with its left end at x and its foot at y, capitals `cap` high. */
  const word = (name: 'mad' | 'rid' | 'bici', x: number, y: number, cap: number) => {
    const p = sheet[name], k = (cap * s) / p.cap, left = wide / 2 + (x - view.x) * s, foot = high / 2 - (y - view.y) * s
    pieces.push({ name, x: left - p.side * k, y: foot - p.foot * k, w: p.w * k, h: p.h * k, ink: { x: left, y: foot - UP * cap * s, w: p.long * k, h: (UP + DOWN) * cap * s } })
  }
  if (half > 0.68) {
    // One half of the name on either side of the statue.
    const free = STATUE.wing + 0.035, cap = Math.min(0.235, (half - free) / long('mad'), (ceiling - 0.3) / 2.4), foot = ceiling - UP * cap
    word('mad', -free - long('mad') * cap, foot, cap)
    word('rid', free, foot, cap)
    const small = cap * 0.5
    word('bici', free + long('rid') * cap - long('bici') * small, foot - DOWN * cap - 0.012 - UP * small, small)
  } else {
    // The name in one line over the statue.
    const gap = 0.3, room = ceiling - STATUE.top - 0.01, cap = Math.min(0.2, (half * 2) / (long('mad') + long('rid') + gap), room / (UP + DOWN))
    const left = (-(long('mad') + long('rid') + gap) * cap) / 2, foot = STATUE.top + 0.01 + DOWN * cap + (room - (UP + DOWN) * cap) * 0.45
    word('mad', left, foot, cap)
    word('rid', left + (long('mad') + gap) * cap, foot, cap)
    const small = Math.min(cap * 0.62, (half - STATUE.wing - 0.02) / long('bici'))
    word('bici', -left - long('bici') * small, foot - DOWN * cap - 0.008 - UP * small, small)
  }
  const across = Math.min(clamp(wide * 0.3, 262, 480), wide - rim * 2 - 12), tall = (across * sheet.plate.h) / sheet.plate.w
  const plate = { x: (wide - across) / 2, y: high - rim - tall - Math.max(6, high * 0.02), w: across, h: tall }
  pieces.push({ name: 'plate', ...plate, ink: plate })
  return { wide, high, tile, rim, tiles, pane: view, pieces, write: { x: plate.x + across * 0.225, y: plate.y + tall * 0.25, w: across * 0.55, h: tall * 0.5 } }
}
