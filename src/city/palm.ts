/** Windmill palms: a rough trunk under a head of leaves like fans, the oldest of them dry and hanging. */
import { small } from '../core/small'
import { own } from './espana/houses/plan'
import { paint, type P3, type Shape } from './shape'

/** Chance, always the same for the same number. */
const dice = (i: number) => own(i, 1)
const BARK = paint([0.105, 0.078, 0.052], 'plain', { rough: 0.95 }), HUSK = paint([0.19, 0.145, 0.09], 'plain', { rough: 0.95 }), STALK = paint([0.12, 0.17, 0.05], 'plain', { rough: 0.6 }), FAN = [paint([0.09, 0.165, 0.05], 'plain', { rough: 0.55 }), paint([0.12, 0.2, 0.062], 'plain', { rough: 0.55 }), paint([0.07, 0.135, 0.045], 'plain', { rough: 0.6 })], DRY = paint([0.2, 0.155, 0.075], 'plain', { rough: 0.8 })

/** A leaf like a fan at the end of its stalk: from the crown out along `a`, rising by `lift`. */
function frond(s: Shape, high: number, a: number, lift: number, long: number, seed: number) {
  const c = Math.cos(a), n = Math.sin(a), rays = small ? 7 : 14, size = 0.6 + dice(seed) * 0.16, way = (r: number, y: number, side = 0): P3 => [c * r - n * side, high + y, n * r + c * side]
  // The stalk bends under its leaf.
  const tip: [number, number] = [Math.cos(lift) * long, Math.sin(lift) * long - long * 0.14], knee: [number, number] = [Math.cos(lift) * long * 0.55, Math.sin(lift) * long * 0.6]
  s.tube([way(0.06, 0), way(...knee), way(...tip)], [0.022, 0.016, 0.011], lift < -0.6 ? DRY : STALK, 3)
  const paint = lift < -0.6 ? DRY : FAN[seed % 3], fall = lift - 0.5 - dice(seed + 3) * 0.3, out: P3[] = Array.from({ length: rays * 2 + 1 }, (_, i) => {
    const t = (i / (rays * 2) - 0.5) * 3.5, r = i % 2 ? size * 0.4 : size * (0.94 + dice(seed * 7 + i) * 0.12), f = Math.cos(t) * r, droop = i % 2 ? 0 : 0.1 + Math.abs(t) * 0.05
    return way(tip[0] + f * Math.cos(fall), tip[1] + f * Math.sin(fall) - droop, Math.sin(t) * r)
  }), hub = way(...tip)
  for (let i = 0; i + 1 < out.length; i++) s.flat([hub, out[i], out[i + 1]], paint, true)
}
/** high: its trunk, up to where the leaves come out; seed: which of them it is; fall: how far round to the ground its leaves hang, less for a young one. */
export function palm(s: Shape, high: number, seed: number, fall = 2.35) {
  const n = small ? 14 : 26, lean = (dice(seed) - 0.5) * 0.25
  s.tube([[0, -0.2, 0], [lean * 0.4, high * 0.5, 0], [lean, high, 0]], [0.14, 0.115, 0.15], BARK, 8); if (!small) for (let i = 0; i < 26; i++) { const v = high * (0.45 + (i / 26) * 0.55), a = i * 2.4, r = 0.13 + (i / 26) * 0.07, x = lean * (v / high); s.bar([x + Math.cos(a) * r * 0.7, v - 0.16, Math.sin(a) * r * 0.7], [x + Math.cos(a) * r * 1.35, v + 0.08, Math.sin(a) * r * 1.35], 0.09, 0.03, HUSK, [Math.cos(a), 0, Math.sin(a)]) }
  const y = s.place([0, 0, 0]), turn = s.turn; s.stand(y[0] + lean * Math.cos(turn), y[1], y[2] + lean * Math.sin(turn), turn)
  // From leaves that stand up in the middle to dry ones that hang against the trunk.
  for (let i = 0; i < n; i++) { const t = i / (n - 1); frond(s, high - 0.05 - t * 0.35, i * 2.39996 + dice(seed + i) * 0.4, 1.35 - t * fall, 0.85 + Math.sin(t * Math.PI) * 0.3, seed * 31 + i) }
}
