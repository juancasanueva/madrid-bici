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
LAWNS = unary_union([oblong(u0, w0, u1, w1) for w0, w1 in ((-55.8, -46.3), (45.3, 54.8)) for u0, u1 in ((-49.6, -15.6), (-9.8, 9.2), (14.8, 37.4))])
# Bare beds by the palace, and the squares of earth in the raised beds of the curve.
EARTH = unary_union([oblong(-69.3, -56, -55.6, -46.2), oblong(-69.3, 46, -55.6, 54.6)])
# From the palace to the monument one walks on slabs.
WAY = oblong(-56, -4.15, -4.4, 4.15)
PLATFORM = oblong(-4.7, -13, 4.7, 13)
BAILEN = oblong(-116, -82, -55.4, 82).difference(SIDES)
OPERA = unary_union([ring(CURVE, 90, 63), oblong(41, -62, 60, -36), oblong(39, 36, 60, 62)]).difference(GARDEN)
SQUARE = unary_union([BAILEN, OPERA, WAY, PLATFORM]).difference(EARTH).buffer(0)
SAND = unary_union([GARDEN, SIDES]).difference(unary_union([SQUARE, EARTH])).buffer(0)
GROUND = unary_union([SQUARE, SAND, EARTH, LAWNS, WOODS]).buffer(0.02)

# What grows in the beds: magnolias in the middle, and trees cut round between the garden and the outer beds. u, w, how high.
MAGNOLIA, ROUND = 5, 6
MAGNOLIAS = [(-42, -25, 8.2), (-22.5, -25.8, 8.8), (0, -25, 9), (31, -23, 9.4), (38, 0, 8.8), (-43, 24, 8.8), (-24, 24.5, 9), (0, 24.5, 9.4), (32, 23.5, 9.6)]
ROUNDS = [(-43, -43, 5.6), (-31, -43, 6.6), (-18.5, -43, 5.8), (-10, -43, 5.8), (15.5, -43, 5.4), (22, -43, 5.8), (29.5, -43, 5.6),
          (-50, 42, 6.2), (-38, 42, 5.4), (-25, 42.5, 6.4), (-4, 42.4, 6.6), (5, 42.4, 6.6), (17.5, 42.5, 6.4), (31.5, 42.5, 4.8), (36, 42, 4.4)]
# The woods on both sides are planes set in rows; south of them single trees stand on the sand.
PLANE, STREET, APART = 0, 1, 7.1
SINGLE = [(-30, 92, 12), (-17, 86, 9), (24, 89, 10), (6, 97, 9), (11, 105, 9), (-6, 111, 8), (6, 118, 9), (25, 107, 9), (28, 117, 9), (-37, 115, 8), (-26, 119, 7), (15, 119, 8)]


def rows():
    """A tree every seven metres, never quite in line."""
    dice, inner, out = np.random.default_rng(12), WOODS.buffer(-1.4), []
    for w in np.arange(-122, 116, APART):
        for u in np.arange(-68, 42, APART):
            du, dw = dice.uniform(-0.5, 0.5, 2)
            if inner.contains(Point(place(u + du, w + dw))):
                out.append((u + du, w + dw, 0))
    return out


def trees():
    """Those of the square, as the list of the city keeps them: x, z, kind, height."""
    some = ((MAGNOLIA, MAGNOLIAS), (ROUND, ROUNDS), (PLANE, rows()), (STREET, SINGLE))
    return [[*(round(float(v), 2) for v in place(u, w)), kind, high] for kind, list_ in some for u, w, high in list_]


def ours(x, z):
    """Whether a tree of the lists would stand where the garden has its own, or where the square is open."""
    p = Point(x, z)
    return GARDEN.contains(p) or LAWNS.contains(p) or EARTH.contains(p) or SIDES.contains(p) or BAILEN.contains(p)
