/** The stick of phones and tablets: it lies on the left from the start, comes under the thumb, and says what to do until somebody has ridden. */
import { make } from './make'

/** Half its width, and how far its knob goes, in points; see .stick. */
const HALF = 62, REACH = 42
/** Metres after which one knows how to ride. */
const KNOWN = 5

export class Stick {
  private readonly stick: HTMLElement
  private readonly knob: HTMLElement
  private readonly words: HTMLElement
  private ridden = 0

  constructor(into: HTMLElement) {
    this.stick = make('div', 'stick', into)
    this.knob = make('i', '', this.stick)
    this.words = make('span', '', this.stick, 'Hold to pedal')
  }

  follow(x: number, y: number, dx: number, dy: number, on: boolean) {
    this.stick.classList.toggle('on', on)
    // Without a place of its own it lies where the style sheet puts it.
    this.stick.style.inset = on ? `${y - HALF}px auto auto ${x - HALF}px` : ''
    this.knob.style.transform = on ? `translate(${dx * REACH}px, ${dy * REACH}px)` : ''
  }

  ride(metres: number) {
    if (this.ridden >= KNOWN) return
    this.ridden += Math.max(metres, 0)
    if (this.ridden >= KNOWN) this.words.remove()
  }
}
