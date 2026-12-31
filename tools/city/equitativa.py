"""The Palacio de la Equitativa on the corner of the Calle de Alcalá and the Calle de Sevilla: two long fronts that meet in a round corner under a lantern of iron, later storeys drawn back behind their parapet.
The same places as src/city/equitativa/places.ts, from the land register, the street map, the picture from the air and photographs, in metres."""
import math

from shapely.geometry import Polygon

# The axis of the round corner, how far it is turned; w runs out half way between the two streets, u to the right as one looks at the corner, which is to the Calle de Alcalá.
ORIGIN, TURN = (206.93, 69.76), -2.2368
# How high the pavement before the corner lies over the sea of the map.
FOOT = 15.12
# Its parts one by one: how high their walls go over that pavement, their outline.
HOUSES = {
    "house": (28, [(-26.54, -56.76), (-4.16, -1.4), (-3.24, -1.18), (-3.33, 0.89), (-2.08, 2.75), (0, 3.45), (2.08, 2.75), (3.33, 0.89), (3.24, -1.18), (4.16, -1.47), (22.89, -47.81), (16.15, -50.56), (10.33, -36.68), (3.52, -39.5), (-2.79, -42.16), (-4, -40.45), (-6.85, -39.25), (-10.07, -36.94), (-19.49, -59.74)]),
    "step": (31.3, [(-24.04, -57.84), (-3.25, -6.28), (-1.7, -6.85), (0, -7.06), (1.7, -6.85), (3.45, -6.23), (20.93, -48.71), (16.15, -50.56), (10.33, -36.68), (3.52, -39.5), (-2.79, -42.16), (-4, -40.45), (-6.85, -39.25), (-10.07, -36.94), (-19.49, -59.74)]),
    "top": (34.6, [(-22.34, -58.55), (-12.99, -35.81), (-10.07, -36.94), (-4.93, -24.39), (5.32, -24.47), (10.06, -36.01), (10.33, -36.68), (3.52, -39.5), (-2.79, -42.16), (-4, -40.45), (-6.85, -39.25), (-10.07, -36.94), (-19.49, -59.74)]),
    "turret": (41, [(-1.7, 1.7), (1.7, 1.7), (1.7, -1.7), (-1.7, -1.7)]),
}


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def drawn():
    """What is cut out of the plot of the whole block; the rest of it stays."""
    return plot(HOUSES["house"][1]).buffer(0.05, join_style=2)


def masses():
    """What stands of it in a few clear blocks, metres over the pavement at the corner, all well inside what is built."""
    out = []
    for eaves, ring in HOUSES.values():
        shape = plot(ring).buffer(-0.6, join_style=2)
        out += [(eaves - 0.4, part) for part in getattr(shape, "geoms", [shape]) if part.area > 4]
    return out
