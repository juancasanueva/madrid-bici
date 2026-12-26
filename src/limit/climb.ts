/** Finds out how much memory a page may take: a little more every time, and every step is written down before it is taken. A page that is thrown out finds there how far it came. */

export const KINDS = ['graphics', 'script', 'both'] as const
export type Kind = (typeof KINDS)[number]
/** null: it is still going on. */
export type Finish = 'thrown out' | 'refused' | 'lost' | 'enough' | null
/** In MB. */
export interface Climb { held: number; tried: number; end: Finish; why?: string }

export interface Way {
  step: number
  most: number
  /** Takes so much more and keeps it. An error with `lost` tells that the graphics card is gone. */
  take(mb: number): Promise<void>
  note(c: Climb): void
  /** The browser needs a moment to keep what was noted, and to count what was taken. */
  rest(): Promise<void>
}
export async function climb({ step, most, take, note, rest }: Way): Promise<Climb> {
  const c: Climb = { held: 0, tried: 0, end: null }
  while (c.held + step <= most) {
    c.tried = c.held + step
    note(c)
    await rest()
    try { await take(step) } catch (error) {
      c.end = (error as { lost?: boolean })?.lost ? 'lost' : 'refused'
      c.why = String((error as Error)?.message ?? error)
      note(c)
      return c
    }
    c.held = c.tried
  }
  c.end = 'enough'
  note(c)
  return c
}

const KEY = 'madrid-limit', ENDS: unknown[] = ['thrown out', 'refused', 'lost', 'enough', null]
const sound = (c: any): c is Climb => typeof c?.held === 'number' && typeof c.tried === 'number' && ENDS.includes(c.end)

/** What was measured so far. The browser keeps it, also when it throws the page out. */
export class Climbs {
  private all: Partial<Record<Kind, Climb>> = {}

  constructor(private readonly box: () => Pick<Storage, 'getItem' | 'setItem'> = () => localStorage) {
    try {
      const kept = JSON.parse(this.box().getItem(KEY) ?? '{}')
      // What nobody ended was ended by the browser.
      for (const kind of KINDS) if (sound(kept?.[kind])) this.all[kind] = { ...kept[kind], end: kept[kind].end ?? 'thrown out' }
    } catch { /* private windows keep nothing */ }
  }

  get(kind: Kind) { return this.all[kind] }
  set(kind: Kind, c: Climb) { this.all[kind] = { ...c }; this.write() }
  /** What is still to be measured. */
  get next(): Kind | null { return KINDS.find((kind) => !this.all[kind]) ?? null }
  clear() { this.all = {}; this.write() }
  /** Somebody goes away: what was not finished says nothing. */
  leave() {
    for (const kind of KINDS) if (this.all[kind]?.end === null) delete this.all[kind]
    this.write()
  }
  private write() { try { this.box().setItem(KEY, JSON.stringify(this.all)) } catch { /* it holds as long as the page */ } }
}

export function tellClimb({ held, tried, end, why }: Climb) {
  if (end === null) return `measuring, ${held} MB so far`
  if (end === 'enough') return `${held} MB were fine, more was not tried`
  return `${held} MB were fine, ${end === 'lost' ? 'graphics lost' : end} at ${tried} MB${why ? `: ${why}` : ''}`
}
