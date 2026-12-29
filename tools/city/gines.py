"""San Ginés on the Calle del Arenal: the two front blocks with the courtyard between them, the chapel with its dome, the tower, nave and crossing, the long range on the plazuela.
The same places as src/city/gines/places.ts, from the land register and the picture from the air."""
import math

from shapely.geometry import Point, Polygon

# The middle of the courtyard's gate, how far the church is turned; u runs to the right as one looks at it from the Calle del Arenal, w out to that street.
ORIGIN, TURN = (-368.8, 90.5), -2.7919
# The houses one by one: how high their eaves lie over the pavement before the gate, their outline.
HOUSES = {
    "east": (12.4, [(-13.5, 0), (-6.9, 0), (-7.1, -10.9), (-14.9, -10.7)]),
    "chapel": (12.4, [(6.9, 0), (25, 0), (24.5, -16.2), (7, -15.8)]),
    "front": (14.6, [(-7.1, -11), (7, -11), (7, -15.8), (-7.4, -15.5)]),
    "back": (13, [(-7.4, -15.5), (17.7, -15.9), (17.3, -23.1), (2.5, -21.9), (-7.6, -20.8)]),
    "tower": (34, [(17.7, -15.9), (24.5, -16.2), (24.4, -23.3), (17.3, -23.1)]),
    "aisle": (12.3, [(2.5, -21.9), (17.3, -23.1), (24.4, -23.3), (24.2, -27.8), (2.4, -27)]),
    "nave": (19.4, [(1.8, -27), (24.2, -27.8), (23.7, -40.5), (1.2, -39.5)]),
    "south": (12.3, [(1.2, -39.5), (23.7, -40.5), (23.6, -45.1), (16.5, -44.7), (1, -44.5)]),
    "corner": (18.9, [(16.5, -44.7), (23.6, -45.1), (23.2, -51.7), (16.1, -51.2)]),
    "range": (16.7, [(-11.4, -44.3), (16.5, -44.7), (16.1, -51.2), (-11.7, -50)]),
    "end": (15, [(-19.1, -38.6), (-10.3, -38.4), (-11.4, -44.3), (-11.7, -50), (-16.5, -45)]),
    "crossing": (25.6, [(-9.6, -27), (1.8, -27.7), (1.2, -39.1), (-10.3, -38.4)]),
    "north": (21.4, [(-9.9, -20.7), (2.5, -21.9), (2.4, -27.2), (-9.6, -27)]),
    "arm": (21.4, [(-10.3, -38.4), (1.2, -39.1), (1, -44.5), (-11.4, -44.3)]),
    "apse": (17.5, [(-18.5, -26.4), (-9.6, -27), (-10.3, -38.4), (-19.1, -38.6)]),
    "lane": (13.6, [(-17.8, -10.9), (-7.1, -10.9), (-7.6, -20.8), (-9.9, -20.7), (-9.6, -27), (-18.5, -26.4)]),
}
# The dome of the chapel on the corner: its middle, how wide its eight-sided foot is, how high. The courtyard, the wooden stall of old books in the Pasadizo de San Ginés.
DOME, WIDE, FOOT = (15.8, -10.1), 3.3, 16.5
COURT = [(-6.9, 0), (6.9, 0), (7, -11), (-7.1, -11)]
STALL = [(-14, 0), (-13.5, 0), (-14.9, -10.7), (-17.8, -10.9), (-17.6, -8.3), (-15, -7.2)]


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


# The stall has a plot of its own in the land register: no house stands on it.
STALLED = place(-15.8, -9.4)


def masses():
    """What stands of it in a few clear blocks, metres over the pavement, all well inside what is built."""
    out = []
    for eaves, ring in HOUSES.values():
        shape = plot(ring).buffer(-0.6, join_style=2)
        out += [(eaves - 0.4, part) for part in getattr(shape, "geoms", [shape]) if part.area > 4]
    return [*out, (FOOT - 0.4, Point(*place(*DOME)).buffer(WIDE - 0.5))]
