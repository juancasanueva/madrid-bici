"""The Plaza de Cánovas del Castillo with the fountain of Neptuno, and the woods and gardens of the Paseo del Prado down to the museum: the
ring of flowers about the pool, the islands between the lanes by their mapped kerbs, the plane trees of the promenade and the cedars before
the museum as the picture from the air shows them. The same places as src/city/prado/places.ts."""
import math
from functools import lru_cache
from types import SimpleNamespace

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

# The middle of the fountain, its pool with the rim, the bed of flowers about it, and the kerb.
MIDDLE, RIM, RING, KERB = (707.6, 319.6), 17.5, (17.66, 19.3), 19.72
# Clipped shrubs like balls and white flagpoles in threes stand in the bed, by their angle from east towards south.
BALLS, BALL = (8, 32, 56, 98, 122, 146, 168, 232, 258, 292, 318, 342), 1.05
# Islands of the street map: roses, lawn, bare, and the platforms of the buses.
ROSES, LAWN, BARE, STOPS = (261625025, 261625027), (261625026, 319609038), (431770333,), (319609013, 319609014)
# Asphalt reaches from kerb to kerb inside this line, which stays within the kerbs of the pavements all round.
ROUND = Polygon([(676, 296), (690, 293.5), (712, 288.5), (728, 281), (745, 278), (757, 281), (762, 300), (764, 322), (757, 340), (730, 345.5), (712, 349), (697, 351), (690, 358), (683, 363), (672, 359.5), (660, 355), (655.5, 349), (651.4, 322), (652.4, 314), (660, 306), (668, 299)])
# Tall lamps with six arms, built by the game.
MASTS = [(660.2, 323.8), (731.6, 270.6), (747.2, 312.9), (727.4, 359.6), (679.4, 356.2), (683.6, 285.4)]

# The museum: the middle of its portico on the ground, and the way it looks. u to the right and w outwards for someone looking at it.
MUSEUM, TURN = (844.2, 489), 0.1575
# The woods of the promenade between its two roads, and the clearing in them opposite the museum.
WOODS, CLEARING = (4349012, 15244847, 311106574), Polygon([(741, 466), (757, 466), (772, 488), (788, 486), (788, 514), (762, 514), (750, 498), (741, 482)])
PLAY = Polygon([(706, 226), (742, 230), (742, 268), (722, 262)])
# Planes also stand in the paving of both corners towards Cibeles.
GROVES = [Polygon([(670, 228), (716, 228), (720, 246), (712, 255), (694, 260), (677, 266)]), Polygon([(768, 270), (786, 266), (795, 266), (797, 306), (788, 308), (788, 328), (778, 329), (774, 316), (773, 300), (769, 285)])]
# Roads about the fountain that have fewer lanes than the street map says, as wide as the asphalt between the kerbs, and lie a little farther out.
ROADS = {335735818: (4, 13.5), 302580241: (5, 16.7), 30674619: (4, 13.5)}
MOVED = {1209330304: (0, 0.8), 3428425000: (0, 0.8), 26486548: (0, 0.7), 435728899: (0, 0.4)}
PLANE, STREET, CYPRESS, HOLM, CEDAR = 0, 1, 2, 7, 8
APART = 9.9
# The rows of planes along the museum's side of the road.
ROWS = [((793.4, 387), (801, 437)), ((801.8, 444), (807, 482)), ((811.4, 507), (817.4, 546)), ((819, 553), (825, 588)), ((786, 391), (799.4, 480)), ((804.6, 508), (817, 588))]
# Single trees before the museum and about Murillo's garden: x, z, kind, height.
SINGLE = [(805.6, 388, CEDAR, 13), (816.5, 391.6, STREET, 11), (807, 405, CEDAR, 13.5), (819.6, 403, HOLM, 9), (810, 421.7, CEDAR, 15), (822, 420, CEDAR, 10.5), (815.4, 446.4, CEDAR, 19), (825.6, 451, CEDAR, 16), (816.4, 468.4, CEDAR, 21),
          (826.6, 510.8, CEDAR, 17), (836, 516.6, HOLM, 14), (828, 533, CEDAR, 11), (831.4, 561, HOLM, 9.5), (843.4, 557.8, HOLM, 9), (839, 579, CEDAR, 14), (846.4, 591, HOLM, 11.5),
          (867.5, 602, HOLM, 9.5), (871, 621.5, HOLM, 8), (889.5, 623, CEDAR, 10.5), (901, 611, HOLM, 8.5), (895.5, 600, CYPRESS, 5.5), (872.6, 375.4, CEDAR, 18.5),
          (692, 284.4, HOLM, 7), (706.4, 280.5, HOLM, 7.6), (715.6, 277.7, HOLM, 7.2), (725.4, 271.8, HOLM, 7.8)]


def shifting(streets, ways):
    """Moves a few points of the streets to where the asphalt lies, before anything is laid along them."""
    for node, (dx, dz) in MOVED.items():
        if node in streets.at:
            x, z = streets.at[node]
            streets.at[node] = (x + dx, z + dz)
    for way in ways:
        if way["id"] in ROADS:
            way["lanes"], way["width"] = ROADS[way["id"]]


def polar(r, degrees):
    """From east towards south, as one reads it off the map."""
    a = math.radians(degrees)
    return MIDDLE[0] + r * math.cos(a), MIDDLE[1] + r * math.sin(a)


def walked(u, w):
    """A place before the museum, on the map."""
    c, s = math.cos(TURN), math.sin(TURN)
    return MUSEUM[0] + u * s - w * c, MUSEUM[1] + u * c + w * s


def plot(u0, u1, w0, w1):
    return Polygon([walked(u, w) for u, w in ((u0, w0), (u1, w0), (u1, w1), (u0, w1))])


GARDEN = plot(-104, 103, 2.2, 52)
OVAL = plot(108, 144, -45, 8)
BASIN = Point(MIDDLE).buffer(KERB, 64)


def bows():
    """The ring of flowers from ball to ball."""
    gap = math.degrees(BALL / ((RING[0] + RING[1]) / 2))
    out = []
    for a, b in zip(BALLS, BALLS[1:] + (BALLS[0] + 360,)):
        turn = np.linspace(a + gap, b - gap, max(4, round((b - a) / 4)))
        out.append(Polygon([polar(RING[1], t) for t in turn] + [polar(RING[0], t) for t in turn[::-1]]))
    return out


@lru_cache(1)
def laid(streets):
    area = lambda i: Polygon(streets.line(streets.ways[i])).buffer(0)
    roses, lawn, bare, stops = ([area(i) for i in ways] for ways in (ROSES, LAWN, BARE, STOPS))
    islands = unary_union([p.buffer(0.4) for p in roses + lawn] + bare + stops + [BASIN])
    beds = bows() + [p.buffer(-1.1) for p in roses]
    return SimpleNamespace(islands=islands, beds=beds, soil=unary_union(beds + [Point(MIDDLE).buffer(RING[1], 64).difference(Point(MIDDLE).buffer(RING[0], 64))]), lawn=unary_union([p.buffer(-0.12) for p in lawn] + [p.buffer(-0.12).difference(p.buffer(-1.1)) for p in roses]),
                           woods=unary_union([area(i) for i in WOODS]))


def asphalt(streets, carriage):
    """The carriageway round the fountain from kerb to kerb."""
    here, near = laid(streets), ROUND.buffer(10)
    carriage = carriage.union(ROUND.difference(here.islands)).difference(here.islands)
    # Only here, and set in to the millimetre: the kerbs of the rest of the city keep the corners they have. Corners closer than a hand would only crumble the kerb.
    smooth = shapely.simplify(carriage.intersection(near.buffer(4)).buffer(-0.7, quad_segs=4).buffer(0.7, quad_segs=4), 0.006)
    return shapely.union_all([carriage.difference(near), smooth.intersection(near)], grid_size=0.001)


def edges(streets):
    """The outlines the game plants: kind and corners against the clock as seen from above."""
    return [["flower", [[round(x, 2), round(z, 2)] for x, z in shapely.geometry.polygon.orient(shapely.simplify(p, 0.02), -1).exterior.coords[:-1]]] for p in laid(streets).beds]


@lru_cache(1)
def trees(streets):
    """The planes of the promenade, close enough for their crowns to meet, and the single trees before the museum; x, z, kind, height."""
    chance, out = np.random.default_rng(23), []
    ways = unary_union([LineString(streets.line(w)).buffer(1.7) for w in streets.ways.values() if w.get("tags", {}).get("highway") in ("footway", "path", "pedestrian", "cycleway", "steps", "service") and len(streets.line(w)) > 1])
    wood = laid(streets).woods.buffer(-1.2).difference(unary_union([ways, CLEARING, PLAY])).union(unary_union(GROVES).difference(ways))
    shapely.prepare(wood)
    left, top, right, low = wood.bounds
    for i in range(int((right - left) / APART) + 1):
        for j in range(int((low - top) / APART / 0.866) + 1):
            dx, dz, what, high = chance.random(4)
            x, z = left + (i + (j % 2) / 2 + (dx - 0.5) * 0.4) * APART, top + (j + (dz - 0.5) * 0.4) * APART * 0.866
            if what < 0.94 and wood.contains(Point(x, z)):
                out.append([round(x, 2), round(z, 2), PLANE, round(15.5 + 5 * high, 1)])
    for a, b in ROWS:
        many = round(math.dist(a, b) / 9.6)
        for k in range(many + 1):
            x, z = a[0] + (b[0] - a[0]) * k / many + chance.uniform(-0.4, 0.4), a[1] + (b[1] - a[1]) * k / many + chance.uniform(-0.5, 0.5)
            out.append([round(x, 2), round(z, 2), PLANE, round(14.5 + 4.5 * chance.random(), 1)])
    return out + [list(t) for t in SINGLE]


ROWED = unary_union([LineString(r).buffer(5) for r in ROWS] + GROVES)


def ours(streets, x, z):
    """Whether a tree of the lists would stand where these grounds have their own, or none."""
    p = Point(x, z)
    return laid(streets).islands.contains(p) or laid(streets).woods.contains(p) or GARDEN.contains(p) or OVAL.contains(p) or ROWED.contains(p) or CLEARING.contains(p) or math.dist((x, z), (872.6, 375.4)) < 6


def open_(streets, x, z):
    """Whether a lamp, a bench or a basin of the lists would stand where the square is furnished piece by piece, see src/city/prado/."""
    p = Point(x, z)
    return laid(streets).islands.buffer(0.4).contains(p) or any(math.dist((x, z), at) < 3 for at in MASTS) or OVAL.contains(p)
