"""The seat of the Real Academia Española on the Calle de Felipe IV: the great brick block with its courts, the hall at its east end, the porch towards the Prado with the garden before it, the planes on the pavements.
The same places as src/city/academia/places.ts, from the land register, the street map and the picture from the air."""
import math
from functools import lru_cache

from shapely.geometry import Point, Polygon

# The middle of the front on the Calle de Felipe IV, how far it is turned; u runs along it to the right as one looks at it from the street, towards the Prado, w out to the street.
ORIGIN, TURN = (984.9, 341.2), 3.1193
# How high the pavement before the door lies over the sea of the map.
FOOT = 5.89
# Its parts one by one: how high their walls go over that pavement, their outline.
HOUSES = {
    "main": (16.4, [(-22.4, 0), (22.4, 0), (22.9, -28.3), (-21.9, -29.7)]),
    "hall": (16.4, [(-30, -7), (-22.3, -6.9), (-22.1, -22.9), (-29.7, -23.2)]),
    "raised": (18.7, [(-22, -7.3), (-4.1, -7.3), (-3.8, -22), (-21.5, -22.5)]),
    "porch": (10.3, [(22.6, -8.2), (25.5, -8.1), (25.7, -20.2), (22.7, -20.3)]),
}
# The garden behind its fence, what of it is paved: the place before the porch, the way there from the gate at the corner.
GARDEN = [(22.4, 0), (40.9, 0.1), (44.5, -3.8), (44.9, -23.8), (41.5, -27.9), (22.9, -28.3)]
PAVED = [(22.6, -4.6), (29.5, -4.6), (31.2, -6.2), (33.6, -7.2), (41.6, -0.7), (43.7, -2.95), (36.4, -9.7), (34.2, -12.6), (33.6, -17.6), (31.2, -20.6), (31.2, -25.8), (22.8, -26)]
# Trees: u, w, kind (1 plane, 4 palm, 10 cypress, 11 cedar), height. First those of the garden, then those of the pavements round the house.
GROVE = [(36.2, -3.2, 1, 10.5), (29.2, -2.2, 10, 8), (42.4, -8.8, 1, 9.5), (41.6, -21.8, 11, 10), (36.4, -25, 1, 11), (43, -15.4, 10, 8.5), (33.4, -4, 4, 5.4), (34.4, -23, 4, 6.2), (37.8, -13.6, 4, 4.6)]
STREET = [(-17.8, 7.4, 1, 7.6), (-11.9, 7.4, 1, 8.2), (-6.1, 7.4, 1, 7.4), (4.6, 7.4, 1, 8), (10.4, 7.4, 1, 7.6), (16.3, 7.4, 1, 8.4), (-34.6, -1.6, 1, 9), (-34.6, -9.4, 1, 8.6), (-34.4, -17.2, 1, 9.2), (-34.2, -25, 1, 8.8)]


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def masses():
    """What stands of it in a few clear blocks, metres over the pavement before the door, all well inside what is built."""
    return [(eaves - 0.4, plot(ring).buffer(-0.6, join_style=2)) for eaves, ring in HOUSES.values()]


@lru_cache(1)
def laid():
    """The garden, what of it is paved, what is grass."""
    garden = plot(GARDEN)
    paved = plot(PAVED).intersection(garden)
    return garden, paved, garden.difference(paved)


def trees():
    """x, z, kind, height."""
    return [[*(round(c, 2) for c in place(u, w)), kind, high] for u, w, kind, high in GROVE + STREET]


def ours(x, z):
    """Whether a tree, a lamp or a bench of the lists would stand in the garden, which has its own."""
    return laid()[0].contains(Point(x, z))
