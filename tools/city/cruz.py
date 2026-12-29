"""The Palacio de Santa Cruz on the Plaza de la Provincia, the younger house behind it across the lane, and the fountain of Orpheus before it.
The same places as src/city/cruz/places.ts, from the street map, the land register and the picture from the air."""
import math

from shapely.geometry import Point, Polygon

# The middle of the front, how far it is turned; u runs to the right as one looks at it from the square, w out to the square.
ORIGIN, TURN = (-298.95, 372.3), 3.0805
# The old palace, how wide its two towers at the front are, its two courts under glass.
HOUSE, TOWER = [(-31.11, 0), (31.11, 0), (31.11, -34.76), (-31.11, -34.76)], 8.9
COURTS = [(-18.6, -23.4, -7.6, -12.4), (7, -23.85, 18.7, -12.35)]
# The younger house: from its corner on the lane under the Calle de Santo Tomás round by the back, and the two towers there.
YOUNG = [(-30.88, -43.07), (-31.39, -70.6), (-31.58, -79.08), (-23.08, -78.8), (22.81, -77.24), (31.21, -76.95), (31.1, -68.6), (30.54, -43.07), (22.2, -43.07), (22.2, -44.9), (-22.35, -44.9), (-22.35, -43.07)]
# The bridge between both, from one side to the other, over the lane.
BRIDGE = (-2.57, 1.99)
# The fountain on the map, half as wide as its eight sides are apart.
ORFEO, RIM = (-316.75, 352.05), 2.35


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def masses():
    """What stands of it in a few clear blocks, metres over its foot, all well inside what is built."""
    less = lambda shape: shape.buffer(-0.6, join_style=2)
    out = [(12.6, less(plot(HOUSE))), (13.6, less(plot(YOUNG)))]
    for end in (-1, 1):
        a, b = sorted((end * 31.11, end * (31.11 - TOWER)))
        out.append((20.4, less(plot([(a, 0), (b, 0), (b, -TOWER), (a, -TOWER)]))))
    return out


def open_(x, z):
    """Whether a basin of the lists would stand where the square has its own, see src/city/cruz/."""
    return Point(x, z).distance(Point(*ORFEO)) < 6
