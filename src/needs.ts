/** Everything the first picture needs, in the order in which the city is built. */
import { SHEET } from './city/signs'
import { dots, small } from './core/small'
import type { Job } from './core/take'
import { file } from './light/air'
import type { Hour } from './light/hour'
import { PAGES } from './ride/cockpit'

const bytes = (...paths: string[]): Job[] => paths.map((path) => ({ path, kind: 'bytes' }))
const packs = (...paths: string[]): Job[] => paths.map((path) => ({ path, kind: 'pack' }))
const pictures = (...paths: string[]): Job[] => paths.map((path) => ({ path, kind: 'picture' }))
const squares = (path: string, wide: number, deep = wide, woven = 0): Job => ({ path, kind: 'squares', wide, deep, woven })
/** The sky of an hour and the light that comes from it. */
export const heaven = (hour: Hour) => ({ sky: `look/sky${hour === 'evening' ? '-evening' : ''}.webp`, light: `look/light${hour === 'evening' ? '-evening' : ''}.bin.gz` })

export const needs = (hour: Hour): Job[] => [
  ...bytes('city/meta.json', 'look/look.json', 'city/places.json', 'city/town.json', 'city/blocks.bin.gz', 'city/paint.bin.gz'),
  ...packs('city/terrain.bin.gz', 'city/walls.bin.gz', 'city/field.bin.gz', 'city/ground.bin.gz', 'city/roof.bin.gz', 'models/street.bin.gz', 'models/clutter.bin.gz', 'models/fleet.bin.gz', 'models/landmarks.bin.gz', 'models/oriente.bin.gz', 'models/espana.bin.gz', 'models/cibeles.bin.gz', 'models/palaces.bin.gz', 'models/alcala.bin.gz', 'models/neptuno.bin.gz', 'models/museo.bin.gz', 'models/lealtad.bin.gz', 'models/almudena.bin.gz', 'models/sabatini.bin.gz', 'models/cortes.bin.gz', 'models/colon.bin.gz', 'models/lope.bin.gz'),
  ...bytes(heaven(hour).light),
  { path: 'models/people.bin.gz', kind: 'moves', half: small },
  ...bytes('city/rim.json', 'city/rim.trees.bin.gz'),
  ...packs('city/rim.land.bin.gz', 'city/rim.houses.bin.gz'),
  ...pictures(file('sight'), file(hour)),
  squares('look/surface-colour.avif', dots(1024)), squares('look/surface-relief.avif', dots(1024)), squares('look/walls-colour.avif', dots(1024)), squares('look/walls-relief.avif', dots(1024)),
  squares('look/signs.webp', dots(SHEET.size), dots(SHEET.size), SHEET.cards), squares('look/rooms.avif', dots(1024), dots(512)),
  ...pictures(heaven(hour).sky, 'city/air.avif', 'look/people.avif', 'look/people-relief.avif', 'look/leaves.avif', 'look/fleet.webp', 'look/posters.webp', 'look/fresco.avif', 'city/rim.avif', 'city/far.avif'),
  ...packs('models/cockpit.bin.gz'), ...pictures(...Object.values(PAGES)),
]
