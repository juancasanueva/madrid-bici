/** Phones and tablets have little memory, and throw out a page that wants too much. They get a smaller city: smaller pictures, a coarser map of the roofs, fewer people and cars. */
import type { Job } from './take'

/** What lies in public/small as well, made by tools/assets/halves.py: half as wide and high, or a quarter where a phone shows no difference. */
export const LESSER: Record<string, 2 | 4> = {
  'look/surface-colour.avif': 2, 'look/surface-relief.avif': 2, 'look/walls-colour.avif': 2, 'look/walls-relief.avif': 2, 'look/rooms.avif': 2,
  'look/people.avif': 2, 'look/people-relief.avif': 2, 'look/leaves.avif': 2, 'look/fresco.avif': 2, 'look/sky.webp': 2, 'look/sky-evening.webp': 2,
  'look/signs.webp': 2, 'look/fleet.webp': 2, 'look/posters.webp': 2,
  'look/cockpit-bake.avif': 4, 'look/cockpit-glove-n.avif': 4, 'look/cockpit-glove.avif': 2, 'look/cockpit-skin.avif': 2, 'look/cockpit-skin-n.avif': 2,
  'city/air.avif': 4, 'city/rim.avif': 4, 'city/far.avif': 2,
}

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

/** Sides of a round thing on a small screen: about three fifths. What has eight or fewer was meant to have corners and keeps them. */
export const sides = (n: number, on = small) => (on && n > 8 ? Math.max(8, Math.round(n * 0.3) * 2) : n)
/** The same for tubes, which are thinner: three are enough for the thinnest. */
export const strands = (n: number, on = small) => (on ? Math.max(3, Math.ceil(n * 0.6)) : n)

/** The same file for a small city. */
export const lesser = (job: Job, on = small): Job => (on && job.path in LESSER ? { ...job, path: `small/${job.path}` } : job)
