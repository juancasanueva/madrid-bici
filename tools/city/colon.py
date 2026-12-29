"""The Plaza de Colón: the oval pool with its island, the gardens behind their wall of water, whose deck lies higher than the street, and the twin towers across the square.
The same places as src/city/colon/places.ts, from the street map and the picture from the air."""
import math
from functools import lru_cache
from types import SimpleNamespace

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

KERB, RISE = 0.13, 0.25
# The oval pool, the stone rim about it, how high one walks beside it; the island: its middle, how far it is turned, half as wide as it is.
OVAL = [(1024.4, -802.9), (1021.3, -798.4), (1018.8, -794.3), (1017.6, -791.8), (1016.2, -787.6), (1014.9, -783.2), (1014.3, -778.8), (1014.2, -774.4), (1014.4, -770), (1015.3, -765.9), (1016.8, -761), (1018.7, -758.1), (1021.4, -755.9), (1024.1, -755.3), (1026.3, -755.3), (1028.8, -756), (1030.7, -757),
        (1032.5, -758.8), (1035, -762), (1037.4, -765.7), (1039.4, -769.7), (1040.8, -773.6), (1042.1, -777.7), (1042.7, -781.3), (1043, -785.6), (1042.9, -788.9), (1042.6, -793), (1042, -796.8), (1040.8, -800.9), (1039.2, -803.4), (1036.8, -805.6), (1033.1, -806.7), (1028.9, -806.4)]
RIM, STREET = 1.9, 13.95
ISLAND = (1028.72, -780.9, 0.2083, 6.3)
# The round basin at the south end of the wall of water: u runs from the street into the gardens, w along the wall to the south.
ORIGIN, TURN = (1080, -726), 0.3205
# How high the deck lies, the street under its wall, and the mirror of water before the great stones.
DECK, LOW, MIRROR = 16.0, 14.05, 17.0
# Before the round: the wall and the outer edge of the pool under it, the inner edge of the upper pool, the round terrace; how far the wall runs to the north; the edge of the deck in the gardens.
WALL, OUTER, INNER, ROUND, NORTH, EDGE, DISC = 14.2, 18.0, 13.0, 7.4, -59.3, 4.6, 17.4
SHORE, RING = -4.3, 10.8
# The pools end at this angle beyond the south, the round stairs run from there to the other one, so far out; the way up from the north between two places on the way along the wall.
END, STAIRS, FOOT = -0.28, (-0.24, 0.66), 20.7
RAMP = (-5.2, 2.6, -74)
# The pool that mirrors the great stones at the east end of the gardens.
POOL = [(1190.5, -758), (1201, -762), (1207.6, -745), (1206.6, -730), (1204.6, -712.5), (1201, -690), (1191.5, -692.5), (1195.4, -705), (1197, -724), (1196, -742)]
# The gardens, the walks across them, the bow of benches, lawns and groves.
GARDENS = [(1100, -797), (1158, -793.6), (1221, -788.6), (1229.6, -758.9), (1220.8, -720), (1215.3, -679.6), (1211, -662), (1140, -684.5), (1096, -699.6), (1084, -703), (1080, -720), (1084, -760)]
NORTHERN = [(1095.6, -738.6), (1178.5, -767.6), (1222, -783.6), (1227, -773), (1187, -758.6), (1099.4, -727.4)]
SOUTHERN = [(1099.4, -723.6), (1158, -703.4), (1184, -693.6), (1184, -686.4), (1155, -695.6), (1095, -715)]
BOW = [(1180, -759), (1191.4, -756), (1196, -742), (1197, -724), (1195.4, -705), (1191.4, -690), (1179, -689), (1183, -697), (1186, -714), (1186, -730), (1183.5, -745)]
STONES = [(1201, -762), (1212, -772), (1226, -771.5), (1229, -758.9), (1220.4, -722), (1219, -711), (1204.6, -712.5), (1206.6, -730), (1207.6, -745)]
LAWNS = [[(1106.8, -796), (1104.7, -789.4), (1122.3, -786.3), (1127.7, -785.8), (1143.4, -783.1), (1158.1, -782.1), (1160, -781.9), (1167.6, -779.5), (1182.2, -780.4), (1185.9, -770.2), (1222.2, -783.6), (1220, -788.2), (1159.7, -791.9)],
         [(1097.4, -712.8), (1111, -708), (1110, -699), (1100, -698)], [(1156, -693.4), (1186, -684), (1212, -688), (1212, -664), (1187, -671), (1150, -684)], [(1203.5, -711), (1218, -710.4), (1215, -690.4), (1201.8, -690.2)]]
# The small house over the hall below the ground.
HOUSE = [(1103.5, -776), (1106.4, -784.4), (1122.9, -779.1), (1120.2, -770.5)]
# The two towers across the square with the low house they stand on: u to the right of the way between them, w towards the square.
TOWERS, TURNED = (971.8, -842.1), 0.3218
PLATES, HALL = [(-21.6, -3.7, -2.6, 13.4), (4.4, -13.8, 21.4, 5.6)], [(-16.2, -26.8), (-21, -8.4), (-24, -9.2), (-26.9, 1.1), (-30.5, 14.1), (-14.3, 13.8), (1.8, 13.7), (1.8, 7.1), (22.2, 5.6), (22, -21), (15.9, -21.9), (10.4, -22.8)]
PLANE, ROUNDED, CYPRESS, OLIVE, PINE, HOLM, CEDAR = 0, 1, 2, 3, 6, 7, 8
# x, z, kind, height: groups of umbrella pines on the gravel, olives, cypresses, the grove in the south, holm oaks and a cedar on the lawn.
SINGLE = [(1097.8, -749.9, PINE, 10.5), (1102.5, -753.2, PINE, 11.5), (1106.6, -757.4, PINE, 10), (1100.6, -762, PINE, 12), (1105.4, -766.4, PINE, 10.8), (1101.1, -772.1, PINE, 9.8), (1118.6, -765.9, OLIVE, 5.6), (1123.8, -769, OLIVE, 5.2),
          (1113.2, -705.8, PINE, 10.4), (1102, -706.1, PINE, 11.6), (1106.4, -701.6, HOLM, 7.6), (1100.2, -701, CYPRESS, 9.6), (1165.3, -704.6, OLIVE, 5.4), (1158.6, -707.4, OLIVE, 5.8), (1171.6, -709.4, OLIVE, 5.2),
          (1150.4, -770.9, HOLM, 8.2), (1143.1, -770.4, CYPRESS, 10), (1160.5, -766.4, PINE, 10.6), (1167.4, -769, PINE, 11.4), (1175.4, -773.4, PINE, 10.2), (1117.2, -790.1, HOLM, 9.2), (1136.2, -788.7, CEDAR, 13), (1155.2, -787.4, HOLM, 8.8), (1175.1, -785.3, CYPRESS, 11),
          (1181.4, -786.6, CYPRESS, 10), (1189.4, -780.4, HOLM, 9.6), (1198.4, -784, CEDAR, 14), (1207.4, -782.4, HOLM, 8.6), (1158, -688.6, PLANE, 14), (1167.6, -684.4, PLANE, 15.4), (1177, -681, PLANE, 14.6), (1186.6, -678, PLANE, 15.8), (1197, -680.4, PLANE, 13.8), (1206.4, -683.6, ROUNDED, 9), (1163.6, -677.4, CYPRESS, 11),
          (1173.4, -673.4, HOLM, 9), (1184.6, -670.4, PLANE, 13.6), (1196.4, -670.4, PLANE, 14.4), (1206, -670.6, ROUNDED, 8.6), (1211, -700.6, OLIVE, 5.4), (1206.4, -695.4, OLIVE, 4.8)]


def turned(origin, turn, u, w):
    c, s = math.cos(turn), math.sin(turn)
    return origin[0] + u * c - w * s, origin[1] + u * s + w * c


def place(u, w):
    """A place about the round basin on the map."""
    return turned(ORIGIN, TURN, u, w)


def axes(x, z):
    """A place on the map in the axes of the round basin."""
    c, s = math.cos(TURN), math.sin(TURN)
    return (x - ORIGIN[0]) * c + (z - ORIGIN[1]) * s, (z - ORIGIN[1]) * c - (x - ORIGIN[0]) * s


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def about(r, a=-math.pi, b=math.pi, n=48):
    """Places at so far from the middle of the round, from one angle to another; 0 is the south, a quarter turn the gardens."""
    return [(r * math.sin(a + (b - a) * k / n), r * math.cos(a + (b - a) * k / n)) for k in range(n + 1)]


def line(r):
    """Along the wall at so far from the middle: from the north down, then round to the south."""
    return [(-r, NORTH)] + about(r, -math.pi / 2, END, 24)


@lru_cache(1)
def laid():
    disc = lambda r: plot(about(r)[:-1])
    lower = plot(line(OUTER) + line(WALL)[::-1])
    bridge = plot([(-2.6, -RING - 0.4), (2.6, -RING - 0.4), (2.6, -ROUND + 1), (-2.6, -ROUND + 1)])
    upper = plot(line(INNER) + about(RING, END, math.pi / 2, 12) + about(RING, math.pi / 2, math.pi, 12) + [(SHORE, -RING), (SHORE, NORTH + 0.9), (-INNER, NORTH + 0.9)]).difference(disc(ROUND)).difference(bridge)
    stairs = plot(about(DISC, *STAIRS, 12) + about(FOOT, *STAIRS, 12)[::-1])
    deck = unary_union([plot([(-WALL, NORTH), (EDGE, NORTH), (EDGE, 0), (-WALL, 0)]), disc(DISC)]).difference(plot(line(OUTER + 4) + line(WALL)[::-1])).buffer(0)
    ramp = plot([(RAMP[0], NORTH), (RAMP[1], NORTH), (RAMP[1], RAMP[2]), (RAMP[0], RAMP[2])])
    oval = Polygon(OVAL)
    x, z, turn, half = ISLAND
    island = Polygon([turned((x, z), turn, a * half, b * half) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    gardens = Polygon(GARDENS).difference(unary_union([lower.buffer(4)]))
    pool, house = Polygon(POOL), Polygon(HOUSE)
    lawns = unary_union([Polygon(p).buffer(0) for p in LAWNS]).difference(unary_union([ramp.buffer(0.3), deck]))
    # Slabs all round the end of the wall as well, from the kerb of the street to the first lawn.
    apron = unary_union([lower.buffer(2.2), plot(about(31, -math.pi / 2, 1.15, 24) + [(0, 0)])]).difference(unary_union([lower, upper, lawns]))
    walks = unary_union([Polygon(NORTHERN), Polygon(SOUTHERN), Polygon(BOW), Polygon(STONES), deck, ramp, stairs, apron])
    return SimpleNamespace(oval=oval, island=island, lower=lower, upper=upper, deck=deck, ramp=ramp, stairs=stairs, pool=pool, lawns=lawns.difference(walks), walks=walks.difference(pool), gardens=gardens, house=house,
                           water=unary_union([oval.buffer(-RIM).difference(island), lower, upper, pool]), ground=unary_union([gardens, deck, ramp, stairs, lower, pool, Polygon(STONES), Polygon(BOW)]))


def terraced(land, x, z):
    """The country slopes from the hill down to the street; the gardens lie level on it as far as their wall. The land rises to the deck well behind that wall, so that none of it shows before it."""
    ring = plot([(-5.2, -66), (-5.2, 0), (4, 8), (12, 16.5), (16, 24)])
    raised = Polygon(list(ring.exterior.coords)[:5] + [(1140, -684), (1213, -661), (1216, -690), (1231, -759), (1222, -789), (1158, -794)]).buffer(0)
    near = (x > 1070) & (x < 1240) & (z > -805) & (z < -650)
    points = shapely.points(x[near], z[near])
    inner = np.where(shapely.contains(raised, points), shapely.distance(raised.exterior, points), 0)
    much = np.clip(inner / 8, 0, 1)
    out = land.copy()
    out[near] = land[near] + (np.maximum(land[near], DECK - KERB) - land[near]) * much * much * (3 - 2 * much)
    return out


def levels(at):
    """Grounds that lie at a height of their own, each with that height, a kerb below where one walks. at: how high the land lies."""
    here, flat = laid(), lambda high: lambda x, z: np.full(np.shape(x), high - KERB)
    foot = float(at(np.array([place(0, RAMP[2])[0]]), np.array([place(0, RAMP[2])[1]]))[0])

    def ramp(x, z):
        _, w = axes(np.asarray(x, float), np.asarray(z, float))
        return foot + (DECK - KERB - foot) * np.clip((w - RAMP[2]) / (NORTH - RAMP[2]), 0, 1)

    def stairs(x, z):
        u, w = axes(np.asarray(x, float), np.asarray(z, float))
        return DECK - KERB - (DECK - LOW) * np.clip((np.hypot(u, w) - DISC) / (FOOT - DISC), 0, 1)
    return [(here.upper, flat(DECK)), (here.deck.difference(here.upper), flat(DECK)), (here.ramp, ramp), (here.stairs, stairs), (here.lower, flat(LOW)), (here.oval.buffer(-RIM), flat(STREET)), (here.pool, flat(MIRROR))]


def masses():
    """The small house in the gardens."""
    return [(3.8, Polygon(HOUSE).buffer(-0.3, join_style=2))]


def towers():
    """The two towers and the low house under them."""
    box = lambda a, b, c, d: Polygon([turned(TOWERS, TURNED, u, w) for u, w in ((a, b), (c, b), (c, d), (a, d))])
    return [(105, box(*p).buffer(-1.3, join_style=2)) for p in PLATES] + [(8.6, Polygon([turned(TOWERS, TURNED, u, w) for u, w in HALL]).buffer(-0.5, join_style=2))]


def trees():
    """x, z, kind, height."""
    return [list(t) for t in SINGLE]


def ours(x, z):
    """Whether a tree of the lists would stand where the gardens have their own, or in a pool."""
    here, p = laid(), Point(x, z)
    return here.ground.buffer(1).contains(p) or here.oval.buffer(1).contains(p)


def open_(x, z):
    """Whether a lamp, a bench or a basin of the lists would stand where all is furnished piece by piece, see src/city/colon/."""
    return ours(x, z)
