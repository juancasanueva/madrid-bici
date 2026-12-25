"""Writes data/landmarks.json: monuments that are modelled by hand, with their outlines from the street map."""
import json

import numpy as np
import shapely
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union

from area import RAW
from build import Map

WAYS = {"alcala": 174805987, "cibeles": 1346140195, "neptuno": 553098274, "carlos": 1221366184, "felipe": 1221372149, "oso": 1221366732}
streets = Map()
out = []
for name, way in WAYS.items():
    ring = streets.line(streets.ways[way])
    shape = Polygon(ring)
    c = shape.centroid
    around = list(shape.minimum_rotated_rectangle.exterior.coords)
    out.append(dict(name=name, x=round(c.x, 2), z=round(c.y, 2), ring=[[round(a, 2), round(b, 2)] for a, b in ring], box=[[round(a, 2), round(b, 2)] for a, b in around[:4]]))
    if name == "alcala":
        out[-1]["solid"] = False  # People walk and ride through its arches.
    print(name, round(c.x, 1), round(c.y, 1), "area", round(shape.area, 1), out[-1]["box"])
def turned(x, z, dx, dz, shape):
    """A plan drawn looking at the front, x to the right and o towards the eye, put where its front looks along (dx, dz)."""
    long = (dx * dx + dz * dz) ** .5
    dx, dz = dx / long, dz / long
    return shapely.transform(shape, lambda p: np.column_stack([x + p[:, 0] * dz + p[:, 1] * dx, z - p[:, 0] * dx + p[:, 1] * dz]))


# Whole models that take the place of a house, or stand where the cadastre has none. The same places as SPOTS in landmarks.ts.
almudena = unary_union([box(-20.3, -48, 20.3, .4), box(-34, -65, 34, -47.3), box(-25, -84, 25, -64), Point(0, -83).buffer(20.5)])
francisco = unary_union([Point(0, 0).buffer(30.4), box(-25.6, 15, 25.6, 26)])
PLANS = [
    ("almudena", -1017, 208.8, .113, -.9936, almudena, True), ("francisco", -1021.5, 843, .945, -.327, francisco, True),
    ("velazquez", 846, 488.6, -.98, .196, box(-10.2, -6.2, 10.2, 3.2), True), ("congreso", 511.7, 221.3, -.363, .932, box(-10.4, .2, 10.4, 9), True),
    ("debod", -1284.6, -669.9, .966, -.26, box(-6.3, -12.5, 6.3, 5.5), False), ("cervantes", -851, -571.5, -.81, .59, box(-7.4, -6.4, 7.4, 8), False),
    ("oriente", -820.2, -33, .99, -.1, box(-5.1, -3.8, 5.1, 3.8), False),
]
for name, x, z, dx, dz, plan, cut in PLANS:
    shape = turned(x, z, dx, dz, plan)
    out.append(dict(name=name, x=x, z=z, ring=[[round(a, 2), round(b, 2)] for a, b in shape.exterior.coords], cut=cut))
# Small works of the records that stand where a model does: the platform in the pool of Debod, a sentry box on the steps of the Congress.
out += [dict(name="pool", x=-1247, z=-681, r=34, solid=False, cut=True), dict(name="box", x=508.5, z=239, r=4, solid=False)]
(RAW.parent / "landmarks.json").write_text(json.dumps(out))
for way in (16322055, 192107181, 1353629692, 254145873, 4291319):
    p = Polygon(streets.line(streets.ways[way]))
    print(way, streets.ways[way]["tags"].get("name"), [round(v, 1) for v in p.bounds], round(p.area))
for r in streets.relations:
    if r["id"] in (4655046, 4292199, 2614014):
        pts = [q for m in r["members"] if m["type"] == "way" and m["ref"] in streets.ways for q in streets.line(streets.ways[m["ref"]])]
        print(r["id"], r["tags"].get("name"), [round(f(q[i] for q in pts), 1) for f in (min, max) for i in (0, 1)])
for i, p, t in streets.points(lambda t: "Correos" in t.get("name", "") or "Kilómetro" in t.get("name", "")):
    print(t.get("name"), p)
