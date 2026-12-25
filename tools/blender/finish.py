"""Last touches after the other scripts, then public/models/landmarks.glb. Runs inside Blender; set OUT to the place of the file."""
import bmesh, bpy, math

OUT = "//../public/models/landmarks.glb"  # then: gzip -9 public/models/landmarks.glb
SC = bpy.data.scenes["Scene"]
NEW = ["royal_a", "royal_b", "royal_c", "arcade", "almudena", "clock", "chapel", "rail", "king", "oriente", "cervantes", "debod", "francisco", "teatro_a", "teatro_b", "prado_bay", "velazquez", "congreso", "market", "corner_a", "corner_b"]

# The steps of San Francisco only in front, and not so far into the street.
me = SC.objects["francisco"].data
bm = bmesh.new()
bm.from_mesh(me)
granite = me.materials.find("granite")
drop = []
for f in bm.faces:
    if f.material_index == granite and max(math.hypot(v.co.x, v.co.y) for v in f.verts) > 31:
        c = f.calc_center_median()
        if abs(math.degrees(math.atan2(c.x, -c.y))) > 41:
            drop.append(f)
bmesh.ops.delete(bm, geom=drop, context="FACES")
for v in bm.verts:
    r = math.hypot(v.co.x, v.co.y)
    if r > 31 and v.co.z <= .01 and v.link_faces and all(f.material_index == granite for f in v.link_faces) and abs(math.degrees(math.atan2(v.co.x, -v.co.y))) < 43:
        k = (30 + (r - 30) * .62) / r
        v.co.x *= k
        v.co.y *= k
bm.to_mesh(me)
bm.free()

# The length of the cathedral as in the cadastre; the lions of the Plaza de Oriente between its two ponds.
for v in SC.objects["almudena"].data.vertices:
    v.co.y *= .965
for v in SC.objects["oriente"].data.vertices:
    if v.co.z > .545 and abs(v.co.x) > 3.2:
        v.co.y *= .74
    elif v.co.z <= .545:
        v.co.y = max(-4.75, min(4.75, v.co.y))

# Black iron, not the white of fountain spray; warm light behind the panes of the market; a floor for the arcade.
warm = bpy.data.materials.get("warm") or bpy.data.materials.new("warm")
warm.use_nodes = True
n = next(n for n in warm.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
n.inputs["Base Color"].default_value = n.inputs["Emission Color"].default_value = (.13, .085, .045, 1)
n.inputs["Roughness"].default_value = .12
n.inputs["Emission Strength"].default_value = 1
for name, was, now in (("rail", "jet", bpy.data.materials["iron"]), ("market", "jet", bpy.data.materials["iron"]), ("market", "glass", warm)):
    for i, m in enumerate(SC.objects[name].data.materials):
        if m.name == was:
            SC.objects[name].data.materials[i] = now
me = SC.objects["arcade"].data
bm = bmesh.new()
bm.from_mesh(me)
f = bm.faces.new([bm.verts.new((x, -o, .02)) for x, o in ((-2.4, 0), (2.4, 0), (2.4, -3.4), (-2.4, -3.4))])
f.material_index = me.materials.find("lime")
bm.to_mesh(me)
bm.free()

col = bpy.data.collections["landmarks"]
for name in NEW:
    o = SC.objects[name]
    if o.name not in col.objects:
        col.objects.link(o)
    if o.name in SC.collection.objects:
        SC.collection.objects.unlink(o)
was = {}
for o in col.objects:
    was[o.name] = tuple(o.location)
    o.location = (0, 0, 0)
with bpy.context.temp_override(scene=SC, view_layer=SC.view_layers[0]):
    SC.view_layers[0].update()
    bpy.ops.export_scene.gltf(filepath=bpy.path.abspath(OUT), collection="landmarks", export_format="GLB", export_texcoords=False, export_animations=False, export_yup=True, export_apply=True)
for name in was:
    SC.objects[name].location = was[name]
