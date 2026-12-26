/** The settings: a card beside the picture, so that one sees at once what they do. */
import type { Hour } from '../light/hour'
import { make } from './make'

export class Panel {
  readonly button: HTMLButtonElement
  onPuddles: (on: boolean) => void = () => {}
  onHour: () => void = () => {}
  onSound: () => void = () => {}
  private readonly root: HTMLElement
  private readonly hours = {} as Record<Hour, HTMLButtonElement>
  private readonly pools: HTMLButtonElement
  private readonly voice: HTMLButtonElement

  /** tools: the row of buttons that opens it. */
  constructor(into: HTMLElement, tools: HTMLElement) {
    this.button = make('button', 'tool', tools, 'Settings')
    this.button.setAttribute('aria-expanded', 'false')
    this.root = make('div', 'panel', into)
    this.root.setAttribute('role', 'dialog')
    this.root.setAttribute('aria-label', 'Settings')
    const head = make('div', 'head', this.root)
    make('h2', '', head, 'Settings')
    const shut = make('button', 'shut', head, '\u00d7')
    shut.setAttribute('aria-label', 'Close the settings')

    const time = make('div', 'row', this.root)
    make('b', '', time, 'Time of day')
    const either = make('div', 'either', time)
    either.setAttribute('role', 'group')
    either.setAttribute('aria-label', 'Time of day')
    for (const [hour, name] of [['afternoon', 'Afternoon'], ['evening', 'Evening']] as const) {
      const b = (this.hours[hour] = make('button', '', either, name))
      b.onclick = () => { if (b.getAttribute('aria-pressed') !== 'true') this.onHour() }
    }
    this.pools = this.line('Water puddles', 'Without them the streets are dry.', () => this.onPuddles(this.pools.getAttribute('aria-checked') !== 'true'))
    this.voice = this.line('Sound', '', () => this.onSound())

    this.button.onclick = () => this.toggle()
    shut.onclick = () => this.toggle(false)
    // Who clicks with the mouse goes on riding: the space bar is the bell again. Who came with the keyboard switches with it.
    for (const e of [this.root, this.button]) e.addEventListener('click', (c) => { if (c.detail) (document.activeElement as HTMLElement | null)?.blur() })
    for (const e of [this.root, this.button]) e.addEventListener('keydown', (k) => { if (k.code === 'Space') k.stopPropagation() })
  }

  /** A line with a switch. */
  private line(name: string, more: string, flip: () => void) {
    const row = make('button', 'row', this.root), text = make('span', '', row)
    make('b', '', text, name)
    if (more) make('small', '', text, more)
    make('i', '', row)
    row.setAttribute('role', 'switch')
    row.onclick = flip
    return row
  }

  get open() { return this.root.classList.contains('on') }
  toggle(on = !this.open) {
    if (on === this.open) return
    const within = this.root.contains(document.activeElement), keys = document.activeElement === this.button
    this.root.classList.toggle('on', on)
    this.button.setAttribute('aria-expanded', String(on))
    if (on && keys) this.root.querySelector('button')!.focus()
    if (!on && within) this.button.focus()
  }

  hour(now: Hour) { for (const [hour, b] of Object.entries(this.hours)) b.setAttribute('aria-pressed', String(hour === now)) }
  puddles(on: boolean) { this.pools.setAttribute('aria-checked', String(on)) }
  sound(on: boolean) { this.voice.setAttribute('aria-checked', String(on)) }
}
