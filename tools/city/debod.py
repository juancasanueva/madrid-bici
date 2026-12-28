"""The hill of the Templo de Debod: level ground about its two pools, the causeway through the water, the terrace of the temple, and the wood about it all.
The same places as src/city/debod/places.ts, from the street map and the picture from the air."""
import math
from functools import lru_cache
from types import SimpleNamespace

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

# The door of the temple, and how far its front is turned: u runs along the front to the north, w from the door through the gates to the east.
ORIGIN, TURN = (-1280, -672.9), -1.780939793703697
# How high the pavement lies; over it the water, the rims of the pools, the causeway and the terrace.
LEVEL, KERB = 5.35, 0.13
HIGH = dict(water=0.25, rim=0.5, causeway=0.47, terrace=1.07)
CAUSEWAY = [(-6.46, 2.95), (-6.54, 9.3), (-7.85, 62.8), (8.3, 63.05), (6.87, 9.4), (6.78, 2.95)]
TERRACE = [(-16.02, 5.35), (-6.46, 5.35), (-6.46, 2.95), (6.78, 2.95), (6.78, 5.4), (16.83, 5.4), (14.57, -25.8), (-14.25, -25.8)]
POOL = [(-16.38, 9.25), (-21.26, 78.7), (21.58, 78.6), (17.08, 9.25)]
EDGE = [
    (19.7, -94.5), (18.7, -87), (17.8, -80.6), (20.8, -73.1), (21.5, -67), (23.4, -54.3), (26, -42.2), (24.9, -32.2), (25.2, -21.9), (26.8, -7.6), (29.9, 13.5), (34, 32.8), (35.3, 48.4), (38.1, 66.4), (41.2, 80.4), (45.2, 88.4), (43, 96.1), (37.2, 101.8),
    (-34, 101.1), (-37.4, 94.3), (-40.2, 83.5), (-40.8, 75.2), (-37.9, 58.4), (-34.7, 40.7), (-30.1, 24.3), (-27.4, -0.7), (-25.1, -25.8), (-22.4, -38.5), (-23.4, -53), (-21.6, -66), (-20, -75.8), (-19.8, -81.9), (-21.6, -90), (-17.9, -95.3), (-13.6, -94.2), (15, -93.9)]
# Steps: from the causeway up to the terrace between two places on the way from the door, and up to the causeway from both sides; how deep a tread is.
RISE = dict(steps=4, top=2.95, foot=4.35)
SIDES, SIDE = ((6.83, 8.39), (-6.46, -8.63)), (5.4, 8.23)
# The stairs from the street: along the outside of the wall under the lawn, down from arms of the square at both ends to a landing before the memorial, which stands in a recess, and nine steps more.
STAIRS = dict(wall=105.6, recess=(-4.35, 4.53), front=107.4, to=112.9, half=7.6, top=30, end=35, tread=0.36, rise=0.15, flight=6, flights=4, last=9)
LANDING = STAIRS["rise"] * STAIRS["flight"] * STAIRS["flights"]
# Beside the pool one walks on sand: between these two places on the way from the door to the gates.
SANDY = (-30, 80)
PLANE, CYPRESS, HOLM = 0, 2, 7
# Trees stand in two rows along the edges of the square; so far apart.
APART, ROWS, BELT = 8.2, (3.2, 11), 17


def place(u, w):
    """A place of the hill on the map."""
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def axes(x, z):
    """A place on the map in the axes of the temple."""
    c, s = math.cos(TURN), math.sin(TURN)
    return (x - ORIGIN[0]) * c + (z - ORIGIN[1]) * s, (z - ORIGIN[1]) * c - (x - ORIGIN[0]) * s


def plot(points):
    return Polygon([place(u, w) for u, w in points])


def oblong(u0, w0, u1, w1):
    return plot([(u0, w0), (u1, w0), (u1, w1), (u0, w1)])


def boxes():
    """The arms of the square, the lawn under which the wall stands, the flights with the landing and the recess, the last steps."""
    s = STAIRS
    arms = [oblong(e * s["top"], 99, e * s["end"], s["to"]) for e in (1, -1)]
    recess = oblong(s["recess"][0], s["wall"], s["recess"][1], s["front"])
    lawn = oblong(-s["top"], 99, s["top"], s["front"]).difference(recess)
    flights = oblong(-s["top"], s["front"], s["top"], s["to"]).union(recess)
    return SimpleNamespace(arms=unary_union(arms), lawn=lawn, flights=flights, last=oblong(-s["half"], s["to"], s["half"], s["to"] + s["last"] * s["tread"]))


SQUARE, STAIR = plot(EDGE), boxes()
BED = unary_union([STAIR.arms, STAIR.flights, STAIR.last])


def flights():
    """The ground under the stairs in pieces, each flat or of one slope, so that no face spans a bend: from u, w to u, w, and how deep it lies. It runs through the inner corners of the steps."""
    s, out = STAIRS, []
    run, down = s["flight"] * s["tread"], s["flight"] * s["rise"]
    rest = (s["top"] - s["half"] - s["flights"] * run) / (s["flights"] - 1)
    for e in (1, -1):
        for k in range(s["flights"]):
            a, last = s["top"] - k * (run + rest), k + 1 == s["flights"]
            b, c = a - run + s["tread"], 0 if last else a - run - rest
            out.append(((e * a, s["front"], e * b, s["to"]), lambda u, w, a=a, k=k: k * down + ((a - np.abs(u)) / s["tread"] + 1) * s["rise"]))
            out.append(((e * b, s["front"], e * c, s["to"]), lambda u, w, k=k: np.full(np.shape(u), (k + 1) * down)))
    m = s["to"] + (s["last"] - 1) * s["tread"]
    out.append(((-s["half"], s["to"], s["half"], m), lambda u, w: LANDING + ((w - s["to"]) / s["tread"] + 1) * s["rise"]))
    out.append(((-s["half"], m, s["half"], m + s["tread"]), lambda u, w: np.full(np.shape(u), LANDING + s["last"] * s["rise"])))
    out.append(((s["recess"][0], s["wall"], s["recess"][1], s["front"]), lambda u, w: np.full(np.shape(u), LANDING)))
    return out


def terraced(land, x, z):
    """The heights of the country, smoothed, swell about the temple and dip before the edges: level all over the square; the country falls away beyond the strip of grass before the memorial."""
    out = land.copy()
    near = (x > -1420) & (x < -1130) & (z > -800) & (z < -580)
    level = np.zeros_like(near)
    level[near] = shapely.contains_xy(SQUARE.buffer(5.2), x[near], z[near])
    u, w = axes(x, z)
    out[level & (w < 104.5)] = LEVEL - KERB
    low = near & (np.abs(u) < 36) & (w >= 104.5) & (w < 124)
    out[low] = np.where(w < 118, LEVEL - LANDING - KERB, LEVEL - LANDING - 1.35 - KERB)[low]
    return out


@lru_cache(1)
def laid():
    causeway, terrace = plot(CAUSEWAY), plot(TERRACE)
    ground = SQUARE.union(BED)
    pool, sides = plot(POOL), oblong(-60, SANDY[0], 60, SANDY[1])
    sand = SQUARE.intersection(sides).difference(unary_union([pool, terrace, causeway, oblong(-17, 5, 17.2, 9.4)]))
    return SimpleNamespace(ground=ground, sand=sand, slabs=ground.difference(sand), causeway=causeway, terrace=terrace)


def levels():
    """Grounds that lie at a height of their own, each with that height, a kerb below where one walks."""
    here, flat = laid(), lambda high: lambda x, z: np.full(np.shape(x), LEVEL + HIGH[high] - KERB)
    by = lambda rule: lambda x, z: LEVEL - KERB + rule(*axes(np.asarray(x, float), np.asarray(z, float)))
    # Under every flight of steps the ground runs through their inner corners.
    foot = oblong(-6.6, RISE["top"], 7, RISE["foot"]).intersection(here.causeway).difference(here.terrace)
    up = by(lambda u, w: HIGH["causeway"] + (HIGH["terrace"] - HIGH["causeway"]) * np.clip((RISE["foot"] - w) / (RISE["foot"] - RISE["top"]), 0, 1))
    out = [(here.causeway.difference(unary_union([here.terrace, foot])), flat("causeway")), (here.terrace, flat("terrace")), (foot, up)]
    for a, b in SIDES:
        out.append((oblong(a, SIDE[0], b, SIDE[1]).difference(unary_union([here.causeway, here.terrace])), by(lambda u, w, a=a, b=b: HIGH["causeway"] * np.clip((b - u) / (b - a), 0, 1))))
    level = by(lambda u, w: np.zeros_like(u))
    out += [(STAIR.lawn.difference(SQUARE), level), (STAIR.arms.difference(SQUARE), level)]
    return out + [(oblong(*box), by(lambda u, w, deep=deep: -deep(u, w))) for box, deep in flights()]


@lru_cache(1)
def trees():
    """Old planes in two rows along both sides of the square, with a cypress or a holm oak here and there; x, z, kind, height."""
    chance, out = np.random.default_rng(1972), []
    for side in (1, -1):
        edge = [(u, w) for u, w in EDGE if u * side > 0 and -70 < w < 97]
        line = LineString([place(u, w) for u, w in sorted(edge, key=lambda p: p[1])])
        for k, off in enumerate(ROWS):
            row = line.parallel_offset(off, "right" if side > 0 else "left")
            row = row if row.geom_type == "LineString" else max(row.geoms, key=lambda r: r.length)
            for n in range(int(row.length / APART)):
                a, b, c, d = chance.random(4)
                p = row.interpolate((n + 0.5 * (k % 2) + 0.25 + 0.3 * a) * APART)
                x, z = p.x + (b - 0.5) * 2.2, p.y + (c - 0.5) * 2.2
                kind = CYPRESS if k and d < 0.13 else HOLM if k and d < 0.24 else PLANE
                if SQUARE.distance(Point(x, z)) > 1.6 and all(math.dist((x, z), t[:2]) > 5.4 for t in out):
                    out.append([round(x, 2), round(z, 2), kind, round(dict([(PLANE, 14.2 + 4.2 * d), (CYPRESS, 11 + 9 * d), (HOLM, 7.6 + 3 * a)])[kind], 1)])
    return out


def ours(x, z):
    """Whether a tree of the lists would stand where the hill has its own, or none."""
    u, w = axes(x, z)
    return -72 < w < 100 and SQUARE.distance(Point(x, z)) < BELT or laid().ground.buffer(1).contains(Point(x, z))


def open_(x, z):
    """Whether a lamp, a bench or a basin of the lists would stand where all is furnished piece by piece, see src/city/debod/."""
    return laid().ground.buffer(1).contains(Point(x, z))
