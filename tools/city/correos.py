"""The Casa de Correos, the house with the clock on the Puerta del Sol. It is built by hand over its whole plot.
The same places as src/city/correos/places.ts, from the land register and photographs, in metres on the map."""
import math

from shapely.geometry import Point, Polygon

# About how high the pavement before it lies over the sea of the map where it is lowest.
FOOT = 7.7
CUT = [(-76.43, 164.9), (-76.39, 165.22), (-75.96, 165.23), (-75.58, 165.45), (-75.37, 165.82), (-75.34, 166.04), (-75.07, 166.02), (-69.67, 213.5), (-69.88, 213.54), (-69.94, 213.97), (-70.18, 214.34), (-70.55, 214.58), (-70.77, 214.63), (-70.73, 214.88), (-137.52, 222.41), (-137.59, 222.13), (-138.02, 222.14), (-138.4, 221.93), (-138.63, 221.56), (-138.67, 221.34), (-138.92, 221.36), (-144.35, 173.99), (-144.1, 173.95), (-144.09, 173.52), (-143.87, 173.14), (-143.49, 172.92), (-143.27, 172.88), (-143.29, 172.59)]
SOL = (-76.43, 164.9), (-143.29, 172.59)
# The clock tower, seen from the square: from u to u, from w to w, how high over the sea; the cage for the bells: its middle, how wide to a side, how high.
BASE = (27.15, 40.15, -8.4, -0.4, 31)
SHAFT = (31.05, 36.15, -5.45, -0.4, 38.2)
CAGE = (33.6, -2.92, 1.75, 45.3)
# How high its walls go over the sea.
EAVES = 25.4


def at(u, w):
    """A place u along the front on the square and w before it."""
    (x0, z0), (x1, z1) = SOL
    long = math.hypot(x1 - x0, z1 - z0)
    a, b = (x1 - x0) / long, (z1 - z0) / long
    return x0 + a * u - b * w, z0 + b * u + a * w


def rect(u0, u1, w0, w1):
    return Polygon([at(u, w) for u, w in ((u0, w0), (u1, w0), (u1, w1), (u0, w1))])


def masses():
    """What stands of it in a few clear blocks, metres over the lowest pavement, all well behind its walls and windows; the roof over them, the tower in three steps."""
    walls = Polygon(CUT).buffer(-1.1, join_style=2)
    tower = [(top - 0.5 - FOOT, rect(u0 + 0.5, u1 - 0.5, w0 + 0.5, w1 - 0.5)) for u0, u1, w0, w1, top in (BASE, SHAFT)]
    u, w, r, top = CAGE
    return [(EAVES - 0.5 - FOOT, walls)] + tower + [(top - 0.5 - FOOT, Point(at(u, w)).buffer(r - 0.6, 2))]
