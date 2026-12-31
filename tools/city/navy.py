"""The headquarters of the Navy beside the Palacio de Cibeles: a long house of three streets, a pavilion on every corner, a white tower over the portal in the Calle de Montalbán.
The same places as src/city/navy/places.ts, from the land register and photographs, in metres."""
import math

from shapely.geometry import Polygon

# The middle of the front to the Calle de Montalbán, how far it is turned; u runs along that street to the right as one looks at it, which is to the Paseo del Prado, w out to it.
ORIGIN, TURN = (877.95, 15.75), -3.0752
# How high the pavement before the gate on the Paseo lies over the sea of the map.
FOOT = 1.64
# Its parts one by one: how high their walls go over that pavement, their outline.
HOUSES = {
    "house": (33.8, [(-44.45, 0), (44.45, 0), (47.02, -42.66), (-47.54, -34.47)]),
    "northwest": (37.5, [(29.95, 0), (44.45, 0), (44.96, -8.4), (29.95, -8.4)]),
    "southwest": (37.5, [(31.4, -34.3), (46.51, -34.28), (47.02, -42.66), (31.4, -41.31)]),
    "northeast": (37.5, [(-44.45, 0), (-29.95, 0), (-29.95, -8.4), (-45.2, -8.4)]),
    "southeast": (37.5, [(-46.79, -26.1), (-31.4, -26.1), (-31.4, -35.87), (-47.54, -34.47)]),
    "tower": (48.9, [(-4, 0.7), (4, 0.7), (4, -7.3), (-4, -7.3)]),
}


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def masses():
    """What stands of it in a few clear blocks, metres over the pavement before the gate, all well inside what is built."""
    return [(eaves - 0.4, Polygon([place(u, w) for u, w in ring]).buffer(0).buffer(-0.6, join_style=2)) for eaves, ring in HOUSES.values()]
