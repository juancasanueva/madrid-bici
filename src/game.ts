import * as THREE from 'three/webgpu'
import { loadCity } from './city/data'
import { buildFacades } from './city/facade'
import { Floor } from './city/floor'
import { buildGround, buildRoofs } from './city/ground'
import { buildPaint } from './city/paint'
import { buildTrees, leafShade } from './city/trees'
import { picture } from './core/load'
import { SunShadow } from './light/shadow'
import { Bake, SUN } from './light/bake'
import { Light } from './look/lit'
import { Post } from './look/post'
import { Look } from './look/surfaces'
import { normalize, normalWorldGeometry } from './look/tsl'

export async function start() {
  const query = new URLSearchParams(location.search)
  const line = document.getElementById('line')!
  if (!navigator.gpu) throw new Error('This browser has no WebGPU yet. Try a current Chrome, Edge or Safari.')
  const canvas = document.getElementById('view') as HTMLCanvasElement
  const renderer = new THREE.WebGPURenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  await renderer.init()
  renderer.toneMapping = THREE.AgXToneMapping
  renderer.toneMappingExposure = 0.78
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(68, 1, 0.08, 6000)

  const [city, look, airImage] = await Promise.all([loadCity(), new Look().load(), picture('city/sky.webp')])
  const air = new THREE.Texture(airImage as any)
  air.colorSpace = THREE.SRGBColorSpace
  air.flipY = false
  air.generateMipmaps = true
  air.anisotropy = 8
  air.needsUpdate = true

  const bake = new Bake(city)
  bake.sun.value.copy(look.sun)
  const light = new Light(bake, look)
  const sun = new THREE.DirectionalLight(bake.sunColour.value as THREE.Color, SUN * Math.PI)
  sun.position.copy(look.sun).multiplyScalar(300)
  scene.add(sun, sun.target)
  const shadow = new SunShadow(sun, look.sun)
  ;(scene as any).backgroundNode = look.skyAt(normalize(normalWorldGeometry))

  scene.add(buildGround(city, light), buildRoofs(city, light, air))
  const facades = buildFacades(city, light)
  scene.add(facades.group)
  const floor = new Floor(city.ground, city.land)
  const paint = buildPaint(city, floor, light), trees = await buildTrees(city, floor, light)
  bake.leaves.value = leafShade(trees.crowns, look.sun, (x, z) => city.land.at(x, z))
  scene.add(paint, trees.herd.group)
  await bake.run(renderer, scene, [facades.group, paint, trees.herd.group], (s) => (line.textContent = `getting the light right ${Math.round(s * 100)}%`))

  const post = new Post(renderer, scene, camera, Number(query.get('scale') ?? 0.7), query.get('ao') !== '0')
  const size = () => {
    const ratio = Math.min(devicePixelRatio, 1.5)
    renderer.setPixelRatio(ratio)
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  addEventListener('resize', size)
  size()
  let view = (query.get('view') ?? '-300,60,-100,-200,0,0').split(',').map(Number)
  // ?on=street name[,metres along]: stands in the middle of a street and looks along it.
  if (query.has('on')) {
    const [name, along] = query.get('on')!.replaceAll('_', ' ').split(',')
    const found = city.town.streets.filter((s) => city.town.names[s.n] === name).sort((a, b) => b.c.length - a.c.length)[0]
    if (!found) throw new Error(`no street ${name}`)
    const i = Math.min(Number(along ?? Math.floor(found.c.length / 2 - 1)), found.c.length - 2), [a, b] = [found.c[Math.max(i, 0)], found.c[Math.max(i, 0) + 1]]
    view = [a[0], 1.6, a[1], b[0], 2.4, b[1]]
  }
  // Heights are over the street.
  camera.position.set(view[0], view[1] + city.land.at(view[0], view[2]), view[2])
  camera.lookAt(view[3], view[4] + city.land.at(view[3], view[5]), view[5])
  const herds = [facades.herd, trees.herd]
  document.getElementById('cover')!.classList.add('gone')
  let frames = 0
  renderer.setAnimationLoop(() => {
    camera.updateMatrixWorld()
    const foot = shadow.follow(camera)
    bake.near.value.set(foot.x, foot.y, foot.z, shadow.reach)
    for (const herd of herds) herd.update(renderer, camera, look.sun, foot, shadow.reach, 1)
    post.render()
    frames++
    ;(window as any).frames = frames
  })
}
