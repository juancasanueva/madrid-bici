"""Figures for the Puerta de Alcalá and the fountains of Cibeles and Neptune: balls and limbs like lumps of clay, melted into one skin, chiselled a little and thinned out; rougher rock; and water that breaks up. They take the place of the plain figures of the first round, whose models stay in the collection "retired". Runs inside Blender with models/workshop.blend open, in one go. Here y is the depth (the front is at -y) and z the height."""
import bpy, bmesh, math, random
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
SC = bpy.data.scenes["Scene"]
COL = bpy.data.collections["landmarks"]
OLD = bpy.data.collections.get("retired") or bpy.data.collections.new("retired")
R = random.Random(7)
CLAY = []
ROCK = []
def ball(c, r): CLAY.append(("ball", Vector(c), r if isinstance(r, tuple) else (r, r, r)))
def limb(*pts): CLAY.append(("limb", [(Vector(p), r) for p, r in pts]))
def skin(voxel, tris, chisel=.012):
    """Melts the clay together; gives back a mesh."""
    bm = bmesh.new()
    for piece in CLAY:
        if piece[0] == "ball":
            bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=Matrix.Translation(piece[1]) @ Matrix.Diagonal((*piece[2], 1)))
        else:
            P = piece[1]
            for p, r in P: bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r, matrix=Matrix.Translation(p))
            for (p, r), (q, s) in zip(P, P[1:]):
                d = q - p
                if d.length < 1e-4: continue
                bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=r, radius2=s, depth=d.length, matrix=Matrix.Translation((p + q) / 2) @ Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4())
    CLAY.clear()
    me = bpy.data.meshes.new("clay"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("clay", me); SC.collection.objects.link(o)
    m = o.modifiers.new("melt", "REMESH"); m.mode = "VOXEL"; m.voxel_size = voxel
    m = o.modifiers.new("soft", "SMOOTH"); m.factor = .5; m.iterations = 2
    if chisel:
        t = bpy.data.textures.get("chisel") or bpy.data.textures.new("chisel", "CLOUDS"); t.noise_scale = .16
        m = o.modifiers.new("chisel", "DISPLACE"); m.texture = t; m.strength = chisel * 2; m.mid_level = .5; m.texture_coords = "LOCAL"
    m = o.modifiers.new("thin", "DECIMATE"); m.ratio = 1
    vl = SC.view_layers[0]; vl.update()
    n = sum([len(p.vertices) - 2 for p in o.evaluated_get(vl.depsgraph).data.polygons]); m.ratio = min(1, tris / n); vl.update()
    out = bpy.data.meshes.new_from_object(o.evaluated_get(vl.depsgraph), depsgraph=vl.depsgraph); out.validate()
    bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
    return out
def ground(x, y):
    h = ROCK[0].ray_cast(Vector((x, y, 2.3)), Vector((0, 0, -1)))
    return h[0].z if h[0] else 1.2
def lion_head(c, k=1.0):
    """The head of a lion looking to -y, c its middle: a broad short muzzle under heavy brows, the mane a wreath of locks around the face."""
    def p(x, y, z): return (c[0] + x * k, c[1] + y * k, c[2] + z * k)
    ball(p(0, 0, 0), (.22 * k, .23 * k, .22 * k)); ball(p(0, -.22, -.07), (.135 * k, .15 * k, .095 * k)); ball(p(0, -.22, -.2), (.095 * k, .12 * k, .045 * k)); ball(p(0, -.365, -.015), (.072 * k, .035 * k, .038 * k)); limb((p(0, -.34, .005), .055 * k), (p(0, -.17, .11), .07 * k), (p(0, -.05, .2), .08 * k)); ball(p(0, .3, .02), (.36 * k, .34 * k, .37 * k))
    for s in (-1, 1): ball(p(s * .105, -.18, .115), (.08 * k, .06 * k, .032 * k)); ball(p(s * .1, -.195, .05), .034 * k); ball(p(s * .07, -.3, -.095), (.075 * k, .075 * k, .058 * k)); ball(p(s * .165, -.08, -.06), (.09 * k, .11 * k, .11 * k)); ball(p(s * .2, -.02, .2), (.065 * k, .035 * k, .07 * k))
    for ring, (y, r, l, n) in enumerate(((-.03, .27, .2, 19), (.09, .33, .27, 21), (.22, .36, .33, 21), (.36, .37, .36, 21), (.5, .36, .34, 19))):
        for i in range(n):
            a = 2 * math.pi * (i + .5 * (ring % 2)) / n + R.uniform(-.08, .08); x, z = math.sin(a), math.cos(a); q = R.uniform(.8, 1.2) * l; b = R.uniform(-.07, .07)
            limb((p(x * r * .8, y, z * r * .85), .066 * k), (p(x * (r + q * .22), y + q * .3, z * (r + q * .18) - q * .08), .066 * k), (p(x * (r + q * .26) + b, y + q * .7, z * (r + q * .16) - q * .34), .05 * k), (p(x * (r + q * .17) + b * 1.8, y + q, z * (r + q * .06) - q * .58), .02 * k))
def lion(cx, step):
    ball((cx, -1.85, 2.02), (.34, .5, .42)); ball((cx, -1.15, 2.04), (.29, .75, .32)); ball((cx, -.5, 2.06), (.33, .45, .39)); ball((cx, -2.2, 2.33), (.31, .42, .38)); limb(((cx, -2.0, 2.42), .27), ((cx, -.4, 2.33), .13))
    for s in (-1, 1):
        for i in range(5): limb(((cx + s * .25, -1.45 + i * .14, 2.15), .02), ((cx + s * .285, -1.38 + i * .14, 1.95), .025), ((cx + s * .23, -1.3 + i * .14, 1.8), .02))
        q = step * s; x = cx + s * .23; y = -2.25 - .3 * q; g = ground(x, y)
        ball((cx + s * .26, -1.95, 1.95), (.15, .27, .38)); limb(((x, -2.0, 1.85), .17), ((x + s * .02, -1.92 - .12 * q, 1.55), .125), ((x, y + .12, max(g + .28, 1.25)), .085), ((x, y + .04, g + .1), .09)); ball((x, y - .1, g + .07), (.13, .19, .085))
        for t in (-.08, 0, .08): ball((x + t, y - .25, g + .055), (.045, .075, .055))
        y = -.42 + .24 * q; g = ground(x, y)
        ball((cx + s * .24, -.5, 1.95), (.17, .32, .36)); limb(((cx + s * .25, -.5, 1.85), .2), ((x + s * .04, -.72 + .1 * q, 1.62), .145), ((x, y + .24, max(g + .36, 1.4)), .075), ((x, y + .08, g + .1), .085)); ball((x, y - .06, g + .07), (.125, .19, .08))
        for t in (-.08, 0, .08): ball((x + t, y - .21, g + .05), (.043, .07, .05))
    limb(((cx, -.1, 2.2), .07), ((cx + .08, .1, 2.05), .05), ((cx + .2, .16, 1.75), .045), ((cx + .3, .02, 1.55), .05)); ball((cx + .34, -.06, 1.5), (.07, .13, .08))
    lion_head((cx, -2.62, 2.64), 1.05)
    return skin(.02, 9000, .006)
def person(c, k, beard=0):
    """A human head looking to -y; the hair is combed back over the ears."""
    def p(x, y, z): return (c[0] + x * k, c[1] + y * k, c[2] + z * k)
    ball(p(0, .01, .04), (.15 * k, .185 * k, .17 * k)); ball(p(0, -.06, -.08), (.108 * k, .125 * k, .125 * k)); limb((p(0, -.175, .045), .018 * k), (p(0, -.215, -.04), .027 * k)); limb((p(-.085, -.15, .055), .022 * k), (p(0, -.17, .05), .02 * k), (p(.085, -.15, .055), .022 * k)); limb((p(-.035, -.175, -.1), .015 * k), (p(.035, -.175, -.1), .015 * k)); limb((p(-.03, -.17, -.125), .016 * k), (p(.03, -.17, -.125), .016 * k)); ball(p(0, -.155, -.175), .036 * k)
    for s in (-1, 1): ball(p(s * .07, -.14, -.05), .042 * k); ball(p(s * .062, -.155, .022), .022 * k); ball(p(s * .148, .01, -.01), (.018 * k, .035 * k, .045 * k))
    for i in range(24):
        a = math.pi * (.28 + 1.44 * i / 23); x, y = math.sin(a), -math.cos(a); h = R.uniform(.09, .17); l = R.uniform(.1, .17) * (1.35 if beard else 1)
        limb((p(x * .06, y * .08 - .02, .2), .035 * k), (p(x * .15, y * .19, h), .034 * k), (p(x * .175, y * .22 + .03, h - l * .6), .034 * k), (p(x * .165 + R.uniform(-.025, .025), y * .22 + .06, h - l), .014 * k))
    for i in range(beard): a = math.pi * (-.45 + .9 * i / (beard - 1)); limb((p(math.sin(a) * .1, -.1 * math.cos(a) - .035, -.13), .034 * k), (p(math.sin(a) * .1, -.14 * math.cos(a) - .045, -.22), .032 * k), (p(math.sin(a) * .06 + R.uniform(-.02, .02), -.12 * math.cos(a) - .05, -.33), .012 * k))
def cybele():
    ball((0, 1.2, 2.72), (.42, .42, .3)); ball((0, .45, 2.5), (.38, .32, .4)); limb(((0, 1.3, 2.8), .32), ((0, 1.3, 3.3), .235), ((0, 1.27, 3.6), .26)); ball((0, 1.27, 3.62), (.34, .21, .26)); limb(((0, 1.27, 3.8), .1), ((0, 1.24, 4.1), .085)); limb(((-.32, 1.3, 3.76), .12), ((.32, 1.3, 3.76), .12))
    for s in (-1, 1):
        limb(((s * .2, 1.2, 2.82), .24), ((s * .26, .32, 2.93), .19)); limb(((s * .26, .32, 2.93), .19), ((s * .22, .16, 2.55), .16), ((s * .2, .06, 2.28), .1)); ball((s * .2, -.08, 2.23), (.08, .18, .06)); ball((s * .135, 1.09, 3.6), (.125, .1, .13))
        for i in range(8): x = s * (.02 + .057 * i); limb(((x * .8, .8, 3.12 - .015 * i), .022), ((x, .24, 3.08 - .022 * i), .028), ((x * 1.05, .05 + R.uniform(-.04, .04), 2.65), .034), ((x * 1.2, R.uniform(-.07, .05), 2.22), .042))
        for i in range(6): limb(((s * (.42 + .02 * i), 1.45 - .14 * i, 3.3 - .08 * i), .04), ((s * (.52 + .01 * i), 1.4 - .14 * i, 2.8), .045), ((s * .56, 1.42 - .15 * i, 2.24), .05))
        for i in range(5): limb(((s * (.33 - .055 * i), 1.14, 3.84), .022), ((s * (.24 - .05 * i), 1.0 - .02 * i, 3.62 - .02 * i), .026), ((s * (.15 - .03 * i), 1.02, 3.38), .024), ((s * (.2 - .03 * i), 1.0, 3.1), .026))
        limb(((s * .62, 1.68, 2.2), .07), ((s * .62, 1.68, 4.05), .075)); ball((s * .62, 1.68, 4.17), .12); limb(((s * .64, 1.6, 3.0), .06), ((s * .64, .75, 3.0), .06), ((s * .64, .66, 2.94), .1)); limb(((s * .64, .72, 2.95), .055), ((s * .64, .72, 2.2), .07))
    for i in range(6): limb(((-.3 + .03 * i, 1.07, 3.82 - .05 * i), .026), ((-.03 + .05 * i, .97, 3.44 - .07 * i), .028), ((.3, 1.08, 3.2 - .07 * i), .026))
    for i in range(9): a = math.pi * (-.5 + i / 8); limb(((math.sin(a) * .33, 1.25 - .3 * math.cos(a), 3.02), .032), ((math.sin(a) * .29, 1.27 - .27 * math.cos(a), 3.16), .026))
    limb(((-.35, 1.3, 3.74), .12), ((-.6, 1.08, 3.38), .09), ((-.6, .66, 3.4), .062)); ball((-.6, .58, 3.42), (.065, .075, .085)); limb(((-.6, .56, 2.3), .028), ((-.62, .58, 4.25), .028)); ball((-.62, .58, 4.31), .065)
    limb(((.35, 1.3, 3.74), .12), ((.58, 1.1, 3.36), .09), ((.4, .68, 3.14), .062)); ball((.37, .6, 3.13), (.075, .085, .045)); limb(((.37, .56, 3.16), .024), ((.2, .3, 3.2), .024)); ball((.17, .25, 3.2), .045)
    person((0, 1.2, 4.24), 1.1); limb(((0, 1.23, 4.4), .185), ((0, 1.23, 4.5), .19))
    for i in range(8): a = 2 * math.pi * i / 8; limb(((.17 * math.sin(a), 1.23 + .17 * math.cos(a), 4.46), .05), ((.175 * math.sin(a), 1.23 + .175 * math.cos(a), 4.6), .05))
    return skin(.0165, 17000, .004)
def neptune():
    def p(x, y, z): return (x - .1, .6 + y, z)
    for s in (-1, 1):
        limb((p(s * .13, 0, 3.3), .17), (p(s * .17, -.03 - s * .06, 2.78), .115), (p(s * .18, -.02 - s * .04, 2.6), .11), (p(s * .19, .04 - s * .06, 2.25), .07), (p(s * .19, .04 - s * .06, 1.95), .075)); ball(p(s * .2, -.06 - s * .06, 1.98), (.075, .17, .06)); ball(p(s * .17, .07 - s * .05, 2.5), (.085, .1, .16)); ball(p(s * .13, -.12, 3.98), (.15, .1, .1)); limb((p(s * .1, 0, 4.17), .09), (p(s * .32, 0, 4.08), .13)); ball(p(s * .2, -.02, 3.7), (.09, .14, .2))
        for i in range(3): ball(p(s * .06, -.155, 3.5 + .13 * i), (.06, .045, .06))
    ball(p(0, 0, 3.38), (.24, .19, .2)); limb((p(0, 0, 3.4), .2), (p(0, -.01, 3.7), .19)); ball(p(0, 0, 3.92), (.3, .2, .27)); limb((p(0, 0, 4.1), .1), (p(0, -.02, 4.35), .09)); person(p(0, -.03, 4.5), 1.05, 11)
    limb((p(-.33, 0, 4.08), .125), (p(-.52, -.03, 4.02), .105), (p(-.68, -.06, 3.98), .08), (p(-.84, -.09, 4.13), .085), (p(-1.0, -.12, 4.25), .055)); ball(p(-1.03, -.12, 4.3), .075); limb((p(-1.03, -.14, 1.9), .032), (p(-1.03, -.14, 5.75), .032)); limb((p(-1.22, -.14, 6.15), .012), (p(-1.21, -.14, 5.85), .028), (p(-1.03, -.14, 5.72), .032), (p(-.85, -.14, 5.85), .028), (p(-.84, -.14, 6.15), .012)); limb((p(-1.03, -.14, 5.72), .03), (p(-1.03, -.14, 6.27), .012))
    limb((p(.33, 0, 4.08), .125), (p(.45, .03, 3.88), .105), (p(.55, .05, 3.72), .08), (p(.62, -.1, 3.64), .085), (p(.68, -.25, 3.58), .055)); ball(p(.7, -.31, 3.58), .07); limb((p(.45, -.3, 3.35), .03), (p(.7, -.33, 3.6), .04), (p(.9, -.3, 3.4), .04), (p(1.0, -.25, 3.62), .03))
    for i in range(12): x = -.27 + .54 * i / 11; limb((p(x, -.19 + abs(x) * .4, 3.42 - .1 * math.sin(i * .3)), .034), (p(x * 1.1 + .03, -.23 + abs(x) * .5, 3.15), .038), (p(x * 1.05 + R.uniform(-.03, .03), -.19 + abs(x) * .5, 2.88 + .1 * abs(x) + R.uniform(-.04, .04)), .018))
    for i in range(7): limb((p(.28 + .02 * i, .1, 4.1 - .03 * i), .05), (p(.4 + .03 * i, .28 + .03 * i, 3.6), .06), (p(.3 + .08 * i, .4 + .02 * i, 2.9), .065), (p(.25 + .1 * i, .45, 2.2), .045))
    return skin(.0165, 15000, .004)
def seahorse(s):
    def p(a, y, z): return (s * (.82 + a), y, z)
    ball(p(0, -1.5, 2.3), (.34, .5, .42)); ball(p(0, -.95, 2.22), (.31, .6, .37)); limb((p(0, -.6, 2.2), .33), (p(.02, -.1, 2.0), .26), (p(.12, .35, 1.95), .19), (p(.3, .7, 2.2), .13), (p(.4, .75, 2.6), .08), (p(.38, .6, 2.85), .05))
    for a in (-1, 1): limb((p(.38, .6, 2.82), .05), (p(.38 + a * .2, .58, 3.05), .05), (p(.38 + a * .36, .62, 3.02), .015))
    for i in range(9): t = i / 8; limb((p(.05 + .1 * t, -.5 + 1.0 * t, 2.55 - .35 * t + .1 * t * t), .05), (p(.05 + .12 * t, -.38 + 1.0 * t, 2.72 - .4 * t + .1 * t * t), .02))
    limb((p(0, -1.75, 2.5), .32), (p(0, -2.0, 2.85), .23), (p(0, -2.15, 3.15), .17)); limb((p(0, -2.17, 3.2), .165), (p(0, -2.42, 3.05), .12), (p(0, -2.68, 2.84), .085)); ball(p(0, -2.72, 2.8), (.082, .08, .08)); ball(p(0, -2.28, 3.02), (.095, .18, .15))
    for a in (-1, 1):
        ball(p(a * .1, -2.36, 3.14), .036); limb((p(a * .1, -2.42, 3.18), .02), (p(a * .1, -2.3, 3.2), .02)); limb((p(a * .07, -2.1, 3.33), .045), (p(a * .09, -2.07, 3.5), .012)); ball(p(a * .05, -2.77, 2.83), .026); ball(p(a * .22, -1.75, 2.2), (.15, .24, .3))
        k = .25 * a; limb((p(a * .2, -1.85, 2.15), .15), (p(a * .2, -2.4, 2.3 + k * .5), .095), (p(a * .2, -2.5, 2.25 + k * .5), .09), (p(a * .2, -2.62 + k * .3, 1.88 + k * .6), .055), (p(a * .2, -2.8 + k * .5, 1.72 + k * .7), .06)); limb((p(a * .2, -2.8 + k * .5, 1.72 + k * .7), .065), (p(a * .2, -2.86 + k * .5, 1.62 + k * .7), .085))
    for i in range(18):
        t = i / 17; q = R.uniform(-.12, .12)
        for a in (-1, 1): limb((p(0, -2.12 + .55 * t, 3.33 - .72 * t), .055), (p(a * .16 + q, -1.93 + .5 * t, 3.3 - .72 * t), .048), (p(a * .22 + q, -1.72 + .45 * t, 3.05 - .7 * t), .018))
    return skin(.02, 9000, .006)
def warrior():
    """Armour with a crested helmet among flags, spears and shields; two and a half metres high."""
    ball((0, 0, 1.15), (.42, .3, .5)); ball((0, -.05, .72), (.36, .27, .25)); limb(((-.42, 0, 1.5), .17), ((.42, 0, 1.5), .17)); limb(((0, 0, 1.6), .15), ((0, 0, 1.85), .15)); ball((0, -.03, 2.0), (.2, .26, .23)); ball((0, -.2, 1.93), (.13, .12, .13))
    for i in range(9): a = math.pi * (-.15 + 1.05 * i / 8); limb(((0, -.26 * math.cos(a), 2.05 + .24 * math.sin(a)), .05), ((0, -.42 * math.cos(a), 2.05 + .42 * math.sin(a)), .06))
    for i in range(9): x = -.36 + .09 * i; limb(((x, -.22 + abs(x) * .3, .62), .05), ((x * 1.25, -.3 + abs(x) * .3, .25), .05))
    for s in (-1, 1):
        ball((s * .13, -.24, 1.35), (.17, .1, .13)); limb(((s * .5, 0, 1.45), .13), ((s * .62, -.1, 1.05), .12)); ball((s * .72, -.12, .55), (.42, .1, .5)); ball((s * .72, -.22, .55), .1)
        for t, l in ((.42, 2.2), (.8, 2.0), (1.15, 1.6)):
            e = (s * l * math.sin(t), .15, .5 + l * math.cos(t)); limb(((s * .1, .15, .5), .04), (e, .035)); limb((e, .06), ((e[0] + s * .16 * math.sin(t), .15, e[2] + .2 * math.cos(t)), .02))
            # The cloth hangs from the pole in folds that touch each other.
            for i in range(9): u = .42 + .06 * i; x, z = e[0] * u, .5 + (e[2] - .5) * u; h = .34 + .16 * (1 - u) + .05 * (i % 2); limb(((x, .15, z), .062), ((x + s * .05, .11 + .07 * (i % 2), z - h * .5), .066), ((x + s * .07, .13, z - h), .056))
    ball((0, 0, .15), (.95, .4, .25))
    return skin(.035, 2800, .012)
def wing(x, y, z, s, k):
    """Three rows of feathers that open upwards and outwards."""
    for row, (l, r) in enumerate(((1.5, .05), (1.05, .055), (.6, .06))):
        for i in range(9): a = .12 + .17 * i; q = l * (1 - .035 * i) * k; limb(((x, y + .05 * row, z - .06 * i * k), r * k), ((x + s * q * .6 * math.sin(a), y - .03 * row, z + q * .68 * math.cos(a) - .05 * i * k), r * 1.4 * k), ((x + s * q * math.sin(a), y, z + q * math.cos(a) - .12 * i * k), r * .6 * k))
def body(x, y, z, s, k, lean):
    """Half lying against the shield: hip at x, y, z; s says on which side of the shield, lean how far the head goes towards it."""
    def p(a, b, c): return (x - s * a * k, y + b * k, z + c * k)
    ball(p(0, 0, 0), (.24 * k, .2 * k, .2 * k)); limb((p(0, 0, .05), .19 * k), (p(lean * .5, -.02, .38), .165 * k), (p(lean, -.03, .72), .19 * k)); limb((p(lean, -.02, .85), .08 * k), (p(lean * 1.1, -.04, 1.02), .07 * k)); ball(p(lean * 1.15, -.06, 1.17), (.13 * k, .155 * k, .165 * k)); limb((p(lean * 1.15, -.2, 1.18), .025 * k), (p(lean * 1.15, -.235, 1.13), .03 * k)); ball(p(lean * 1.12, .06, 1.24), (.16 * k, .16 * k, .14 * k)); ball(p(lean * 1.05, .2, 1.22), .075 * k)
    limb((p(-.02, -.1, 0), .15 * k), (p(-.4, -.32, .1), .115 * k), (p(-.62, -.28, -.35), .075 * k), (p(-.78, -.36, -.42), .06 * k)); limb((p(-.05, .06, -.04), .15 * k), (p(-.5, -.05, -.1), .11 * k), (p(-.95, -.12, -.32), .07 * k), (p(-1.1, -.2, -.36), .055 * k)); limb((p(lean + .16, -.02, .8), .08 * k), (p(lean + .42, -.14, .62), .062 * k), (p(lean + .62, -.2, .82), .05 * k))
    for i in range(8): limb((p(.16 - .05 * i, -.17, .1 - .01 * i), .035 * k), (p(-.1 - .07 * i, -.3 + .02 * i, .08 - .03 * i), .045 * k), (p(-.12 - .09 * i, -.26 + .02 * i, -.4), .05 * k))
def arms():
    """The royal arms with a crown, held by Fame with her trumpet and a winged boy."""
    Y, Z = -1.6, 22.75
    ball((0, Y, Z), (.74, .2, .92)); limb(((0, Y - .2, Z - .75), .028), ((0, Y - .22, Z + .75), .028)); limb(((-.6, Y - .19, Z), .028), ((.6, Y - .19, Z), .028)); ball((0, Y - .2, Z), (.15, .07, .19))
    for a, b, y, r in ((.8, .98, Y - .1, .075), (.62, .78, Y - .17, .028)): limb(*[((a * math.sin(2 * math.pi * i / 28), y, Z + b * math.cos(2 * math.pi * i / 28)), r) for i in range(29)])
    for a, c in ((-.3, .33), (.3, -.33)): ball((a, Y - .18, Z + c), (.12, .06, .16)); limb(((a - .08, Y - .2, Z + c + .14), .035), ((a - .08, Y - .2, Z + c + .24), .03)); limb(((a + .08, Y - .2, Z + c + .14), .035), ((a + .08, Y - .2, Z + c + .24), .03))
    for a, c in ((.3, .33), (-.3, -.33)): limb(((a - .13, Y - .17, Z + c - .1), .035), ((a, Y - .2, Z + c + .05), .055), ((a + .1, Y - .2, Z + c + .17), .05)); limb(((a, Y - .2, Z + c), .04), ((a + .12, Y - .2, Z + c - .16), .025))
    for i in range(12): a = 2 * math.pi * i / 12; b = 2 * math.pi * (i + 1) / 12; limb(((.42 * math.sin(a), Y + .3 * math.cos(a), Z + 1.06), .06), ((.42 * math.sin(b), Y + .3 * math.cos(b), Z + 1.06), .06)); ball((.46 * math.sin(a), Y + .33 * math.cos(a), Z + 1.2), .055)
    for i in range(8): a = 2 * math.pi * i / 8; x, y = math.sin(a), math.cos(a); limb(((.43 * x, Y + .31 * y, Z + 1.12), .04), ((.5 * x, Y + .36 * y, Z + 1.36), .042), ((.3 * x, Y + .22 * y, Z + 1.56), .04), ((0, Y, Z + 1.55), .04))
    ball((0, Y, Z + 1.66), .1); limb(((0, Y, Z + 1.7), .032), ((0, Y, Z + 1.96), .03)); limb(((-.1, Y, Z + 1.86), .028), ((.1, Y, Z + 1.86), .028))
    body(-1.2, Y - .05, 21.95, -1, 1.12, .2); wing(-1.3, Y + .2, 22.75, -1, 1.0); limb(((-1.02, Y - .3, 23.2), .03), ((-1.5, Y - .5, 23.55), .035), ((-1.75, Y - .6, 23.75), .05), ((-1.85, Y - .64, 23.83), .12))
    body(1.15, Y - .05, 21.95, 1, .92, .2); wing(1.2, Y + .2, 22.6, 1, .72)
    for i in range(11): x = -1.9 + .38 * i; ball((x, Y - .05 * (i % 3), 21.42 + .22 * (1 - abs(x) / 2) + .06 * (i % 2)), (.34, .36, .26))
    return skin(.024, 13000, .006)
def pieces(me):
    """The faces of a mesh by what hangs together: material, faces, low corner, high corner."""
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0005); bm.faces.ensure_lookup_table(); seen = set(); out = []
    for f in bm.faces:
        if f in seen: continue
        stack = [f]; seen.add(f); comp = []
        while stack:
            g = stack.pop(); comp.append(g)
            for e in g.edges:
                for h in e.link_faces:
                    if h not in seen: seen.add(h); stack.append(h)
        vs = [v.co for g in comp for v in g.verts]
        out.append((me.materials[f.material_index].name, comp, [min([v[i] for v in vs]) for i in range(3)], [max([v[i] for v in vs]) for i in range(3)]))
    return bm, out
def first(name):
    """The model of the first round, kept once."""
    o = OLD.objects.get(name + "_first")
    if not o:
        o = bpy.data.objects.new(name + "_first", COL.objects[name].data.copy()); OLD.objects.link(o)
    return o.data
def without(bm, faces):
    """Takes faces away and packs the rest anew: Blender gives the places of deleted faces to new ones, and then "the last faces" are not the new faces."""
    bmesh.ops.delete(bm, geom=faces, context="FACES"); t = bpy.data.meshes.new("packed"); bm.to_mesh(t); bm.free()
    out = bmesh.new(); out.from_mesh(t); bpy.data.meshes.remove(t); return out
def put(bm, me, place, slot):
    """A finished figure into the model, all in one material."""
    n = len(bm.faces); bm.from_mesh(me); bm.faces.ensure_lookup_table(); vs = set()
    for f in bm.faces[n:]:
        f.material_index = slot; f.smooth = True
        for v in f.verts: vs.add(v)
    bmesh.ops.transform(bm, matrix=place, verts=list(vs))
def block(bm, a, b, slot):
    n = len(bm.faces); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation([(p + q) / 2 for p, q in zip(a, b)]) @ Matrix.Diagonal([q - p for p, q in zip(a, b)] + [1])); bm.faces.ensure_lookup_table()
    for f in bm.faces[n:]: f.material_index = slot
def step(bm, rx, ry, slot):
    """A step around the foot of a basin: the hole the city leaves for it is a little wider than the foot."""
    ring = [[bm.verts.new((rx * k * math.sin(2 * math.pi * i / 64), ry * k * math.cos(2 * math.pi * i / 64), z)) for i in range(64)] for k, z in ((1, -.9), (1, .15), (.985, .18), (.84, .18))]
    for a, b in zip(ring, ring[1:]):
        for i in range(64): f = bm.faces.new((a[(i + 1) % 64], a[i], b[i], b[(i + 1) % 64])); f.material_index = slot
def crag(bm, P):
    """Splits the rock under the figures finer and breaks it up."""
    for m, c, a, b in P:
        if m == "granite" and b[2] > 1.1:
            for f in c: f.smooth = True
            bmesh.ops.subdivide_edges(bm, edges=list(set([e for f in c for e in f.edges])), cuts=2, use_grid_fill=True, fractal=.9, along_normal=.6, seed=3)
def water(bm, a, b, top, slot):
    """A jet from a to b: a few thin strands that part on the way down, drops beside them, foam where they fall."""
    a, b = Vector(a), Vector(b)
    def arc(t): return a.lerp(b, t) + Vector((0, 0, 4 * top * t * (1 - t)))
    for k in range(5):
        d = Vector((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-.5, .5))); prev = None; r = R.uniform(.008, .016)
        for i in range(17):
            t = i / 16; p = arc(t) + d * (.012 + .13 * t * t) + Vector((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-1, 1))) * .014 * t; q = r * (1 - .45 * t) * (.7 + .6 * R.random()); ring = [bm.verts.new(p + Vector((math.cos(w), math.sin(w), math.cos(w + 1))) * q) for w in (0, 2.09, 4.19)]
            if prev and not (t > .5 and R.random() < .28 * t):
                for j in range(3): f = bm.faces.new((prev[j], prev[(j + 1) % 3], ring[(j + 1) % 3], ring[j])); f.material_index = slot; f.smooth = True
            prev = ring
    for i in range(46):
        t = 1 - R.random() ** 1.7; w = R.random() * 6.28; e = R.random() ** .6
        p = arc(t) + Vector((math.cos(w), math.sin(w), R.uniform(-.6, .8))) * (.03 + .15 * t) * e if i < 30 else b + Vector((math.cos(w) * .3 * e, math.sin(w) * .3 * e, .02 + .22 * (1 - e) * R.random()))
        n = len(bm.faces); r = R.uniform(.007, .019); bmesh.ops.create_cone(bm, cap_ends=True, segments=3, radius1=r, radius2=0, depth=r * 2.4, matrix=Matrix.Translation(p) @ Matrix.Rotation(R.random() * 6, 4, (R.random(), R.random(), .3))); bm.faces.ensure_lookup_table()
        for f in bm.faces[n:]: f.material_index = slot; f.smooth = True
def done(bm, name):
    loose = [v for v in bm.verts if not v.link_faces]; bmesh.ops.delete(bm, geom=loose, context="VERTS")
    new = bpy.data.meshes.new(name)
    for m in first(name).materials: new.materials.append(m)
    bm.to_mesh(new); bm.free(); mended = new.validate(); COL.objects[name].data = new; n = {}
    for p in new.polygons: k = new.materials[p.material_index].name; n[k] = n.get(k, 0) + len(p.vertices) - 2
    print(name, n, "mended" if mended else "sound")
def slot(me, m):
    i = me.materials.find(m)
    if i < 0: me.materials.append(bpy.data.materials[m]); i = len(me.materials) - 1
    return i
def old_figures(P): return list(set([f for m, c, a, b in P if m == "jet" or m == "marble" and (len(c) > 300 or len(c) < 5) for f in c]))
I = Matrix.Identity(4)
# ---- Cibeles: her chariot and two lions
me = first("cibeles"); A = slot(me, "marble"); J = slot(me, "jet"); G = slot(me, "granite")
ROCK.append(BVHTree.FromPolygons([v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons if p.material_index == G]))
bm, P = pieces(me); gone = old_figures(P); crag(bm, P); bm = without(bm, gone); step(bm, 5.75, 8.0, G)
put(bm, lion(-.82, 1), I, A); put(bm, lion(.82, -1), I, A); put(bm, cybele(), I, A); block(bm, (-.6, 1.6, 2.2), (.6, 1.76, 4.0), A); block(bm, (-.6, .8, 2.2), (.6, 1.65, 2.62), A)
for i in range(10): a = 2 * math.pi * (i + .5) / 10; x, y = math.sin(a), math.cos(a); water(bm, (4.35 * x, 6.3 * y, .75), (2.75 * x, 4.45 * y, .76), 1.75, J)
done(bm, "cibeles")
# ---- Neptune with his trident, two horses with the tails of fishes
me = first("neptuno"); A = slot(me, "marble"); J = slot(me, "jet"); G = slot(me, "granite"); bm, P = pieces(me); gone = old_figures(P); crag(bm, P); bm = without(bm, gone); step(bm, 8.35, 8.35, G)
put(bm, neptune(), I, A); put(bm, seahorse(-1), I, A); put(bm, seahorse(1), I, A)
for i in range(12): a = 2 * math.pi * (i + .5) / 12; x, y = math.sin(a), math.cos(a); water(bm, (6.6 * x, 6.6 * y, .7), (4.1 * x, 4.1 * y, .71), 2.1, J)
done(bm, "neptuno")
# ---- the Puerta de Alcalá: armour among flags on the ledge, the royal arms on the gable, lions on the keystones, reliefs over the side doors, the inscription in bronze on white stone
me = first("alcala"); W = slot(me, "white"); B = slot(me, "bronze"); bm, P = pieces(me); drop = set()
for m, c, a, b in P:
    if len(c) > 2000 or m == "stone" and a[2] > 15.3 and max(abs(a[0]), abs(b[0])) > 9 and b[0] - a[0] < 2.5 and b[1] - a[1] < 2 or m == "stone" and a[2] > 21.1:
        for f in c: drop.add(f)
    if min(abs(a[1]), abs(b[1])) > 3.4 and max(abs(a[1]), abs(b[1])) < 3.55 and 15 < a[2] < 18 and b[0] - a[0] < .8:
        for f in c: f.material_index = B
    if m == "stone" and len(c) == 6 and b[1] - a[1] < .14 and 15.2 < a[2] < 15.4 and b[0] > 5.3:
        for f in c: f.material_index = W
bm = without(bm, list(drop))
w = warrior(); lion_head((0, 0, 0), .95); h = skin(.035, 1800, .008); put(bm, arms(), I, W)
for s in (-1, 1):
    turn = Matrix.Rotation(0 if s < 0 else math.pi, 4, "Z")
    for x in (-22.8, -15.4, 15.4, 22.8): put(bm, w, Matrix.Translation((x, s * 1.75, 15.4)) @ turn @ Matrix.Scale(1.12, 4), W)
    for x in (-3.9, 3.9): put(bm, w, Matrix.Translation((x, s * 1.7, 20.15)) @ turn @ Matrix.Scale(.8, 4), W)
    for x in (0, -9.6, 9.6): put(bm, h, Matrix.Translation((x, s * 4.1, 10.45)) @ turn, W)
    for x in (-19.6, 19.6): put(bm, w, Matrix.Translation((x, s * 3.24, 7.75)) @ turn @ Matrix.Diagonal((.95, .32, .95, 1)), W)
done(bm, "alcala")
