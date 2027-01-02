/** Statues of marble, stone and bronze, of the Plaza de Oriente, the Plaza de España, the Plaza de Cibeles, the Puerta de Alcalá, the fountain of Neptune, the Prado Museum, the Plaza de la Lealtad, the cathedral of the Almudena, the Congreso, the Plaza de Colón, the Plaza de la Villa, the Palacio de Santa Cruz and the Palacio Longoria: shaped by tools/figures from formulas, drawn finely close by and coarsely from afar. */
import * as THREE from 'three/webgpu'
import { Herd, reader, type Kind, type View } from '../../core/herd'
import { packed, type Pack } from '../../core/load'
import { small } from '../../core/small'
import { flood } from '../../light/flood'
import type { Light } from '../../look/lit'
import { bend, S } from '../../look/surfaces'
import { abs, attribute, cos, finding, flat, float, Fn, fract, max, mix, normalize, positionGeometry, positionPrevious, positionWorld, saturate, select, sin, smoothstep, step, varying, vec2, vec3, type Node } from '../../look/tsl'
import { noise } from '../ground'

/** What a statue is made of: its colour, how rough, how much metal, and how dark it has become in its hollows. */
export const OF = {
  marble: { tone: [0.72, 0.69, 0.63], rough: 0.55, metal: 0, grime: 0.55 },
  white: { tone: [0.74, 0.725, 0.69], rough: 0.62, metal: 0, grime: 0.4 },
  /** The limestone of Colmenar, that has stood in the rain for centuries. */
  weathered: { tone: [0.63, 0.6, 0.53], rough: 0.8, metal: 0, grime: 0.9 },
  sandy: { tone: [0.6, 0.5, 0.36], rough: 0.66, metal: 0, grime: 0.75 },
  /** Of the Palacio Longoria. */
  honeyed: { tone: [0.82, 0.69, 0.495], rough: 0.8, metal: 0, grime: 0.6 },
  /** Of the monument to a corporal in the garden to the north. */
  sandstone: { tone: [0.6, 0.515, 0.375], rough: 0.88, metal: 0, grime: 0.95 },
  /** The rock under the goddess of the Plaza de Cibeles, and her lions, whom the water has turned the colour of honey. */
  rock: { tone: [0.33, 0.265, 0.185], rough: 0.88, metal: 0, grime: 0.95 },
  honey: { tone: [0.6, 0.485, 0.325], rough: 0.6, metal: 0, grime: 0.8 },
  /** The palaces about the Plaza de Cibeles: cream stone. */
  cream: { tone: [0.63, 0.545, 0.385], rough: 0.78, metal: 0, grime: 0.5 },
  /** The white stone of the Palacio de Cibeles and of the Banco de España. */
  chalk: { tone: [0.72, 0.685, 0.61], rough: 0.78, metal: 0, grime: 0.32 },
  /** The white stone of Colmenar on the Puerta de Alcalá, cleaned a few years ago. */
  colmenar: { tone: [0.76, 0.728, 0.66], rough: 0.76, metal: 0, grime: 0.42 },
  /** Ornament painted the colour of ochre, on the great hotel by the fountain of Neptune. */
  ochre: { tone: [0.6, 0.425, 0.225], rough: 0.8, metal: 0, grime: 0.4 },
  bronze: { tone: [0.075, 0.082, 0.07], rough: 0.5, metal: 0.62, grime: 0.95 },
  /** Dark bronze that is waxed and has hardly turned. */
  umber: { tone: [0.074, 0.07, 0.062], rough: 0.46, metal: 0.55, grime: 0.12 },
  /** The lions of the Congreso, cast from the bronze of cannons: brown, worn a little bright. */
  cannon: { tone: [0.118, 0.094, 0.066], rough: 0.42, metal: 0.5, grime: 0.2 },
  /** Bronze nearly black, with a breath of green. */
  patina: { tone: [0.05, 0.082, 0.066], rough: 0.52, metal: 0.45, grime: 0.42 },
  /** Bronze gone green. */
  verdigris: { tone: [0.13, 0.2, 0.155], rough: 0.66, metal: 0.3, grime: 0.9 },
  /** The granite on the front of San Francisco el Grande, and the American walnut of its doors. */
  granite: { tone: [0.37, 0.365, 0.35], rough: 0.82, metal: 0, grime: 0.4 },
  /** The gothic column of Columbus: limestone gone grey and brown. */
  gothic: { tone: [0.37, 0.33, 0.275], rough: 0.86, metal: 0, grime: 0.8 },
  /** Bronze under leaf of gold. */
  gilt: { tone: [0.86, 0.57, 0.14], rough: 0.36, metal: 0.4, grime: 0.6 },
  /** The same when it has hung in the street for a hundred years: the heads of the columns of the Banco de Bilbao. */
  tarnished: { tone: [0.46, 0.3, 0.115], rough: 0.5, metal: 0.3, grime: 0.3 },
  walnut: { tone: [0.15, 0.072, 0.034], rough: 0.46, metal: 0, grime: 0.7 },
} as const
export type Stuff = keyof typeof OF

export const FIGURES = ['king_a', 'king_b', 'king_c', 'king_d', 'king_e', 'king_f', 'horse', 'lion', 'god', 'god_child', 'mask', 'relief_a', 'relief_b', 'frieze', 'trophy', 'soldier', 'glory', 'fray_a', 'fray_b', 'bust', 'reaching',
  // About Cervantes, from the pack of the Plaza de España.
  'cervantes', 'quixote', 'sancho', 'dulcinea', 'aldonza', 'literature', 'resting', 'warrior', 'gypsy', 'rogues', 'helm', 'plume', 'jar', 'arms', 'nymph',
  // Of the Plaza de Cibeles.
  'cybele', 'strider_a', 'strider_b', 'wheel', 'car', 'putti', 'mound', 'vasekids',
  // On the palaces about it.
  'mantle', 'victory_a', 'victory_b', 'urn', 'bracket', 'scrolls', 'shell', 'cartouche', 'band', 'escut', 'crest', 'royal',
  // And on the Banco de España.
  'medusa', 'medal_a', 'medal_b', 'pillar', 'maid', 'genius_a', 'genius_b', 'wealth',
  // Of the Puerta de Alcalá and the gate of the Retiro.
  'ionic', 'satyr', 'lionhead', 'festoon', 'horns', 'swag', 'drop', 'majesty', 'seated_a', 'seated_b', 'seated_c', 'seated_d', 'panoply_a', 'panoply_b', 'panoply_c', 'panoply_d', 'children_a', 'children_b',
  // Of the fountain of Neptune.
  'neptune', 'conch', 'paddle', 'seahorse_a', 'seahorse_b', 'seawater',
  // Of the Prado Museum and its garden.
  'ancon', 'corinth', 'vase', 'homage', 'muse_a', 'muse_b', 'muse_c', 'muse_d', 'shield_a', 'shield_b', 'shield_c', 'shield_d', 'velaz', 'goya', 'murillo', 'maja', 'dreams',
  // Of the memorial in the Plaza de la Lealtad.
  'patria', 'virtud', 'valor', 'constancia', 'laurels', 'wreath',
  // Of the cathedral of the Almudena.
  'virgin', 'angel', 'peter', 'paul', 'scribe', 'john', 'james', 'isidro', 'teresa', 'cabeza',
  // At the northern steps of the Jardines de Sabatini.
  'groom_a', 'groom_b',
  // Of the Congreso and its square.
  'leon_a', 'leon_b', 'cervantes_b', 'cortes',
  // Of the monument to Columbus, and the admiral of the Plaza de la Villa.
  'colon', 'herald', 'isabel', 'caravel', 'bazan',
  // Of San Isidro and of the Encarnación, and the poet in the garden before it.
  'saints', 'annuncia', 'lope',
  // Of the Palacio de Santa Cruz and the fountain before it.
  'orfeo', 'fleece',
  // What grows on the Palacio Longoria.
  'dama', 'stem', 'corona', 'friso', 'hojas', 'cresta', 'oculo', 'remate', 'dosel', 'flor', 'baranda',
  // On the church of the Salesas and in its forecourt.
  'visitation', 'tables', 'posy', 'garland', 'capital', 'cherub', 'adoring', 'bouquet',
  // About the doorway of the Hospicio, and over its windows.
  'blazon', 'dintel', 'jamba', 'estipite', 'cortina', 'hornacina', 'atico', 'fernando',
  // On the front of the Teatro Español.
  'frontis', 'retrato_a', 'retrato_b', 'retrato_c', 'lira', 'laureola',
  // Over the great door of San Ginés.
  'papal',
  // Of the monument to Cánovas before the Senate.
  'canovas', 'historia', 'duelo',
  // Of the Real Academia Española, the Casón del Buen Retiro and the monument between them.
  'rosette', 'quill', 'sphinx', 'crucible', 'laurea', 'cristina', 'musica', 'escena',
  // On the front of the church of the Calatravas and along the edges of its roofs.
  'alferez', 'abad', 'grifo', 'rodela',
  // On the headquarters of the Navy, and on the church of San José.
  'armada', 'ancla', 'fiera', 'carmen', 'escudo',
  // On the Palacio de la Equitativa.
  'elefante', 'fortuna',
  // In the botanical garden.
  'sabio_a', 'sabio_b', 'linneo',
  // On the towers of the Banco de Bilbao, and under its long balcony.
  'corcel_a', 'corcel_b', 'carro', 'auriga', 'oficio_a', 'oficio_b', 'cartela',
  // About the Plaza de Canalejas.
  'osa', 'paje_a', 'paje_b', 'aguila', 'mercurio', 'flora', 'calculo', 'economia', 'blason', 'mensula', 'capitel',
  // On the Edificio Metrópolis and on its dome.
  'reaper', 'bearer', 'hearth', 'flight', 'shelter', 'lean_a', 'lean_b', 'bow', 'strand', 'torch', 'rocaille', 'diadem',
  // On Gran Vía 1, and on the Círculo de Bellas Artes.
  'amores', 'telamon', 'faja', 'corro', 'atenea', 'pintura', 'concierto', 'escultura',
  // On the Casa de Correos, and on the Edificio Telefónica.
  'timpano', 'hercules', 'guirnalda', 'portada', 'copete', 'reales', 'venera', 'escudete'] as const
/** Where they are kept. */
export const PACKS = ['models/oriente.bin.gz', 'models/espana.bin.gz', 'models/cibeles.bin.gz', 'models/palaces.bin.gz', 'models/alcala.bin.gz', 'models/neptuno.bin.gz', 'models/museo.bin.gz', 'models/lealtad.bin.gz', 'models/almudena.bin.gz', 'models/sabatini.bin.gz', 'models/cortes.bin.gz', 'models/colon.bin.gz', 'models/lope.bin.gz', 'models/cruz.bin.gz', 'models/longoria.bin.gz', 'models/salesas.bin.gz', 'models/hospicio.bin.gz', 'models/espanol.bin.gz', 'models/gines.bin.gz', 'models/senado.bin.gz', 'models/academia.bin.gz', 'models/calatravas.bin.gz', 'models/navy.bin.gz', 'models/jose.bin.gz', 'models/equitativa.bin.gz', 'models/botanico.bin.gz', 'models/bilbao.bin.gz', 'models/canalejas.bin.gz', 'models/granvia.bin.gz', 'models/circulo.bin.gz', 'models/reloj.bin.gz'] as const
/** One statue: where its foot stands, which way it looks (0: south, as in the façades), how much larger than it was shaped; lit: lamps shine up at it in the evening, from the ground or, high on a house, from the ledge under it, there also white ones. */
export interface Figure { name: (typeof FIGURES)[number]; x: number; y: number; z: number; turn: number; size?: number; of: Stuff; lit?: boolean | 'ledge' | 'white' }

/** Up to which distance the fine and the middling form are drawn, and from where on nobody sees it at all, metres. */
const UNTIL: Partial<Record<Figure['name'], [number, number, number]>> = { horse: [24, 75, 700], lion: [15, 48, 420], god: [16, 50, 400], god_child: [16, 50, 400], mask: [11, 32, 200], relief_a: [18, 50, 260], relief_b: [18, 50, 260], frieze: [15, 36, 160], trophy: [12, 36, 260], glory: [15, 46, 420], fray_a: [14, 42, 300], fray_b: [14, 42, 300], bust: [9, 28, 220], reaching: [9, 28, 220],
  cervantes: [28, 85, 700], quixote: [26, 80, 600], sancho: [26, 80, 600], dulcinea: [18, 55, 450], aldonza: [18, 55, 450], literature: [18, 55, 450], resting: [16, 50, 400], warrior: [16, 50, 400], gypsy: [24, 75, 500], rogues: [24, 75, 500], helm: [16, 70, 700], plume: [16, 70, 700], jar: [16, 70, 700], nymph: [16, 70, 500], arms: [10, 40, 400],
  groom_a: [24, 75, 600], groom_b: [24, 75, 600],
  leon_a: [24, 70, 550], leon_b: [24, 70, 550], cervantes_b: [22, 65, 550], cortes: [42, 120, 900],
  // One rides round them at sixteen metres and more.
  cybele: [32, 90, 700], strider_a: [30, 85, 650], strider_b: [30, 85, 650], wheel: [26, 75, 500], car: [28, 80, 700], putti: [28, 80, 600], mound: [32, 95, 700], vasekids: [16, 50, 350],
  // High up on the walls: nobody comes nearer than their height.
  mantle: [40, 110, 900], victory_a: [40, 110, 900], victory_b: [40, 110, 900], urn: [26, 75, 700], bracket: [18, 50, 260], scrolls: [18, 50, 220], shell: [18, 50, 260], cartouche: [18, 50, 260], band: [22, 60, 360], escut: [24, 60, 360], crest: [26, 75, 500], royal: [30, 85, 600],
  medusa: [28, 80, 700], medal_a: [18, 50, 300], medal_b: [18, 50, 300], pillar: [32, 90, 600], maid: [24, 70, 500], genius_a: [34, 95, 700], genius_b: [34, 95, 700], wealth: [40, 110, 900],
  // On the Puerta de Alcalá: ten metres up and more.
  ionic: [17, 48, 420], satyr: [17, 48, 300], lionhead: [18, 50, 340], festoon: [18, 52, 320], horns: [18, 52, 320], swag: [24, 60, 340], drop: [24, 60, 300], majesty: [36, 100, 1000],
  seated_a: [26, 75, 700], seated_b: [26, 75, 700], seated_c: [26, 75, 700], seated_d: [26, 75, 700], panoply_a: [28, 80, 800], panoply_b: [28, 80, 800], panoply_c: [32, 88, 800], panoply_d: [32, 88, 800], children_a: [18, 55, 450], children_b: [18, 55, 450],
  // One rides round them at twenty metres and more.
  neptune: [34, 95, 800], conch: [32, 90, 700], paddle: [28, 80, 500], seahorse_a: [32, 90, 650], seahorse_b: [32, 90, 650], seawater: [32, 95, 700],
  ancon: [16, 48, 340], corinth: [16, 48, 420], vase: [15, 45, 380], homage: [42, 120, 900], muse_a: [15, 46, 400], muse_b: [15, 46, 400], muse_c: [15, 46, 400], muse_d: [15, 46, 400], shield_a: [15, 45, 300], shield_b: [15, 45, 300], shield_c: [15, 45, 300], shield_d: [15, 45, 300],
  velaz: [24, 75, 600], goya: [24, 75, 600], murillo: [24, 75, 600], maja: [20, 60, 450], dreams: [22, 70, 600],
  // Nine metres up, over a platform nobody rides on.
  patria: [26, 75, 550], virtud: [26, 75, 550], valor: [26, 75, 550], constancia: [26, 75, 550], laurels: [22, 60, 350], wreath: [20, 55, 320],
  // From five metres up to forty.
  virgin: [42, 110, 900], angel: [26, 75, 700], peter: [22, 70, 700], paul: [22, 70, 700], scribe: [24, 70, 600], john: [24, 70, 600], james: [24, 70, 600], isidro: [30, 85, 800], teresa: [30, 85, 800], cabeza: [30, 85, 800],
  // Behind water, up to eighteen metres; the admiral over his flowers.
  colon: [30, 85, 900], herald: [22, 60, 500], isabel: [24, 65, 420], caravel: [24, 65, 420], bazan: [24, 75, 600],
  // Ten metres up and eight; the poet on a pedestal half as high.
  saints: [28, 80, 600], annuncia: [22, 65, 500], lope: [24, 75, 600],
  // Four metres over the square; thirteen up and more.
  orfeo: [20, 60, 500], fleece: [30, 85, 600],
  // On a house one passes ten metres away: nothing of it lower than four metres.
  dama: [20, 60, 320], stem: [15, 45, 220], corona: [18, 55, 300], friso: [17, 52, 260], hojas: [18, 55, 300], cresta: [24, 75, 500], oculo: [22, 65, 500], remate: [22, 65, 420], dosel: [24, 75, 450], flor: [13, 40, 160], baranda: [18, 55, 320],
  visitation: [20, 60, 320], tables: [20, 60, 320], posy: [18, 55, 280], garland: [17, 50, 260], capital: [18, 50, 320], cherub: [15, 45, 220], adoring: [24, 75, 500], bouquet: [15, 45, 300],
  // On a front one passes twelve metres away: the doorway fills the view, the arms hang nine metres up.
  blazon: [18, 52, 300], dintel: [26, 75, 500], jamba: [20, 60, 380], estipite: [20, 62, 420], cortina: [20, 60, 380], hornacina: [28, 80, 520], atico: [30, 85, 600], fernando: [26, 78, 460], papal: [22, 66, 480],
  // Read from the plaza: the gables over the windows nine metres up, the poets over them, the lyre at fourteen.
  frontis: [18, 52, 340], retrato_a: [18, 52, 340], retrato_b: [18, 52, 340], retrato_c: [18, 52, 340], lira: [28, 80, 600], laureola: [16, 46, 260],
  // Over its rings of granite: nobody comes nearer than six metres, the statesman stands twelve up.
  canovas: [26, 75, 700], historia: [22, 65, 600], duelo: [20, 60, 500],
  // Under the eaves of a house one passes ten metres away; the queen eight metres up behind her railing.
  rosette: [18, 50, 300], quill: [18, 50, 300], sphinx: [22, 65, 500], crucible: [24, 70, 700], laurea: [22, 60, 360], cristina: [26, 75, 800], musica: [22, 65, 600], escena: [18, 55, 360],
  // Ten metres up and more.
  alferez: [24, 70, 500], abad: [24, 70, 500], grifo: [22, 62, 420], rodela: [22, 62, 420],
  // Among hedges: one rides past them at four metres.
  sabio_a: [16, 50, 260], sabio_b: [16, 50, 260], linneo: [11, 34, 200],
  // Thirty-five metres up, read against the sky from far down the street; the shields hang at eight.
  corcel_a: [48, 130, 1100], corcel_b: [48, 130, 1100], carro: [48, 130, 1100], auriga: [48, 130, 1100], oficio_a: [34, 95, 700], oficio_b: [34, 95, 700], cartela: [18, 52, 320],
  // From five metres up to twenty.
  osa: [18, 54, 420], paje_a: [26, 75, 550], paje_b: [26, 75, 550], aguila: [18, 50, 320], mercurio: [26, 72, 450], flora: [20, 58, 420], calculo: [20, 60, 480], economia: [20, 60, 480], blason: [26, 75, 500], mensula: [13, 38, 260], capitel: [17, 50, 380],
  reaper: [26, 75, 550], bearer: [26, 75, 550], hearth: [26, 75, 550], flight: [30, 90, 2000], shelter: [34, 95, 800], lean_a: [26, 75, 500], lean_b: [26, 75, 500], bow: [32, 80, 700], strand: [32, 80, 700], torch: [30, 75, 700], rocaille: [30, 75, 600], diadem: [32, 85, 900],
  amores: [22, 60, 260], telamon: [18, 50, 220], faja: [18, 50, 260], corro: [26, 70, 420], atenea: [60, 190, 2400], pintura: [30, 85, 500], concierto: [30, 85, 500], escultura: [30, 85, 500],
  // Twelve metres up and more; the great arms seventy.
  timpano: [32, 95, 700], hercules: [22, 64, 320], guirnalda: [26, 70, 320], portada: [26, 78, 480], copete: [32, 95, 700], reales: [62, 190, 2400], venera: [48, 130, 900], escudete: [40, 105, 420] }
const KING: [number, number, number] = [13, 42, 420]

/** The forms of every figure, from fine to coarse. `skin`: the normal, and in w how much light comes into the hollows. */
export function forms({ of, about }: Pack, least = 0): Map<string, THREE.BufferGeometry[]> {
  const out = new Map<string, THREE.BufferGeometry[]>()
  for (const { name, corners: [first, many], faces: [from, long] } of about.things as { name: string; corners: [number, number]; faces: [number, number] }[]) {
    const cut = name.lastIndexOf('_'), level = Number(name.slice(cut + 1)), list = out.get(name.slice(0, cut)) ?? []
    out.set(name.slice(0, cut), list)
    // A phone gets along without the finest.
    if (level < least) continue
    const skin = new Int8Array(many * 4), g = new THREE.BufferGeometry()
    for (let i = 0; i < many; i++) { for (let k = 0; k < 3; k++) skin[i * 4 + k] = of.normal[(first + i) * 3 + k] * 2; skin[i * 4 + 3] = of.shade[first + i] * 2 }
    g.setAttribute('position', new THREE.BufferAttribute(of.at.slice(first * 3, (first + many) * 3), 3))
    g.setAttribute('skin', new THREE.BufferAttribute(skin, 4, true))
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(of.faces.subarray(from, from + long)), 1))
    list.push(g)
  }
  return out
}

/** Four groups of four numbers for each: place and turn; size, roughness, metal, grime; colour and a number of its own, from 1 on where lamps shine up at it, from 2 on from a ledge close by, from 3 on from white lamps there; the ball it fits in. */
export function rows(list: Figure[], shapes: Map<string, THREE.BufferGeometry[]>) {
  const records = new Float32Array(list.length * 16), of = new Uint32Array(list.length)
  list.forEach(({ name, x, y, z, turn, size = 1, of: stuff, lit }, i) => {
    const g = shapes.get(name)![0], { tone, rough, metal, grime } = OF[stuff], c = Math.cos(turn), s = Math.sin(turn)
    if (!g.boundingSphere) g.computeBoundingSphere()
    const { center: m, radius } = g.boundingSphere!
    of[i] = FIGURES.indexOf(name)
    records.set([x, y, z, turn, size, rough, metal, grime, ...tone, ((i * 0.618) % 1) + (lit === 'white' ? 3 : lit === 'ledge' ? 2 : lit ? 1 : 0), x + (m.x * c - m.z * s) * size, y + m.y * size, z + (m.x * s + m.z * c) * size, radius * size], i * 16)
  })
  return { records, of }
}

function paint(light: Light, view: View) {
  const read = reader(view), foot = read(0), how = read(1), hue = read(2), c = cos(foot.w), s = sin(foot.w), look = light.look
  const turned = (d: Node) => vec3(d.x.mul(c).sub(d.z.mul(s)), d.y, d.x.mul(s).add(d.z.mul(c)))
  const m = new THREE.MeshStandardNodeMaterial()
  ;(m as any).positionNode = Fn(() => {
    const p = turned(positionGeometry.mul(how.x)).add(foot.xyz).toVar()
    positionPrevious.assign(p)
    return p
  })()
  const skin = attribute('skin', 'vec4'), n = normalize(varying(turned(skin.xyz))), open = varying(skin.w), own = varying(positionGeometry), { y: rough, z: metal, w: grime } = flat(how) as any, tone = flat(hue), at = positionWorld
  const f = finding(() => {
    const a = abs(n), face = select(a.y.greaterThan(0.7), own.xz, select(a.x.greaterThan(a.z), own.zy, own.xy)).toVar(), seed = fract(tone.w).mul(37)
    const cloud = noise(face.mul(1.7).add(seed)), fine = noise(face.mul(9).add(seed)), runs = noise(vec2(face.x.mul(13).add(seed), face.y.mul(0.9))).mul(0.6).add(cloud.mul(0.4))
    const shut = float(1).sub(open).toVar(), up = smoothstep(0.35, 0.95, n.y), bronze = step(0.3, metal).toVar()
    const grain = look.grain(S.concrete, face.div(0.9))
    // Stone: washed white where the rain runs, dark where it never comes, with grey lichen on what lies flat.
    const stone = tone.xyz.mul(mix(vec3(1), grain, 0.55)).mul(mix(0.86, 1.06, cloud)).toVar()
    stone.mulAssign(mix(vec3(1), vec3(0.42, 0.37, 0.31), smoothstep(0.12, 0.85, shut.add(runs.sub(0.5).mul(0.5))).mul(grime)))
    stone.mulAssign(mix(vec3(1), vec3(0.6, 0.59, 0.53), up.mul(smoothstep(0.35, 0.75, fine.mul(0.5).add(cloud.mul(0.5)))).mul(grime)))
    // Bronze: brown where it is bare, green where water runs and stands.
    const green = smoothstep(0.3, 0.85, shut.mul(0.9).add(runs.mul(0.62)).add(up.mul(0.16))).toVar()
    const metal_ = mix(tone.xyz.mul(mix(0.75, 1.35, cloud)), vec3(0.12, 0.2, 0.165).mul(mix(0.65, 1.2, fine)), green.mul(grime).mul(1.25).min(1))
    const colour = mix(stone, metal_, bronze)
    // Metal throws back far more of a lamp near by than its colour tells.
    const high = max(at.y.sub(light.bake.ground(at.xz)), 0), over = select(tone.w.lessThan(2), high, high.min(4.5))
    const lamps = colour.mul(mix(1, 2.5, bronze)).mul(flood(over, at.x.add(at.z), 1, step(3, tone.w))).mul(saturate(float(0.5).sub(n.y.mul(0.95)))).mul(open.pow(0.6)).mul(step(1, tone.w))
    return {
      glow: lamps, colour, rough: mix(rough, 0.78, green.mul(bronze)).add(fine.sub(0.5).mul(0.12)), metal: metal.mul(float(1).sub(green.mul(0.75))),
      slope: look.rough(S.concrete, face.div(0.9)).xy.mul(mix(0.28, 0.16, bronze)), crease: float(1).sub(shut.mul(0.62)).mul(mix(1, 0.75, smoothstep(0.1, -0.7, n.y))),
    }
  })
  return light.dress(m, { at, albedo: f.colour, rough: f.rough, metal: f.metal, normal: bend(n, f.slope), face: n, crease: f.crease, glow: f.glow, shine: 0.045 })
}

/** All statues of the list in one herd. */
export async function buildFigures(light: Light, list: Figure[]): Promise<Herd> {
  const least = small ? 1 : 0, shapes = new Map((await Promise.all(PACKS.map(packed))).flatMap((pack) => [...forms(pack, least)])), { records, of } = rows(list, shapes)
  const kinds: Kind[] = FIGURES.map((name) => ({ name, shapes: shapes.get(name)!, until: (UNTIL[name] ?? KING).slice(least), shadow: 1 }))
  const herd = new Herd(kinds, records, of, 4, (read) => read(3), (view) => { const m = paint(light, view); return kinds.map(() => [m]) })
  herd.group.name = 'figures'
  return herd
}
