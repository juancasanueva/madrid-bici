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
