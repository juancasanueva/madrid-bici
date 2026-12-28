"""The Jardines de Sabatini below the Royal Palace: level ground between their walls, the court to the south of them, the terrace before the palace's north front, and the way down from the north.
The same places as src/city/sabatini/places.ts, from the street map and the picture from the air."""
import math
from functools import lru_cache
from types import SimpleNamespace

import numpy as np
import shapely
from scipy import ndimage
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union

# The middle of the basin, and how far the gardens are turned: u runs to the east, w to the palace in the south.
ORIGIN, TURN = (-977.7, -216.9), 0.0935
KERB = 0.13
# How high one walks: in the gardens and in the court of the palace beside them, on the square to the north, on the terrace of the palace.
LEVEL, SQUARE, TERRACE = -12.57, -11.07, -8.17
# The ground between the walls, from the north-west round by the east; the niches in the north hold the stairs.
GARDEN = [
    (-71.9, -40), (-59, -40), (-30.8, -40), (-30.8, -43.3), (-14.8, -43.3), (-14.8, -40), (15.9, -40), (15.9, -43.3), (30.8, -43.3), (30.8, -40), (62.1, -40.3), (66.7, -42), (76.5, -42),
    (77.2, -20.5), (77.5, -0.6), (77.6, 19.9), (77.7, 42.2), (-69.6, 44.4), (-69.6, 42.9)]
COURT = [(-69.6, 44.4), (77.7, 42.2), (77.9, 90.3), (-93.2, 90.3), (-93.9, 78), (-93.6, 71.2), (-89.7, 58.3), (-84.8, 52.4), (-76.9, 46.9)]
BALCONY = [(-72, 90.3), (70.6, 90.3), (70.6, 108), (-72, 108)]
# West of the way down the square ends at a wall over the street.
CORNER = [(-71.9, -40), (-72.3, -54.6), (-73.3, -60.2), (-43.1, -91.9), (-43.1, -40), (-59, -40)]
# The way down for wheels: u, w at its foot to u, w at its head; and the flights of steps beside the two horses.
RAMP, FLIGHTS = (-69.4, -40, -61, -58), [(-30.8, -26), (-21, -14.8), (15.9, 21.5), (26.5, 30.8)]
STEPS = (-39.8, -43.3)
# Four gardens of box, each of four beds about a small fountain: their middles; how far they reach west, east, north and south; half a path; the round about the fountain.
PARTERRES, REACH, PATH, ROUND = [(45.3, -17.6), (45.4, 16.4), (-45.5, -17.3), (-45.5, 16.8)], (13.45, 14.2, 13.6, 14.2), 0.8, 5
# Low hedges in the shape of a key along the wide paths, u and w of their corners.
KEYS, KEY = [(u, w) for u in (23, -24.9) for w in (-31.5, -16.1, 4.1, 19.4)], (2.9, 11.6)
# About the basin: its rim from outside, the inner hedge and the outer one.
BASIN, INNER, OUTER = (9.6, -25, 25.4), (10.35, -26.1, 26), (15.5, -31.2, 31.2)
# How far the quarter rounds at the corners of the rim are cut in, and half the way through the gaps of the hedges at both ends.
CUT, GAP = 3, 1.3
# The high hedge before the wall of the court, the corner by the street, the yard beside the stairs, and those stairs.
SCREEN, THICKET, YARD, STAIRS = (-58.2, 38.4, 66.8, 44.3), (66.7, 20.2, 77.6, 42.3), (66.7, -42, 77.4, -20.5), (70.6, -20.4, 77.6, 20.2)
# The floor of the court: panels of sand between slabs, one every so many metres.
PANELS, PANEL, EVERY = (-68, 51.6, 72, 88.4), (4.3, 5.2), (6.12, 6.2)
# The square to the north: a half round of sand with an avenue of slabs.
HALF_ROUND, AVENUE = (6.6, -45.2, 26.6), (-3.2, -118, 9.4, -46)
PLANE, MAGNOLIA, PINE, HOLM, CEDAR, FIR = 0, 5, 6, 7, 8, 9
# Old trees along the walls: u, w, kind, height.
SINGLE = [
    (-66.6, -27, HOLM, 11), (-63.4, -34, PLANE, 14), (-66.8, -14.5, CEDAR, 13), (-66.6, 3.5, HOLM, 11.5), (-65.2, 12, PLANE, 15), (-66.8, 20.5, CEDAR, 14.5), (-65.8, 30, HOLM, 10), (-66.2, 38, PLANE, 13),
    (69.4, 23.5, HOLM, 9.5), (74.2, 27.4, PLANE, 14.5), (70.2, 32.6, CEDAR, 13), (74.8, 36.6, HOLM, 10), (69.6, 39.6, PLANE, 13),
    (36.5, -45.4, PLANE, 14), (44.8, -46.6, PLANE, 15.5), (52.6, -45.2, HOLM, 10.5), (59.6, -47.2, PLANE, 14.5),
    (-40.6, -53.6, PINE, 12), (-33.4, -52.4, PINE, 10.5), (-46.8, -57.6, HOLM, 8.5), (-54.8, -54.6, PINE, 11)]


def place(u, w):
    """A place of the gardens on the map."""
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def axes(x, z):
    """A place on the map in the axes of the gardens."""
    c, s = math.cos(TURN), math.sin(TURN)
    return (x - ORIGIN[0]) * c + (z - ORIGIN[1]) * s, (z - ORIGIN[1]) * c - (x - ORIGIN[0]) * s


def plot(points):
    return Polygon([place(u, w) for u, w in points])


def oblong(u0, w0, u1, w1):
    return plot([(u0, w0), (u1, w0), (u1, w1), (u0, w1)])


def sloping(foot, head):
    """Ground that rises along w from the gardens to the square."""
    return lambda x, z: LEVEL - KERB + (SQUARE - LEVEL) * np.clip((axes(x, z)[1] - foot) / (head - foot), 0, 1)


def terraced(land, x, z):
    """The heights of the country, smoothed, run from the street through the gardens down to the river in one long slope. Back come the ground as it is
    outside of the walls, level from the street to them, and the land with the gardens cut into it: wherever ground lies lower than what is about it
    the cut reaches one step of the grid beyond its wall, so that the land never covers what is drawn."""
    u, w = axes(x, z)
    near = (u > -130) & (u < 130) & (w > -150) & (w < 150)
    # The pavement of the Calle de Bailén reaches level up to the wall.
    across = land[:, int(np.argmin(np.abs(x[0] + 878)))][:, None]
    beyond = np.maximum(77.6 - u, 0) + np.maximum(-45 - w, 0) * 0.5 + np.maximum(w - 92, 0) * 0.5
    outside = np.where(near & (u < 101), np.maximum(land, across - 0.4 * beyond), land)
    # The square to the north is level up to the wall over the street in the west.
    out = [shapely.distance(plot([(-46, -40), (-46, -89), (-24, -112), (20, -100), (20, -40)]), shapely.points(x[near], z[near]))]
    outside[near] = np.maximum(outside[near], SQUARE - KERB - 0.35 * out[0])
    carved = outside.copy()
    def cut(region, high, wider=0):
        inside = shapely.contains_xy(region.buffer(wider), x[near], z[near])
        carved[near] = np.where(inside, high if not wider else np.minimum(carved[near], high), carved[near])
    cut(plot(CORNER), SQUARE - KERB)
    cut(plot(BALCONY), TERRACE - KERB, 5.3)
    for region in (plot(GARDEN), plot(COURT)):
        cut(region, LEVEL - KERB, 5.3)
        cut(region, LEVEL - KERB)
    # The feet of the palace's walls are asked of the land.
    cut(oblong(BALCONY[0][0], 92.5, BALCONY[1][0], 108), TERRACE - KERB)
    return carved, outside


def levels(outside):
    """Grounds that lie at a height of their own, each with that height, a kerb below where one walks. outside: the heights beyond the walls."""
    flat = lambda high: lambda x, z: np.full(np.shape(x), high - KERB)
    ramp = oblong(*RAMP)
    flights = [(oblong(a, STEPS[1], b, STEPS[0]), sloping(*STEPS)) for a, b in FLIGHTS]
    garden, court, corner, balcony = plot(GARDEN), plot(COURT), plot(CORNER), plot(BALCONY)
    whole = unary_union([garden, court, corner, balcony]).buffer(0.01)
    return [(ramp, sloping(RAMP[1], RAMP[3])), *flights, (garden, flat(LEVEL)), (court, flat(LEVEL)), (corner, flat(SQUARE)), (balcony, flat(TERRACE)), (whole.buffer(13), outside)]


@lru_cache(1)
def laid():
    beds, paths = [], []
    west, east, north, south = REACH
    for u, w in PARTERRES:
        middle = Point(place(u, w)).buffer(ROUND, quad_segs=6)
        whole, cross = oblong(u - west, w - north, u + east, w + south), unary_union([oblong(u - west, w - PATH, u + east, w + PATH), oblong(u - PATH, w - north, u + PATH, w + south)])
        beds.append(whole.difference(middle.union(cross)))
        paths.append(middle.union(cross.intersection(whole)))
    beds += [oblong(u, w, u + KEY[0], w + KEY[1]) for u, w in KEYS]
    rim = lambda b: oblong(-b[0], b[1], b[0], b[2])
    corners = unary_union([Point(place(side * BASIN[0], w)).buffer(CUT, quad_segs=6) for side in (-1, 1) for w in BASIN[1:]]).intersection(rim(BASIN))
    gaps = unary_union([oblong(-GAP, OUTER[1], GAP, BASIN[1]), oblong(-GAP, BASIN[2], GAP, OUTER[2])])
    beds += [rim(OUTER).difference(rim(INNER)).difference(gaps), corners, oblong(*SCREEN), oblong(*THICKET)]
    paths += [rim(BASIN).difference(corners), gaps, oblong(*STAIRS)]
    garden, court, corner, balcony, ramp = plot(GARDEN), plot(COURT), plot(CORNER), plot(BALCONY), oblong(*RAMP)
    steps = unary_union([oblong(a, STEPS[1], b, STEPS[0]) for a, b in [(-30.8, -14.8), (15.9, 30.8)]])
    u, w, r = HALF_ROUND
    half = Point(place(u, w)).buffer(r, quad_segs=12).intersection(oblong(-60, -90, 60, w))
    avenue, band = oblong(*AVENUE), oblong(-32.5, -51.5, 33.2, -40)
    square = unary_union([half, avenue, oblong(-73, -62, 33.4, -40).union(corner).difference(garden)])
    a, b, c, d = PANELS
    panels = [(p, q) for p in np.arange(a, c - PANEL[0], EVERY[0]) for q in np.arange(b, d - PANEL[1] + 0.1, EVERY[1])]
    # The way round the court cuts its corner in the north-east.
    floor = unary_union([oblong(p, q, p + PANEL[0], q + PANEL[1]) for p, q in panels if p + 0.9 * (52 - q) < 58])
    soil, slabs = unary_union(beds).buffer(0), unary_union([*paths, steps, court.difference(floor), balcony, avenue.difference(half), band.difference(garden)])
    ground = unary_union([garden, court, balcony, square])
    return SimpleNamespace(ground=ground, soil=soil, slabs=slabs, sand=ground.difference(slabs.union(soil)), closed=unary_union([court, balcony, oblong(*STAIRS)]).buffer(0.3))


@lru_cache(1)
def trees():
    """Great firs round the basin, a magnolia at every corner of the gardens of box, old trees along the walls; x, z, kind, height."""
    chance = np.random.default_rng(1933)
    west, east, north, south = REACH
    out = [(side * 12.9, w, FIR, 15.5 + 3 * chance.random()) for w in (-29.3, -17.6, 17.3, 29.4) for side in (-1, 1)]
    out += [(u + a, w + b, MAGNOLIA, 7.6 + 2.2 * chance.random()) for u, w in PARTERRES for a in (-west + 2.3, east - 2.3) for b in (-north + 2.3, south - 2.3)]
    return [[round(float(v), 2) for v in place(u, w)] + [kind, round(float(high), 1)] for u, w, kind, high in out + SINGLE]


def ours(x, z):
    """Whether a tree, a lamp, a bench or a basin of the lists would stand where all is furnished piece by piece, see src/city/sabatini/."""
    return laid().ground.buffer(1).contains(Point(x, z))
