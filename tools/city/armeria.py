"""The Plaza de la Armería with the great court of the Royal Palace: level ground from arcade to arcade and up to the parapet over the park, the floor it is laid with, and what grows about it.
The same places as src/city/armeria/places.ts."""
import math
from functools import lru_cache
from types import SimpleNamespace

import numpy as np
import shapely
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union

# The middle of the gate, and how far the railing is turned: u runs along it to the east, w from the palace towards the cathedral.
ORIGIN, TURN = (-1012.3, 157.4), 0.0897
# The court between the arcades: from the front of the palace to the railing; the arcades themselves; the square up to the wall of the cathedral's wings.
COURT = dict(west=-54.2, east=55.45, north=-146.5, south=0)
ARCADES = {"west": -60.2, "east": 60.8, "from": -128.3, "to": -20.5}
SQUARE = dict(west=-67.5, east=72.6, north=0, south=56.4)
# Along the street: two beds with clipped cones, and a lawn.
BEDS, LAWN = [(73.7, 10.1, 78.4, 19.8), (73.7, 30.3, 78.4, 39.4)], (72.9, 41.3, 79.4, 51.4)
# Behind the parapet the ground falls to the park: grass, and trees whose crowns stay below the eye.
SLOPE = (-112, -1, -68.4, 51)
ROUNDED, SMALL, HOLM = 1, 3, 7
SINGLE = [(-88, 5, HOLM, 9), (-93, 14, ROUNDED, 11), (-87, 21, SMALL, 6.5), (-95, 27, HOLM, 10), (-88.5, 35, ROUNDED, 8.5), (-96, 42, ROUNDED, 12), (-103, 8, ROUNDED, 13), (-105, 21, HOLM, 12), (-106, 35, ROUNDED, 14), (-87.5, 46, HOLM, 8)]


def place(u, w):
    """A place of the square on the map."""
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def axes(x, z):
    """A place on the map in the axes of the square."""
    c, s = math.cos(TURN), math.sin(TURN)
    return (x - ORIGIN[0]) * c + (z - ORIGIN[1]) * s, (z - ORIGIN[1]) * c - (x - ORIGIN[0]) * s


def oblong(u0, w0, u1, w1):
    return Polygon([place(u, w) for u, w in box(u0, w0, u1, w1).exterior.coords[:-1]])


def terraced(land, x, z):
    """The heights of the country, smoothed, fall away long before the parapet: level up to there."""
    out, (u, w) = land.copy(), axes(x, z)
    out[(u > SQUARE["west"] - 5.8) & (u < COURT["east"] + 12) & (w > COURT["north"] - 3) & (w < SQUARE["south"] + 6)] = 0
    return out


@lru_cache(1)
def laid():
    beds, lawn = unary_union([oblong(*b) for b in BEDS]), oblong(*LAWN)
    flags = unary_union([oblong(ARCADES["west"], COURT["north"] - 1, ARCADES["east"], COURT["south"] + 1), oblong(SQUARE["west"], SQUARE["north"], SQUARE["east"], SQUARE["south"] + 1)])
    return SimpleNamespace(flags=flags, beds=beds, lawn=unary_union([lawn, oblong(*SLOPE)]), ground=unary_union([flags, beds.buffer(0.5), lawn, oblong(*SLOPE)]))


def trees():
    return [[round(v, 2) for v in place(u, w)] + [kind, high] for u, w, kind, high in SINGLE]


def ours(x, z):
    """Whether a tree, a lamp or a bench of the lists would stand where all is furnished piece by piece."""
    return laid().ground.contains(Point(x, z))
