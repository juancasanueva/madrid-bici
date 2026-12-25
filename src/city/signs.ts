/**
 * Names over the shops, all of them made up, and how each is lettered. tools/assets/signs.mjs sets them in type and
 * tools/assets/signs.py turns them into distances to the edge of the letters: public/look/signs.webp. Nothing is
 * imported here, so that the tools can read this file too.
 */

export const SIGNS_A_TRADE = 12
/** Typefaces: style, weight, family, letter spacing in em, and whether all is set in capitals. */
export const FACES = {
  grot: { css: '900', family: 'Aileron', track: -0.01, caps: false },
  grotCaps: { css: '800', family: 'Aileron', track: 0.02, caps: true },
  light: { css: '300', family: 'Aileron', track: 0.22, caps: true },
  thin: { css: '200', family: 'Aileron', track: 0.02, caps: false },
  slant: { css: 'italic 900', family: 'Aileron', track: -0.02, caps: false },
  human: { css: '700', family: 'Vegur', track: 0, caps: false },
  roman: { css: '400', family: 'Seshat', track: 0.12, caps: true },
  romanLow: { css: '400', family: 'Seshat', track: 0.01, caps: false },
  tall: { css: '400', family: 'Ferrum', track: 0.05, caps: true },
  deco: { css: '400', family: 'Ferrum', track: 0.16, caps: true },
  fat: { css: '900', family: 'Noto Serif Display', track: 0, caps: false },
  fatCaps: { css: '900', family: 'Noto Serif Display', track: 0.06, caps: true },
  fatSlant: { css: 'italic 900', family: 'Noto Serif Display', track: 0, caps: false },
  fine: { css: '400', family: 'Noto Serif Display', track: 0.1, caps: true },
  fineSlant: { css: 'italic 500', family: 'Noto Serif Display', track: 0, caps: false },
  /** Written in one stroke, as tubes of glass are bent. */
  script: { css: '', family: 'stroke', track: 0, caps: false },
} as const
export type Face = keyof typeof FACES

/** By trade: food, bars, clothes, books, chemists, bakers, banks, hotels, others. */
export const NAMES: [string, Face][][] = [
  [['Casa Remedios', 'fatSlant'], ['La Alacena', 'fat'], ['Ultramarinos Peña', 'roman'], ['El Cocido de Paca', 'human'], ['Mesón del Trébol', 'romanLow'], ['La Croqueta', 'grot'], ['Taberna Olmo', 'tall'], ['Arrocería Levante', 'fineSlant'], ['El Puchero', 'slant'], ['La Despensa', 'grotCaps'], ['Casa Herminia', 'fatCaps'], ['Sabor y Punto', 'light']],
  [['Lucero', 'script'], ['La Tertulia', 'script'], ['Café del Reloj', 'fatSlant'], ['Vermut Pérez', 'fatCaps'], ['Bodega Santa Inés', 'romanLow'], ['Manolo', 'script'], ['Café Comercio Viejo', 'roman'], ['La Caña Clara', 'human'], ['El Rincón de Lola', 'fineSlant'], ['Cervecería Norte', 'grotCaps'], ['La Barra Azul', 'slant'], ['Bar Latino', 'deco']],
  [['Modas Aurora', 'fineSlant'], ['Candela', 'script'], ['NOVA', 'light'], ['Zapatería Roldán', 'human'], ['Hilo & Aguja', 'romanLow'], ['Trazo', 'thin'], ['Casa Vela', 'fatCaps'], ['Sastrería Abad', 'roman'], ['LUMBRE', 'deco'], ['Mantones Isidra', 'fatSlant'], ['Joyería Alba', 'fine'], ['Tejidos Marín', 'grot']],
  [['Librería Cervera', 'roman'], ['Papel y Tinta', 'fat'], ['El Desván', 'fatSlant'], ['Libros Atocha 9', 'grot'], ['Galería Lienzo', 'light'], ['Discos Marea', 'slant'], ['La Hoja Suelta', 'fineSlant'], ['Librería Quevedo', 'romanLow'], ['Estampa', 'tall'], ['Mil Ruidos', 'deco'], ['La Página', 'thin'], ['Arte Vivo', 'light']],
  [['Farmacia', 'grotCaps'], ['Óptica Clara', 'light'], ['Farmacia', 'human'], ['Perfumería Lis', 'fine'], ['Farmacia', 'light'], ['Droguería Moya', 'fatCaps'], ['Farmacia', 'grot'], ['Óptica Mirar', 'grot'], ['Herbolario Tilo', 'romanLow'], ['Farmacia', 'roman'], ['Aromas', 'script'], ['Belleza Real', 'fineSlant']],
  [['Mimosa', 'script'], ['Pan de Lucía', 'fatSlant'], ['La Violetera Dulce', 'fineSlant'], ['Horno San Blas', 'fatCaps'], ['Churros', 'script'], ['Heladería Nieve', 'slant'], ['Turrones Alcoy', 'roman'], ['La Rosquilla', 'grot'], ['Obrador Trigo', 'light'], ['Confitería Reina', 'fat'], ['Dulce Madrid', 'human'], ['Horno Viejo', 'tall']],
  [['Banco Meseta', 'grot'], ['Caja Central', 'human'], ['Banco Meseta', 'grot'], ['Cambio · Change', 'grotCaps'], ['Caja Central', 'human'], ['Banco Meseta', 'grot'], ['Seguros Talamar', 'grotCaps'], ['Caja Central', 'human'], ['Banco Meseta', 'grot'], ['Cambio · Change', 'grotCaps'], ['Seguros Talamar', 'grotCaps'], ['Caja Central', 'human']],
  [['Hotel Mirador', 'light'], ['Hostal Asturias', 'human'], ['Hotel Gran Paseo', 'fine'], ['Hostal Pilar', 'grotCaps'], ['Hotel Imperio', 'roman'], ['Pensión Castilla', 'romanLow'], ['Hotel Bravo', 'deco'], ['Hostal Oriente', 'fatCaps'], ['Hotel Cibelina', 'fineSlant'], ['Tres Luces', 'script'], ['Hotel Retiro', 'roman'], ['Hostal Conde', 'tall']],
  [['Ferretería Gil', 'grotCaps'], ['Relojería Mora', 'fineSlant'], ['Mercería Pili', 'fatSlant'], ['Loterías nº 28', 'grot'], ['Peluquería Toni', 'slant'], ['Regalos Sol', 'human'], ['Flores Amparo', 'fineSlant'], ['Estanco', 'grotCaps'], ['Guitarras Molina', 'romanLow'], ['Abanicos Serra', 'roman'], ['Cuchillería Ruiz', 'fatCaps'], ['Zapatero Paco', 'human']],
]
/** Words for the tall signs that hang out over the pavement, one for each trade. */
export const WORDS: [string, Face][] = [['MENÚ', 'grotCaps'], ['BAR', 'fatCaps'], ['MODA', 'light'], ['LIBROS', 'fatCaps'], ['SALUD', 'grotCaps'], ['CHURROS', 'human'], ['CAJA', 'grotCaps'], ['HOTEL', 'fatCaps'], ['TALLER', 'grotCaps'], ['HOSTAL', 'grotCaps'], ['CAFÉ', 'fatCaps'], ['CINE', 'deco']]

/** Every line of type in the order it lies in the sheet. */
export const LINES: [string, Face][] = [...NAMES.flat(), ...WORDS]
export const wordOf = (trade: number) => NAMES.length * SIGNS_A_TRADE + trade

/**
 * The sheet: squares of 1024 points. In the first LETTERS of them lie the lines of type, ten in each colour channel, a
 * point's brightness being its distance to the edge of a letter. Then the drawings and figures, the stickers, and last
 * the names of the streets on two of them, which the game writes itself.
 */
export const SHEET = { size: 1024, row: 96, rows: 10, letters: 3, marks: 3, cards: 4, plates: 5, count: 7, reach: 16 }
/** Where a line of type lies. */
export const lineAt = (i: number) => ({ layer: Math.floor(i / (SHEET.rows * 4)), channel: Math.floor(i / SHEET.rows) % 4, row: i % SHEET.rows })

/** Length of each line for a height of 1, over all: written by tools/assets/signs.py. */
export const LONG: number[] = [10.116, 7.467, 14.027, 9.473, 9.238, 6.485, 7.225, 11.357, 6.699, 9.639, 12.888, 13.778, 3.522, 6.264, 7.076, 9.485, 7.698, 4.321, 12.546, 7.382, 10.686, 11.796, 8.109, 6.706, 8.941, 4.312, 4.373, 7.507, 5.688, 3.303, 8.708, 10.366, 4.462, 11.306, 6.887, 6.701, 11.292, 6.772, 6.728, 9.714, 12.14, 8.141, 6.95, 7.641, 4.241, 6.839, 4.49, 9.044, 7.367, 10.78, 5.336, 10.092, 8.608, 11.495, 5.815, 5.659, 8.131, 7.961, 4.254, 7.467, 4.446, 8.941, 11.361, 13.913, 4.187, 9.899, 13.788, 6.125, 14.234, 11.006, 7.358, 5.711, 9.51, 5.301, 9.51, 12.81, 5.301, 9.51, 13.905, 5.301, 9.51, 12.81, 13.905, 5.301, 14.19, 8.378, 15.348, 10.063, 12.039, 8.391, 7.647, 13.832, 8.716, 5.682, 11.201, 6.909, 9.335, 7.095, 8.936, 8.987, 7.861, 4.861, 7.032, 6.639, 8.994, 13.226, 11.883, 6.601, 3.393, 3.274, 4.759, 5.776, 4.69, 5.861, 3.766, 5.28, 5.553, 5.582, 3.117, 2.462]
/** How much of the row's height each takes up; long lines are set smaller. */
export const SCALE: number[] = [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0]

/** The little drawings for the signs that hang out, by trade; four a row in the sheet. */
export const DRAWINGS = { cutlery: 0, cup: 1, hanger: 2, book: 3, leaf: 4, wheat: 5, coin: 6, key: 7, scissors: 8, glass: 9, spectacles: 10, clock: 11, shoe: 12, guitar: 13, cone: 14, needle: 15 }
/** Which drawing goes with a name; the rest take that of their trade. */
export const DRAWN: Record<string, keyof typeof DRAWINGS> = {
  'Óptica Clara': 'spectacles', 'Óptica Mirar': 'spectacles', 'Zapatería Roldán': 'shoe', 'Zapatero Paco': 'shoe', 'Relojería Mora': 'clock', 'Guitarras Molina': 'guitar', 'Discos Marea': 'guitar', 'Heladería Nieve': 'cone', 'Hilo & Aguja': 'needle', 'Mercería Pili': 'needle', 'Sastrería Abad': 'needle',
  'Bodega Santa Inés': 'glass', 'Vermut Pérez': 'glass', 'La Caña Clara': 'glass', 'La Barra Azul': 'glass', 'Bar Latino': 'glass', Lucero: 'glass', 'Flores Amparo': 'leaf',
}
const TRADES_DRAW: (keyof typeof DRAWINGS)[] = ['cutlery', 'cup', 'hanger', 'book', 'leaf', 'wheat', 'coin', 'key', 'scissors']
export const drawingOf = (line: number) => DRAWINGS[DRAWN[LINES[line][0]] ?? TRADES_DRAW[Math.floor(line / SIGNS_A_TRADE)] ?? 'cup']

/** Cards, bills and plates in the sheet of stickers, four a row. */
export const CARDS = { hours: 0, sale: 1, let: 2, menu: 3, prices: 4, pay: 5, open: 6, gate: 7, bells: 8, cash: 9, power: 10, concert: 11, tag: 12 }
