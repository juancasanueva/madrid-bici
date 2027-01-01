"""The west side of the Retiro: the walk of the statues from the Puerta de España to the great pond, the pond with the ground about it, also where it lies beyond the edge of the area one can ride in, and the Parterre behind the Puerta de Felipe IV, a sunken garden with a double ramp at its end.
Lawns, walks, hedges and beds are those of the street map, the pond and its monument are measured in the picture from the air. The same places as src/city/retiro/places.ts."""
import math
from functools import lru_cache
from types import SimpleNamespace

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

KERB = 0.13
FENCE = 4088755
# Where every lawn of the park is on the street map: there one walks on sand between them.
MAPPED = box(1100, -128, 1500, 480).union(box(1100, 480, 1300, 900))

# The great pond, its water, the walk about it. What lies beyond the edge of the area is part of its ground as far as this.
POND, WATER, SHORE, WALKED = Polygon([(1471.8, 1.6), (1599.6, -35.6), (1676.8, 232), (1549.4, 269.6)]), 25.42, 26.0, 12.5
BEYOND = box(1500, -50, 1700, 300)
# The monument to Alfonso XII on the far shore: its middle, the way it looks at the land; its floor, the steps down to the water, the terraces beside them.
MONUMENT, AXIS, FLOOR = (1652.5, 97.0), math.radians(-16.2), 27.75
RADIUS, STEPS, FAN = 30.6, (22.6, 28.5), 58
TERRACES = [[(1640, 57), (1627, 60.4), (1629.2, 69), (1627, 70.2), (1628.4, 77), (1630.4, 79), (1631.5, 78.4), (1634, 85.2), (1646, 92)], [(1647, 100), (1645.4, 124.6), (1644.2, 126), (1643.4, 129.5), (1644.6, 134.4), (1646.4, 136.6), (1648.4, 137), (1651, 144.6), (1662, 144), (1668, 122)]]
BOATHOUSE = [(1514.6, -13.4), (1548.6, -23.2), (1551.6, -12.8), (1517.4, -3.2)]

# The walk of the statues: from the gate to the pond, as the middle of its beds lies.
WALK, TURN = (1337.3, 154.05), -0.0801
# Rows of chestnuts on both sides: how far from the middle, how far from tree to tree.
ROWS, EVERY = (-17.4, -12.3, 12.3, 17.4), 5.6

# The Parterre: its outline within the walls, how high its ground lies from west to east.
GARDEN = [(1179.5, 269.2), (1350.1, 266.2), (1350.2, 283.6), (1351.6, 285.0)]
SOUTH = [(1351.7, 353.8), (1351.9, 371.9), (1181.8, 374.7), (1179.6, 341.2), (1179.6, 305.4)]
RISES = ([1175, 1185, 1200, 1215, 1230, 1245, 1275, 1290, 1305, 1320, 1335, 1350, 1374], [14.5, 14.65, 15.0, 15.35, 15.8, 16.0, 16.0, 16.2, 16.6, 16.95, 17.25, 17.45, 17.6])
# Two ramps climb round the end of it to a landing over the round pool, a dozen steps lead from there to the walks above.
ROUND, RAMP, BEND, LANDING = (1347.8, 318.3), (25.6, 33.5), (13, 81), 20.3
UPPER = (1378.3, 1383.2)
# Behind the gate one comes into a small sunken court with steps to three sides: x from, x to, z from, z to.
COURT, LOW = (1175.6, 1181.8, 316.9, 327.1), 13.75
FRONT, ASCENT = (1171.3, 1175.6, 316.9, 327.1), (1181.8, 1185.0, 318.8, 325.2)
SIDES = [(1175.6, 1180.0, 313.6, 316.9), (1175.6, 1180.0, 327.1, 330.5)]
# The terrace on both sides of that court, as high as the garden: where it ends towards the street, between which z it lies, over how many metres it runs out in the north and south.
TERRACE, OUT = (1172.4, 305, 340), 9
POOLS, NICHE = (560711483, 1221357496), 562587825
# Lawns without a border of flowers, by a place in each.
PLAIN = [(1222, 321.4), (1268, 320.5), (1304, 320), (1264, 270), (1265, 370)]
BORDER = 1.95
OCTAGONS, STELE = [(1339.9, 281), (1342, 357.7)], (1323.1, 319.5)
# So far about the walls the land is held up by them.
HELD = 8

PLANE, ROUND_, CONE, SMALL, PALM, MAGNOLIA, PINE, HOLM, CEDAR, FIR, COLUMN, OLD, TROUSERS = range(13)
AHUEHUETE, HORSE = 13, 14
# The oldest tree of the city, and the others that stand in the Parterre by themselves.
NAMED = [(1227.5, 282.7, AHUEHUETE, 25), (1229.8, 307.9, MAGNOLIA, 11.5), (1265.6, 331, CEDAR, 17), (1188.6, 346.6, MAGNOLIA, 10.5)]


def along(u, w):
    """A place of the walk: metres towards the pond from its middle, metres to the south."""
    c, s = math.cos(TURN), math.sin(TURN)
    return WALK[0] + u * c - w * s, WALK[1] + u * s + w * c


def beside(x, z):
    """The other way round."""
    c, s = math.cos(TURN), math.sin(TURN)
    dx, dz = np.asarray(x) - WALK[0], np.asarray(z) - WALK[1]
    return dx * c + dz * s, dz * c - dx * s


def about(angle, r, middle=MONUMENT, axis=AXIS):
    """A place so many degrees from the axis of the monument, so far from its middle."""
    a = axis + math.radians(angle)
    return middle[0] + r * math.cos(a), middle[1] + r * math.sin(a)


def parts(shape):
    return [p for p in getattr(shape, "geoms", [shape]) if p.geom_type == "Polygon"] if not shape.is_empty else []


def sector(r0, r1, a0, a1, middle=MONUMENT, axis=AXIS, step=3):
    n = max(2, round(abs(a1 - a0) / step))
    on = [a0 + (a1 - a0) * i / n for i in range(n + 1)]
    return Polygon([about(a, r1, middle, axis) for a in on] + ([about(a, r0, middle, axis) for a in reversed(on)] if r0 else [middle]))


@lru_cache(1)
def zone(streets):
    """The part of the park where the lawns are those of the street map."""
    return Polygon(streets.line(streets.ways[FENCE])).buffer(0).intersection(MAPPED)


@lru_cache(1)
def outline():
    """The Parterre within its walls, up to the steps that lead out of it in the east."""
    on = lambda a: about(a, RAMP[1], ROUND, 0)
    return Polygon(GARDEN + [on(a) for a in range(-81, -10, 3)] + [(1381.2, 312.5), (1381.2, 323.9)] + [on(a) for a in range(12, 82, 3)] + SOUTH).buffer(0)


@lru_cache(1)
def way_in():
    """The sunken court behind the gate, with its steps."""
    return unary_union([box(x0, z0, x1, z1) for x0, x1, z0, z1 in (COURT, FRONT, ASCENT, *SIDES)])


def rising(x):
    return np.interp(np.asarray(x, float), *RISES)


def bent(x, z):
    """Degrees from the axis of the Parterre about the middle of its round end, and how far from it."""
    dx, dz = np.asarray(x, float) - ROUND[0], np.asarray(z, float) - ROUND[1]
    return np.degrees(np.arctan2(dz, dx)), np.hypot(dx, dz)


@lru_cache(1)
def monument():
    """The ground of the monument: what stands over the water of it, without the steps."""
    land = sector(0, RADIUS, -180 + FAN, 180 - FAN)
    return unary_union([Point(MONUMENT).buffer(STEPS[0], quad_segs=16), land, *(Polygon(t) for t in TERRACES)])


@lru_cache(1)
def water():
    return POND.difference(monument()).difference(Polygon(BOATHOUSE))


@lru_cache(1)
def edge():
    """Where the walk about the pond lies: on three sides, in the east the park comes down to the water."""
    return unary_union([POND.buffer(WALKED, join_style=2).difference(POND).difference(Polygon([(1599.6, -35.6), (1676.8, 232), (1760, 230), (1700, -60)])), Polygon(BOATHOUSE), LineString(POND.exterior.coords[1:3]).buffer(1.1, cap_style=2)]).difference(POND.difference(Polygon(BOATHOUSE)))


@lru_cache(1)
def pools(streets):
    return [Polygon(streets.line(streets.ways[way])).buffer(0) for way in POOLS]


def shaped(streets):
    """The lawns of the Parterre with the borders of flowers about them: (border, lawn) each."""
    plain, whole = [Point(at) for at in PLAIN], outline().buffer(1)
    found = [(p, t) for p, t in streets.areas(lambda t: t.get("landuse") in ("grass", "meadow", "flowerbed")) if whole.contains(p) and p.area > 40]
    filled = lambda shape: max((Polygon(p.exterior) for p in parts(shape)), key=lambda p: p.area)
    # A border is drawn with its lawn cut out, as the whole of both, or as a band that does not quite close.
    holds = lambda p: any(q is not p and q.area < 0.8 * p.area and filled(p).contains(q.representative_point()) for q, _ in found)
    lawns = [p for p, t in found if not p.interiors and t["landuse"] != "flowerbed" and not holds(p)]
    outer = [filled(p) for p, _ in found if p.interiors or holds(p)]
    outer += [filled(unary_union([p, *(q for q in lawns if q.distance(p) < 0.3)]).buffer(0.25, join_style=2).buffer(-0.25, join_style=2)) for p, t in found if t["landuse"] == "flowerbed" and not p.interiors]
    out = []
    for p in lawns:
        middle = p.representative_point()
        if any(p.contains(at) for at in plain):
            out.append((Polygon(), p))
        elif any(p.contains(Point(at)) for at in OCTAGONS):
            out.append((p.difference(p.buffer(-BORDER, join_style=2)), p.buffer(-BORDER, join_style=2)))
        elif p.contains(Point(STELE)):
            out.append((p.difference(Point(STELE).buffer(1.5, cap_style=3)), Polygon()))
        else:
            around = next((o for o in outer if o.contains(middle)), p.buffer(BORDER, join_style=2, mitre_limit=1.6))
            out.append((around.difference(p), p))
    return out


@lru_cache(1)
def hedges(streets):
    """The box of the walk: closed lines, and open ones, which are scrolls."""
    closed, open_ = [], []
    for way in streets.ways.values():
        if way.get("tags", {}).get("barrier") != "hedge" or len(streets.line(way)) < 4:
            continue
        line = streets.line(way)
        u, w = beside(*np.array(line).T)
        if np.abs(u).max() < 150 and np.abs(w).max() < 9:
            (closed if way["nodes"][0] == way["nodes"][-1] else open_).append(line)
    return closed, open_


@lru_cache(1)
def rounds(streets):
    """The round beds within the box."""
    return [Polygon(line) for line in hedges(streets)[0] if len(line) > 12]


@lru_cache(1)
def laid(streets):
    pairs, basins = shaped(streets), pools(streets)
    soil = unary_union([border for border, _ in pairs] + [p.buffer(-0.35) for p in rounds(streets)])
    niche = Polygon(streets.line(streets.ways[NICHE])).buffer(0)
    slabs = unary_union([way_in(), box(1171.6, 305, 1194.8, 341), sector(0, RAMP[1], -15, 15, ROUND, 0).difference(Point(ROUND).buffer(RAMP[0])), box(1374, 312.5, UPPER[1], 323.9)]).difference(soil)
    turf = unary_union([lawn for _, lawn in pairs])
    wet = unary_union([niche, *(p.buffer(-0.1) for p in basins)])
    slabs = slabs.difference(turf).difference(wet)
    ground = outline().union(way_in()).union(box(1171.6, 305, 1181, 341))
    # Beyond the edge the park comes down to the water in the east; one sees it from afar only.
    ways = unary_union([LineString(streets.line(w)).buffer(1.9) for w in streets.ways.values() if w.get("tags", {}).get("highway") in ("footway", "path", "pedestrian", "service") and len(streets.line(w)) > 1 and LineString(streets.line(w)).intersects(BEYOND)])
    far = BEYOND.difference(POND).difference(monument()).difference(edge()).difference(ways)
    walk = Polygon([along(-162, -9.6), along(146, -9.6), along(146, 9.6), along(-162, 9.6)])
    return SimpleNamespace(ground=unary_union([ground, POND, edge(), monument(), BEYOND, walk]), beds=[border for border, _ in pairs if not border.is_empty], soil=soil, turf=turf.union(far), slabs=unary_union([slabs, monument()]),
                           water=unary_union([wet, water()]), sand=unary_union([ground.difference(unary_union([soil, turf, slabs, wet])), edge(), walk.difference(unary_union(rounds(streets))), BEYOND.intersection(ways).difference(POND)]))


def pushed(hill):
    """The land about the Parterre: held up by its walls it does not lean towards them, as the measured heights do, which smooth them over."""
    whole = outline()
    rim = whole.exterior

    def at(x, z):
        x, z = np.asarray(x, float), np.asarray(z, float)
        p = shapely.points(x, z)
        q = shapely.get_coordinates(shapely.line_interpolate_point(rim, shapely.line_locate_point(rim, p))).reshape(*x.shape, 2)
        dx, dz = x - q[..., 0], z - q[..., 1]
        far = np.hypot(dx, dz)
        # In the west the garden runs out level, and nothing holds the land.
        k = np.where(far > 0.02, np.maximum(HELD / np.maximum(far, 0.02), 1), 1) * np.clip((x - 1181) / 9, 0, 1) + 1 - np.clip((x - 1181) / 9, 0, 1)
        k = np.maximum(k, 1)
        return hill(q[..., 0] + dx * k, q[..., 1] + dz * k)
    return at


def levels(streets, hill, far):
    """Grounds that lie at a height of their own, each a kerb below where one walks. hill: the land as it was measured; far: the same beyond the edge."""
    flat = lambda y: lambda x, z: np.full(np.shape(x), float(y))
    level = lambda y: flat(y - KERB)
    out = []
    # Steps: evenly from the foot to the head.
    def slope(region, axis, a, b, ya, yb):
        run = lambda x, z: (ya if not callable(ya) else ya(x, z)) + ((yb if not callable(yb) else yb(x, z)) - (ya if not callable(ya) else ya(x, z))) * np.clip(((x if axis == "x" else z) - a) / (b - a), 0, 1)
        out.append((region, lambda x, z: run(np.asarray(x, float), np.asarray(z, float))))
    shape = lambda b: box(b[0], b[2], b[1], b[3])
    ground = lambda x, z: hill(x, z)
    low = LOW - KERB
    slope(shape(FRONT), "x", FRONT[0], FRONT[1], ground, low)
    slope(shape(ASCENT), "x", ASCENT[0], ASCENT[1], low, float(rising(ASCENT[1])))
    edge_ = lambda x, z: rising(x)
    slope(shape(SIDES[0]), "z", SIDES[0][3], SIDES[0][2], low, edge_)
    slope(shape(SIDES[1]), "z", SIDES[1][2], SIDES[1][3], low, edge_)
    out.append((shape(COURT), flat(low)))
    # The way out over the landing, and the two ramps up to it.
    held = pushed(hill)
    top = lambda x, z: held(np.full(np.shape(x), UPPER[1] + 0.05), z)
    slope(box(UPPER[0], 311.5, UPPER[1], 325), "x", UPPER[0], UPPER[1], LANDING - KERB, top)
    foot = float(rising(1351))
    ring = sector(*RAMP, -BEND[1], BEND[1], ROUND, 0).union(box(1373.2, 312.5, UPPER[0], 323.9))
    climbing = lambda x, z: foot + (LANDING - KERB - foot) * np.clip((BEND[1] - np.abs(bent(x, z)[0])) / (BEND[1] - BEND[0]), 0, 1)
    out.append((ring.intersection(outline()), climbing))
    # Water lies level.
    for p in pools(streets):
        out.append((p, flat(float(rising(p.centroid.x)) + 0.12 - 0.25)))
    out.append((Polygon(streets.line(streets.ways[NICHE])).buffer(0), flat(float(rising(1370)) + 0.2 - 0.25)))
    # The ground of the garden itself; towards the street it runs out into the land.

    def floor(x, z):
        x, z = np.asarray(x, float), np.asarray(z, float)
        k = np.maximum(np.clip((x - 1180.5) / 7, 0, 1), np.clip((z - TERRACE[1]) / OUT + 1, 0, 1) * np.clip((TERRACE[2] - z) / OUT + 1, 0, 1))
        return hill(x, z) * (1 - k) + rising(x) * k
    out.append((box(TERRACE[0], TERRACE[1] - OUT, 1180, TERRACE[2] + OUT).difference(way_in()), floor))
    out.append((outline(), floor))
    out.append((outline().buffer(HELD + 6).difference(outline()).intersection(box(1183, 200, 1500, 500)), held))
    # The pond, the ground of the monument, the shore, the land behind.
    out.append((POND.difference(monument()).difference(Polygon(BOATHOUSE)), flat(WATER - KERB - 0.25)))
    out.append((monument(), level(FLOOR)))

    def shore(x, z):
        away = shapely.distance(POND, shapely.points(x, z))
        k = np.clip((away - 2) / 14, 0, 1)
        return (SHORE - KERB) * (1 - k) + far(x, z) * k
    out.append((POND.buffer(30).union(BEYOND), shore))
    return out


def terraced(land, x, z, streets):
    """The heights of the country with the garden and the pond cut into them, a little deeper than they are drawn: the land never covers them."""
    out = land.copy()
    whole = outline().buffer(6.5)
    near = shapely.contains_xy(whole, x, z) & (x > 1184)
    deep = np.min([rising(x[near] + a) for a in (-6, 0, 6)], axis=0) - 0.3
    out[near] = np.minimum(out[near], deep)
    court = shapely.contains_xy(way_in().buffer(5.5), x, z)
    # Before the gate it is only a little lower than the court, or the pavement of the street would sink with it.
    out[court] = np.minimum(out[court], LOW - KERB - np.where(x[court] > 1176, 0.5, 0.05))
    wet = shapely.contains_xy(POND.buffer(7), x, z)
    out[wet] = np.minimum(out[wet], WATER - 1.0)
    return out


@lru_cache(1)
def rows(streets):
    """The chestnuts along the walk, none where another way crosses it."""
    lines = [LineString(streets.line(w)) for w in streets.ways.values() if w.get("tags", {}).get("highway") in ("footway", "path", "pedestrian") and len(streets.line(w)) > 1]
    crossing = unary_union([l.buffer(2.6) for l in lines if l.distance(Point(along(0, 0))) < 170 and abs(math.sin(math.atan2(l.coords[-1][1] - l.coords[0][1], l.coords[-1][0] - l.coords[0][0]) - TURN)) > 0.3])
    kings = unary_union([Point(at).buffer(3.1) for at in statues(streets)])
    chance, out = np.random.default_rng(1847), []
    for w in ROWS:
        for u in np.arange(-146, 141, EVERY):
            x, z = along(u + (EVERY / 2 if abs(w) > 15 else 0) + chance.uniform(-0.4, 0.4), w + chance.uniform(-0.3, 0.3))
            if not crossing.contains(Point(x, z)) and not kings.contains(Point(x, z)):
                out.append([x, z, HORSE, chance.uniform(11.5, 14)])
    return out


@lru_cache(1)
def statues(streets):
    """The kings and queens along the walk."""
    found = [at for _, at, t in streets.points(lambda t: t.get("tourism") == "artwork" or t.get("historic") in ("memorial", "monument", "statue"))]
    out = [at for at in found if (lambda u, w: abs(u) < 135 and 6 < abs(w) < 13)(*beside(*at))]
    return sorted(out)


@lru_cache(1)
def woods():
    """What grows about the far shores, where nobody comes: a tree every few metres, high ones behind the water, none before the columns."""
    chance, out = np.random.default_rng(1902), []
    room = BEYOND.difference(POND.buffer(2.4)).difference(edge()).difference(monument().buffer(3)).difference(Polygon(BOATHOUSE).buffer(4)).difference(sector(0, 60, 180 - FAN, 180 + FAN))
    shapely.prepare(room)
    for x, z in chance.uniform((1500, -50), (1699, 299), (9000, 2)):
        gap = 6.4 if shapely.dwithin(POND, Point(x, z), 26) else 8.5
        if not shapely.contains_xy(room, x, z) or any(math.dist((x, z), p[:2]) < gap for p in out):
            continue
        k = chance.random()
        kind, low, high = (PLANE, 15, 21) if k < 0.42 else (HORSE, 11, 15) if k < 0.72 else (CEDAR, 14, 18) if k < 0.82 else (PINE, 12, 16) if k < 0.9 else (CONE, 11, 16)
        out.append([x, z, kind, chance.uniform(low, high)])
    # Along the walk to the south and at the head of the pond they stand in rows.
    for line in ([(1560, 283), (1690, 246)], [(1484, -14.5), (1596, -48)]):
        row = LineString(line)
        for at in np.arange(3, row.length, 7.5):
            x, z = row.interpolate(at).coords[0]
            if BEYOND.contains(Point(x, z)) and all(math.dist((x, z), p[:2]) > 5 for p in out):
                out.append([x, z, HORSE, chance.uniform(10, 13)])
    return out


def trees(streets):
    """x, z, kind, height."""
    return [[round(float(x), 2), round(float(z), 2), kind, round(float(high), 1)] for x, z, kind, high in [*NAMED, *rows(streets), *woods()]]


@lru_cache(1)
def closed(streets):
    walk = Polygon([along(-162, -20.5), along(146, -20.5), along(146, 20.5), along(-162, 20.5)])
    whole = unary_union([outline().buffer(1), way_in().buffer(1), box(1171, 304, 1181, 342), walk, POND.buffer(3), BEYOND])
    shapely.prepare(whole)
    return whole


def ours(streets, x, z):
    """Whether a tree, a lamp, a bench or a basin of the lists would stand where all is furnished piece by piece, see src/city/retiro/."""
    return bool(shapely.contains_xy(closed(streets), x, z))


def told(streets):
    """What the park is built from, for src/city/retiro/."""
    two = lambda pts: [[round(float(a), 2), round(float(b), 2)] for a, b in pts]
    shut, scrolls = hedges(streets)
    framing = lambda line: Polygon(line).area > 200
    ring = lambda p: two(shapely.simplify(p.exterior, 0.06).coords[:-1])
    borders, lawns = [], []
    for border, lawn in shaped(streets):
        if not border.is_empty:
            borders.append([ring(max(parts(border), key=lambda p: Polygon(p.exterior).area)), ring(parts(lawn)[0]) if parts(lawn) else ring(Point(STELE).buffer(1.5, cap_style=3))])
        else:
            lawns.append(ring(lawn))
    # Planted: the borders, in pieces without a hole.
    beds = []
    for border, lawn in shaped(streets):
        if border.is_empty:
            continue
        x0, z0, x1, z1 = border.bounds
        at = (lawn if not lawn.is_empty else Point(STELE)).representative_point()
        halves = [box(x0, z0, at.x, z1), box(at.x, z0, x1, z1)] if x1 - x0 > z1 - z0 else [box(x0, z0, x1, at.y), box(x0, at.y, x1, z1)]
        beds += [["begonia", ring(q)] for half in halves for q in parts(border.intersection(half).buffer(-0.42, join_style=2)) if q.area > 1.5 and not q.interiors]
    beds += [["flower", ring(p.buffer(-0.7))] for p in rounds(streets)]
    return dict(beds=beds, frames=[two(l[:-1]) for l in shut if framing(l)], shapes=[two(l[:-1]) for l in shut if not framing(l)], scrolls=[two(l) for l in scrolls], statues=two(statues(streets)), borders=borders, lawns=lawns, pools=[ring(p) for p in pools(streets)], outline=two(shapely.simplify(outline().exterior, 0.02).coords[:-1]))
