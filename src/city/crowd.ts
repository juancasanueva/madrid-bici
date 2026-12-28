/** Who walks where: along the houses, over the zebras when the light allows it, across the squares, or just stands and talks. */
import { dice } from '../core/dice'
import type { Pole } from './props'
import { green, phase, GREEN, ROUND } from './roads'
import { filled, type Seat } from './seats'
import type { Rider } from './traffic'

export interface Ground {
  /** Metres to the nearest house. */
  wall(x: number, z: number): number
  /** Metres into the carriageway, negative on the pavement. */
  road(x: number, z: number): number
  /** Whether one would walk here: no water, no flower beds. */
  firm(x: number, z: number): boolean
}
export type Spot = [number, number]
/** A zebra from kerb to kerb; light: as in Lane, -1 without one. */
export interface Zebra { a: Spot; b: Spot; light: number }
/** Somewhere people stand; look: the way they face, room: for so many; tour: somebody shows the place to the others, who stand before them in half a ring. */
export interface Place { x: number; z: number; look: number; room?: number; tour?: boolean }
/** Where they stand about the one who speaks, who comes first: two rings and what is left over in a third, nobody quite in line. */
export function standing({ x, z, look, room = 3 }: Place): (readonly [number, number, number])[] {
  const list: (readonly [number, number, number])[] = [[x, z, look]]
  for (let i = 0; i + 1 < room; i++) {
    const [ring, k, many] = i < 5 ? [0, i, Math.min(room - 1, 5)] : i < 12 ? [1, i - 5, Math.min(room - 6, 7)] : [2, i - 12, room - 13], off = ((i * 0.618) % 1) - 0.5, near = ((i * 0.37 + 0.2) % 1) - 0.5
    const a = look + (many > 1 ? k / (many - 1) - 0.5 : 0) * (1.7 + ring * 0.15) + off * 0.12, r = 1.85 + ring * 0.8 + near * 0.24, u = x + Math.sin(a) * r, v = z - Math.cos(a) * r
    list.push([u, v, Math.atan2(x - u, v - z)])
  }
  return list
}
export interface Walker {
  x: number; z: number; heading: number
  vx: number; vz: number
  /** Metres walked, for the legs. */
  walked: number
  /** 0 walking, 1 standing. */
  rest: number
  doing: 'walk' | 'roam' | 'kerb' | 'cross' | 'stand' | 'sit'
  pace: number
  line: number; seg: number; way: number
  /** Where on the pavement one walks: 0 at its left edge, 1 at its right. */
  lane: number
  /** Whom one walks beside, how far to the right of them, and who usually comes along. */
  lead: Walker | null; side: number; mates: Walker[]
  goal: Spot; zebra: Zebra | null; from: 0 | 1
  /** Seconds in the present business. */
  since: number
  look: number
  seed: number
  /** Whom one has met and talks with. */
  with: Walker | null
  /** Where in the round of gestures one began, 0 to 1, and whether one is the first to talk. */
  beat: number; first: boolean
  /** The round of gestures one is in, and whether one spends it in company. */
  round: number; met: boolean
  /** Has the telephone out. */
  phone: boolean
  /** Stands there for a bus or for somebody, not for a chat. */
  waits: boolean
  /** Shows a place to others, or is one of them. */
  tour: 'guide' | 'guest' | null
  /** The seat one has taken. */
  seat: Seat | null
  /** Which one of all, and at which of two pictures one moves, -1 at both. */
  id: number; half: number
}
/** Seconds a round of gestures takes; it begins and ends in the same attitude. */
export const STAY = 9.6
export type Gesture = 'wait' | 'talk' | 'hear' | 'sit' | 'chat' | 'lean' | 'sip' | 'read'
/** What somebody on a seat has in mind for as long as they sit: the telephone, a drink, elbows on the table, or company. */
const habit = (w: Walker): Gesture => (w.phone ? 'read' : w.seat!.stands || (w.seat!.of !== 'table' && w.seat!.of !== 'counter') ? 'sit' : w.seed < 0.3 ? 'sip' : w.seed > 0.82 ? 'lean' : 'sit')
/**
 * What somebody who stands or sits does with hands and head: those who have met take turns. part: 0 to 1 through the round.
 * Meeting and parting count from the next round on, for only its ends share an attitude.
 */
export function gesture(w: Walker, time: number): { kind: Gesture; part: number } {
  const { seat } = w, at = time / STAY + (seat && habit(w) === 'sit' ? (seat.with[0].x * 0.37 + 512) % 1 : w.beat), round = Math.floor(at), part = at - round, o = w.with
  if (seat) {
    const kind = habit(w)
    if (kind !== 'sit' && !seat.stands) return { kind, part }
    if (w.round !== round) {
      w.round = round
      const all = seat.with.filter((s) => s.taken && habit(s.taken) === 'sit')
      w.met = all.length > 1 && all[round % all.length] === seat
    }
    if (seat.stands) return { kind: w.met ? 'talk' : seat.with.some((s) => s.taken && s !== seat) ? 'hear' : 'wait', part }
    return { kind: w.met ? 'chat' : 'sit', part }
  }
  // Who shows a place to others stops now and then to look; they listen, or look about.
  if (w.tour) return { kind: w.tour === 'guide' ? (round % 4 === 3 ? 'wait' : 'talk') : (w.id * 7 + round * 5) % 3 ? 'hear' : 'wait', part }
  if (w.round !== round) { w.round = round; w.met = !!o && o.with === w && w.doing === 'stand' && o.doing === 'stand' && Math.hypot(o.x - w.x, o.z - w.z) < 1.8 }
  return { kind: w.met ? ((round % 2 === 0) === w.first ? 'talk' : 'hear') : 'wait', part }
}

const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
/** People are around the rider up to here. */
const REACH = 135
/** Metres of a square of the plan, and between two looks at how wide a pavement is. */
const PLOT = 24, STEP = 4
/** The clear way beside a line along the houses is this wide at most, and keeps so far from walls and from the kerb. */
const WIDE = 7.5, WALL = 0.95, EDGE = -0.75
/** What people come for: to walk along the houses, to be on a square, to wait at a place, to sit. */
const WALK = 0, YARD = 1, WAIT = 2, SIT = 3, ALL = [WALK, YARD, WAIT, SIT]
/** How much sooner somebody goes there than along a street that lacks as many. */
const SOONER = [1, 2.2, 4, 3]
/** Of a hundred square metres of an open square, and people on a metre of line, where nothing else is said. */
const OPEN = 3, EVEN = 1
/** Whoever is further off moves at every second picture. */
const FAR = 48
/** Of those who walk, so many bring somebody. */
const TOGETHER = 0.36

/** A square of the plan: how many people belong there, how many are there, and where they can be put. */
interface Plot { x: number; z: number; want: number[]; here: number[]; lines: [number, number, number][]; yard: Spot[]; places: Place[]; seats: Seat[] }

/** Reads the zebras out of the painted bars: neighbours a metre apart belong together. */
export function zebras(paint: Float32Array, ground: Ground, light: (x: number, z: number) => number): Zebra[] {
  const out: Zebra[] = []
  let row: number[][] = []
  const close = () => {
    if (row.length > 2) {
      const [x, z, a] = row[Math.floor(row.length / 2)], ux = -Math.sin(a), uz = Math.cos(a)
      const kerb = (way: number): Spot | null => {
        for (let d = 0; d < 16; d += 0.2) {
          const px = x + ux * d * way, pz = z + uz * d * way
          if (ground.road(px, pz) < -0.55) return ground.wall(px, pz) > 0.4 ? [px, pz] : null
        }
        return null
      }
      const p = kerb(1), q = kerb(-1)
      if (p && q && Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.5) out.push({ a: p, b: q, light: light(x, z) })
    }
    row = []
  }
  for (let i = 0; i < paint.length; i += 6) {
    if (paint[i] !== 1) continue
    const bar = [paint[i + 1], paint[i + 2], paint[i + 3]], last = row[row.length - 1]
    if (last && (Math.abs(last[2] - bar[2]) > 1e-3 || Math.hypot(last[0] - bar[0], last[1] - bar[1]) > 2.1)) close()
    row.push(bar)
  }
  close()
  return out
}

export interface Paths {
  walks: Spot[][]; places: Place[]; crossings: Zebra[]; ground: Ground; poles: Pole[]; seats?: Seat[]
  /** People on a metre of line. */
  lively?: (x: number, z: number) => number
}

export class Crowd {
  readonly walkers: Walker[]
  private readonly rnd
  /** Lines, zebra ends and posts by squares, so that nobody has to search the whole town. */
  private readonly lines = new Map<number, [number, number][]>()
  private readonly ends = new Map<number, [Zebra, 0 | 1][]>()
  private readonly posts = new Map<number, Pole[]>()
  private readonly near = new Map<number, Walker[]>()
  private readonly others: Walker[] = []
  private readonly obstacles: Pole[] = []
  private readonly plots = new Map<number, Plot>()
  private readonly stops = new Map<number, Place[]>()
  private readonly seats = new Map<number, Seat[]>()
  /** Clear metres left and right of each line, every few steps; filled in when somebody comes by. */
  private readonly room: Float32Array[] = []
  private readonly start: Float32Array[] = []
  /** The squares around the rider, how many people are still missing in them, and whether they have been counted for this step. */
  private open_: Plot[] = []
  private short = 0
  private counted = false

  constructor(readonly paths: Paths, paces: number[], seed = 5) {
    this.rnd = dice(seed)
    this.walkers = paces.map((pace, id) => ({
      x: 1e5, z: 1e5, heading: 0, vx: 0, vz: 0, walked: this.rnd.range(0, 9), rest: 0, doing: 'walk', pace, line: 0, seg: 0, way: 1, lane: 0.5, lead: null, side: 0, mates: [], goal: [0, 0], zebra: null, from: 0, since: 0, look: 0, seed: this.rnd.next(), with: null, beat: 0, first: false, round: NaN, met: false, phone: false, waits: false, tour: null, seat: null, id, half: -1,
    }))
    // Some wait or walk with their eyes on the telephone.
    for (const w of this.walkers) { w.beat = (w.seed * 97) % 1; w.phone = w.seed < 0.05 || (w.seed > 0.5 && w.seed < 0.57) }
    // Two, now and then three, who belong together.
    for (let i = 0; i + 2 < this.walkers.length; i++) {
      const w = this.walkers[i], [a, b] = [this.walkers[i + 1], this.walkers[i + 2]]
      if (w.phone || a.phone || !this.rnd.chance(TOGETHER / 2)) continue
      w.mates.push(a); a.side = this.rnd.chance(0.5) ? 0.64 : -0.64; i++
      if (!b.phone && this.rnd.chance(0.2)) { w.mates.push(b); b.side = -a.side; i++ }
    }
    paths.walks.forEach((c, l) => {
      const at = this.start[l] = new Float32Array(c.length)
      for (let i = 0; i + 1 < c.length; i++) { at[i + 1] = at[i] + Math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]); for (const k of along(c[i], c[i + 1], 12)) push(this.lines, k, [l, i]) }
      this.room[l] = new Float32Array((Math.floor(at[c.length - 1] / STEP) + 2) * 2).fill(NaN)
    })
    for (const p of paths.places) push(this.stops, key(p.x, p.z, PLOT), p)
    for (const s of paths.seats ?? []) push(this.seats, key(s.x, s.z, PLOT), s)
    for (const z of paths.crossings) { push(this.ends, key(...z.a, 12), [z, 0]); push(this.ends, key(...z.b, 12), [z, 1]) }
    for (const p of paths.poles) push(this.posts, key(p.x, p.z, 4), p)
  }

  /** Puts everybody around a place at once. */
  settle(at: { x: number; z: number }) {
    for (const w of this.walkers) this.leave(w)
    this.survey(at)
    for (const w of this.walkers) if (!w.lead) this.bring(w, at, (x, z) => Math.hypot(x - at.x, z - at.z) > 3)
  }

  /** Makes room where a rider lands. */
  makeRoom({ x: ax, z: az }: { x: number; z: number }, room = 8) {
    const at = { x: ax, z: az }, off = (x: number, z: number) => Math.hypot(x - at.x, z - at.z) > room * 2
    this.survey(at)
    for (const w of this.walkers) if (Math.hypot(w.x - at.x, w.z - at.z) < room) { const lead = w.lead ?? w; this.leave(lead); this.bring(lead, at, off) }
  }

  /** Off the map, with those one leads; nobody talks to them any more. */
  private leave(w: Walker) {
    for (const m of w.mates) if (m.lead === w) { m.lead = null; this.leave(m) }
    if (w.with) { if (w.with.with === w) w.with.with = null; w.with = null }
    const plot = w.x < 9e4 ? this.plots.get(key(w.x, w.z, PLOT)) : null
    if (plot) this.count(plot, sort(w), -1)
    if (w.seat) { w.seat.taken = null; w.seat = null }
    w.lead = null; w.zebra = null; w.tour = null; w.since = 0; w.vx = w.vz = 0; w.round = NaN
    this.set(w, 1e5, 1e5)
  }

  private count(p: Plot, kind: number, more: number) { this.short -= missing(p, kind); p.here[kind] += more; this.short += missing(p, kind) }

  /** How many people belong into a square of the plan, and where. */
  private plot(i: number, j: number): Plot {
    const k = key((i + 0.5) * PLOT, (j + 0.5) * PLOT, PLOT), had = this.plots.get(k)
    if (had) return had
    const { ground, walks, lively = () => EVEN } = this.paths, x0 = i * PLOT, z0 = j * PLOT
    const plot: Plot = { x: x0 + PLOT / 2, z: z0 + PLOT / 2, want: [0, 0, 0, 0], here: [0, 0, 0, 0], lines: [], yard: [], places: this.stops.get(k) ?? [], seats: this.seats.get(k) ?? [] }
    const seen = new Set<number>()
    for (let u = 6; u < PLOT; u += 12) for (let v = 6; v < PLOT; v += 12) for (const [l, s] of this.lines.get(key(x0 + u, z0 + v, 12)) ?? []) {
      if (seen.has(l * 65536 + s)) continue
      seen.add(l * 65536 + s)
      const a = walks[l][s], b = walks[l][s + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)), long = Math.hypot(b[0] - a[0], b[1] - a[1]) / n
      for (let q = 0; q < n; q++) {
        const t = (q + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t
        if (x < x0 || z < z0 || x >= x0 + PLOT || z >= z0 + PLOT || !this.open(x, z)) continue
        plot.lines.push([l, s, t])
        plot.want[WALK] += long * lively(x, z)
      }
    }
    for (let u = 4; u < PLOT; u += 8) for (let v = 4; v < PLOT; v += 8) {
      const x = x0 + u, z = z0 + v
      if (ground.wall(x, z) < 4 || ground.road(x, z) > -2.5 || !ground.firm(x, z)) continue
      plot.yard.push([x, z])
      plot.want[YARD] += 0.64 * OPEN * lively(x, z)
    }
    for (const p of plot.places) plot.want[WAIT] += p.room ?? 3
    for (const s of plot.seats) plot.want[SIT] += filled(s.of, lively(s.x, s.z))
    // Whole people: what is left over decides by the place, so that quiet streets get one here and there.
    const chance = dice(k)
    plot.want = plot.want.map((n) => Math.floor(n + chance.next()))
    this.plots.set(k, plot)
    return plot
  }

  /** Counts who is where in the squares around a place. */
  private survey(at: { x: number; z: number }) {
    for (const p of this.open_) p.here.fill(0)
    this.open_ = []
    this.short = 0
    const n = Math.ceil(REACH / PLOT) + 1, u = Math.floor(at.x / PLOT), v = Math.floor(at.z / PLOT)
    for (let i = u - n; i <= u + n; i++) for (let j = v - n; j <= v + n; j++) if (Math.hypot((i + 0.5) * PLOT - at.x, (j + 0.5) * PLOT - at.z) < REACH + PLOT / 2) this.open_.push(this.plot(i, j))
    for (const p of this.open_) p.here.fill(0)
    for (const w of this.walkers) if (w.x < 9e4) { const p = this.plots.get(key(w.x, w.z, PLOT)); if (p) p.here[sort(w)]++ }
    for (const p of this.open_) for (const k of ALL) this.short += missing(p, k)
    this.counted = true
  }

  /** Puts somebody who has left where most people are missing; may: whether a place will do. */
  private bring(w: Walker, at: { x: number; z: number }, may: (x: number, z: number) => boolean): boolean {
    const { rnd } = this
    for (let tries = 0; tries < 14 && this.short > 0.5; tries++) {
      let at_ = rnd.next() * this.short, plot: Plot | null = null, kind = WALK
      for (const p of this.open_) {
        for (const k of ALL) { const n = missing(p, k); if (n > 0 && at_ >= 0) { at_ -= n; if (at_ < 0) { plot = p; kind = k } } }
        if (plot) break
      }
      if (!plot) return false
      const fits = (x: number, z: number, r: number) => Math.hypot(x - at.x, z - at.z) < REACH && may(x, z) && this.open(x, z) && !this.crowded(x, z, r)
      if (kind === SIT ? !this.sit(w, plot, (x, z) => Math.hypot(x - at.x, z - at.z) < REACH && may(x, z)) : kind === WAIT ? !this.await(w, plot, fits) : kind === YARD ? !this.linger(w, plot, fits) : !this.walk(w, plot, fits)) continue
      this.count(this.plots.get(key(w.x, w.z, PLOT)) ?? plot, sort(w), 1)
      return true
    }
    return false
  }
  /** On a free seat, rather beside somebody than alone. */
  private sit(w: Walker, plot: Plot, fits: (x: number, z: number) => boolean) {
    const { rnd } = this, free = plot.seats.filter((s) => !s.taken && fits(s.x, s.z))
    if (!free.length || w.mates.length) return false
    const beside = free.filter((s) => s.with.some((o) => o.taken)), s = rnd.pick(beside.length && rnd.chance(0.75) ? beside : free)
    this.set(w, s.x, s.z)
    s.taken = w; w.seat = s
    w.doing = 'sit'; w.rest = 1; w.look = w.heading = angle(s.look)
    return true
  }
  /** For the bus, or for somebody who is late. */
  private await(w: Walker, plot: Plot, fits: (x: number, z: number, r: number) => boolean) {
    const { rnd } = this, p = rnd.pick(plot.places)
    if (p.tour) return this.attend(w, p, fits)
    let there = 0
    for (const o of this.around(this.near, p.x, p.z, 3)) if (o.doing === 'stand' && Math.hypot(o.x - p.x, o.z - p.z) < 2.9) there++
    if (there >= (p.room ?? 3)) return false
    for (let i = 0; i < 14; i++) {
      const x = p.x + rnd.range(-1.9, 1.9), z = p.z + rnd.range(-1.9, 1.9)
      if (fits(x, z, 0.6)) { this.stand(w, x, z, p.look + rnd.range(-0.9, 0.9)); w.waits = true; return true }
    }
    return false
  }
  /** To hear about a place: the one who speaks comes first, the others where nobody stands yet. */
  private attend(w: Walker, p: Place, fits: (x: number, z: number, r: number) => boolean) {
    const there = this.around(this.near, p.x, p.z, 3).filter((o) => o.tour), led = there.some((o) => o.tour === 'guide'), all = standing(p)
    if (!led && w.phone) return false
    const spot = (led ? all.slice(1) : all.slice(0, 1)).find(([x, z]) => !there.some((o) => Math.hypot(o.x - x, o.z - z) < 0.5) && fits(x, z, 0.5))
    if (!spot) return false
    this.stand(w, ...spot)
    w.waits = true; w.tour = led ? 'guest' : 'guide'
    return true
  }
  /** On a square: two who have met and talk, one who looks about, or on the way across. */
  private linger(w: Walker, plot: Plot, fits: (x: number, z: number, r: number) => boolean) {
    const { rnd } = this, [cx, cz] = rnd.pick(plot.yard), x = cx + rnd.range(-4, 4), z = cz + rnd.range(-4, 4)
    if (w.seed > 0.5 || w.mates.length) {
      if (!fits(x, z, 0.7)) return false
      this.set(w, x, z)
      w.heading = rnd.range(-3.1, 3.1)
      if (!this.stroll(w)) { this.set(w, 1e5, 1e5); return false }
      w.vx = Math.sin(w.heading) * w.pace; w.vz = -Math.cos(w.heading) * w.pace
      this.gather(w)
      return true
    }
    const friend = this.walkers.find((o) => o.doing === 'stand' && !o.with && !o.waits && !o.phone && o.x < 9e4 && Math.hypot(o.x - x, o.z - z) < 70)
    if (friend && !w.phone && rnd.chance(0.9)) {
      const side = rnd.range(-0.35, 0.35), px = friend.x + Math.sin(friend.look + side) * 0.95, pz = friend.z - Math.cos(friend.look + side) * 0.95
      if (fits(px, pz, 0.5)) { this.stand(w, px, pz, friend.look + side + Math.PI); w.with = friend; friend.with = w; w.beat = friend.beat; w.first = !friend.first; return true }
    }
    if (!fits(x, z, 0.7)) return false
    this.stand(w, x, z, rnd.range(-3.1, 3.1))
    return true
  }
  /** Along the houses, anywhere between them and the kerb. */
  private walk(w: Walker, plot: Plot, fits: (x: number, z: number, r: number) => boolean) {
    const { rnd } = this, [line, seg, t] = rnd.pick(plot.lines), way = rnd.chance(0.5) ? 1 : -1, c = this.paths.walks[line], a = c[seg], b = c[seg + 1], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6
    const lane = rnd.next(), beside = this.beside(line, seg, t, way, lane), x = a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / long) * way * beside, z = a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / long) * way * beside
    if (!fits(x, z, w.mates.length ? 1.1 : 0.7)) return false
    this.set(w, x, z)
    this.follow(w, line, seg, way)
    w.lane = lane
    this.gather(w)
    return true
  }
  /** Those who come along take their places beside. */
  private gather(w: Walker) {
    for (const m of w.mates) {
      if (m.x < 9e4) continue
      this.leave(m)
      m.lead = w; m.doing = w.doing; m.heading = w.heading; m.vx = w.vx; m.vz = w.vz; m.rest = w.rest
      const [x, z] = this.slot(m, w)
      this.set(m, x, z)
      const p = this.plots.get(key(x, z, PLOT))
      if (p) this.count(p, sort(m), 1)
    }
  }
  /** The place beside somebody, or behind where there is no room beside. */
  private slot(m: Walker, w: Walker): Spot {
    const { ground } = this.paths, fx = Math.sin(w.heading), fz = -Math.cos(w.heading), x = w.x - fz * m.side, z = w.z + fx * m.side
    return w.doing === 'cross' || (ground.wall(x, z) > 0.7 && ground.road(x, z) < -0.4 && !this.around(this.posts, x, z, 4).some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.4)) ? [x, z] : [w.x - fx * (0.95 + Math.abs(m.side) * 0.1), w.z - fz * (0.95 + Math.abs(m.side) * 0.1)]
  }

  /** Metres to the right of a line, for a share of the clear pavement there. */
  private beside(line: number, seg: number, t: number, way: number, lane: number) {
    const s = (this.start[line][seg] + (this.start[line][seg + 1] - this.start[line][seg]) * t) / STEP, i = Math.floor(s), f = s - i
    const [l0, r0] = this.clearAt(line, i), [l1, r1] = this.clearAt(line, i + 1)
    let left = l0 + (l1 - l0) * f, right = r0 + (r1 - r0) * f
    if (way < 0) [left, right] = [right, left]
    return -left + (left + right) * lane
  }
  private clearAt(line: number, i: number): Spot {
    const room = this.room[line], k = Math.max(0, Math.min(i, room.length / 2 - 1)) * 2
    if (Number.isNaN(room[k])) {
      const c = this.paths.walks[line], at = this.start[line], s = Math.min((k / 2) * STEP, at[c.length - 1])
      let seg = 0
      while (seg < c.length - 2 && at[seg + 1] < s) seg++
      const a = c[seg], b = c[seg + 1], long = at[seg + 1] - at[seg] || 1e-6, t = (s - at[seg]) / long, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, nx = -(b[1] - a[1]) / long, nz = (b[0] - a[0]) / long
      const { ground } = this.paths
      const reach = (way: number) => { let d = 0; for (; d < WIDE; d += 0.4) { const px = x + nx * way * (d + 0.4), pz = z + nz * way * (d + 0.4); if (ground.wall(px, pz) < WALL || ground.road(px, pz) > EDGE || !ground.firm(px, pz)) break } return d }
      room[k] = reach(-1); room[k + 1] = reach(1)
    }
    return [room[k], room[k + 1]]
  }

  private set(w: Walker, x: number, z: number) {
    const from = key(w.x, w.z, 3), to = key(x, z, 3), had = this.near.get(from), i = had?.indexOf(w) ?? -1
    w.x = x; w.z = z
    if (from === to && i >= 0) return
    if (i >= 0) { if (had!.length > 1) had!.splice(i, 1); else this.near.delete(from) }
    push(this.near, to, w)
  }
  private stand(w: Walker, x: number, z: number, look: number) { this.set(w, x, z); w.doing = 'stand'; w.waits = false; w.rest = 1; w.look = w.heading = angle(look) }
  private follow(w: Walker, line: number, seg: number, way: number) {
    w.doing = 'walk'; w.line = line; w.seg = seg; w.way = way; w.since = 0
    const c = this.paths.walks[line], a = c[seg], b = c[seg + 1]
    w.heading = Math.atan2((b[0] - a[0]) * way, -(b[1] - a[1]) * way)
    w.vx = Math.sin(w.heading) * w.pace; w.vz = -Math.cos(w.heading) * w.pace
  }
  private open(x: number, z: number) {
    const { ground } = this.paths
    if (ground.wall(x, z) < 0.6 || ground.road(x, z) > -0.3 || !ground.firm(x, z)) return false
    return !this.around(this.posts, x, z, 4).some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.35)
  }
  private crowded(x: number, z: number, r: number) { return this.around(this.near, x, z, 3).some((o) => Math.hypot(o.x - x, o.z - z) < r) }
  /** out: a list to use again, for those who ask at every step. */
  private around<T>(map: Map<number, T[]>, x: number, z: number, cell: number, out: T[] = []): T[] {
    out.length = 0
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = map.get(key(x + i * cell, z + j * cell, cell)); if (l) for (const o of l) out.push(o) }
    return out
  }

  /** Picks the next way over a square, straight and free from end to end. */
  private stroll(w: Walker) {
    const { ground } = this.paths
    for (let tries = 0; tries < 10; tries++) {
      const a = w.heading + this.rnd.range(-1.3, 1.3) * (1 + tries * 0.25), far = this.rnd.range(12, 34), dx = Math.sin(a), dz = -Math.cos(a)
      let free = true
      for (let d = 1.5; d < far && free; d += 1.5) { const x = w.x + dx * d, z = w.z + dz * d; free = ground.wall(x, z) > 1.2 && ground.road(x, z) < -0.8 && ground.firm(x, z) }
      // Nor through a bench, or a kiosk.
      for (let d = 0.8; d < far && free; d += 0.6) { const x = w.x + dx * d, z = w.z + dz * d; for (const p of this.around(this.posts, x, z, 4, this.obstacles)) if ((p.x - x) ** 2 + (p.z - z) ** 2 < (p.r + 0.25) ** 2) { free = false; break } }
      if (!free) continue
      w.doing = 'roam'; w.since = 0; w.goal = [w.x + dx * far, w.z + dz * far]
      return true
    }
    return false
  }
  /** Back to the nearest line along the houses, in the way one is going, as far from them as one is. */
  private join(w: Walker) {
    let best = 1e9, line = -1, seg = 0
    for (const [l, i] of this.around(this.lines, w.x, w.z, 12)) {
      const c = this.paths.walks[l], [d] = nearest(c[i], c[i + 1], w.x, w.z)
      if (d < best) { best = d; line = l; seg = i }
    }
    if (line < 0) { w.since = 1e3; return }
    const c = this.paths.walks[line], vx = w.vx, vz = w.vz, to = (c[seg + 1][0] - c[seg][0]) * vx + (c[seg + 1][1] - c[seg][1]) * vz, was = w.heading
    this.follow(w, line, seg, Math.abs(to) < 0.05 ? (this.rnd.chance(0.5) ? 1 : -1) : Math.sign(to))
    w.heading = was; w.vx = vx; w.vz = vz
    w.lane = this.rnd.next()
  }

  /** cars: what rolls near by, for those who cross without a light. */
  step(dt: number, clock: number, rider: Rider, focus: { x: number; z: number }, cars: { x: number; z: number; heading: number; v: number }[]) {
    // Who rides sees far ahead but not behind; a still picture sees all around.
    const rides = Math.hypot(rider.x - focus.x, rider.z - focus.z) < 30, fx = Math.sin(rider.heading), fz = -Math.cos(rider.heading)
    const unseen = (x: number, z: number) => { const dx = x - focus.x, dz = z - focus.z, d = Math.hypot(dx, dz); return d > (rides ? (dx * fx + dz * fz > 0.3 * d ? 106 : 36) : 58) }
    this.counted = false
    let brought = 0
    const turn = (this.pictures = (this.pictures + 1) % 2)
    for (const w of this.walkers) {
      if (w.lead) {
        // Whoever has lost the other goes on alone.
        if (w.lead.x > 9e4 || Math.hypot(w.x - w.lead.x, w.z - w.lead.z) > 7) { w.lead = null; this.join(w) }
        if (w.lead) { const at = w.lead.half; if (at !== turn) this.move(w, at < 0 ? dt : dt * 2, clock, rider, cars); continue }
      }
      const away = Math.hypot(w.x - focus.x, w.z - focus.z)
      if (away > REACH + 12 || w.since > 900) {
        if (w.x < 9e4) { this.counted = false; this.leave(w) }
        if (brought > 40) continue
        if (!this.counted) this.survey(focus)
        if (this.short < 1) continue
        brought++
        if (!this.bring(w, focus, unseen)) continue
      }
      // Far off, half of them take a step twice as long while the others wait for the next picture.
      w.half = away > FAR && dt < 0.035 ? w.id % 2 : -1
      if (w.half !== turn) this.move(w, w.half < 0 ? dt : dt * 2, clock, rider, cars)
    }
    this.even(focus, unseen)
  }

  private turnOf = 0
  private pictures = 0
  /** Who has strayed from a busy street into a quiet one goes back to where people are missing, once nobody looks. */
  private even(focus: { x: number; z: number }, unseen: (x: number, z: number) => boolean) {
    for (let n = Math.ceil(this.walkers.length / 200); n > 0; n--) {
      const w = this.walkers[this.turnOf = (this.turnOf + 1) % this.walkers.length]
      if (w.x > 9e4 || w.lead || w.doing !== 'walk' || !unseen(w.x, w.z)) continue
      if (!this.counted) this.survey(focus)
      const p = this.plots.get(key(w.x, w.z, PLOT))
      if (!p || p.here[WALK] <= p.want[WALK] * 1.25 + 1 || this.short < 12) continue
      this.leave(w)
      this.bring(w, focus, unseen)
    }
  }

  private move(w: Walker, dt: number, clock: number, rider: Rider, cars: { x: number; z: number; heading: number; v: number }[]) {
    if (w.doing === 'sit') return
    const { ground, walks } = this.paths
    w.since += dt
    let tx = w.x, tz = w.z, pace = w.pace
    const lead = w.lead
    if (lead) {
      // At the other's pace, a little faster or slower until one is beside.
      w.doing = lead.doing; w.since = 0
      const [sx, sz] = this.slot(w, lead), gx = lead.vx + (sx - w.x) * 1.7, gz = lead.vz + (sz - w.z) * 1.7
      pace = Math.min(Math.hypot(gx, gz), lead.pace * 1.6)
      if (pace < 0.14) pace = 0
      tx = w.x + gx; tz = w.z + gz
      w.look = lead.look
    } else if (w.doing === 'walk') {
      const c = walks[w.line]
      // Follow the line some steps ahead.
      let [, t] = nearest(c[w.seg], c[w.seg + 1], w.x, w.z), left = 1.9, i = w.seg
      for (let n = 0; n < 12; n++) {
        const a = c[i], b = c[i + 1], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, rest = w.way > 0 ? (1 - t) * long : t * long
        if (n === 1 && nearest(c[i], c[i + 1], w.x, w.z)[0] <= nearest(c[w.seg], c[w.seg + 1], w.x, w.z)[0] + 0.02) w.seg = i
        if (left <= rest) {
          t += (w.way * left) / long
          const beside = this.beside(w.line, i, t, w.way, w.lane)
          tx = a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / long) * w.way * beside; tz = a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / long) * w.way * beside
          break
        }
        left -= rest
        const ring = c[0][0] === c[c.length - 1][0] && c[0][1] === c[c.length - 1][1]
        i += w.way
        if (i < 0 || i > c.length - 2) {
          if (ring) i = i < 0 ? c.length - 2 : 0
          else { i = w.seg; tx = w.way > 0 ? c[c.length - 1][0] : c[0][0]; tz = w.way > 0 ? c[c.length - 1][1] : c[0][1]; if (Math.hypot(tx - w.x, tz - w.z) < 1.4) { this.turn(w); return } break }
        }
        t = w.way > 0 ? 0 : 1
      }
      // Now and then over the street.
      if (w.since > 2.5 && this.rnd.chance(dt * 0.9)) for (const [z, end] of this.around(this.ends, w.x, w.z, 12)) {
        const p = end ? z.b : z.a
        if (Math.hypot(p[0] - w.x, p[1] - w.z) < 6 && this.clear(w, p) && this.rnd.chance(0.5)) { this.head(w, z, end); break }
      }
    } else if (w.doing === 'roam') {
      ;[tx, tz] = w.goal
      if (Math.hypot(tx - w.x, tz - w.z) < 1.2 || w.since > 45) { if (!this.stroll(w)) this.join(w) }
    } else if (w.doing === 'kerb') {
      ;[tx, tz] = w.goal
      const z = w.zebra!, there = Math.hypot(tx - w.x, tz - w.z), o = w.from ? z.a : z.b
      if (there < 0.9) {
        w.look = Math.atan2(o[0] - w.x, -(o[1] - w.z))
        const long = Math.hypot(o[0] - w.x, o[1] - w.z)
        if (this.may(z, long / w.pace, clock, w, cars)) {
          w.doing = 'cross'; w.since = 0
          const side = this.rnd.range(-1.1, 1.1), nx = (o[1] - w.z) / long, nz = -(o[0] - w.x) / long
          w.goal = [o[0] + nx * side, o[1] + nz * side]
        } else pace = 0
      } else pace *= Math.min(1, there / 1.2 + 0.25)
      if (w.since > 60) this.join(w)
    } else if (w.doing === 'cross') {
      ;[tx, tz] = w.goal
      pace *= 1.12
      // Over is whoever has both feet on the other pavement.
      if (Math.hypot(tx - w.x, tz - w.z) < (ground.road(w.x, w.z) < -0.25 ? 1.6 : 0.5) || w.since > 30) { w.zebra = null; this.join(w) }
    } else pace = 0

    let dx = tx - w.x, dz = tz - w.z
    const l = Math.hypot(dx, dz) || 1
    dx = (dx / l) * pace; dz = (dz / l) * pace
    if (pace > 0) {
      // Others: pass on the right, keep an arm's length.
      const hx = w.vx, hz = w.vz, v = Math.hypot(hx, hz) || 1, fx = hx / v, fz = hz / v
      for (const o of this.around(this.near, w.x, w.z, 3, this.others)) {
        if (o === w || o === lead || o.lead === w || (lead && o.lead === lead)) continue
        const ox = o.x - w.x, oz = o.z - w.z, d = Math.hypot(ox, oz)
        if (d > 2.6 || d < 1e-4) continue
        const ahead = (ox * fx + oz * fz) / d
        const push = Math.exp(-(d - 0.55) / 0.28) * (ahead > -0.2 ? 0.9 : 0.35)
        dx -= (ox / d) * push; dz -= (oz / d) * push
        const facing = o.vx * fx + o.vz * fz
        if (ahead > 0.7 && facing < 0.4) { const s = ((2.6 - d) / 2.6) * 0.75; dx -= fz * s; dz += fx * s }
      }
      for (const p of this.around(this.posts, w.x, w.z, 4, this.obstacles)) {
        const ox = p.x - w.x, oz = p.z - w.z, d = Math.hypot(ox, oz), gap = d - p.r
        if (gap > 1.7 || d < 1e-4) continue
        const push = Math.min(Math.exp(-(gap - 0.42) / 0.16), 3)
        dx -= (ox / d) * push; dz -= (oz / d) * push
        const ahead = (ox * fx + oz * fz) / d, side = fx * oz - fz * ox
        // Around it on the side one is on already.
        if (ahead > 0.55 && Math.abs(side) < p.r + 0.5) { const s = (1.7 - gap) * 0.62 * (side > 0 ? 1 : -1); dx += fz * s; dz -= fx * s }
      }
    }
    // A bicycle: jump aside.
    const bx = w.x - rider.x, bz = w.z - rider.z, bike = Math.hypot(bx, bz)
    if (bike < 7) {
      const fx = Math.sin(rider.heading), fz = -Math.cos(rider.heading), along = bx * fx + bz * fz, side = bx * -fz + bz * fx
      if (along > -0.6 && along < 1.5 + rider.speed * 1.3 && Math.abs(side) < 1.15) {
        const s = (side >= 0 ? 1 : -1) * 2.6 * (1.15 - Math.abs(side) + 0.25)
        dx = dx * 0.4 - fz * s; dz = dz * 0.4 + fx * s
      }
    }
    // Houses and, but for those who cross, the carriageway.
    const e = 0.4, wall = ground.wall(w.x, w.z)
    if (wall < 0.9) {
      const gx = ground.wall(w.x + e, w.z) - ground.wall(w.x - e, w.z), gz = ground.wall(w.x, w.z + e) - ground.wall(w.x, w.z - e), g = Math.hypot(gx, gz) || 1, s = (0.9 - wall) * 2.6
      dx += (gx / g) * s; dz += (gz / g) * s
    }
    if (w.doing !== 'cross') {
      const road = ground.road(w.x, w.z), edge = w.doing === 'kerb' ? -0.3 : -0.45
      if (road > edge) {
        const gx = ground.road(w.x + e, w.z) - ground.road(w.x - e, w.z), gz = ground.road(w.x, w.z + e) - ground.road(w.x, w.z - e), g = Math.hypot(gx, gz) || 1, nx = gx / g, nz = gz / g
        // Nobody lets himself be pushed off the kerb.
        const out = Math.max(dx * nx + dz * nz, 0) + Math.min((road - edge) * 3, 2), slip = Math.max(w.vx * nx + w.vz * nz, 0)
        dx -= nx * out; dz -= nz * out
        w.vx -= nx * slip; w.vz -= nz * slip
      }
    }
    const most = bike < 7 ? 2.6 : pace > 0 ? (lead ? lead.pace * 1.6 : w.pace * 1.25) : 0.5, want = Math.hypot(dx, dz)
    if (want > most) { dx *= most / want; dz *= most / want }
    if (want < 0.12 && pace === 0) dx = dz = 0
    const k = 1 - Math.exp(-dt * 6)
    w.vx += (dx - w.vx) * k; w.vz += (dz - w.vz) * k
    let v = Math.hypot(w.vx, w.vz)
    if (v < 0.06 && pace === 0) v = w.vx = w.vz = 0
    this.set(w, w.x + w.vx * dt, w.z + w.vz * dt)
    w.walked += v * dt
    const face = v > 0.25 ? Math.atan2(w.vx, -w.vz) : w.doing === 'stand' || w.doing === 'kerb' ? w.look : w.heading
    w.heading = angle(w.heading + angle(face - w.heading) * (1 - Math.exp(-dt * 7)))
    w.rest += ((v > 0.25 ? 0 : 1) - w.rest) * (1 - Math.exp(-dt * 7))
  }

  /** At the end of a line: over the street if there is a way, or back. */
  private turn(w: Walker) {
    for (const [z, end] of this.around(this.ends, w.x, w.z, 12)) if (Math.hypot((end ? z.b : z.a)[0] - w.x, (end ? z.b : z.a)[1] - w.z) < 12 && this.clear(w, end ? z.b : z.a)) { this.head(w, z, end); return }
    w.way *= -1
    w.since = 0
  }
  private head(w: Walker, z: Zebra, end: 0 | 1) {
    const p = end ? z.b : z.a, o = end ? z.a : z.b, long = Math.hypot(o[0] - p[0], o[1] - p[1]), side = this.rnd.range(-1.2, 1.2)
    w.doing = 'kerb'; w.zebra = z; w.from = end; w.since = 0
    w.goal = [p[0] + ((o[1] - p[1]) / long) * side, p[1] - ((o[0] - p[0]) / long) * side]
  }
  /** Nothing but pavement between here and there. */
  private clear(w: Walker, p: Spot) {
    const { ground } = this.paths
    for (let t = 0.2; t < 1; t += 0.2) { const x = w.x + (p[0] - w.x) * t, z = w.z + (p[1] - w.z) * t; if (ground.wall(x, z) < 0.4 || ground.road(x, z) > 0) return false }
    return true
  }
  /** Whether to step onto the zebra: the cars have red for long enough, or none is coming. */
  private may(z: Zebra, takes: number, clock: number, w: Walker, cars: { x: number; z: number; heading: number; v: number }[]) {
    if (z.light >= 0) return !green(z.light, clock) && phase(z.light, clock) > GREEN + 0.04 && (1 - phase(z.light, clock)) * ROUND > Math.min(takes * 0.8, 14)
    if (w.since > 9) return true
    const mx = (z.a[0] + z.b[0]) / 2, mz = (z.a[1] + z.b[1]) / 2
    return !cars.some((c) => { const dx = mx - c.x, dz = mz - c.z, d = Math.hypot(dx, dz); return c.v > 1 && d < 5 + c.v * 2.2 && dx * Math.sin(c.heading) - dz * Math.cos(c.heading) > 0 })
  }
}

const missing = (p: Plot, kind: number) => Math.max(p.want[kind] - p.here[kind], 0) * SOONER[kind]
/** What somebody has come for. */
const sort = (w: Walker) => (w.doing === 'sit' ? SIT : w.doing === 'roam' ? YARD : w.doing !== 'stand' ? WALK : w.waits ? WAIT : YARD)
const key = (x: number, z: number, cell: number) => (Math.floor(x / cell) + 2048) * 65536 + Math.floor(z / cell) + 2048
function push<T>(map: Map<number, T[]>, k: number, v: T) { const l = map.get(k); if (l) l.push(v); else map.set(k, [v]) }
/** The squares a stretch passes through. */
function along(a: Spot, b: Spot, cell: number) {
  const out = new Set<number>(), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (cell / 3)) + 1
  for (let i = 0; i <= n; i++) out.add(key(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, cell))
  return out
}
function nearest(a: Spot, b: Spot, x: number, z: number): [number, number] {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)))
  return [Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z), t]
}
