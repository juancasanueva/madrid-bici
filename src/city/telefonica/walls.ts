/** The pale walls of the Edificio Telefónica over its street floors: plain windows in rows; at the corners carved ones under a cornice that rises in a wave over each, shells and urns on it; strips that go up higher in the side streets; the floors that are set back, with consoles and scrolls along their edges; the shaped gables over them. */
import { small } from '../../core/small'
import { before, block, both, carve, moulding, on, plain, shelf, slab, tendril } from '../canalejas/plan'
import { side } from '../correos/plan'
import { dragged } from '../cibeles/masonry'
import { lid, run } from '../espana/mould'
import { from } from '../laredo/places'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { CUT, FOURTEEN, FUENCARRAL, HIGH, LOW, RISE, STRIP, TWELVE, UPPER, VALVERDE, VIA } from './places'
import { UPSTAIRS } from './door'
import { ASHLAR, AXIS, BAND, CARVED, COLUMNS, console, CORNICE, EAVES, floors, FOOTLINE, grow, HALF, HIGHS, hole, LEDGE, light, NOBLE, noble, obelisk, ROOF, ROWS, SEAM, SLIM, STONE, STREET, STRING, STRIPS, TOPS, under, urn, volute, WAVE, wave, waved, type Back } from './plan'

const mid = (c: number, half: number, rows: readonly number[]) => rows.map((i) => hole(c, half, ROWS[i]))
/** The wall up to the wave of the cornice, where a corner ends low: plain windows below, carved ones on top; crests: over which of them a shell stands between two urns. */
function corner(s: Shape, a: number, b: number, windows: readonly number[], half: number, l: number, r: number, crests: readonly number[]) {
  const [v0, v1] = WAVE, rise = wave(windows, 1.55, 0.62), high = wave(windows, 1.3, 0.72), w = -0.06, top = LOW + 0.72
  floors(s, a, b, LEDGE[1] - 0.05, STRING[0] + 0.1, windows.flatMap((c) => mid(c, half, [0, 1, 2, 3, 4]))); floors(s, a, b, STRING[0] + 0.1, v0, windows.flatMap((c) => mid(c, half, [5]))); under(s, a, b, v0, 0, rise, STONE); for (const c of windows) noble(s, c, half)
  waved(s, a, b, [[0, v0], [0.1, v0 + 0.02], [0.12, v0 + 0.18], [0.3, v0 + 0.34], [0.46, v0 + 0.44], [0.54, v1 - 0.06], [0.5, v1], [w, v1 + 0.02]], rise, STONE, l, r)
  for (const [u, e] of [[a, l], [b, r]]) if (!e) slab(s, [[0, v0], [0.1, v0 + 0.02], [0.12, v0 + 0.18], [0.3, v0 + 0.34], [0.46, v0 + 0.44], [0.54, v1 - 0.06], [0.5, v1], [w, v1 + 0.02]].map(([o, v]): Spot => [o, v + rise(u)]), u === a ? a : b - 0.03, u === a ? a + 0.03 : b, STONE, true)
  // The wall on it, whose edge swings over every window as well.
  waved(s, a, b, [[w, v1], [w, top - 0.12], [0.06, top - 0.08], [0.06, top], [-0.4, top], [-0.4, v1]], (u) => high(u) + 0.0001, STONE, l, r); under(s, a, b, v1, w, (u) => high(u), STONE)
  for (const c of crests) { carve(s, 'venera', c, LOW + 0.5, 0.06, 0.94); both((e) => { block(s, c + e * 1.62 - 0.26, c + e * 1.62 + 0.26, LOW, 62.95, 0.3, STONE, 'b', -0.45); block(s, c + e * 1.62 - 0.33, c + e * 1.62 + 0.33, 62.85, 63, 0.36, STONE, '', -0.45); urn(s, c + e * 1.62, -0.04, 63, 0.36) }); both((e) => { const u = c + e * (half + 0.86); block(s, u - 0.2, u + 0.2, STRING[1], v0, 0.07, STONE, 'kb'); if (!small) block(s, u - 0.1, u + 0.1, STRING[1] + 0.5, v0 - 0.3, 0.075, SEAM, 'ktblr') }) }
}
/** Flat ribs up the wall between every two windows. */
const ribs = (s: Shape, list: readonly number[], v0: number, v1: number) => { for (const u of list) block(s, u - 0.07, u + 0.07, v0, v1, 0.05, STONE, 'ktb') }

/** The front on the Gran Vía: its corners, and the middle that goes up to the twelfth floor in one plane. */
function front(s: Shape, l: number, r: number) {
  const { via } = COLUMNS, [a, b] = RISE, inner = via.slice(3, 9), door = (c: number) => Math.abs(c - AXIS) < 2; corner(s, 0, a, via.slice(0, 3), HALF, l, 0, [via[0]]); corner(s, b, VIA.long, via.slice(9), HALF, 0, r, [via[11]])
  // The balcony's door and what is carved about it take the place of four windows.
  const lower = inner.flatMap((c) => mid(c, HALF, door(c) ? [2, 3, 4] : [0, 1, 2, 3, 4])); plain(s, a, b, LEDGE[1] - 0.05, STRING[0] + 0.1, [...lower, UPSTAIRS], ASHLAR); for (const h of lower) light(s, h); floors(s, a, b, STRING[0] + 0.1, CORNICE[0], inner.flatMap((c) => mid(c, HALF, [5, 6, 7, 8, 9])))
  ribs(s, [4.4, 10.5, 17.05, 24.55, 31.1, 37.2], LEDGE[1], STRING[0]); ribs(s, [17.05, 24.55], STRING[1], ROWS[9][1] + 0.3); for (const e of [-1, 1] as const) side(s, e > 0 ? b : a, LOW - 0.9, CORNICE[0], -0.4, 0, e, ASHLAR)
}
/** A strip in a side street, two floors higher than the corners, and the corners beside it. */
function long(s: Shape, all: readonly number[], [a, b]: readonly [number, number], nobles: readonly number[], width: number, l: number, r: number) {
  corner(s, 0, a, [nobles[0]], SLIM, l, 0, [nobles[0]]); corner(s, b, width, [nobles[1]], SLIM, 0, r, [nobles[1]]); floors(s, a, b, LEDGE[1] - 0.05, BAND[1], all.flatMap((c) => mid(c, SLIM, [0, 1, 2, 3, 4, 5, 6])))
  shelf(s, a, b, BAND, 0.5, STONE); const v = BAND[1] - 0.02, top = STRIP, z = -0.06; s.box(a, v, -0.45, b, top - 0.14, z, STONE, 'bt').box(a - 0.03, top - 0.14, -0.5, b + 0.03, top, z + 0.08, STONE, 'b'); ribs(s, all.slice(1).flatMap((c, i) => (c - all[i] > 2.6 ? [(c + all[i]) / 2] : [])), LEDGE[1], BAND[0])
  for (const e of [-1, 1] as const) side(s, e > 0 ? b : a, LOW - 0.9, BAND[1], -2.95, 0, e, ASHLAR); s.box(a, v, -2.95, a + 0.4, top, -0.45, STONE, 'bk').box(b - 0.4, v, -2.95, b, top, -0.45, STONE, 'bk'); s.flat([[a, v + 0.15, -0.3], [b, v + 0.15, -0.3], [b, v + 0.15, -3.1], [a, v + 0.15, -3.1]], ROOF)
}

/** Scrolls in flat relief on the wall before a roof, a knob between each two. */
function relief(s: Shape, a: number, b: number, v0: number, v1: number, w: number) {
  const h = v1 - v0, n = Math.max(1, Math.round((b - a) / (h * 2.6))), long = (b - a) / n; if (small || b - a < 0.8) return
  for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * long; both((e) => { tendril(s, c + e * h * 0.52, (v0 + v1) / 2, w, h * 0.42, e > 0 ? Math.PI : 0, e * -1.3, CARVED, 0.085, 8); tendril(s, c + e * h * 1.02, (v0 + v1) / 2 - h * 0.06, w, h * 0.26, e > 0 ? Math.PI : 0, e * 1.1, CARVED, 0.06, 6) }); s.lathe([[0.1, 0], [0.07, 0.05], [0, 0.07]].map(([q, y]) => [q, (v0 + v1) / 2 + y] as const), 6, STONE, c, w) }
}
/** One of the walls that are set back: its windows, its seams; where it ends under the cornice consoles between them. */
function set(s: Shape, { at, windows, half }: Back, v0: number, v1: number, rows: readonly number[], head: number) {
  floors(s, 0, at.long, v0, v1, windows.flatMap((c) => mid(c, half, rows))); const spots = windows.length ? [Math.max(0.5, windows[0] - 1.6), ...windows.slice(1).map((c, i) => (c + windows[i]) / 2), Math.min(at.long - 0.5, windows[windows.length - 1] + 1.6)] : []
  spots.forEach((c, i) => { const room = Math.min(0.42, Math.min(...windows.map((u) => Math.abs(u - c))) - half - 0.1, c, at.long - c); if (room > 0.17 && head) console(s, c, [head - 1.65, head + 0.02], room); if (i && head && at.long > 6) relief(s, spots[i - 1] + 0.5, c - 0.5, CORNICE[1] + 0.25, HIGH - 0.28, 0.02) })
}
/** Cornice and wall before the roof, all round an outline. */
function crown(s: Shape, line: Spot[], [v0, v1]: readonly [number, number], out: number, top: number) { run(s, line, [[-0.05, v0 - 0.02], [out * 0.25, v0], [out * 0.3, v0 + 0.12], [out * 0.84, v0 + 0.3], [out, v1 - 0.06], [out * 0.96, v1], [0, v1 + 0.03], [0, top - 0.16], [0.07, top - 0.12], [0.07, top], [-0.42, top], [-0.42, v1 - 0.6]], STONE); s.stand(0, 0, 0); lid(s, line, v1 - 0.1, ROOF) }

/** A gable with curved shoulders over the middle of a side wall: volutes, a small bow on top, an urn on a pillar at either side. */
function shaped(s: Shape, c: number, v: number) {
  const half = (e: number): Spot[] => ([[4.75, 0], [4.75, 1.25], [4.3, 1.35], [3.95, 1.7], [3.75, 2.3], [3.25, 2.45], [3.05, 2.95], [2.5, 3.3], [2.05, 3.35], [1.85, 4], [1.3, 4.45], [0.7, 4.7]] as const).map(([u, y]): Spot => [c + e * u, v + y]), line: Spot[] = [...half(-1), [c, v + 4.8], ...half(1).reverse()]
  slab(s, line.slice().reverse(), -0.5, 0.02, STONE); dragged(s, line.slice(1, -1), [[-0.1, 0.02], [0.02, 0.16], [0.14, 0.14], [0.12, -0.55], [0, -0.55]], STONE); both((e) => { volute(s, c + e * 0.95, v + 3.65, 0.06, 0.5, e > 0 ? 0 : Math.PI, e * 1.3, 0.11); volute(s, c + e * 2.45, v + 2.2, 0.06, 0.42, e > 0 ? 0 : Math.PI, e * 1.3, 0.1); block(s, c + e * 3.72 - 0.3, c + e * 3.72 + 0.3, v, v + 3.1, 0.12, STONE, 'b', -0.55); urn(s, c + e * 3.72, -0.2, v + 3.1, 0.44) })
  shelf(s, c - 1.5, c + 1.5, [v + 2.3, v + 2.6], 0.2, STONE); block(s, c - 0.9, c + 0.9, v + 0.5, v + 2, 0.08, STONE); block(s, c - 0.7, c + 0.7, v + 0.7, v + 1.8, 0.085, SEAM, 'ktblr')
}

/** The edge of the lowest roof: it keeps back behind the windows where a wall goes up higher. */
const notch = (f: typeof VIA, [a, b]: readonly [number, number]): Spot[] => [[a, 0], [a, -0.5], [b, -0.5], [b, 0]].map(([u, w]) => before(f, u, w)), ROOFLINE: Spot[] = [CUT[0], ...notch(VIA, RISE), CUT[1], CUT[2], ...notch(FUENCARRAL, STRIPS.fuencarral), ...CUT.slice(3, -1), ...notch(VALVERDE, STRIPS.valverde), CUT[CUT.length - 1]]
/** Everything over the ledge of the street floors, without the doorway and the tower. */
export function walls(s: Shape, lamps: (from: number, v: number) => void) {
  let first = s.corners; const lit = (v: number) => { lamps(first, v); first = s.corners }, bends = STREET.slice(1).map((f, i) => grow(STREET[i], f))
  on(s, VIA, 0, (f) => front(f, bends[1], bends[2])); on(s, VALVERDE, 0, (f) => long(f, COLUMNS.valverde, STRIPS.valverde, NOBLE.valverde, VALVERDE.long, 0, bends[0])); on(s, FUENCARRAL, 0, (f) => long(f, COLUMNS.fuencarral, STRIPS.fuencarral, NOBLE.fuencarral, FUENCARRAL.long, bends[3], 0))
  for (const i of [1, 3]) on(s, STREET[i], 0, (f) => corner(f, 0, STREET[i].long, [STREET[i].long / 2], HALF, bends[i - 1], bends[i], []))
  s.stand(0, 0, 0); const form: Spot[] = [[-0.02, STRING[0] - 0.02], [0.1, STRING[0]], [0.13, STRING[0] + 0.24], [0.24, STRING[0] + 0.4], [0.28, STRING[1] - 0.05], [-0.02, STRING[1] + 0.02]], at = (f: typeof VIA, u: number) => before(f, u, 0), string = (line: Spot[]) => run(s, line, form, STONE, false)
  string([at(VALVERDE, STRIPS.valverde[1]), ...FOOTLINE.slice(1, 5), at(FUENCARRAL, STRIPS.fuencarral[0])]); string([VALVERDE.from, at(VALVERDE, STRIPS.valverde[0])]); string([at(FUENCARRAL, STRIPS.fuencarral[1]), FOOTLINE[5]])
  for (const [f, ends] of [[VALVERDE, STRIPS.valverde], [FUENCARRAL, STRIPS.fuencarral]] as const) on(s, f, 0, (g) => ends.forEach((u, i) => slab(g, form, u - (i ? 0 : 0.03), u + (i ? 0.03 : 0), STONE, true))); lit(LEDGE[1])
  // Towards the houses behind: plain walls.
  for (let i = 3; i + 2 < CUT.length; i++) { const f = from(CUT[i], CUT[i + 1]); on(s, f, 0, (g) => plain(g, 0, f.long, LEDGE[0] - 11, LOW, [], ASHLAR)) } s.stand(0, 0, 0); lid(s, ROOFLINE, LOW + 0.04, ROOF); lit(LEDGE[1])
  HIGHS.forEach((b) => on(s, b.at, 0, (f) => set(f, b, LOW - 0.5, CORNICE[0], b.at.long > 30 ? [7, 8, 9] : [6, 7, 8, 9], CORNICE[0]))); on(s, VIA, 0, (f) => { const inner = COLUMNS.via.slice(3, 9), spots = [RISE[0] + 0.62, ...inner.slice(1).map((c, i) => (c + inner[i]) / 2), RISE[1] - 0.5]; spots.forEach((c, i) => { console(f, c, [CORNICE[0] - 1.65, CORNICE[0] + 0.02]); if (i) moulding(f, spots[i - 1] + 0.5, c - 0.5, [[0, 77], [0.05, 77.03], [0.05, 77.5], [0, 77.53]], STONE) }) })
  s.stand(0, 0, 0); crown(s, TWELVE, CORNICE, 0.62, HIGH); on(s, VIA, 0, (f) => { for (const u of [RISE[0] + 0.62, RISE[1] - 0.62]) obelisk(f, u, -0.55, HIGH, 82.3, 0.5) }); for (const [i, c] of [[3, 13.8], [7, 23.44]]) on(s, HIGHS[i].at, 0, (f) => both((e) => obelisk(f, c + e * 3.7, -0.5, HIGH, 82.3, 0.5))); lit(LOW)
  TOPS.forEach((b) => on(s, b.at, 0, (f) => set(f, b, CORNICE[1] - 0.2, EAVES[0], [10, 11], 0))); s.stand(0, 0, 0); crown(s, FOURTEEN, EAVES, 0.5, UPPER); on(s, TOPS[2].at, 0, (f) => { shaped(f, 12.83, UPPER); s.box(7.4, EAVES[1] - 0.2, -11.5, 18, 90.3, -4, ASHLAR, 'b') }); on(s, TOPS[10].at, 0, (f) => { shaped(f, 6.17, UPPER); s.box(1.2, EAVES[1] - 0.2, -13, 11.2, 94.7, -4, ASHLAR, 'b') }); lit(HIGH)
}
