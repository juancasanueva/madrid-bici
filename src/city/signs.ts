/** Names over the shops. All of them are made up. */
import * as THREE from 'three/webgpu'
import { SIGNS_A_TRADE } from './layout'

const NAMES: string[][] = [
  ['Casa Remedios', 'La Alacena', 'Ultramarinos Peña', 'El Cocido de Paca', 'Mesón del Trébol', 'La Croqueta', 'Taberna Olmo', 'Arrocería Levante', 'El Puchero', 'La Despensa', 'Casa Herminia', 'Sabor y Punto'],
  ['Bar Lucero', 'La Tertulia', 'Café del Reloj', 'Vermut Pérez', 'Bodega Santa Inés', 'Bar Manolín', 'Café Comercio Viejo', 'La Caña Clara', 'El Rincón de Lola', 'Cervecería Norte', 'La Barra Azul', 'Café Prisma'],
  ['Modas Aurora', 'Almacén Candela', 'NOVA', 'Zapatería Roldán', 'Hilo & Aguja', 'Trazo', 'Casa Vela', 'Sastrería Abad', 'LUMBRE', 'Mantones Isidra', 'Joyería Alba', 'Tejidos Marín'],
  ['Librería Cervera', 'Papel y Tinta', 'El Desván', 'Libros Atocha 9', 'Galería Lienzo', 'Discos Marea', 'La Hoja Suelta', 'Librería Quevedo', 'Estampa', 'Partituras Sol', 'La Página', 'Arte Vivo'],
  ['FARMACIA', 'Óptica Clara', 'FARMACIA', 'Perfumería Lis', 'FARMACIA', 'Droguería Moya', 'FARMACIA', 'Óptica Mirar', 'Herbolario Tilo', 'FARMACIA', 'Aromas', 'Belleza Real'],
  ['Pastelería Mimosa', 'Pan de Lucía', 'La Violetera Dulce', 'Horno San Blas', 'Churrería Sol', 'Heladería Nieve', 'Turrones Alcoy', 'La Rosquilla', 'Obrador Trigo', 'Confitería Reina', 'Dulce Madrid', 'Horno Viejo'],
  ['Banco Meseta', 'Caja Central', 'Banco Meseta', 'Cambio · Change', 'Caja Central', 'Banco Meseta', 'Seguros Atlas', 'Caja Central', 'Banco Meseta', 'Cambio · Change', 'Seguros Atlas', 'Caja Central'],
  ['Hotel Mirador', 'Hostal Asturias', 'Hotel Gran Paseo', 'Hostal Pilar', 'Hotel Imperio', 'Pensión Castilla', 'Hotel Bravo', 'Hostal Oriente', 'Hotel Cibelina', 'Hostal Tres Luces', 'Hotel Retiro', 'Hostal Conde'],
  ['Ferretería Gil', 'Relojería Mora', 'Mercería Pili', 'Loterías nº 28', 'Peluquería Toni', 'Regalos Sol', 'Flores Amparo', 'Estanco', 'Guitarras Molina', 'Abanicos Serra', 'Cuchillería Ruiz', 'Zapatero Paco'],
]
const BOARDS = ['#1d2a24', '#4a1712', '#15202e', '#ded5c1', '#2b2622', '#5b3a1e', '#f1ede2', '#0f3b32', '#6e1f1b', '#222222', '#c9a24b', '#35506b']

/** A sign is drawn on 512 by 64 points, which stand for this many metres over a shop. */
export const SIGN = { wide: 4.64, tall: 0.58 }

/** The sheet of all signs, and how many metres the letters of each one take. */
export function signSheet() {
  const letters = new Float32Array(128)
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 2048
  const pen = canvas.getContext('2d')!
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  const faces = ['600 40px Georgia, serif', '700 38px "Trebuchet MS", sans-serif', 'italic 600 42px Georgia, serif', '700 36px Figtree, Inter, Arial, sans-serif', '600 40px "Times New Roman", serif']
  for (let i = 0; i < 128; i++) {
    const trade = Math.floor(i / SIGNS_A_TRADE), n = i % SIGNS_A_TRADE
    const name = NAMES[trade]?.[n] ?? ''
    const x = (i % 4) * 512, y = Math.floor(i / 4) * 64
    let board = BOARDS[(i * 7 + trade * 5) % BOARDS.length]
    if (name === 'FARMACIA') board = '#0c6b3c'
    pen.fillStyle = board
    pen.fillRect(x, y, 512, 64)
    const bright = parseInt(board.slice(1, 3), 16) + parseInt(board.slice(3, 5), 16) + parseInt(board.slice(5, 7), 16) > 380
    pen.fillStyle = bright ? '#2a211a' : ['#f3e9cf', '#e9c46a', '#ffffff'][i % 3]
    pen.font = faces[i % faces.length]
    const text = n % 3 === 0 ? name.toUpperCase() : name
    pen.fillText(text, x + 256, y + 34, 330)
    letters[i] = (Math.min(pen.measureText(text).width, 330) / 512) * SIGN.wide
  }
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.flipY = false
  t.anisotropy = 8
  return { map: t, letters }
}
