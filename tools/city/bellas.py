"""The Círculo de Bellas Artes. It is built by hand over its whole plot.
The same places as src/city/bellas/places.ts, from the land register and photographs, in metres on the map."""
import math

from shapely.geometry import Point, Polygon

# About how high the pavement before it lies over the sea of the map where it is lowest.
FOOT = 5.5
CUT = [(533.43, 21.37), (528.46, 4.1), (526.33, 2.86), (527.26, 0.9), (516, -38.64), (487.9, -30.84), (491.7, -19), (499.5, 4.6), (507.5, 28.5)]
ALCALA = (516, -38.64), (487.9, -30.84)
RIERA = (527.26, 0.9), (516, -38.64)
# What stands on its roofs, seen from the Calle de Alcalá: from u to u, from w to w, how high over the sea.
TURRET = (20.45, 27.95, -11.25, -3.75, 65.5)
STEP = (6, 22.65, -32, -3.3, 48.5)
HALL = (6.9, 19, -58, -32, 41.5)
# The round wall on the side street, seen from there: its middle, how wide to a side, how high.
DRUM = (17.4, -6, 6.4, 48.5)
# How high the walls on the streets go over the sea.
EAVES = 26.8


def at(front, u, w):
    """A place u along a front and w before it."""
    (x0, z0), (x1, z1) = front
    long = math.hypot(x1 - x0, z1 - z0)
    a, b = (x1 - x0) / long, (z1 - z0) / long
    return x0 + a * u - b * w, z0 + b * u + a * w


def masses():
    """What stands of it in a few clear blocks, metres over the lowest pavement, all well inside what is built."""
    out = [(EAVES - 0.5 - FOOT, Polygon(CUT).buffer(-1.1, join_style=2))]
    for u0, u1, w0, w1, high in (TURRET, STEP, HALL):
        out.append((high - 0.5 - FOOT, Polygon([at(ALCALA, u, w) for u, w in ((u0, w0), (u1, w0), (u1, w1), (u0, w1))]).buffer(-0.9, join_style=2)))
    u, w, r, high = DRUM
    return out + [(high - 0.5 - FOOT, Point(at(RIERA, u, w)).buffer(r - 0.9, 6))]
