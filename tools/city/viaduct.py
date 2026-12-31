"""The Viaducto de Segovia: the Calle de Bailén goes level over the valley where the Calle de Segovia runs. The ground here is the valley's;
the street over the three arches is built in code, see src/city/viaduct/places.ts, with the same measures. From the street map, the picture from the air
and photographs, in metres: u runs south along the bridge from its middle, w to the west."""
import math

import numpy as np
import shapely
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union

X, Z, TURN = -947.5, 457.5, 1.6589
C, S = math.cos(TURN), math.sin(TURN)
# How high the asphalt lies, level from one end to the other, over the sea of the map.
HIGH = -2.0
# The street stands on air between these two; before and behind them it lies on solid ground between walls.
OPEN = (-52.5, 54.0)
# Half as wide as the bridge, and its carriageway.
HALF, ROAD = 10.0, 6.6
# From here to there the street is as high as the bridge, and how far it takes to be as the land is.
LEVEL, EASE = (-118, 108), 14
# The two ways over the bridge on the street map.
WAYS = (4319468, 387848382)
# Kerbs of the street where it comes to the bridge and where it leaves: u, to the east, to the west.
KERBS = [(-76, -6.95, 6.65), (-64, -ROAD, ROAD), (66, -ROAD, ROAD), (84, -6.1, 7.4)]


def local(x, z):
    x, z = np.asarray(x, float) - X, np.asarray(z, float) - Z
    return x * C + z * S, z * C - x * S


def place(u, w):
    return X + u * C - w * S, Z + u * S + w * C


def patch(u0, w0, u1, w1):
    """What lies between two places of the bridge."""
    return Polygon([place(u0, w0), place(u1, w0), place(u1, w1), place(u0, w1)])


GAP = patch(OPEN[0], -HALF, OPEN[1], HALF)
ENDS = [patch(-76, -HALF, OPEN[0], HALF), patch(OPEN[1], -HALF, 84, HALF)]
# Where the kerb of the street would go across its end.
JOINTS = unary_union([patch(OPEN[0], -HALF, OPEN[0] + 1, HALF), patch(OPEN[1] - 1, -HALF, OPEN[1], HALF)])
_ease = lambda t: (lambda k: k * k * (3 - 2 * k))(np.clip(t, 0, 1))


def terraced(land, x, z):
    """Brings the street up to the height of the bridge on both sides: the land was measured without it, and evened out far around."""
    u, w = local(x, z)
    along = np.minimum(_ease((u - LEVEL[0]) / EASE + 1), _ease((LEVEL[1] - u) / EASE + 1))
    # It falls away to the valley inside the ends of the bridge, and beside the street down a bank; to the north-west a house stands there.
    house = (w > 0) & (u < -64)
    along = np.minimum(along, np.clip(np.maximum(-60 - u, u - 62) / 9, 0, 1))
    k = along * np.where(house, _ease((24 - w) / 10), _ease((23 - np.abs(w)) / 11))
    return land * (1 - k) + HIGH * k


def level(ground):
    """How high the ground lies, with the solid ends of the bridge."""
    def at(x, z):
        u, w = local(x, z)
        on = (np.abs(w) <= HALF + 0.3) & (((u > -76) & (u <= OPEN[0] + 1e-3)) | ((u >= OPEN[1] - 1e-3) & (u < 84)))
        return np.where(on, HIGH, ground.at(x, z))
    return at


def levels():
    flat = lambda x, z: np.full(np.shape(x), HIGH)
    return [(end, flat) for end in ENDS]


def asphalt(carriage, ways, line):
    """The street leaves off where the bridge begins; under it goes on what drives through the valley."""
    street = Polygon([place(u, e) for u, e, _ in KERBS] + [place(u, w) for u, _, w in reversed(KERBS)])
    below = unary_union([line(w).buffer(w["width"] / 2) for w in ways if not w["flush"] and w["id"] not in WAYS and line(w).intersects(GAP)])
    below = below.buffer(4.5, quad_segs=5).buffer(-4.5, quad_segs=5)
    band = patch(-76, -HALF, 84, HALF)
    return carriage.difference(band).union(street.difference(GAP)).union(below.intersection(GAP)).buffer(0)


def seamless(carriage):
    """The street as if it went on a little: neither dirt nor water gathers where it only passes onto the bridge."""
    return unary_union([carriage, patch(OPEN[0] - 1, -ROAD, OPEN[0] + 8, ROAD), patch(OPEN[1] - 8, -ROAD, OPEN[1] + 1, ROAD)])


def cut(x, z):
    """True on the two lines where street and bridge meet: no kerb there."""
    u, w = local(x, z)
    return (np.abs(w) < HALF) & (np.minimum(np.abs(u - OPEN[0]), np.abs(u - OPEN[1])) < 0.02)


# Under the arches beside the valley grass grows, bare earth where neither sun nor rain comes.
LAWN = unary_union([patch(OPEN[0], -14, -20.4, 14), patch(21.6, -14, OPEN[1], 14)])
EARTH = unary_union([patch(OPEN[0], -6, -20.4, 7), patch(21.6, -6, OPEN[1], 7)])


def ours(x, z, more=3.0):
    """On the bridge or right beside it: what the street map knows of there stands on the bridge, which has its own."""
    u, w = local(x, z)
    return bool(abs(w) < HALF + more and -72 < u < 74)


# No way for those of the city to walk: the bank between the house and the northern end wall, and the street on the solid ends, which has its own walkers.
BANK = unary_union([patch(-72, HALF - 0.6, -60, 23.5), patch(-78, -HALF - 0.6, OPEN[0], HALF + 0.6), patch(OPEN[1], -HALF - 0.6, 84, HALF + 0.6)])
