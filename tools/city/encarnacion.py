"""The Monasterio de la Encarnación: its church over three arches, the wings of brick and flint, the forecourt and the square with Lope de Vega.
The same places as src/city/encarnacion/places.ts, from the street map, the land register and the picture from the air."""
import math
from functools import lru_cache
from types import SimpleNamespace

import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

# The middle of the church front, how far it is turned; u runs to the right as one looks at it from the square, w out to the square.
ORIGIN, TURN = (-755.9, -206.9), -0.6747
# Church, arms and choir; the drum over the crossing.
NAVE = [(-5.75, 0), (5.75, 0), (5.75, -24.25), (9.25, -24.25), (9.25, -35.25), (5.85, -35.25), (5.85, -38.55), (-5.85, -38.55), (-5.85, -35.25), (-9.2, -35.25), (-9.2, -24.25), (-5.75, -24.25)]
DRUM, EIGHT = (0.08, -29.98), 5.95
# The outer walls of the left wing and how deep it is; the link on the right, the wing along the Calle de la Encarnación.
LEFT, DEEP = [(-5.75, 0), (-8.35, 0), (-8.42, 14.5), (-31.98, 14.4), (-36.47, 18.85), (-57.02, -0.92)], 6.6
LINK, RIGHT = [(5.75, 0), (10.6, 0), (10.6, -6.6), (5.75, -6.6)], [(7.52, 14.5), (13.92, 14.46), (13.27, -71.98), (6.87, -72)]
# The forecourt, how high it lies, the plinth of its railing, the steps in the middle.
FORECOURT, LEVEL, PLINTH, STEPS = [(-8.35, 0), (7.4, 0), (7.52, 14.5), (-8.42, 14.5)], 1.5, 15, (-2.05, 1.25, 15.9)
WALK = (2.2, 20.4, 37.6)
LOPE = (-758.2, -174.8)
CEDARS, CYPRESS = [(-765.1, -176.1), (-758.4, -181.8)], (-737.9, -198.6)
# Other trees round the square, as the picture from the air shows them: x, z, kind, height.
TREES = [(-731.2, -187.2, 1, 10.5), (-727.4, -183.4, 1, 9.5), (-733.4, -171.6, 1, 10), (-774.6, -165.8, 1, 13), (-782.4, -166.4, 1, 13)]
KERB = 0.13
# How far the forecourt lies level: just past the railing.
RAIL_FOOT = 14.75


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def wing():
    """The left wing: a strip inside its outer walls."""
    return LineString([place(u, w) for u, w in LEFT]).buffer(DEEP, single_sided=True, join_style=2, cap_style=2)


def drawn():
    """What is built in code: the cloisters behind stay as the records have them."""
    return unary_union([plot(NAVE), wing(), plot(LINK), plot(RIGHT)]).buffer(0.05, join_style=2)


def masses():
    """What stands of it in a few clear blocks, metres over the forecourt, all well inside what is built."""
    less = lambda shape: shape.buffer(-0.6, join_style=2)
    eight = lambda r: plot([(DRUM[0] + r * math.cos(math.pi * (k + 0.5) / 4), DRUM[1] + r * math.sin(math.pi * (k + 0.5) / 4)) for k in range(8)])
    # The porch under the front is open.
    hall = plot([(-5.75, -4.4), (5.75, -4.4)] + NAVE[2:])
    low = less(unary_union([wing(), plot(LINK), plot(RIGHT)]))
    return [(14.6, less(hall)), (23.6, eight(EIGHT - 0.7)), *[(8.2, part) for part in getattr(low, "geoms", [low])]]


@lru_cache(1)
def laid():
    steps = plot([(STEPS[0], RAIL_FOOT), (STEPS[1], RAIL_FOOT), (STEPS[1], STEPS[2]), (STEPS[0], STEPS[2])])
    court = plot([(-8.4, -4.2), (7.5, -4.2), (7.52, RAIL_FOOT), (-8.42, RAIL_FOOT)])
    walk = plot([(-WALK[0], WALK[1]), (WALK[0], WALK[1]), (WALK[0], WALK[2]), (-WALK[0], WALK[2])])
    return SimpleNamespace(court=court, steps=steps, walk=walk, square=Polygon([(-776, -160), (-776, -170), (-772.6, -169.4), (-771.9, -175.7), (-753.4, -190.3), (-740.9, -200.3), (-736, -204.3), (-733, -206), (-716, -186), (-729, -160)]))


def levels(at):
    """The forecourt lies level, and the steps go down from it to the square. at: how high the land lies."""
    here = laid()

    def steps(x, z):
        c, s = math.cos(TURN), math.sin(TURN)
        w = (np.asarray(z, float) - ORIGIN[1]) * c - (np.asarray(x, float) - ORIGIN[0]) * s
        t = np.clip((w - RAIL_FOOT) / (STEPS[2] - RAIL_FOOT), 0, 1)
        return (LEVEL - KERB) * (1 - t) + np.asarray(at(x, z), float) * t
    return [(here.court, lambda x, z: np.full(np.shape(x), LEVEL - KERB)), (here.steps, steps)]


def trees():
    """x, z, kind, height."""
    return [[x, z, 11, 21 - 2 * k] for k, (x, z) in enumerate(CEDARS)] + [[*CYPRESS, 10, 17]] + [list(t) for t in TREES]


def ours(x, z):
    """Whether a tree of the lists would stand where the square has its own."""
    return laid().square.contains(Point(x, z))


def open_(x, z):
    """Whether a lamp, a bench or a basin of the lists would stand where all is furnished piece by piece, see src/city/encarnacion/."""
    return ours(x, z)
