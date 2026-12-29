"""The Descalzas Reales: the convent on its plaza with the church in the middle of the long front, the cloister, the houses behind and the kitchen garden among them.
The same places as src/city/descalzas/places.ts, from the land register, the street map and the picture from the air."""
import math
from functools import lru_cache
from types import SimpleNamespace

from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

# The middle of the church's front, how far it is turned; u runs to the right as one looks at it from the plaza, w out to the plaza.
ORIGIN, TURN = (-312.68, -17.35), 0.3974
# The houses one by one: how high their eaves lie over the sill of the church, their outline, their court.
HOUSES = {
    "left": (10.6, [(-35.3, 0), (-5.9, 0), (-5.9, -10.1), (-35.6, -10.1)], None),
    "right": (10.6, [(6.1, 0), (31.6, 0), (31.7, -4.3), (6.1, -4.3)], None),
    "choir": (13.3, [(-2.6, -0.4), (2.6, -0.4), (6.1, -3.9), (6.1, -9.8), (-5.9, -9.8), (-5.9, -3.7)], None),
    "church": (18, [(-4.4, -9.8), (4.6, -9.8), (8.3, -13.5), (8.3, -21.4), (6, -23.7), (-5.7, -23.7), (-7.9, -21.4), (-7.9, -13.3)], None),
    "nave": (14.6, [(-5.9, -23.7), (6.1, -23.7), (6.1, -35.3), (-5.9, -35.3)], None),
    "cloister": (10.6, [(-35.6, -10.1), (-8, -10.1), (-8, -31.9), (-36, -31.9)], [(-25.7, -28.6), (-25.7, -14), (-12, -14), (-12, -28.6)]),
    "west": (10.6, [(-36, -31.9), (-30.4, -31.9), (-30.4, -46.2), (-29.4, -46.2), (-29.4, -59.5), (-35, -59.5), (-36.1, -46.3)], None),
    "north": (11.8, [(-30.4, -31.9), (-8, -31.9), (-8, -51.1), (-30.4, -51.1)], [(-22.7, -43.4), (-22.7, -36), (-15.7, -36), (-15.7, -43.4)]),
    "east": (10.6, [(28.3, -4.3), (31.7, -4.3), (31.8, -34.5), (28.3, -34.5)], None),
    "back": (9.6, [(13.3, -24), (28.3, -24), (28.3, -34.5), (13.3, -34.5)], None),
    "links": (9, [(6.1, -4.3), (11.7, -4.3), (13.3, -24), (13.3, -34.5), (6.1, -34.5), (6.1, -23.7), (8.3, -21.4), (8.3, -13.5), (6.1, -11.3)], None),
    "long": (11, [(-8, -34.5), (31.8, -34.5), (31.8, -41.1), (22.5, -42.3), (-8, -43.4)], None),
    "bridge": (10.8, [(-15, -51.1), (-7.5, -51.1), (-7.5, -61.8), (-15, -61.8)], None),
    "gallery": (6.6, [(-7.5, -43.4), (-4.7, -43.4), (-3.9, -88), (-6.6, -88), (-7.5, -61.8)], None),
    "gate": (8.6, [(-35, -59.5), (-26.2, -59.5), (-26.2, -64.6), (-34.6, -64.6)], None),
    "lane": (12.4, [(-34.6, -64.6), (-28.3, -64.6), (-28, -81.2), (-32.9, -81.7)], None),
    "cells": (11.6, [(-28.3, -61.8), (-6.6, -61.8), (-6.6, -84.4), (-18.2, -84.4), (-18.4, -81), (-28, -81.2)], [(-28, -75.8), (-28, -67.4), (-19.7, -67.4), (-19.7, -75.8)]),
    "end": (11, [(-14.3, -84.4), (-6.3, -84.4), (-5.7, -94.5), (-14.3, -94.5)], None),
    "last": (10.6, [(-13.2, -94.5), (-5.7, -94.5), (-5.5, -114.6), (-13.2, -115.8)], None),
}
# The kitchen garden between the houses: its walls, its beds of vegetables, the hedge across it, the eight-sided pool.
GARDEN = [(-3.9, -43.2), (22.5, -42.2), (38.4, -40.7), (46.4, -79.5), (33.2, -88.9), (7.5, -106.2), (-5.3, -115), (-5.6, -93.1), (-3.8, -88)]
BEDS = [[(-0.7, -73.6), (3.6, -73.6), (3.6, -66.3), (-0.7, -66.3)], [(5, -73.5), (12.6, -73.5), (12.6, -65.6), (5, -65.6)], [(13.6, -75), (20.4, -75), (18.8, -65.4), (13.6, -65.4)],
        [(-0.8, -64.7), (3.6, -64.7), (3.6, -60.4), (-0.8, -60.4)], [(5, -64.2), (12.6, -64.2), (12.6, -60.2), (5, -60.2)], [(13.6, -64), (18.5, -64), (17.6, -60.2), (13.6, -60.2)],
        [(-1.2, -59.2), (3.6, -59.2), (3.6, -53.6), (-1.2, -53.6)], [(5, -59.2), (12.6, -59.2), (12.6, -52.5), (5, -52.5)], [(13.6, -59), (17.3, -59), (16.1, -53), (13.6, -53)],
        [(24.4, -71.6), (29.3, -71.6), (29.3, -65.6), (23, -65.6)], [(30.3, -70.5), (39, -70.5), (37.6, -63.8), (30.3, -63.8)], [(22.8, -64.5), (29.3, -64.5), (29.3, -60), (21.7, -60)],
        [(30.3, -62.8), (37.4, -62.8), (36.4, -58.4), (30.3, -58.4)], [(21.4, -58.8), (29.3, -58.8), (29.3, -53.6), (20, -53.6)], [(30.3, -57.2), (36.1, -57.2), (35.3, -53.6), (30.3, -53.6)]]
HEDGE = [(20.6, -72.5), (23.5, -71.5), (18.7, -52), (16.6, -52.4)]
POOL, WIDE = (6, -88.6), 5.6
# The two beds with rims of granite on the plaza: the island before the left half of the front, the other across the street from it. The pavement of the plaza as far as the street goes round it.
ISLE = [(-36.6, 14.3), (-33.7, 14.8), (-31.5, 15.5), (-29, 16.9), (-26.8, 14.4), (-24.7, 12.5), (-20.7, 9.5), (-17.7, 8.1), (-13.6, 6.8), (-10.5, 6.3), (-10.5, 5.5), (-20.3, 5.8), (-31.2, 6.2), (-33.2, 6.8), (-34.6, 8.4)]
BED = [(-23.2, 20.4), (-22.4, 24.6), (-17, 22.4), (-13, 19), (-12.6, 14.4), (-14.2, 12.8), (-20.2, 15.2)]
PLAZA = [(-25.8, 31), (28.1, 34.7), (29.7, 11.3), (29.6, 9.2), (13, 9.2), (4, 9.8), (-13, 9.6), (-19, 13.2), (-24, 19), (-25.8, 25)]


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def masses():
    """What stands of it in a few clear blocks, metres over the pavement at its foot, all well inside what is built."""
    out = []
    for eaves, ring, court in HOUSES.values():
        shape = plot(ring).buffer(-0.6, join_style=2)
        if court:
            shape = shape.difference(plot(court).buffer(0.6, join_style=2))
        out += [(eaves - 0.4, part) for part in getattr(shape, "geoms", [shape]) if part.area > 4]
    return out


@lru_cache(1)
def laid():
    garden = plot(GARDEN)
    beds = unary_union([plot(bed) for bed in BEDS])
    # Sand between the beds, grass and bushes round them.
    kept = plot([(-2.4, -76.2), (41.4, -76.2), (36.6, -51), (-2.6, -51)]).union(Point(*place(*POOL)).buffer(WIDE + 1.3))
    isle = plot(ISLE)
    return SimpleNamespace(garden=garden, beds=beds, paths=kept.intersection(garden).difference(beds).difference(plot(HEDGE)), isle=unary_union([isle, plot(BED)]), bed=unary_union([shape.buffer(-0.45, join_style=2) for shape in (isle, plot(BED))]))


# Two cypresses before the front, the trees of the kitchen garden: u, w, kind, height.
GROVE = [(-30.1, 7.9, 10, 11), (-22, 8, 10, 10.2),
         (17.5, -91, 1, 9.5), (22.5, -88.5, 1, 11), (27.5, -84.5, 1, 10), (22.6, -81.5, 1, 9.4), (31.2, -80, 1, 7.6), (14.6, -88.8, 10, 10.5), (10.4, -100, 3, 5.6), (2, -99.6, 3, 5), (5.8, -72, 3, 4), (27, -48.4, 3, 4.6), (7.4, -47.2, 3, 4.2), (39.8, -61.5, 3, 5)]


def asphalt(carriage):
    """The street without the island in it and the plaza beside it, which its rounded corners would swallow."""
    return carriage.difference(laid().isle.union(plot(PLAZA)))


def trees():
    """x, z, kind, height."""
    return [[*(round(c, 2) for c in place(u, w)), kind, high] for u, w, kind, high in GROVE]


def ours(x, z):
    """Whether a tree, a lamp or a bench of the lists would stand where the convent has its own."""
    spot, kept = Point(x, z), laid()
    return kept.garden.contains(spot) or kept.isle.buffer(0.8).contains(spot)
