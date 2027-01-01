/** The round corner of the Edificio Metrópolis: arches with shops in the street, over them two storeys between pairs of great columns, a beam and a cornice that come forward over each pair; then the attic, narrower, with groups of people who stand on the cornice between its windows, a band of garlands with the name of the house in its middle, and the low wall the dome rises from. */
import { small } from '../../../core/small'
import { dragged } from '../../cibeles/masonry'
import { glass } from '../../jeronimos/gothic'
import type { P3, Shape } from '../../shape'
import { write } from '../../strokes'
import type { Spot } from '../../thing'
import { balusters } from '../../bilbao/plan'
import { along, between, block, both, carve, curl, fine, moulding, own, plain, quad, run, shelf, teeth, type Hole } from '../../canalejas/plan'
import { APART, arch, ATTIC, AXES, balcony, BEAM, BOARD, BOX, CAPS, casement, CORNICE, deg, DRUM, EDGES, FIRST, INTO, LAST, LEDGE, lintel, OUT, PAIRS, PARAPET, RAIL, rustic, SECOND, SHADED, shopfront, SHOPS, shutters, SPRUNG, STONE, STRING, TEETH, TERRACE, WHITE, WOOD, ZINC } from './plan'

/** The wall in the street with its five arches, the ledge on it and the stone rail; drawn on the wall in the street. */
export function street(s: Shape, low: (u: number) => number) {
  const at = (a: number) => deg(a, OUT.street), [a, b] = EDGES.map(at), arches = AXES.map((x) => arch(at(x)))
  rustic(s, a, b, arches, LEDGE[0] - 0.05, low); arches.forEach((h, i) => shopfront(s, h, low(h.c), SHOPS.tower[i], i === 2 ? 0 : i < 2 ? 1 : -1))
  // Blank ovals with garlands on the piers.
  for (const p of PAIRS) { carve(s, 'cartela', at(p), 6.3, 0.1, 0.74); if (!small) both((e) => carve(s, 'drop', at(p) + e * 0.62, 6.95, 0.1, 0.62)) }
  moulding(s, a, b, [[0, LEDGE[0] - 0.12], [0.16, LEDGE[0] - 0.1], [0.18, LEDGE[0]], [0.42, LEDGE[0] + 0.08], [0.46, LEDGE[0] + 0.3], [0.56, LEDGE[0] + 0.38], [0.56, LEDGE[1] - 0.02], [0.3, LEDGE[1] + 0.02], [0.3, RAIL[0]], [-1.5, RAIL[0]]], STONE)
  EDGES.forEach((x, i) => { const [p, q] = [at(x), at(INTO[i])].sort((m, n) => m - n); s.flat([[p, RAIL[0], 0], [q, RAIL[0], 0], [q, RAIL[0], -1.5], [p, RAIL[0], -1.5]], STONE) })
  const stools = [...PAIRS.map((p) => [at(p), at(12)] as const), ...[-1, 1].map((e) => [at(e * 106.5), at(4.5)] as const)].sort((x, y) => x[0] - y[0]); balusters(s, a, b, RAIL[0], RAIL[1] - RAIL[0], 0.06, STONE, stools, 0.3, 0.16)
  for (const [u, half] of stools) { block(s, u - half - 0.03, u + half + 0.03, RAIL[0], RAIL[0] + 0.14, 0.32, STONE, 'kb'); block(s, u - half - 0.05, u + half + 0.05, RAIL[1] - 0.1, RAIL[1] + 0.05, 0.33, STONE); quad(s, u - half, u + half, RAIL[0], RAIL[1], -0.16, SHADED) }
}
/** The wall behind the columns with its two rows of windows; drawn on that wall. */
export function storeys(s: Shape) {
  const at = (a: number) => deg(a, OUT.wall), [a, b] = INTO.map(at), first = AXES.map((x) => between(at(x), 0.62, ...FIRST)), second = AXES.map((x) => between(at(x), 0.72, ...SECOND))
  plain(s, a, b, RAIL[0] - 0.05, BEAM + 0.2, [...first, ...second], STONE)
  for (const h of first) { const c = (h[0] + h[1]) / 2; casement(s, h); shutters(s, [h[0], h[1], RAIL[1] + 0.05, h[3]]); lintel(s, c, STRING, 1.12); balcony(s, c, 0.92) }
  for (const h of second) { casement(s, h); const c = (h[0] + h[1]) / 2; both((e) => block(s, c + e * 0.74, c + e * 0.9, BOX[0] + 0.14, SECOND[1] + 0.16, 0.08, STONE, 'kb')); block(s, c - 0.9, c + 0.9, SECOND[1], SECOND[1] + 0.16, 0.08, STONE, 'klr'); carve(s, 'cartouche', c, SECOND[1] + 0.62, 0.08, 0.62); if (!small) both((e) => carve(s, 'drop', c + e * 0.78, SECOND[1] + 0.5, 0.06, 0.3)) }
  // Flat pillars behind the columns, each pair on a foot of its own.
  for (const p of [...PAIRS.flatMap((q) => [q - APART, q + APART]), -LAST, LAST]) { const u = at(p); block(s, u - 0.3, u + 0.3, RAIL[0], BEAM, 0.1, STONE, 'kb'); block(s, u - 0.34, u + 0.34, CAPS[0] + 0.1, CAPS[1], 0.17, STONE) }
}
/** The ten columns; drawn on a wall through their axes. */
export function columns(s: Shape) {
  const r = 0.43, foot = RAIL[1]; for (const p of [...PAIRS.flatMap((q) => [q - APART, q + APART]), -LAST, LAST]) {
    const u = deg(p, OUT.order), n = fine(20); s.box(u - r * 1.38, foot, -r * 1.38, u + r * 1.38, foot + 0.16, r * 1.38, STONE, 'b')
    s.lathe([[r * 1.3, foot + 0.16], [r * 1.36, foot + 0.24], [r * 1.28, foot + 0.33], [r * 1.1, foot + 0.37], [r * 1.18, foot + 0.46], [r * 1.02, foot + 0.54]], n, STONE, u, 0)
    s.lathe([[r, foot + 0.54], [r, foot + 2.9], [r * 0.95, foot + 5.2], [r * 0.87, CAPS[0]]], n, STONE, u, 0).lathe([[r * 0.87, CAPS[0] - 0.1], [r * 0.98, CAPS[0] - 0.06], [r * 0.87, CAPS[0]], [r * 0.84, CAPS[1] - 0.1]], n, STONE, u, 0)
    carve(s, 'corinth', u, CAPS[0], 0, 0.84); s.box(u - 0.5, CAPS[1] - 0.1, -0.5, u + 0.5, CAPS[1], 0.5, STONE, '')
  }
}
/** What lies on the columns: from left to right, how far out it is, in metres before the wall behind them. */
const JOGS = ((): [from: number, to: number, out: number][] => {
  const half = 9.6, near = 0.52, far = 1.32, [a, b] = INTO, out: [number, number, number][] = [[a, -LAST + 4.6, far]]; let from = -LAST + 4.6
  for (const p of PAIRS) { out.push([from, p - half, near], [p - half, p + half, far]); from = p + half } return [...out, [from, LAST - 4.6, near], [LAST - 4.6, b, far]]
})()
/** Beam, frieze and cornice; drawn on the wall behind the columns. */
export function beam(s: Shape) {
  const at = (a: number) => deg(a, OUT.wall), line = JOGS.flatMap(([p, q, w]): Spot[] => [[at(p), w], [at(q), w]]), h = CORNICE
  run(s, line, [[0, BEAM], [0, BEAM + 0.24], [0.05, BEAM + 0.25], [0.05, BEAM + 0.5], [0.12, BEAM + 0.56], [0.12, BEAM + 0.62], [0.02, BEAM + 0.64], [0.02, TEETH[0] - 0.04], [0.06, TEETH[0]], [0.06, TEETH[1]], [0.18, TEETH[1] + 0.04], [0.2, TEETH[1] + 0.12], [0.14, TEETH[1] + 0.14], [0.14, h[0]], [0.44, h[0]], [0.45, h[0] + 0.24], [0.49, h[0] + 0.28], [0.57, h[1] - 0.08], [0.57, h[1]]], STONE, false)
  for (const [p, q, w] of JOGS) {
    const [a, b] = [at(p), at(q)], more = w > 1 ? 0.57 : 0; s.flat([[a, BEAM, 0], [b, BEAM, 0], [b, BEAM, w], [a, BEAM, w]], STONE).flat([[a - more, h[1] + more * 0.01, w + 0.57], [b + more, h[1] + more * 0.01, w + 0.57], [b + more, h[1] + more * 0.01, -0.35], [a - more, h[1] + more * 0.01, -0.35]], TERRACE)
    teeth(s, a + 0.05, b - 0.05, TEETH[0] + 0.01, TEETH[1], w + 0.05, w + 0.15, 0.17, STONE); along(a, b, 0.5, (u) => { block(s, u - 0.1, u + 0.1, h[0] - 0.2, h[0], w + 0.4, STONE, 'kt', w + 0.1); if (!small) block(s, u - 0.08, u + 0.08, h[0] - 0.3, h[0] - 0.2, w + 0.26, STONE, 'kt', w + 0.1) }, 1.4)
  }
  for (const c of [-45, 0, 45]) carve(s, 'swag', at(c), BEAM + 0.78, 0.56, 0.36)
}
/** The attic: windows under arches, the groups on their blocks, the band with garlands and round windows, the cornice under the dome; drawn on its wall, which goes all the way round. */
export function attic(s: Shape) {
  const at = (a: number) => deg(a, OUT.attic), all = Math.PI * OUT.attic, holes: Hole[] = AXES.map((x) => between(at(x), 0.53, ...ATTIC)), lights = [-67.5, 67.5].map((x) => between(at(x), 0.36, 25.5, 26.9))
  plain(s, -all, all, CORNICE[1] - 0.1, DRUM[1], [...holes, ...lights], STONE)
  for (const h of holes) {
    const c = (h[0] + h[1]) / 2, r = 0.98, n = fine(16), line: Spot[] = [[c - 1.5, SPRUNG], [c - r - 0.02, SPRUNG], ...Array.from({ length: n + 1 }, (_, i): Spot => { const t = Math.PI * (1 - i / n); return [c + Math.cos(t) * r, SPRUNG + 0.02 + Math.sin(t) * r * 0.9] }), [c + r + 0.02, SPRUNG], [c + 1.5, SPRUNG]]
    casement(s, h, 0.28); both((e) => { block(s, c + e * 0.55, c + e * 0.78, ATTIC[0] - 0.2, ATTIC[1] + 0.02, 0.07, STONE, 'kb'); block(s, c + e * 0.86, c + e * 1.42, SPRUNG - 0.24, SPRUNG, 0.16, STONE); carve(s, 'drop', c + e * 1.12, SPRUNG - 0.22, 0.05, small ? 0.5 : 0.44) })
    moulding(s, c - 0.86, c + 0.86, [[0, ATTIC[1]], [0.1, ATTIC[1] + 0.02], [0.16, ATTIC[1] + 0.13], [0.16, ATTIC[1] + 0.18], [0, ATTIC[1] + 0.2]], STONE); dragged(s, line, [[0, 0], [0, 0.1], [0.1, 0.12], [0.12, 0.2], [0.24, 0.22], [0.27, 0.3], [0.34, 0.3], [0.34, 0]], STONE)
    carve(s, 'cartouche', c, ATTIC[1] + 0.68, 0.04, 0.6); s.flat([[c - 0.17, SPRUNG + 0.84, 0.36], [c + 0.17, SPRUNG + 0.84, 0.36], [c + 0.23, SPRUNG + 1.44, 0.42], [c - 0.23, SPRUNG + 1.44, 0.42]], STONE); block(s, c - 0.23, c + 0.23, SPRUNG + 1.4, SPRUNG + 1.46, 0.43, STONE); both((e) => { const side: P3[] = [[c + e * 0.17, SPRUNG + 0.84, 0], [c + e * 0.17, SPRUNG + 0.84, 0.36], [c + e * 0.23, SPRUNG + 1.44, 0.42], [c + e * 0.23, SPRUNG + 1.44, 0]]; s.flat(e > 0 ? side.reverse() : side, STONE) })
  }
  // The groups, each on its block.
  for (const [a, name, size] of [[-67.5, 'hearth', 1.72], [-22.5, 'reaper', 1.66], [22.5, 'bearer', 1.68], [67.5, 'hearth', 1.72], [-106, 'angel', 1.62], [106, 'angel', 1.62]] as const) {
    const u = at(a), half = name === 'angel' ? 0.52 : 0.95; block(s, u - half, u + half, CORNICE[1], 21.1, 1.16, STONE, 'kb', -0.05); block(s, u - half - 0.05, u + half + 0.05, CORNICE[1], CORNICE[1] + 0.18, 1.24, STONE, 'kb', -0.05); carve(s, name, u, 21.18, name === 'angel' ? 0.62 : 0.56, size)
  }
  // The band over it: a string, garlands, round windows among boughs of laurel.
  for (const [a, b] of [[-all, at(-28)], [at(28), all]] as const) { moulding(s, a, b, [[0, 25.18], [0.07, 25.2], [0.1, 25.28], [0, 25.32]], STONE, 0, 0, ''); moulding(s, a, b, [[0, DRUM[0] - 0.14], [0.06, DRUM[0] - 0.12], [0.08, DRUM[0] - 0.02], [0, DRUM[0]]], STONE, 0, 0, ''); teeth(s, a, b, DRUM[0], DRUM[0] + 0.24, 0, 0.17, 0.3, STONE) }
  for (const a of [-98, -45.5, 45.5, 98]) { carve(s, 'festoon', at(a), 26.15, 0.04, 0.68); if (!small) both((e) => carve(s, 'drop', at(a) + e * 1.05, 26.6, 0.04, 0.55)) }
  for (const h of lights) {
    const c = (h[0] + h[1]) / 2, n = fine(20), o = { c, foot: 26.2, from: 26.2, r: 0.36, rise: 0.7 }, ring = Array.from({ length: n + 1 }, (_, i): Spot => { const t = -Math.PI / 2 - (i / n) * Math.PI * 2; return [c + Math.cos(t) * 0.36, 26.2 + Math.sin(t) * 0.7] })
    glass(s, { ...o, foot: 25.5, from: 25.52, rise: 1.38 }, -0.22, own()); quad(s, h[0], h[1], h[2], h[3], -0.3, SHADED); s.flat([[h[0], h[2], 0], [h[0], h[2], -0.3], [h[0], h[3], -0.3], [h[0], h[3], 0]], STONE).flat([[h[1], h[2], -0.3], [h[1], h[2], 0], [h[1], h[3], 0], [h[1], h[3], -0.3]], STONE); block(s, c - 0.02, c + 0.02, 25.5, 26.9, -0.16, WHITE, 'ktb', -0.22)
    // The corners between the round frame and the square hole.
    for (let i = 0; i < n; i++) { const [p, q] = [ring[i], ring[i + 1]], m = (p[0] + q[0]) / 2 > c ? h[1] : h[0], y = (p[1] + q[1]) / 2 > 26.2 ? h[3] : h[2], f: P3[] = [[p[0], p[1], 0.01], [q[0], q[1], 0.01], [m, y, 0.01]]; s.flat(f, STONE, true) }
    dragged(s, ring.slice().reverse(), [[0, -0.2], [0, 0.16], [0.07, 0.2], [0.13, 0.13], [0.17, 0]], STONE, false); carve(s, 'laurels', c, 25.72, 0.03, 0.92); carve(s, 'shell', c, 26.92, 0.1, 0.3)
  }
  shelf(s, -all, all, [DRUM[0] + 0.28, DRUM[1]], 0.5, STONE, ''); s.flat([[-all, DRUM[1] + 0.004, 0.52], [all, DRUM[1] + 0.004, 0.52], [all, DRUM[1] + 0.03, -0.42], [-all, DRUM[1] + 0.03, -0.42]], ZINC)
  for (const e of [0]) { const n = small ? 24 : 40; for (let i = 0; i < n; i++) { const u = at(-180 + (360 * (i + 0.5)) / n); if (!small && Math.abs(u) < at(118) && Math.abs(u) > at(30)) block(s, u - 0.1, u + 0.1, DRUM[0] + 0.06, DRUM[0] + 0.3, 0.3 + e, STONE, 'kt') } }
  name(s)
}
/** The board with the name in its frame, which stands out from the band, a console with a shield at either side of it, scrolls under it. */
function name(s: Shape) {
  const c = 2.86, [v0, v1] = [25.32, 27.6], out = 0.34
  block(s, -c, c, v0 + 0.3, v1, out, STONE); moulding(s, -c, c, [[0, v0], [out * 0.7, v0 + 0.02], [out + 0.06, v0 + 0.2], [out + 0.06, v0 + 0.3], [0, v0 + 0.32]], STONE); both((e) => { block(s, e * (c - 0.5), e * (c + 0.16), v0 + 0.1, v1 - 0.1, out - 0.1, STONE); block(s, e * 1.3, e * 2.5, v0 - 0.16, v0 + 0.02, out - 0.06, STONE); for (const d of [-0.34, 0, 0.34]) curl(s, e * 1.9 + d, v0 - 0.14, 0.36, 0.24, 0.2, 0, STONE); if (!small) for (let i = 0; i < 4; i++) carve(s, 'posy', e * (c - 0.16), v0 + 0.5 + i * 0.44, out, 0.13) })
  carve(s, 'flora', 0, v0 - 0.16, 0.06, 0.72)
  block(s, -2.64, 2.64, 25.92, 27.14, out + 0.07, WOOD); quad(s, -2.5, 2.5, 26.05, 27.01, out + 0.075, BOARD); write(s, 'METROPOLIS', 0, 26.25, out + 0.09, 0.56, 0.115, WHITE, 0.02)
  // Over it: a cornice that bends forward, a row of beads, the two shields, the block the great group sits on.
  shelf(s, -c - 0.1, c + 0.1, [v1, DRUM[1] + 0.1], 0.72, STONE); block(s, -1.75, 1.75, DRUM[1], PARAPET - 0.1, 0.34, STONE, 'k', -0.6); if (!small) along(-1.7, 1.7, 0.17, (u) => s.lathe([[0.03, 28.24], [0.062, 28.34], [0.03, 28.44]], 5, STONE, u, 0.36)); carve(s, 'frieze', 0, v1 - 0.24, out, 0.8)
  both((e) => { block(s, e * 1.75, e * 2.85, DRUM[1] + 0.06, PARAPET + 0.1, 0.42, STONE, 'k', -0.6); carve(s, 'escut', e * 2.3, DRUM[1] + 0.34, 0.34, 0.82); block(s, e * 1.68, e * 2.92, PARAPET + 0.1, PARAPET + 0.22, 0.5, STONE, 'k', -0.6) })
  s.flat([[-2.9, PARAPET - 0.1, 0.34], [2.9, PARAPET - 0.1, 0.34], [2.9, PARAPET - 0.1, -0.6], [-2.9, PARAPET - 0.1, -0.6]], TERRACE); carve(s, 'shelter', 0, PARAPET - 0.06, -0.3, 1.66)
}
