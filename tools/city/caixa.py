"""CaixaForum on the Paseo del Prado: the brick walls of an old power station that no longer touch the ground, iron on top of them, and the garden that grows up the house beside its square. One goes in under it from the square, from the Calle del Gobernador and from the small square behind.
The same places as src/city/caixa/places.ts, from the land register, the picture from the air and photographs, in metres."""
import math

from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union

# The corner where the front towards the square meets the Calle del Gobernador, how far that front is turned; u runs along it to the right as one looks at it, w out to the Paseo.
ORIGIN, TURN = (771.5, 803.7), -1.5618
# How high the pavement before that front lies over the sea of the map.
FOOT = -10.2
# Its parts one by one: how high they go over that pavement, their outline.
HOUSES = {
    "tall": (25.6, [(0, 0), (9, 0), (9, -14), (3, -14)]),
    "notch": (19.9, [(9, 0), (14.1, 0), (12, -5.2), (9, -5.2)]),
    "slant": (25.6, [(14.1, 0), (20.2, 0), (20.2, -10), (12, -10), (12, -5.2)]),
    "side": (22.6, [(20.2, 0), (33.2, 0), (33.2, -13), (20.2, -13)]),
    "north": (26, [(33.2, 0), (44.2, 0), (44.34, -13), (33.2, -13)]),
    "middle": (22.4, [(9, -5.2), (12, -5.2), (12, -10), (20.2, -10), (20.2, -13), (33.2, -13), (44.34, -13), (44.48, -26), (5.57, -26), (3, -14), (9, -14)]),
    "west": (23.4, [(5.57, -26), (44.48, -26), (44.58, -36.1), (7.87, -36.77)]),
}
# What reaches down to the ground of it: rooms behind black glass at three corners, the stair in its folded steel; the rest is open.
CORES = {
    "south": [(1.6, -1.4), (9.5, -1.4), (9.5, -11.5), (3.8, -11.5)],
    "north": [(34, -1.4), (42.9, -1.4), (42.9, -12.8), (34, -12.8)],
    "west": [(4.5, -20), (9, -20), (13, -25.5), (43.4, -25.5), (44.58, -36.1), (7.87, -36.77)],
    "stair": [(16.2, -17.2), (18.6, -13.6), (23.2, -13.8), (25.6, -17.6), (23, -21.4), (18.4, -21.2)],
}
OUTLINE = [(0, 0), (44.2, 0), (44.58, -36.1), (7.87, -36.77)]
# The wall of the house beside the square that the garden grows on, from the corner behind to the one on the Paseo.
GARDEN = [(777.8, 787.2), (796.7, 783.4)]


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def masses():
    """What stands of it in a few clear blocks, metres over the pavement of the square, all well inside what is built."""
    whole = plot(OUTLINE).buffer(-0.6, join_style=2)
    return [(eaves - 0.4, plot(ring).buffer(0.02).intersection(whole)) for eaves, ring in HOUSES.values()]


def open_():
    """The ground one goes over under the house, a little way out on all sides where nothing stands before it."""
    return plot(OUTLINE).difference(unary_union([plot(ring) for ring in CORES.values()]))


def ours(x, z):
    """The square towards the Paseo has lamps and benches of its own."""
    return 772 < x < 802.5 and 784 < z < 809


def blind(walls):
    """No window looks out of the wall behind the garden, nor stands a shop in it. walls: rows of block, x0, z0, x1, z1, from, to, kind."""
    line = LineString(GARDEN).buffer(0.6)
    for wall in walls:
        if line.contains(LineString([wall[1:3], wall[3:5]])):
            wall[7] = 2
    return walls
