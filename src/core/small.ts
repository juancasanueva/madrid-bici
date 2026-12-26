/** Phones and tablets have little memory, and throw out a page that wants too much. They get a smaller city: pictures half as wide and high, a coarser map of the roofs, fewer people and cars. */
import type { Job } from './take'

/** What lies in public/small as well, made by tools/assets/halves.py. */
export const HALVED = [
  'look/surface-colour.avif', 'look/surface-relief.avif', 'look/walls-colour.avif', 'look/walls-relief.avif', 'look/rooms.avif',
  'look/people.avif', 'look/people-relief.avif', 'look/leaves.avif', 'look/fresco.avif', 'look/sky.webp', 'look/sky-evening.webp',
  'look/signs.webp', 'look/cockpit-bake.avif', 'look/cockpit-glove-n.avif', 'city/air.avif', 'city/rim.avif', 'city/far.avif',
]

/** An iPad says it is a Mac, but no Mac can be touched. asked: ?small=1 or ?small=0. */
export const handheld = ({ vendor, maxTouchPoints }: { vendor?: string; maxTouchPoints?: number }, coarse: boolean, asked: string | null) =>
  asked === null ? (maxTouchPoints ?? 0) > 1 && (coarse || !!vendor?.startsWith('Apple')) : asked !== '0'

export const small = typeof document !== 'undefined' && typeof matchMedia !== 'undefined' && typeof location !== 'undefined'
  && handheld(navigator, matchMedia('(pointer: coarse)').matches, new URLSearchParams(location.search).get('small'))

/** Metres from one point to the next on the maps of light that are worked out for the whole city. */
export const APART = small ? 2 : 1

/** Points along the side of a halved picture. */
export const dots = (whole: number) => (small ? whole / 2 : whole)

/** So many steps sooner a halved picture is as coarse as the whole one. */
export const sooner = small ? 1 : 0

/** The same file for a small city. */
export const lesser = (job: Job, on = small): Job => (on && HALVED.includes(job.path) ? { ...job, path: `small/${job.path}` } : job)
