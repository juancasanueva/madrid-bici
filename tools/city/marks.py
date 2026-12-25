"""Writes data/landmarks.json: monuments that are modelled by hand, with their outlines from the street map."""
import json

from shapely.geometry import Polygon

from area import RAW
from build import Map

WAYS = {"alcala": 174805987, "cibeles": 1346140195, "neptuno": 553098274, "carlos": 1221366184, "felipe": 1221372149, "oso": 1221366732}
streets = Map()
out = []
for name, way in WAYS.items():
    ring = streets.line(streets.ways[way])
    shape = Polygon(ring)
    c = shape.centroid
    box = list(shape.minimum_rotated_rectangle.exterior.coords)
    out.append(dict(name=name, x=round(c.x, 2), z=round(c.y, 2), ring=[[round(a, 2), round(b, 2)] for a, b in ring], box=[[round(a, 2), round(b, 2)] for a, b in box[:4]]))
    print(name, round(c.x, 1), round(c.y, 1), "area", round(shape.area, 1), out[-1]["box"])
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
