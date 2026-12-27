"""The Plaza de Cibeles: the pool of its fountain with a ring of flowers about it, the beds and islands between the lanes, the pale slabs
before the garden of the Palacio de Buenavista, and the old trees behind its railing. Measured in the picture from the air and in a
photograph from the tower of the palace, laid flat on the map. The same places as src/city/cibeles/places.ts."""
import math
from functools import lru_cache

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

# The middle of the fountain, its pool with the rim, and the bed of flowers that runs round it but for two steps.
MIDDLE, POOL, RING = (801.2, -131.6), 15.2, (15.3, 16.62)
STEPS, STEP = (-7, 185), 1.1


def polar(r, degrees):
    """From east towards south, as one reads it off the map."""
    a = math.radians(degrees)
    return MIDDLE[0] + r * math.cos(a), MIDDLE[1] + r * math.sin(a)


def bow(a, b):
    """The bed from one angle to another, a step's breadth kept free at both ends."""
    gap = math.degrees(STEP / 2 / RING[0])
    turn = np.linspace(a + gap, b - gap, max(8, round((b - a) / 5)))
    return Polygon([polar(RING[1], t) for t in turn] + [polar(RING[0], t) for t in turn[::-1]])


# Beds: flowers, clipped shrubs, or lawn with flowers in its midst.
LONG = Polygon([(747.9, -120.4), (749.4, -118.9), (751, -119.3), (756.3, -125.4), (760.3, -131.4), (759.6, -133.4), (757, -133.6), (753.7, -131.9)])
NOSE = Polygon([(857.2, -150.3), (862.4, -150.8), (864.6, -149.4), (865.4, -147), (864.4, -145.2), (860.2, -143.7), (856.1, -142.4)])
FLOWERS = [bow(STEPS[0], STEPS[1]), bow(STEPS[1], STEPS[0] + 360), Polygon([(778, -122.8), (781.3, -116.8), (775.2, -116.6), (774.5, -117.1), (774.4, -118)]),
           LONG.buffer(-0.95), NOSE.buffer(-1.5)]
SHRUBS = [Polygon([(838.3, -136.8), (840.9, -149.9), (843.8, -149.9), (839.3, -136.6)]), Polygon([(732, -125.3), (741, -128), (739.7, -124.9), (738.4, -124.3), (732.6, -123.4)]), Polygon([(732.6, -121.6), (738.6, -122.3), (739.8, -121.6), (739.2, -118.9), (733, -119.7)])]
LAWNS = [LONG, NOSE]
# The island with the memorial between the two roads of the Calle de Alcalá, and the strip of pavement that begins there.
ISLAND = Polygon([(742.4, -128.4), (741, -128.9), (727, -124.8), (715.5, -121.4), (700, -117.9), (700, -115.5), (712, -117.4), (728, -118.2), (740, -117.6), (741.6, -118)])
STRIP = LineString([(700, -116.7), (686, -113.4), (657, -106.3), (616, -96.2), (611.2, -95)])
KERBED = unary_union([ISLAND, STRIP.buffer(1.15), Polygon([(597.6, -92.4), (602.6, -93.4), (602.6, -91), (597.6, -90.2)]).buffer(0.2), LONG.buffer(0.45), NOSE.buffer(0.45), SHRUBS[0].buffer(0.45), Point(MIDDLE).buffer(RING[1] + 0.32, 48)])
# Pale slabs: along the railing of Buenavista, on the point of the bus stops, on the round corner of the island and the way across it.
FENCE = [(638.5, -127.5), (658.2, -131.6), (694.7, -139.4), (729.6, -146.9), (744.6, -150.1), (749.8, -162.1), (755.5, -170.5), (760.4, -175.3), (771.6, -182.4), (788.9, -229.9), (794.5, -245.3)]
SLABS = unary_union([Polygon(FENCE + [(800, -245), (778, -182), (762, -160), (752, -140), (712, -128), (638, -112)]), Polygon([(760, -145), (770, -148), (796, -166), (772, -163.6), (762, -156)]),
                     Polygon([(814.2, -148.6), (817.4, -149.5), (821, -146), (821.5, -141), (819.4, -140.9), (817.2, -143.6)]), Polygon([(777.7, -124), (779.2, -123.1), (785.7, -129.4), (785, -131.4)]), ISLAND])
# The two roads of Alcalá west of the square have three lanes each, and lie a little farther apart than the street map has it; north of the fountain there are four.
ROADS = {4346299: (3, 10.3), 112538828: (3, 10.3), 131443347: (4, 13.6)}
MOVED = {13620318681: (0, -1.2), 21970158: (0, -1.2), 25891942: (-0.3, -1), 12802978719: (0, -0.6), 13620318682: (0.8, 1.5), 1278839010: (0.8, 1.3)}
# Tall lamps with six arms, built by the game.
MASTS = [(803.2, -90.9), (802.7, -92.6), (785.3, -93.8), (764.1, -97.3), (827.4, -82.2), (750.4, -119.5)]

GARDEN = Polygon([(640, -130), (658.2, -133.6), (694.7, -141.4), (729.6, -148.9), (743.4, -152), (748, -163), (754, -172.3), (759.2, -177.2), (769.8, -184.2), (786, -228), (760, -232), (722, -244), (640, -243.5)])
CEDAR, HOLM, CYPRESS, STREET, PLANE = 8, 7, 2, 1, 0
APART = 6.6


def shifting(streets, ways):
    """Moves a few points of the streets to where the asphalt lies, before anything is laid along them."""
    for node, (dx, dz) in MOVED.items():
        if node in streets.at:
            x, z = streets.at[node]
            streets.at[node] = (x + dx, z + dz)
    for way in ways:
        if way["id"] in ROADS:
            way["lanes"], way["width"] = ROADS[way["id"]]


def planted():
    """What is planted, by its kind."""
    return [("flower", p) for p in FLOWERS] + [("row", p) for p in SHRUBS]


def edges():
    """The outlines the game plants: kind and corners against the clock as seen from above."""
    return [[kind, [[round(x, 2), round(z, 2)] for x, z in shapely.geometry.polygon.orient(p, -1).exterior.coords[:-1]]] for kind, p in planted()]


SOIL = unary_union([p for _, p in planted()])
GREEN = unary_union(LAWNS).difference(SOIL)
BASIN = Point(MIDDLE).buffer(20)


@lru_cache(1)
def trees():
    """The old garden of Buenavista: cedars and holm oaks with a few cypresses, dark all year; x, z, kind, height."""
    chance = np.random.default_rng(16)
    out = []
    paths = [LineString([(664, -152), (668, -176), (682, -190), (690, -196), (686, -214), (676, -240)]), LineString([(664, -152), (656, -138)]), LineString([(741, -164), (757, -186)]), LineString([(694.7, -139.4), (689, -172)])]
    way = unary_union([p.buffer(w) for p, w in zip(paths, (4, 6, 1.6, 3.4))] + [box(640, -243, 720, -236), Polygon([(640, -128), (640, -152), (657, -152), (662, -132)])])
    left, top, right, low = GARDEN.bounds
    for i in range(int((right - left) / APART) + 1):
        for j in range(int((low - top) / APART / 0.866) + 1):
            dx, dz, what, high = chance.random(4)
            x, z = left + (i + (j % 2) / 2 + (dx - 0.5) * 0.55) * APART, top + (j + (dz - 0.5) * 0.55) * APART * 0.866
            p = Point(x, z)
            if not GARDEN.buffer(-1.6).contains(p) or way.contains(p) or what > 0.93:
                continue
            kind = CEDAR if what < 0.34 else HOLM if what < 0.62 else STREET if what < 0.8 else PLANE if what < 0.86 else CYPRESS
            tall = {CEDAR: (12.5, 17), HOLM: (7.5, 11), STREET: (10, 13.5), PLANE: (13, 16), CYPRESS: (8, 13)}[kind]
            out.append([round(x, 2), round(z, 2), kind, round(tall[0] + (tall[1] - tall[0]) * high, 1)])
    return out


def ours(x, z):
    """Whether the square has its own trees there, or none."""
    p = Point(x, z)
    return GARDEN.contains(p) or BASIN.contains(p) or KERBED.contains(p)


def open_(x, z):
    """Whether a lamp, a bench or a basin of the lists would stand where the square is furnished piece by piece, see src/city/cibeles/."""
    return BASIN.contains(Point(x, z)) or KERBED.contains(Point(x, z)) or any(math.dist((x, z), at) < 2.5 for at in MASTS)
