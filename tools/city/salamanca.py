"""The Palacio del Marqués de Salamanca on the Paseo de Recoletos: the palace with its porch of three arches, a long wing on either side, the gatehouse, the low house along the northern edge, the garden with its drive of setts behind a railing.
The same places as src/city/salamanca/places.ts, from the land register, the street map and the picture from the air, in metres."""
import math
from functools import lru_cache

from shapely.geometry import Point, Polygon

# The middle of the front, how far it is turned; u runs along it to the right as one looks at it from the garden, which is to the south, w out to the Paseo.
ORIGIN, TURN = (972.6, -366.75), 2.098
# How high the drive before the porch lies over the sea of the map.
FOOT = 8
# Its parts one by one: how high their walls go over that drive, their outline. Behind the palace lies the low house that closes its court.
HOUSES = {
    "palace": (15.7, [(-21, 0), (21, 0), (21.6, -44.4), (-20.5, -44.9)]),
    "south": (15.7, [(31, 13.3), (42.8, 13.3), (42.8, 9.45), (48.1, 9.5), (45.4, -52.8), (32, -52)]),
    "north": (15.7, [(-42.8, 12.4), (-31, 12.5), (-30.6, -43.5), (-42.4, -43.9)]),
    "gatehouse": (4.9, [(42.8, 9.45), (42.7, 19.6), (43, 20.7), (44.4, 21.1), (48.6, 20.6), (48.1, 9.5)]),
    "low": (7.2, [(-43.4, 47.2), (-36.5, 45.9), (-35.8, 12.4), (-42.8, 12.4)]),
    "southlink": (11.4, [(21.1, -12), (31.3, -11.9), (31.6, -20.3), (21.3, -20.4)]),
    "northlink": (11.4, [(-30.9, -12.6), (-20.9, -12.5), (-20.8, -20.6), (-30.8, -20.5)]),
    "back": (14, [(-20.9, -51.6), (22.4, -51.7), (22.1, -57.4), (-20.9, -57.4)]),
    "yard": (4.4, [(-42.4, -43.9), (-30.6, -43.5), (-29.9, -51.5), (-20.9, -51.6), (-20.9, -57.4), (-42.4, -57.4)]),
}
# The ground behind the railing, from its northern end round by the two gates and along the houses; the lawn in it, the rest being laid with setts.
GROUNDS = [(-36.5, 45.9), (-33, 45.2), (-32.5, 43.6), (-25.8, 42.4), (-25.5, 44.5), (37.7, 32.2), (40.2, 32), (40.8, 29.8), (43.6, 26.1), (45.6, 25), (48.8, 25.1), (48.6, 20.6), (44.4, 21.1), (43, 20.7), (42.7, 19.6), (42.8, 13.3), (31, 13.3), (31.3, -11.9), (21.1, -12), (21, 0), (-21, 0), (-20.9, -12.5), (-30.9, -12.6), (-31, 12.5), (-35.8, 12.4)]
LAWN = [(-25.5, 44.5), (37.7, 32.2), (34.7, 27.5), (28.8, 23.2), (22.5, 18.4), (19.7, 15.5), (17.6, 12.7), (16.1, 11.3), (14, 10.7), (11.8, 11), (9.5, 12), (7, 13.6), (5.3, 14.5), (3.4, 15), (0.9, 15.3), (-1.7, 15.1), (-3.9, 14.3), (-6.6, 12.8), (-8.7, 11.6), (-11.3, 10.8), (-12.8, 10.6), (-14.2, 11), (-16.3, 11.7), (-18.3, 13.5), (-19.8, 15.7), (-22.6, 18.8), (-24.3, 24), (-24.6, 30.7), (-25.2, 38.7)]
# The fountain on the lawn before the porch.
FOUNTAIN = (1.4, 26.5)
# Trees: u, w, kind (2 cypress, 4 palm, 5 magnolia, 7 holm oak, 8 cedar, 11 old cedar), height.
GROVE = [(-18.4, 26.5, 11, 15), (-10.6, 31, 8, 13.5), (-14.6, 18.2, 8, 12), (11.9, 16.2, 11, 13), (12.2, 29.4, 11, 14.5), (21.4, 27.6, 8, 12.5), (33.2, 29.4, 4, 7.4), (28.6, 30.6, 4, 6.2), (-21.2, 39.4, 4, 7.8), (-13.6, 39.4, 7, 7), (18, 33.4, 7, 6.6), (-6.4, 37.6, 2, 7.5), (8.6, 34.6, 2, 7), (-21.4, 32.4, 5, 7.2)]
# Low crowns along the edge of the lawn beside the drive, cut back every winter.
CUT = [(-17.3, 14.6), (-9.2, 13.2), (-5.9, 14.9), (-2, 16.3), (3.6, 16.1), (7.4, 14.6), (15.9, 13.2), (19.3, 17.3), (23.2, 20.7)]
GROVE += [(u, w, 7, 3.3 + 0.1 * (i % 3)) for i, (u, w) in enumerate(CUT)]


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def masses():
    """What stands of it in a few clear blocks, metres over the drive, all well inside what is built."""
    return [(eaves - 0.4, plot(ring).buffer(-0.6, join_style=2)) for eaves, ring in HOUSES.values()]


@lru_cache(1)
def laid():
    """The ground behind the railing, the setts of it, the lawn."""
    ground = plot(GROUNDS)
    lawn = plot(LAWN).intersection(ground)
    return ground, ground.difference(lawn), lawn


def trees():
    """x, z, kind, height."""
    return [[*(round(c, 2) for c in place(u, w)), kind, high] for u, w, kind, high in GROVE]


def ours(x, z):
    """Whether a tree, a lamp or a bench of the lists would stand in the garden, which has its own."""
    return laid()[0].contains(Point(x, z))
