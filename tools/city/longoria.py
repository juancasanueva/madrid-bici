"""The Palacio Longoria where the Calle de Fernando VI and the Calle de Pelayo meet.
The same places as src/city/longoria/places.ts, from the land register and the picture from the air."""
import math

from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

# The middle of the round tower on the corner, how far it is turned; u runs to the right as one looks at it from the crossing, w out to it.
ORIGIN, TURN = (509.49, -802.25), -1.6734
ROUND = 4.64
# The fronts, each from the tower out to its end: where it begins, where the pavilion at its end stands forward, the end of that.
RIGHT = [(5.88, 0.01), (20.58, -12.95), (21.13, -12.39), (27.97, -18.32)]
LEFT = [(-5.78, 0.02), (-20.31, -12.13), (-20.55, -11.76), (-27.08, -17.66)]
# The walls against the neighbours and the garden side, from the end of the right front round to the end of the left one.
BACK = [(20.92, -24.98), (19.26, -30.38), (17.3, -32.79), (10.14, -26.69), (3.09, -20.78), (2.34, -21.26), (0.99, -21.8), (-1.32, -21.84), (-3, -21.11), (-3.74, -20.78), (-14.64, -30.15), (-16.92, -27.57)]
# The high wing behind the right front, and the low one along the garden.
WING = [(20.92, -24.98), (6.41, -12), (2.91, -16.08), (17.5, -28.85)]
GARDEN = [(-16.92, -27.57), (-3.44, -15.93), (2.91, -16.08), (17.5, -28.85)] + BACK[1:-1]
# How deep the pavilions at the ends go: the right one down to the high wing, the left one through the house.
DEEP = (8.9, 14.2)
# The railing along both streets, and where it breaks at the corner.
RAILING = [(-28.59, -15.7), (0.05, 8.76), (28.74, -16.03)]


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def tower(r):
    return plot([(math.sin(a * math.pi / 16) * r, math.cos(a * math.pi / 16) * r) for a in range(32)])


def pavilion(front, deep):
    """The block at the end of a front, so deep."""
    (a, b), (c, d) = front[2], front[3]
    long = math.hypot(c - a, d - b)
    # Into the house: across the front, away from the street.
    n = ((d - b) / long, (a - c) / long)
    n = n if n[1] < 0 else (-n[0], -n[1])
    return plot([(a, b), (c, d), (c + n[0] * deep, d + n[1] * deep), (a + n[0] * deep, b + n[1] * deep)])


def masses():
    """What stands of it in a few clear blocks, metres over the foot of its tower, all well inside what is built."""
    less = lambda shape: shape.buffer(-0.6, join_style=2)
    whole = plot(RIGHT + BACK + LEFT[::-1])
    arms = unary_union([whole.difference(plot(GARDEN)), tower(ROUND)])
    parts = [(6, less(whole)), (10.3, less(arms)), (13.3, less(plot(WING)))] + [(13.7, less(pavilion(front, deep).intersection(whole))) for front, deep in ((RIGHT, DEEP[0]), (LEFT, DEEP[1]))] + [(13.8, tower(ROUND - 0.6))]
    return [(high, part) for high, shape in parts for part in getattr(shape, "geoms", [shape])]


# What grows in the garden behind it: kind (2 cypress, 5 magnolia, 7 holm oak), height.
GROVE = [(-15.5, -38, 2, 13), (-7.5, -44, 2, 11), (-19, -35.5, 7, 5.6), (-12, -42, 7, 6.4), (-1, -44, 5, 8.5), (5, -41, 7, 5.6), (12, -36, 7, 3.8)]


def trees(found):
    """The trees on the pavements along the house are small round evergreens (kind 7), not the high ones of other streets: one sees the fronts over them. Behind it a few more."""
    street = LineString([place(u, w) for u, w in RAILING]).buffer(9)
    return [[x, z, 7, 4.4 + (x * 7 + z * 3) % 1 * 0.7] if street.contains(Point(x, z)) else [x, z, *rest] for x, z, *rest in found] + [[*(round(c, 2) for c in place(u, w)), kind, high] for u, w, kind, high in GROVE]
