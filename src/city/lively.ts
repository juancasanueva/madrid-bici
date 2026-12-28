/** How busy each street is: people on a metre of pavement, by its name and by the shops along it. */
import { H, W, type Town } from './data'

/** Known for their crowds; the rest goes by its shops. */
const BUSY: [RegExp, number][] = [
  [/^(Gran Vía|Plaza de la Puerta del Sol|Plaza de Callao|Calle Preciados|Callejón de Preciados|Calle del Carmen|Calle de la Montera|Calle del Arenal|Calle Arenal|Plaza Mayor)$/, 1],
  [/^(Calle Mayor|Calle de Fuencarral|Calle de las Postas|Calle de Tetuán|Plaza de Isabel II|Plaza de San Miguel|Cava de San Miguel|Calle de la Cava de San Miguel)$/, 0.75],
  [/^(Calle de Alcalá|Calle de la Princesa|Calle de Hortaleza|Calle de Toledo|Carrera de San Jerónimo|Calle de las Huertas|Calle del Príncipe|Calle de la Cava Baja|Plaza de (Santa Ana|España|Oriente|Chueca|Santo Domingo|la Cibeles|la Independencia|Cánovas del Castillo|Dos de Mayo))$/, 0.45],
  [/^(Paseo de(l Prado| Recoletos)|Calle de Atocha|Calle de Bailén|Plaza .*)$/, 0.22],
]
/** Squares that no street of that name leads across: middle, reach, how busy. The Plaza Mayor, San Miguel with its market, Santa Ana; the island of the Puerta de Alcalá, the square behind the gate of the Retiro and the avenue that leads on from it; before the portico of the Prado Museum and its northern stairs, along its galleries, about Murillo; the garden round the memorial of the second of May, before the stairs of San Jerónimo. The square before the cathedral of the Almudena, most of all by the street, and the court of the palace. */
const SQUARES = [[-414, 295, 62, 1], [-553, 301, 36, 0.75], [150, 382, 46, 0.7], [1172, -200, 32, 0.45], [1254, -155.4, 28, 0.75], [1303, -127, 38, 0.45], [1340, -106, 26, 0.45], [834.3, 490.6, 27, 0.9], [837.6, 370.6, 24, 0.75], [834.1, 457.2, 22, 0.45], [844.4, 522.4, 22, 0.45], [874.3, 601.7, 18, 0.45], [816, 195.8, 34, 0.45], [929, 405, 17, 0.6], [-969.8, 187.3, 32, 0.6], [-1034.7, 183.5, 42, 0.35], [-1005.6, 82.7, 55, 0.2]]
/** The quietest street, and what one shop adds to it, up to so much. */
const QUIET = 0.035, SHOP = 0.015, MOST = 0.22
const CELL = 8, COLS = Math.ceil(W / CELL), ROWS = Math.ceil(H / CELL)

export const busyName = (name: string) => BUSY.find(([like]) => like.test(name))?.[1] ?? 0

export type Lively = (x: number, z: number) => number
export function lively(town: Pick<Town, 'names' | 'streets' | 'trade'>): Lively {
  const by = new Float32Array(COLS * ROWS), shops = new Float32Array(COLS * ROWS)
  const around = (x: number, z: number, r: number, each: (i: number, far: number) => void) => {
    const u = Math.floor((x + W / 2) / CELL), v = Math.floor((z + H / 2) / CELL), n = Math.ceil(r / CELL)
    for (let j = Math.max(v - n, 0); j <= Math.min(v + n, ROWS - 1); j++) for (let i = Math.max(u - n, 0); i <= Math.min(u + n, COLS - 1); i++) {
      const far = Math.hypot((i + 0.5) * CELL - W / 2 - x, (j + 0.5) * CELL - H / 2 - z)
      if (far < r) each(j * COLS + i, far)
    }
  }
  const busy = town.names.map(busyName)
  for (const s of town.streets) {
    const much = busy[s.n]
    if (!much) continue
    // Up to the houses on both sides, and a few steps round the corners.
    const r = s.w / 2 + 12
    for (let i = 0; i + 1 < s.c.length; i++) {
      const [a, b] = [s.c[i], s.c[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)
      for (let k = 0; k <= n; k++) around(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, r, (c, far) => { by[c] = Math.max(by[c], much * Math.min(1, (r + 4 - far) / 8)) })
    }
  }
  for (const [x, z, r, much] of SQUARES) around(x, z, r, (c) => { by[c] = Math.max(by[c], much) })
  for (const spots of Object.values(town.trade)) for (const [x, z] of spots) around(x, z, 24, (c) => { shops[c] += SHOP })
  return (x, z) => {
    const u = Math.floor((x + W / 2) / CELL), v = Math.floor((z + H / 2) / CELL)
    if (u < 0 || v < 0 || u >= COLS || v >= ROWS) return QUIET
    const c = v * COLS + u
    return Math.max(by[c], QUIET + Math.min(shops[c], MOST))
  }
}
