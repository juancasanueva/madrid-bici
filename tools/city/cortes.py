"""The Congreso de los Diputados and the Plaza de las Cortes before it: where the house stands, the bed with the hedge about the eastern end of the square, and its trees.
The same places as src/city/cortes/places.ts, from the street map and the picture from the air."""
import math
from functools import lru_cache
from types import SimpleNamespace

import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

# The middle of the six columns; u runs along the front to the east, w into the square.
ORIGIN, TURN = (491.6, 221.3), 0.3379
# The front with both wings, the sides, the round end of the chamber behind; the porch is open between its columns.
BODY = [(-27.7, -2.3), (-9.9, -2.3), (-9.9, -1.2), (9.9, -1.2), (9.9, -2.3), (27.9, -2.3), (28.2, -62.5), (15.8, -62.5), (15.8, -68.4), (-13.7, -68.4), (-13.7, -62.7), (-26.8, -62.7)]
PORCH = (-10.2, -1.3, 10.2, 6.4)
# The square lies between the street before the house, the one to the south-east and the houses in the west.
SQUARE = [(-13.4, 20.4), (52, 20.4), (57.6, 24.4), (56.4, 29.4), (18, 66.4), (3.4, 79), (-1, 77), (-14.8, 30)]
# A hedge round its eastern end, and how wide its bed is.
HEDGE, BED = [(27.7, 24.7), (44.2, 25.2), (48.4, 25.8), (50.3, 26.6), (51.6, 27.6), (51.8, 28.7), (50.8, 31), (46.3, 35), (24.5, 54.4)], 0.62
PLANE, ROUNDED, HOLM, CEDAR = 0, 1, 7, 8
# u, w, kind, height: old cedars and holm oaks before the houses in the west, broad crowns along the south.
SINGLE = [(0.6, 29.6, CEDAR, 14.5), (15.9, 32.2, CEDAR, 17.5), (9.2, 28.8, HOLM, 9.5), (-2.3, 37.9, CEDAR, 11), (5, 37.4, ROUNDED, 12.5), (-8, 33.4, HOLM, 9.5), (-5.2, 46.4, HOLM, 9), (8.2, 52, PLANE, 13.5), (15.4, 49.6, ROUNDED, 11.5),
          (22, 53.8, PLANE, 12), (17.1, 58.4, CEDAR, 12), (33.2, 44.9, CEDAR, 12), (27, 45.4, ROUNDED, 9.5), (1.6, 58.6, PLANE, 12.5), (7, 63, PLANE, 12), (12.4, 60.4, HOLM, 8.5)]


def place(u, w):
    """A place of the square on the map."""
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def axes(x, z):
    """A place on the map in the axes of the house."""
    c, s = math.cos(TURN), math.sin(TURN)
    return (x - ORIGIN[0]) * c + (z - ORIGIN[1]) * s, (z - ORIGIN[1]) * c - (x - ORIGIN[0]) * s


def plot(points):
    return Polygon([place(u, w) for u, w in points])


@lru_cache(1)
def laid():
    ground, bed = plot(SQUARE), LineString([place(u, w) for u, w in HEDGE]).buffer(BED, join_style=1, cap_style=2)
    left, near, right, far = PORCH
    return SimpleNamespace(ground=unary_union([ground, plot([(left, near), (right, near), (right, far), (left, far)])]), soil=bed)


def trees():
    """x, z, kind, height."""
    return [[round(v, 2) for v in place(u, w)] + [kind, high] for u, w, kind, high in SINGLE]


def ours(x, z):
    """Whether a tree of the lists would stand where the square has its own, or none."""
    return laid().ground.buffer(3).contains(Point(x, z))


def open_(x, z):
    """Whether a lamp, a bench or a basin of the lists would stand where all is furnished piece by piece, see src/city/cortes/."""
    u, w = axes(x, z)
    return laid().ground.contains(Point(x, z)) or -30 < u < 30 and -3 < w < 10
