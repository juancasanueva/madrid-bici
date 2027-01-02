"""The Edificio Telefónica, the first tall house of the Gran Vía. It is built by hand over its whole plot.
The same places as src/city/telefonica/places.ts, from the land register and photographs, in metres on the map."""
import math

from shapely.geometry import Polygon

# About how high the pavement before it lies over the sea of the map where it is lowest.
FOOT = 21.1
CUT = [(30.05, -234.88), (71.13, -230.61), (74.7, -233.55), (84.47, -265.48), (82.11, -266.29), (81.44, -266.52), (78.12, -267.65), (59.01, -274.18), (57.58, -274.67), (59.05, -279.99), (54.54, -281.32), (43.45, -284.6), (41.16, -285.28), (35.76, -286.88), (32.5, -287.84), (27.33, -238.21)]
TWELVE = [(40.42, -233.81), (60.61, -231.71), (60.99, -234.58), (69, -233.91), (72.41, -235.76), (82.11, -266.29), (59.01, -274.18), (51.38, -280.91), (35.61, -285.54), (30.61, -240.35), (32.9, -237.55), (40.67, -236.73)]
FOURTEEN = [(34.86, -241.76), (44.44, -240.88), (58.14, -239.32), (68.69, -238.17), (78.12, -267.65), (59.01, -274.18), (57.08, -256.06), (48.82, -256.7), (51.38, -280.91), (39.15, -282.33), (37.54, -268.41), (33.76, -268.82), (32.4, -256.54), (36.33, -256.16)]
TOWER = (43.72, -233.98), (57.47, -232.63)
DEEP = 13.8
TOP = 91.5
STAGE = (5, 105.5)
LOW, HIGH, UPPER = 61.3, 77.9, 85.1


def square(half):
    """Of the tower what lies so far to every side of its middle."""
    (x0, z0), (x1, z1) = TOWER
    long = math.hypot(x1 - x0, z1 - z0)
    a, b = (x1 - x0) / long, (z1 - z0) / long
    return Polygon([(x0 + a * u - b * w, z0 + b * u + a * w) for u, w in ((long / 2 + i * half, -DEEP / 2 + j * half) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1)))])


def masses():
    """What stands of it in a few clear blocks, metres over the lowest pavement, all well behind its walls and windows: the corners, the twelve floors, the fourteen, the tower in two steps."""
    inner = lambda ring: Polygon(ring).buffer(-1.1, join_style=2)
    half, top = STAGE
    return [(LOW - 0.5 - FOOT, inner(CUT)), (HIGH - 1.5 - FOOT, inner(TWELVE)), (UPPER - 0.7 - FOOT, inner(FOURTEEN)), (TOP - 0.5 - FOOT, square(DEEP / 2 - 1.1)), (top - 1 - FOOT, square(half - 1.5))]
