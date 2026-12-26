/** Goes on drawing the wall and does what the page tells it. */
import type { Mural } from './mural'

/** What the page tells the wall; whatever is left out stays as it is. */
export interface Word { size?: [wide: number, high: number, ratio: number]; still?: boolean; share?: number; ready?: boolean; pointer?: { x: number; y: number } | null; fall?: { x: number; y: number } }

/** The first word brings the canvas, and where the two pictures are. */
export interface First extends Word { canvas: OffscreenCanvas; painting: string; pieces: string }

/** tell is told once: 'there' at the first tiles, 'fired' when the glaze shines, 'fallen' when nothing is left. */
export function play(mural: Mural, first: Word, tell: (word: 'there' | 'fired' | 'fallen') => void) {
  const said = new Set<string>(), once = (word: 'there' | 'fired' | 'fallen') => { if (!said.has(word)) { said.add(word); tell(word) } }
  const next = self.requestAnimationFrame?.bind(self) ?? ((go: (t: number) => void) => setTimeout(() => go(performance.now()), 16))
  let still = false, before = 0
  const hear = (word: Word) => {
    if (word.still !== undefined) still = word.still
    if (word.size) mural.fit(...word.size, still)
    if (word.share !== undefined) mural.tiles.share = Math.max(mural.tiles.share, word.share)
    if (word.ready) { mural.tiles.share = 1; mural.tiles.ready = true }
    if (word.pointer !== undefined) mural.tiles.pointer = word.pointer
    if (word.fall) mural.tiles.fall(word.fall.x, word.fall.y)
  }
  const go = (now: number) => {
    mural.draw(before ? Math.min((now - before) / 1000, 0.05) : 0)
    before = now
    if (mural.tiles.poses.some((p) => p.shown > 0)) once('there')
    if (mural.tiles.fired) once('fired')
    if (mural.tiles.empty) { once('fallen'); return }
    next(go)
  }
  hear(first)
  next(go)
  return hear
}
