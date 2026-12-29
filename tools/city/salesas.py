"""The church of the Salesas Reales (Santa Bárbara) behind its forecourt, and the old convent beside it, now the Palacio de Justicia with the Tribunal Supremo.
The same places as src/city/salesas/places.ts, from the street map, the land register and the picture from the air."""
import math
from functools import lru_cache
from types import SimpleNamespace

import numpy as np
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

# The middle of the church front, how far it is turned; u runs to the right as one looks at it from its gate, w out to the gate. The same for the court from the Calle de Bárbara de Braganza.
ORIGIN, TURN = (734.45, -675.35), 0.2936
COURT, SWUNG = (771.45, -621.2), 0.29995
# The church as it stands on the ground; its two towers; nave, arms and choir under their high roofs; the middle of the dome and how far out it reaches.
BODY = [(-15.69, 0), (15.6, 0), (15.31, -10.01), (11.75, -10.03), (12.47, -34.06), (7.12, -34.27), (7.17, -46.09), (-17.12, -45.98)]
TOWERS = [(-15.69, -10.95), (10.76, 15.6)]
DEEP = 6.25
NAVE, ARMS, CHOIR = (-8.05, 8, 0, -20.8), (-13.05, 12.3, -20.8, -34.4), (-7.05, 7.15, -34.4, -46)
DOME, ROUND = (0.04, -27.75), 7.1
# The court: its outer walls from the corner at the forecourt against the clock, and the courtyards in it.
WALLS = [(-35.5, 0), (40, 0), (39.6, -19.4), (36.4, -19.4), (36.2, -41.6), (39.9, -41.6), (39.45, -61.3), (36.05, -61.3), (35.9, -83), (39.75, -83), (39.85, -101.9), (14.9, -101.9), (15, -112.4), (-48.4, -112.3), (-48.4, -101.8), (-69.4, -101.8), (-68.8, -86.7), (-44.5, -86.7), (-44.4, -75), (-39.1, -75), (-39.6, -50.9), (-35.7, -50.9)]
YARDS = [[(6.4, -35.2), (6.5, -15.1), (-20.3, -14.8), (-20.4, -35)], [(20.8, -19.2), (20.7, -34.5), (25.8, -34.5), (25.8, -19.3)], [(-20.4, -58.4), (-20.5, -86.5), (5.8, -86.7), (6, -58.5)], [(20.3, -86.9), (26.2, -86.9), (25.5, -67.6), (20.4, -67.5)], [(-5.2, -92), (-5.3, -100.9), (1.7, -100.9), (1.8, -92.1)], [(-43.6, -91.2), (-43.7, -100.6), (-34.1, -100.4), (-34, -91)]]
# The forecourt: its railing from the church to the corner and along the street, how far the gate in it stands open, the side gate.
RAILING = [(-15.7, 0), (-14.8, 20.1), (-14.4, 37.4), (-11.3, 40.6), (15.6, 40.8)]
GATE, SIDE = (-2.4, 2.8), (18.7, 21.5)
# Up to the church: from the gate over the first steps to a level walk between beds, over two more flights to the platform. Each flight from where to where, and how high it leads; how wide walk, flights and platform are.
STEPS = [(38.9, 37.7, 18.05), (12.6, 11.2, 18.67), (9.7, 6.6, 19.9)]
WALK, FLIGHTS, PLATFORM = (-4.5, 4.5), (-6.4, 5.7), (-9.2, 8.9)
# How high the beds lie: from the church out to the street.
BEDS = [(0, 19.6), (7, 19.4), (13.5, 18.3), (41, 18.2)]
KERB = 0.13


def place(u, w, origin=ORIGIN, turn=TURN):
    c, s = math.cos(turn), math.sin(turn)
    return origin[0] + u * c - w * s, origin[1] + u * s + w * c


def plot(points, origin=ORIGIN, turn=TURN):
    return Polygon([place(u, w, origin, turn) for u, w in points]).buffer(0)


def block(a, b, c, d):
    return plot([(a, c), (b, c), (b, d), (a, d)])


def less(shape):
    return shape.buffer(-0.6, join_style=2)


def whole(blocks):
    """The same blocks, those in several pieces one by one."""
    return [(high, part) for high, shape in blocks for part in getattr(shape, "geoms", [shape]) if part.area > 4]


def masses():
    """What stands of the church in a few clear blocks, metres over the platform before it, all well inside what is built. The porch behind the three arches is open."""
    eight = lambda r: plot([(DOME[0] + r * math.cos(math.pi * (k + 0.5) / 6), DOME[1] + r * math.sin(math.pi * (k + 0.5) / 6)) for k in range(12)])
    inside = less(plot(BODY).difference(block(-7.7, 7.7, 1, -4.4)))
    return whole([(12.8, inside), (16.2, block(-7, 7, -5.4, -21)), (16.2, less(block(*ARMS))), (13.4, less(block(*CHOIR))), *[(16.6, less(block(a, b, 0, -DEEP))) for a, b in TOWERS], (25, eight(ROUND - 0.8)), (28.4, eight(4.4)), (33, eight(1.5))])


def court():
    """The same of the court, metres over the pavement at its south front; the storey on its roof stands back."""
    turned = lambda points: plot(points, COURT, SWUNG)
    open_ = unary_union([turned(y).buffer(0.6, join_style=2) for y in YARDS])
    return whole([(17.4, less(turned(WALLS)).difference(open_))])


@lru_cache(1)
def laid():
    yard = plot([(-15.7, 0), *RAILING[1:], (15.6, 0)])
    walk = unary_union([block(*WALK, STEPS[0][0], STEPS[1][0]), block(-15, WALK[0], *SIDE)])
    flights = block(*FLIGHTS, STEPS[1][0], STEPS[2][1])
    platform = block(*PLATFORM, STEPS[2][1], -4.4)
    paved = unary_union([walk, flights, platform, block(*WALK, 41.2, STEPS[0][0])])
    return SimpleNamespace(yard=yard, walk=walk, flights=flights, platform=platform, paved=paved, beds=yard.difference(paved))


def levels(at):
    """Steps from the street up to the platform before the church, with beds beside them. at: how high the land lies."""
    here = laid()

    def deep(x, z):
        c, s = math.cos(TURN), math.sin(TURN)
        return (np.asarray(z, float) - ORIGIN[1]) * c - (np.asarray(x, float) - ORIGIN[0]) * s
    flat = lambda high: lambda x, z: np.full(np.shape(x), high - KERB)

    def first(x, z):
        t = np.clip((deep(x, z) - STEPS[0][1]) / (STEPS[0][0] - STEPS[0][1]), 0, 1)
        return (STEPS[0][2] - KERB) * (1 - t) + np.asarray(at(x, z), float) * t
    rise = [(STEPS[2][1], STEPS[2][2]), (STEPS[2][0], STEPS[1][2]), (STEPS[1][1], STEPS[1][2]), (STEPS[1][0], STEPS[0][2])]
    line = lambda points: lambda x, z: np.interp(deep(x, z), [p[0] for p in points], [p[1] for p in points]) - KERB
    # Heights are asked for only at corners: what bends along its way is cut where it does.
    bent = lambda shape, points: [(part, line(points)) for (a, _), (b, _) in zip(points, points[1:]) for part in [shape.intersection(block(-20, 20, a, b))] if part.area > 0.1]
    return [(block(*WALK, STEPS[0][0], STEPS[0][1]), first), (here.walk.difference(block(*WALK, STEPS[0][0], STEPS[0][1])), flat(STEPS[0][2])),
            *bent(here.flights, rise), (here.platform, flat(STEPS[2][2])), *bent(here.beds, BEDS)]


# What grows in the forecourt: u, w, kind (2 cypress, 5 magnolia, 7 round evergreen), height. The palms are built in code.
GROVE = [(-13.6, 3.4, 2, 9.5), (-12.7, 8.6, 5, 7.5), (-12.4, 14.6, 5, 8), (-9.8, 16.4, 7, 4), (-8, 24.4, 5, 7.5), (-12.2, 28, 5, 8.5), (-6.8, 30.5, 7, 3.4), (-11.4, 36, 7, 4.6), (-6.6, 36.8, 7, 3.6), (8.4, 13.6, 5, 9), (12.6, 9.5, 5, 7.5), (10.4, 22, 5, 9.5), (13, 29, 5, 8.5), (8.4, 34.6, 7, 4), (13, 37, 7, 4.4)]


def trees():
    """x, z, kind, height."""
    return [[*(round(c, 2) for c in place(u, w)), kind, high] for u, w, kind, high in GROVE]


def ours(x, z):
    """Whether a tree, a lamp or a bench of the lists would stand where the forecourt has its own."""
    return laid().yard.contains(Point(x, z))
