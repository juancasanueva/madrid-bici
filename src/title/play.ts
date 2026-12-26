/** Goes on drawing the wall and does what the page tells it. */
import type { Mural } from './mural'

/** What the page tells the wall; whatever is left out stays as it is. */
export interface Word { size?: [wide: number, high: number, ratio: number]; still?: boolean; share?: number; ready?: boolean; pointer?: { x: number; y: number } | null; fall?: { x: number; y: number }; seen?: true }

/** The first word brings the canvas, and where the two pictures are. */
export interface First extends Word { canvas: OffscreenCanvas; painting: string; pieces: string; paced: boolean }
/** Pictures of the wall that may wait for the page. */
export const AHEAD = 2

/**
 * tell is told once: 'there' at the first tiles, 'fired' when the glaze shines, 'fallen' when nothing is left.
 * paced: it is told 'drawn' of every picture too, and the wall holds still until the page has `seen` them. WebKit keeps
 * each picture until the page takes it: while that builds the city they would pile up, gigabytes of them.
 */
export function play(mural: Mural, first: Word & { paced?: boolean }, tell: (word: 'there' | 'fired' | 'fallen' | 'drawn') => void) {
  const said = new Set<string>(), once = (word: 'there' | 'fired' | 'fallen') => { if (!said.has(word)) { said.add(word); tell(word) } }
  const next = self.requestAnimationFrame?.bind(self) ?? ((go: (t: number) => void) => setTimeout(() => go(performance.now()), 16))
  let still = false, before = 0, waiting = 0, halted = false
  const hear = (word: Word) => {
    if (word.still !== undefined) still = word.still
    if (word.size) mural.fit(...word.size, still)
    if (word.share !== undefined) mural.tiles.share = Math.max(mural.tiles.share, word.share)
    if (word.ready) { mural.tiles.share = 1; mural.tiles.ready = true }
    if (word.pointer !== undefined) mural.tiles.pointer = word.pointer
    if (word.fall) mural.tiles.fall(word.fall.x, word.fall.y)
    if (word.seen) {
      waiting--
      if (halted) { halted = false; next(go) }
    }
  }
  const go = (now: number) => {
    mural.draw(before ? Math.min((now - before) / 1000, 0.05) : 0)
    before = now
    if (mural.tiles.poses.some((p) => p.shown > 0)) once('there')
    if (mural.tiles.fired) once('fired')
    if (mural.tiles.empty) { once('fallen'); return }
    if (first.paced) { waiting++; tell('drawn') }
    if (waiting < AHEAD) next(go)
    else halted = true
  }
  hear(first)
  next(go)
  return hear
}
