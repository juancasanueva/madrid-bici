"""The Banco de Bilbao on the corner of the Calle de Alcalá and the Calle de Sevilla: one long front that swings round from street to street, two towers on it. Only that front is built by hand, as deep as the first rooms; behind it the house stays as the land register has it.
The same places as src/city/bilbao/places.ts, from the land register, the picture from the air and photographs, in metres."""
import math

from shapely.geometry import LineString, Polygon

# The middle of the curved front, how far it is turned; u runs along it to the right as one looks at it from the street, w out to it.
ORIGIN, TURN = (254.54, 52.92), 2.4606
# How high the pavement before it lies over the sea of the map.
FOOT = 14.97
# What is cut out of its plot: along the street, then back along the line where the land register takes over.
CUT = [(-19.05, -2.66), (-15.27, -1.7), (-11.45, -0.95), (-7.68, -0.43), (-3.85, -0.11), (0, 0), (3.85, -0.11), (7.69, -0.43), (11.45, -0.95), (15.28, -1.7), (19.49, -2.79), (22.87, -3.83), (25.99, -4.89), (29, -6), (31.97, -7.19), (34.99, -8.5), (37.63, -9.73),
       (36, -15.77), (35.44, -18.56), (31.35, -16.62), (28.55, -15.41), (25.79, -14.31), (23.02, -13.28), (20.12, -12.3), (16.99, -11.33), (13.32, -10.38), (9.98, -9.73), (6.7, -9.27), (3.36, -8.99), (0, -8.9), (-3.35, -8.99), (-6.7, -9.27), (-9.98, -9.73), (-13.31, -10.38), (-15.9, -11.03)]
# The storey drawn back behind the balustrade; the two towers.
BACK = [(-17.4, -5.32), (-14.42, -4.58), (-10.95, -3.91), (-7.28, -3.4), (-3.68, -3.1), (0, -3), (3.68, -3.1), (7.35, -3.41), (10.96, -3.91), (14.52, -4.6), (18.37, -5.59), (21.7, -6.38), (24.85, -7.25), (27.88, -8.36), (30.79, -9.52), (35.44, -11.57),
        (35.44, -18.56), (31.35, -16.62), (25.79, -14.31), (20.12, -12.3), (13.32, -10.38), (6.7, -9.27), (0, -8.9), (-6.7, -9.27), (-13.31, -10.38), (-15.9, -11.03)]
TOWERS = [[(-17.37, -3.08), (-12, -1.9), (-10.39, -9.23), (-15.77, -10.41)], [(12.01, -1.9), (17.38, -3.08), (15.77, -10.41), (10.4, -9.23)]]
# How high the walls of each go over that pavement.
EAVES = {"house": 24.6, "back": 28, "tower": 35.4}


def mapped(points):
    c, s = math.cos(TURN), math.sin(TURN)
    return [(ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c) for u, w in points]


def plot(points):
    return Polygon(mapped(points)).buffer(0)


def drawn():
    """What is cut out of its plot; the rest of the plot stays."""
    return plot(CUT).buffer(0.05, join_style=2)


def masses():
    """What stands of it in a few clear blocks, metres over the pavement, all well inside what is built: the windows behind the columns lie more than a metre deep, so along the street the lowest block stays as far back."""
    street = LineString(mapped(CUT[:17])).buffer(1.4)
    return [(eaves - 0.4, plot(ring).buffer(-0.6, join_style=2).difference(street)) for eaves, ring in ((EAVES["house"], CUT), (EAVES["back"], BACK), *((EAVES["tower"], ring) for ring in TOWERS))]
