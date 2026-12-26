/** Everything the first picture needs, in the order in which the city is built. */
import { SHEET } from './city/signs'
import type { Job } from './core/take'
import { file } from './light/air'
import type { Hour } from './light/hour'

const bytes = (...paths: string[]): Job[] => paths.map((path) => ({ path, kind: 'bytes' }))
const pictures = (...paths: string[]): Job[] => paths.map((path) => ({ path, kind: 'picture' }))
const squares = (path: string, wide: number, deep = wide, woven = 0): Job => ({ path, kind: 'squares', wide, deep, woven })
const mesh = (name: string) => [`city/${name}.pos.bin.gz`, `city/${name}.tag.bin.gz`, `city/${name}.idx.bin.gz`]
/** The sky of an hour and the light that comes from it. */
export const heaven = (hour: Hour) => ({ sky: `look/sky${hour === 'evening' ? '-evening' : ''}.webp`, light: `look/light${hour === 'evening' ? '-evening' : ''}.bin.gz` })

export const needs = (hour: Hour): Job[] => [
  ...bytes('city/meta.json', 'look/look.json', 'city/places.json', 'city/town.json', 'city/terrain.bin.gz', 'city/blocks.bin.gz', 'city/walls.bin.gz', 'city/field.bin.gz', 'city/paint.bin.gz', ...mesh('ground'), ...mesh('roof')),
  ...bytes(heaven(hour).light, 'models/street.glb', 'models/clutter.glb', 'models/fleet.bin.gz', 'models/landmarks.glb.gz', 'models/people.json', 'models/people.bin.gz'),
  ...bytes('city/rim.json', 'city/rim.land.bin.gz', 'city/rim.walls.bin.gz', 'city/rim.roof.pos.bin.gz', 'city/rim.roof.idx.bin.gz', 'city/rim.trees.bin.gz'),
  ...pictures(file('sight'), file(hour)),
  squares('look/surface-colour.webp', 1024), squares('look/surface-relief.webp', 1024), squares('look/walls-colour.webp', 1024), squares('look/walls-relief.webp', 1024), squares('look/signs.webp', SHEET.size, SHEET.size, SHEET.cards), squares('look/rooms.webp', 1024, 512),
  ...pictures(heaven(hour).sky, 'city/sky.webp', 'look/people.webp', 'look/people-relief.webp', 'look/leaves.webp', 'look/fleet.webp', 'look/posters.webp', 'city/rim.webp', 'city/far.webp'),
  ...bytes('models/cockpit.glb'),
]
