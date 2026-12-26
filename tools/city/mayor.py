"""The Plaza Mayor: one building round a square, three floors over open arcades, all under one cornice. The cadastre splits
it into dozens of plots of all heights; here it is drawn as it was built. The same numbers as src/city/mayor/places.ts."""
import math

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

# The fronts, from corner to corner: north-west, north-east, south-east, south-west.
CORNERS = [(-477.1, 256.5), (-356.4, 250.2), (-351.3, 334.2), (-471.9, 340.8)]
SQUARE = Polygon(CORNERS)
# Metres: the square above height 0, first floor and cornice above the pavement, the ridge above the cornice.
LEVEL, KERB, LOW, HIGH, RIDGE = 11.85, 0.13, 6.3, 19.6, 4
# How deep the house in front is, and how much of that is open below.
DEEP, OPEN = 5.5, 4.9
# The Casa de la Panadería on the north side, metres from the north-west corner.
BAKERY = (39.6, 80.8)
RING = SQUARE.buffer(DEEP, join_style=2).difference(SQUARE)
WALK = SQUARE.buffer(OPEN, join_style=2).difference(SQUARE)
# Metres a way through is wide under the great arches; a narrow one stays as it is.
WIDE = 5.0


def along(side, u, w=0.0):
    """A place u metres along a side, from its left end as seen from the square, and w metres into the square."""
    (ax, az), (bx, bz) = CORNERS[side], CORNERS[(side + 1) % 4]
    long = math.dist((ax, az), (bx, bz))
    dx, dz = (bx - ax) / long, (bz - az) / long
    return ax + dx * u - dz * w, az + dz * u + dx * w


def levelled(land, where):
    """The square lies level; the survey, which saw awnings and stalls, has it dip by a metre. where: x and z of each point."""
    x, z = where
    far = shapely.distance(SQUARE, shapely.points(x, z))
    keep = np.clip((far - 2.5) / 8, 0, 1)
    keep = keep * keep * (3 - 2 * keep)
    return (land * keep + LEVEL * (1 - keep)).astype(land.dtype)


def drawn(blocks):
    """Cuts the ring out of what the cadastre has and puts it back in clear pieces: (blocks, {number: what it is})."""
    # Shafts between the houses are built over, as if they were not there.
    houses = unary_union([b[2] for b in blocks if b[2].distance(SQUARE) < DEEP + 1]).buffer(1.5, join_style=2).buffer(-1.5, join_style=2)
    kept, near = [], []
    for plot, floors, shape in blocks:
        if shape.distance(SQUARE) > DEEP:
            kept.append([plot, floors, shape])
            continue
        near.append((plot, shape))
        # What is left must not have a thin tail along the ring: it would be one more wall before every way in.
        rest = shape.difference(SQUARE.buffer(DEEP, join_style=2)).buffer(-0.3, join_style=2).buffer(0.3, join_style=2)
        kept += [[plot, floors, p] for p in getattr(rest, "geoms", [rest]) if p.geom_type == "Polygon" and not p.buffer(-0.8).is_empty]
    pieces = []
    for side in range(4):
        long = math.dist(CORNERS[side], CORNERS[(side + 1) % 4])
        cuts = [("mayor", 0, BAKERY[0]), ("panaderia", *BAKERY), ("mayor", BAKERY[1], long)] if side == 0 else [("mayor", 0, long)]
        for part, a, b in cuts:
            # At the corners two sides meet in a mitre.
            l, r = (DEEP if a == 0 else 0), (DEEP if b == long else 0)
            shape = Polygon([along(side, a), along(side, b), along(side, b + r, -DEEP), along(side, a - l, -DEEP)]).intersection(houses.buffer(0.05))
            shape = max(getattr(shape, "geoms", [shape]), key=lambda p: p.area)
            c = shape.representative_point()
            # Every plot keeps a piece of land, or the houses of the whole city would be drawn by other lots.
            pieces.append((part, [min(near, key=lambda n: n[1].distance(c))[0], 4, shape]))
    return kept + [p for _, p in pieces], {len(kept) + i: dict(part=part, high=HIGH, low=LOW, foot=LEVEL + KERB, ring=None) for i, (part, _) in enumerate(pieces)}


def lowered(shape, foot, high):
    """What stands behind the ring does not look over its ridge."""
    return min(high, LEVEL + KERB + HIGH + RIDGE - 0.5 - foot) if shape.distance(SQUARE) < 30 else high


def opening(side, u, wide):
    """What a way in takes out of the houses, from the arcade to their backs."""
    return LineString([along(side, u, 1), along(side, u, -DEEP - 0.6)]).buffer((WIDE if wide > 4 else wide) / 2, cap_style=2)


def ways(gates):
    """Splits the ways through houses that come in here: (the rest beyond the ring, [side, metres along it, width] of each arch)."""
    out, arches = [], []
    # Two that lie one in the other are one: the wide one counts.
    gates = [g for g in gates if Point(g[:2]).distance(SQUARE) > 30 or not any(o[4] > g[4] and LineString([o[:2], o[2:4]]).buffer(1).contains(Point(g[2:4])) for o in gates)]
    for x0, z0, x1, z1, wide in gates:
        ends = [(x0, z0), (x1, z1)]
        near = min(ends, key=lambda p: Point(p).distance(SQUARE))
        if Point(near).distance(SQUARE) > OPEN + 1.2:
            out.append([x0, z0, x1, z1, wide])
            continue
        far = ends[1 - ends.index(near)]
        line = LineString([near, far])
        sides = [LineString([along(k, 0), along(k, math.dist(CORNERS[k], CORNERS[(k + 1) % 4]))]) for k in range(4)]
        side = min(range(4), key=lambda k: sides[k].distance(Point(near)))
        arches.append([side, sides[side].project(Point(near)), wide])
        beyond = line.difference(SQUARE.buffer(DEEP, join_style=2))
        if beyond.length > 1.5:
            (a, b), (c, d) = beyond.coords[0], beyond.coords[-1]
            out.append([round(a, 2), round(b, 2), round(c, 2), round(d, 2), wide])
    return out, arches
