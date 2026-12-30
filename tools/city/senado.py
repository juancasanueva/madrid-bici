"""The Senate on the Plaza de la Marina Española: the long front with its porch, the front of the old church at its left end, the garden with the monument to Cánovas before them; behind them the round hall of 1991 on its terrace over the Calle de Bailén.
The same places as src/city/senado/places.ts, from the land register, the street map and the picture from the air."""
import math
from functools import lru_cache

import numpy as np
from shapely.geometry import Point, Polygon

# The corner of the long front beside the old church, how far it is turned; u runs along it to the right as one looks at it from the square, w out to the square.
ORIGIN, TURN = (-813.7, -305), -0.6719
# How high the pavement before the porch lies over the sea of the map.
FOOT, KERB = 2.73, 0.13
# The old house part by part: how high its walls go over that pavement, their outline.
HOUSES = {
    "chapel": (13.2, [(-2, 0), (17.6, 0), (17.6, -36), (0, -36), (0, -22.3), (-1.7, -15.8)]),
    "bay": (10.85, [(-4.2, 0), (-2, 0), (-1.7, -15.8), (-4.1, -6.9)]),
    "front": (13.62, [(17.6, 0), (84.4, 0), (86.8, -9.7), (17.6, -9.7)]),
    "cross": (13.4, [(41, -9.7), (57.5, -9.7), (57.5, -34.5), (41, -34.5)]),
    "side": (13.62, [(78.5, -9.7), (86.8, -9.7), (93, -34.5), (81.5, -34.5)]),
    "back": (13.62, [(17.6, -34.5), (93, -34.5), (95.3, -43.8), (3.6, -43.8), (1.5, -41.6), (0, -39.7), (0, -36), (17.6, -36)]),
    "courts": (8.2, [(17.6, -9.7), (78.5, -9.7), (81.5, -34.5), (17.6, -34.5)]),
}
# The round hall: its middle, how far out its wall of granite stands, from where to where it goes round, the corner of its flat side; how high it ends, how high its columns do.
HALL, R, ARC, CORNER = (45.9, -75.2), 25, (103.65, 265.6), (46.6, -75.2)
DRUM, HEADS = 5.4, -2.4
# The terrace it stands on, and how high that lies over the sea of the map.
TERRACE = [(5.6, -61.1), (6.6, -58.9), (8.2, -58.15), (20.9, -58.25), (21, -56.8), (26.7, -56.85), (28.1, -58.1), (34.9, -52.6), (40, -50.9), (46.6, -75.2), (44, -100.1), (46.9, -101), (50.5, -112.8), (42, -113.8), (6.6, -63.5)]
LEVEL = -6.6
# The low wing between hall and old house, the offices with their roofs of glass.
WINGS = {
    "link": (-2.4, [(33.5, -44), (34.9, -52.6), (40, -50.9), (46.6, -75.2), (44, -100.1), (46.9, -101), (50.5, -112.8), (71.2, -110.1), (57.6, -55), (94.9, -45.6), (94.7, -44)]),
    "offices": (7.6, [(57.6, -55), (94.9, -45.6), (110.3, -105.4), (71.2, -110.1)]),
}
# The garden behind its fence, what of it is paved, the round bed of the monument.
GARDEN = [(-4.2, 0.2), (-3.9, 2.8), (-4.2, 11.4), (-2.4, 14.6), (0.6, 17.9), (33.3, 33.3), (62.6, 48), (74.4, 40.3), (83.9, 3.5), (84.9, 0.2)]
PAVED = [(-4.2, 0.2), (84.9, 0.2), (83.9, 3.5), (82.6, 8), (68, 9.4), (62.6, 14), (62.6, 26), (57.4, 32.6), (47, 33.6), (40.4, 31.2), (36.6, 34.8), (30.2, 31.7), (33.4, 27.6), (38.2, 20), (37.6, 13.6), (32.6, 9.6), (17, 9), (6, 7.6), (-1.4, 9.4), (-4.2, 11.4), (-3.9, 2.8)]
BED = (50.5, 19.2, 6.6)
# Its trees: u, w, kind (1 plane, 11 cedar, 10 cypress), height.
GROVE = [(2.6, 12.4, 1, 13), (8.4, 11.6, 1, 14.5), (14.8, 12.4, 1, 14), (21.4, 12.8, 1, 15), (27.6, 14.2, 1, 14), (5.4, 17.2, 1, 13.5), (12.4, 19.6, 1, 15), (19.6, 22.4, 1, 14), (26.4, 20.6, 1, 15), (32.2, 18, 11, 12), (27.2, 27, 1, 14.5), (43.6, 36.6, 1, 14), (50.4, 38.4, 1, 15), (57.4, 40.6, 1, 14.5), (63.8, 43.4, 1, 14), (62.4, 34.2, 1, 15), (68.6, 38, 1, 14.5), (67.4, 28.4, 1, 14.5), (74, 33.2, 1, 13.5), (68.2, 20.6, 1, 15), (75.4, 24.4, 1, 14.5), (68.8, 13.6, 11, 11), (74.4, 15.6, 1, 14), (79.6, 14.6, 1, 13)]


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def drawn():
    """The narrow bay at the left end, which the records count to the palace beside it."""
    return plot([(-4.25, 0.3), (0.3, 0.3), (0.3, -22.5), (-1.8, -22.3), (-1.5, -15.8), (-4.2, -6.9)]).buffer(0.05, join_style=2)


def hall(r):
    a, b = ARC
    round_ = [(HALL[0] + r * math.cos(math.radians(a + (b - a) * k / 40)), HALL[1] + r * math.sin(math.radians(a + (b - a) * k / 40))) for k in range(41)]
    return plot([*round_, CORNER])


def within(houses):
    out = []
    for eaves, ring in houses.values():
        shape = plot(ring).buffer(-0.6, join_style=2)
        out += [(eaves - 0.4, part) for part in getattr(shape, "geoms", [shape]) if part.area > 4]
    return out


def masses():
    """What stands of the old house in a few clear blocks, metres over the pavement before the porch, all well inside what is built."""
    return within(HOUSES)


def modern():
    """The hall behind its columns, the low wing, the offices."""
    return [(DRUM - 0.4, hall(R - 3).buffer(-0.6, join_style=2)), *within(WINGS)]


@lru_cache(1)
def laid():
    """The garden, what of it is paved, what is grass; the terrace of the hall."""
    garden, bed = plot(GARDEN), Point(*place(*BED[:2])).buffer(BED[2], 24)
    paved = plot(PAVED).intersection(garden).difference(bed)
    return garden, paved, garden.difference(paved), plot(TERRACE)


def levels():
    """The terrace lies level."""
    return [(laid()[3], lambda x, z: np.full(np.shape(x), LEVEL - KERB))]


def trees():
    """x, z, kind, height."""
    return [[*(round(c, 2) for c in place(u, w)), kind, high] for u, w, kind, high in GROVE]


def ours(x, z):
    """Whether a tree, a lamp or a bench of the lists would stand in the garden or on the terrace, which have their own."""
    garden, _, _, terrace = laid()
    return garden.contains(Point(x, z)) or terrace.contains(Point(x, z))
