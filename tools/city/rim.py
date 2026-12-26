"""The city around the area, seen from afar: simple blocks, crowns and pictures from the air out to the horizon.

  uv run --with numpy,scipy,shapely,pillow,mapbox_earcut,pyproj,zopfli tools/city/rim.py
"""
import json
import math
import re
from collections import defaultdict

import mapbox_earcut as earcut
import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage
from shapely.geometry import box
from shapely.ops import unary_union

import build
import fetch
from area import CX, CY, FAR, H, OUT, RAW, RIM, W, X0, X1, Y0, Y1
from crowns import crowns

HALF_W, HALF_H = W / 2, H / 2
WIDE, DEEP = W + 2 * RIM, H + 2 * RIM
AREA, ALL = box(-HALF_W, -HALF_H, HALF_W, HALF_H), box(-WIDE / 2, -DEEP / 2, WIDE / 2, DEEP / 2)
STEP, COARSE = 25, 100


def far_land():
    text = (RAW / "far.asc").read_text(errors="ignore")
    text = text[text.index("ncols"):]
    head = {k: float(v) for k, v in re.findall(r"(?m)^(ncols|nrows|xllcorner|yllcorner|cellsize)\s+(\S+)", text)}
    cols, rows, cell = int(head["ncols"]), int(head["nrows"]), head["cellsize"]
    body = " ".join(l for l in text.split("\n") if re.match(r"^\s*-?\d", l)).split()
    grid = ndimage.gaussian_filter(np.array(body[: cols * rows], np.float32).reshape(rows, cols), 0.8) - build.BASE
    top = head["yllcorner"] + rows * cell

    def at(x, z):
        x, z = np.asarray(x, float), np.asarray(z, float)
        return ndimage.map_coordinates(grid, [(top - (CY - z)) / cell - 0.5, (x + CX - head["xllcorner"]) / cell - 0.5], order=1, mode="nearest")
    return at


def pictures():
    near = Image.new("RGB", (WIDE * 4 // 3, DEEP * 4 // 3))
    for path in RAW.glob("rim_*.jpg"):
        _, x, y = path.stem.split("_")
        near.paste(Image.open(path), ((int(x) - X0 + RIM) * 4 // 3, (Y1 + RIM - int(y) - 600) * 4 // 3))
    far = Image.new("RGB", (2560, 2560))
    for path in RAW.glob("far_*.jpg"):
        _, i, j = path.stem.split("_")
        far.paste(Image.open(path), (int(i) * 640, (3 - int(j)) * 640))
    return near, far


def gaps():
    """What could not be downloaded stays black or empty in the ring, so it is said aloud."""
    missing = [name for name, *_ in fetch.jobs() if name.startswith(("rim_", "far")) and not (RAW / name).exists()]
    if missing:
        build.say("MISSING", *missing)


def blank(image, wide, deep, hole):
    """Fills what other pictures cover with one colour, so that it costs nothing to load."""
    sx, sy = image.width / wide, image.height / deep
    w, h = hole
    image = image.copy()
    ImageDraw.Draw(image).rectangle([(wide - w) / 2 * sx, (deep - h) / 2 * sy, (wide + w) / 2 * sx, (deep + h) / 2 * sy], fill=(96, 92, 84))
    return image


def main():
    gaps()
    near, far = pictures()
    fine, land = build.Ground(build.terrain()), far_land()

    def height(x, z):
        x, z = np.asarray(x, float), np.asarray(z, float)
        away = np.hypot(np.maximum(np.abs(x) - HALF_W, 0), np.maximum(np.abs(z) - HALF_H, 0))
        k = np.clip(away / 120, 0, 1)
        return fine.at(x, z) * (1 - k) + land(x, z) * k

    # One net of lines, narrow near the area and wide towards the horizon.
    lines = lambda half: np.r_[np.arange(-FAR, -half, COARSE), np.arange(-half, half, STEP), np.arange(half, FAR, COARSE), FAR]
    xs, zs = lines(WIDE / 2), lines(DEEP / 2)
    gx, gz = np.meshgrid(xs, zs)
    high_land = height(gx, gz).astype(np.float32)
    build.pack.save(OUT / "rim.land.bin.gz", dict(high=(high_land.ravel(), dict(grain=build.FAR, row=len(xs)))))

    # Houses.
    parts = {}
    for path in sorted([*RAW.glob("rim_*.xml"), *RAW.glob("bu_buildingpart_*.xml")]):
        for chunk in path.read_text("latin-1").split("<bu-ext2d:BuildingPart ")[1:]:
            name = re.search(r'gml:id="ES\.SDGC\.BU\.([^"]+)"', chunk).group(1)
            floors = re.search(r"numberOfFloorsAboveGround>(\d+)<", chunk)
            if name not in parts and floors and int(floors.group(1)):
                parts[name] = (name.split("_")[0], int(floors.group(1)), list(build.shapes(chunk)))
    groups = defaultdict(list)
    for plot, floors, faces in parts.values():
        groups[plot, floors].extend(faces)
    blocks = []
    for (plot, floors), faces in groups.items():
        for shape in build.polygons(shapely.simplify(unary_union(faces).buffer(0.05), 0.7)):
            if shape.area > 14 and ALL.contains(shape) and not shape.intersects(AREA):
                blocks.append((plot, floors, shape))
    build.say("rim blocks", len(blocks))
    feet = {}
    for plot, floors, shape in blocks:
        c = np.array(shape.exterior.coords)
        feet[plot] = max(feet.get(plot, -1e9), float(height(c[:, 0], c[:, 1]).max()))
    high = lambda floors: 4.4 + (floors - 1) * 3.2
    tops = Image.new("F", (WIDE, DEEP), -1e4)
    pen = ImageDraw.Draw(tops)
    for plot, floors, shape in sorted(blocks, key=lambda b: b[1]):
        pen.polygon([(x + WIDE / 2 - .5, z + DEEP / 2 - .5) for x, z in shape.exterior.coords], fill=feet[plot] + high(floors))
    tops = np.array(tops)
    walls, pos, idx, count = [], [], [], 0
    tones = {}
    for plot, floors, shape in blocks:
        tone = tones.setdefault(plot, (len(tones) * 0.61803) % 1)
        foot, top = feet[plot], feet[plot] + high(floors)
        for k, r in enumerate([shape.exterior, *shape.interiors]):
            pts = np.array(r.coords)
            if r.is_ccw != (k == 0):
                pts = pts[::-1]
            for a, b in zip(pts[:-1], pts[1:]):
                long = math.dist(a, b)
                if long < 0.8:
                    continue
                m = (a + b) / 2 + np.array([b[1] - a[1], a[0] - b[0]]) / long * 1.6
                beside = float(tops[int(np.clip(m[1] + DEEP / 2, 0, DEEP - 1)), int(np.clip(m[0] + WIDE / 2, 0, WIDE - 1))])
                low = max(foot - 4, beside)
                if top - low > 0.8:
                    walls.append([*a, *b, low, top, foot, tone])
        rings = [np.array(r.coords)[:-1] for r in (shape.exterior, *shape.interiors)]
        flat = np.vstack(rings)
        tri = earcut.triangulate_float64(flat, np.cumsum([len(r) for r in rings]).astype(np.uint32))
        pos.append(np.c_[flat[:, 0], np.full(len(flat), top), flat[:, 1]])
        idx.append(tri + count)
        count += len(flat)
    w = np.array(walls, np.float32)
    # Where one wall ends the next begins: from point to point there is little to tell.
    build.pack.save(OUT / "rim.houses.bin.gz", dict(
        line=(w[:, :4].reshape(-1, 2), dict(grain=build.FAR)), high=(w[:, 4:7], dict(grain=build.FAR)), tone=(w[:, 7:], dict(grain=1 / 255)),
        roof=(np.vstack(pos).astype(np.float32), dict(grain=build.FAR)), faces=np.concatenate(idx).astype(np.uint32)))
    build.say("rim walls", len(walls), "roof triangles", sum(map(len, idx)) // 3)

    # Trees, but not those that stand on roofs or in the area itself.
    col, row = crowns(near, 4 / 3, 9)
    x, z = (col + .5) * .75 - WIDE / 2, (row + .5) * .75 - DEEP / 2
    keep = ((np.abs(x) > HALF_W + 3) | (np.abs(z) > HALF_H + 3)) & (tops[(z + DEEP / 2).astype(int).clip(0, DEEP - 1), (x + WIDE / 2).astype(int).clip(0, WIDE - 1)] < -1e3)
    x, z = x[keep], z[keep]
    build.write("rim.trees", np.c_[x, height(x, z), z].astype(np.float32))
    build.say("rim trees", len(x))

    blank(near.resize((WIDE, DEEP), Image.LANCZOS), WIDE, DEEP, (W - 20, H - 20)).save(OUT / "rim.webp", quality=72, method=6)
    blank(far.resize((2048, 2048), Image.LANCZOS), 2 * FAR, 2 * FAR, (WIDE - 60, DEEP - 60)).save(OUT / "far.webp", quality=68, method=6)
    (OUT / "rim.json").write_text(json.dumps(dict(xs=xs.tolist(), zs=zs.tolist(), wide=WIDE, deep=DEEP, far=FAR)))
    print({p.name: p.stat().st_size // 1024 for p in sorted(OUT.glob("*")) if p.name.startswith(("rim", "far"))})


if __name__ == "__main__":
    main()
