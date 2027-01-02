"""Turns the raw open data into the compact files the game loads (public/city).

  uv run --with numpy,scipy,shapely,pillow,mapbox_earcut,pyproj,zopfli tools/city/build.py
"""
import gzip
import json
import math
import re
import sys
import time
from collections import defaultdict
from io import BytesIO

import mapbox_earcut as earcut
import numpy as np
import shapely
from shapely import affinity
from PIL import Image, ImageDraw
from pyproj import Transformer
from scipy import ndimage
from scipy.spatial import cKDTree
from shapely.geometry import LineString, MultiPolygon, Point, Polygon, box
from shapely.ops import linemerge, unary_union

from area import CX, CY, H, OUT, RAW, W, WORK, X0, X1, Y0, Y1, local
import alcala
import cibeles
import mayor
import espana
import armeria
import bolsa
import botanico
import colon
import cortes
import francisco
import lealtad
import debod
import oriente
import prado
import retiro
import sabatini
import villa
import isidro
import encarnacion
import cruz
import longoria
import manuel
import salamanca
import salesas
import hospicio
import descalzas
import espanol
import gines
import santacruz
import senado
import academia
import caixa
import calatravas
import cason
import thyssen
import viaduct
from far import joined
from crowns import crowns
sys.path.append(str(OUT.parents[1] / "tools/assets"))
import pack
from picture import keep

# What places are rounded to, metres: here, and beyond where one can ride.
FINE, FAR = 1 / 512, 1 / 64

START = time.time()


def say(*what):
    print(f"{time.time() - START:5.1f}s", *what, flush=True)


BASE = 640.0  # metres above sea level that become height 0
KERB = 0.13
HALF_W, HALF_H = W / 2, H / 2
# Houses everybody knows, by a place inside them; layout.ts dresses them in the same order, counted from one.
KNOWN = [("cibeles", 893, -19), ("banco", 639, 21), ("telefonica", 71, -251), ("capitol", -332, -250), ("metropolis", 430, -74.5), ("bellas", 509, -6), ("correos", -110, 171),
         ("palacio", -1000, 7), ("almudena", -965, 295), ("teatro", -679, -37), ("españa", -733, -646), ("torre", -816, -711), ("prado", 878, 486), ("francisco", -1019, 849), ("congreso", 503, 190), ("miguel", -554, 299), ("cervantes", 578, -122), ("biblioteca", 1120, -590),
         ("whale", -840, -645), ("asturiana", -845, -463), ("gallardo", -986, -588), ("teresa", -1040, -486), ("hotel", -770, -505),
         ("linares", 890, -190), ("buenavista", 676, -255), ("canovas", 583, 330), ("lealtad", 829, 290), ("jeronimos", 970, 408), ("claustro", 960, 450), ("armeria", -1061.6, 13.4), ("bolsa", 885, 118),
         # The old houses on the Plaza de la Villa by a place in what stays of their plots.
         ("colon", 1112, -777), ("torres", 964, -837), ("villa", -722, 328), ("lujanes", -628, 326), ("lujan", -648, 352), ("cisneros", -695, 370),
         ("isidro", -351, 580), ("encarnacion", -800, -230), ("cruz", -299, 380), ("longoria", 498, -812), ("salesas", 736, -690), ("justicia", 743.5, -651), ("hospicio", 156.6, -851.6), ("descalzas", -306, -32), ("espanol", 215, 365), ("thyssen", 660, 235), ("gines", -385, 115),
         ("santacruz", -237.8, 402.9), ("senado", -787.0, -351.8), ("camara", -836.9, -382.4), ("academia", 985, 346), ("cason", 1080, 323), ("caixa", 758, 777), ("calatravas", 297, -20), ("navy", 876, 34), ("jose", 490, -125), ("equitativa", 160, 112), ("prensa", -289, -285), ("manuel", 1386, -301), ("salamanca", 985, -355),
         # Three side by side on the Calle de Alcalá, by a place in what stays of their plots.
         ("aduana", 136, 35), ("fernando", 150, 15), ("casino", 192, 10),
         # So does the one on the corner of the Calle de Sevilla.
         ("bilbao", 285, 108),
         # And the three on the Plaza de Canalejas; the bank gives its look to all that is new behind it.
         ("allende", 207, 195), ("meneses", 194, 192), ("hispano", 116, 132),
         # And those at the mouth of the Gran Vía, as the Edificio Metrópolis.
         ("pena", 436, -137), ("parroco", 482, -118),
         # The house with the round tower behind that one fills its plot, like the Círculo.
         ("laredo", 385, -106)]
# Houses that go by the number of another: the old school beside San Isidro.
ALSO = [("isidro", *isidro.SCHOOL)]
# What the cadastre does not tell, its storeys being all the same: metres up to the cornice, for one storey, two, three and so on.
STOREYS = {"palacio": (9.1, 9.1, 22, 31), "almudena": (5, 9.1, 9.1, 14), "prado": (5, 10.5, 13, 15.5), "villa": (5, 8, 10.2, 12, 14.6), "lujanes": (4, 6, 9, 11.6), "lujan": (4, 5.6, 8.8, 12, 15.2, 18.4, 21.6), "cisneros": (4, 7, 10, 13, 13), "isidro": (5, 9, 12.5, 16.6), "encarnacion": (5, 7.4, 10, 13), "aduana": (4.6, 5, 13, 17.5, 21.4, 22.4, 22.4, 25.5), "fernando": (5, 9, 13, 18.2, 18.2, 21.5), "casino": (5, 10, 16, 21.9, 24, 27), "bilbao": (5, 9.5, 13.5, 17, 20.5, 24.5, 28, 30.5, 30.5), "allende": (4.6, 7.5, 11.5, 15.5, 19, 20.5, 22, 23.5), "meneses": (4.6, 8, 12, 15.5, 18.5, 20.5, 22, 23.2), "metropolis": (5, 7.5, 12, 16, 20, 24, 24), "pena": (4.6, 10.5, 14.5, 18, 21.5, 25, 28.5, 31), "parroco": (4.6, 8, 12, 16, 19.6, 21.6)}
# Parts of houses drawn by hand in marks.py: each has bays of its own, numbered on from the houses; the same order as PART in kits.ts.
PARTS = ["espana_wing", "espana_side", "espana", "espana_top", "torre", "torre_top", "torre_wing", "capitol", "capitol_prow", "capitol_top", "telefonica", "bellas", "bellas_step", "bellas_tower", "cib_wing", "cib_attic", "cib_model", "cer_low", "cer_top", "bib_wing", "bib_pavilion", "bib_middle", "mayor", "panaderia", "opera"]
FIRST_PART = 96
# Houses that share their plot with others.
ALONE = ("linares", "buenavista", "jeronimos", "armeria", "almudena", "congreso", "francisco", "villa", "lujanes", "lujan", "cisneros", "isidro", "encarnacion", "equitativa", "aduana", "fernando", "casino", "bilbao", "allende", "meneses", "hispano", "metropolis", "pena", "parroco")
AREA = box(-HALF_W, -HALF_H, HALF_W, HALF_H)


def polygons(shape):
    if shape.is_empty:
        return []
    if shape.geom_type == "Polygon":
        return [shape]
    return [p for g in getattr(shape, "geoms", []) for p in polygons(g)]


# ---------------------------------------------------------------- terrain

def terrain():
    text = (RAW / "mdt.asc").read_text(errors="ignore")
    text = text[text.lower().index("ncols"):]
    head = dict(re.findall(r"(?im)^\s*(ncols|nrows|xllcorner|yllcorner|xllcenter|yllcenter|cellsize|dx|dy|nodata_value)\s+(\S+)", text))
    head = {k.lower(): float(v) for k, v in head.items()}
    cols, rows = int(head["ncols"]), int(head["nrows"])
    body = re.split(r"\n", text)
    numbers = " ".join(line for line in body if re.match(r"^\s*-?\d", line)).split()
    grid = np.array(numbers[: cols * rows], dtype=np.float32).reshape(rows, cols)
    cell = head.get("cellsize", head.get("dx", 5.0))
    left = head.get("xllcenter", head.get("xllcorner", 0) + cell / 2)
    low = head.get("yllcenter", head.get("yllcorner", 0) + cell / 2)
    grid = ndimage.gaussian_filter(ndimage.median_filter(grid, 5), 2.2)
    nx, ny = W // 5 + 1, H // 5 + 1
    xs = X0 + np.arange(nx) * 5.0
    ys = Y1 - np.arange(ny) * 5.0
    col = (xs - left) / cell
    row = (rows - 1) - (ys - low) / cell
    rr, cc = np.meshgrid(row, col, indexing="ij")
    return ndimage.map_coordinates(grid, [rr, cc], order=1, mode="nearest") - BASE


class Ground:
    def __init__(self, grid):
        self.grid = grid

    def at(self, x, z):
        x, z = np.asarray(x, float), np.asarray(z, float)
        return ndimage.map_coordinates(self.grid, [(z + HALF_H) / 5, (x + HALF_W) / 5], order=1, mode="nearest")


# ---------------------------------------------------------------- buildings

RING = re.compile(r"<gml:posList[^>]*>([^<]+)<")


def ring(text):
    v = np.array(text.split(), dtype=float).reshape(-1, 2)
    return [local(x, y) for x, y in v]


def shapes(chunk):
    for patch in re.findall(r"<gml:PolygonPatch>(.*?)</gml:PolygonPatch>", chunk, re.S):
        outer = RING.search(patch[: patch.index("</gml:exterior>")])
        holes = [ring(t) for part in re.findall(r"<gml:interior>(.*?)</gml:interior>", patch, re.S) for t in RING.findall(part)]
        shape = Polygon(ring(outer.group(1)), holes)
        if not shape.is_valid:
            shape = shape.buffer(0)
        yield from polygons(shape)


def cadastre():
    parts, info = {}, {}
    for path in sorted(RAW.glob("bu_buildingpart_*.xml")):
        for chunk in path.read_text("latin-1").split("<bu-ext2d:BuildingPart ")[1:]:
            name = re.search(r'gml:id="ES\.SDGC\.BU\.([^"]+)"', chunk).group(1)
            floors = re.search(r"numberOfFloorsAboveGround>(\d+)<", chunk)
            if name in parts or not floors or int(floors.group(1)) == 0:
                continue
            parts[name] = (name.split("_")[0], int(floors.group(1)), list(shapes(chunk)))
    for path in sorted(RAW.glob("bu_building_*.xml")):
        for chunk in path.read_text("latin-1").split("<bu-ext2d:Building ")[1:]:
            name = re.search(r'gml:id="ES\.SDGC\.BU\.([^"]+)"', chunk).group(1)
            year = re.search(r"<bu-core2d:end>(\d{4})", chunk) or re.search(r"<bu-core2d:beginning>(\d{4})", chunk)
            use = re.search(r"currentUse>([^<]+)<", chunk)
            info[name] = (int(year.group(1)) if year else 1900, use.group(1) if use else "")
    return parts, info


# ---------------------------------------------------------------- street map

class Map:
    def __init__(self):
        data = json.loads((RAW / "osm.json").read_text())["elements"]
        to = Transformer.from_crs(4326, 25830, always_xy=True)
        self.nodes = {e["id"]: e for e in data if e["type"] == "node"}
        ids = list(self.nodes)
        x, y = to.transform([self.nodes[i]["lon"] for i in ids], [self.nodes[i]["lat"] for i in ids])
        self.at = {i: local(a, b) for i, a, b in zip(ids, x, y)}
        self.ways = {e["id"]: e for e in data if e["type"] == "way"}
        self.relations = [e for e in data if e["type"] == "relation"]

    def points(self, test):
        for i, e in self.nodes.items():
            tags = e.get("tags")
            if tags and test(tags):
                yield i, self.at[i], tags

    def line(self, way):
        return [self.at[n] for n in way["nodes"] if n in self.at]

    def areas(self, test):
        for way in self.ways.values():
            tags = way.get("tags")
            if tags and test(tags) and len(way["nodes"]) > 3 and way["nodes"][0] == way["nodes"][-1]:
                line = self.line(way)
                if len(line) > 3:
                    for p in polygons(Polygon(line).buffer(0)):
                        yield p, tags
        for relation in self.relations:
            tags = relation.get("tags", {})
            if tags.get("type") == "multipolygon" and test(tags):
                rings = {"outer": [], "inner": []}
                for member in relation["members"]:
                    way = self.ways.get(member["ref"]) if member["type"] == "way" else None
                    if way and len(self.line(way)) > 1:
                        rings.setdefault(member["role"] or "outer", []).append(LineString(self.line(way)))
                def faces(lines):
                    merged = linemerge(lines) if len(lines) > 1 else (lines[0] if lines else None)
                    return [Polygon(l.coords).buffer(0) for l in getattr(merged, "geoms", [merged] if merged else []) if l.is_ring and len(l.coords) > 3]
                outer, inner = unary_union(faces(rings["outer"])), unary_union(faces(rings["inner"]))
                for p in polygons(outer.difference(inner)):
                    yield p, tags


def parks():
    """Parks that reach beyond the area, by their whole outline."""
    to = Transformer.from_crs(4326, 25830, always_xy=True)
    out = []
    for e in json.loads((RAW / "parks.json").read_text())["elements"]:
        lines = [LineString([local(*to.transform(p["lon"], p["lat"])) for p in m["geometry"]])
                 for m in e["members"] if m["type"] == "way" and m["role"] != "inner" and len(m.get("geometry", [])) > 1]
        merged = linemerge(lines) if len(lines) > 1 else lines[0]
        out += [Polygon(l.coords).buffer(0) for l in getattr(merged, "geoms", [merged]) if l.is_ring and len(l.coords) > 3]
    return out


BAY = 2.05
DRIVE = {"trunk": 3.2, "primary": 3.2, "secondary": 3.1, "tertiary": 3.0, "residential": 3.2, "living_street": 3.4,
         "service": 3.0, "tertiary_link": 3.2, "secondary_link": 3.2, "primary_link": 3.2, "trunk_link": 3.2, "unclassified": 3.1}


def number(text, other):
    m = re.match(r"\s*([\d.]+)", text or "")
    return float(m.group(1)) if m else other


def roads(streets):
    """Every way cars may use, with its carriageway worked out from lanes and parking."""
    out = []
    for i, way in streets.ways.items():
        tags = way.get("tags", {})
        kind = tags.get("highway")
        if kind not in DRIVE or tags.get("tunnel") in ("yes", "building_passage") or number(tags.get("layer"), 0) < 0 and not tags.get("bridge"):
            continue
        if tags.get("layer", "0").startswith("-") or tags.get("area") == "yes" or tags.get("indoor") == "yes":
            continue
        if kind == "service" and (tags.get("service") in ("parking_aisle", "driveway") or tags.get("access") in ("private", "no")):
            continue
        oneway = tags.get("oneway") in ("yes", "1", "true") or tags.get("junction") == "roundabout"
        lanes = int(number(tags.get("lanes"), 1 if oneway or kind in ("service", "living_street", "residential") else 2))
        parking = sum(1 for side in ("left", "right") for k in (f"parking:{side}", f"parking:lane:{side}")
                      if tags.get(k) in ("lane", "parallel", "street_side", "diagonal"))
        parking += 2 * (tags.get("parking:both") in ("lane", "street_side") or tags.get("parking:lane:both") in ("parallel", "diagonal"))
        parking = min(parking, 2)
        flush = kind == "living_street" or tags.get("surface") in ("sett", "paving_stones", "unhewn_cobblestone") and kind in ("residential", "service", "living_street")
        wide = lanes * DRIVE[kind] + 0.7 + parking * BAY
        if tags.get("width"):
            wide = max(3.0, number(tags["width"], wide))
        line = [n for n in way["nodes"] if n in streets.at]
        if len(line) < 2:
            continue
        out.append(dict(id=i, nodes=line, kind=kind, name=tags.get("name", ""), lanes=lanes, oneway=oneway, parking=parking,
                        flush=flush, width=wide, surface=tags.get("surface", ""), speed=number(tags.get("maxspeed"), 30),
                        shared=tags.get("cycleway") == "shared_lane" or any(tags.get(f"cycleway:{s}") == "shared_lane" for s in ("left", "right", "both"))))
    return out


def bays(ways, streets, solid):
    """Residents park wherever the houses leave room for it, which the street map hardly ever says."""
    shapely.prepare(solid)
    for w in ways:
        curve = LineString([streets.at[n] for n in w["nodes"]])
        if w["kind"] != "residential" or w["flush"] or w["parking"] or w["lanes"] > 1 or not w["oneway"] or curve.length < 28:
            continue
        spots = shapely.points([curve.interpolate(at).coords[0] for at in np.arange(5, curve.length - 4, 3)])
        free = 2 * np.percentile(shapely.distance(spots, solid), 15) - w["width"]
        w["parking"] = 2 if free > 2 * BAY + 3.0 else 1 if free > BAY + 2.4 else 0
        w["width"] += w["parking"] * BAY


# ---------------------------------------------------------------- meshes

def triangulate(shape):
    rings = [np.array(shape.exterior.coords)[:-1]] + [np.array(r.coords)[:-1] for r in shape.interiors]
    rings = [r for r in rings if len(r) >= 3]
    points = np.concatenate(rings).astype(np.float64)
    ends = np.cumsum([len(r) for r in rings]).astype(np.uint32)
    return points, earcut.triangulate_float64(points, ends).reshape(-1, 3)


def subdivide(points, tris, limit):
    """Splits edges longer than limit at their middle, the same way from both sides, so that no cracks open."""
    points = [np.asarray(points, float)]
    count = len(points[0])
    while True:
        p = np.concatenate(points)
        edges = np.stack([tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]], 1)
        long = np.linalg.norm(p[edges[..., 0]] - p[edges[..., 1]], axis=-1) > limit
        if not long.any():
            return p, tris
        key = np.sort(edges[long], -1)
        unique, back = np.unique(key, axis=0, return_inverse=True)
        mid = np.full(long.shape, -1)
        mid[long] = count + back.reshape(-1)
        points.append(p[unique].mean(1))
        count += len(unique)
        a, b, c = tris.T
        ab, bc, ca = mid.T
        out = [tris[~long.any(1)]]
        n = long.sum(1)
        t = n == 3
        out += [np.stack(v, 1)[t] for v in ((a, ab, ca), (ab, b, bc), (ca, bc, c), (ab, bc, ca))]
        for (i, j, k, m) in ((a, b, c, ab), (b, c, a, bc), (c, a, b, ca)):
            t = (n == 1) & (m >= 0)
            out += [np.stack(v, 1)[t] for v in ((i, m, k), (m, j, k))]
        for (i, j, k, m, q) in ((a, b, c, ab, bc), (b, c, a, bc, ca), (c, a, b, ca, ab)):
            t = (n == 2) & (m >= 0) & (q >= 0)
            out += [np.stack(v, 1)[t] for v in ((i, m, k), (m, q, k), (m, j, q))]
        tris = np.concatenate(out)


class Mesh:
    def __init__(self):
        self.points, self.tris, self.extra, self.count = [], [], [], 0

    def add(self, points, tris, extra):
        self.points.append(np.asarray(points, np.float32))
        self.tris.append(np.asarray(tris, np.uint32) + self.count)
        self.extra.append(np.asarray(extra, np.float32))
        self.count += len(points)

    def save(self, name):
        points = np.concatenate(self.points)
        extra = np.concatenate(self.extra).astype(np.float32)
        tris = np.concatenate(self.tris).astype(np.uint32)
        # Faces that lie look up.
        a, b, c = points[tris[:, 0]], points[tris[:, 1]], points[tris[:, 2]]
        n = np.cross(b - a, c - a)
        under = n[:, 1] < -1e-6 * np.abs(n).max(1).clip(1e-9)
        tris[under] = tris[under][:, ::-1]
        # A square of the city at a time, so that the renderer can leave out what is behind.
        middle = points[tris].mean(1)
        across, down = W // 300, H // 300
        tile = np.floor((middle[:, 0] + HALF_W) / 300).clip(0, across - 1) + across * np.floor((middle[:, 2] + HALF_H) / 300).clip(0, down - 1)
        order = np.argsort(tile, kind="stable")
        tris, tile = tris[order], tile[order].astype(int)
        groups = [[int(np.searchsorted(tile, t)) * 3, int((tile == t).sum()) * 3] for t in range(across * down)]
        pack.save(OUT / f"{name}.bin.gz", dict(at=(points.astype(np.float32), dict(grain=FINE)), tag=extra.astype(np.float32), faces=tris.astype(np.uint32)))
        return dict(points=len(points), index=int(tris.size), width=extra.shape[1], groups=groups)


def write(name, array):
    (OUT / f"{name}.bin.gz").write_bytes(gzip.compress(np.ascontiguousarray(array).tobytes(), 9, mtime=0))


def save_walls(walls):
    """Where one wall ends the next begins: from point to point there is little to tell. Nothing is rounded here, for on the
    last bit hangs how many windows and shops a front gets, and with one of them all that are drawn by lot after it."""
    w = np.array(walls, np.float32)
    pack.save(OUT / "walls.bin.gz", dict(block=w[:, 0].astype(np.uint32), line=w[:, 1:5].reshape(-1, 2), high=w[:, 5:7], kind=w[:, 7].astype(np.uint8)))


def seen(high, base, kind):
    """Whether so much of a wall stands out over what is before it that it is drawn."""
    return high - base > (0.6 if kind == 0 else 1.2)


def close_fronts(sides, high, most=1.0):
    """Beside a front the look outwards may end in the house next door. Hidden bits shorter than `most` metres next to a
    street front become part of it, or one could see through the corner. sides: a ring of [from, to, base, kind] by steps."""
    # The ends of a side that is a front otherwise.
    for a, b, base, kind in sides:
        few = min(int(most / (math.dist(a, b) / len(base))), len(base) - 1)
        for order in (range(len(base)), range(len(base) - 1, -1, -1)):
            order = list(order)
            at = next((k for k, i in enumerate(order) if seen(high, base[i], kind[i])), None)
            if at and at <= few and kind[order[at]] == 0:
                for i in order[:at]:
                    base[i], kind[i] = base[order[at]], 0
    # Whole short sides between others.
    steps = [(s, i, math.dist(s[0], s[1]) / len(s[2])) for s in sides for i in range(len(s[2]))]
    n = len(steps)
    shown = [seen(high, s[2][i], s[3][i]) for s, i, _ in steps]
    front = [ok and s[3][i] == 0 for ok, (s, i, _) in zip(shown, steps)]
    if not any(front):
        return
    first = front.index(True)
    k = 1
    while k < n:
        at = (first + k) % n
        if shown[at]:
            k += 1
            continue
        run = 0
        while k + run < n and not shown[(first + k + run) % n]:
            run += 1
        gap = [(first + k + j) % n for j in range(run)]
        beside = next((q for q in ((gap[0] - 1) % n, (gap[-1] + 1) % n) if front[q]), None)
        if beside is not None and sum(steps[g][2] for g in gap) < most:
            s, i, _ = steps[beside]
            for g in gap:
                steps[g][0][2][steps[g][1]], steps[g][0][3][steps[g][1]] = s[2][i], 0
        k += run


def seams(walls):
    """Outlines of neighbours miss each other by some centimetres. Where a wall ends because the house next door hides
    what follows, a narrow strip runs on into that house, a little inwards so that it stays behind a flush front."""
    w = np.array(walls)
    ends = np.concatenate([w[:, 1:3], w[:, 3:5]])
    owner = np.tile(np.arange(len(w)), 2)
    pairs = cKDTree(ends).query_pairs(0.6, output_type="ndarray")
    gap = np.linalg.norm(ends[pairs[:, 0]] - ends[pairs[:, 1]], axis=1)
    a, b = owner[pairs[:, 0]], owner[pairs[:, 1]]
    own, other = (w[a, 0] == w[b, 0]) & (gap < 0.03), (w[a, 0] != w[b, 0]) & (gap > 0.015)
    joined, close = np.zeros(len(ends), bool), np.zeros(len(ends), bool)
    joined[pairs[own].ravel()] = True
    close[pairs[other].ravel()] = True
    out = []
    for e in np.nonzero(close & ~joined)[0]:
        n, x0, z0, x1, z1, low, high, kind = walls[owner[e]]
        long = math.dist((x0, z0), (x1, z1))
        dx, dz = (x1 - x0) / long, (z1 - z0) / long
        p, s = (np.array([x0, z0]), -1) if e < len(w) else (np.array([x1, z1]), 1)
        q = p + np.array([dx, dz]) * s * 0.2 - np.array([dz, -dx]) * 0.05
        out.append([n, *(q if s < 0 else p), *(p if s < 0 else q), low, high, kind or 1])
    return out


def earth(air, pix):
    """Bare ground as seen from the air: bright and more red than blue. Cells of two metres, then rounded off."""
    n = 2 * pix
    mean = air.reshape(H // 2, n, W // 2, n, 3).mean((1, 3))
    bare = ndimage.median_filter((mean.mean(2) > 104) & (mean[..., 0] > mean[..., 2] * 1.1), 3)
    strips = []
    for r, row in enumerate(bare):
        edge = np.flatnonzero(np.diff(np.r_[0, row.astype(int), 0]))
        strips += [box(a * 2 - HALF_W, r * 2 - HALF_H, b * 2 - HALF_W, r * 2 + 2 - HALF_H) for a, b in edge.reshape(-1, 2)]
    return unary_union(strips).buffer(1.5, quad_segs=3).buffer(-2.4, quad_segs=3).buffer(1.2, quad_segs=3).simplify(0.4)


# ---------------------------------------------------------------- the parts together

SURFACE = dict(asphalt=0, dive=0, sett=1, slab=2, stone=3, grass=4, sand=5, water=6, kerb=7, walk=8, square=10, earth=11, turf=4, soil=14, bank=14, track=13, bare=5, paved=12, isle=15, court=16, stairs=2, terrace=4, flags=17)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    WORK.mkdir(parents=True, exist_ok=True)
    land = terrain()
    row, col = np.indices(land.shape)
    land = mayor.levelled(land, (col * 5.0 - HALF_W, row * 5.0 - HALF_H))
    land = viaduct.terraced(land, col * 5.0 - HALF_W, row * 5.0 - HALF_H)
    land = alcala.terraced(land, col * 5.0 - HALF_W, row * 5.0 - HALF_H)
    land = lealtad.terraced(land, col * 5.0 - HALF_W, row * 5.0 - HALF_H)
    land = armeria.terraced(land, col * 5.0 - HALF_W, row * 5.0 - HALF_H)
    land = debod.terraced(land, col * 5.0 - HALF_W, row * 5.0 - HALF_H)
    land, beyond = sabatini.terraced(land, col * 5.0 - HALF_W, row * 5.0 - HALF_H)
    land = colon.terraced(land, col * 5.0 - HALF_W, row * 5.0 - HALF_H)
    # The slope the Jardín Botánico and the Retiro lie on, before their terraces and the great pond are cut into it.
    streets, slope = Map(), Ground(land)
    land = botanico.terraced(land, col * 5.0 - HALF_W, row * 5.0 - HALF_H, streets)
    land = retiro.terraced(land, col * 5.0 - HALF_W, row * 5.0 - HALF_H, streets)
    ground = Ground(land)
    # Not rounded, as little as the walls are.
    pack.save(OUT / "terrain.bin.gz", dict(high=land.astype(np.float32).ravel()))
    say("terrain", land.shape, land.min(), land.max())

    # Buildings: parts of the same storeys in one plot belong together.
    parts, info = cadastre()
    groups = defaultdict(list)
    for plot, floors, faces in parts.values():
        groups[plot, floors].extend(faces)
    marks = json.loads((RAW.parent / "landmarks.json").read_text())
    skip = [l for l in marks if "house" not in l]
    gone = [Point(l["x"], l["z"]).buffer(l["r"]) if "r" in l else Polygon(l["ring"]) for l in skip]
    blocks = []
    for (plot, floors), faces in groups.items():
        for shape in polygons(shapely.simplify(unary_union(faces).buffer(0.02), 0.12)):
            if shape.area < 4 or not shape.intersects(AREA):
                continue
            c = shape.representative_point()
            if any(g.contains(c) for g, l in zip(gone, skip) if not l.get("cut")):
                continue
            left = unary_union([g for g, l in zip(gone, skip) if l.get("cut") and g.intersects(shape)])
            if left.is_empty:
                blocks.append([plot, floors, shape])
            else:  # A model takes the place of part of the house: thin leftovers go too.
                blocks += [[plot, floors, p] for p in polygons(shape.difference(left)) if not p.buffer(-1.6).is_empty]
    # Houses drawn by hand: they take the place of all parts the cadastre has in that plot.
    own = []
    for name in dict.fromkeys(l["house"] for l in marks if "house" in l):
        spot = Point(next(k[1:] for k in KNOWN if k[0] == name))
        plot = min(blocks, key=lambda b: b[2].distance(spot))[0]
        # In a plot with several houses only the one that is drawn goes.
        whole = unary_union([Polygon(l["ring"]) for l in marks if l.get("house") == name])
        blocks = [b for b in blocks if b[0] != plot or name in ALONE and b[2].intersection(whole).area < 4]
        higher = Polygon()
        for l in sorted((l for l in marks if l.get("house") == name), key=lambda l: -l["high"]):
            for shape in polygons(Polygon(l["ring"], l.get("holes", [])).difference(higher)):
                if shape.area > 1:
                    own.append((l, [plot, max(2, round(l["high"] / 3.6)), shape]))
            higher = higher.union(Polygon(l["ring"], l.get("holes", [])).buffer(0.01))
    # Counted before anything is taken away: by its number a house gets its looks.
    plots = sorted({b[0] for b in blocks + [b for _, b in own]})
    blocks, drawn = mayor.drawn([b for b in blocks if b[2].distance(Point(*gines.STALLED)) > 0.1])
    drawn |= {len(blocks) + i: l for i, (l, _) in enumerate(own)}
    blocks += [b for _, b in own]
    index = {p: i for i, p in enumerate(plots)}
    say("parts", len(parts), "blocks", len(blocks), "plots", len(plots))

    known = {}
    assert len(KNOWN) < FIRST_PART
    for k, (name, x, z) in [*enumerate(KNOWN), *((next(i for i, one in enumerate(KNOWN) if one[0] == name), (name, x, z)) for name, x, z in ALSO)]:
        here = {b[0] for b in blocks if b[2].distance(Point(x, z)) < 1} or {min(blocks, key=lambda b: b[2].distance(Point(x, z)))[0]}
        # The low wings of the palace are of its own plot: that keeps the looks of the palace. What is left of the block about the Equitativa keeps those of an ordinary house.
        known.update({plot: k + 1 for plot in here if name not in ("armeria", "equitativa")})
        say("known", name, [(p, round(sum(b[2].area for b in blocks if b[0] == p)), max(b[1] for b in blocks if b[0] == p)) for p in here])

    def tall(plot, floors, n):
        if n in drawn:
            low = drawn[n].get("low", 5)
            return drawn[n]["high"], low, (drawn[n]["high"] - low) / max(floors - 1, 1)
        name = KNOWN[known[plot] - 1][0] if plot in known else ""
        if name in STOREYS:
            high = STOREYS[name][min(floors, len(STOREYS[name])) - 1]
            return high, min(high, 5), max((high - 5) / max(floors - 1, 1), 1)
        year, use = info.get(plot, (1900, ""))
        low, up = (4.6, 3.45) if year < 1960 else (4.2, 3.05)
        if "office" in use or "public" in use:
            up += 0.25
        high = low + (floors - 1) * up if floors > 1 else (4.4 if year < 1960 else 3.6)
        spot = blocks[n][2].representative_point()
        return mayor.lowered(blocks[n][2], float(ground.at([spot.x], [spot.y])[0]) + KERB, high), low, up

    # Which block stands where, a quarter of a metre a cell.
    RES = 4
    ids = Image.new("I", (W * RES, H * RES), 0)
    pen = ImageDraw.Draw(ids)
    for n in sorted(range(len(blocks)), key=lambda n: drawn[n]["high"] / 3.6 if n in drawn else blocks[n][1]):
        shape = blocks[n][2]
        to = lambda r: [((x + HALF_W) * RES - .5, (z + HALF_H) * RES - .5) for x, z in r.coords]
        if shape.interiors:
            left, top, right, low = shape.bounds
            ox, oz = int((left + HALF_W) * RES) - 2, int((top + HALF_H) * RES) - 2
            size = (int((right - left) * RES) + 6, int((low - top) * RES) + 6)
            mask = Image.new("L", size, 0)
            m = ImageDraw.Draw(mask)
            m.polygon([(x - ox, y - oz) for x, y in to(shape.exterior)], fill=255)
            for hole in shape.interiors:
                m.polygon([(x - ox, y - oz) for x, y in to(hole)], fill=0)
            ids.paste(n + 1, (ox, oz), mask)
        else:
            pen.polygon(to(shape.exterior), fill=n + 1)
    ids = np.array(ids)
    free, _ = ndimage.label(ids[::2, ::2] == 0)
    sizes = np.bincount(free.ravel())
    sizes[0] = 0
    # Squares closed in by arches count as street: wherever several points of a named street lie.
    met = np.zeros(len(sizes), int)
    for w in streets.ways.values():
        t = w.get("tags", {})
        if t.get("name") and t.get("highway") in ("pedestrian", "residential", "living_street", "tertiary", "secondary", "primary") and t.get("area") != "yes":
            for x, z in {tuple(q) for q in streets.line(w)}:
                r, c = int((z + HALF_H) * RES) // 2, int((x + HALF_W) * RES) // 2
                if 0 <= r < free.shape[0] and 0 <= c < free.shape[1]:
                    met[free[r, c]] += 1
    met[0] = 0
    open_air = (free == sizes.argmax()) | ((met >= 4) & (sizes > 400))[free]
    say("street share", open_air.mean())

    # Outer walls: what is seen above the neighbour, street sides apart from courtyards.
    heights = np.array([0.0] + [tall(p, f, n)[0] for n, (p, f, _) in enumerate(blocks)])
    walls = []
    feet = {}
    for n, (plot, floors, shape) in enumerate(blocks):
        high = heights[n + 1]
        street = []
        for k, r in enumerate([shape.exterior, *shape.interiors]):
            pts = np.array(shapely.simplify(r, 0.12).coords)
            if r.is_ccw != (k == 0):
                pts = pts[::-1]
            # Starting with the longest wall, every short step has a wall before it.
            first = int(np.argmax(np.hypot(*np.diff(pts, axis=0).T)))
            pts = np.vstack([pts[first:-1], pts[:first + 1]])
            sides = []
            for a, b in zip(pts[:-1], pts[1:]):
                length = math.dist(a, b)
                if length < 0.02:
                    continue
                along = (b - a) / length
                out = np.array([along[1], -along[0]])
                steps = max(1, round(length / 0.8))
                t = (np.arange(steps) + 0.5) / steps
                p = a + (b - a) * t[:, None] + out * 0.55
                col = ((p[:, 0] + HALF_W) * RES).astype(int).clip(0, W * RES - 1)
                row = ((p[:, 1] + HALF_H) * RES).astype(int).clip(0, H * RES - 1)
                other = ids[row, col]
                base = np.where(other == n + 1, 1e3, heights[other])
                kind = np.where(other > 0, 2, np.where(open_air[row // 2, col // 2], 0, 1))
                # A short step in the wall looks into its own corner: it belongs to the wall before it.
                if length < 0.9 and base[0] > 900 and sides:
                    base, kind = np.full(steps, sides[-1][2][-1]), np.full(steps, sides[-1][3][-1])
                sides.append([a, b, base.astype(float), kind])
            close_fronts(sides, high)
            for a, b, base, kind in sides:
                steps, start = len(base), 0
                for i in range(1, steps + 1):
                    if i == steps or abs(base[i] - base[start]) > 0.4 or kind[i] != kind[start]:
                        if seen(high, base[start], kind[start]):
                            p0, p1 = a + (b - a) * (start / steps), a + (b - a) * (i / steps)
                            walls.append([n, *p0, *p1, base[start], high, kind[start]])
                            if kind[start] == 0:
                                street += [p0, p1]
                        start = i
        probe = np.array(street) if street else np.array(shape.exterior.coords)
        feet.setdefault(plot, []).append(ground.at(probe[:, 0], probe[:, 1]))
    foot = {p: float(np.concatenate(v).max()) + KERB for p, v in feet.items()}
    strips = seams(walls)
    walls += strips
    say("walls", len(walls), "strips", len(strips), {k: sum(w[7] == k for w in walls) for k in (0, 1, 2)})

    # Roof colours and the roof picture, from the air.
    PIX = 2
    sky = Image.new("RGB", (W * PIX, H * PIX))
    for path in RAW.glob("pnoa_*.jpg"):
        _, x, y = path.stem.split("_")
        tile = Image.open(path).resize((300 * PIX, 300 * PIX), Image.LANCZOS)
        sky.paste(tile, ((int(x) - X0) * PIX, (Y1 - int(y) - 300) * PIX))
    keep(sky, OUT, "air")
    air = np.asarray(sky).astype(np.float32)

    ways = roads(streets)
    grand = unary_union([LineString([streets.at[n] for n in w["nodes"]]) for w in ways
                         if w["name"] in ("Gran Vía", "Calle de Alcalá", "Paseo del Prado", "Paseo de Recoletos", "Plaza de Cibeles", "Calle Mayor", "Calle de Serrano")
                         or w["name"].startswith("Plaza de Cánovas")]).buffer(32)

    table = np.zeros((len(blocks), 12), np.float32)
    roof = Mesh()
    for n, (plot, floors, shape) in enumerate(blocks):
        year, use = info.get(plot, (1900, ""))
        high, low, up = tall(plot, floors, n)
        x, z = shape.representative_point().coords[0]
        inner = shape.buffer(-1.0)
        spot = np.array([p.coords[0] for q in polygons(inner)[:3] for p in [q.representative_point(), q.centroid]] or [(x, z)])
        c = ((spot[:, 0] + HALF_W) * PIX).astype(int).clip(3, W * PIX - 4)
        r = ((spot[:, 1] + HALF_H) * PIX).astype(int).clip(3, H * PIX - 4)
        colour = np.median(np.concatenate([air[b - 3:b + 4, a - 3:a + 4].reshape(-1, 3) for a, b in zip(c, r)]), 0)
        tiled = n not in drawn and colour[0] > colour[2] * 1.28 and shape.area > 25 and floors < 9
        kind = 0 if "residential" in use else 1 if "office" in use else 2 if "retail" in use else 3
        flags = (1 if grand.intersects(shape) else 0) + (2 if n in drawn and drawn[n]["part"] in ("mayor", "panaderia") else 0) + (4 if tiled else 0) + 8 * (FIRST_PART + PARTS.index(drawn[n]["part"]) if n in drawn else known.get(plot, 0))
        y = drawn[n]["foot"] if "foot" in drawn.get(n, {}) else foot[plot]
        table[n] = [index[plot], floors, year, kind, flags, y, high, low, up, *(colour / 255)]
        if drawn.get(n, {}).get("bare"):
            continue
        top = y + high + (0.35 if tiled else 0)
        inside = [q for q in polygons(shape.buffer(-2.6, join_style=2)) if q.area > 3] if tiled else []
        skirt = shape.buffer(0.35, join_style=2) if tiled else shape
        ridge = unary_union(inside) if inside else None
        for q in polygons(skirt.difference(ridge)) if ridge else polygons(skirt):
            p, t = triangulate(q)
            lift = np.zeros(len(p))
            if ridge is not None:
                lift = np.where(shapely.distance(ridge, shapely.points(p)) < 0.05, 1.05, 0.0)
            roof.add(np.column_stack([p[:, 0], top + lift, p[:, 1]]), t, np.full((len(p), 1), n))
        for q in inside:
            p, t = triangulate(q)
            roof.add(np.column_stack([p[:, 0], np.full(len(p), top + 1.05), p[:, 1]]), t, np.full((len(p), 1), n))
    write("blocks", table)
    save_walls(caixa.blind(walls))
    meta = dict(blocks=len(blocks), walls=len(walls), roof=roof.save("roof"))
    say("roof", meta["roof"]["index"] // 3)

    # The ground.
    say('blocks written')
    solid = unary_union([b[2] for b in blocks] + [g for g, l in zip(gone, skip) if l.get("solid", True)]).buffer(0)
    gates = passages(streets, solid)
    solid = solid.difference(unary_union([LineString([g[:2], g[2:4]]).buffer(g[4] / 2, cap_style=3) for g in gates])).buffer(0)
    # Round the Plaza Mayor one walks under the houses.
    gates, arches = mayor.ways(gates)
    solid = solid.difference(unary_union([mayor.WALK] + [mayor.opening(*a) for a in arches])).buffer(0)
    # CaixaForum stands on three rooms and a stair, one goes in between them.
    solid = solid.difference(caixa.open_()).buffer(0)
    say("passages", len(gates), "into the Plaza Mayor", len(arches))
    line = lambda w: LineString([streets.at[n] for n in w["nodes"]])
    cibeles.shifting(streets, ways)
    prado.shifting(streets, ways)
    bays(ways, streets, solid)
    say("bays", sum(1 for w in ways if w["parking"]))
    carriage = unary_union([line(w).buffer(w["width"] / 2, cap_style=2 if len(w["nodes"]) > 1 else 1, join_style=1) for w in ways if not w["flush"]]
                           + [Point(streets.at[n]).buffer(w["width"] / 2 - .2) for w in ways if not w["flush"] for n in (w["nodes"][0], w["nodes"][-1])])
    for relation in streets.areas(lambda t: t.get("area:highway") in ("primary", "secondary", "tertiary", "residential")):
        carriage = carriage.union(relation[0])
    carriage = carriage.buffer(4.5, quad_segs=5).buffer(-4.5, quad_segs=5).buffer(-0.6, join_style=2).buffer(0.6, join_style=2)
    carriage = carriage.difference(solid.buffer(1.7, join_style=2)).buffer(-0.8, quad_segs=3).buffer(0.8, quad_segs=3)
    carriage = shapely.simplify(descalzas.asphalt(carriage).intersection(AREA), 0.06)
    carriage = unary_union([p for p in polygons(carriage) if p.area > 30]).buffer(0)
    carriage = unary_union([Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area > 7]) for p in polygons(carriage)])
    # On the south side of the Plaza de España the road goes down between walls.
    spain = espana.laid(streets)
    carriage = carriage.difference(box(-895, -560, espana.START, -455)).difference(espana.COVER).union(espana.DIVES).buffer(0)
    espana.turning(streets, ways)
    spain.bank = spain.bank.difference(espana.DIVES)
    carriage = francisco.asphalt(streets, prado.asphalt(streets, alcala.asphalt(streets, cason.asphalt(carriage).difference(cibeles.KERBED).difference(colon.laid().oval.buffer(0.4)).difference(colon.laid().ground.buffer(0.4)).buffer(0))))
    carriage = viaduct.asphalt(carriage, ways, line)
    neptune, loyal = prado.laid(streets), lealtad.laid(streets)
    gate = alcala.laid(streets)
    shared = unary_union([line(w).buffer(w["width"] / 2, cap_style=2) for w in ways if w["flush"]]).difference(solid.buffer(0.9)).difference(carriage.buffer(0.3)).difference(loyal.ground)
    say('carriage')
    green = lambda t: t.get("landuse") in ("grass", "flowerbed", "meadow", "forest") or t.get("leisure") == "garden" and t.get("access") != "private" or t.get("natural") in ("scrub", "shrubbery")
    lawn = unary_union([p for p, t in streets.areas(green)])
    park = unary_union([p for p, t in streets.areas(lambda t: t.get("leisure") == "park")] + parks())
    water = unary_union([p for p, t in streets.areas(lambda t: t.get("natural") == "water" or t.get("amenity") == "fountain")]).difference(oriente.GROUND).union(oriente.WATER).difference(unary_union([Point(*at).buffer(12) for at in (espana.CLOUD, espana.SHELL)])).difference(unary_union([cibeles.BASIN, alcala.YARD, prado.BASIN, Point(*cruz.ORFEO).buffer(4)]))
    plaza = unary_union([p for p, t in streets.areas(lambda t: t.get("highway") == "pedestrian" or t.get("place") == "square")]
                        + [line(dict(nodes=[n for n in w["nodes"] if n in streets.at])).buffer(5) for w in streets.ways.values()
                           if w.get("tags", {}).get("highway") == "pedestrian" and w.get("tags", {}).get("area") != "yes" and w.get("tags", {}).get("layer", "0") in ("0", "1") and len([n for n in w["nodes"] if n in streets.at]) > 1])
    plaza = unary_union([plaza, mayor.SQUARE.buffer(mayor.DEEP, join_style=2)])
    # In the great parks one walks on earth where the picture from the air shows it and on the paths, and on green elsewhere.
    great = unary_union([p for p in polygons(park) if p.area > 40000]).intersection(AREA)
    walks = unary_union([LineString(streets.line(w)).buffer(1.9) for w in streets.ways.values() if w.get("tags", {}).get("highway") in ("footway", "path", "pedestrian", "cycleway", "steps", "track", "service") and len(streets.line(w)) > 1])
    # Where the street map has all lawns of the Retiro these are all.
    lawn = unary_union([lawn, great.difference(retiro.zone(streets)).difference(earth(air, PIX)).difference(walks)])
    plaza = plaza.difference(unary_union([p for p in polygons(park) if p.area > 40000]))
    # The Plaza de Oriente is laid as it was measured.
    shared, plaza = shared.difference(oriente.GROUND), plaza.difference(oriente.GROUND)
    lawn, park = lawn.difference(oriente.GROUND).union(oriente.LAWNS).union(oriente.WOODS).union(oriente.GREENS), park.difference(oriente.GROUND).union(oriente.SAND)
    # So is the Plaza de España.
    water, shared, plaza, park = (shape.difference(spain.ground) for shape in (water, shared, plaza, park))
    lawn = lawn.difference(spain.ground)
    # And the Plaza de Cibeles.
    plaza, lawn, bank = plaza.union(cibeles.SLABS), lawn.difference(cibeles.BASIN.union(cibeles.SOIL)).union(cibeles.GREEN), spain.bank.union(cibeles.SOIL)
    # And the Plaza de la Independencia with the square behind the railing of the Retiro.
    lawn = lawn.difference(unary_union([gate.isle, gate.soil, alcala.CLEAR, gate.paved])).union(gate.half.buffer(-0.35)).union(alcala.MOWED)
    bank, plaza, park = bank.union(gate.soil), plaza.union(gate.median).union(gate.half), park.union(alcala.CLEAR)
    # And the islands about Neptuno.
    lawn, bank, plaza = lawn.difference(neptune.islands).union(neptune.lawn), bank.union(neptune.soil), plaza.difference(neptune.islands)
    # And the garden of the memorial.
    lawn, bank, plaza, park = lawn.difference(loyal.ground).union(loyal.lawn), bank.union(loyal.soil), plaza.difference(loyal.ground).union(loyal.slabs), park.difference(loyal.ground.union(lealtad.TERRACE)).union(loyal.sand)
    # And the great court of the palace with the square before the cathedral.
    arms = armeria.laid()
    lawn, bank, plaza, shared, park = lawn.difference(arms.ground).union(arms.lawn), bank.union(arms.beds), plaza.difference(arms.ground), shared.difference(arms.ground), park.difference(arms.ground)
    # And the hill of the Templo de Debod.
    hill = debod.laid()
    lawn, plaza, shared, park = lawn.difference(hill.ground), plaza.difference(hill.ground).union(hill.slabs), shared.difference(hill.ground), park.difference(hill.ground).union(hill.sand)
    water = water.difference(hill.causeway.union(hill.terrace))
    # And the gardens below the palace, with its court and its terrace.
    kings = sabatini.laid()
    lawn, bank, plaza, shared, park = lawn.difference(kings.ground), bank.union(kings.soil), plaza.difference(kings.ground).union(kings.slabs), shared.difference(kings.ground), park.difference(kings.ground).union(kings.sand)
    # And the square before the Congreso, all slabs but for the bed of its hedge.
    deputies = cortes.laid()
    lawn, bank, plaza, shared, park = lawn.difference(deputies.ground), bank.union(deputies.soil), plaza.union(deputies.ground.difference(deputies.soil)), shared.difference(deputies.ground), park.difference(deputies.ground)
    # And the garden of the Bolsa, the terrace of San Francisco and the round bed before it.
    church = francisco.laid(streets)
    lawn, bank, plaza = lawn.union(bolsa.laid().garden), bank.union(church.soil), plaza.union(church.terrace).union(church.bed.difference(church.soil)).union(church.island)
    # And the oval pool of Colón with the gardens behind their wall of water, and the bed of flowers among the setts of the Plaza de la Villa.
    gardens, old = colon.laid(), villa.laid()
    taken = unary_union([gardens.gardens, gardens.ground, gardens.oval])
    water, lawn, bank = water.difference(taken).union(gardens.water), lawn.difference(taken).union(gardens.lawns).difference(old.square), bank.difference(taken).union(old.soil)
    plaza, shared = plaza.difference(taken).union(gardens.walks).union(gardens.oval).difference(old.setts).union(old.bed), shared.difference(taken).difference(old.square).union(old.setts)
    park = park.difference(gardens.oval).union(gardens.gardens)
    # And the forecourt of the Encarnación behind its railing, its steps and the walk of pebbles down to the street.
    nuns = encarnacion.laid()
    plaza, shared = plaza.difference(nuns.court).difference(nuns.walk).union(nuns.steps), shared.union(nuns.court).union(nuns.walk)
    lawn = lawn.difference(unary_union([nuns.court, nuns.walk, nuns.steps]))
    # And the forecourt of the Salesas, walk and steps between beds, and the strip of garden before the Hospicio.
    queen, poor = salesas.laid(), hospicio.laid()
    plaza, lawn = plaza.difference(queen.beds).difference(poor.beds).union(queen.paved).union(poor.paved), lawn.difference(queen.yard).difference(poor.strip).union(queen.beds).union(poor.beds)
    shared, bank, park = (shape.difference(queen.yard).difference(poor.strip) for shape in (shared, bank, park))
    # And the bed with its rim before the Descalzas Reales, the kitchen garden among its houses.
    nuns = descalzas.laid()
    taken = nuns.garden.union(nuns.isle)
    bank, lawn, park = bank.difference(taken).union(nuns.beds), lawn.difference(taken).union(nuns.garden.difference(nuns.beds).difference(nuns.paths)).union(nuns.bed), park.difference(taken).union(nuns.paths)
    plaza, shared = plaza.difference(nuns.isle).union(nuns.isle.difference(nuns.bed)), shared.difference(taken)
    # And the garden of the Thyssen beside its palace.
    garden, paved, grass = thyssen.laid()
    bank, park, shared = (shape.difference(garden) for shape in (bank, park, shared))
    plaza, lawn = plaza.difference(garden).union(paved), lawn.difference(garden).union(grass)
    # And the garden of the Senate, the terrace of its round hall behind it.
    garden, paved, grass, terrace = senado.laid()
    bank, park, shared = (shape.difference(garden).difference(terrace) for shape in (bank, park, shared))
    plaza, lawn = plaza.difference(garden).union(paved).union(terrace), lawn.difference(garden).difference(terrace).union(grass)
    # And the garden of the Academia before its porch, setts on the way there from the gate.
    garden, paved, grass = academia.laid()
    bank, park, plaza = (shape.difference(garden) for shape in (bank, park, plaza))
    shared, lawn = shared.difference(garden).union(paved), lawn.difference(garden).union(grass)
    # And the garden of San Manuel y San Benito, slabs before its two porches; the garden of the Palacio de Salamanca, its lawn within a drive of setts.
    garden, paved, grass = manuel.laid()
    bank, park, shared = (shape.difference(garden) for shape in (bank, park, shared))
    plaza, lawn = plaza.difference(garden).union(paved), lawn.difference(garden).union(grass)
    garden, paved, grass = salamanca.laid()
    bank, park, plaza = (shape.difference(garden) for shape in (bank, park, plaza))
    shared, lawn = shared.difference(garden).union(paved), lawn.difference(garden).union(grass)
    # The slabs of the square go on under CaixaForum.
    plaza = plaza.union(caixa.open_())
    # Under the arches of the Viaducto de Segovia lies the valley.
    lawn, bank = lawn.union(viaduct.LAWN).difference(viaduct.EARTH), bank.union(viaduct.EARTH)
    # And the Jardín Botánico: walks of sand between turf and beds.
    green = botanico.laid(streets)
    lawn, bank, plaza, shared, park, water = (shape.difference(green.ground) for shape in (lawn, bank, plaza, shared, park, water))
    lawn, bank, plaza, park, water = lawn.union(unary_union(green.turf)), bank.union(green.soil), plaza.union(green.slabs).union(botanico.gate(streets)), park.union(green.sand), water.union(green.pools)
    # And the west side of the Retiro: the walk of the statues, the great pond with the ground beyond the edge about it, the Parterre.
    kingly = retiro.laid(streets)
    lawn, bank, plaza, shared, park, water = (shape.difference(kingly.ground) for shape in (lawn, bank, plaza, shared, park, water))
    lawn, bank, plaza, park, water = lawn.union(kingly.turf), bank.union(kingly.soil), plaza.union(kingly.slabs), park.union(kingly.sand), water.union(kingly.water)
    own = botanico.levels(streets, slope.at) + retiro.levels(streets, slope.at, joined(slope.at, BASE)) + viaduct.levels() + debod.levels() + sabatini.levels(Ground(beyond).at) + colon.levels(ground.at) + encarnacion.levels(ground.at) + salesas.levels(ground.at) + senado.levels()
    rest = AREA.union(retiro.BEYOND).difference(shapely.simplify(solid.buffer(-0.5, join_style=2), 0.2))
    layers = {}
    layers["asphalt"], layers["dive"] = carriage.difference(espana.DIVES), espana.DIVES
    rest = rest.difference(carriage)
    edge = carriage.buffer(0.28, join_style=2).difference(carriage).difference(viaduct.JOINTS)
    layers["kerb"] = edge.intersection(rest)
    rest = rest.difference(edge)
    curved = bank.intersection(unary_union([gate.soil, neptune.soil, loyal.soil, church.soil]))
    for name, shape in (("flags", arms.flags), ("bank", curved), ("isle", gate.isle), ("court", alcala.COURT), ("stairs", alcala.STAIRS), ("terrace", alcala.TERRACE), ("track", gate.cycles), ("water", water), ("sett", shared), ("grass", lawn), ("square", oriente.SQUARE), ("earth", oriente.EARTH), ("turf", spain.turf), ("soil", spain.soil), ("bank", bank), ("track", spain.track), ("bare", spain.sand), ("paved", spain.ground), ("slab", plaza), ("sand", park)):
        # The beds about the Puerta de Alcalá are drawn in bows, and one walks right beside them.
        shape = shapely.simplify(shape, 0.03 if shape is curved or name == "isle" else 0.15).buffer(0)
        layers[name] = unary_union([layers.get(name, Polygon()), shape.intersection(rest)]).buffer(0)
        rest = rest.difference(shape)
    layers["walk"] = rest
    say('layers')
    floor = Mesh()
    tiles = [box(-HALF_W + i * 100, -HALF_H + j * 100, -HALF_W + i * 100 + 100, -HALF_H + j * 100 + 100) for i in range((W // 2 + int(retiro.BEYOND.bounds[2])) // 100) for j in range(H // 100)]
    for name, shape in layers.items():
        before = sum(len(t) for t in floor.tris)
        # What lies at a height of its own is cut out first, each with its height.
        faces, heights = polygons(shape), {}
        for region, high in own:
            cut = [k for k, face in enumerate(faces) if face.intersects(region) and k not in heights]
            for k in cut:
                inside_, outside = polygons(shapely.intersection(faces[k], region)), polygons(shapely.difference(faces[k], region))
                heights.update({len(faces) + n: high for n in range(len(inside_))})
                faces += inside_ + outside
            for k in cut:
                faces[k] = Polygon()
        tree = shapely.STRtree(faces)
        for big in tiles:
            near = tree.query(big)
            if not len(near):
                continue
            pieces = [(q, heights.get(k)) for k in near for q in polygons(shapely.intersection(faces[k], big))]
            left, top = big.bounds[:2]
            for i in range(4):
                for j in range(4):
                    cell = box(left + i * 25, top + j * 25, left + i * 25 + 25, top + j * 25 + 25)
                    for q, high in ((r, high) for piece, high in pieces for q in polygons(shapely.intersection(piece, cell)) for r in ([r for s in alcala.strips(q) for r in polygons(s)] if name == "stairs" else [q])):
                        if q.area < 0.02:
                            continue
                        p, t = triangulate(q)
                        if not len(t):
                            continue
                        p, t = subdivide(p, t, 3 if name == "dive" else 15)
                        y = (high or ground.at)(p[:, 0], p[:, 1]) + (0 if name == "asphalt" else KERB + dict(water=0.25, turf=espana.LIFT, soil=espana.LIFT).get(name, 0))
                        kind = SURFACE[name]
                        if name == "dive":
                            y = espana.dive(ground, p[:, 0], p[:, 1])
                        if name in ("court", "stairs", "terrace"):
                            y = alcala.level(name, ground, p[:, 0], p[:, 1]) + KERB
                        floor.add(np.column_stack([p[:, 0], y, p[:, 1]]), t, np.full((len(p), 1), kind))
        say(name, sum(len(t) for t in floor.tris) - before)
    # The upright face of the kerb.
    for p in polygons(carriage):
        p = shapely.geometry.polygon.orient(p)
        for r in [p.exterior, *p.interiors]:
            pts = np.array(shapely.segmentize(r, 9).coords)
            y, seam = viaduct.level(ground)(pts[:, 0], pts[:, 1]), viaduct.cut(pts[:, 0], pts[:, 1])
            m = len(pts)
            v = np.concatenate([np.column_stack([pts[:, 0], y - 0.05, pts[:, 1]]), np.column_stack([pts[:, 0], y + KERB, pts[:, 1]])])
            i = np.flatnonzero(~(seam[:-1] & seam[1:]))
            t = np.concatenate([np.column_stack([i, i + 1, i + m]), np.column_stack([i + 1, i + m + 1, i + m])])
            floor.add(v, t, np.full((len(v), 1), 9))
    meta["ground"] = floor.save("ground")
    say("ground", meta["ground"]["index"] // 3)

    # Distances: to the kerb (road inside) and to the nearest wall, for dirt, wear and for keeping riders out of houses.
    def raster(shape, res=1):
        im = Image.new("L", (W * res, H * res), 0)
        d = ImageDraw.Draw(im)
        # The largest first: what stands in the yard of another comes after that yard is cut out.
        for p in sorted(polygons(shape), key=lambda p: -Polygon(p.exterior).area):
            for ring, on in [(p.exterior, 1), *((h, 0) for h in p.interiors)]:
                d.polygon([((x + HALF_W) * res - .5, (z + HALF_H) * res - .5) for x, z in ring.coords], fill=on)
        return np.array(im) > 0
    def signed(mask, res):
        return (ndimage.distance_transform_edt(mask) - ndimage.distance_transform_edt(~mask)) / res
    road = signed(raster(viaduct.seamless(carriage), 2), 2)
    house = signed(raster(solid, 2), 2)
    small = lambda a: ndimage.uniform_filter(a, 2, origin=-1)[::2, ::2]
    field = np.stack([(small(road) * 8 + 128).clip(0, 255), (128 - small(house) * 8).clip(0, 255)], -1).round().astype(np.uint8)
    pack.save(OUT / "field.bin.gz", dict(near=(field.reshape(-1, 2), dict(row=field.shape[1]))))

    say('field')
    town(streets, ways, ground, carriage, solid, shared, plaza, meta, gates, arches, sky)
    meta.update(width=W, height=H, base=BASE, kerb=KERB, plots=len(plots))
    (OUT / "meta.json").write_text(json.dumps(meta))
    print({p.name: p.stat().st_size // 1024 for p in sorted(OUT.iterdir())})


def passages(streets, solid):
    """Ways through houses: [x, z, x, z, width] from face to face, short ones only."""
    out = []
    for w in streets.ways.values():
        t = w.get("tags", {})
        if t.get("tunnel") != "building_passage" or t.get("highway") not in ("pedestrian", "footway", "steps", "service", "living_street", "residential"):
            continue
        p = np.array(streets.line(w))
        if len(p) < 2 or np.linalg.norm(np.diff(p, axis=0), axis=1).sum() > 18 or np.linalg.norm(p[-1] - p[0]) < 2:
            continue
        d = (p[-1] - p[0]) / np.linalg.norm(p[-1] - p[0])
        inner = [q for q in getattr(LineString([p[0] - d * 16, p[-1] + d * 16]).intersection(solid), "geoms", [LineString([p[0] - d * 16, p[-1] + d * 16]).intersection(solid)])
                 if q.length > 1.5 and q.distance(LineString(p)) < 0.5]
        if not inner:
            continue
        ends = np.array([c for q in inner for c in q.coords])
        run = (ends - p[0]) @ d
        a, b = p[0] + d * run.min(), p[0] + d * run.max()
        if run.max() - run.min() > 26 or not (abs(a[0]) < HALF_W - 6 and abs(a[1]) < HALF_H - 6):
            continue
        out.append([*[round(float(v), 2) for v in (*a, *b)], 4.4 if t["highway"] in ("pedestrian", "steps") else 3.0])
    return out


def zebras(found):
    """One set of bars a crossing, the widest first, and no bar across another. found: (node, bars, stop line or None)."""
    out, laid, done = [], [], set()
    for node, bars, stop in sorted(found, key=lambda f: -len(f[1])):
        if node in done or not bars:
            continue
        done.add(node)
        tree = shapely.STRtree([shape for shape, _ in laid])
        free, turned = [], 0.0
        for bar in bars:
            _, x, z, angle, long, wide = bar
            shape = affinity.translate(affinity.rotate(box(-long / 2, -wide / 2, long / 2, wide / 2), angle, (0, 0), use_radians=True), x, z)
            hits = tree.query(shape.buffer(0.3), "intersects")
            turned = max([turned, *(abs(math.sin(angle - laid[k][1])) for k in hits)])
            if not len(hits):
                free.append((shape, bar))
        # The rest of a zebra goes on beside another one only where both look the same way.
        if len(free) < (2 if turned < 0.2 else max(3, len(bars) * 0.6)):
            continue
        laid.extend((shape, bar[3]) for shape, bar in free)
        out.extend(bar for _, bar in free)
        if stop:
            out.append(stop)
    return out


def town(streets, ways, ground, carriage, solid, shared, plaza, meta, gates, arches, sky):
    """Everything that is a list: streets, markings, trees, lamps, shops, walks."""
    r2 = lambda v: round(float(v), 2)
    inside = lambda x, z, pad=0: abs(x) < HALF_W - pad and abs(z) < HALF_H - pad
    used = defaultdict(int)
    for w in ways:
        for i, n in enumerate(w["nodes"]):
            used[n] += 1 if i in (0, len(w["nodes"]) - 1) else 2
    shapely.prepare(solid)
    shapely.prepare(carriage)
    names = sorted({w["name"] for w in ways} | {w.get("tags", {}).get("name", "") for w in streets.ways.values() if w.get("tags", {}).get("highway") in ("pedestrian", "footway", "living_street")})
    lines = []
    for w in ways:
        pts = [streets.at[n] for n in w["nodes"]]
        if any(inside(*p) for p in pts):
            lines.append(dict(n=names.index(w["name"]), k=w["kind"], l=w["lanes"], o=int(w["oneway"]), w=r2(w["width"]), f=int(w["flush"]), p=w["parking"], v=int(w["speed"]), b=int(w["shared"]),
                              i=w["nodes"], c=[[r2(x), r2(z)] for x, z in pts], **({"u": 1} if w["id"] in viaduct.WAYS else {})))
    for w in streets.ways.values():
        tags = w.get("tags", {})
        if tags.get("highway") == "pedestrian" and tags.get("name") and tags.get("area") != "yes":
            pts = streets.line(w)
            if len(pts) > 1 and any(inside(*p) for p in pts):
                lines.append(dict(n=names.index(tags["name"]), k="walk", l=0, o=0, w=6, f=1, p=0, v=0, b=0, i=[], c=[[r2(x), r2(z)] for x, z in pts]))

    # Paint: [kind, x, z, angle, length, width]; 0 line, 1 zebra bar, 2 arrow, 3 bicycle with 30, 4 green line of the residents.
    paint = []
    widest = defaultdict(float)
    for w in ways:
        for n in w["nodes"]:
            widest[n] = max(widest[n], w["width"])
    circles = [Point(streets.at[n]).buffer(widest[n] / 2 + 3.0) for n, c in used.items() if c > 2 and widest[n] > 0]
    near_circle = shapely.STRtree(circles)
    room = carriage.buffer(-0.15)
    shapely.prepare(room)
    def dash(curve, on, off, wide, kind=0):
        for piece in getattr(curve, "geoms", [curve]):
            at = 0.0
            while at < piece.length:
                end = min(at + on, piece.length)
                if end - at > 0.4:
                    a, b = np.array(piece.interpolate(at).coords[0]), np.array(piece.interpolate(end).coords[0])
                    m = (a + b) / 2
                    if inside(*m) and room.contains(Point(m)):
                        paint.append([kind, *m, math.atan2(b[1] - a[1], b[0] - a[0]), math.dist(a, b), wide])
                at = end + off
    crossings, found = set(), []
    for i, _, tags in streets.points(lambda t: str(t.get("highway", "")).startswith("crossing")):
        if tags.get("crossing") not in ("no", "unmarked", "informal"):
            crossings.add(i)
    for w in ways:
        curve = LineString([streets.at[n] for n in w["nodes"]])
        # What goes over the Viaducto de Segovia is painted there.
        if w["flush"] or curve.length < 6 or w["id"] in viaduct.WAYS:
            continue
        lanes, wide = w["lanes"], DRIVE[w["kind"]]
        zebra = [streets.at[n] for n in w["nodes"] if n in crossings]
        cut = unary_union([circles[k] for k in near_circle.query(curve.buffer(12))])
        gap = unary_union([cut] + [Point(p).buffer(4.2) for p in zebra])
        for side in (1, -1)[:w["parking"]]:
            edge = curve.offset_curve(side * (w["width"] / 2 - BAY)).difference(gap)
            if not edge.is_empty:
                dash(edge, 1.2, 1.2, 0.11, 4)
        for k in range(1, lanes):
            offset = (k - lanes / 2) * wide
            try:
                side = curve.offset_curve(offset) if abs(offset) > 0.01 else curve
            except Exception:
                continue
            side = side.difference(gap)
            if side.is_empty:
                continue
            middle = not w["oneway"] and k == lanes // 2
            dash(side, *((6, 0.0, 0.14) if middle else (2.2, 4.4, 0.11)))
        for i, n in enumerate(w["nodes"]):
            if n not in crossings:
                continue
            p = np.array(streets.at[n])
            a, b = (np.array(streets.at[w["nodes"][k]]) for k in (max(i - 1, 0), min(i + 1, len(w["nodes"]) - 1)))
            d = (b - a) / max(1e-6, math.dist(a, b))
            side = np.array([-d[1], d[0]])
            bars, line = [], None
            for s in np.arange(-w["width"] / 2 - 2, w["width"] / 2 + 2, 1.0):
                m = p + side * s
                if room.contains(Point(m)):
                    bars.append([1, *m, math.atan2(d[1], d[0]), 3.6, 0.5])
            stop = p - d * 3.6
            if room.contains(Point(stop)) and streets.nodes[n]["tags"].get("crossing") == "traffic_signals":
                line = [0, *stop, math.atan2(side[1], side[0]), w["lanes"] * wide - 0.4, 0.4]
            found.append((n, bars, line))
        if w["kind"] in ("primary", "secondary", "tertiary", "trunk") and w["oneway"]:
            for at in np.arange(18, curve.length - 14, 120):
                a, b = np.array(curve.interpolate(at).coords[0]), np.array(curve.interpolate(at + 1).coords[0])
                d = b - a
                for k in range(lanes):
                    m = a + np.array([-d[1], d[0]]) * ((k + .5 - lanes / 2) * wide)
                    if room.contains(Point(m)) and inside(*m) and not cut.contains(Point(m)):
                        paint.append([3 if k == lanes - 1 else 2, *m, math.atan2(d[1], d[0]), 3.4, 1.6])
        elif w["speed"] <= 30 and w["oneway"] and curve.length > 40:
            at = next((d for d in range(12, int(curve.length) - 8, 4) if all(curve.interpolate(d).distance(Point(p)) > 5.5 for p in zebra)), None)
            if at is None:
                continue
            a, b = np.array(curve.interpolate(at).coords[0]), np.array(curve.interpolate(at + 1).coords[0])
            paint.append([3, *a, math.atan2(*(b - a)[::-1]), 3.4, 1.6])
    paint.extend(zebras(found))
    seen = {}
    for p in paint:
        seen[p[0], round(p[1] * 2), round(p[2] * 2)] = p
    paint = [p for p in seen.values() if not (p[1] < espana.MOUTH - 4 and espana.DIVES.distance(Point(p[1], p[2])) < 20 and carriage.distance(Point(p[1], p[2])) > 0)]
    write("paint", np.array(paint, np.float32))
    meta["paint"] = len(paint)

    say('paint', len(paint))
    # Trees: [x, z, kind, size]; 0 plane, 1 round street tree, 2 cypress or conifer, 3 olive or small, 4 palm.
    trees, taken = [], set()
    def plant(x, z, tags):
        key = (round(x / 1.5), round(z / 1.5))
        if key in taken or not inside(x, z, 2) or solid.contains(Point(x, z)):
            return
        taken.add(key)
        kind = (tags.get("species", "") + tags.get("genus", "") + tags.get("taxon", "")).lower()
        k = 0 if "platan" in kind else 2 if any(s in kind for s in ("cupres", "cedr", "pin", "abies")) or tags.get("leaf_type") == "needleleaved" else 3 if any(s in kind for s in ("olea", "ligustr", "prunus", "citrus", "magnol", "lagerst")) else 4 if any(s in kind for s in ("phoenix", "trachy", "washing")) else 1
        trees.append([r2(x), r2(z), k, number(tags.get("height"), 0)])
    for t in oriente.trees() + espana.trees(streets) + cibeles.trees() + alcala.trees(streets) + prado.trees(streets) + lealtad.trees(streets) + armeria.trees() + debod.trees() + sabatini.trees() + cortes.trees() + bolsa.trees() + francisco.trees() + colon.trees() + encarnacion.trees() + salesas.trees() + hospicio.trees() + descalzas.trees() + thyssen.trees() + senado.trees() + academia.trees() + manuel.trees() + salamanca.trees() + retiro.trees(streets) + botanico.trees(streets, lambda: (np.asarray(sky.convert("L"), np.float32), sky.width / W, -HALF_W, -HALF_H)):
        taken.add((round(t[0] / 1.5), round(t[1] / 1.5)))
        trees.append(t)
    for _, (x, z), tags in streets.points(lambda t: t.get("natural") == "tree"):
        if not oriente.ours(x, z) and not espana.ours(streets, x, z) and not cibeles.ours(x, z) and not alcala.ours(streets, x, z) and not prado.ours(streets, x, z) and not lealtad.ours(streets, x, z) and not armeria.ours(x, z) and not debod.ours(x, z) and not sabatini.ours(x, z) and not cortes.ours(x, z) and not bolsa.ours(x, z) and not francisco.ours(streets, x, z) and not colon.ours(x, z) and not villa.ours(x, z) and not encarnacion.ours(x, z) and not salesas.ours(x, z) and not hospicio.ours(x, z) and not descalzas.ours(x, z) and not thyssen.ours(x, z) and not senado.ours(x, z) and not academia.ours(x, z) and not manuel.ours(x, z) and not salamanca.ours(x, z) and not botanico.ours(streets, x, z) and not retiro.ours(streets, x, z):
            plant(x, z, tags)
    for w in streets.ways.values():
        if w.get("tags", {}).get("natural") == "tree_row" and len(streets.line(w)) > 1:
            row = LineString(streets.line(w))
            for at in np.arange(0, row.length, 7):
                plant(*row.interpolate(at).coords[0], w["tags"])
    # Parks are woods the street map hardly knows: their trees are those seen from the air, clear of the paths.
    park = unary_union(parks() + [p for p, t in streets.areas(lambda t: t.get("leisure") in ("park", "garden") or t.get("landuse") in ("grass", "forest") or t.get("natural") == "wood")]).difference(oriente.GROUND).difference(espana.laid(streets).ground).difference(unary_union([cibeles.GARDEN, cibeles.BASIN, cibeles.KERBED, alcala.CLEAR, alcala.laid(streets).isle, alcala.laid(streets).paved, prado.laid(streets).islands, prado.laid(streets).woods, prado.GARDEN, prado.OVAL, prado.ROWED, prado.CLEARING, lealtad.laid(streets).ground, lealtad.TERRACE, armeria.laid().ground, debod.SQUARE.buffer(debod.BELT), sabatini.laid().ground.buffer(1), colon.laid().ground.buffer(1), villa.laid().square, botanico.closed(streets), retiro.closed(streets), manuel.laid()[0], salamanca.laid()[0]]))
    paths = [LineString(streets.line(w)).buffer(1.9) for w in streets.ways.values() if w.get("tags", {}).get("highway") in ("footway", "path", "pedestrian", "cycleway", "steps", "track", "service") and len(streets.line(w)) > 1]
    wood = park.intersection(AREA).difference(unary_union([solid.buffer(2.5), *paths]))
    shapely.prepare(wood)
    near = {(round(x / 5), round(z / 5)) for x, z, *_ in trees}
    # Found in a copy a little less sharp than the picture itself: with another one other trees would come out.
    air = BytesIO()
    sky.save(air, "WEBP", quality=78, method=6)
    air = Image.open(air).convert("RGB")
    cols, rows = crowns(air.resize((W * 4 // 3, H * 4 // 3), Image.LANCZOS), 4 / 3, 7.5)
    seen = np.c_[(cols + .5) * .75 - HALF_W, (rows + .5) * .75 - HALF_H]
    known = len(trees)
    # How uneven the picture is, in cells of four metres.
    rough = np.asarray(air.convert("L").resize((W * 2, H * 2)), np.float32).reshape(H // 4, 8, W // 4, 8).std((1, 3))
    for x, z in seen[shapely.contains_xy(wood, seen[:, 0], seen[:, 1])]:
        cell = (round(x / 5), round(z / 5))
        if cell not in near and inside(x, z, 2) and rough[int((z + HALF_H) / 4), int((x + HALF_W) / 4)] > 7:  # an even green is a lawn
            near.add(cell)
            trees.append([r2(x), r2(z), 0 if (x * 13 + z * 7) % 1 < 0.55 else 1, 0])
    say("trees seen from the air", len(trees) - known)
    off_road = carriage.buffer(0.35)
    shapely.prepare(off_road)
    trees = longoria.trees([t for t in trees if not off_road.contains(Point(t[0], t[1])) and not viaduct.ours(t[0], t[1])])

    kerb = [LineString(c[i:i + 9]) for p in polygons(carriage) for r in [p.exterior, *p.interiors] for c in [list(r.coords)] for i in range(0, len(c) - 1, 8)]
    edges = shapely.STRtree(kerb)
    say("trees", len(trees))

    def spots(test, pad=0.6):
        """Things on the pavement, moved out of the road and turned towards it."""
        out = []
        for i, (x, z), tags in streets.points(test):
            if not inside(x, z, 3) or solid.contains(Point(x, z)) or viaduct.ours(x, z, 0):
                continue
            p = Point(x, z)
            k, far = edges.query_nearest(p, max_distance=40, return_distance=True, all_matches=False)
            near = kerb[k[0]].interpolate(kerb[k[0]].project(p)) if len(k) else None
            if near is None:
                out.append([r2(x), r2(z), 0.0, tags])
                continue
            d = np.array([near.x - x, near.y - z])
            far = np.linalg.norm(d)
            if carriage.contains(p) or far < pad:
                s = 1 if carriage.contains(p) else -1
                u = d / far if far > 1e-3 else np.array([1.0, 0.0])
                x, z = np.array([near.x, near.y]) + u * s * pad
                d = u * -s
                if solid.contains(Point(x, z)):
                    continue
            out.append([r2(x), r2(z), r2(math.atan2(d[1], d[0])), tags])
        return out
    bare = lambda rows: [row[:3] for row in rows]
    lamps = [p for p in bare(spots(lambda t: t.get("highway") == "street_lamp")) if not oriente.open_(p[0], p[1]) and not espana.open_(streets, p[0], p[1]) and not cibeles.open_(p[0], p[1]) and not alcala.open_(streets, p[0], p[1]) and not prado.open_(streets, p[0], p[1]) and not lealtad.open_(streets, p[0], p[1]) and not armeria.ours(p[0], p[1]) and not debod.open_(p[0], p[1]) and not sabatini.ours(p[0], p[1]) and not cortes.open_(p[0], p[1]) and not bolsa.open_(p[0], p[1]) and not francisco.open_(streets, p[0], p[1]) and not colon.open_(p[0], p[1]) and not villa.open_(p[0], p[1]) and not encarnacion.open_(p[0], p[1]) and not salesas.ours(p[0], p[1]) and not hospicio.ours(p[0], p[1]) and not descalzas.ours(p[0], p[1]) and not thyssen.ours(p[0], p[1]) and not senado.ours(p[0], p[1]) and not academia.ours(p[0], p[1]) and not manuel.ours(p[0], p[1]) and not salamanca.ours(p[0], p[1]) and not botanico.ours(streets, p[0], p[1]) and not retiro.ours(streets, p[0], p[1])]
    signals = bare(spots(lambda t: "traffic_signals" in str(t.get("highway", "")) or t.get("crossing") == "traffic_signals"))
    benches = [p for p in bare(spots(lambda t: t.get("amenity") == "bench")) if not oriente.open_(p[0], p[1]) and not espana.open_(streets, p[0], p[1]) and not cibeles.open_(p[0], p[1]) and not alcala.open_(streets, p[0], p[1]) and not prado.open_(streets, p[0], p[1]) and not lealtad.open_(streets, p[0], p[1]) and not armeria.ours(p[0], p[1]) and not debod.open_(p[0], p[1]) and not sabatini.ours(p[0], p[1]) and not cortes.open_(p[0], p[1]) and not bolsa.open_(p[0], p[1]) and not francisco.open_(streets, p[0], p[1]) and not colon.open_(p[0], p[1]) and not villa.open_(p[0], p[1]) and not encarnacion.open_(p[0], p[1]) and not salesas.ours(p[0], p[1]) and not hospicio.ours(p[0], p[1]) and not descalzas.ours(p[0], p[1]) and not thyssen.ours(p[0], p[1]) and not senado.ours(p[0], p[1]) and not academia.ours(p[0], p[1]) and not manuel.ours(p[0], p[1]) and not salamanca.ours(p[0], p[1]) and not caixa.ours(p[0], p[1]) and not botanico.ours(streets, p[0], p[1]) and not retiro.ours(streets, p[0], p[1])]
    bins = bare(spots(lambda t: t.get("amenity") == "waste_basket"))
    stops = [[*s[:3], s[3].get("name", "")] for s in spots(lambda t: t.get("highway") == "bus_stop", 1.4)]
    metro = [[*s[:3], s[3].get("name", "")] for s in spots(lambda t: t.get("railway") == "subway_entrance")]
    docks = [[*s[:3], s[3].get("name", ""), int(number(s[3].get("capacity"), 20))] for s in spots(lambda t: t.get("amenity") == "bicycle_rental", 1.2)]
    bollards = [[r2(x), r2(z)] for _, (x, z), t in streets.points(lambda t: t.get("barrier") == "bollard") if inside(x, z)]
    for w in streets.ways.values():
        if w.get("tags", {}).get("barrier") == "bollard" and len(streets.line(w)) > 1:
            row = LineString(streets.line(w))
            bollards += [[r2(a), r2(b)] for at in np.arange(0, row.length, 1.6) for a, b in [row.interpolate(at).coords[0]] if inside(a, b)]
    terraces = []
    for p, t in streets.areas(lambda t: t.get("leisure") == "outdoor_seating"):
        frame = np.array(p.minimum_rotated_rectangle.exterior.coords)
        e = frame[1] - frame[0]
        angle = math.atan2(e[1], e[0])
        u, v = np.array([math.cos(angle), math.sin(angle)]), np.array([-math.sin(angle), math.cos(angle)])
        inner = p.buffer(-0.9)
        c = np.array(p.centroid.coords[0])
        for i in range(-12, 13):
            for j in range(-12, 13):
                m = c + u * i * 2.7 + v * j * 2.7
                if inner.contains(Point(m)) and inside(*m) and not carriage.contains(Point(m)):
                    terraces.append([r2(m[0]), r2(m[1]), r2(angle)])
    trade = {}
    for _, (x, z), tags in streets.points(lambda t: ("shop" in t and t["shop"] != "vacant") or t.get("amenity") in ("restaurant", "bar", "cafe", "fast_food", "pub", "pharmacy", "bank", "ice_cream", "theatre", "nightclub") or t.get("tourism") == "hotel"):
        if inside(x, z):
            trade.setdefault(tags.get("shop") or tags.get("amenity") or "hotel", []).append([r2(x), r2(z)])

    say('things')
    # Walks round the blocks, on the pavement.
    walks = []
    for far in (1.5, 2.9):
        for p in polygons(solid.buffer(far, join_style=1)):
            for k, r in enumerate([p.exterior, *p.interiors]):
                if r.length < 60 or k and Polygon(r).area < 400:
                    continue
                ring_ = shapely.simplify(r, 0.25)
                clean = ring_.difference(carriage.buffer(0.45)).difference(sabatini.laid().closed).difference(viaduct.BANK)
                for piece in getattr(clean, "geoms", [clean]):
                    if piece.length > 25:
                        c = [[r2(x), r2(z)] for x, z in piece.coords]
                        if all(inside(*q, 4) for q in c):
                            walks.append(c)
    ponds = [[[r2(x), r2(z)] for x, z in shapely.simplify(p.exterior, 0.2).coords] for p, t in streets.areas(lambda t: t.get("amenity") == "fountain" or t.get("natural") == "water") if inside(*p.centroid.coords[0]) and not oriente.open_(*p.centroid.coords[0]) and not espana.open_(streets, *p.centroid.coords[0]) and not cibeles.open_(*p.centroid.coords[0]) and not alcala.open_(streets, *p.centroid.coords[0]) and not prado.open_(streets, *p.centroid.coords[0]) and not debod.open_(*p.centroid.coords[0]) and not sabatini.ours(*p.centroid.coords[0]) and not cortes.open_(*p.centroid.coords[0]) and not francisco.open_(streets, *p.centroid.coords[0]) and not colon.open_(*p.centroid.coords[0]) and not cruz.open_(*p.centroid.coords[0]) and not botanico.ours(streets, *p.centroid.coords[0]) and not retiro.ours(streets, *p.centroid.coords[0])]
    data = dict(names=names, streets=lines, trees=trees, lamps=lamps, signals=signals, benches=benches, bins=bins, stops=stops, metro=metro,
                docks=docks, bollards=bollards, terraces=terraces, trade=trade, walks=walks, ponds=ponds, gates=gates, beds=espana.edges(espana.laid(streets)) + cibeles.edges() + alcala.edges(streets) + prado.edges(streets), garden=botanico.told(streets), park=retiro.told(streets), tunnel=espana.tunnel(ground), arches=[[side, r2(u), wide] for side, u, wide in arches])
    say({k: len(v) for k, v in data.items()})
    (OUT / "town.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))


if __name__ == "__main__":
    main()
