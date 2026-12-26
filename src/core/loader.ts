/** Fetches files away from the main thread, which would let the line run dry while it builds the city. */
import { serve } from './crew'
import { take, type Job } from './take'

serve(({ job, base }: { job: Job; base: string }) => take(job, base))
