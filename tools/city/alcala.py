"""The Plaza de la Independencia: the island of the Puerta de Alcalá with the curved beds it has had since its last works, the pavements and
islands round it by their mapped kerbs, and the small square behind the railing of the Retiro, which lies level before its two flights of
steps. The beds and kerbs are those of the street map, the square of the Retiro is measured in the picture from the air.
The same places as src/city/alcala/places.ts."""
import math
from functools import lru_cache
from types import SimpleNamespace

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

# The middle of the gate, and the way its ten columns look: to the east, up the Calle de Alcalá.
GATE, EAST = (1171.9, -199.8), (0.988, -0.157)
# The gate of the Retiro, and the way one walks in through it.
PARK, IN = (1238.4, -164.4), (math.cos(math.radians(30)), math.sin(math.radians(30)))

# Beds of the street map: rosemary towards the kerb, grey shrubs and grasses towards the gate.
ROSEMARY = (323039754, 323039756, 1586478768, 1586478769, 1586478770, 1586478771, 1586478776, 1586287848, 1586478789, 1586478790, 1586287841)
SILVER = (323039759, 1586478772, 1586478773, 1586478774, 1586478775, 1586478777, 1586478778, 1585481173)
KERBS, ISLET, MEDIAN, HALF = (323039774, 1586478762, 1586478763), (1586478788, 1586478789, 1586478790), 1586287838, 393196790
PAVED = (1586287816, 1586287817, 1586287828, 1586287829, 1586287837, 1586287840, 1586287841, 1586287842, 1586287846, 1586287847)
CYCLES = (1585481174, 1585481177, 1585481179, 1585481180)
# Asphalt reaches from kerb to kerb inside this line, which runs over the pavements and straight across the mouths of the streets.
ROUND = Polygon([(1096.5, -201.5), (1096.5, -179.2), (1112, -181.2), (1121, -177), (1130, -152), (1152, -142.3), (1182.5, -141.3), (1216, -150), (1236, -176), (1244, -200), (1243, -228.3), (1237.5, -229.5), (1236.5, -236), (1216, -246), (1187, -249), (1181, -255.5), (1182.5, -263.5), (1167.5, -262.6), (1160, -262), (1136, -254), (1114, -238), (1103, -226)])
# Where the kerb runs smoothly though the map has a bite in it.
PATCH = Point(1165.6, -259.4).buffer(2.4)

# The square of the Retiro, in metres walked in from its gate and metres to the right: its floor, the steps, the lawn between them, the pool.
FLOOR, SIDE, FLIGHT, LAWN = (0.6, 30.4), 15.4, ((-15.1, -6.2), (5.8, 15.1)), (31.6, 40.0, -5.7, 5.3)
STEPS, TREAD = (30.4, 31.15, 31.9, 33.5, 34.2, 34.9, 36.5, 37.2, 37.9, 38.6, 39.3), 0.75
BED = [(16.7, -1.6), (19.3, -4.1), (30.0, -4.1), (30.0, 4.1), (19.3, 4.1), (16.7, 1.6)]
POOL = (18.4, 30.2, -2.7, 2.7)
# Lawns along the avenue behind, and how far its trees reach.
LAWNS, AVENUE = [(43.4 + i * 27.6, 67.6 + i * 27.6, -5.1, 4.6) for i in range(3)], 128


def walked(a, v):
    """A place in the square of the Retiro, on the map."""
    return PARK[0] + IN[0] * a - IN[1] * v, PARK[1] + IN[1] * a + IN[0] * v


def back(x, z):
    """The other way round."""
    dx, dz = np.asarray(x) - PARK[0], np.asarray(z) - PARK[1]
    return IN[0] * dx + IN[1] * dz, IN[0] * dz - IN[1] * dx


def plot(a0, a1, v0, v1):
    return Polygon([walked(a, v) for a, v in ((a0, v0), (a1, v0), (a1, v1), (a0, v1))])


COURT = plot(FLOOR[0], FLOOR[1], -SIDE, SIDE)
STAIRS = unary_union([plot(FLOOR[1], LAWN[1], *side) for side in FLIGHT])
TERRACE = plot(*LAWN)
FLOWERS = Polygon([walked(a, v) for a, v in BED]).difference(plot(*POOL))
MOWED = unary_union([plot(*l).buffer(-0.7) for l in LAWNS])
YARD = plot(-1.2, 42, -17.4, 17.2)


def flat(a, v):
    """How high the square of the Retiro lies: level but for what lets the rain run off."""
    return 17.14 + 0.004 * a - 0.008 * v


def stepped(a, low, high):
    """A slope that nowhere stands out of the steps laid over it."""
    n = len(STEPS)
    return low + (high - low) * np.interp(a, [*STEPS, STEPS[-1] + TREAD - 0.05], [k / n for k in range(n + 1)])


def terraced(land, x, z):
    """The heights of the country know nothing of steps: the square before them is made level, five metres from height to height."""
    a, v = back(x, z)
    out = land.copy()
    inside = (a > -4) & (a < STEPS[-1]) & (np.abs(v) < SIDE + 2)
    top = land[np.unravel_index(np.argmin((a - 42) ** 2 + v**2), land.shape)]
    out[inside] = np.where(a < STEPS[0], flat(a, v), flat(STEPS[0], v) + (top - flat(STEPS[0], v)) * (a - STEPS[0]) / (STEPS[-1] - STEPS[0] + TREAD))[inside]
    return out


def level(name, ground, x, z):
    """The heights of the square's own floors."""
    a, v = back(x, z)
    if name == "court":
        return flat(a, v)
    high = ground.at(*walked(np.full_like(v, LAWN[1]), v))
    if name == "terrace":
        return high - (LAWN[1] - a) * 0.014
    return stepped(a, flat(STEPS[0], v), high)


def strips(shape):
    """The steps one by one."""
    ends = [FLOOR[1], *STEPS[1:], STEPS[-1] + TREAD - 0.05, LAWN[1]]
    return [shapely.intersection(shape, plot(a, b, -20, 20)) for a, b in zip(ends, ends[1:])]


def bent(shape, rounds=3, sharp=55):
    """The same outline with its flat bends drawn round, its sharp corners kept."""
    line = np.asarray(shape.exterior.coords)[:-1]
    for _ in range(rounds):
        before, after = line - np.roll(line, 1, 0), np.roll(line, -1, 0) - line
        turn = np.abs(np.degrees(np.arctan2(before[:, 0] * after[:, 1] - before[:, 1] * after[:, 0], (before * after).sum(1))))
        line = np.array([q for p, b, a, t in zip(line, before, after, turn) for q in ([p] if t > sharp else [p - b / 4, p + a / 4])])
    return Polygon(line).buffer(0).simplify(0.015)


@lru_cache(1)
def laid(streets):
    line = lambda i: streets.line(streets.ways[i])
    area = lambda i: Polygon(line(i)).buffer(0)
    island = Polygon([p for i in KERBS for p in line(i)]).buffer(0)
    islet, median, half = unary_union([area(i) for i in ISLET]).buffer(0.45, join_style=2), area(MEDIAN), area(HALF)
    paved = unary_union([area(i) for i in PAVED])
    # Between a pavement and the island of its bus stop runs the way for bicycles, on the same kerb.
    closed = unary_union([paved.union(PATCH).buffer(1.7).buffer(-1.7), islet, island, median, half])
    cycles = unary_union([LineString(line(i)).buffer(1.15, cap_style=2) for i in CYCLES]).difference(paved.buffer(-0.4)).intersection(Point(GATE).buffer(140))
    beds = [(kind, bent(area(i)).intersection(closed.buffer(-0.35))) for kind, ways in (("rosemary", ROSEMARY), ("silver", SILVER)) for i in ways] + [("rosemary", median.buffer(-0.35))]
    return SimpleNamespace(island=island, islet=islet, median=median, half=half, paved=paved, closed=closed, cycles=cycles, beds=[(k, q) for k, p in beds for q in getattr(p, "geoms", [p]) if q.area > 2] + [("flower", p) for p in getattr(FLOWERS, "geoms", [FLOWERS])],
                           soil=unary_union([p for _, p in beds] + [FLOWERS]), isle=unary_union([island, islet]))


def asphalt(streets, carriage):
    """The carriageway from kerb to kerb, as the street map draws them."""
    here = laid(streets)
    carriage = carriage.union(ROUND).difference(here.closed)
    near = ROUND.buffer(12)
    # Rounded a little farther out than it is needed, and set in to the millimetre: the kerbs of the rest of the city keep the corners they have.
    smooth = carriage.intersection(near.buffer(4)).buffer(-0.8, quad_segs=4).buffer(0.8, quad_segs=4)
    return shapely.union_all([carriage.difference(near), smooth.intersection(near)], grid_size=0.001)


def edges(streets):
    """The outlines the game plants: kind and corners against the clock as seen from above."""
    out = []
    for kind, p in laid(streets).beds:
        p = shapely.geometry.polygon.orient(shapely.simplify(p, 0.03), -1)
        out.append([kind, [[round(x, 2), round(z, 2)] for x, z in p.exterior.coords[:-1]]])
    return out


# Free of trees: the way from the crossing to the gate of the Retiro.
WAY = Polygon([(1216, -184), (1234, -189), (1248, -180), (1236, -154), (1226, -163)])


@lru_cache(1)
def trees(streets):
    """Plane trees in rows along the pavements where the street map has none yet, and tall ones along the avenue behind the steps; x, z, kind, height."""
    here, chance, out = laid(streets), np.random.default_rng(7), []
    known = [at for _, at, _ in streets.points(lambda t: t.get("natural") == "tree") if here.paved.buffer(3).contains(Point(at))]
    ways = unary_union([LineString(streets.line(w)).buffer(2.2) for w in streets.ways.values() if w.get("tags", {}).get("footway") == "crossing" and len(streets.line(w)) > 1] + [here.cycles.buffer(0.9), WAY])
    for i in (1586287816, 1586287828, 1586287829, 1586287846, 1586287847):
        ground = Polygon(streets.line(streets.ways[i])).buffer(0)
        for inset, apart in ((2.4, 7.6), (9.4, 8.4)):
            for ring in getattr(ground.buffer(-inset), "geoms", [ground.buffer(-inset)]):
                line = ring.exterior
                for at in np.arange(0, line.length, apart):
                    x, z = line.interpolate(at + chance.uniform(-0.6, 0.6)).coords[0]
                    if ways.contains(Point(x, z)) or any(math.dist((x, z), t[:2]) < 6 for t in out + known):
                        continue
                    out.append([round(x, 2), round(z, 2), 0, round(12.5 + 4 * chance.random(), 1)])
    for v in (-15.4, -9.8, 8.9, 14.6):
        for at in np.arange(45.5, AVENUE, 6.6):
            x, z = walked(at + chance.uniform(-0.5, 0.5), v + chance.uniform(-0.3, 0.3))
            out.append([round(x, 2), round(z, 2), 1, round(15.5 + 3.5 * chance.random(), 1)])
    return out


CLEAR = unary_union([plot(-1, AVENUE, -17.6, 17.2)])


def ours(streets, x, z):
    """Whether a tree of the lists would stand where the square has its own, or none."""
    p = Point(x, z)
    return CLEAR.contains(p) or laid(streets).isle.contains(p)


def open_(streets, x, z):
    """Whether a lamp, a bench or a basin of the lists would stand where the square is furnished piece by piece, see src/city/alcala/."""
    p = Point(x, z)
    return laid(streets).isle.buffer(0.5).contains(p) or YARD.contains(p)
