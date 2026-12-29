"""The Teatro Español on the Plaza de Santa Ana: the main front with its gable, the long wing beside it behind a terrace, auditorium, stage and back houses.
The same places as src/city/espanol/places.ts, from the land register and the picture from the air."""
import math

from shapely.geometry import Polygon

# The middle of the main front, how far it is turned; u runs to the right as one looks at it from the plaza, w out to the plaza.
ORIGIN, TURN = (195.905, 366.27), 1.477
# The houses one by one: how high their eaves lie over the pavement before the doors, their outline.
HOUSES = {
    "front": (14.1, [(-11.6, 0), (11.6, 0), (11.4, -8), (-11.6, -8)]),
    "base": (5.5, [(-33.8, 0), (-11.6, 0), (-11.6, -1.3), (-33.7, -1.3)]),
    "wing": (14.1, [(-33.7, -1.3), (-11.6, -1.3), (-11.6, -9), (-33.1, -9)]),
    "lane": (14.1, [(-33.1, -9), (-28.3, -9), (-28.3, -26), (-17.6, -26), (-17.6, -30), (-32, -30)]),
    "hall": (10.8, [(-28.3, -9), (-17.6, -9), (-17.6, -26), (-28.3, -26)]),
    "gap": (11, [(-17.6, -9), (-11.2, -9), (-11.2, -30), (-17.6, -30)]),
    "rear": (11.8, [(-32, -30), (-11.1, -30), (-11.1, -37), (-16.1, -37), (-16.1, -41.2), (-31.3, -41.1)]),
    "house": (14.6, [(-11.2, -8), (10.4, -8), (10.3, -25.6), (-11.2, -25.6)]),
    "stage": (16, [(-11.1, -25.6), (10.2, -25.6), (10, -37), (-11.1, -37)]),
    "back": (13.2, [(-16.1, -37), (5.4, -37), (5.4, -49.1), (-16, -50.6)]),
    "arm": (13.6, [(10.3, -22.1), (20.5, -22.4), (20, -26.5), (10.2, -25.7)]),
}


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def masses():
    """What stands of it in a few clear blocks, metres over the pavement before the doors, all well inside what is built."""
    out = []
    for eaves, ring in HOUSES.values():
        shape = plot(ring).buffer(-0.6, join_style=2)
        out += [(eaves - 0.4, part) for part in getattr(shape, "geoms", [shape]) if part.area > 4]
    return out
