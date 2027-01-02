import * as THREE from 'three/webgpu'
import { buildBeyond } from './city/beyond'
import { H, loadCity, W } from './city/data'
import { buildFacades } from './city/facade'
import { Floor } from './city/floor'
import { buildGround, buildRoofs } from './city/ground'
import { buildWear } from './city/litter'
import { buildPaint } from './city/paint'
import { Driving } from './city/driving'
import { Fleet } from './city/fleet'
import { buildParked } from './city/parked'
import { buildLandmarks, Hiding, partOf } from './city/landmarks'
import { lively } from './city/lively'
import { pierced } from './city/hole'
import { mayor } from './city/mayor'
import { bolsa } from './city/bolsa'
import { botanico } from './city/botanico'
import { colon } from './city/colon'
import { encarnacion } from './city/encarnacion'
import { cruz } from './city/cruz'
import { longoria } from './city/longoria'
import { hospicio } from './city/hospicio'
import { descalzas } from './city/descalzas'
import { espanol } from './city/espanol'
import { gines } from './city/gines'
import { academia } from './city/academia'
import { caixa } from './city/caixa'
import { calatravas } from './city/calatravas'
import { navy } from './city/navy'
import { equitativa } from './city/equitativa'
import { jose } from './city/jose'
import { manuel } from './city/manuel'
import { row } from './city/row'
import { bilbao } from './city/bilbao'
import { canalejas } from './city/canalejas'
import { granvia } from './city/granvia'
import { bellas } from './city/bellas'
import { correos } from './city/correos'
import { telefonica } from './city/telefonica'
import { laredo } from './city/laredo'
import { salamanca } from './city/salamanca'
import { viaduct } from './city/viaduct'
import { cason } from './city/cason'
import { santacruz } from './city/santacruz'
import { senado } from './city/senado'
import { thyssen } from './city/thyssen'
import { salesas } from './city/salesas'
import { isidro } from './city/isidro'
import { villa } from './city/villa'
import { francisco } from './city/francisco'
import { cortes } from './city/cortes'
import { miguel } from './city/miguel'
import { alcala } from './city/alcala'
import { almudena } from './city/almudena'
import { armeria } from './city/armeria'
import { debod } from './city/debod'
import { LILIES, sabatini } from './city/sabatini'
import { cibeles } from './city/cibeles'
import { canovas } from './city/canovas'
import { jeronimos } from './city/jeronimos'
import { lealtad } from './city/lealtad'
import { prado } from './city/prado'
import { retiro } from './city/retiro'
import { prensa } from './city/prensa'
import { espana } from './city/espana'
import { hemmed } from './city/espana/beds'
import { AMONG, Planting } from './city/espana/planting'
import { buildFlags } from './city/flag'
import { below } from './city/espana/tunnel'
import { oriente } from './city/oriente'
import { asThing, mouthsOf } from './city/mouths'
import { People } from './city/people'
import { aboard, lifted, passes, reached, ridden, rooted, tierAt } from './city/levels'
import { HIGH } from './city/viaduct/places'
import { buildProps, clock, passer, type Pole } from './city/props'
import { Roads } from './city/roads'
import { sol } from './city/sol'
import { lights } from './city/sol/lights'
import { Streets, type Places } from './city/streets'
import { buildTrees } from './city/trees'
import type { Diary } from './core/diary'
import { all, hung } from './core/hung'
import { sparing, stow, unburden } from './core/lean'
import { json, line as files, loaded } from './core/load'
import { small } from './core/small'
import { needs } from './needs'
import { SunShadow } from './light/shadow'
import { Aside, type Lit } from './light/aside'
import { arrived, Bake, marksOf, SUN } from './light/bake'
import { Day } from './light/day'
import { hourOf } from './light/hour'
import { shopLamps } from './light/lamps'
import { shopPools } from './light/marks'
import { Light } from './look/lit'
import { Ease, STEPS, listen } from './look/ease'
import { Post } from './look/post'
import { Look } from './look/surfaces'
import { normalize, normalWorldGeometry, smoothstep } from './look/tsl'
import { Bike, HOLD } from './ride/bike'
import { Cockpit } from './ride/cockpit'
import { Controls } from './ride/controls'
import { Flight } from './ride/flight'
import { Beams, buildHalos, Glows } from './look/glow'
import { Herd } from './core/herd'
import { bundlesFirst, skyLast } from './core/order'
import { Grass } from './city/grass'
import { Sprigs } from './city/sprigs'
import { Jets } from './city/jets'
import { drying, puddles } from './city/rain'
import { Spray } from './city/spray'
import { Leaves } from './city/leaves'
import { Focus } from './ride/focus'
import { EYE, Rider } from './ride/rider'
import type { Car } from './city/traffic'
import { blocks, type Ear, type World } from './ride/ears'
import { Sound, type Riding } from './ride/sound'
import { straight, type Title } from './title/title'
import { pane } from './title/wall'
import { Hud } from './ui/hud'
import { Settings } from './ui/settings'
import { stopped } from './ui/stopped'

/** What goes wrong on the graphics card is told nowhere else: the picture only stands still. */
function heed(renderer: THREE.WebGPURenderer, diary: Diary) {
  const { onDeviceLost, onError } = renderer as any
  Object.assign(renderer, {
    onDeviceLost(info: { message: string }) {
      onDeviceLost.call(renderer, info)
      diary.stop('lost', info.message)
      void stopped(diary.start, 'The graphics card gave up', 'Load the page again').then(() => location.reload())
    },
    onError(info: { message: string }) {
      onError.call(renderer, info)
      diary.fault(info.message)
    },
  })
}

/** Where the ride begins: on the Gran Vía a little east of Callao, in the middle of the right lane, the Telefónica ahead. */
const START = { x: -205, z: -236.5, heading: 1.67 }
/** How far one can ride. */
const EDGE = { x: W / 2 - 12, z: H / 2 - 12 }

/** diary: where it is noted how far the game gets, on phones and tablets. */
export async function start(title: Title, diary: Diary | null = null) {
  const query = new URLSearchParams(location.search)
  const settings = new Settings(), hour = hourOf(query.get('hour') ?? settings.get('hour')), beat = listen()
  puddles(settings.get('puddles'), true)
  if (!navigator.gpu) throw new Error('This browser has no WebGPU yet. Try a current Chrome, Edge or Safari.')
  diary?.note('starting the graphics')
  files().onCome = (s) => title.fetched(s)
  files().ahead(needs(hour))
  const aside = new Aside(), canvas = document.getElementById('view') as HTMLCanvasElement
  const renderer = new THREE.WebGPURenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  await renderer.init()
  if (diary) heed(renderer, diary)
  bundlesFirst(renderer)
  sparing(renderer)
  // The picture is developed in look/post.ts.
  renderer.toneMapping = THREE.NoToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(68, 1, 0.06, 6000)

  diary?.note('fetching the city')
  // From here on the city is built while pictures and models are still on their way.
  const [city, look, places] = await Promise.all([loadCity(), new Look().load(hour), json<Places>('city/places.json')]), air = hung('city/air.avif')
  air.colorSpace = THREE.SRGBColorSpace
  air.flipY = false
  air.generateMipmaps = true
  air.anisotropy = 8

  diary?.note('building the ground')
  const bake = new Bake(city)
  bake.sun.value.copy(look.sun)
  const light = new Light(bake, look)
  Herd.roofs = (xz) => bake.hiding(xz)
  const sun = new THREE.DirectionalLight(bake.sunColour.value as THREE.Color, SUN * Math.PI)
  sun.position.copy(look.sun).multiplyScalar(300)
  scene.add(sun, sun.target)
  const shadow = new SunShadow(sun, look.sun, small ? 1536 : 2048)
  const way = normalize(normalWorldGeometry)
  // Under the horizon it is dark, or the sky would shine through the finest cracks between kerb and pavement.
  ;(scene as any).backgroundNode = look.heaven(way, bake.sun, bake.sunColour).mul(smoothstep(-0.09, -0.03, way.y).mul(0.97).add(0.03))

  const floor = new Floor(city.ground, city.land)
  // What is built in code: the ways down to the Metro, and all that stands in the Puerta del Sol, the Plaza Mayor and the Plaza de Oriente.
  const things = [...mouthsOf(city.town, (x, z) => city.field.wall(x, z), (x, z) => city.field.road(x, z)).map(asThing), ...sol, lights(city.walls), ...mayor(city.town, city.walls), ...oriente, ...espana(city.town, (x, z) => city.land.at(x, z)), ...cibeles((x, z) => city.land.at(x, z)), ...alcala((x, z) => city.land.at(x, z)), ...prado((x, z) => city.land.at(x, z)), ...lealtad((x, z) => city.land.at(x, z)), ...canovas((x, z) => city.land.at(x, z)), ...jeronimos, ...armeria, ...debod, ...sabatini, ...almudena, ...miguel, ...cortes, ...bolsa, ...colon, ...isidro, ...encarnacion, ...cruz, ...longoria, ...salesas, ...hospicio, ...descalzas, ...espanol, ...gines, ...santacruz, ...senado, ...academia, ...cason, ...caixa, ...calatravas, ...navy, ...jose, ...manuel, ...salamanca, ...equitativa, ...row, ...bilbao, ...canalejas, ...granvia, laredo, bellas, correos, telefonica, ...viaduct, ...prensa, ...botanico(city.town, (x, z) => floor.at(x, z)), ...thyssen, ...villa, ...francisco, ...retiro(city.town, (x, z) => floor.at(x, z))]
  /** What is built goes to the graphics card now. A phone waits until it has arrived before more is built: it has no room for everything at once. */
  const settled = async (...parts: THREE.Object3D[]) => { parts.forEach(unburden); if (small) await arrived(renderer) }
  scene.add(buildGround({ ...city, ground: pierced(city.ground, things.flatMap((t) => t.holes)) }, light), buildRoofs(city, light, air))
  await settled(scene)
  // Only scenery: without it one can still ride.
  const around_ = buildBeyond(light).catch((error) => { console.warn('The city around is missing:', error); return new THREE.Group() })
  diary?.note('building the houses')
  const facades = buildFacades(city, light), paint = buildPaint(city, floor, light), trees = buildTrees(city, floor, light), roads = new Roads(city.town.streets, city.town.signals), props = await buildProps(city, floor, light, facades.made, roads, things.flatMap((t) => t.room))
  let marks: Promise<Uint8Array<ArrayBuffer>> | null = aside.marks(trees.crowns, look.sun.toArray(), [...shopPools(facades.made.shops), ...props.lamps.map(({ x, z }) => ({ x, z, r: 5, power: 0.22 }))], (x, z) => city.land.at(x, z))
  stow(props.herd.data, trees.herd.data)
  await settled(facades.group, paint, trees.herd.group, props.herd.group)
  diary?.note('bringing the cars')
  // Cars pass under the Plaza de España, where the uppermost ground is not theirs.
  const deep = below(city.town.tunnel)
  const fleet = await Fleet.load(light), parked = buildParked(city, floor, fleet, props.poles, things.flatMap((t) => t.room)), driving = new Driving(roads, { at: (x, z) => deep(x, z) ?? floor.at(x, z) }, fleet, Number(query.get('cars') ?? (small ? 130 : 260)), { lively: lively(city.town), stops: city.town.stops })
  stow(parked.herd.data)
  await settled(parked.herd.group, driving.herd.group)
  diary?.note('building the landmarks')
  const landmarks = await buildLandmarks(city, light, facades.made, things, (x, z) => floor.at(x, z)), beyond = await around_
  stow(landmarks.herd.data, landmarks.figures.data)
  await settled(landmarks.group, beyond)
  let lamps: Promise<Lit> | null = aside.lamplight([...props.shining, ...landmarks.shining, ...shopLamps(facades.made.shops, facades.made.signs)], city.field)
  diary?.note('bringing the people')
  // What stands in the valley stands under the bridge, not on it.
  const fixed = rooted([...props.poles, ...parked.poles, ...landmarks.poles], (x, z) => floor.at(x, z)), trunks = (r: number) => rooted(city.town.trees.map(([x, z]) => ({ x, z, r })), (x, z) => floor.at(x, z))
  const people = await People.load(city, floor, light, roads, [...fixed, ...trunks(0.35)], [...props.seats, ...things.flatMap((t) => t.seats?.((x, z) => floor.at(x, z)) ?? [])], Number(query.get('people') ?? (small ? 500 : 1000)), things.flatMap((t) => [...t.holes, ...(t.shut ?? [])]), things.flatMap((t) => t.tours ?? []))
  await settled(people.herd.group)
  const wear = buildWear(city, floor, light)
  // What a rider bumps into, by squares of eight metres.
  const poles = new Map<string, Pole[]>()
  for (const p of [...trunks(0.24), ...fixed]) {
    const key = `${Math.floor(p.x / 8)},${Math.floor(p.z / 8)}`
    if (!poles.has(key)) poles.set(key, [])
    poles.get(key)!.push(p)
  }
  /** What wheels roll on, by how high they are: one street goes over another. */
  const ways = ridden({ floor: (x, z) => floor.at(x, z), wall: (x, z) => city.field.wall(x, z), road: (x, z) => city.field.road(x, z) }, (x, z) => {
    const out: Pole[] = []
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const list = poles.get(`${Math.floor(x / 8) + i},${Math.floor(z / 8) + j}`); if (list) out.push(...list) }
    driving.posts(x, z, out)
    people.posts(x, z, out)
    return out
  })
  const leaves = new Leaves(trees.crowns, light), grass = new Grass(floor, light, hemmed(city.town.beds)), planting = new Planting([...city.town.beds, ...LILIES], floor, light), bedded = new Planting([...city.town.garden.beds, ...city.town.park.beds], floor, light, AMONG), sprigs = new Sprigs(landmarks.clipped, light, 260, 7000), spray = new Spray(light, ways.floor, ways.road), jets = new Jets(light, landmarks.fountains)
  const flags = buildFlags(things.flatMap((t) => t.flags?.((x, z) => floor.at(x, z)) ?? []), light)
  const halos = buildHalos([...props.lamps, ...landmarks.lanterns], light), glows = new Glows(light), beams = new Beams(light)
  // The herds are drawn in this order: what stands near and hides much comes first, then nothing is painted behind it.
  scene.add(parked.herd.group, driving.herd.group, people.herd.group, props.herd.group, trees.herd.group, facades.group, beams.mesh, halos, glows.mesh, spray.mesh, jets.group, leaves.group, grass.group, planting.group, bedded.group, sprigs.group, paint, wear, landmarks.group, flags, beyond)
  skyLast(scene)

  const bike = new Bike(ways)
  /** The one who rides, and on which of two streets where one goes over the other. */
  const riding_ = () => ({ x: bike.x, z: bike.z, heading: bike.heading, speed: bike.speed, at: tierAt(bike.x, bike.z, bike.y) })
  const rider = new Rider(camera)
  scene.add(rider.bicycle)
  const cockpit = await Cockpit.load(rider, light)
  rider.bicycle.visible = false

  await settled(scene)
  bake.survey(renderer, scene, [scene.getObjectByName('bridge')!, beams.mesh, halos, glows.mesh, spray.mesh, jets.group, leaves.group, grass.group, planting.group, bedded.group, sprigs.group, flags, facades.group, paint, wear, trees.herd.group, props.herd.group, parked.herd.group, driving.herd.group, people.herd.group, landmarks.group, beyond])
  const day = new Day(hour, renderer, bake, look, sun)
  title.say('lamps', 'lighting the lamps')
  diary?.note('getting the light right')
  bake.marks.value = marksOf(await marks)
  marks = null
  await day.begin(await lamps, (s) => title.say('light', `getting the light right ${Math.round(s * 100)}%`), query.get('light') === 'anew')
  lamps = null
  aside.dismiss()
  const hiding = new Hiding([...landmarks.parts, ...[paint, wear, ...['ground', 'roofs', 'facades'].map((n) => scene.getObjectByName(n)!)].flatMap((group) => (group.children as THREE.Mesh[]).filter((m) => m.isMesh && m.frustumCulled && !m.castShadow && m.geometry.boundingBox).map(partOf))], await bake.skyline(renderer), city.town.gates)

  const post = new Post(renderer, scene, camera, light, sun, { ...STEPS[0], ...(query.has('scale') && { scale: Number(query.get('scale')), points: 99 }), hollows: query.get('ao') !== '0', shafts: query.get('shafts') !== '0', mirrors: query.get('mirrors') !== '0' })
  const ease = query.has('scale') ? null : new Ease(beat())
  let most = STEPS[0].ratio
  const size = () => {
    const ratio = Math.min(devicePixelRatio, most)
    renderer.setPixelRatio(ratio)
    renderer.setSize(innerWidth, innerHeight, false)
    post.fit()
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  addEventListener('resize', size)
  size()

  const controls = new Controls(canvas), streets = new Streets(city.town.names, city.town.streets), sound = new Sound()
  const hud = new Hud(city, streets, places, controls)
  /** Neither people nor cars where the rider comes to stand. */
  const clear = () => { const at = riding_(); people.makeRoom(at); driving.makeRoom(at) }
  /** Puts the rider on the nearest carriageway or square, looking along the street. y: how high one was there, to stay on the same of two streets one over the other. */
  const land = (x: number, z: number, y?: number) => {
    const there = y === undefined ? () => true : reached(x, z, y), spot = streets.near(x, z, (s) => s.w > 3 && there(s))
    if (spot) bike.place(spot.x, spot.z, spot.heading, streets.list[spot.street].u && HIGH)
    else bike.place(START.x, START.z, START.heading)
    clear()
  }
  hud.onGoTo = (x, z) => land(x, z)
  const wake = () => sound.wake()
  addEventListener('pointerdown', wake)
  addEventListener('keydown', wake)
  const { panel } = hud
  /** By the switch or by its key. */
  const mute = () => { const on = sound.toggle(); settings.set('sound', on); panel.sound(on) }
  sound.on = settings.get('sound')
  panel.sound(sound.on)
  panel.onSound = mute
  panel.hour(hour)
  day.onHour = (now) => { settings.set('hour', now); panel.hour(now); post.blink() }
  panel.onHour = () => void day.turn()
  panel.puddles(settings.get('puddles'))
  panel.onPuddles = (on) => { settings.set('puddles', on); panel.puddles(on); puddles(on) }
  controls.on((a) => {
    if (a === 'bell') sound.bell()
    if (a === 'sound') mute()
    if (a === 'reset') land(bike.x, bike.z, bike.y)
    if (a === 'hour') void day.turn()
  })

  // ?hour=afternoon begins before sunset. These skip the title page: ?view= holds the camera still, ?fly=0.4 the flight at that share of its way, ?on=street[,part] rides from there, ?at=x,z,degrees[,height] from a place, ?ride from the usual place.
  let mode: 'still' | 'title' | 'fly' | 'ride' = 'title'
  bike.place(START.x, START.z, START.heading)
  if (query.has('at')) { const [x, z, h, high] = query.get('at')!.split(',').map(Number); bike.place(x, z, (h * Math.PI) / 180, high) }
  if (query.has('on')) {
    const [name, part] = query.get('on')!.replaceAll('_', ' ').split(',')
    const found = city.town.streets.filter((s) => city.town.names[s.n] === name).sort((a, b) => b.c.length - a.c.length)[0]
    if (!found) throw new Error(`no street ${name}`)
    const i = Math.max(Math.min(Number(part ?? Math.floor(found.c.length / 2 - 1)), found.c.length - 2), 0), [a, b] = [found.c[i], found.c[i + 1]]
    bike.place(a[0], a[1], Math.atan2(b[0] - a[0], -(b[1] - a[1])), found.u && HIGH)
  }
  // From where to where; heights are over the street.
  const lookFrom = (v: number[]) => {
    camera.position.set(v[0], v[1] + city.land.at(v[0], v[2]), v[2])
    camera.lookAt(v[3], v[4] + city.land.at(v[3], v[5]), v[5])
  }
  if (query.has('view')) { mode = 'still'; lookFrom(query.get('view')!.split(',').map(Number)) } else if (straight(query) && !query.has('fly')) mode = 'ride'

  /** Everything is there, and it is only a matter of riding. */
  let warm = false
  const begin = () => {
    mode = 'ride'
    if (warm) diary?.note('riding')
    rider.bicycle.visible = true
    hud.show(true)
    hud.help(controls.touch)
  }
  let flight: Flight | null = null
  if (mode === 'ride') begin()
  else if (mode === 'title') {
    rider.update(1, bike, controls, 0)
    flight = new Flight(camera.position.clone(), camera.quaternion.clone(), (x, z) => city.land.at(x, z), camera.fov, pane)
    flight.step(0, camera)
    if (query.has('fly')) { flight.at(Number(query.get('fly')), camera); flight = null; mode = 'still' }
  }

  const herds = [facades.herd, landmarks.herd, landmarks.figures, trees.herd, props.herd, parked.herd, driving.herd, people.herd]
  const middle = () => (mode === 'ride' ? bike : camera.position), focus = new Focus(middle()), nobody = { x: 1e6, z: 1e6, heading: 0, speed: 0 }
  /** Brings traffic and people to where one is now, but nobody onto the landing spot. */
  const fill = () => {
    driving.start({ x: focus.x, z: focus.z, heading: 0, speed: 0 })
    people.start(focus)
    clear()
  }
  fill()
  rider.bicycle.visible = true
  camera.updateMatrixWorld()
  shadow.follow(camera)
  // Shaders are made while the last pictures are still on their way.
  title.say('streets', 'opening the streets')
  diary?.note('making the shaders')
  await post.compile()
  unburden(scene)
  if (files().share < 1) title.fetched(files().share)
  diary?.note('waiting for the last pictures')
  await Promise.all([look.ready, facades.ready, all()])
  loaded()
  files().onCome = () => {}
  title.say('streets', 'opening the streets')
  diary?.note('drawing the first picture')
  await post.warm()
  unburden(scene)
  rider.bicycle.visible = mode === 'ride'
  warm = true
  diary?.note(mode === 'ride' ? 'riding' : 'waiting at the title page')
  // The city moves behind the title page until somebody wants to ride.
  void title.ready().then((from) => {
    if (!from) return
    mode = 'fly'
    diary?.note('flying in')
    hud.toggle(false)
    sound.shards()
    // Not at once: the key or the finger that started it would end the flight, too.
    setTimeout(() => { for (const what of ['keydown', 'pointerdown']) addEventListener(what, () => flight?.skip(), { once: true }) }, 400)
  })
  let frames = 0, before = performance.now(), rough = 0
  /** Who listens: the rider, or on the way in whoever looks down on the city. */
  const ear: Ear = { x: 0, z: 0, up: 0, heading: 0, speed: 0, aside: (c) => (mode === 'ride' && passes(tierAt(bike.x, bike.z, bike.y), c as Car) ? 22 : 0) }
  const around: World = {
    walkers: people.crowd.walkers, cars: driving.traffic.cars, fountains: landmarks.fountains, crowns: trees.crowns, wall: (x, z) => city.field.wall(x, z),
    waits: (c) => mode === 'ride' && blocks(bike, c) && !passes(tierAt(bike.x, bike.z, bike.y), c as Car) && !driving.red(c as Car, clock.value), get evening() { return day.hour === 'evening' },
  }
  const riding: Riding = { speed: 0, pedalling: false, rolled: 0, rough: 0 }, ahead = new THREE.Vector3()
  sound.load()
  const demo = query.get('demo')?.split(',').map(Number)
  renderer.setAnimationLoop(() => {
    const now = performance.now()
    const last = before, dt = Math.min((now - before) / 1000, 0.1)
    before = now
    if (mode === 'title') flight?.step(0, camera)
    else if (mode === 'fly' && flight) {
      const high = !flight.landing, there = flight.step(dt, camera)
      if (there || (high && flight.landing)) clear()
      if (there) { flight = null; begin() }
    } else if (mode === 'ride') {
      const input = hud.open ? { ...HOLD } : controls.read(dt)
      if (demo) { input.go = demo[0]; input.steer = demo[1] ?? 0; input.sprint = !!demo[2] }
      // Small steps keep the wheels on the ground when the picture is slow.
      const steps = Math.ceil(dt / (1 / 90))
      for (let i = 0; i < steps; i++) { bike.step(dt / steps, input); if (bike.knock > 1) sound.bump(bike.knock / 6) }
      if (Math.abs(bike.x) > EDGE.x || Math.abs(bike.z) > EDGE.z) { bike.x = Math.max(-EDGE.x, Math.min(EDGE.x, bike.x)); bike.z = Math.max(-EDGE.z, Math.min(EDGE.z, bike.z)); bike.speed *= 0.9 }
      rider.update(dt, bike, controls, now / 1000)
      cockpit.show(Math.abs(bike.speed) * 3.6, bike.rolled)
      hud.update(dt, bike, reached(bike.x, bike.z, bike.y))
      post.speed.value = Math.max(0, Math.abs(bike.speed) - 5) / 9
      if (frames % 12 === 0) { floor.at(bike.x, bike.z); rough = aboard(bike.x, bike.z, bike.y) ? 0.15 : floor.tag === 1 ? 1 : floor.tag === 0 ? 0.15 : 0.35 }
      const step = ease?.feel((now - last) / 1000) ?? null
      if (step !== null) { most = STEPS[step].ratio; size(); post.ease(STEPS[step]); leaves.ease(STEPS[step]) }
      riding.speed = bike.speed; riding.pedalling = input.go > 0; riding.rolled = bike.rolled; riding.rough = rough + bike.jolt
    }
    if (focus.follow(middle())) fill()
    grass.follow(middle()); planting.follow(middle()); bedded.follow(middle())
    sprigs.follow(middle())
    clock.value += dt
    drying(dt)
    const rider_ = mode === 'ride' || flight?.landing ? riding_() : nobody
    passer.value.set(rider_.x, 0, rider_.z)
    driving.step(dt, clock.value, [rider_, ...people.crossing()], focus)
    people.step(dt, clock.value, rider_, focus, driving)
    camera.updateMatrixWorld()
    const foot = shadow.follow(camera)
    bake.near.value.set(foot.x, foot.y, foot.z, shadow.reach)
    const over = lifted(camera.position, (x, z) => city.land.at(x, z))
    if (mode === 'ride') { ear.x = bike.x; ear.z = bike.z; ear.up = 0; ear.heading = bike.heading; ear.speed = bike.speed } else { camera.getWorldDirection(ahead); ear.x = camera.position.x; ear.z = camera.position.z; ear.up = Math.max(over - 1.7, 0); ear.heading = Math.atan2(ahead.x, -ahead.z); ear.speed = 0 }
    sound.update(dt, ear, around, mode === 'ride' ? riding : null)
    Herd.look(camera.position, over, city.town.gates)
    hiding.look(camera.position, over)
    for (const herd of herds) herd.update(renderer, camera, look.sun, foot, shadow.reach, 1)
    leaves.update(renderer, dt, clock.value, middle(), mode === 'ride' ? bike : null, driving.traffic.cars)
    spray.update(dt, mode === 'ride' ? bike : null, driving.traffic.cars, camera.position)
    jets.update(camera.position)
    glows.begin(camera.position)
    beams.begin(camera.position)
    const lit = day.hour === 'evening'
    // The bicycle's own lamp looks a little down on the road.
    const wx = Math.sin(bike.heading), wz = -Math.cos(bike.heading)
    bake.torch.value.set(bike.x + wx * 0.85, bike.z + wz * 0.85, 0.85, lit && mode === 'ride' ? 12 : 0)
    bake.aim.value.set(wx, -0.1, wz).normalize()
    driving.shine(glows, beams, lit)
    props.shine(glows)
    glows.end()
    beams.end()
    post.render()
    frames++
    ;(window as any).frames = frames
  })
  Object.assign(window as any, { game: { day, STEPS, ease, hiding, spray, bike, driving, parked, props, people, camera, hud, renderer, controls, lookFrom, scene, post, light, city, leaves, sound, around, ear, Herd } })
  void EYE
}
