/** What lies over the picture: round map with the street's name, speed, sights found, the large map and a few hints. */
import type { Controls } from '../ride/controls'
import type { City } from '../city/data'
import { inside, Streets, type Places, type Sight } from '../city/streets'
import { H, W } from '../city/data'
import { other, type Hour } from '../light/hour'
import { Round, sheet } from './map'

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, name: string, into: HTMLElement, text = '') => {
  const e = document.createElement(tag)
  e.className = name
  e.textContent = text
  into.append(e)
  return e
}

export class Hud {
  readonly root = document.getElementById('ui')!
  readonly found = new Set<string>(remembered())
  /** Asked for from the large map. */
  onGoTo: (x: number, z: number) => void = () => {}
  onSound: () => void = () => {}
  onHour: () => void = () => {}
  private readonly map: HTMLCanvasElement
  private readonly round: Round
  private readonly street: HTMLElement
  private readonly place: HTMLElement
  private readonly pace: HTMLElement
  private readonly card: HTMLElement
  private readonly hint: HTMLElement
  private readonly large: HTMLElement
  private readonly me: HTMLElement
  private readonly pins = new Map<string, HTMLElement>()
  private readonly count: HTMLElement
  private readonly soundButton: HTMLButtonElement
  private readonly hourButton: HTMLButtonElement
  private until = 0
  private slow = 0
  private last = { x: 0, z: 0, heading: 0 }

  constructor(city: City, readonly streets: Streets, readonly places: Places, controls: Controls) {
    this.map = sheet(city, places.sights)
    this.round = new Round(this.map, places.sights, this.found)
    const corner = make('div', 'corner', this.root)
    const button = make('button', 'round', corner)
    button.setAttribute('aria-label', 'Open the map')
    button.append(this.round.canvas)
    button.onclick = () => this.toggle()
    const names = make('div', 'names', corner)
    this.street = make('div', 'street', names)
    this.place = make('div', 'place', names)
    const pace = make('div', 'pace', this.root)
    this.pace = make('b', '', pace, '0')
    make('span', '', pace, 'km/h')
    this.card = make('div', 'card', this.root)
    this.card.setAttribute('role', 'status')
    this.hint = make('div', 'hint', this.root)
    const tools = make('div', 'tools', this.root)
    this.soundButton = make('button', 'tool', tools, 'Sound on')
    this.soundButton.onclick = () => this.onSound()
    this.hourButton = make('button', 'tool', tools)
    this.hourButton.onclick = () => this.onHour()
    this.count = make('button', 'tool', tools)
    this.count.onclick = () => this.toggle()

    this.large = make('div', 'large', this.root)
    this.large.setAttribute('role', 'dialog')
    this.large.setAttribute('aria-label', 'Map of central Madrid')
    const paper = make('div', 'paper', this.large)
    const copy = make('canvas', '', paper)
    copy.width = W; copy.height = H
    copy.getContext('2d')!.drawImage(this.map, 0, 0, W, H)
    this.me = make('i', 'me', paper)
    for (const s of places.sights) {
      const pin = make('button', 'pin', paper)
      pin.style.left = `${((s.x + W / 2) / W) * 100}%`
      pin.style.top = `${((s.z + H / 2) / H) * 100}%`
      make('span', '', pin, s.name)
      pin.onclick = (e) => { e.stopPropagation(); this.onGoTo(s.x, s.z); this.toggle(false) }
      this.pins.set(s.name, pin)
    }
    paper.onclick = (e) => {
      const box = paper.getBoundingClientRect()
      this.onGoTo(((e.clientX - box.left) / box.width - 0.5) * W, ((e.clientY - box.top) / box.height - 0.5) * H)
      this.toggle(false)
    }
    make('p', 'tip', this.large, 'Pick a street to ride from there.')
    const source = make('p', 'source', this.large, 'Map data © OpenStreetMap contributors. ')
    const credits = make('a', '', source, 'Credits')
    credits.href = './credits.html'
    credits.target = '_blank'
    const close = make('button', 'close', this.large, 'Close')
    close.onclick = () => this.toggle(false)
    addEventListener('keydown', (e) => { if (e.code === 'Escape') this.toggle(false) })
    controls.on((a) => { if (a === 'map') this.toggle() })

    if (controls.touch) {
      const stick = make('div', 'stick', this.root), knob = make('i', '', stick)
      controls.onThumb = (x, y, dx, dy, on) => {
        stick.classList.toggle('on', on)
        if (on) { stick.style.transform = `translate(${x}px, ${y}px)`; knob.style.transform = `translate(${dx * 42}px, ${dy * 42}px)` }
      }
      const bell = make('button', 'bell', this.root, 'Bell')
      bell.onpointerdown = () => controls.tell('bell')
    }
    this.tally()
  }

  get open() { return this.large.classList.contains('on') }
  toggle(on = !this.open) {
    this.large.classList.toggle('on', on)
    if (on) {
      this.me.style.left = `${((this.last.x + W / 2) / W) * 100}%`
      this.me.style.top = `${((this.last.z + H / 2) / H) * 100}%`
      this.me.style.transform = `rotate(${this.last.heading}rad)`
      this.spread()
    }
  }
  /** Names on the map go left where the right is taken, and wait for the pointer where both are. */
  private spread() {
    const taken: DOMRect[] = [], pins = [...this.pins.values()]
    const free = (b: DOMRect) => !taken.some((o) => b.left < o.right + 3 && b.right > o.left - 3 && b.top < o.bottom && b.bottom > o.top)
    taken.push(...pins.map((p) => p.getBoundingClientRect()))
    const paper = pins[0]?.parentElement!.getBoundingClientRect()
    for (const pin of pins) {
      const name = pin.firstElementChild as HTMLElement
      pin.classList.remove('left', 'mute')
      const fits = () => { const b = name.getBoundingClientRect(); if (b.right > paper.right || b.left < paper.left || !free(b)) return false; taken.push(b); return true }
      if (fits()) continue
      pin.classList.add('left')
      if (!fits()) pin.classList.add('mute')
    }
  }
  show(on: boolean) { this.root.classList.toggle('riding', on) }
  sound(on: boolean) { this.soundButton.textContent = on ? 'Sound on' : 'Sound off' }

  hour(now: Hour) { this.hourButton.textContent = now === 'evening' ? 'Evening' : 'Afternoon'; this.hourButton.title = `Change to the ${other(now)}` }

  help(touch: boolean) {
    this.hint.replaceChildren()
    const lines = touch ? [['Left thumb', 'ride and steer'], ['Pull down', 'brake'], ['Right side', 'look around']] : [['W', 'pedal'], ['A D', 'steer'], ['S', 'brake'], ['Shift', 'sprint'], ['Space', 'bell'], ['M', 'map'], ['T', 'time of day'], ['Mouse', 'look']]
    for (const [key, what] of lines) { const l = make('span', '', this.hint); make('kbd', '', l, key); l.append(` ${what}`) }
    this.hint.classList.add('on')
    setTimeout(() => this.hint.classList.remove('on'), 11000)
  }

  private tally() {
    this.count.textContent = `${this.found.size} of ${this.places.sights.length} sights`
    for (const [name, pin] of this.pins) pin.classList.toggle('found', this.found.has(name))
  }
  private meet(s: Sight) {
    this.found.add(s.name)
    try { localStorage.setItem('madrid-sights', JSON.stringify([...this.found])) } catch { /* private windows keep nothing */ }
    this.tally()
    this.card.replaceChildren()
    make('strong', '', this.card, s.name)
    if (s.year) make('em', '', this.card, s.year)
    make('p', '', this.card, s.line)
    this.card.classList.add('on')
    this.until = performance.now() + 8000
  }

  update(dt: number, x: number, z: number, heading: number, speed: number) {
    this.last = { x, z, heading }
    this.round.draw(x, z, heading, Math.abs(speed))
    const shown = String(Math.round(Math.abs(speed) * 3.6))
    if (this.pace.textContent !== shown) this.pace.textContent = shown
    this.slow -= dt
    if (this.slow > 0) return
    this.slow = 0.25
    const here = this.streets.near(x, z)
    const cross = this.streets.cross(x, z, heading)
    const quarter = this.places.quarters.find((q) => inside(q.ring, x, z))?.name ?? ''
    if (here) this.street.textContent = here.name
    this.place.textContent = [cross && `at ${cross}`, quarter].filter(Boolean).join(', ')
    for (const s of this.places.sights) if (!this.found.has(s.name) && Math.hypot(s.x - x, s.z - z) < s.near) { this.meet(s); break }
    if (this.until && performance.now() > this.until) { this.card.classList.remove('on'); this.until = 0 }
  }
}

function remembered(): string[] {
  try { return JSON.parse(localStorage.getItem('madrid-sights') ?? '[]') } catch { return [] }
}
