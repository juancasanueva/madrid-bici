"""San Francisco el Grande and the square before it: the round church with its front, its towers, the ring of its chapels and the wings to both sides; the railing, the round bed the cars drive about, the garden across the street.
The same places as src/city/francisco/places.ts, from the street map, the land register and the picture from the air."""
import math
from functools import lru_cache
from types import SimpleNamespace

import shapely
from shapely.geometry import LineString, Point, Polygon

# The middle of the round; u runs to the north, w out of the front into the square.
ORIGIN, TURN = (-1025.7, 845.5), -1.9296
# The round under the great dome; the bow of the front: its middle, how far from there to its face, how far it swings to both sides.
ROUND, BOW = 19.4, (0.65, 6.3, 27.9, 0.5215)
# The towers: where their middles are, and half as wide as they are.
TOWERS, TOWER = [(-10.25, 16.25), (11.4, 16.25)], 3.2
# The chapels and the low wings to both sides, from the front to the back.
NORTH = [(14.4, 30.5), (31.4, 26.6), (31.3, 17.3), (26.8, 17.3), (28.3, 13.7), (30, 8), (30.7, 3.8), (31, -2.6), (30.4, -8.5), (29.7, -11.4), (27.9, -17.1), (25.7, -21.6), (14.5, -21.3)]
SOUTH = [(-13.1, 30.5), (-29.1, 26.9), (-29.2, 20.9), (-21, 22.4), (-29.3, 11.1), (-29.4, -14), (-26.3, -14), (-26.2, -16.5), (-23.7, -20.1), (-13.8, -20.4)]
CHOIR = [(-10.5, -39.8), (10.7, -39.8), (14.5, -21.8), (-13.8, -21.7)]
# The railing before the front, from the south to the north.
RAILING = [(-16.2, 29.9), (-17.7, 36.4), (-14, 38.4), (-9.8, 40), (-5.5, 41.1), (-1.1, 41.6), (3.3, 41.5), (7.7, 41), (12.1, 39.9), (16.2, 38.3), (20.1, 36.2), (18.3, 29.7)]
# The round bed in the square and the island north of it, on the map, and how wide their stone rims are.
BED, ISLAND, RIM = (-970.05, 823.5, 4.55), [(-975.4, 793.3), (-976, 796.8), (-975.2, 807.8), (-974.3, 808.4), (-971.1, 807.5), (-971.3, 806.2)], 0.3
# The garden across the street, of the street map.
GARDEN = 253299540
ROUNDED, CYPRESS, HOLM, CEDAR = 1, 2, 7, 8
# x, z, kind, height: a great cedar, a holm oak, cypresses in a row.
SINGLE = [(-1005.2, 784.4, CEDAR, 15), (-1001.8, 780.6, HOLM, 9), (-998.6, 791, CYPRESS, 9.4), (-1000.9, 789.8, CYPRESS, 10.2), (-996.2, 790.4, CYPRESS, 9.2), (-998.4, 784.6, ROUNDED, 8.5)]


def place(u, w):
    """A place about the church on the map."""
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def axes(x, z):
    """A place on the map in the axes of the church."""
    c, s = math.cos(TURN), math.sin(TURN)
    return (x - ORIGIN[0]) * c + (z - ORIGIN[1]) * s, (z - ORIGIN[1]) * c - (x - ORIGIN[0]) * s


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def bow(back=0.0, n=16):
    """The line of the front, so far behind its face, from the south to the north."""
    u, w, r, half = BOW
    return [(u + math.sin(a) * (r - back), w + math.cos(a) * (r - back)) for a in (half * (2 * i / n - 1) for i in range(n + 1))]


def masses():
    """What stands of it in a few clear blocks, metres over the street: the rooms over the porch, the ring of chapels, the choir, the round with its dome and lantern, the towers."""
    round_ = lambda r, n=32: plot([(math.cos(k * 2 * math.pi / n) * r, math.sin(k * 2 * math.pi / n) * r) for k in range(n)])
    square = lambda u, w, r: plot([(u - r, w - r), (u + r, w - r), (u + r, w + r), (u - r, w + r)])
    return [(16.5, plot(NORTH + [(14.5, 13)])), (16.5, plot(SOUTH + [(-13.4, 13)])), (21, plot([(-13.4, 13)] + bow(5.2) + [(14.5, 13)])), (24, plot(CHOIR[:3] + [(14.5, -8), (-13.8, -8)] + CHOIR[3:])),
            (36, round_(ROUND)), (45, round_(12.5)), (57, round_(4)), *[(41, square(u, w, TOWER)) for u, w in TOWERS]]


@lru_cache(1)
def laid(streets):
    bed, island = Point(BED[:2]).buffer(BED[2], 24), Polygon(ISLAND).buffer(0.1)
    return SimpleNamespace(terrace=plot(bow(1.5) + RAILING[-2:0:-1]), bed=bed, soil=Point(BED[:2]).buffer(BED[2] - RIM, 24), island=island, garden=Polygon(streets.line(streets.ways[GARDEN])).buffer(0))


def asphalt(streets, carriage):
    """The carriageway, kept off the bed and the island in the square."""
    here = laid(streets)
    return shapely.set_precision(carriage.difference(here.bed).difference(here.island), 0.001)


def trees():
    """x, z, kind, height."""
    return [list(t) for t in SINGLE]


def ours(streets, x, z):
    """Whether a tree of the lists would stand where the square has its own, or none."""
    here, p = laid(streets), Point(x, z)
    return any(shape.buffer(1).contains(p) for shape in (here.garden, here.terrace, here.bed, here.island))


def open_(streets, x, z):
    """Whether a lamp, a bench or a basin of the lists would stand where all is furnished piece by piece, see src/city/francisco/."""
    return ours(streets, x, z)
