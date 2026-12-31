/** The dome of the Calatravas: a block of cream plaster over the crossing, a drum of eight sides with salmon fields on it, a shell of slate, a lantern clad in slate with scrolls at its corners, a spire, a gilded ball and an iron cross. */
import { small } from '../../core/small'
import { cross } from '../almudena/towers'
import { quad } from '../cortes/plan'
import { orb } from '../encarnacion/plan'
import { own } from '../espana/houses/plan'
import { lid, run, slab } from '../espana/mould'
import { framed, glazed, moulding, reveal } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import { inside, octagon } from '../stand'
import type { Spot } from '../thing'
import { BLOCK, CALATRAVAS, DOME, DRUM } from './places'
import { BASE, block, CLAY, CREAM, CREAMY, DARK, eight, GILT, LEAD, on, pinnacle, SALMON, SLATE } from './plan'

const { sides } = inside(CALATRAVAS, BASE), { half } = BLOCK, { far } = DRUM, TAN = Math.tan(Math.PI / 8), SIDE = far * TAN
/** The drum from the block up to the foot of its cornice, the cornice, the shell of slate from side to side, the lantern. */
export const FOOT = 18.3, CORNICE = [23.1, 24.4] as const, SHELL: Spot[] = [[6.25, 24.42], [6.2, 24.8], [6.02, 25.5], [5.66, 26.3], [5.12, 27.05], [4.42, 27.7], [3.6, 28.2], [2.7, 28.55]], LAMP = { far: 1.42, foot: 29.75, eaves: 33.1 }

/** The square block over the crossing, a cornice of plaster round it. */
function square(s: Shape) {
  const top = BLOCK.eaves + 0.05
  sides(s, DOME, half, () => { quad(s, -half, half, 9.4, top, 0, CREAM); moulding(s, -half, half, [[0, 16.7], [0.07, 16.72], [0.07, 16.86], [0, 16.9]], CREAMY, 1, 1); moulding(s, -half, half, [[0, 17.3], [0.12, 17.36], [0.16, 17.6], [0.4, 17.72], [0.44, 17.98], [0.56, 18.06], [0.56, top], [0, top + 0.1]], CREAMY, 1, 1) })
  on(s, ...DOME); lid(s, [[-half, half], [half, half], [half, -half], [-half, -half]], top + 0.08, LEAD)
}
/** The drum: flat pillars at its corners, on every side a salmon field with cream panels in it, windows in every second one. */
function drum(s: Shape) {
  eight(s, DOME, far, (k) => {
    quad(s, -SIDE, SIDE, FOOT, CORNICE[0] + 0.1, 0, CREAM); quad(s, -1.72, 1.72, FOOT + 0.7, 22.62, 0.012, SALMON); block(s, -1.3, 1.3, 21.5, 22.18, 0.055, CREAM); const open = k % 2 === 0
    if (open) { const h = [-0.72, 0.72, 19.2, 20.62]; for (const [a, b, c, d] of [[-1.3, h[0], FOOT + 0.7, 21.1], [h[1], 1.3, FOOT + 0.7, 21.1], [h[0], h[1], h[3], 21.1], [h[0], h[1], FOOT + 0.7, h[2]]]) quad(s, a, b, c, d, 0.05, CREAM); reveal(s, h, 0.05, 0.034, CREAMY); quad(s, h[0], h[1], h[2], h[3], 0.016, DARK); glazed(s, h, 0.02, own(59, k), 3, [0.5], 0.04); framed(s, h, 0.05, 0.1, 0.03, CREAMY) }
    else { block(s, -1.3, 1.3, FOOT + 0.7, 21.1, 0.055, CREAM); quad(s, -0.72, 0.72, 19.2, 20.62, 0.057, CREAMY); quad(s, -0.66, 0.66, 19.2, 20.55, 0.06, CREAM) }
  })
  on(s, ...DOME); const [v0, v1] = CORNICE, line = octagon(far)
  run(s, line, [[0, v0 - 0.5], [0.07, v0 - 0.48], [0.07, v0 - 0.36], [0, v0 - 0.34]], CREAMY); run(s, line, [[0, v0], [0.14, v0 + 0.06], [0.18, v0 + 0.4], [0.42, v0 + 0.56], [0.46, v0 + 0.84], [0.62, v0 + 0.94], [0.64, v1 - 0.04], [-1, v1 + 0.08]], CREAMY)
  // The pillars, and the cornice broken forward over them; a vase of clay on every one.
  const out = far / Math.cos(Math.PI / 8); eight(s, DOME, out, () => {
    const pier: Spot[] = [[-0.95, -0.34], [-0.62, 0.16], [0.62, 0.16], [0.95, -0.34]]; run(s, pier, [[0, FOOT], [0, v0]], CREAM, false); run(s, pier, [[0, FOOT], [0.08, FOOT], [0.08, FOOT + 0.5], [0, FOOT + 0.56]], CREAMY, false)
    run(s, pier, [[0, v0 - 0.5], [0.07, v0 - 0.48], [0.07, v0 - 0.36], [0, v0 - 0.34]], CREAMY, false); run(s, pier, [[0, v0 - 0.02], [0.14, v0 + 0.06], [0.18, v0 + 0.4], [0.42, v0 + 0.56], [0.46, v0 + 0.84], [0.62, v0 + 0.94], [0.64, v1 - 0.02], [-0.3, v1 + 0.1]], CREAMY, false); pinnacle(s, 0, v1 + 0.02, 0.02, 1.02, CLAY)
  }, Math.PI / 8)
}
/** Its shell of slate, with lead along the edges. */
function shell(s: Shape) {
  eight(s, DOME, 0, () => { for (let i = 0; i + 1 < SHELL.length; i++) { const [[a, y], [b, z]] = [SHELL[i], SHELL[i + 1]], n = small ? 1 : 2; for (let j = 0; j < n; j++) { const [p, q, r, t] = [a + ((b - a) * j) / n, y + ((z - y) * j) / n, a + ((b - a) * (j + 1)) / n, y + ((z - y) * (j + 1)) / n]; s.flat([[-p * TAN, q, p], [p * TAN, q, p], [r * TAN, t, r], [-r * TAN, t, r]], SLATE) } } })
  eight(s, DOME, 0, () => { for (let i = 0; i + 1 < SHELL.length; i++) { const [[a, y], [b, z]] = [SHELL[i], SHELL[i + 1]], c = 1 / Math.cos(Math.PI / 8); s.bar([0, y + 0.01, a * c], [0, z + 0.01, b * c], 0.12, 0.05, SLATE, [0, 0.6, 1]) } }, Math.PI / 8)
}
/** The lantern: slate and lead, a louvre in every side, a scroll at every corner, a cap, a spire with a ball. */
function lantern(s: Shape) {
  const { far: r, foot, eaves } = LAMP, side = r * TAN; on(s, ...DOME)
  run(s, octagon(2.55), [[0, 28.3], [0, 28.85], [0.05, 28.9], [0.16, 28.95], [0.16, 29.1], [0.42, 29.24], [0.44, 29.42], [-0.3, 29.52], [-1.2, foot]], SLATE); run(s, octagon(2.55), [[0.16, 29.08], [0.44, 29.24], [0.47, 29.44], [-0.1, 29.52]], LEAD)
  eight(s, DOME, r, () => {
    quad(s, -side, side, foot - 0.3, eaves, 0, SLATE); quad(s, -0.27, 0.27, 30.3, 31.75, 0.02, DARK); framed(s, [-0.27, 0.27, 30.3, 31.75], 0, 0.06, 0.07, LEAD, 0.06); if (!small) for (let v = 30.38; v < 31.7; v += 0.13) s.flat([[-0.27, v, 0.07], [0.27, v, 0.07], [0.27, v + 0.1, 0.025], [-0.27, v + 0.1, 0.025]], LEAD)
    s.flat([[0, 32, 0.03], [0.13, 32.26, 0.03], [0, 32.52, 0.03], [-0.13, 32.26, 0.03]], LEAD)
  })
  eight(s, DOME, r / Math.cos(Math.PI / 8), () => {
    s.box(-0.2, foot - 0.2, -0.3, 0.2, eaves, 0.12, SLATE, 'kbt')
    slab(s, small ? [[0, 29.55], [1.05, 29.55], [1.0, 29.95], [0.3, 30.7], [0.12, 31.9], [0, 31.9]] : [[0, 29.5], [1.12, 29.5], [1.14, 29.85], [0.98, 30.02], [0.72, 30.12], [0.48, 30.42], [0.34, 30.85], [0.24, 31.4], [0.13, 32], [0, 32]], -0.13, 0.13, SLATE, true); block(s, -0.19, 0.19, 29.5, 30.05, 1.2, LEAD, 'b', 0.72)
  }, Math.PI / 8)
  on(s, ...DOME); const line = octagon(r + 0.1); run(s, line, [[0, eaves - 0.12], [0.08, eaves - 0.08], [0.1, eaves + 0.2], [0.32, eaves + 0.34], [0.36, eaves + 0.56], [0, eaves + 0.64]], SLATE)
  // The cap: a low bell of slate, a neck, a second small roof, the spire.
  run(s, octagon(1), [[0.52, eaves + 0.6], [0.48, 34.1], [0.32, 34.55], [0.08, 34.85], [-0.2, 35]], SLATE); run(s, octagon(1), [[-0.22, 34.9], [-0.22, 35.12], [0.02, 35.2], [0.04, 35.36], [-0.36, 35.62], [-0.52, 35.8], [-0.72, 37.1], [-0.86, 38.25]], SLATE)
  s.lathe([[0.14, 38.2], [0.24, 38.3], [0.24, 38.4], [0.1, 38.5], [0.07, 38.75]], small ? 6 : 10, LEAD); orb(s, 0, 39.15, 0, 0.44, GILT); cross(s, 39.5, 41.6, 0.62, true)
  if (!small) eight(s, DOME, (r + 0.42) / Math.cos(Math.PI / 8), () => { orb(s, 0, eaves + 0.78, -0.12, 0.1, LEAD); s.box(-0.05, eaves + 0.55, -0.17, 0.05, eaves + 0.7, -0.07, LEAD, 'b') }, Math.PI / 8)
}
export function dome(s: Shape) { square(s); drum(s); shell(s); lantern(s) }
