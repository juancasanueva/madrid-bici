"""Three houses side by side on the north side of the Calle de Alcalá: the old customs house, now the Ministry of Finance, the Real Academia de Bellas Artes de San Fernando and the Casino de Madrid. Only their fronts are built by hand, as deep as the first rooms; behind them the houses stay as the land register has them.
The same places as src/city/row/places.ts, from the land register, the picture from the air and photographs, in metres."""
import math

from shapely.geometry import Polygon

# Of each house: the middle of its front, how far it is turned, how high the pavement before it lies over the sea of the map (before the customs house at its upper end). u runs along the front to the right as one looks at it from the street, w out to it.
PLACES = {"aduana": (109.65, 70.6, -0.3692, 14.43), "fernando": (161.05, 50.3, -0.3911, 14.87), "casino": (191.15, 37.85, -0.3935, 14.9)}
# What is cut out of its plot; then its parts one by one: how high their walls go over that pavement, their outline.
CUT = {
    "aduana": [(-37.69, 0), (37.69, 0), (38.11, -8.84), (-36.88, -9.02)],
    "fernando": [(-17.58, 0), (17.58, 0), (18.17, -14), (-16.6, -14)],
    "casino": [(-15, 0), (15, 0), (15.04, -10.81), (-14.5, -10.84)],
}
HOUSES = {
    "aduana": [(21.4, CUT["aduana"])],
    "fernando": [(18.2, CUT["fernando"]), (24, [(-17.4, -0.6), (-6.65, -0.6), (-6.3, -14), (-16.6, -14)]), (24, [(8.2, -0.6), (17.4, -0.6), (18, -14), (8.7, -14)]), (25.6, [(-6.3, -7.9), (8.5, -7.9), (8.7, -14), (-6.3, -14)])],
    "casino": [(21.9, CUT["casino"]), (28.2, [(-14.4, -0.4), (-6.8, -0.4), (-6.6, -10.8), (-14.4, -10.8)])],
}


def plot(house, points):
    x, z, turn, _ = PLACES[house]
    c, s = math.cos(turn), math.sin(turn)
    return Polygon([(x + u * c - w * s, z + u * s + w * c) for u, w in points]).buffer(0)


def drawn(house):
    """What is cut out of its plot; the rest of the plot stays."""
    return plot(house, CUT[house]).buffer(0.05, join_style=2)


def masses(house):
    """What stands of it in a few clear blocks, metres over the pavement, all well inside what is built."""
    return [(eaves - 0.4, plot(house, ring).buffer(-0.6, join_style=2)) for eaves, ring in HOUSES[house]]
