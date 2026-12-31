"""The church of San José, where the Gran Vía leaves the Calle de Alcalá: a tall red front framed in granite, lower wings beside it, a nave under tiles, two domes of slate.
The same places as src/city/jose/places.ts, from the land register, the picture from the air and photographs, in metres."""
import math

from shapely.geometry import Polygon

# The middle of the gabled front, how far it is turned; u runs along the street to the right as one looks at it, w out to it.
ORIGIN, TURN = (501.4, -102.95), -0.174
# How high the pavement before the great door lies over the sea of the map.
FOOT = 6.45
# Its parts one by one: how high their walls go over that pavement, their outline. The yard is only the wall before it, on the Calle del Marqués de Valdeiglesias.
HOUSES = {
    "front": (20.7, [(-5.66, 0), (5.66, 0), (5.66, -1.5), (-5.66, -1.5)]),
    "left": (18.9, [(-11, 0), (-5.66, 0), (-5.66, -13.9), (-11.6, -13.9)]),
    "right": (18.9, [(5.66, 0), (11, 0), (11, -13.9), (5.66, -13.9)]),
    "block": (18.9, [(11, 2.1), (17.1, 2), (16.6, -13.9), (11, -13.9)]),
    "nave": (22.6, [(-6.4, -1.5), (6.4, -1.5), (6.4, -28.5), (-6.4, -28.5)]),
    "west": (18.9, [(-11.6, -13.9), (-6.4, -13.9), (-6.4, -29), (-12, -29)]),
    "east": (15.6, [(6.4, -13.9), (16.6, -13.9), (16.2, -29), (6.4, -29)]),
    "arms": (21.4, [(-12, -29), (12, -29), (12, -43.9), (-12, -43.9)]),
    "side": (15.6, [(12, -29), (16.2, -29), (15.8, -43.9), (12, -43.9)]),
    "chapel": (17.6, [(-24.4, -32.4), (-14.6, -32.6), (-14.6, -43.8), (-24.4, -43.7)]),
    "porch": (7.6, [(-28.5, -32), (-24.4, -32.4), (-24.4, -43.7), (-28.4, -43.6)]),
    "link": (13, [(-14.6, -32.6), (-12, -32.6), (-12, -43.9), (-14.6, -43.8)]),
    "back": (10.4, [(-18.4, -43.9), (15.7, -43.9), (15.4, -62.3), (-26.5, -62.4), (-26.7, -55.5), (-18.6, -55.6)]),
    "yard": (5.7, [(-28.4, -43.6), (-27.9, -43.6), (-26.2, -55.5), (-26.7, -55.5)]),
}
# The axes of the great dome and of the small one over the chapel; the drum of the great one, a square with its corners cut off: half as wide, how much of the corners is cut, how high it goes. The slate over it, by rings: half as wide, how high.
DOME, SMALL = (0, -36), (-19.5, -38.1)
HALF, CUT, EAVES = 7.4, 2.4, 27.3
SLATE = [(6, 28.4), (4.2, 29.8), (1.6, 36.6)]


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def cut(half, by):
    (u, w), a = DOME, half - by
    return plot([(u + x, w + y) for x, y in [(-a, half), (a, half), (half, a), (half, -a), (a, -half), (-a, -half), (-half, -a), (-half, a)]])


def masses():
    """What stands of it in a few clear blocks, metres over the pavement before the great door, all well inside what is built."""
    # The gabled front alone is too thin to stay in the map of the ground: here it reaches back into the nave.
    rings = {name: ring if name != "front" else [(u, min(w, -4) if w < 0 else w) for u, w in ring] for name, (_, ring) in HOUSES.items()}
    walls = [(eaves - 0.4, plot(rings[name]) if name == "yard" else plot(rings[name]).buffer(-0.6, join_style=2)) for name, (eaves, _) in HOUSES.items()]
    return walls + [(EAVES - 0.4, cut(HALF - 0.4, CUT))] + [(high, cut(half - 0.4, half * 0.32)) for half, high in SLATE]
