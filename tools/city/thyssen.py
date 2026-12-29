"""The palace of the Museo Thyssen-Bornemisza at the corner of the Paseo del Prado, the white modern wing behind it and the garden between them and the street.
The same places as src/city/thyssen/places.ts, from the land register, the street map and the picture from the air."""
import math
from functools import lru_cache

from shapely.geometry import Point, Polygon

# The corner on the Plaza de Cánovas, how far the palace is turned; u runs along its long front to the right as one looks at it from the Paseo del Prado, w out to the street.
ORIGIN, TURN = (650.5, 279.6), -1.3587
# The houses one by one: how high their eaves lie over the pavement at the corner, their outline.
HOUSES = {
    "palace": (16.6, [(0, 0), (78.9, 0), (78.5, -57.2), (70.8, -57.1), (68.9, -44.1), (62.9, -44.3), (36.1, -43.2), (25.3, -43.1), (25.1, -40.1), (5.6, -41.2)]),
    "low": (13.6, [(78.5, -57.2), (88.6, -57.4), (89.8, -64.7), (78.4, -64.7)]),
    "wing": (17.4, [(88.6, -57.4), (114.4, -58.4), (114.3, -64.7), (89.8, -64.7)]),
}
# The garden beside the palace behind its fence, the white paving along the garden front, the walk round the trees.
GARDEN = [(78.9, 0.2), (119.9, 0.2), (120.5, -58.5), (78.5, -57.2)]
PAVED = [(78.9, 0.2), (92, 0.2), (92, -57.6), (78.5, -57.2)]
WALK = [(92, -4.2), (112.2, -4.8), (111.8, -22), (92, -29), (92, -26.4), (109.4, -20.2), (109.8, -7.2), (92, -6.8)]
# What grows in the garden: u, w, kind (5 magnolia, 7 round evergreen), height. The palms and the clay pots are built in code.
GROVE = [(95.2, -1.8, 5, 9), (102.4, -2, 5, 10.5), (109.2, -1.6, 5, 9.5), (116.4, -3.6, 5, 9), (99.6, -10.8, 5, 11), (105.6, -13.6, 5, 10), (98.2, -20.6, 5, 9.5), (115.6, -13.8, 5, 10.5), (115.8, -24.6, 5, 9), (103.8, -31.6, 5, 10), (111.4, -34.8, 5, 9.5), (97.2, -36.4, 5, 8.5)]


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def drawn():
    """The white wing, which is cut out of the plots of two houses on the street behind; the rest of them stays."""
    return plot(HOUSES["low"][1]).union(plot(HOUSES["wing"][1])).buffer(0.05, join_style=2)


def masses():
    """What stands of it in a few clear blocks, metres over the pavement, all well inside what is built."""
    out = []
    for eaves, ring in HOUSES.values():
        shape = plot(ring).buffer(-0.6, join_style=2)
        out += [(eaves - 0.4, part) for part in getattr(shape, "geoms", [shape]) if part.area > 4]
    return out


@lru_cache(1)
def laid():
    """The garden, what of it is paved, what is grass."""
    garden = plot(GARDEN)
    paved = plot(PAVED).union(plot(WALK)).intersection(garden)
    return garden, paved, garden.difference(paved)


def trees():
    """x, z, kind, height."""
    return [[*(round(c, 2) for c in place(u, w)), kind, high] for u, w, kind, high in GROVE]


def ours(x, z):
    """Whether a tree, a lamp or a bench of the lists would stand in the garden, which has its own."""
    return laid()[0].contains(Point(x, z))
