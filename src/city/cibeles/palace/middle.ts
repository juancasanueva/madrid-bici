/** The middle of the palace: a portal of granite with three doors under a canopy of iron, the great arch with its ring of shields and the arms of the realm, an attic, a drum with round windows on four sides, and the tower with its clocks. */
import { small } from '../../../core/small'
import { opened, own, rounded, street } from '../../espana/houses/plan'
import { lid, run, slab } from '../../espana/mould'
import { lantern } from '../../mayor/arcades'
import { balusters, entablature, framed, IRON as WROUGHT, glazed, ledge, moulding, plain, reveal } from '../../oriente/opera/plan'
import { paint, type P3, type Shape } from '../../shape'
import { ahead, dragged } from '../masonry'
import { turned, type Spot } from '../../thing'
import { ATTIC, BASE, BELT, bent, BLACK, buds, carve, cast, cornice, DRUM, EAVES, eight, FIRST, FOOT, footing, GLASS, GRANITE, IRON, leaves, MIDDLE, onto, overhead, PALE, pierced, pilaster, SECOND, SMOOTH, slim, spire, STEEL, STONE, TERRACE, TIN } from './plan'

/** Half the whole middle, half the portal between its two broad piers, how far it stands before the wings, where the ground lies before the doors. */
const WIDE = 10.5, GATE = 4.7, OUT = 0.55, GROUND = -3.35
const DIAL = paint([0.82, 0.8, 0.74], 'plain', { rough: 0.5 }), BRONZE = paint([0.075, 0.062, 0.042], 'plain', { rough: 0.42, metal: 0.5 }), PANE = paint([0.09, 0.11, 0.115], 'plain', { rough: 0.15, metal: 0.35 })

function portal(s: Shape) {
  const deep = 1.3, sides = [-3.5, 3.5].flatMap((c) => [[c - 0.8, c + 0.8, -7, 4.5], [c - 0.8, c + 0.8, 5.6, 6.8]]), door = [-1.7, 1.7, -7, 7], w = -0.35
  plain(s, -GATE, GATE, -7, FIRST, [...sides, door], GRANITE, w)
  for (const h of [...sides, door]) reveal(s, h, w, deep, SMOOTH)
  // Behind: glass in bronze, dark iron grilles in the doors at the sides, the way in open in the middle.
  for (const [a, b, c, d] of sides) if (c < 0) { glazed(s, [a, b, GROUND, d], w - deep, 0.789, 2, [0.28, 0.42, 0.72], 0.07, BRONZE); for (let i = 1; i < 8; i++) { const u = a + ((b - a) * i) / 8; s.box(u - 0.018, GROUND, w - 0.5, u + 0.018, 0.2, w - 0.46, IRON, 'ktb') } for (const v of [GROUND + 0.1, GROUND + 1.6, 0.2]) s.box(a, v - 0.05, w - 0.52, b, v + 0.05, w - 0.44, IRON, 'klr') } else { glazed(s, [a, b, c, d], w - deep, own(3, a), 1, [], 0.06, BRONZE); iron(s, (a + b) / 2, 5.75, w - 0.2, 0.62) }
  glazed(s, [door[0], door[1], GROUND, door[3]], w - deep, 0.789, 4, [0.27, 0.33, 0.56, 0.62, 0.8], 0.08, BRONZE); s.box(door[0], 0.1, w - deep, door[1], 0.55, w - deep + 0.3, BRONZE, 'klr').box(door[0], 2.75, w - deep, door[1], 3.15, w - deep + 0.25, BRONZE, 'klr')
  // Mouldings of the granite: a beam over the doors, piers with channels under the cornice.
  for (const c of [-3.5, 3.5]) s.box(c - 1, 4.5, w, c + 1, 5.6, w + 0.12, SMOOTH, 'k').box(c - 1.05, 5.4, w, c + 1.05, 5.62, w + 0.22, SMOOTH, 'k')
  for (const c of [-2.2, 2.2]) { s.box(c - 0.5, GROUND - 3, w, c + 0.5, GROUND + 1.1, w + 0.16, SMOOTH, 'kb').box(c - 0.42, GROUND + 1.1, w, c + 0.42, 8.4, w + 0.08, GRANITE, 'kb').box(c - 0.55, 8.1, w, c + 0.55, 8.5, w + 0.3, SMOOTH, 'k'); for (const e of [-0.3, -0.1, 0.1, 0.3]) s.box(c + e - 0.06, 6.7, w, c + e + 0.06, 8.1, w + 0.2, SMOOTH, 'k') }
  s.box(-GATE, 8.5, w, GATE, FIRST, 0.05, SMOOTH, 'klr')
  // Work of iron in the head of the door: a shield under a crown, garlands to both sides.
  iron(s, 0, 5.35, w - 0.35, 1.5); canopy(s, w)
  for (let i = 0; i < 2; i++) s.box(-GATE - 0.3 + i * 0.35, -7, -0.4, GATE + 0.3 - i * 0.35, GROUND - 0.05 + i * 0.13, 1.1 - i * 0.4, GRANITE, 'kb')
}
/** Scrolls and leaves of iron about a shield, `half` as wide. */
function iron(s: Shape, c: number, v: number, w: number, half: number) {
  const k = half, p = (x: number, y: number): P3 => [c + x * k, v + y * k, w]
  for (const e of [-1, 1]) {
    s.tube([p(e * 0.14, 0.7), p(e * 0.42, 0.98), p(e * 0.72, 0.8), p(e * 0.62, 0.52), p(e * 0.45, 0.62)], 0.05 * k, IRON, 5).tube([p(e * 0.98, 0.98), p(e * 0.96, 0.5), p(e * 0.84, 0.18), p(e * 0.7, 0.34), p(e * 0.82, 0.5)], 0.045 * k, IRON, 5).tube([p(e * 0.16, 0.3), p(e * 0.42, 0.12), p(e * 0.6, 0.3), p(e * 0.46, 0.4)], 0.04 * k, IRON, 5)
    if (!small) buds(s, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t): P3 => p(e * (0.2 + 0.78 * t), 0.62 - 0.3 * Math.sin(Math.PI * t) + 0.25 * t)), () => 0.085 * k, IRON)
  }
  s.flat([p(-0.17, 0.62), p(-0.17, 0.3), p(0, 0.12), p(0.17, 0.3), p(0.17, 0.62)], IRON, true); if (half > 1) { cast.put(s, 'cartouche', c, v + 0.55 * k, w + 0.02, 0.62); cast.put(s, 'mantle', c, v - 0.05, w - 0.05, 0.26) }
}
function canopy(s: Shape, w: number) {
  const half = 2.75, out = 2.5, v = 4.05, n = small ? 6 : 14
  // A frame of iron with glass in it, a frieze of rings along its edge, points under and over it.
  for (const u of [-half, half]) s.bar([u, v + 0.35, w], [u, v, w + out], 0.1, 0.24, IRON); s.bar([-half, v, w + out], [half, v, w + out], 0.1, 0.24, IRON, [0, 1, 0], true)
  for (let i = 1; i < 6; i++) { const u = -half + (i * half) / 3; s.bar([u, v + 0.35, w], [u, v, w + out], 0.05, 0.1, IRON) }
  s.flat([[-half, v + 0.06, w + out], [half, v + 0.06, w + out], [half, v + 0.4, w], [-half, v + 0.4, w]], GLASS, true)
  const edge = (t: number): P3 => { const l = out * 2 + half * 2, d = t * l; return d < out ? [-half, v + 0.35 - (0.35 * d) / out, w + d] : d < out + half * 2 ? [-half + d - out, v, w + out] : [half, v + (0.35 * (d - out - half * 2)) / out, w + l - d] }
  for (let i = 0; i <= n * 3; i++) { const [u, y, z] = edge(i / (n * 3)); s.lathe([[0.001, y - 0.42], [0.05, y - 0.3], [0.02, y - 0.12], [0.03, y + 0.12], [0.075, y + 0.24], [0.001, y + 0.48]], small ? 3 : 5, IRON, u, z) }
  // Two great brackets of iron with their lanterns.
  for (const e of [-1, 1]) {
    const u = e * 2.2; s.tube([[u, 5.6, w + 0.12], [u, 5.2, w + 0.7], [u, 4.6, w + 1.2], [u, 4.3, w + 1.9]], [0.12, 0.1, 0.09, 0.05], IRON, 6).tube([[u, 6.1, w + 0.1], [u, 6.3, w + 0.45], [u, 5.95, w + 0.6], [u, 5.8, w + 0.35]], 0.06, IRON, 5)
    s.lathe([[0.001, 1], [0.07, 1.25], [0.16, 1.5], [0.1, 1.8], [0.24, 2.3], [0.13, 2.7], [0.27, 3.2], [0.16, 3.7], [0.3, 4.2], [0.12, 4.6], [0.2, 5], [0.1, 5.5], [0.17, 5.9], [0.001, 6.5]], small ? 6 : 9, IRON, u, w + 0.32); if (!small) for (const y of [1.6, 2.3, 3.2, 4.2]) buds(s, [-0.24, 0, 0.24].map((d): P3 => [u + d, y, w + 0.45]), () => 0.13, IRON)
    lantern(s, u, 3.2, w + 1.75, 0.95, 1.5)
  }
}
/** One of the two broad piers beside the portal, storey over storey, and what stands on it. */
function pier(s: Shape, e: number) {
  const [a, b] = e < 0 ? [-WIDE, -GATE] : [GATE, WIDE], m = (a + b) / 2, first = [m - 0.52, m + 0.52, 1.9, 4.8], little = [m - 0.45, m + 0.45, 5.7, 6.6], second = [m - 0.52, m + 0.52, 11.7, 15.3]
  moulding(s, a, b, footing(0.26), GRANITE, 0, 0, 'lr'); let from = s.corners
  plain(s, a, b, BASE, FIRST, [first, little], STONE); opened(s, first, 0.5, own(m, 1), PALE, STEEL, 2, [0.62]); opened(s, little, 0.45, own(m, 2), PALE, STEEL, 1, []); framed(s, first, 0, 0.18, 0.12, PALE, 0.24)
  s.box(m - 0.95, 4.98, 0, m + 0.95, 5.5, 0.34, PALE, 'k').box(m - 0.7, 6.62, 0, m + 0.7, 6.9, 0.24, PALE, 'k').box(m - 0.55, 6.9, 0, m + 0.55, 7.9, 0.12, PALE, 'k').box(m - 0.8, 7.9, 0, m + 0.8, 8.25, 0.36, PALE, 'k'); for (const d of [-0.45, -0.15, 0.15, 0.45]) s.box(m + d - 0.09, 8.25, 0, m + d + 0.09, 9.1, 0.3, PALE, 'k')
  ledge(s, from, FOOT, BASE); from = s.corners
  plain(s, a, b, FIRST, EAVES, [second], STONE); opened(s, second, 0.5, own(m, 3), PALE, STEEL, 2, [0.7]); framed(s, second, 0, 0.2, 0.14, PALE, 0.26); s.box(m - 0.95, 15.6, 0, m + 0.95, 15.9, 0.42, PALE, 'k'); carve(s, 'escut', m, 17.1, 0.1, 1.5)
  for (const u of [a + 0.72, b - 0.72]) for (const [v0, v1] of [[BASE, FIRST], [BELT, SECOND]] as const) pilaster(s, u - 0.62, u + 0.62, v0, v1, 0.42, 0)
  ledge(s, from, FOOT, BELT); from = s.corners
  // The storey over the cornice: a block with a great shield, a turned point with children about its vase.
  s.box(a + 0.35, EAVES, -0.4, b - 0.35, ATTIC, 0.75, STONE, 'b').box(a + 0.1, EAVES, -0.4, b - 0.1, 22.4, 1.05, PALE, 'b'); carve(s, 'crest', m, 24.9, 0.78, 0.98)
  for (const u of [a + 0.95, b - 0.95]) { s.stand(...frame(0, 0.75)); pilaster(s, u - 0.42, u + 0.42, 22.4, ATTIC, 0.16, 0); s.stand(...frame(0, 0)) }
  s.box(m - 1.35, TERRACE, -1.7, m + 1.35, TERRACE + 1.1, 1, PALE, 'b').box(m - 1.1, TERRACE + 1.1, -1.45, m + 1.1, TERRACE + 1.9, 0.75, PALE, 'b'); carve(s, 'vasekids', m, TERRACE + 1.9, -0.35, 1.55)
  s.lathe([[0.5, TERRACE + 1.9], [0.62, TERRACE + 3.6], [0.7, TERRACE + 4.5], [0.95, TERRACE + 4.7], [0.95, TERRACE + 5], [0.62, TERRACE + 5.2]], small ? 6 : 12, PALE, m, -0.35); spire(s, m, -0.35, TERRACE + 5.1, 4.2, 0.8)
  ledge(s, from, FOOT, EAVES)
}
const frame = (u: number, w: number): [number, number, number, number] => { const [x, z] = turned(MIDDLE, u, OUT + w); return [x, FOOT, z, MIDDLE.turn] }

/** The arch over the portal. */
function arch(s: Shape) {
  const r = 3.95, spring = 12.1, n = small ? 12 : 28, deep = 1.05, sill = 10.75, from = s.corners
  plain(s, -GATE, GATE, FIRST, sill, [], STONE); for (const e of [-1, 1]) plain(s, e < 0 ? -GATE : r, e < 0 ? -r : GATE, sill, spring + r, [], STONE)
  plain(s, -GATE, GATE, spring + r, EAVES, [], STONE); const line = bent(0, r, spring, r, n)
  overhead(s, line, spring + r, 0, deep, STONE, [[-0.02, 0], [-0.02, 0.2], [0.16, 0.24], [0.2, 0.34], [0.42, 0.38], [0.5, 0.24], [0.62, 0.2], [0.66, 0]])
  for (const e of [-1, 1]) s.flat(e < 0 ? [[-r, sill, 0], [-r, sill, -deep], [-r, spring, -deep], [-r, spring, 0]] : [[r, sill, -deep], [r, sill, 0], [r, spring, 0], [r, spring, -deep]], STONE)
  s.box(-GATE, sill - 0.2, -deep, GATE, sill, 0.35, PALE, 'k')
  // The field with its window, a ring about it, eleven shields in leaves, the arms before the glass.
  const q = 1.45, low = 12.35, inner = bent(0, q, low, q, small ? 8 : 14), field = bent(0, r + 0.02, spring, r + 0.02, n)
  plain(s, -r, r, sill, low, [[-q, q, sill, low]], STONE, -deep); for (let i = 0; i < n; i++) { const [a, b] = [field[i], field[i + 1]], on = (t: number): Spot => { const w = Math.PI * (1 - t / n); return [Math.cos(w) * q, low + Math.sin(w) * q] }, [c, d] = [on(i), on(i + 1)]; s.flat([[...c, -deep], [...d, -deep], [...b, -deep], [...a, -deep]], STONE) }
  overhead(s, inner, low + q, -deep, 0.5, STONE, [[0, 0], [0, 0.16], [0.24, 0.22], [0.3, 0]]); rounded(s, 0, sill, low, q, -deep - 0.45, own(5, 5), WROUGHT, 6)
  for (let i = 0; i < 11; i++) { const a = Math.PI * (0.035 + (0.93 * i) / 10), k = 2.82; carve(s, 'escut', Math.cos(a) * k, 12 + Math.sin(a) * k, -deep + 0.06, i % 5 === 0 ? 1.02 : 1.1) }
  if (!small) buds(s, bent(0, 3.62, 12, 3.62, 40).slice(1, -1).map(([u, v]): P3 => [u, v, -deep + 0.05]), () => 0.17)
  carve(s, 'royal', 0, sill, -0.5, 1.04)
  // A head in the crown of the arch, garlands from it down to both sides, a rose at their ends.
  s.box(-0.5, spring + r - 0.4, 0, 0.5, SECOND - 0.1, 0.5, PALE, 'k'); carve(s, 'bracket', 0, SECOND - 0.05, 0.42, 1.75)
  const over = bent(0, r + 0.85, spring, r + 0.72, small ? 16 : 46); buds(s, over.slice(1, -1).map(([u, v]): P3 => [u, v, 0.12]), (t) => 0.15 + 0.07 * Math.sin(Math.PI * Math.min(t, 1 - t) * 2)); for (const e of [-1, 1]) carve(s, 'escut', e * (GATE + 0.05), spring + 0.25, 0.3, 0.42)
  s.box(-GATE, SECOND - 0.55, 0, GATE, SECOND - 0.1, 0.16, PALE, 'klr')
  ledge(s, from, FOOT, BELT)
}

/** The storey over the cornice, between and behind the two piers. */
function attic(s: Shape) {
  let from = s.corners
  const five = [0, 1, 2, 3, 4].map((i) => [-3.6 + i * 1.8 - 0.52, -3.6 + i * 1.8 + 0.52, 22.6, 25.9])
  plain(s, -WIDE, WIDE, EAVES, ATTIC, five, STONE); five.forEach((h, i) => { opened(s, h, 0.55, own(i, 31), PALE, STEEL, 1, [0.7]); s.box(h[0] - 0.02, 26.3, 0, h[1] + 0.02, 26.75, 0.16, PALE, 'k') })
  for (let i = 0; i < 6; i++) { const u = -4.5 + i * 1.8; s.box(u - 0.27, 22.4, 0, u + 0.27, 25.8, 0.2, STONE, 'ktb').box(u - 0.36, 25.6, 0, u + 0.36, 26.05, 0.34, PALE, 'k').box(u - 0.34, 22.4, 0, u + 0.34, 22.8, 0.3, PALE, 'kb') }
  s.box(-4.95, 22.05, 0, 4.95, 22.4, 0.48, PALE, 'k'); leaves(s, -4.8, 4.8, 26.85, 27.7, 0.01, PALE, 0.6)
  cornice(s, -WIDE, WIDE, SECOND, EAVES, 1.25, 1, 1); cornice(s, -WIDE, WIDE, FIRST, BELT, 1, 1, 1, { rich: false }); cornice(s, -WIDE, WIDE, ATTIC, TERRACE, 1.35, 1, 1)
  // Its sides, back to the wall of the court.
  for (const e of [-1, 1]) { onto(s, MIDDLE, e * WIDE, OUT, e > 0 ? 1 : 3); const [u0, u1] = e > 0 ? [0, 15] : [-15, 0]; plain(s, u0, u1, -7, TERRACE, [], STONE); for (const [v0, v1, out] of [[FIRST, BELT, 1], [SECOND, EAVES, 1.25], [ATTIC, TERRACE, 1.35]] as const) moulding(s, u0, u1, entablature(v0, v1, out), PALE, e > 0 ? 1 : 0, e > 0 ? 0 : 1, '') }
  s.stand(...frame(0, 0))
  s.box(-6, TERRACE, 0.3, 6, TERRACE + 0.2, 0.7, PALE, 'b'); balusters(s, -6.1, 6.1, TERRACE + 0.1, 0.5, 1.2, PALE, small ? 0.7 : 0.4)
  s.flat([[-WIDE, TERRACE + 0.04, 0.6], [WIDE, TERRACE + 0.04, 0.6], [WIDE, TERRACE + 0.04, -20], [-WIDE, TERRACE + 0.04, -20]], TIN)
  ledge(s, from, FOOT, EAVES); from = s.corners
  // Lower, set back over the wings.
  const box = ([[-20.3, -5.2], [20.3, -5.2], [20.3, -17.6], [-20.3, -17.6]] as Spot[]).map(([u, w]) => turned(MIDDLE, u, w)), y = FOOT
  street(box, true).forEach((wall, i) => {
    ahead(s, wall, y); const n = i % 2 ? 2 : 9, bay = wall.long / n, holes = Array.from({ length: n }, (_, k) => [-1.4, 0, 1.4].map((d) => { const c = (k + 0.5) * bay + d; return [c - 0.48, c + 0.48, 24.2, 27] })).flat().filter((h) => i || h[1] < 9.6 || h[0] > wall.long - 9.6)
    plain(s, 0, wall.long, EAVES, 29.3, holes, STONE); holes.forEach((h, k) => { opened(s, h, 0.4, own(k, 60 + i), PALE, STEEL, 1, [0.7]); framed(s, h, 0, 0.14, 0.1, PALE, 0.18) })
    moulding(s, 0, wall.long, entablature(27.8, 29.3, 0.9), PALE, wall.l, wall.r, ''); s.box(0, 29.3, -0.3, wall.long, 30.3, 0.4, PALE, 'blr'); for (let k = 0; k <= n; k++) s.box(k * bay - 0.4, 29.3, -0.35, k * bay + 0.4, 30.9, 0.5, PALE, 'b')
  })
  s.stand(0, FOOT, 0); lid(s, box, 29.4, TIN); s.stand(...frame(0, 0)); ledge(s, from, FOOT, EAVES)
}

/** The drum with a round window to every side, the tower on it. */
const AXIS = -9.6
function crown(s: Shape) {
  let from = s.corners
  const [x0, z0] = turned(MIDDLE, 0, AXIS + OUT), at = (q: number, d: number) => onto(s, { x: x0, z: z0, turn: MIDDLE.turn - (q * Math.PI) / 4 }, 0, d)
  const n = small ? 10 : 24
  for (let q = 0; q < 8; q++) {
    if (q % 2) {
      at(q, 10.6); const w = 1.75; plain(s, -w, w, TERRACE - 0.2, DRUM - 1.2, [], STONE); s.box(-w, DRUM, -0.3, w, DRUM + 1.5, 0.4, PALE, 'b')
      for (const e of [-1, 1]) s.box(e * w - 0.55, TERRACE, -0.4, e * w + 0.55, DRUM + 2.3, 0.45, PALE, 'b')
      framed(s, [-0.42, 0.42, 31.6, 34.2], 0, 0.2, 0.2, PALE, 0.3); s.flat([[-0.42, 31.6, 0.02], [0.42, 31.6, 0.02], [0.42, 34.2, 0.02], [-0.42, 34.2, 0.02]], PANE); carve(s, 'escut', 0, 35.5, 0.1, 1.2)
      s.box(-0.8, DRUM + 1.5, -1.9, 0.8, DRUM + 4.6, 0, PALE, 'b').box(-0.95, DRUM + 4.6, -2.05, 0.95, DRUM + 5, 0.15, PALE, 'b'); continue
    }
    at(q, 8.2); const w = 7, r = 3.7, spring = 31.7, line = bent(0, r, spring, r, n)
    plain(s, -w, -r, TERRACE - 0.2, spring + r, [], STONE); plain(s, r, w, TERRACE - 0.2, spring + r, [], STONE); plain(s, -w, w, spring + r, DRUM - 1.2, [], STONE)
    overhead(s, line, spring + r, 0, 1, STONE, [[0, 0], [0, 0.18], [0.3, 0.24], [0.36, 0.36], [0.74, 0.4], [0.8, 0]]); reveal(s, [-r, r, TERRACE - 0.2, spring], 0, 1, STONE)
    rounded(s, 0, TERRACE - 0.2, spring, r, -0.9, own(q, 71), WROUGHT, 10); s.box(-r, spring - 0.12, -0.9, r, spring + 0.14, -0.4, PALE, 'klr'); for (const u of [-1.65, 1.65]) s.box(u - 0.24, TERRACE, -0.9, u + 0.24, spring + 3.25, -0.35, PALE, 'ktb'); s.box(-0.65, TERRACE, -0.9, 0.65, TERRACE + 0.95, -0.2, PALE, 'k')
  }
  // Round it a cornice and a pierced parapet, cut across its corners.
  onto(s, MIDDLE, 0, AXIS + OUT); const ring: Spot[] = [[-8.2, -6.8], [-8.2, 6.8], [-6.8, 8.2], [6.8, 8.2], [8.2, 6.8], [8.2, -6.8], [6.8, -8.2], [-6.8, -8.2]]
  run(s, ring, entablature(DRUM - 1.8, DRUM, 0.95), PALE); pierced(s, ring, DRUM, 1.5, true); lid(s, ring, DRUM + 0.05, TIN); ledge(s, from, FOOT, TERRACE); from = s.corners
  const d = 5.1, h = d * Math.tan(Math.PI / 8), three = [-1.15, 0, 1.15]
  for (let q = 0; q < 8; q++) {
    at(q, d)
    if (q % 2 === 0) {
      const lower = three.map((c) => [c - 0.42, c + 0.42, 40.4, 44.2]), upper = three.map((c) => [c - 0.42, c + 0.42, 44.9, 49.2])
      plain(s, -h, h, DRUM, 51, [...lower, ...upper], STONE)
      for (const o of [...lower, ...upper]) { const top = o[2] > 44.5; reveal(s, top ? [o[0], o[1], o[2], 48.6] : o, 0, 0.7, PALE); s.flat([[o[0], o[2], -0.7], [o[1], o[2], -0.7], [o[1], o[3], -0.7], [o[0], o[3], -0.7]], BLACK); if (top) overhead(s, bent((o[0] + o[1]) / 2, 0.42, 48.4, 0.72, small ? 4 : 8), 49.2, 0, 0.7, PALE, [[0, 0], [0, 0.1], [0.12, 0.12], [0.15, 0]]); if (!small) for (let k = 1; k < 9; k++) { const v = o[2] + k * 0.43; s.flat([[o[0], v, -0.62], [o[1], v, -0.62], [o[1], v + 0.26, -0.5], [o[0], v + 0.26, -0.5]], IRON, true) } }
      s.box(-1.8, 44.2, 0, 1.8, 44.9, 0.08, PALE, 'k'); for (const c of [-1.72, -0.575, 0.575, 1.72]) { slim(s, c, 0.12, 40.2, 48.7, 0.16); spire(s, c, 0.16, 49.1, 1.9, 0.19, PALE, 5) } s.box(-2, 39.85, 0, 2, 40.2, 0.42, PALE, 'k')
      clock(s, 54.3)
    } else { plain(s, -h, h, DRUM, 51, [], STONE); s.box(-0.95, 40.4, 0, 0.95, 45.4, 0.12, STONE, 'k'); carve(s, 'escut', 0, 47.6, 0.05, 1.45) }
    plain(s, -h, h, 51, 57, [], STONE)
    s.box(-h, 57.6, -0.35, h, 59, 0.12, PALE, 'b'); for (const e of [-1, 1]) spire(s, e * 1.1, 0, 59, q % 2 ? 1.9 : 2.7, 0.28, PALE, 5)
    if (q % 2) carve(s, 'escut', 0, 58.4, 0.1, 1)
  }
  onto(s, MIDDLE, 0, AXIS + OUT); const octagon = eight(d)
  for (const [x, z] of octagon) { for (const [v0, v1] of [[DRUM, 51], [52.4, 56.6]]) s.lathe([[0.46, v0], [0.46, v0 + 0.5], [0.34, v0 + 0.8], [0.32, v1 - 0.7], [0.44, v1 - 0.2], [0.44, v1]], small ? 6 : 12, PALE, x, z); s.lathe([[0.6, 57.4], [0.6, 60.1], [0.68, 60.2], [0.68, 60.45], [0, 60.5]], small ? 4 : 8, PALE, x, z); spire(s, x, z, 60.45, 6, 0.55); if (!small) for (const e of [-1, 1]) spire(s, x * 0.93 + e * 0.55 * Math.abs(z) / d, z * 0.93 + e * 0.55 * Math.abs(x) / d, 60.1, 3, 0.26, PALE, 5) }
  run(s, octagon, entablature(51, 52.4, 0.8), PALE); run(s, octagon, entablature(56.6, 57.6, 0.8), PALE)
  s.lathe([[5.3, 57.6], [3, 58.3], [0.4, 59], [0.09, 59.2], [0.05, TOPMOST]], 8, TIN); ledge(s, from, FOOT, DRUM)
}
const TOPMOST = 66.4
function clock(s: Shape, v: number) {
  const n = small ? 14 : 28, r = 1.08, disc = (q: number, w: number, what = DIAL) => s.flat(Array.from({ length: n }, (_, i): P3 => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * q, v + Math.sin(a) * q, w] }), what)
  s.box(-1.65, 52.5, 0, 1.65, 56, 0.42, STONE, 'k').box(-1.95, 56, 0, 1.95, 56.5, 0.72, PALE, 'k'); slab(s, [[-1.7, 56.5], [1.7, 56.5], [1.2, 57.6], [0, 58.9], [-1.2, 57.6]], 0, 0.4, PALE); carve(s, 'escut', 0, 57.5, 0.42, 1.25)
  dragged(s, Array.from({ length: n + 1 }, (_, i): Spot => { const a = Math.PI * 2 * (1 - i / n); return [Math.cos(a) * r, v + Math.sin(a) * r] }), [[0, 0.42], [0, 0.62], [0.2, 0.66], [0.28, 0.56], [0.3, 0.42]], PALE, false); disc(r, 0.5)
  const hand = (a: number, from: number, to: number, wide: number, w: number) => { const [x, y] = [Math.sin(a), Math.cos(a)]; s.flat([[x * from + y * wide, v + y * from - x * wide, w], [x * to + y * wide * 0.4, v + y * to - x * wide * 0.4, w], [x * to - y * wide * 0.4, v + y * to + x * wide * 0.4, w], [x * from - y * wide, v + y * from + x * wide, w]], BLACK, true) }
  for (let i = 0; i < 12; i++) hand((i * Math.PI) / 6, 0.76, 0.95, i % 3 ? 0.022 : 0.045, 0.51)
  hand(0.9, -0.14, 0.6, 0.045, 0.53); hand(4.9, -0.18, 0.86, 0.034, 0.54)
}

export function middle(s: Shape) {
  s.stand(...frame(0, 0)); pier(s, -1); pier(s, 1); s.stand(...frame(0, 0)); const from = s.corners; portal(s); ledge(s, from, FOOT, GROUND)
  s.stand(...frame(0, 0)); arch(s); attic(s); crown(s)
}
/** Where two lanterns hang under the canopy; the pole before the round window. */
export const LANTERNS: Spot[] = [-2.2, 2.2].map((u) => turned(MIDDLE, u, OUT + 1.4))
export const POLE = { at: turned(MIDDLE, -2.6, OUT - 0.4), from: TERRACE, to: TERRACE + 9.6 }
