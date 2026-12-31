"""The Real Jardín Botánico beside the Prado Museum: three terraces that rise to the east, squares of beds about round basins between walks of sand, the winding garden above them, the pavilion of Villanueva behind it.
Walks, basins and most beds are those of the street map, the narrow beds and the crowns of the trees those of the picture from the air. The same places as src/city/botanico/places.ts."""
import math
from functools import lru_cache
from types import SimpleNamespace

import numpy as np
import shapely
from scipy import ndimage
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

# Beside the middle of the garden, and how far it is turned: u runs from the Paseo del Prado up to the pavilion, w to the south. The walks lean over a little on their way south.
ORIGIN, TURN, LEAN = (950.0, 787.0), -0.15, 0.0115
KERB = 0.13
GARDEN, MURILLO, PAVILION, PALMS, GLASS, SCHOOL, OFFICES, YARD_HOUSE = 15244804, 692839978, 194088940, 311392873, 194088938, 1187634902, 311393466, 1187634901
# The walls between the terraces: where they stand, how much lower than the slope the ground lies before each, where that begins; how long the steps are that lead through.
WALLS = [(8.6, 0.62, -66, 2.0), (45.0, 0.5, 8.6, 1.6), (88.4, 0.95, 45.0, 2.8)]
# Walks that lead from terrace to terrace, w and half their width; the widest is that from the royal gate to the pavilion.
AXIS, CROSSINGS, MAIN, SIDE = (-0.6, 3.1), (-111.4, -74.9, -38.3, 36.0, 73.9, 111.6), 1.8, 1.05
# Lengthwise walks as wide as those, by u.
LONG = (-79.2, -36.4, 4.0, 12.6, 46.9, 84.0)
# Within so many metres of its railing the garden lies as high as the street, and over so many more the terraces come about.
EDGE, FADE = 7.2, 7
# Rows of narrow beds: from u to u, their middles, half as deep.
NARROW, DEEP = [((-74.2, -60.6), (-104.0, -99.9, -95.6, -91.3, -87.2)), ((-56.8, -43.4), (-104.0, -99.9, -95.6, -91.3, -87.2)), ((-32, -18.6), (-104, -99.9, -95.6, -87.2)), ((-14.6, -4), (-104, -99.9, -87.2))], 1.15
# The same about some of the basins of the second terrace: the basin, on which sides of it the rows lie.
SCHOOLS, ROWS, REACH = [((28.9, -56.8), (-1, 1)), ((64.4, -56.3), (-1,)), ((64.4, -94.2), (1,)), ((29.4, 19.5), (1,)), ((64.9, 19.2), (-1, 1)), ((30.1, 55.4), (-1, 1)), ((65.3, 55.2), (1,))], (-12.4, -8.9, -5.4, 5.4, 8.9, 12.4), (2.1, 10.6)
NARROW += [(tuple(sorted((u + e * REACH[0], u + e * REACH[1]))), tuple(w + r for r in ROWS)) for (u, w), sides in SCHOOLS for e in sides]
# Roses grow in a long narrow bed at the foot of the first wall: across it from v to v, along it from w to w, but not about the statues before the wall.
ROSES, STATUES = ((5.95, 8.12), (-35.6, 73.0)), (-92.9, -20.3, 19.8, 92.6)
PLANE, ROUND, CONE, SMALL, PALM, MAGNOLIA, PINE, HOLM, CEDAR, FIR, COLUMN, OLD, TROUSERS = range(13)
# Trees with a label of their own: x, z, kind, height. The great elm with its two trunks is called El Pantalones.
NAMED = [(956, 720.8, TROUSERS, 21), (872.9, 774.2, PINE, 16), (901.7, 760.3, ROUND, 16.5), (927.2, 723.1, FIR, 13), (995.7, 849.8, CEDAR, 16.5), (1042.5, 857.3, ROUND, 15), (1006.8, 817.2, PINE, 16.5), (1000.8, 788.9, HOLM, 14.5), (1013.4, 855.9, OLD, 21),
         (1015.1, 694.4, COLUMN, 21), (1039.2, 776.9, ROUND, 16), (1018.3, 717.2, ROUND, 16.5), (1076.5, 760.1, PALM, 10), (1081.3, 766.1, PALM, 7.6), (1028.5, 769.9, PLANE, 16.5), (1050.3, 699.1, ROUND, 13), (1022.1, 683.5, ROUND, 12.5), (927.5, 673.2, SMALL, 4.6)]
# What grows in the wood between them, and how high.
WOOD = [(ROUND, 0.44, 10, 16), (PLANE, 0.62, 12, 16.5), (HOLM, 0.72, 7.5, 12), (CONE, 0.78, 10, 15), (SMALL, 0.86, 5.5, 8), (MAGNOLIA, 0.9, 7, 9.5), (CEDAR, 0.94, 13, 16.5), (FIR, 0.97, 12, 16), (PINE, 1, 11, 15)]


def place(u, w):
    """A place of the garden on the map."""
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def axes(x, z):
    """A place on the map in the axes of the garden."""
    c, s = math.cos(TURN), math.sin(TURN)
    return (x - ORIGIN[0]) * c + (z - ORIGIN[1]) * s, (z - ORIGIN[1]) * c - (x - ORIGIN[0]) * s


def plot(points):
    return Polygon([place(u, w) for u, w in points])


def leaning(u0, w0, u1, w1):
    """An oblong whose long sides lean over as the walks do."""
    return plot([(u0 + LEAN * w0, w0), (u1 + LEAN * w0, w0), (u1 + LEAN * w1, w1), (u0 + LEAN * w1, w1)])


def parts(shape):
    return [p for p in getattr(shape, "geoms", [shape]) if p.geom_type == "Polygon"] if not shape.is_empty else []


def area(streets, way):
    return Polygon(streets.line(streets.ways[way])).buffer(0)


@lru_cache(1)
def outline(streets):
    return area(streets, GARDEN)


@lru_cache(1)
def houses(streets):
    """What stands in the garden: the pavilion, the glasshouses, the school and the offices."""
    return {way: area(streets, way) for way in (PAVILION, PALMS, GLASS, SCHOOL, OFFICES, YARD_HOUSE)}


@lru_cache(1)
def gate(streets):
    """The Puerta de Murillo: a porch one rides through."""
    return area(streets, MURILLO)


def roses():
    """The beds of roses, from walk to walk."""
    (v0, v1), (w0, w1) = ROSES
    gaps = sorted([(w - half - 0.45, w + half + 0.45) for w, half in [AXIS, *((w, MAIN) for w in CROSSINGS)]] + [(w - 1.1, w + 1.1) for w in STATUES])
    out, at = [], w0
    for a, b in [*[g for g in gaps if g[1] > w0 and g[0] < w1], (w1, w1)]:
        if a - at > 3:
            out.append(leaning(v0, at, v1, a))
        at = max(at, b)
    return out


def crossings():
    """All flights of steps: which wall they lead through, w, half their width."""
    return [(k, w, half) for k in range(len(WALLS)) for w, half in [AXIS, *((w, MAIN) for w in CROSSINGS)] if not (k == 2 and abs(w) > 100)]


def lowered(streets):
    """How much lower than the slope of the hill the ground of the terraces lies, at places on the map."""
    whole = outline(streets)
    shapely.prepare(whole)
    rim = whole.exterior

    def by(x, z):
        x, z = np.asarray(x, float), np.asarray(z, float)
        u, w = axes(x, z)
        v, out = u - LEAN * w, np.zeros(np.shape(x))
        # To the millimetre on the wall itself: that belongs to the terrace below it.
        for wall, deep, start, _ in WALLS:
            here = (v > start + 1e-3) & (v <= wall + 1e-3)
            out = np.where(here, deep * np.clip((v - start) / (wall - start), 0, 1), out)
        inside = np.where(shapely.contains_xy(whole, x, z), shapely.distance(rim, shapely.points(x, z)), 0)
        return out * np.clip((inside - EDGE) / FADE, 0, 1)
    return by


def flight(streets, k, w):
    """The two ends of a flight of steps, at the foot and at the head, as functions of how far along the wall."""
    wall, _, _, run = WALLS[k]
    return wall - run, wall


def levels(streets, hill):
    """Grounds of the garden that lie at a height of their own, each a kerb below where one walks. hill: the heights of the slope without the terraces."""
    down = lowered(streets)
    out = []
    for k, w, half in crossings():
        foot, head = flight(streets, k, w)

        def sloping(x, z, foot=foot, head=head):
            u, q = axes(np.asarray(x, float), np.asarray(z, float))
            v = u - LEAN * q
            low, high = place(foot + LEAN * q, q), place(head + 0.004 + LEAN * q, q)
            t = np.clip((v - foot) / (head - foot), 0, 1)
            return (hill(*low) - down(*low)) * (1 - t) + (hill(*high) - down(*high)) * t
        out.append((leaning(foot, w - half, head, w + half), sloping))
    whole = outline(streets)
    # Water lies level, a little below the lowest place of its rim.
    for p in ponds(streets):
        rim = np.asarray(p.buffer(0.45).exterior.coords)
        low = float(np.min(hill(rim[:, 0], rim[:, 1]) - down(rim[:, 0], rim[:, 1]))) - 0.1
        out.append((p.buffer(0.45), lambda x, z, low=low: np.full(np.shape(x), low)))
    terraced = lambda x, z: hill(x, z) - down(x, z)
    ends = [-200, *(wall for wall, *_ in WALLS)]
    for a, b in zip(ends, ends[1:]):
        # Drawn between its two walls, so that no corner of a terrace takes the height of the one below or above it.
        out.append((leaning(a, -170, b, 170).intersection(whole), lambda x, z, a=a, b=b: terraced(*place(np.clip((q := axes(np.asarray(x, float), np.asarray(z, float)))[0], a + 0.004 + LEAN * q[1], b + LEAN * q[1]), q[1]))))
    last = WALLS[-1][0]
    return out + [(leaning(last, -170, 400, 170).intersection(whole), lambda x, z: hill(x, z))]


def terraced(land, x, z, streets):
    """The heights of the country with the terraces cut into them, a little deeper than they are drawn: the land never covers them. The slope as it was stays with whoever asks levels()."""
    down, out = lowered(streets), land.copy()
    whole = outline(streets)
    near = shapely.contains_xy(whole, x, z)
    px, pz = x[near], z[near]
    inside = shapely.distance(whole.exterior, shapely.points(px, pz)) > EDGE
    most = np.max([down(px + a, pz + b) for a in (-7, -3.5, 0, 3.5, 7) for b in (-7, 0, 7)], axis=0)
    out[near] -= np.where(inside & (most > 0.01), most + 0.15, 0)
    # Under its ponds it lies below the water, as far as the squares reach that it is drawn with.
    for p in ponds(streets):
        rim = np.asarray(p.buffer(0.45).exterior.coords)
        low = float(np.min([out.ravel()[np.argmin((x.ravel() - a) ** 2 + (z.ravel() - b) ** 2)] for a, b in rim])) - 0.6
        close = near & shapely.dwithin(p, shapely.points(x, z), 7.2)
        out[close] = np.minimum(out[close], low)
    return out


def walks(streets):
    """The walks, each as wide as it is: the great ones between the squares, the small ones within them, those that wind through the upper garden."""
    whole, out = outline(streets), []
    for way in streets.ways.values():
        if way.get("tags", {}).get("highway") not in ("footway", "path", "pedestrian", "steps"):
            continue
        line = streets.line(way)
        for a, b in zip(line, line[1:]):
            if not whole.contains(Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)):
                continue
            (u0, w0), (u1, w1) = axes(*a), axes(*b)
            u, w, long, across = (u0 + u1) / 2 - LEAN * (w0 + w1) / 2, (w0 + w1) / 2, abs(w1 - w0), abs(u1 - u0)
            if u > 86 or w < -112 and u > 8:
                out.append(LineString([a, b]).buffer(1.55, quad_segs=3))
                continue
            half = AXIS[1] if across > long and abs(w - AXIS[0]) < 1.5 else MAIN if across > long and min(abs(w - c) for c in (*CROSSINGS, -148.4)) < 1.6 or long > across and min(abs(u - c) for c in LONG) < 1.4 else SIDE
            straight = min(long, across) < 0.12 * max(long, across)
            out.append(LineString([a, b]).buffer(half, cap_style=3 if straight else 1, join_style=2, quad_segs=3))
    return unary_union(out)


@lru_cache(1)
def basins(streets):
    """The round basins of granite in the middle of the squares."""
    return [(x, z) for _, (x, z), _ in streets.points(lambda t: t.get("amenity") == "fountain") if outline(streets).contains(Point(x, z))]


@lru_cache(1)
def ponds(streets):
    """Water in the garden: the oval of Linnaeus, the long tank of the water wheel, the pond of the water plants, the small oval among the bonsai."""
    whole = outline(streets)
    return [p for p, _ in streets.areas(lambda t: t.get("natural") == "water") if whole.contains(p.representative_point())]


@lru_cache(1)
def laid(streets):
    whole, built = outline(streets), unary_union([*houses(streets).values()])
    pools = unary_union(ponds(streets))
    rounds = unary_union([Point(at).buffer(2.7, quad_segs=5) for at in basins(streets)])
    porch, front = plot([(-46.6, -152), (-29.1, -152), (-29.1, -139.6), (-46.6, -139.6)]), plot([(-88, -4.6), (-70, -4.6), (-70, 3.6), (-88, 3.6)])
    # Before the pavilion, round the glasshouses and the school and about the tank one walks on sand and slabs.
    before = plot([(141.4, -52), (156, -52), (156, 52), (147, 52), (141.4, 50)])
    yard = unary_union([area(streets, way).buffer(4, join_style=2) for way in (GLASS, SCHOOL, YARD_HOUSE, OFFICES)]).intersection(whole)
    between = unary_union([shape.buffer(2.2, join_style=2) for shape in (area(streets, PALMS), area(streets, PAVILION))])
    # Under the steps as far as they reach, or grass would grow out of them where the walk behind is narrower.
    steps = unary_union([leaning(wall - run - 0.3, w - half - 0.1, wall + 1.2, w + half + 0.1) for k, w, half in crossings() for wall, _, _, run in (WALLS[k],)])
    sand = unary_union([walks(streets), rounds, porch, front, before, between, steps]).intersection(whole)
    narrow = []
    for (u0, u1), rows in NARROW:
        for w in rows:
            narrow.append(leaning(u0, w - DEEP, u1, w + DEEP))
        sand = sand.union(leaning(u0 - 1, min(rows) - DEEP - 1, u1 + 1, max(rows) + DEEP + 1).intersection(whole))
    taken = unary_union([built, pools.buffer(0.45), yard, gate(streets)])
    sand = sand.difference(taken).difference(unary_union(narrow)).buffer(-0.25, join_style=2).buffer(0.25, join_style=2)
    green = whole.difference(taken).difference(sand).buffer(-0.3, join_style=2).buffer(0.3, join_style=2)
    # Beds are what lies within the patterns of the squares; under the trees between them grows grass.
    beds, turf = [], []
    for p in parts(green):
        u, w = axes(*p.representative_point().coords[0])
        v = u - LEAN * w
        (beds if v < 84 and -146 < w < 140 and 1.5 < p.area < 95 and not gate(streets).buffer(20).contains(p) else turf).append(p)
    rows = roses()
    beds, turf = [p for p in beds if not p.buffer(-0.5).is_empty], [q for p in turf for q in parts(p.difference(unary_union(rows))) if q.area > 2]
    beds += rows
    sand = whole.difference(unary_union([taken, *beds, *turf]))
    return SimpleNamespace(ground=whole.difference(unary_union([*houses(streets).values()])), beds=beds, turf=turf, soil=unary_union(beds), sand=sand, slabs=yard.difference(built), pools=pools.buffer(0.45), narrow=narrow)


@lru_cache(1)
def boxed(streets):
    """Lines of clipped box about the beds and along the walks, and how high each stands; nothing along the railing."""
    here, out = laid(streets), []
    # Nor among the houses of the yard.
    away = outline(streets).buffer(-2.4).difference(plot([(38, -166), (80, -166), (80, -147), (38, -147)]))
    narrow = unary_union(here.narrow)
    # None climbs over the walls between the terraces.
    between = unary_union([leaning(wall - 0.75, -170, wall + 0.35, 170) for wall, *_ in WALLS])
    for p, bed in [(q, bed) for all_, bed in ((here.beds, True), (here.turf, False)) for p in all_ for q in parts(p.difference(between))]:
        u, w = axes(*p.representative_point().coords[0])
        if narrow.contains(p.representative_point()) or not bed and u - LEAN * w > 86:
            continue
        for q in parts(p.buffer(-0.32, join_style=2)):
            if q.area < (1.2 if bed else 14):
                continue
            ring = shapely.simplify(q.exterior, 0.12)
            line = shapely.intersection(ring, away)
            whole = abs(line.length - ring.length) < 0.01
            pieces = [ring] if whole else [g for g in shapely.get_parts(shapely.line_merge(line)) if g.length > 1.5]
            out += [(1 if whole else 0, 0.42 if bed else 0.62, [(round(a, 2), round(b, 2)) for a, b in (g.coords[:-1] if whole else g.coords)]) for g in pieces]
    # Hedges of the upper garden, as the street map has them, kept off the walks.
    lawn = unary_union(here.turf).buffer(-0.35)
    for way in streets.ways.values():
        if way.get("tags", {}).get("barrier") == "hedge" and len(streets.line(way)) > 3 and outline(streets).contains(Point(streets.line(way)[0])):
            ring = Polygon(streets.line(way)).buffer(-0.4).intersection(lawn)
            out += [(1, 0.8, [(round(a, 2), round(b, 2)) for a, b in shapely.simplify(q.exterior, 0.15).coords[:-1]]) for q in parts(ring) if q.area > 0.6]
    return out


def edges(streets):
    """What is planted in the beds: [kind, outline]."""
    out, chance = [], np.random.default_rng(1781)
    narrow, roses_ = unary_union(laid(streets).narrow), unary_union(roses())
    for p in laid(streets).beds:
        rows = narrow.contains(p.representative_point())
        kind = chance.choice(["silver", "rosemary", "flower", "shrub"], p=[0.25, 0.3, 0.2, 0.25]) if rows else chance.choice(["flower", "shrub", "rosemary", "silver", "meadow", "rose"], p=[0.16, 0.34, 0.14, 0.1, 0.1, 0.16])
        kind = "rose" if roses_.contains(p.representative_point()) else kind
        inner = p.buffer(-0.12 if rows else -0.62, join_style=2)
        out += [[str(kind), [[round(a, 2), round(b, 2)] for a, b in shapely.simplify(q.exterior, 0.1).coords[:-1]]] for q in parts(inner) if q.area > 0.8]
    return out


@lru_cache(1)
def trees(streets, seen):
    """The wood over the garden: where the picture from the air is dark with leaves a tree every few metres, none in the patterns of the squares; and those everybody comes to see. x, z, kind, height.
    seen: gives the picture from the air as rows of grey, points to a metre, and where its first point lies."""
    here, chance = laid(streets), np.random.default_rng(1755)
    grey, per, left, top = seen()
    dark = ndimage.uniform_filter(grey, int(3 * per))
    room = unary_union([p.buffer(-1.25) for p in here.turf])
    # Large beds bear a tree or two.
    room = unary_union([room, *(p.buffer(-1.3) for p in here.beds if p.area > 30)]).difference(unary_union([Point(x, z).buffer(9 if kind == TROUSERS else 6.2) for x, z, kind, _ in NAMED]))
    room = room.difference(unary_union([shape.buffer(3) for shape in houses(streets).values()])).difference(gate(streets).buffer(4))
    # One looks from the axis to the pavilion, over the pond of Linnaeus.
    room = room.difference(plot([(88, -9), (146, -14), (146, 12), (88, 7)]))
    shapely.prepare(room)
    x0, z0, x1, z1 = room.bounds
    out, cells = [[x, z, kind, high] for x, z, kind, high in NAMED], {}
    keep = lambda x, z: cells.setdefault((int(x // 5), int(z // 5)), []).append((x, z))
    for x, z in chance.uniform((x0, z0), (x1, min(z1, 900)), (60000, 2)):
        if not shapely.contains_xy(room, x, z):
            continue
        r, c = int((z - top) * per), int((x - left) * per)
        if not (0 <= r < dark.shape[0] and 0 <= c < dark.shape[1]) or dark[r, c] > 74:
            continue
        if any(math.dist((x, z), p) < 5.6 for i in (-2, -1, 0, 1, 2) for j in (-2, -1, 0, 1, 2) for p in cells.get((int(x // 5) + i, int(z // 5) + j), [])):
            continue
        keep(x, z)
        k = chance.random()
        kind, _, low, high = next(row for row in WOOD if k <= row[1])
        out.append([x, z, kind, chance.uniform(low, high)])
    return [[round(float(x), 2), round(float(z), 2), kind, round(float(high), 1)] for x, z, kind, high in out]


@lru_cache(1)
def closed(streets):
    whole = outline(streets).union(gate(streets)).buffer(0.8)
    shapely.prepare(whole)
    return whole


def ours(streets, x, z):
    """Whether a tree, a lamp, a bench or a basin of the lists would stand where all is furnished piece by piece, see src/city/botanico/."""
    return bool(shapely.contains_xy(closed(streets), x, z))


def told(streets):
    """What the garden is built from, for src/city/botanico/."""
    two = lambda pts: [[round(a, 2), round(b, 2)] for a, b in pts]
    return dict(rim=two(shapely.simplify(outline(streets).exterior, 0.05).coords[:-1]), box=[[whole, high, line] for whole, high, line in boxed(streets)], basins=two(basins(streets)), beds=edges(streets), ponds=[two(shapely.simplify(p.exterior, 0.08).coords[:-1]) for p in ponds(streets)])
