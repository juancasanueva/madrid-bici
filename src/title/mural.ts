/** Draws the wall of tiles: painted clay under glaze, a window that mirrors in it, mortar behind. Plain WebGL 2, so that it is there at once. */
import sheet from './pieces.json'
import { Tiles } from './tiles'
import { arrange, PAINTED, type Wall } from './wall'

/** How far before the wall the eye is, and how far the window that mirrors in it, both in heights of the wall. */
const EYE = 1.6, WINDOW = 1.4

const HEAD = '#version 300 es\nprecision highp float;\nprecision highp int;\n'
/** A surface over the whole target. */
const FLAT = `${HEAD}out vec2 at; void main() { at = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; gl_Position = vec4(at * 2. - 1., 0., 1.); }`

/** Unevenness of glaze and clay, which fits together at its edges: slopes in x and y, the fine net of cracks in old glaze, grain. */
const GRAIN = `${HEAD}in vec2 at; out vec4 c;
vec2 rnd(vec2 p, float n) { p = mod(p, n); vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float bump(vec2 p, float n) { vec2 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(rnd(i, n).x, rnd(i + vec2(1, 0), n).x, f.x), mix(rnd(i + vec2(0, 1), n).x, rnd(i + 1., n).x, f.x), f.y); }
float hills(vec2 p) { return bump(p * 3., 3.) + bump(p * 7., 7.) * .4 + bump(p * 19., 19.) * .09; }
float net(vec2 p, float n) { vec2 i = floor(p), f = p - i, near = vec2(0); float a = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), r = g + rnd(i + g, n) - f; float d = dot(r, r); if (d < a) { a = d; near = r; } }
  float e = 9.; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 g = vec2(x, y), r = g + rnd(i + g, n) - f; vec2 w = r - near; if (dot(w, w) > 1e-4) e = min(e, dot(.5 * (near + r), normalize(w))); }
  return e; }
void main() { float e = 1. / 512.; float h = hills(at), x = hills(at + vec2(e, 0)) - h, y = hills(at + vec2(0, e)) - h;
  float cracks = 1. - smoothstep(.006, .03, net(at * 9. + (rnd(floor(at * 64.), 64.) - .5) * .02, 9.));
  c = vec4(x * 14. + .5, y * 14. + .5, cracks, rnd(floor(at * 512.), 512.).x); }`

/** Puts a piece of a picture on the wall. */
const PASTE = [`${HEAD}uniform vec4 box, cut; uniform vec2 size; uniform int turn; out vec2 at;
void main() { vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1), p = (box.xy + (k - .5) * box.zw) / size, q = k - .5;
  for (int i = 0; i < turn; i++) q = vec2(q.y, -q.x);
  at = cut.xy + (q + .5) * cut.zw; gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.); }`,
`${HEAD}in vec2 at; uniform sampler2D picture; out vec4 c; void main() { c = texture(picture, at); }`]

const LIGHT = `
uniform sampler2D grain; uniform vec3 eye; uniform vec2 shine; uniform float fire, clock, tall; uniform vec2 hearth;
const vec3 KEY = normalize(vec3(-.42, .62, .66));
vec3 show(vec3 c) { c = clamp(c, 0., 8.); c = c / (1. + max(c - .82, 0.) * .75); return mix(c * 12.92, 1.055 * pow(max(c, .0031308), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
/** What is mirrored: a dim room, and in it a tall window with bars. */
vec3 room(vec3 from, vec3 way) {
  vec3 c = mix(vec3(.030, .026, .024), vec3(.10, .13, .19), smoothstep(-.5, .9, way.y));
  if (way.z > .02) { vec2 p = (from.xy + way.xy * (tall * ${WINDOW.toFixed(3)} - from.z) / way.z - shine) / tall; vec2 a = abs(p);
    float pane = smoothstep(.40, .37, a.x) * smoothstep(.62, .59, a.y);
    pane *= smoothstep(.012, .03, a.x) * smoothstep(.012, .03, abs(p.y - .2));
    c += vec3(1., .90, .74) * pane * 4.6 + vec3(.9, .72, .5) * exp(-dot(p, p) * 1.6) * .32; }
  return c; }
`
const BRICK = [`${HEAD}
layout(location = 0) in vec4 corner; layout(location = 1) in vec4 side;
layout(location = 2) in vec4 cell; layout(location = 3) in vec4 off; layout(location = 4) in vec4 q; layout(location = 5) in float seed;
uniform vec2 size; uniform mat4 lens; uniform float joint, thick;
out vec3 place, normal, across, up; out vec2 home, inner; flat out float chance, kind;
vec3 spin(vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() { vec2 half_ = cell.zw * .5 - joint * .5; float round_ = thick * .34;
  vec3 p = vec3(corner.xy * (half_ - corner.z * round_), corner.w * thick);
  vec2 middle = vec2(cell.x - size.x * .5, size.y * .5 - cell.y);
  place = spin(p) + vec3(middle, 0.) + off.xyz; normal = spin(side.xyz); across = spin(vec3(1, 0, 0)); up = spin(vec3(0, 1, 0));
  home = middle + p.xy; inner = p.xy; chance = seed; kind = side.w;
  gl_Position = off.w > .5 ? lens * vec4(place, 1.) : vec4(2., 2., 2., 1.); }`,
`${HEAD}in vec3 place, normal, across, up; in vec2 home, inner; flat in float chance, kind; out vec4 c;
uniform sampler2D wall; uniform vec2 size; uniform float unit;${LIGHT}
void main() {
  vec4 g = texture(grain, inner / unit * .5 + vec2(chance * 7.31, chance * 3.77)), wide = texture(grain, inner / unit * .17 + vec2(chance * 1.7, chance * 5.1));
  vec3 n = normalize(normal), see = normalize(eye - place);
  if (kind > 1.5) { // Bare clay, with the ribs that hold the mortar.
    float rib = kind > 2.5 ? smoothstep(.30, .42, abs(fract(inner.y / unit * 5.) - .5)) : 1.;
    vec3 clay = mix(vec3(.30, .115, .05), vec3(.46, .20, .10), g.a * .4 + wide.r * .5) * mix(.55, 1., rib);
    c = vec4(show(clay * (.35 + .8 * max(dot(n, KEY), 0.))), 1.); return; }
  float d = distance(home, hearth), done = smoothstep(0., 90., fire - d), ember = fire < 0. ? 0. : exp(-pow((fire - d - 40.) / 62., 2.));
  vec3 paint = texture(wall, home / size + .5).rgb;
  // Before the fire the colours lie on the clay like dust, dull and pale.
  float grey_ = dot(paint, vec3(.25, .65, .1));
  vec3 raw = mix(mix(vec3(grey_), paint, .45), vec3(.50, .36, .27), .34) * (.92 + g.a * .12);
  // No two tiles come out of the kiln alike.
  vec3 glazed = paint * (1. + (fract(chance * 13.7) - .5) * vec3(.09, .07, .05)) * (1. - g.b * .13) * (.97 + wide.g * .06);
  vec3 body = mix(raw, glazed, done);
  vec2 slope = ((g.rg - .5) * .022 + (wide.rg - .5) * .040 + (vec2(fract(chance * 5.3), fract(chance * 9.1)) - .5) * .030) * mix(.4, 1., done);
  n = normalize(n + across * slope.x + up * slope.y);
  float lit = .70 + .42 * max(dot(n, KEY), 0.), face = max(dot(n, see), 0.), sheen = .045 + .955 * pow(1. - face, 5.);
  vec3 col = body * lit + room(place, reflect(-see, n)) * sheen * done;
  // Dry clay shines a little all the same.
  col += vec3(.05, .045, .04) * pow(max(dot(n, normalize(KEY + see)), 0.), 14.) * (1. - done);
  // In the kiln clay glows, and the colours with it.
  col = mix(col, vec3(1.25, .30, .035) * (.45 + .75 * grey_) * (.85 + .15 * sin(clock * 26. + chance * 40.)), ember * .86) + vec3(1.1, .55, .16) * pow(ember, 9.) * .55;
  c = vec4(show(col), 1.); }`]

const BED = [`${HEAD}
layout(location = 0) in vec4 corner; layout(location = 2) in vec4 cell; layout(location = 3) in vec4 off; layout(location = 6) in float bed;
uniform vec2 size; uniform mat4 lens; uniform float thick; out vec2 home, inner; flat out vec2 half_; flat out float there, over;
void main() { vec2 p = corner.xy * cell.zw * .5, middle = vec2(cell.x - size.x * .5, size.y * .5 - cell.y); home = middle + p; inner = p; half_ = cell.zw * .5; there = bed; over = off.w > .5 ? clamp(1. - off.z / cell.w, 0., 1.) : 0.;
  // It lies deeper than the tiles and has to reach the edge of the window all the same.
  gl_Position = lens * vec4(home * (1. + thick * .62 / (size.y * ${EYE.toFixed(3)})), -thick * .62, 1.); }`,
`${HEAD}in vec2 home, inner; flat in vec2 half_; flat in float there, over; out vec4 c; uniform float unit;${LIGHT}
void main() {
  if (there < .5) { // A hole: the thickness of the wall throws its shade on the city.
    float a = .62 * smoothstep(unit * .16, 0., half_.y - inner.y) + .42 * smoothstep(unit * .10, 0., inner.x + half_.x) + .22 * smoothstep(unit * .06, 0., half_.x - inner.x);
    c = vec4(0., 0., 0., min(a, .8) * (1. + there)); return; }
  vec4 g = texture(grain, home / unit * .42), f = texture(grain, home / unit * .09);
  // Mortar, combed with a notched trowel.
  float comb = sin((home.x * .32 + home.y + f.r * unit * .35) / unit * 44.);
  vec3 col = mix(vec3(.235, .205, .18), vec3(.40, .36, .315), .5 + .34 * comb + (g.a - .5) * .3 + (f.g - .5) * .6);
  // Where a tile comes near, or already lies, it is dark.
  vec2 e = half_ - abs(inner); col *= 1. - .62 * over * smoothstep(0., unit * .12, min(e.x, e.y)) - .25 * over;
  c = vec4(show(col), 1.); }`]

export interface Pictures { painting: ImageBitmap; pieces: ImageBitmap }

export class Mural {
  tiles!: Tiles
  wall!: Wall
  private readonly gl: WebGL2RenderingContext
  private readonly parts: Record<'grain' | 'paste' | 'brick' | 'bed', WebGLProgram>
  private readonly pictures: Record<'painting' | 'pieces' | 'grain' | 'wall', WebGLTexture>
  private readonly target: WebGLFramebuffer
  private readonly shape: WebGLVertexArrayObject
  private readonly moving: WebGLBuffer
  private rows = new Float32Array(0)
  private points = 0
  private clock = 0
  private shine = { x: 0, y: 0 }
  private seeds: number[] = []
  private readonly known = new Map<WebGLProgram, Map<string, WebGLUniformLocation | null>>()

  constructor(canvas: HTMLCanvasElement | OffscreenCanvas, pictures: Pictures) {
    const gl = (this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance' }) as WebGL2RenderingContext)
    if (!gl) throw new Error('no WebGL 2')
    this.parts = { grain: this.program(FLAT, GRAIN), paste: this.program(PASTE[0], PASTE[1]), brick: this.program(BRICK[0], BRICK[1]), bed: this.program(BED[0], BED[1]) }
    this.pictures = { painting: this.picture(pictures.painting), pieces: this.picture(pictures.pieces), grain: this.blank(), wall: this.blank() }
    this.target = gl.createFramebuffer()!
    this.shape = gl.createVertexArray()!
    this.moving = gl.createBuffer()!
    this.build()
    // The grain is worked out once.
    gl.bindTexture(gl.TEXTURE_2D, this.pictures.grain)
    gl.texStorage2D(gl.TEXTURE_2D, 10, gl.RGBA8, 512, 512)
    this.into(this.pictures.grain, 512, 512)
    gl.useProgram(this.parts.grain)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    this.done(this.pictures.grain, gl.REPEAT)
  }

  private program(vertex: string, fragment: string) {
    const { gl } = this, program = gl.createProgram()!
    for (const [kind, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind)!
      gl.shaderSource(shader, text); gl.compileShader(shader); gl.attachShader(program, shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader')
    }
    gl.linkProgram(program)
    return program
  }
  /** Where a program keeps this value; asked once. */
  private where(program: WebGLProgram, name: string) {
    let known = this.known.get(program)
    if (!known) this.known.set(program, (known = new Map()))
    if (!known.has(name)) known.set(name, this.gl.getUniformLocation(program, name))
    return known.get(name)!
  }
  private blank() { return this.gl.createTexture()! }
  private picture(image: ImageBitmap) {
    const { gl } = this, made = this.blank()
    gl.bindTexture(gl.TEXTURE_2D, made)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    image.close()
    return made
  }
  private into(texture: WebGLTexture, wide: number, high: number) {
    const { gl } = this
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.target)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.viewport(0, 0, wide, high)
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND)
  }
  private done(texture: WebGLTexture, wrap: number) {
    const { gl } = this, sharp = gl.getExtension('EXT_texture_filter_anisotropic')
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4)
  }

  /** One tile: a face with a rounded rim, sides, a back. corner: x, y, whether drawn in by the rim, depth; side: the way it faces, and 0 glaze, 2 clay, 3 the back. */
  private build() {
    const { gl } = this, v: number[] = []
    const quad = (a: number[], b: number[], c: number[], d: number[], n: number[]) => { for (const p of [a, b, c, a, c, d]) v.push(...p, ...n) }
    quad([-1, -1, 1, 0], [1, -1, 1, 0], [1, 1, 1, 0], [-1, 1, 1, 0], [0, 0, 1, 0])
    const r = Math.SQRT1_2
    for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const [ax, ay, bx, by] = x ? [x, -x, x, x] : [y, y, -y, y]
      quad([ax, ay, 0, -0.3], [bx, by, 0, -0.3], [bx, by, 1, 0], [ax, ay, 1, 0], [x * r, y * r, r, 0])
      quad([ax, ay, 0, -1], [bx, by, 0, -1], [bx, by, 0, -0.3], [ax, ay, 0, -0.3], [x, y, 0, 2])
    }
    quad([1, -1, 0, -1], [-1, -1, 0, -1], [-1, 1, 0, -1], [1, 1, 0, -1], [0, 0, -1, 3])
    this.points = v.length / 8
    gl.bindVertexArray(this.shape)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW)
    for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16) }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.moving)
    for (const [i, n, at] of [[2, 4, 0], [3, 4, 16], [4, 4, 32], [5, 1, 48], [6, 1, 52]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 56, at); gl.vertexAttribDivisor(i, 1) }
    gl.bindVertexArray(null)
  }

  /** For a window of this size, in points and points of the screen to each. Tiles that are laid stay laid. */
  fit(wide: number, high: number, ratio: number, still = false) {
    const { gl } = this, before = this.tiles
    gl.canvas.width = Math.round(wide * ratio); gl.canvas.height = Math.round(high * ratio)
    this.wall = arrange(wide, high)
    this.tiles = new Tiles(this.wall, still)
    this.seeds = this.wall.tiles.map((t) => { const s = Math.sin(t.x * 12.9898 + t.y * 78.233) * 43758.5453; return s - Math.floor(s) })
    this.rows = new Float32Array(this.wall.tiles.length * 14)
    this.shine = { x: -wide * 0.2, y: high * 0.2 }
    if (before) this.tiles.resume(before)
    this.paint()
  }

  /** Puts painting, letters, frame and cartouche together on the wall. */
  private paint() {
    const { gl, wall, pictures, parts } = this, most = gl.getParameter(gl.MAX_TEXTURE_SIZE), w = Math.min(gl.canvas.width, most), h = Math.min(gl.canvas.height, most)
    gl.deleteTexture(pictures.wall)
    pictures.wall = this.blank()
    gl.bindTexture(gl.TEXTURE_2D, pictures.wall)
    gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.SRGB8_ALPHA8, w, h)
    this.into(pictures.wall, w, h)
    gl.useProgram(parts.paste)
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE)
    gl.activeTexture(gl.TEXTURE0)
    const at = (name: string) => gl.getUniformLocation(parts.paste, name)
    gl.uniform2f(at('size'), wall.wide, wall.high)
    const paste = (x: number, y: number, w: number, h: number, cut: number[], turn = 0) => { gl.uniform4f(at('box'), x, y, w, h); gl.uniform4f(at('cut'), cut[0], cut[1], cut[2], cut[3]); gl.uniform1i(at('turn'), turn); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) }
    const { pane } = wall, across = PAINTED.right - PAINTED.left, tall = PAINTED.top - PAINTED.foot, half = (pane.high * wall.wide) / wall.high / 2
    gl.bindTexture(gl.TEXTURE_2D, pictures.painting)
    paste(wall.wide / 2, wall.high / 2, wall.wide, wall.high, [(pane.x - half - PAINTED.left) / across, (PAINTED.top - pane.y - pane.high / 2) / tall, (half * 2) / across, pane.high / tall])
    gl.bindTexture(gl.TEXTURE_2D, pictures.pieces)
    const cut = (p: { x: number; y: number; w: number; h: number }, trim = 0) => [(p.x + trim) / sheet.wide, p.y / sheet.high, (p.w - trim * 2) / sheet.wide, p.h / sheet.high]
    for (const t of wall.tiles) if (t.kind !== 'field') paste(t.x, t.y, t.w, t.h, cut(t.kind === 'band' ? sheet.band : sheet.corner, t.kind === 'band' ? 8 : 0), t.turn)
    for (const p of wall.pieces) paste(p.x + p.w / 2, p.y + p.h / 2, p.w, p.h, cut(sheet[p.name]))
    this.done(pictures.wall, gl.CLAMP_TO_EDGE)
  }

  draw(dt: number) {
    const { gl, tiles, wall, rows } = this, { wide, high } = wall
    this.clock += dt
    tiles.step(dt)
    // The light goes with the pointer, or wanders by itself.
    const p = tiles.pointer, to = p ? { x: p.x - wide / 2, y: high / 2 - p.y } : { x: Math.sin(this.clock * 0.23) * wide * 0.34, y: high * (0.14 + 0.12 * Math.sin(this.clock * 0.31 + 1)) }, k = Math.min(1, dt * (p ? 5 : 1.2))
    this.shine.x += (to.x - this.shine.x) * k; this.shine.y += (to.y - this.shine.y) * k
    wall.tiles.forEach((t, i) => {
      const s = tiles.poses[i], o = i * 14
      rows[o] = t.x; rows[o + 1] = t.y; rows[o + 2] = t.w; rows[o + 3] = t.h
      rows[o + 4] = s.x; rows[o + 5] = s.y; rows[o + 6] = s.z; rows[o + 7] = s.shown
      rows[o + 8] = s.q[0]; rows[o + 9] = s.q[1]; rows[o + 10] = s.q[2]; rows[o + 11] = s.q[3]
      rows[o + 12] = this.seeds[i]; rows[o + 13] = s.bed
    })
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND)
    gl.bindVertexArray(this.shape)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.moving)
    gl.bufferData(gl.ARRAY_BUFFER, rows, gl.DYNAMIC_DRAW)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.pictures.grain)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.pictures.wall)
    // The window stands behind the eye: to be mirrored at a point of the wall it has to be so much farther out.
    const deep = (EYE + WINDOW) / EYE
    // The wall fills the window exactly, seen from a little farther away than it is high.
    const away = high * EYE, near = high * 0.05, far = high * 4, f = (away * 2) / high
    const lens = new Float32Array([(f * high) / wide, 0, 0, 0, 0, f, 0, 0, 0, 0, -(far + near) / (far - near), -1, 0, 0, ((far + near) / (far - near)) * away - (2 * far * near) / (far - near), away])
    for (const part of [this.parts.bed, this.parts.brick]) {
      gl.useProgram(part)
      const at = (name: string) => this.where(part, name)
      gl.uniformMatrix4fv(at('lens'), false, lens)
      gl.uniform2f(at('size'), wide, high); gl.uniform1f(at('unit'), wall.tile); gl.uniform1f(at('thick'), wall.tile * 0.1); gl.uniform1f(at('joint'), Math.max(1.6, wall.tile * 0.026))
      gl.uniform1f(at('tall'), high); gl.uniform3f(at('eye'), 0, 0, away); gl.uniform2f(at('shine'), this.shine.x * deep, this.shine.y * deep); gl.uniform1f(at('clock'), this.clock)
      gl.uniform1f(at('fire'), tiles.fire); gl.uniform2f(at('hearth'), tiles.origin.x - wide / 2, high / 2 - tiles.origin.y)
      gl.uniform1i(at('wall'), 0); gl.uniform1i(at('grain'), 1)
      gl.drawArraysInstanced(gl.TRIANGLES, 0, part === this.parts.bed ? 6 : this.points, wall.tiles.length)
    }
    gl.bindVertexArray(null)
  }
}
