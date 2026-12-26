/** What each tile on the wall is doing: laid, opened like a little door, fallen. No drawing in here. */
import { dice } from '../core/dice'
import type { Tile, Wall } from './wall'

/** Where a tile is, against its place on the wall: moved by so much, turned (a quaternion). bed: 1 while the mortar behind it is there, 0 when there is a hole, down to -1 as the shade in the hole goes too. */
export interface Pose { x: number; y: number; z: number; q: [number, number, number, number]; shown: number; bed: number }
interface State extends Pose { rank: number; at: number; open: number; swing: number; lift: number; idle: number; fall: null | { at: number; v: [number, number, number]; axis: [number, number, number]; spin: number } }

const LAY = 0.42, FULL = 1.95
/** How far beyond the last corner the glow has to go until all of it has cooled, points. */
const DONE = 160
const ease = (t: number) => 1 - (1 - t) ** 3
const smooth = (lo: number, hi: number, v: number) => { const t = Math.max(0, Math.min(1, (v - lo) / (hi - lo))); return t * t * (3 - 2 * t) }
const turn = (x: number, y: number, z: number, angle: number): Pose['q'] => { const s = Math.sin(angle / 2); return [x * s, y * s, z * s, Math.cos(angle / 2)] }

export class Tiles {
  readonly poses: State[]
  /** How many tiles may be on the wall by now, 0 to 1. */
  share = 0
  /** Whether the city stands behind the wall. */
  ready = false
  pointer: { x: number; y: number } | null = null
  /** How far the glow of the kiln has come, points from where it began; less than 0 before. */
  fire = -1
  readonly origin: { x: number; y: number }
  private laid = 0
  private time = 0
  private next = 1.4
  private gone = false
  private readonly random = dice(11).next
  private readonly order: number[]

  /** still: without movement, for those who asked for less of it. */
  constructor(private readonly wall: Wall, private readonly still = false) {
    const { tiles, wide, high, pieces } = wall, mad = pieces.find((p) => p.name === 'mad')!.ink, rid = pieces.find((p) => p.name === 'rid')!.ink
    // First the name and the cartouche on which the page writes, then outwards from the tower, the frame last.
    this.origin = { x: wide / 2, y: high * 0.46 }
    const score = tiles.map((t) => {
      const named = [mad, rid].some((b) => Math.abs(t.x - b.x - b.w / 2) < (b.w + t.w) / 2 && Math.abs(t.y - b.y - b.h / 2) < (b.h + t.h) / 2)
      const away = Math.hypot((t.x - this.origin.x) / wide, (t.y - this.origin.y) / high)
      return (named ? 0.12 * Math.abs(t.x / wide) : this.covered(t) ? 0.1 : 0.2 + away) + (t.kind === 'field' ? 0 : 0.6) + this.random() * 0.16
    })
    this.order = tiles.map((_, i) => i).sort((a, b) => score[a] - score[b])
    this.poses = tiles.map(() => ({ x: 0, y: 0, z: 0, q: [0, 0, 0, 1], shown: 0, bed: 1, rank: 0, at: -1, open: 0, swing: 0, lift: 0, idle: 0, fall: null }))
    this.order.forEach((i, rank) => { this.poses[i].rank = rank })
  }

  /** Goes on where a wall of another size was: as many tiles laid, the fire as far, every door shut. */
  resume(before: Tiles) {
    this.share = before.share
    this.ready = before.ready
    this.laid = Math.floor((before.laid / before.all) * this.all)
    for (let r = 0; r < this.laid; r++) this.poses[this.order[r]].at = 0
    this.time = LAY * 2
    this.next = this.time + 1.4
    this.fire = before.fired ? this.far + DONE : before.fire < 0 ? -1 : (before.fire / before.far) * this.far
  }

  get all() { return this.poses.length }
  /** Whether every tile sits on the wall. */
  get whole() { return this.laid >= this.all && this.time - this.poses[this.order[this.all - 1]].at > LAY }
  /** How far the fire has to go to reach the last corner. */
  get far() { return Math.hypot(this.wall.wide / 2, Math.max(this.origin.y, this.wall.high - this.origin.y)) }
  get fired() { return this.fire >= this.far + DONE }
  get empty() { return this.gone && this.poses.every((p) => p.shown === 0) }

  /** The tiles come off, in a wave from this point of the window. */
  fall(x: number, y: number) {
    if (this.gone) return
    this.gone = true
    const { wall, random } = this, far = Math.hypot(wall.wide, wall.high)
    this.poses.forEach((p, i) => {
      const t = wall.tiles[i], dx = t.x - x, dy = y - t.y, away = Math.hypot(dx, dy) || 1, k = wall.high
      p.fall = {
        at: this.time + (away / far) * 0.75 + random() * 0.12,
        v: [(dx / away) * k * (0.12 + random() * 0.22), (dy / away) * k * 0.12 + k * (0.14 + random() * 0.26), k * (0.15 + random() * 0.75)],
        axis: ((a, b, c) => { const l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l] as [number, number, number] })(random() * 2 - 1, random() * 2 - 1, (random() * 2 - 1) * 0.5), spin: 2 + random() * 6.5,
      }
    })
  }

  step(dt: number) {
    const { wall, poses, all } = this
    this.time += dt
    // Steadily, however unevenly the files come in: at best the whole wall in two seconds.
    const goal = Math.floor(this.share * all)
    if (this.laid < goal) {
      this.laid = Math.min(goal, this.laid + Math.max(dt * all * (this.still ? 9 : 0.55), 0))
      for (let r = 0; r < Math.floor(this.laid); r++) { const p = poses[this.order[r]]; if (p.at < 0) p.at = this.time - (r === Math.floor(this.laid) - 1 ? 0 : dt * 0.5) }
    }
    if (this.ready && this.whole && this.fire < 0) this.fire = 0
    if (this.fire >= 0 && !this.fired) this.fire += dt * (this.still ? 1e5 : this.far / 1.15)
    if (this.ready && this.fired && !this.pointer && !this.gone && !this.still && this.time > this.next) {
      // Nobody touches the wall: now and then a tile opens by itself, low down, where the street is.
      const low = wall.tiles.map((t, i) => ({ t, i })).filter(({ t }) => t.kind === 'field' && t.y > wall.high * 0.42 && !this.covered(t))
      if (low.length) poses[low[Math.floor(this.random() * low.length)].i].idle = this.time + 1.5
      this.next = this.time + 0.9 + this.random() * 1.1
    }
    for (let i = 0; i < all; i++) {
      const p = poses[i], t = wall.tiles[i]
      if (p.at < 0) { p.shown = 0; continue }
      if (p.fall && this.time >= p.fall.at) {
        const s = this.time - p.fall.at, { v, axis, spin } = p.fall, g = wall.high * 2.3
        if (this.still) { p.shown = 0; p.bed = -1; continue }
        p.x = v[0] * s; p.y = v[1] * s - (g * s * s) / 2; p.z = v[2] * s
        p.q = turn(...axis, spin * s)
        p.bed = -Math.min(1, s * 3)
        p.shown = t.y - p.y > wall.high * 1.9 || s > 3 ? 0 : 1
        continue
      }
      p.shown = 1
      const come = Math.min(1, (this.time - p.at) / LAY)
      if (come < 1 && !this.still) {
        // From the hand of the tiler onto the wall, with a little push at the end.
        const k = ease(come), off = 1 - k, r = ((p.rank * 0.618) % 1) - 0.5
        p.z = off * t.h * 1.8 + (come > 0.75 ? -Math.sin(((come - 0.75) / 0.25) * Math.PI) * t.h * 0.015 : 0)
        p.x = r * off * t.w * 0.7; p.y = off * t.h * 0.35
        p.q = turn(0.8, r, 0.5 * r, off * 0.9)
        continue
      }
      // Tiles near the pointer open; before the city is there they only lean.
      let want = 0, up = 0
      if (this.pointer && !this.covered(t)) {
        const d = Math.hypot(t.x - this.pointer.x, t.y - this.pointer.y) / wall.tile
        const near = smooth(1.9, 0.7, d)
        if (this.ready && this.fired) want = near * FULL
        up = this.still ? 0 : smooth(2.8, 0.2, d)
      }
      if (p.idle > this.time) want = Math.max(want, FULL * 0.92)
      if (this.still) p.open = 0
      else {
        p.swing += ((want - p.open) * 90 - p.swing * 13) * dt
        p.open += p.swing * dt
        if (p.open < 0) { p.open = 0; p.swing *= -0.25 }
      }
      p.lift += (up - p.lift) * Math.min(1, dt * 9)
      // The hinge is at the upper edge.
      const lean = p.open + p.lift * (this.ready ? 0 : 0.05), h = t.h / 2
      p.q = turn(-1, 0, 0, lean)
      p.x = 0; p.y = h - h * Math.cos(lean); p.z = h * Math.sin(lean) + p.lift * t.h * 0.02
      p.bed = this.ready && p.open > 0.015 ? 0 : 1
    }
  }

  /** The cartouche stays shut: there one reads and presses. */
  private covered(t: Tile) {
    const b = this.wall.pieces.find((p) => p.name === 'plate')!.ink
    return Math.abs(t.x - b.x - b.w / 2) < (b.w * 0.8 + t.w) / 2 && Math.abs(t.y - b.y - b.h / 2) < (b.h * 0.8 + t.h) / 2
  }
}
