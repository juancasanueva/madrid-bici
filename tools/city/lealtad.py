"""The Plaza de la Lealtad with the memorial of the second of May in its round garden, the terrace of the hotel beside it, and the level ground under the church of San Jerónimo.
The same places as src/city/lealtad/places.ts and src/city/jeronimos/places.ts."""
import math
from functools import lru_cache
from types import SimpleNamespace

import numpy as np
import shapely
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

# The middle of the monument, and how far its axis from the stairs to the back is turned from east to south.
MIDDLE, TURN = (816.05, 195.83), 0.145
# Of the street map: the round railing, the square, and the three beds on the northern side; those on the southern side are laid opposite.
ROUND, SQUARE, BEDS = 138884801, 29489645, (1352302585, 1352302586, 1352302587)
# Ways through the wood to the gates of the railing: from the railing outwards, and how wide.
WAYS = [((820.3, 164), (822.9, 150.5), 3), ((848, 197.6), (861.5, 200.2), 4), ((811.3, 226), (808.2, 242), 4), ((789.8, 174), (768, 157), 3.2), ((786.6, 207.5), (765, 211), 3)]
HEDGE = 0.95
# The terrace of the hotel, from its north-east corner against the clock.
TERRACE = Polygon([(821.1, 272.9), (788.5, 273.5), (790.4, 314), (823.4, 313.7), (822.3, 308.2), (820.9, 278)])
# The church stands on level ground behind walls: its corners, how high it lies at the western and at the eastern end, and the street before it.
CHURCHYARD, HIGH, STREET = (941.9, 385.3, 1010.8, 423.4), ((952, 5.1), (1006, 5.8)), 930

PLANE, ROUNDED, CYPRESS, SMALL, HOLM, CEDAR = 0, 1, 2, 3, 7, 8
APART = 9.3
# Single trees: x, z, kind, height. The young ones of the forecourt, cypresses on the lawns, old ones behind the monument and in the wood, two on the terrace of the hotel.
SINGLE = [(800.2, 197, ROUNDED, 5.6), (802, 187.6, ROUNDED, 6), (800, 182.6, ROUNDED, 6.4), (791.6, 199.4, ROUNDED, 5.4), (789.8, 193.8, ROUNDED, 6), (793.4, 185.6, ROUNDED, 6.4),
          (807.4, 213.6, CYPRESS, 8.4), (804.9, 217.6, CYPRESS, 9), (817.6, 214.6, CYPRESS, 7.8), (806.4, 176.4, CYPRESS, 9), (798.4, 213.6, SMALL, 5), (829, 217.6, ROUNDED, 10.5), (822.4, 212.4, HOLM, 11), (837, 205.8, ROUNDED, 10),
          (811, 174.4, ROUNDED, 11.5), (813.2, 179.4, ROUNDED, 9), (825.4, 180.4, HOLM, 13), (824, 172.8, HOLM, 11.5), (838.4, 188.6, ROUNDED, 9.5), (832.6, 175.6, ROUNDED, 11),
          (812, 157.4, CEDAR, 13), (826.6, 158.4, CEDAR, 12), (846, 167.6, HOLM, 14), (852, 208.4, CEDAR, 15), (849, 219, CEDAR, 13.5), (836.6, 158.6, PLANE, 14), (855, 185, PLANE, 15), (853.4, 194.6, PLANE, 14), (833.6, 164, ROUNDED, 11), (846.4, 177.6, ROUNDED, 12),
          (822, 234, PLANE, 15.5), (833, 231, PLANE, 15), (841, 226.6, PLANE, 14), (806, 233.6, HOLM, 6.5), (799.6, 239.4, PLANE, 16), (804, 158.6, PLANE, 16), (854, 176.4, PLANE, 13.5),
          (812.8, 285.4, SMALL, 6.4), (812.8, 301, SMALL, 6)]


def axes(e, s):
    """A place so far behind the middle of the monument and to the south of its axis."""
    c, n = math.cos(TURN), math.sin(TURN)
    return MIDDLE[0] + e * c - s * n, MIDDLE[1] + e * n + s * c


def terraced(land, x, z):
    """The heights of the country, smoothed, run through the wall of the churchyard: level behind it, the street before it."""
    out = land.copy()
    left, top, right, low = CHURCHYARD
    at = lambda a, b: land[np.unravel_index(np.argmin((x - a) ** 2 + (z - b) ** 2), land.shape)]
    row = np.vectorize(lambda b: at(STREET, b))
    before = (x > STREET) & (x < left + 5) & (z > top) & (z < 442)
    out[before] = row(z[before]) + (x[before] - STREET) * 0.012
    edge = (x > STREET) & (x < right) & (np.abs(z - top) < 2.4)
    out[edge] = np.minimum(land[np.roll(edge, -1, 0)], land[edge])
    inside = (x >= left + 5) & (x < right) & (z > top) & (z < low)
    out[inside] = np.interp(x[inside], *zip(*HIGH))
    return out


@lru_cache(1)
def laid(streets):
    area = lambda i: Polygon(streets.line(streets.ways[i])).buffer(0)
    round_ = area(ROUND)
    # The other half is the same, folded over the axis.
    fold = lambda p: affinity.rotate(affinity.scale(affinity.rotate(p, -TURN, MIDDLE, use_radians=True), 1, -1, origin=MIDDLE), TURN, MIDDLE, use_radians=True)
    beds = [p for i in BEDS for p in (area(i), fold(area(i)))]
    ground = area(SQUARE).union(round_)
    ways = unary_union([LineString(w[:2]).buffer(w[2] / 2, cap_style=2) for w in WAYS])
    ring = round_.difference(Point(MIDDLE).buffer(27.75, 48)).intersection(Polygon([MIDDLE, axes(-22, -44), axes(60, -60), axes(60, 60), axes(-22, 44)]))
    lawns = [p.buffer(-HEDGE, join_style=2) for p in beds]
    wood = ground.difference(round_.buffer(0.4)).difference(ways)
    return SimpleNamespace(ground=ground, round=round_, beds=beds, lawns=lawns, soil=unary_union(beds).difference(unary_union(lawns)), lawn=unary_union(lawns + [wood]), sand=ring, slabs=unary_union([ground, TERRACE]).difference(unary_union(beds + [wood, ring])), wood=wood, ways=ways)


@lru_cache(1)
def trees(streets):
    """The single trees, and planes close together in the wood on the side of the promenade; x, z, kind, height."""
    here, chance, out = laid(streets), np.random.default_rng(31), [list(t) for t in SINGLE]
    wood = here.wood.buffer(-1.3).difference(here.ways.buffer(1.6)).difference(here.round.buffer(2)).intersection(Polygon([(740, 130), (806, 130), (800, 168), (786, 180), (784, 210), (800, 228), (804, 260), (740, 260)]))
    shapely.prepare(wood)
    left, top, right, low = wood.bounds
    for i in range(int((right - left) / APART) + 1):
        for j in range(int((low - top) / APART / 0.866) + 1):
            dx, dz, high = chance.random(3)
            x, z = left + (i + (j % 2) / 2 + (dx - 0.5) * 0.4) * APART, top + (j + (dz - 0.5) * 0.4) * APART * 0.866
            if wood.contains(Point(x, z)) and all(math.dist((x, z), t[:2]) > 6.5 for t in out):
                out.append([round(x, 2), round(z, 2), PLANE, round(14.5 + 4.5 * high, 1)])
    return out


def ours(streets, x, z):
    """Whether a tree of the lists would stand where these grounds have their own, or none."""
    p = Point(x, z)
    return laid(streets).ground.buffer(1).contains(p) or TERRACE.contains(p) or box(*CHURCHYARD).contains(p)


def open_(streets, x, z):
    """Whether a lamp, a bench or a basin of the lists would stand where all is furnished piece by piece, see src/city/lealtad/ and src/city/jeronimos/."""
    p = Point(x, z)
    return laid(streets).ground.contains(p) or TERRACE.contains(p) or box(933.5, 385.3, 1010.8, 423.4).contains(p)
