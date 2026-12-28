"""The Bolsa de Madrid over the Plaza de la Lealtad: where the house stands, its garden, the bed on the other side of its steps, and the planes of the pavement before it.
The same places as src/city/bolsa/places.ts, from the street map, the land register and the picture from the air."""
import math
from functools import lru_cache
from types import SimpleNamespace

import shapely
from shapely.geometry import Point, Polygon

# The middle of the porch, on the line its columns stand behind; u runs along the front to the south-east, w out to the square.
ORIGIN, TURN = (877.1, 143.35), 0.8745
# All the house stands on, from its left end against the clock as one looks at it: the front between the wings, which swing out to the square; the long sides; the round hall behind.
BODY = [(-32.5, 0.2), (-24.6, -2.3), (-24.6, -3.6), (24.6, -3.6), (24.6, -2.3), (32.5, 0.2), (47.6, -21.3), (24.1, -41), (14.9, -40.6), (14.7, -43.6), (13.6, -47.6), (10, -52.7), (3.5, -55.9), (-3.8, -56.1), (-10.2, -53.4), (-14.2, -48.6), (-15.2, -43.9), (-15.3, -40.8), (-20.4, -40.7), (-45.2, -9.9)]
# How far the arcades to both sides of the porch lie open, behind the front.
OPEN = -8.5
# The porch with its steps.
PORCH = (-15, -3.6, 15, 6.2)
# The garden under old trees behind the railing, with a paved court before the left wing, and the bed to the right of the steps; the railing stands on the outer edge of both.
GARDEN = [(-66.6, 17.2), (-48.4, -5), (-40.6, 2), (-36.6, 11.2), (-45.6, 16.7), (-56.6, 24.7), (-58.8, 24.1), (-62.6, 21.8)]
BED = [(15.2, -3.4), (24.2, -3.4), (24.2, 4.6), (15.2, 4.6)]
PLANE, ROUNDED, MAGNOLIA, HOLM, CEDAR = 0, 1, 5, 7, 8
# u, w, kind, height: the garden; old planes along the kerb to both sides, young ones before the steps, that the columns are seen between them.
SINGLE = [(-60.4, 17.2, HOLM, 10.5), (-53.6, 17.6, ROUNDED, 9), (-51.6, 7.4, CEDAR, 14), (-42.8, 9.6, MAGNOLIA, 8.8), (-57.4, 21.6, MAGNOLIA, 7.6), (-46.4, 0, HOLM, 9.5), (-41.4, 5.2, MAGNOLIA, 7.4), (19.6, 0.4, MAGNOLIA, 7.2),
          (-44.6, 23.4, PLANE, 15.5), (-34.6, 18.6, PLANE, 14.5), (-25.4, 15.4, PLANE, 16), (-9.6, 15, ROUNDED, 6.2), (-0.8, 15.6, ROUNDED, 5.8), (8, 16, ROUNDED, 6.4), (22.4, 14, PLANE, 15.5), (32, 11.4, PLANE, 16), (41, 8.6, PLANE, 14.5)]


def place(u, w):
    """A place before the house on the map."""
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def axes(x, z):
    """A place on the map in the axes of the house."""
    c, s = math.cos(TURN), math.sin(TURN)
    return (x - ORIGIN[0]) * c + (z - ORIGIN[1]) * s, (z - ORIGIN[1]) * c - (x - ORIGIN[0]) * s


def plot(points):
    return Polygon([place(u, w) for u, w in points])


def masses():
    """What stands of it in a few clear blocks, metres over the pavement at its left end: the front rooms behind the arcades, both wings with their sides, the hall."""
    left = [(-24.6, -2.3), (-32.5, 0.2), (-45.2, -9.9), (-20.4, -40.7), (-15.3, -40.8), (-15.2, -35.9), (-28.7, -19.8), (-24.6, OPEN)]
    right = [(24.6, -2.3), (24.6, OPEN), (31.7, -18.6), (33.1, -22.4), (15, -36.4), (14.9, -40.6), (24.1, -41), (47.6, -21.3), (32.5, 0.2)]
    hall = [(15.3, -18.2), (14.9, -40.6), *BODY[9:18], (-15.3, -18.2)]
    return [(20.2, plot(left)), (20.2, plot(right)), (20.2, plot([(-28.7, -19.8), (-24.6, OPEN), (24.6, OPEN), (31.7, -18.6)])), (16.2, plot(hall)), (20, plot([(-9, -23), (9, -23), (9, -44), (4, -50), (-4, -50), (-9, -44)]))]


@lru_cache(1)
def laid():
    left, back, right, front = PORCH
    return SimpleNamespace(garden=shapely.union_all([plot(GARDEN), plot(BED)]), porch=plot([(left, back), (right, back), (right, front), (left, front)]))


def trees():
    """x, z, kind, height."""
    return [[round(v, 2) for v in place(u, w)] + [kind, high] for u, w, kind, high in SINGLE]


def ours(x, z):
    """Whether a tree of the lists would stand where the house has its own, or none."""
    u, w = axes(x, z)
    return laid().garden.buffer(1).contains(Point(x, z)) or -46 < u < 46 and -4 < w < 17


def open_(x, z):
    """Whether a lamp, a bench or a basin of the lists would stand where all is furnished piece by piece, see src/city/bolsa/."""
    u, w = axes(x, z)
    return laid().garden.buffer(1).contains(Point(x, z)) or -38 < u < 32 and -9 < w < 9
