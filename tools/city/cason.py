"""The Casón del Buen Retiro at the head of the Calle de Felipe IV, once the ballroom of the palace of the Buen Retiro: two gabled wings about a row of columns towards the Academia, a lower middle, the block towards the Retiro with its wide steps. Before it, between the two arms of the street, the island of the monument to María Cristina.
The same places as src/city/cason/places.ts, from the land register, the street map and the picture from the air."""
import math

from shapely.geometry import Polygon

# The middle of the front towards the Academia, how far it is turned; u runs along it to the right as one looks at it, w out to the west.
ORIGIN, TURN = (1059.05, 324), 1.559
# How high the pavement before that front lies over the sea of the map; the street climbs three metres to the other one.
FOOT = 8.8
# Its parts one by one: how high their walls go over that pavement, their outline.
HOUSES = {
    "left": (19.4, [(-12.7, 0), (-6.3, 0), (-6.3, -7.9), (-12.7, -7.9)]),
    "right": (19.4, [(6.3, 0), (12.7, 0), (12.7, -8), (6.3, -7.9)]),
    "loggia": (18.7, [(-6.3, -2), (6.3, -2), (6.3, -12.6), (-6.3, -12.6)]),
    "west": (20, [(-12.7, -7.9), (-6.3, -7.9), (-6.3, -12.6), (6.3, -12.6), (6.3, -7.9), (12.7, -8), (12.6, -29.1), (-12.9, -29.1)]),
    "middle": (16.8, [(-12.9, -29.1), (12.6, -29.1), (12.7, -49.5), (-13, -49.5)]),
    "east": (20.4, [(-13, -49.5), (12.7, -49.5), (12.7, -65), (-13.1, -64.9)]),
    "centre": (20.7, [(-6.9, -64.9), (6.7, -65), (6.6, -68.3), (-6.9, -68.3)]),
}
# The monument: its middle, how far out the flat sides of its eight-sided island lie.
QUEEN, ISLE = (1024.3, 324.8), 4.5


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def masses():
    """What stands of it in a few clear blocks, metres over the pavement before the columns, all well inside what is built."""
    return [(eaves - 0.4, plot(ring).buffer(-0.6, join_style=2)) for eaves, ring in HOUSES.values()]


def isle():
    r = ISLE / math.cos(math.pi / 8)
    return Polygon([(QUEEN[0] + r * math.cos(math.pi * (k + 0.5) / 4), QUEEN[1] + r * math.sin(math.pi * (k + 0.5) / 4)) for k in range(8)])


def asphalt(carriage):
    """The road goes round the monument on both sides."""
    return carriage.difference(isle())
