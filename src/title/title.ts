/** The title page: tells how far the city has come, and waits until somebody wants to ride. */
import { small } from '../core/small'
import { Cover } from '../ui/cover'
import type { First, Word } from './play'
import { arrange } from './wall'

/** Links to a place, a view or a ride go straight there. */
const STRAIGHT = ['view', 'ride', 'on', 'at', 'fly', 'demo']
export const straight = (query: URLSearchParams) => STRAIGHT.some((name) => query.has(name))
/** Keys that start the ride. */
const START = ['Enter', 'NumpadEnter', 'Space']
/** Milliseconds a tile stays open after a tap. */
const LOOK = 1600
/** Which share of the wall is up once the files are there, and once each of these begins. */
const FILES = 0.84, STAGES = { lamps: 0.88, light: 0.91, streets: 0.95 }

const find = <T extends HTMLElement>(id: string) => document.getElementById(id) as T

export class Title {
  private readonly page = find('cover')
  private readonly plate = find('plate')
  private readonly button = find<HTMLButtonElement>('go')
  private readonly cover = new Cover(find('line'))
  private readonly still = matchMedia('(prefers-reduced-motion: reduce)').matches
  private readonly wall: Worker | null
  private lost = false
  private shut: ReturnType<typeof setTimeout> | undefined
  private press: ((e: KeyboardEvent) => void) | null = null
  /** What lies behind the wall is not to be reached with the keyboard. */
  private readonly behind = [find('ui'), find('view')]

  constructor(private readonly direct: boolean) {
    this.page.classList.toggle('still', this.still)
    for (const it of this.behind) it.inert = true
    this.told('Loading the city')
    this.wall = this.hang()
    this.lay()
    addEventListener('resize', this.lay)
    this.page.addEventListener('pointermove', this.point)
    this.page.addEventListener('pointerdown', this.point)
    this.page.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') this.leave() })
    this.page.addEventListener('pointercancel', this.leave)
    // After a tap the little door stays open for a look.
    this.page.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') this.shut = setTimeout(this.leave, LOOK) })
    this.page.addEventListener('contextmenu', (e) => e.preventDefault())
  }

  /** Gives the canvas to a worker; where that cannot be, the painting hangs there without tiles. */
  private hang() {
    const canvas = find<HTMLCanvasElement>('tiles')
    try {
      const wall = new Worker(new URL('./mural-worker.ts', import.meta.url), { type: 'module' }), given = canvas.transferControlToOffscreen()
      const flat = () => this.page.classList.add('flat')
      wall.onerror = flat
      wall.onmessage = ({ data }) => { if (data === 'drawn') this.tell({ seen: true }); if (data === 'flat') flat(); if (data === 'there') { performance.mark('the wall is there'); this.page.classList.add('there') } if (data === 'fallen') this.end() }
      const file = (name: string) => new URL(`title/${name}.avif`, document.baseURI).href
      wall.postMessage({ canvas: given, painting: file('painting'), pieces: file('pieces'), size: this.size(), still: this.still, share: 0.2, paced: navigator.vendor?.startsWith('Apple') ?? false } satisfies First, [given])
      return wall
    } catch (error) {
      console.warn('The wall of tiles is missing:', error)
      this.page.classList.add('flat')
      return null
    }
  }
  private size(): [number, number, number] { return [innerWidth, innerHeight, Math.min(devicePixelRatio, small ? 1.5 : 2)] }
  private tell(word: Word) { this.wall?.postMessage(word) }
  private told(what: string) { find('told').textContent = what }
  private readonly lay = () => {
    const { write } = arrange(innerWidth, innerHeight), { style } = this.plate
    style.left = `${write.x}px`; style.top = `${write.y}px`; style.width = `${write.w}px`; style.height = `${write.h}px`
    style.setProperty('--tall', `${write.h}px`)
    this.tell({ size: this.size() })
  }
  private readonly point = (e: PointerEvent) => { clearTimeout(this.shut); this.tell({ pointer: { x: e.clientX, y: e.clientY } }) }
  private readonly leave = () => this.tell({ pointer: null })

  /** What is being done, and how it is told. */
  say(stage: keyof typeof STAGES, what: string) {
    this.cover.say(what)
    this.tell({ share: STAGES[stage] })
  }
  /** Which share of the files has come. */
  fetched(share: number) {
    this.cover.say(`fetching the city ${Math.round(share * 100)}%`)
    this.tell({ share: 0.2 + (FILES - 0.2) * share })
  }
  fail(error: unknown) {
    this.lost = true
    this.cover.fail(error)
    this.page.classList.add('wrong')
    this.told(find('line').textContent ?? '')
    this.tell({ share: 1 })
  }

  /** The city is there. Resolves when somebody wants to ride, with where the window was touched, or at once where nobody is asked. */
  async ready(): Promise<{ x: number; y: number } | null> {
    performance.mark('the city is ready')
    document.documentElement.dataset.city = 'ready'
    if (this.direct || this.lost) { this.page.classList.add('off'); this.end(); return null }
    // From here on one sees the city through every hole in the wall.
    this.page.classList.add('open')
    this.tell({ ready: true })
    // The glow of the kiln has passed the cartouche by then.
    await new Promise((go) => setTimeout(go, this.still ? 0 : 700))
    find('line').hidden = true
    this.button.hidden = false
    this.told('Ready to ride')
    this.button.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
    const at = await new Promise<{ x: number; y: number }>((go) => {
      const middle = () => { const b = this.button.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 } }
      this.button.onclick = (e) => go(e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : middle())
      this.press = (e) => {
        // The game hears nothing yet but the hour and the sound.
        if (e.code !== 'KeyT' && e.code !== 'KeyN') e.stopImmediatePropagation()
        if (!START.includes(e.code) || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return
        e.preventDefault()
        go(middle())
      }
      addEventListener('keydown', this.press, true)
    })
    this.free()
    this.told('')
    this.page.classList.add('off')
    this.tell({ pointer: null, fall: at })
    // Should the wall not answer, it goes all the same.
    setTimeout(() => this.end(), 5000)
    if (!this.wall || this.page.classList.contains('flat')) setTimeout(() => this.end(), 1300)
    return at
  }

  /** Lets go of the keyboard and of the window: a wall that is falling is not built up again for another size. */
  private free() {
    removeEventListener('resize', this.lay)
    if (this.press) removeEventListener('keydown', this.press, true)
    for (const it of this.behind) it.inert = false
  }
  private end() {
    this.free()
    this.wall?.terminate()
    this.page.remove()
  }
}
