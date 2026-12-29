"""The Plaza de la Villa: the old town hall, the tower of the Lujanes with the houses beside it, the house of Cisneros, and the bed of flowers about the admiral.
The same places as src/city/villa/places.ts, from the street map, the land register and the picture from the air."""
import math
from functools import lru_cache
from types import SimpleNamespace

import shapely
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

# Every house has axes of its own: the middle of its front, how far it is turned; u runs to the right as one looks at it from the square, w out to the square.
HALL, HALL_TURN = (-687.45, 314.25), -1.7505
TORRE, TORRE_TURN = (-653.77, 307.23), 1.5762
LUJAN, LUJAN_TURN = (-659.85, 338.9), 1.7281
CISNEROS, CISNEROS_TURN = (-680.9, 346.8), 3.1599
# The town hall as far as its towers reach, its towers and half as wide as they are, its court under glass.
BODY = [(-25.5, 0), (25.5, 0), (24.1, -31.2), (-23.4, -31.4), (-25.8, -23), (-25.6, -7.7)]
SPIRES, SPIRE = [(-21.65, -3.85), (21.65, -3.85), (20.35, -27.35)], 3.85
COURT = [(4.7, -24.6), (5.4, -11.3), (-8, -10.6), (-8.9, -24)]
# The tower, and the house beside it as far back as its first roof.
TOWER, HOUSE = [(-4.6, 0), (4.6, 0), (4.6, -10.3), (-4.6, -10.3)], [(4.6, 0), (21.3, 4.3), (21.3, -4.2), (4.6, -8.4)]
# The low house with the two doors, the higher one with the arch like a horseshoe.
LEFT, RIGHT = [(-10.5, 0), (0.5, 0.7), (0.5, -6.6), (-10.5, -6.4)], [(0.5, 0.7), (10.5, 0), (17.2, -1.2), (17.2, -7.6), (0.5, -7)]
# The tower with its three arches, the wing beside it.
CORNER, WING = [(-16.4, 0), (-8.6, 0.6), (-7.7, -8.8), (-15.6, -9.3)], [(-8.6, 0.4), (16.4, 0), (17.3, -8.5), (-7.7, -7.8)]
# The bed of flowers on the map, its kerb, and where the admiral stands; the middle of the square is laid with setts.
BED, EDGE, ADMIRAL = [(-678.5, 333.3), (-679.1, 318.4), (-663.9, 317.8), (-663.3, 332.7)], 0.3, (-671.2, 325.4)
SETTS = [(-687, 294.6), (-680, 336.4), (-679, 341.6), (-667.6, 341.8), (-664, 334), (-658, 306), (-661.4, 289.4), (-672, 288.6)]


def place(origin, turn, u, w):
    c, s = math.cos(turn), math.sin(turn)
    return origin[0] + u * c - w * s, origin[1] + u * s + w * c


def plot(origin, turn, points):
    return Polygon([place(origin, turn, u, w) for u, w in points]).buffer(0)


def drawn():
    """What is built in code of each house: the rest of its plot stays as the records have it."""
    return dict(villa=plot(HALL, HALL_TURN, BODY), lujanes=plot(TORRE, TORRE_TURN, TOWER).union(plot(TORRE, TORRE_TURN, HOUSE)).buffer(0.02), lujan=plot(LUJAN, LUJAN_TURN, LEFT).union(plot(LUJAN, LUJAN_TURN, RIGHT)).buffer(0.02),
                cisneros=plot(CISNEROS, CISNEROS_TURN, CORNER).union(plot(CISNEROS, CISNEROS_TURN, WING)).buffer(0.02))


def masses():
    """What stands of them in a few clear blocks, metres over the foot of each house."""
    square = lambda u, w, r: plot(HALL, HALL_TURN, [(u - r, w - r), (u + r, w - r), (u + r, w + r), (u - r, w + r)])
    hall, court = plot(HALL, HALL_TURN, BODY), plot(HALL, HALL_TURN, COURT)
    less = lambda shape: shape.buffer(-0.5, join_style=2)
    return dict(villa=[(10, less(hall).difference(court)), (7, court), *[(18, square(u, w, SPIRE - 0.5)) for u, w in SPIRES], *[(25, square(u, w, 1.2)) for u, w in SPIRES]],
                lujanes=[(17.4, less(plot(TORRE, TORRE_TURN, TOWER))), (8.8, less(plot(TORRE, TORRE_TURN, HOUSE)))],
                lujan=[(8, less(plot(LUJAN, LUJAN_TURN, LEFT))), (8.8, less(plot(LUJAN, LUJAN_TURN, RIGHT)))],
                cisneros=[(17, less(plot(CISNEROS, CISNEROS_TURN, CORNER))), (13, less(plot(CISNEROS, CISNEROS_TURN, WING)))])


@lru_cache(1)
def laid():
    bed = Polygon(BED)
    return SimpleNamespace(bed=bed, soil=bed.buffer(-EDGE, join_style=2), setts=Polygon(SETTS).difference(bed.buffer(2.4, join_style=2)), houses=unary_union(list(drawn().values())), square=Polygon(SETTS).buffer(5))


def ours(x, z):
    """Whether a tree of the lists would stand where the square has none."""
    return laid().square.contains(Point(x, z))


def open_(x, z):
    """Whether a lamp, a bench or a basin of the lists would stand where all is furnished piece by piece, see src/city/villa/."""
    return ours(x, z)
