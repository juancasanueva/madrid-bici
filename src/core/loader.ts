/** Fetches files away from the main thread, which would let the line run dry while it builds the city. */
import { take, type Job } from './take'

onmessage = async ({ data: { id, job, base } }: MessageEvent<{ id: number; job: Job; base: string }>) => {
  try {
    const { out, give } = await take(job, base)
    postMessage({ id, out }, { transfer: give })
  } catch (error) {
    postMessage({ id, lost: String((error as Error)?.message ?? error) })
  }
}
