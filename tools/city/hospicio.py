"""The old Hospicio on the Calle de Fuencarral, now the Museo de Historia: its long front behind a strip of garden, two towers, the chapel behind it.
The same places as src/city/hospicio/places.ts, from the street map, the land register and the picture from the air."""
import math
from functools import lru_cache
from types import SimpleNamespace

from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

# A place on the front, how far it is turned; u runs to the right as one looks at it from the street, w out to the street.
ORIGIN, TURN = (147.1, -855), 1.06
# The house as it stands on the ground, and the open part of its court.
BODY = [(-36.7, 0), (38.09, 0), (37.54, -49.2), (8.64, -48.88), (8.57, -54.47), (-3.83, -54.34), (-3.61, -34.53), (-0.54, -34.57), (-0.31, -14.72), (-34.18, -14.34)]
YARD = (9.2, 18.3, -34.4, -24.5)
# The portal in the middle, and the axis of the chapel behind it; the drum with its eight sides.
MIDDLE = 4.7
DRUM, EIGHT = (4.7, -39.1), 5.75
# The two towers: from u to u, from w to w. How deep the long wing on the street is, and how wide the one on the lane.
TOWERS = [(-22.25, -9.95, -6.6, -14.55), (18.98, 31.08, -7.05, -14.95)]
LONG, LANE = 14.7, 19.4
# The railing round the strip of garden, how far its gate stands open, the two beds inside.
RAILING = [(-36.7, 0.3), (-27.7, 3.3), (0.5, 9.2), (7.6, 10.7), (31.1, 15.3), (33.4, 15.1), (35.3, 13.5), (37.1, 9.9), (38.9, 0)]
GATE = (2.6, 6.8)
BEDS = [[(-27.3, 2.7), (-27.3, 3.2), (0.4, 9), (0.9, 5.7), (-3.4, 5.7), (-3.4, 5), (-6.5, 5), (-6.5, 4.5), (-14.6, 4.3), (-14.7, 3.7), (-20.4, 3.4), (-20.5, 2.7)],
        [(7.9, 5.7), (7.8, 10.5), (31.1, 15.1), (33.3, 14.9), (35.1, 13.3), (36.5, 10.9), (36.7, 9.9), (33.1, 10.4), (33.3, 11.4), (27.3, 13.1), (26.9, 11.5), (21.6, 11.9), (21.4, 10.5), (16.1, 10.8), (16.2, 9.5), (11.4, 9.8), (11.4, 8.1), (10.1, 8), (10.2, 5.7)]]


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def block(a, b, c, d):
    return plot([(a, c), (b, c), (b, d), (a, d)])


def masses():
    """What stands of it in a few clear blocks, metres over the pavement at its foot, all well inside what is built."""
    less = lambda shape: shape.buffer(-0.6, join_style=2)
    eight = plot([(DRUM[0] + (EIGHT - 0.7) * math.cos(math.pi * (k + 0.5) / 4), DRUM[1] + (EIGHT - 0.7) * math.sin(math.pi * (k + 0.5) / 4)) for k in range(8)])
    house = plot(BODY)
    lane, long = block(LANE, 39, -LONG, -50).intersection(house), block(-38, 39, 1, -LONG).intersection(house)
    rest = house.difference(unary_union([lane, long, block(*YARD)]))
    blocks = [(11.2, less(unary_union([long, lane]))), (5.6, less(rest)), *[(19.4, less(block(a, b, c, d))) for a, b, c, d in TOWERS], (16.6, eight)]
    return [(high, part) for high, shape in blocks for part in getattr(shape, "geoms", [shape]) if part.area > 4]


@lru_cache(1)
def laid():
    strip = plot([*RAILING, (38.09, 0), (-36.7, 0)])
    beds = unary_union([plot(bed) for bed in BEDS])
    return SimpleNamespace(strip=strip, beds=beds, paved=strip.difference(beds))


# The small round evergreens of the strip: u, w, kind, height.
GROVE = [(31.6, 12.6, 7, 4.3), (24.2, 12.6, 7, 4.8), (18.6, 11.6, 7, 4.4), (13.2, 10.2, 7, 4.6), (9.2, 9.2, 7, 4.2), (-1.4, 7.2, 7, 4.8), (-6.4, 6.4, 7, 4.4), (-11.8, 5.6, 7, 4.7), (-17, 4.5, 7, 4.2), (-22.6, 3.5, 7, 4)]


def trees():
    """x, z, kind, height."""
    return [[*(round(c, 2) for c in place(u, w)), kind, high] for u, w, kind, high in GROVE]


def ours(x, z):
    """Whether a tree, a lamp or a bench of the lists would stand where the strip has its own."""
    return laid().strip.contains(Point(x, z))
