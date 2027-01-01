"""The church of San Manuel y San Benito on the Calle de Alcalá, across from the Retiro: a bell tower on the corner, two porches beside it, a great dome of sixteen sides between eight turrets, a gabled arm, two round chapels, the garden behind its railing.
The same places as src/city/manuel/places.ts, from the land register, the street map and photographs, in metres."""
import math
from functools import lru_cache

from shapely.geometry import Point, Polygon

# The middle of the front of the tower, how far it is turned; u runs along it to the right as one looks at it from the corner, w out to the corner.
ORIGIN, TURN = (1405.33, -285.15), -0.8856
# How high the pavement before the tower lies over the sea of the map.
FOOT = 23.8
# Its parts one by one: how high their walls go over that pavement, their outline.
HOUSES = {
    "tower": (29, [(-2.7, 0), (2.7, 0), (2.7, -5.4), (-2.7, -5.4)]),
    "porches": (14.5, [(-2.7, -3.75), (2.7, -3.75), (6.45, -6.3), (6.45, -14.6), (-6.45, -14.6), (-6.45, -6.3)]),
    "core": (14.5, [(6.45, -14.6), (10.6, -18.35), (10.6, -31.65), (6.45, -35.4), (-6.45, -35.4), (-10.6, -31.65), (-10.6, -18.35), (-6.45, -14.6)]),
    "arm": (14.3, [(10.6, -20.3), (13.1, -20.3), (13.1, -29.7), (10.6, -29.7)]),
    "apse": (14.5, [(-10.6, -20.8), (-12.3, -20.8), (-15.15, -23.6), (-15.15, -27.2), (-12.3, -30), (-10.6, -30)]),
    "link": (9.3, [(-10.6, -33.4), (-9.5, -32.4), (-14.8, -38), (-13.3, -39.1), (-11.4, -40.4), (-6.8, -35.4)]),
}
# The axis of the dome, its rings from below: how wide, how high they go; the round chapel behind it, its radius, how high.
DOME = (0, -25)
RINGS = [(9.1, 21.7), (8.25, 24), (7.4, 27.5), (5.9, 30), (2.1, 32)]
CHAPEL, ROUND, EAVES = (0.5, -37.2), 5.9, 14.5
# The bell stage over the shaft of the tower, its spire: half as wide, how high.
BELLS = [(2.1, 35.6), (1.2, 39.5)]
# The garden behind its railing, what of it is paved: the places before the two porches.
GARDEN = [(2.68, 0.11), (10.14, -4.98), (22.28, -13.25), (23.48, -17.73), (0.91, -49.18), (-16.03, -41.52), (-29.32, -18.99), (-27.95, -18), (-10.05, -5.05), (-2.57, 0.35)]
PAVED = [[(-2.57, 0.35), (-9.75, -4.85), (-6.16, -7.14), (-6.45, -6.3), (-2.7, -3.75)], [(2.68, 0.11), (9.8, -4.75), (6.21, -6.54), (6.45, -6.3), (2.7, -3.75)]]
# Trees: u, w, kind (2 cypress, 4 palm, 5 magnolia, 7 holm oak, 10 tall old cypress), height.
GROVE = [(-8.2, -11.1, 10, 17.5), (-9.9, -14.1, 10, 17), (12.3, -18.6, 10, 16.5), (-13.4, -14.6, 4, 5.6), (-16.6, -13, 5, 7.6), (-20.6, -17.4, 5, 7), (-23.6, -22.7, 7, 6.4), (-19.3, -23.4, 2, 5.4), (-17.6, -31.4, 7, 6), (16.3, -17.4, 7, 5.2), (20.4, -22.4, 7, 5.4), (17.2, -28.2, 7, 5.6), (12.4, -35.4, 7, 5.2), (8.2, -38.4, 2, 5)]


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def round_(at, r, sides=16):
    """A ring of so many flat sides, one of them straight towards the tower."""
    return plot([(at[0] + r * math.sin(a), at[1] + r * math.cos(a)) for a in ((k + 0.5) * math.tau / sides for k in range(sides))])


def square(half):
    return plot([(-half, -2.7 + half), (half, -2.7 + half), (half, -2.7 - half), (-half, -2.7 - half)])


def masses():
    """What stands of it in a few clear blocks, metres over the pavement before the tower, all well inside what is built."""
    walls = [(eaves - 0.4, plot(ring).buffer(-0.3 if name in ("link", "arm", "apse") else -0.6, join_style=2)) for name, (eaves, ring) in HOUSES.items()]
    return walls + [(EAVES - 0.4, round_(CHAPEL, ROUND - 0.4))] + [(high - 0.3, round_(DOME, r - 0.35)) for r, high in RINGS] + [(high - 0.4, square(half)) for half, high in BELLS]


@lru_cache(1)
def laid():
    """The garden, what of it is paved, what is green."""
    garden = plot(GARDEN)
    paved = plot(PAVED[0]).union(plot(PAVED[1])).intersection(garden)
    return garden, paved, garden.difference(paved)


def trees():
    """x, z, kind, height."""
    return [[*(round(c, 2) for c in place(u, w)), kind, high] for u, w, kind, high in GROVE]


def ours(x, z):
    """Whether a tree, a lamp or a bench of the lists would stand in the garden, which has its own."""
    return laid()[0].contains(Point(x, z))
