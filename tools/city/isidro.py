"""The Colegiata de San Isidro on the Calle de Toledo, with its house on the Calle de la Colegiata.
The same places as src/city/isidro/places.ts, from the street map, the land register and the picture from the air."""
import math

from shapely.geometry import Polygon

# The middle of the front, how far it is turned; u runs to the right as one looks at it from the street, w out to the street.
ORIGIN, TURN = (-416.85, 565.15), 1.7208
# The old school beside it goes by the same number: pale plaster and no shops.
SCHOOL = (-412, 600)
# All that is built in code; what stands behind the choir stays as the records have it.
BODY = [(-15.73, 0), (15.73, 0), (15.92, -8.12), (16.47, -35.21), (18.19, -37.89), (18.48, -54.73), (16.99, -55.21), (11.09, -57.45), (10.12, -65.9), (-3.9, -66.31), (-2.54, -70.66), (0.94, -82.42), (-5.96, -84.61), (-9.95, -72.88), (-15.81, -55.41), (-25.49, -15.11), (-15.38, -14.41), (-15.44, -8.84)]
FRONT = [(-15.73, 0), (15.73, 0), (15.92, -8.12), (-15.44, -8.84)]
TOWERS, TOWER = [(-11.35, -4.3), (11.45, -4.2)], 3.7
# The nave between its chapels, the arms of the church, the choir: from one side to the other, from the back to the front.
NAVE, ARMS, CHOIR = (-9.5, -36, 10.9, -8.4), (-15.6, -56, 17.6, -36.2), (-9, -65.9, 10.1, -56)
CHAPELS = [(-15.4, -36, -9.5, -8.8), (10.9, -36, 16.3, -8.2)]
DOME, CROSSING, DRUM = (1.14, -45.63), 9.9, 9.95
# The wall along the Calle de la Colegiata, and how far along it the high part begins.
SIDE, LOW_END = [(-25.49, -15.11), (-15.81, -55.41), (-9.95, -72.88), (-5.96, -84.61)], 20.6
CHAPEL, EIGHT = (-17.8, -22.1), 4


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def drawn():
    """What is built in code: the rest of the plot stays as the records have it."""
    return plot(BODY).buffer(0.02)


def masses():
    """What stands of it in a few clear blocks, metres over the pavement of the Calle de Toledo, all well inside what is built."""
    less = lambda shape, by=0.6: shape.buffer(-by, join_style=2)
    room = lambda a, by=0.6: less(plot([(a[0], a[1]), (a[2], a[1]), (a[2], a[3]), (a[0], a[3])]), by)
    round_ = lambda p, r: plot([(p[0] + r * math.cos(math.pi * (k + 0.5) / 4), p[1] + r * math.sin(math.pi * (k + 0.5) / 4)) for k in range(8)])
    (u0, w0), (u1, w1) = SIDE[0], SIDE[1]
    t = LOW_END / math.hypot(u1 - u0, w1 - w0)
    cut = (u0 + (u1 - u0) * t, w0 + (w1 - w0) * t)
    high = plot([cut, SIDE[1], SIDE[2], SIDE[3], (0.94, -82.42), (-2.54, -70.66), (-3.9, -66.31), (-8, -60), (-14, cut[1])])
    towers = [(top, less(plot([(u - TOWER, w - TOWER), (u + TOWER, w - TOWER), (u + TOWER, w + TOWER), (u - TOWER, w + TOWER)]), by)) for u, w in TOWERS for top, by in ((25, 0.7), (31, 1.6))]
    return [(4.6, less(plot(BODY))), (8.6, less(high)), (16.4, less(plot(FRONT))), (16, room(NAVE)), (21, room((-5, -36, 6.4, -8.4))), (16.4, room(ARMS)), (21.5, room((-15.6, -51.5, 17.6, -40.7))), (14.4, room(CHOIR)),
            *[(7.4, room(c)) for c in CHAPELS], *towers, (24.2, less(plot([(DOME[0] - CROSSING, DOME[1] - CROSSING), (DOME[0] + CROSSING, DOME[1] - CROSSING), (DOME[0] + CROSSING, DOME[1] + CROSSING), (DOME[0] - CROSSING, DOME[1] + CROSSING)]))),
            (35, round_(DOME, DRUM - 0.8)), (41, round_(DOME, 6.6)), (49, round_(DOME, 1.6)), (13.8, round_(CHAPEL, EIGHT - 0.6)), (19, round_(CHAPEL, 1))]
