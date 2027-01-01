/** The walk of the statues: box cut into frames with scrolls, rounds and lozenges on pale gravel, flowers in the rounds, kings and queens of stone to both sides, benches and lamps before the rows of chestnuts. */
import { small } from '../../core/small'
import { bench, lantern } from '../botanico/walks'
import type { Town } from '../data'
import { BOX, hedge } from '../leafy'
import { block, FOOT, HIGH } from '../oriente/kings'
import type { Figure } from '../oriente/figures'
import { paint } from '../shape'
import { divided, fence, type Thing } from '../thing'
import { along, beside, WALK } from './places'
import { at, corners, SMOOTH, WORN, type Ground } from './plan'
import { glowing, lighted, seated, type Standing } from './walks'

/** The posts of its lamps, painted black as all over the park. */
export const BLACK = paint([0.02, 0.024, 0.022], 'plain', { rough: 0.5, metal: 0.3 })
/** No two alike side by side; the sixth of them is a queen. */
const WHO = 'afbdecfadbfcea'
/** Hedges: the frame, what is drawn in it, and how high. */
const FRAME = 0.62, DRAWN = 0.52, TALL = 0.6, LOW = 0.48

/** Lamps in the rows of trees, benches before them, metres along the walk; none where a statue stands. */
const LAMPS = [-142, -126, -108, -91, -70, -50, -30, -10, 10, 30, 50, 70, 88, 107, 124].map((u, i) => [u, i % 2 ? -11.3 : 11.3]).concat([-134, -100, -60, -20, 20, 60, 97, 131].map((u, i) => [u, i % 2 ? 11.3 : -11.3])).map(([u, w]) => along(u, w))
const BENCHES: Standing[] = [-116, -99, -82, -60, -40, -20, 0, 20, 40, 60, 80, 98, 116].flatMap((u, i) => (i % 3 ? [1, -1] : [i % 2 ? 1 : -1]).map((e) => { const [x, z] = along(u + e * 3, e * 10.9); return { x, z, turn: WALK.turn + (e > 0 ? Math.PI : 0) } }))

export const walk = ({ park }: Town, lies: Ground): Thing[] => {
  const kings = park.statues.map(([x, z], i) => { const [, w] = beside(x, z); return { x, z, turn: WALK.turn + (w > 0 ? Math.PI : 0), who: WHO[i] } })
  const benches = BENCHES.filter((b) => kings.every((k) => Math.hypot(k.x - b.x, k.z - b.z) > 3.2)), lamps = LAMPS.filter((l) => kings.every((k) => Math.hypot(k.x - l[0], k.z - l[1]) > 2.4))
  return [
    {
      name: 'kings of the Retiro', holes: [], lamps: [], until: 420,
      posts: kings.flatMap((k) => fence(corners(k, [-FOOT + 0.25, FOOT - 0.25, -FOOT + 0.25, FOOT - 0.25]), 0.35, true)), room: kings.map(({ x, z }) => ({ x, z, r: 1.6 })),
      build(s, ground) { for (const k of kings) { at(s, ground, k.x, k.z, k.turn); block(s) } s.stand(0, 0, 0) },
      figures: (ground) => kings.map(({ x, z, turn, who }): Figure => ({ name: `king_${who}` as Figure['name'], x, y: ground(x, z) + HIGH + 0.02, z, turn, of: 'weathered' })),
    },
    {
      name: 'box of the walk of the statues', until: 260, holes: [], lamps: [], room: [],
      posts: [...park.frames.flatMap((l) => divided([...l, l[0]], 1.1)), ...park.shapes.flatMap((l) => divided([...l, l[0]], 1)), ...park.scrolls.flatMap((l) => divided(l, 1))].map(([x, z]) => ({ x, z, r: 0.38 })),
      build() {},
      leafy(s, ground) {
        const low = (x: number, z: number) => ground(x, z) - 0.03
        for (const l of park.frames) hedge(s, l, low, FRAME, TALL, BOX, { closed: true, step: small ? 2.6 : 1.5 })
        for (const l of park.shapes) hedge(s, l, low, DRAWN, LOW, BOX, { closed: true, step: small ? 1.6 : 0.8 })
        for (const l of park.scrolls) hedge(s, l, low, DRAWN, LOW, BOX, { step: small ? 1.6 : 0.8 })
      },
    },
    {
      name: 'lamps and benches of the walk of the statues', until: 230, holes: [], halos: glowing(lamps, lies), ...lighted(lamps), ...seated(benches),
      posts: [...lighted(lamps).posts, ...seated(benches).posts], room: [...lighted(lamps).room, ...seated(benches).room],
      build(s, ground) {
        for (const [x, z] of lamps) { at(s, ground, x, z, WALK.turn); lantern(s, BLACK) }
        for (const b of benches) { at(s, ground, b.x, b.z, b.turn); bench(s, SMOOTH, WORN) }
        s.stand(0, 0, 0)
      },
    },
  ]
}
