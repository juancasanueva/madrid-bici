/** Keys, mouse, thumbs and gamepads, brought down to what a rider does. */
import type { Input } from './bike'

export type Action = 'bell' | 'map' | 'sound' | 'view' | 'reset' | 'hour'

export class Controls {
  /** Where the rider looks, away from straight ahead. */
  readonly look = { turn: 0, tilt: 0 }
  readonly touch = matchMedia('(pointer: coarse)').matches
  private readonly down = new Set<string>()
  private readonly doing: ((a: Action) => void)[] = []
  private readonly thumb = { id: -1, x: 0, y: 0, dx: 0, dy: 0 }
  private readonly gaze = { id: -1, x: 0, y: 0 }
  private held = 0
  private pads = new Set<number>()
  /** The stick drawn under the thumb. */
  onThumb: (x: number, y: number, dx: number, dy: number, on: boolean) => void = () => {}

  constructor(view: HTMLElement) {
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (/^(Arrow|Space)/.test(e.code)) e.preventDefault()
      if (!e.repeat) {
        const a = ({ Space: 'bell', KeyB: 'bell', KeyM: 'map', KeyN: 'sound', KeyC: 'view', KeyR: 'reset', KeyT: 'hour' } as Record<string, Action>)[e.code]
        if (a) this.tell(a)
      }
      this.down.add(e.code)
    })
    addEventListener('keyup', (e) => this.down.delete(e.code))
    addEventListener('blur', () => this.down.clear())
    view.addEventListener('pointerdown', (e) => {
      view.setPointerCapture(e.pointerId)
      if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.55 && this.thumb.id < 0) Object.assign(this.thumb, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 })
      else if (this.gaze.id < 0) Object.assign(this.gaze, { id: e.pointerId, x: e.clientX, y: e.clientY })
      this.showThumb()
    })
    view.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.thumb.id) {
        const reach = 62
        this.thumb.dx = Math.max(-1, Math.min(1, (e.clientX - this.thumb.x) / reach))
        this.thumb.dy = Math.max(-1, Math.min(1, (e.clientY - this.thumb.y) / reach))
        this.showThumb()
      } else if (e.pointerId === this.gaze.id) {
        this.look.turn = clamp(this.look.turn + (e.clientX - this.gaze.x) * 0.0042, -2.6, 2.6)
        this.look.tilt = clamp(this.look.tilt - (e.clientY - this.gaze.y) * 0.0036, -0.7, 0.9)
        this.gaze.x = e.clientX; this.gaze.y = e.clientY
        this.held = 1.2
      }
    })
    const up = (e: PointerEvent) => {
      if (e.pointerId === this.thumb.id) { this.thumb.id = -1; this.thumb.dx = this.thumb.dy = 0; this.showThumb() }
      if (e.pointerId === this.gaze.id) this.gaze.id = -1
    }
    view.addEventListener('pointerup', up)
    view.addEventListener('pointercancel', up)
    view.addEventListener('contextmenu', (e) => e.preventDefault())
  }

  on(what: (a: Action) => void) { this.doing.push(what) }
  tell(a: Action) { this.doing.forEach((f) => f(a)) }
  private showThumb() { this.onThumb(this.thumb.x, this.thumb.y, this.thumb.dx, this.thumb.dy, this.thumb.id >= 0) }
  private is(...codes: string[]) { return codes.some((c) => this.down.has(c)) }

  read(dt: number): Input {
    let go = this.is('KeyW', 'ArrowUp', 'KeyZ') ? 1 : 0, brake = this.is('KeyS', 'ArrowDown') ? 1 : 0
    let steer = (this.is('KeyD', 'ArrowRight') ? 1 : 0) - (this.is('KeyA', 'KeyQ', 'ArrowLeft') ? 1 : 0)
    let sprint = this.is('ShiftLeft', 'ShiftRight')
    if (this.thumb.id >= 0) {
      const t = this.thumb
      // A thumb laid on the screen pedals; pulled down it brakes, pushed far up it sprints.
      if (t.dy > 0.35) brake = Math.min(1, (t.dy - 0.35) * 2); else go = 1
      sprint ||= t.dy < -0.75
      steer = Math.sign(t.dx) * Math.max(0, Math.abs(t.dx) - 0.08) ** 1.25 * 1.1
    }
    for (const pad of navigator.getGamepads?.() ?? []) {
      if (!pad) continue
      const dead = (v: number) => (Math.abs(v) < 0.14 ? 0 : v)
      go = Math.max(go, pad.buttons[7]?.value ?? 0); brake = Math.max(brake, pad.buttons[6]?.value ?? 0)
      if (dead(pad.axes[0])) steer = pad.axes[0]
      sprint ||= !!pad.buttons[0]?.pressed
      if (dead(pad.axes[2]) || dead(pad.axes[3])) { this.look.turn = clamp(this.look.turn + pad.axes[2] * dt * 2.4, -2.6, 2.6); this.look.tilt = clamp(this.look.tilt - pad.axes[3] * dt * 1.6, -0.7, 0.9); this.held = 0.8 }
      if (pad.buttons[2]?.pressed) { if (!this.pads.has(2)) this.tell('bell'); this.pads.add(2) } else this.pads.delete(2)
      if (pad.buttons[9]?.pressed) { if (!this.pads.has(9)) this.tell('map'); this.pads.add(9) } else this.pads.delete(9)
    }
    // Eyes come back to the road by themselves once the hand lets go.
    if (this.gaze.id < 0) {
      this.held -= dt
      if (this.held < 0) { const k = Math.exp(-3 * dt); this.look.turn *= k; this.look.tilt *= k }
    }
    return { go: Math.min(go, 1), brake: Math.min(brake, 1), steer: clamp(steer, -1, 1), sprint }
  }
}
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b)
