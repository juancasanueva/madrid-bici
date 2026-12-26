/** The light on the ground takes a second to work out: this is done beside the main thread, which goes on building. */
import { Field, H, W } from '../city/map'
import type { Crown } from '../city/trees'
import { Crew, type Done } from '../core/crew'
import { Lamplight, shares, type Lamp } from './lamps'
import { marks, type Pool, type Standing } from './marks'

export type Task =
  /** A part of the map, from one strip of the lamplight to another. */
  | { kind: 'lamps'; lamps: Lamp[]; near: Uint8Array; from: number; to: number }
  | { kind: 'marks'; crowns: Standing[]; sun: number[]; pools: Pool[] }

/** The lamps and what they shine on, as `Bake` wants them. */
export type Lit = Pick<Lamplight, 'lamps' | 'data'>

export async function work(task: Task): Promise<Done> {
  if (task.kind === 'marks') { const out = marks(task.crowns, task.sun, task.pools); return { out, give: [out.buffer] } }
  const field = new Field(task.near), light = new Lamplight(task.lamps, W, H, (x, z) => field.wall(x, z), task.from, task.to)
  while (!light.done) light.step()
  return { out: light.data, give: [light.data.buffer] }
}

export class Aside {
  /** As many share the lamps, and one paints the ground. */
  private static readonly SHARE = 3
  private readonly crew = new Crew<Task>(() => new Worker(new URL('./aside-worker.ts', import.meta.url), { type: 'module' }), Aside.SHARE + 1, work)

  marks(crowns: Crown[], sun: number[], pools: Pool[], foot: (x: number, z: number) => number): Promise<Uint8Array<ArrayBuffer>> {
    return this.crew.do({ kind: 'marks', crowns: crowns.map((c) => ({ ...c, foot: foot(c.x, c.z) })), sun, pools })
  }
  async lamplight(lamps: Lamp[], { data: near }: Field): Promise<Lit> {
    const data = new Uint16Array(W * H * 8), parts = shares(lamps, H, Aside.SHARE)
    await Promise.all(parts.map(async ([from, to]) => {
      const part: Uint16Array = await this.crew.do({ kind: 'lamps', lamps, near, from, to }), half = part.length / 2
      data.set(part.subarray(0, half), from * W * 4)
      data.set(part.subarray(half), (from + H) * W * 4)
    }))
    return { lamps, data }
  }
  dismiss() { this.crew.dismiss() }
}
