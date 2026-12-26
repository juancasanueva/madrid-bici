/** Files of the game. What the first picture needs is asked for ahead, all at once (see needs.ts), and lies ready when somebody wants it. */
import type { Pack } from './pack'
import { take, type Job, type Squares } from './take'

export type { Pack } from './pack'
export type { Job, Squares } from './take'

interface Asked { job: Job; answer: Promise<any>; come: (out: any) => void; lose: (error: unknown) => void }
const name = (job: Job) => JSON.stringify(job)

/** Files in the order they are needed, a few at a time: side by side they would all be late. */
export class Line {
  private readonly queue: Asked[] = []
  private readonly early = new Map<string, Asked>()
  private busy = 0
  private asked = 0
  private come = 0
  /** Told which share of what was asked for has come. */
  onCome: (share: number) => void = () => {}

  get share() { return this.asked ? this.come / this.asked : 0 }

  constructor(private readonly fetch: (job: Job) => Promise<unknown>, private readonly lanes: number) {}

  ahead(jobs: Job[]) { for (const job of jobs) if (!this.early.has(name(job))) this.early.set(name(job), this.ask(job)) }

  /** The file. One asked for ahead is handed out once. later: it keeps its place in the line. */
  get(job: Job, later = false): Promise<any> {
    const key = name(job), early = this.early.get(key)
    this.early.delete(key)
    if (!early) return this.ask(job, !later).answer
    if (later) return early.answer
    // Somebody waits for it now: it comes before what is only fetched ahead.
    const at = this.queue.indexOf(early)
    if (at > 0) this.queue.unshift(...this.queue.splice(at, 1))
    return early.answer
  }

  private ask(job: Job, first = false) {
    const asked = { job } as Asked
    asked.answer = new Promise((come, lose) => { asked.come = come; asked.lose = lose })
    // Who asked ahead hears of a loss when wanting the file.
    asked.answer.catch(() => {})
    this.asked++
    if (first) this.queue.unshift(asked)
    else this.queue.push(asked)
    this.next()
    return asked
  }
  private next() {
    while (this.busy < this.lanes && this.queue.length) {
      const { job, come, lose } = this.queue.shift()!
      this.busy++
      this.fetch(job).then(come, lose).finally(() => { this.busy--; this.come++; this.onCome(this.share); this.next() })
    }
  }
}

/** Hands files to a few workers in turn. */
function workers(many: number) {
  const waiting = new Map<number, { come: (out: unknown) => void; lose: (error: Error) => void; job: Job }>(), base = document.baseURI
  let id = 0
  const here = (n: number) => { const w = waiting.get(n)!; waiting.delete(n); take(w.job, base).then(({ out }) => w.come(out), w.lose) }
  const crew = Array.from({ length: many }, () => {
    const worker = new Worker(new URL('./loader.ts', import.meta.url), { type: 'module' }), own = new Set<number>()
    let gone = false
    worker.onmessage = ({ data }) => {
      const w = waiting.get(data.id)!
      waiting.delete(data.id); own.delete(data.id)
      if (data.lost) w.lose(new Error(data.lost))
      else w.come(data.out)
    }
    // A worker that does not run leaves its files to the main thread.
    worker.onerror = () => { gone = true; for (const n of own) here(n); own.clear() }
    return (n: number, job: Job) => { if (gone) return here(n); own.add(n); worker.postMessage({ id: n, job, base }) }
  })
  return (job: Job) => new Promise<unknown>((come, lose) => { waiting.set(++id, { come, lose, job }); crew[id % many](id, job) })
}

let made: Line | null = null
export const line = () => (made ??= new Line(workers(3), 10))

export const bytes = (path: string): Promise<ArrayBuffer> => line().get({ path, kind: 'bytes' })
export const floats = async (path: string) => new Float32Array(await bytes(path))
export const json = async <T>(path: string): Promise<T> => JSON.parse(new TextDecoder().decode(await bytes(path)))
export const packed = (path: string): Promise<Pack> => line().get({ path, kind: 'pack' })
/** A pack of people with the movements of their bones. */
export const moving = (path: string): Promise<Pack> => line().get({ path, kind: 'moves' })
export const picture = (path: string, later = false): Promise<ImageBitmap> => line().get({ path, kind: 'picture' }, later)
/** For surfaces that are painted while the city is built: they let what it is built from pass. */
export const squares = (path: string, wide: number, deep = wide, woven = 0): Promise<Squares> => line().get({ path, kind: 'squares', wide, deep, woven }, true)
