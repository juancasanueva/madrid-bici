"""The last step after the building scripts: how much every corner of a model is closed in by what stands around it, kept as its colour for stains and dark recesses; then every landmark into one file, and the models set out in rows to be looked at. A model that is finished is not shaded twice (unless named in AGAIN), and no more than BATCH corners go in one run, or Blender stands still for too long: run it until it says what it wrote. Set OUT to the place of the file, then: gzip -9 models/landmarks.glb, tools/assets/mend.py, tools/assets/pack.py landmarks"""
import bpy, math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
OUT = bpy.path.abspath("//../models/landmarks.glb")
REACH, BATCH, AGAIN, N = 2.2, 760000, [], 14
DIRS = []
for i in range(N):
    z, a = math.sqrt(1 - (i + .5) / N), i * 2.39996
    DIRS.append((math.sqrt(1 - z * z) * math.cos(a), math.sqrt(1 - z * z) * math.sin(a), z))
def shade(o):
    me = o.data
    tree = BVHTree.FromPolygons([v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons])
    middle = [None] * len(me.vertices)
    for p in me.polygons:
        for v in p.vertices:
            middle[v] = p.center if middle[v] is None else (middle[v] + p.center) / 2
    out = []
    for v in me.vertices:
        n = v.normal
        side = n.orthogonal()
        side.normalize()
        up = n.cross(side)
        # Not in the very corner but some way into the face, or the whole of a big face would go dark between dark corners.
        pull = (middle[v.index] - v.co) if middle[v.index] is not None else Vector((0, 0, 0))
        far = pull.length
        start = v.co + n * .012 + (pull * (min(.45, far * .4) / far) if far > 1e-6 else pull)
        shut = 0
        for a, b, c in DIRS:
            way = side * a + up * b + n * c
            hit = tree.ray_cast(start, way, REACH)
            # The back of a face: the corner lies inside another block, where nobody sees it.
            if hit[0] is not None and hit[1].dot(way) < 0:
                shut += 1 - (hit[3] / REACH) ** 2
        k = 1 - shut / N
        out += [k, k, k, 1]
    for c in list(me.color_attributes):
        me.color_attributes.remove(c)
    c = me.color_attributes.new("shelter", "BYTE_COLOR", "POINT")
    c.data.foreach_set("color", out)
    me.color_attributes.active_color = c
SC = bpy.data.scenes["Scene"]
col = bpy.data.collections["landmarks"]
done, left = 0, []
for o in col.objects:
    if "shelter" in o.data.color_attributes and o.name not in AGAIN:
        continue
    if done > 0 and done + len(o.data.vertices) > BATCH:
        left.append((o.name, len(o.data.vertices)))
        continue
    shade(o)
    done += len(o.data.vertices)
print("done", done, "left", left)
if not left:
    for o in col.objects:
        o.location = (0, 0, 0)
    try:
        with bpy.context.temp_override(scene=SC, view_layer=SC.view_layers[0]):
            SC.view_layers[0].update()
            bpy.ops.export_scene.gltf(filepath=OUT, collection="landmarks", export_format="GLB", export_texcoords=False, export_animations=False, export_yup=True, export_apply=True, export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True)
    finally:
        x, y, deep = 600, 0, 0
        for o in col.objects:
            if x > 800:
                x, y, deep = 600, y + deep + 15, 0
            x += o.dimensions.x / 2 + 2
            o.location = (x, y + o.dimensions.y / 2, 0)
            x += o.dimensions.x / 2 + 2
            deep = max(deep, o.dimensions.y)
    print(len(col.objects), "models written")
    bpy.ops.wm.save_as_mainfile(filepath=bpy.path.abspath("//workshop.blend"), copy=True, compress=True)
