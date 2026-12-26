/** Notes how far the game gets. A phone throws out a page that wants too much without a word; the next start reads here where that was. */

/** left: somebody closed the page or went to another app. null: it was still running when the notes end. */
type End = 'left' | 'failed' | 'lost' | null
export interface Start {
  /** What was begun, and how many seconds after the start. */
  steps: [what: string, at: number][]
  /** Seconds after the start of the last sign of life. */
  till: number
  end: End
  why?: string
  /** The first thing the graphics card complained of. */
  fault?: string
  /** Pictures a second, lately. */
  pace?: number
}
const KEY = 'madrid-diary', tenths = (n: number) => Math.round(n * 10) / 10
/** An error of the graphics card may bring half a shader along. */
const LONG = 400

const sound = (s: any): s is Start => Array.isArray(s?.steps) && s.steps.every((l: any) => typeof l?.[0] === 'string' && typeof l[1] === 'number') && typeof s.till === 'number' && [null, 'left', 'failed', 'lost'].includes(s.end)

/** Whether the browser threw the page out. */
export const crashed = (s: Start | null) => !!s && s.end === null

export class Diary {
  /** The start before this one. */
  readonly last: Start | null = null
  private now: Start = { steps: [], till: 0, end: null }
  private from = 0
  private seen: { frames: number; at: number } | null = null

  constructor(private readonly box: () => Pick<Storage, 'getItem' | 'setItem'> = () => localStorage, private readonly clock = () => performance.now() / 1000) {
    try {
      const kept = JSON.parse(this.box().getItem(KEY) ?? 'null')
      if (sound(kept)) this.last = kept
    } catch { /* private windows keep nothing */ }
  }

  begin() {
    this.now = { steps: [], till: 0, end: null }
    this.from = this.clock()
    this.seen = null
    this.write()
  }
  /** This start, so far. */
  get start(): Start { return { ...this.now, steps: [...this.now.steps] } }
  /** What went wrong stays the last word. */
  private get over() { return this.now.end === 'failed' || this.now.end === 'lost' }

  /** What is begun now. It is written down before it is done. */
  note(what: string) {
    if (this.over) return
    this.now.steps.push([what, this.since()])
    this.beat()
  }
  /** A sign of life. frames: pictures drawn since the start. */
  beat(frames?: number) {
    if (this.over) return
    this.now.till = this.since()
    if (frames !== undefined) {
      const at = this.clock(), { seen } = this
      if (seen && at > seen.at) this.now.pace = Math.round((frames - seen.frames) / (at - seen.at))
      this.seen = { frames, at }
    }
    this.write()
  }
  fault(why: string) {
    if (this.now.fault) return
    this.now.fault = why.slice(0, LONG)
    this.write()
  }
  stop(end: 'failed' | 'lost', why: string) {
    if (this.over) return
    this.now.till = this.since()
    this.now.end = end
    this.now.why = why.slice(0, LONG)
    this.write()
  }
  leave() { this.turn(null, 'left') }
  back() { this.seen = null; this.turn('left', null) }

  private turn(from: End, to: End) {
    if (this.now.end !== from) return
    this.now.end = to
    this.write()
  }
  private since() { return tenths(this.clock() - this.from) }
  private write() { try { this.box().setItem(KEY, JSON.stringify(this.now)) } catch { /* then nobody will read it */ } }
}

export function tellStart(s: Start) {
  const how = { left: 'Closed', failed: 'Went wrong', lost: 'Lost the graphics' }, what = s.steps.at(-1)?.[0] ?? 'starting'
  return `${s.end ? how[s.end] : 'Stopped'} while ${what}, about ${Math.round(s.till)} seconds after the start${s.pace === undefined ? '' : `, at ${s.pace} pictures a second`}${s.why ? `: ${s.why}` : '.'}`
}

/** Writes a sign of life every second, and knows the end of a visit from a crash. frames: pictures drawn so far, once there are any. */
export function attend(diary: Diary, frames: () => number | undefined) {
  diary.begin()
  addEventListener('error', (e) => { if (e.message) diary.fault(e.message) })
  const pulse = () => { if (document.visibilityState === 'visible') diary.beat(frames()) }
  setInterval(pulse, 1000)
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') diary.back(); else diary.leave() })
  addEventListener('pagehide', () => diary.leave())
  addEventListener('pageshow', (e) => { if (e.persisted) diary.back() })
}
