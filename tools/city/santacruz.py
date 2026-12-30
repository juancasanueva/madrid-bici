"""The parish church of Santa Cruz on the Calle de Atocha: its tower, the front beside it, nave, aisles, transept and choir, the low house on the Calle de Santo Tomás.
The same places as src/city/santacruz/places.ts, from the land register, the street map and the picture from the air."""
import math

from shapely.geometry import Polygon

# The middle of the front, how far it is turned; u runs along it to the right as one looks at it from the street, w out to the street.
ORIGIN, TURN = (-230.3, 384.35), -2.7572
# Its parts one by one: how high their walls go over the pavement before the door, their outline.
HOUSES = {
    "front": (21.74, [(-12.4, 0), (12.4, 0), (12.1, -10.2), (-12.6, -9.7)]),
    "tower": (47, [(-4.6, 0), (4.6, 0), (4.6, -9.2), (-4.6, -9.2)]),
    "nave": (16.4, [(-6.4, -9.8), (6.2, -10), (6.2, -31.5), (-6.4, -31.5)]),
    "left": (8.8, [(-12.6, -9.7), (-6.4, -9.8), (-6.4, -31.5), (-12.9, -31.5)]),
    "right": (8.8, [(6.2, -10), (12.1, -10.2), (11.9, -31.5), (6.2, -31.5)]),
    "arms": (16.4, [(-12.9, -31.5), (11.9, -31.5), (11.8, -44.2), (-12.9, -44.2)]),
    "choir": (14.6, [(-7.4, -44.2), (6, -44.2), (5.7, -49.7), (1.6, -53.3), (-3.7, -53), (-7.5, -49.4)]),
    "house": (7.2, [(11.9, -32.2), (18.7, -34.9), (11.4, -53), (5.7, -49.7), (6, -44.2), (11.8, -44.2)]),
}


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def masses():
    """What stands of it in a few clear blocks, metres over the pavement, all well inside what is built."""
    out = []
    for name, (eaves, ring) in HOUSES.items():
        shape = plot(ring).buffer(-1.3 if name == "tower" else -0.6, join_style=2)
        out += [(eaves - 0.4, part) for part in getattr(shape, "geoms", [shape]) if part.area > 4]
    return out
