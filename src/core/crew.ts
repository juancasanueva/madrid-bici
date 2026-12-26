/** Work done beside the main thread, which has the city to build. */
export interface Done { out: any; give: Transferable[] }

/** A few workers that take jobs in turn. What a worker cannot do because none runs here is done on the main thread. */
export class Crew<J> {
  private readonly waiting = new Map<number, { come: (out: any) => void; lose: (error: Error) => void; job: J }>()
  private readonly hands: { worker: Worker; own: Set<number>; gone: boolean }[]
  private id = 0

  constructor(spawn: () => Worker, many: number, private readonly work: (job: J) => Promise<Done>) {
    this.hands = Array.from({ length: many }, () => {
      const hand = { worker: spawn(), own: new Set<number>(), gone: false }
      hand.worker.onmessage = ({ data }) => {
        const w = this.waiting.get(data.id)
        // Sent home in the middle of its work: that is done here by now.
        if (!w || hand.gone) return
        this.waiting.delete(data.id); hand.own.delete(data.id)
        if (data.lost) w.lose(new Error(data.lost))
        else w.come(data.out)
      }
      hand.worker.onerror = () => { hand.gone = true; for (const n of hand.own) this.here(n); hand.own.clear() }
      return hand
    })
  }

  do(job: J): Promise<any> {
    return new Promise((come, lose) => {
      const id = ++this.id, hand = this.hands[id % this.hands.length]
      this.waiting.set(id, { come, lose, job })
      if (hand.gone) return this.here(id)
      hand.own.add(id)
      hand.worker.postMessage({ id, job })
    })
  }
  /** Whatever still comes is done on the main thread. */
  dismiss() { for (const hand of this.hands) { hand.worker.terminate(); hand.gone = true; for (const n of hand.own) this.here(n); hand.own.clear() } }

  private here(id: number) { const w = this.waiting.get(id)!; this.waiting.delete(id); this.work(w.job).then(({ out }) => w.come(out), w.lose) }
}

/** The other end: what a worker does with each job. What it makes is given away, not copied. */
export function serve<J>(work: (job: J) => Promise<Done>) {
  onmessage = async ({ data: { id, job } }: MessageEvent<{ id: number; job: J }>) => {
    try {
      const { out, give } = await work(job)
      postMessage({ id, out }, { transfer: give })
    } catch (error) {
      postMessage({ id, lost: String((error as Error)?.message ?? error) })
    }
  }
}
