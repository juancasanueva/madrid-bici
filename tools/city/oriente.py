"""The Plaza de Oriente, measured in the picture from the air: what lies on its floor and what grows there. Places are metres
in the axes of the garden: u from the monument to the opera, w from the middle way to the south. The same axes as
src/city/oriente/places.ts."""
import math

import numpy as np
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union

ORIGIN, TURN = (-820.2, -33.0), 0.0912


def place(u, w):
    """A place of the garden on the map."""
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def laid(points):
    return Polygon([place(u, w) for u, w in points])


def oblong(u0, w0, u1, w1):
    # Long sides in short pieces, or they would not follow what is cut along a curve.
    return laid(box(u0, w0, u1, w1).segmentize(5).exterior.coords[:-1])


def ring(near, far, half):
    """Part of a ring about the monument, on the side of the opera, as far as `half` to the north and south."""
    a = [math.asin(half / far) * t for t in np.linspace(-1, 1, 25)]
    b = [math.asin(min(half / near, 1)) * t for t in np.linspace(1, -1, 25)]
    return laid([(far * math.cos(t), far * math.sin(t)) for t in a] + [(near * math.cos(t), near * math.sin(t)) for t in b])


# The garden ends where the raised beds begin, on a curve about the monument.
CURVE = 54.3
GARDEN = unary_union([laid([(-55.4, -40), *[(CURVE * math.cos(t), CURVE * math.sin(t)) for t in np.linspace(-0.744, 0.744, 25)], (-55.4, 40)]),
                      oblong(-55.4, -63.5, 42, -36), oblong(-55.4, 36, 40, 63.5)])
# Trees between hedges, one walks round them on sand.
NORTH = [oblong(-45.7, -78, -2.4, -64.5), oblong(-44, -124.7, -2.5, -110),
         laid([(1, -64.6), (0.6, -77.8), (23.5, -77.8), (23.4, -91.2), (41.9, -91.7), (41.9, -64.6)]),
         laid([(41.8, -97), (23.8, -96.7), (23.6, -110.1), (1.4, -109.7), (1.1, -124.7), (41.8, -124.7)]),
         laid([(-48, -124.6), (-48.2, -109.5), (-58.3, -109.6), (-58.8, -77.8), (-49.7, -77.6), (-49.9, -64.5), (-70, -64.5), (-70, -124.6)])]
SOUTH = [oblong(-39.4, 63.1, -2.8, 76.6), oblong(1.5, 63.1, 33.5, 76.3),
         laid([(-44.5, 62.9), (-44.5, 76.4), (-52.4, 76.4), (-52.2, 102.9), (-46.2, 102.9), (-46.1, 115.7), (-68.6, 115.9), (-68.6, 62.9)])]
WOODS = unary_union(NORTH + SOUTH)
SIDES = unary_union([oblong(-70.5, -128, 43.5, -62), oblong(-69.5, 56, 38, 125)])
LAWNS = unary_union([oblong(u0, w0, u1, w1) for w0, w1 in ((-55.9, -46.3), (45.7, 55.3)) for u0, u1 in ((-49.9, -16), (-10.1, 8.9), (14.9, 37))])
# The beds along the curve before the opera: middle, how far its long side is turned, half its length. Flowers in the middle ones, lawn in the others.
BEDS = [(56.4, -12.4, 1.354), (57.2, -7.45, 1.441), (57.6, -2.5, 1.527), (57.6, 2.5, 1.614), (57.2, 7.45, 1.7), (56.4, 12.4, 1.787)]
TURF = [(54.2, -20.9, 1.13, 1.95), (51.9, -25.9, 1.13, 1.95), (49.5, -30.6, 1.07, 1.95), (46.9, -35.2, 1.07, 1.95), (45, -39.5, 1.5, 1.5), (44.4, -43.4, 1.571, 1.3),
        (53.8, 20.7, 1.99, 1.95), (51.8, 25.5, 2.0, 1.95), (49.4, 30.2, 2.07, 1.95), (46.5, 34.9, 2.12, 1.95), (44.8, 39.4, 1.64, 1.5), (44.3, 43.1, 1.571, 1.3)]


def bed(u, w, turn, long=2.0, deep=1.32):
    c, s = math.cos(turn), math.sin(turn)
    return laid([(u + a * c - b * s, w + a * s + b * c) for a, b in ((-long, -deep), (long, -deep), (long, deep), (-long, deep))])


# Beds of box with rings, before the ramps of the car park, and two more like leaves where the curve ends.
RINGS = [laid([(56.7, -19.3), (64.6, -21), (64.9, -23), (62.9, -31.2), (58.4, -30.9), (60, -26.6), (56.5, -23)]), laid([(56.4, 19.6), (64.6, 21.9), (61.1, 32.4), (58.6, 31.4), (60, 26.3), (56.4, 24.7)]),
         laid([(43.6, -46), (47.6, -46), (47.6, -49.5), (46, -52.3), (44.3, -53.6), (43.2, -53)]), laid([(42.9, 45.6), (47.2, 45.6), (47, 49), (46, 51.5), (43.6, 53.4), (42.9, 52.5)])]
GREENS = unary_union([bed(*b) for b in TURF])
# Bare beds by the palace, those with flowers and those with rings.
EARTH = unary_union([oblong(-69.3, -56, -55.6, -46.2), oblong(-69.3, 46, -55.6, 54.6), *[bed(*b) for b in BEDS], *RINGS])
# From the palace to the monument one walks on slabs.
WAY = oblong(-56, -4.15, -4.4, 4.15)
PLATFORM = oblong(-4.7, -13, 4.7, 13)
BAILEN = oblong(-116, -82, -55.4, 82).difference(SIDES)
OPERA = unary_union([ring(CURVE, 90, 63), oblong(41, -62, 60, -36), oblong(39, 36, 60, 62)]).difference(GARDEN)
# Cobbles in waves about the basins.
OVAL = laid([(14.9 * math.cos(a), 10.4 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 73)[:-1]])
SQUARE = unary_union([BAILEN, OPERA, WAY, PLATFORM, OVAL]).difference(unary_union([EARTH, GREENS])).buffer(0)
SAND = unary_union([GARDEN, SIDES]).difference(unary_union([SQUARE, EARTH])).buffer(0)
# Water: two halves of an oval with the monument on its platform between them, and two small basins with eight sides.
HALF = [(13.3 * math.cos(a), 8.9 * math.sin(a)) for a in np.linspace(-1, 1, 41) * math.acos(4.5 / 13.3)]
EIGHT = [(1.7 / math.cos(math.pi / 8) * math.cos((k + 0.5) * math.pi / 4), 1.7 / math.cos(math.pi / 8) * math.sin((k + 0.5) * math.pi / 4)) for k in range(8)]
BASINS = [laid(HALF), laid([(-u, w) for u, w in HALF[::-1]]), *[laid([(-32.9 + u, middle + w) for u, w in EIGHT]) for middle in (-25.3, 24.6)]]
WATER = unary_union(BASINS)
GROUND = unary_union([SQUARE, SAND, EARTH, LAWNS, WOODS, GREENS]).buffer(0.02)

# What grows in the beds: magnolias. u, w, how high.
MAGNOLIA = 5
MAGNOLIAS = [(-42, -25, 8.2), (-22.5, -25.8, 8.8), (0, -25, 9), (31, -23, 9.4), (38, 0, 8.8), (-43, 24, 8.8), (-24, 24.5, 9), (0, 24.5, 9.4), (32, 23.5, 9.6)]
# The woods on both sides are planes set in rows; south of them single trees stand on the sand.
PLANE, STREET, APART = 0, 1, 7.1
SINGLE = [(-30, 92, 12), (-17, 86, 9), (24, 89, 10), (6, 97, 9), (11, 105, 9), (-6, 111, 8), (6, 118, 9), (25, 107, 9), (28, 117, 9), (-37, 115, 8), (-26, 119, 7), (15, 119, 8)]


# Where no tree of a row may stand: the officer's monument, the stone planter.
CLEAR = [(-56.6, 92.4, 3.4), (4.85, -70.1, 4)]


def rows():
    """A tree every seven metres, never quite in line."""
    dice, inner, out = np.random.default_rng(12), WOODS.buffer(-1.4), []
    for w in np.arange(-122, 116, APART):
        for u in np.arange(-68, 42, APART):
            du, dw = dice.uniform(-0.5, 0.5, 2)
            if inner.contains(Point(place(u + du, w + dw))) and all(math.dist((u + du, w + dw), c[:2]) > c[2] for c in CLEAR):
                out.append((u + du, w + dw, 0))
    return out


def trees():
    """Those of the square, as the list of the city keeps them: x, z, kind, height."""
    some = ((MAGNOLIA, MAGNOLIAS), (PLANE, rows()), (STREET, SINGLE))
    return [[*(round(float(v), 2) for v in place(u, w)), kind, high] for kind, list_ in some for u, w, high in list_]


def ours(x, z):
    """Whether a tree of the lists would stand where the garden has its own, or where the square is open."""
    p = Point(x, z)
    return GARDEN.contains(p) or LAWNS.contains(p) or EARTH.contains(p) or SIDES.contains(p) or BAILEN.contains(p)


def open_(x, z):
    """Whether a lamp or a bench of the lists would stand where the square is furnished piece by piece, see src/city/oriente/."""
    return GROUND.contains(Point(x, z))
