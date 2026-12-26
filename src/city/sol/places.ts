/** Where things stand in the Puerta del Sol, metres on the map: read from OpenStreetMap (data/raw/osm.json), heights from photographs. */
type Spot = [number, number]

/** The way down to the trains: the middle of its mouth, which looks east, and the way its axis runs. */
export const STATION = { x: -26.9, z: 137.6 }
/** Stairs of the Metro: the first step, and a place farther down. */
export const SOL_MOUTHS: { name: string; from: Spot; to: Spot }[] = [
  { name: 'SOL', from: [-177.2, 152.5], to: [-168.4, 151.7] },
  { name: 'SOL', from: [-65.3, 106.7], to: [-57.5, 108.4] },
  { name: 'SOL', from: [-36.9, 113.2], to: [-44, 110.9] },
  { name: 'SOL', from: [-87.6, 159.5], to: [-80, 158.7] },
]
/** The lift: where, and the way it looks. */
export const SOL_LIFT: [number, number, number] = [-46.6, 121.4, -0.35]
/** The long benches of granite, along their middle. */
export const BENCHES: Spot[][] = [
  [[-121, 111.7], [-118.3, 117.6], [-114, 115.7], [-110.1, 114.4]], [[-104.4, 112.7], [-99.9, 111.6], [-95.8, 110.9], [-96.7, 104.5]], [[-81.8, 102.9], [-81.5, 109.2], [-73, 109.1]],
  [[-138.1, 128.8], [-134.1, 126.1], [-130.9, 124.2], [-133.9, 118.9]], [[-157.2, 136.9], [-149.1, 137.6], [-143.3, 132.7]], [[-30.3, 120.5], [-25.5, 122.8], [-18.6, 120.8]],
]
/** The awnings: two long sides each, from which the cloths are hung between masts, and how many cloths. */
export const AWNINGS: { left: Spot[]; right: Spot[]; cloths: number }[] = [
  { left: [[-128.4, 126.6], [-141.1, 135.6]], right: [[-135.4, 116.8], [-148, 125.8]], cloths: 3 },
  { left: [[-94.7, 114.3], [-106.4, 116.8], [-117.1, 120.8]], right: [[-97, 102.6], [-109.9, 105.3], [-121.1, 111]], cloths: 4 },
  { left: [[-58.2, 114.4], [-69.8, 112.6], [-81.3, 112.4]], right: [[-56.4, 102.4], [-69.4, 100.8], [-81.7, 101.3]], cloths: 4 },
  { left: [[-31.7, 123.8], [-45.3, 118.4]], right: [[-26.7, 113.1], [-41.3, 107.2]], cloths: 3 },
]
export const MARIBLANCA = { x: -174.1, z: 135.5 }
/** Round kiosks of glass. */
export const KIOSKS = [{ x: -159.8, z: 157.5, turn: 2.6, word: 'PRENSA' }, { x: -2, z: 136, turn: 1.5, word: 'RECUERDOS' }]
/** From here the roads of Spain are measured. */
export const ZERO = { x: -110.4, z: 161.8 }
/** The basin round the king on his horse: a thin disc, nearly full. */
export const BASIN = { x: -127.6, z: 147.7 }
/** The square from house to house, an oval: its middle and half its length and depth. */
const SQUARE = { x: -90, z: 137, long: 114, deep: 58 }
export const inSquare = (x: number, z: number) => ((x - SQUARE.x) / SQUARE.long) ** 2 + ((z - SQUARE.z) / SQUARE.deep) ** 2 < 1
/** The sign on number 11: the middle of its frame, how high the roof lies there, the way it looks, its width and height. */
export const NEON = { x: -112.8, z: 93.7, roof: 32.9, turn: Math.atan2(-0.2735, 0.9619), wide: 21.2, high: 7.2 }
