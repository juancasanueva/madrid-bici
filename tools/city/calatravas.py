"""The church of the Calatravas on the Calle de Alcalá, all that is left of the convent of the ladies of that order: a long nave beside the street, its red front with the gable over the crossing, and over that a drum of eight sides with a dome of slate.
The same places as src/city/calatravas/places.ts, from the land register, the picture from the air and photographs, in metres."""
import math

from shapely.geometry import Polygon

# The middle of the gabled front, how far it is turned; u runs along the street to the right as one looks at it, w out to it.
ORIGIN, TURN = (299.7, -7.95), -0.4031
# How high the pavement before the great door lies over the sea of the map.
FOOT = 14.5
# Its parts one by one: how high their walls go over that pavement, their outline.
HOUSES = {
    "left": (9.8, [(-14, 0), (-6.2, 0), (-6.2, -5), (-13.9, -5)]),
    "right": (9.8, [(6.2, 0), (22.9, 0), (22.9, -5), (6.2, -5)]),
    "front": (15.4, [(-6.2, 0), (6.2, 0), (6.2, -5), (-6.2, -5)]),
    "nave": (14.4, [(-13.9, -5), (17.9, -5), (17.9, -21.4), (-7.5, -21.7), (-13.7, -19.7)]),
    "east": (8.6, [(17.9, -5), (22.9, -5), (22.9, -21.4), (17.9, -21.4)]),
    "back": (8, [(-7.5, -21.7), (22.9, -21.4), (22.9, -25.6), (20.8, -25.8), (21.2, -27.8), (-6.6, -29)]),
}
# The square block over the crossing with the drum on it: the axis of the dome, half as wide as the block, how high it goes; how far out the eight sides of the drum lie, how high they go; the dome, by rings; the lantern.
DOME = (0, -10.5)
BLOCK, DRUM = (7.3, 18.2), (7, 24.4)
RINGS = [(5.7, 26.4), (4.2, 27.8), (2.2, 33.8)]


def place(u, w):
    c, s = math.cos(TURN), math.sin(TURN)
    return ORIGIN[0] + u * c - w * s, ORIGIN[1] + u * s + w * c


def plot(points):
    return Polygon([place(u, w) for u, w in points]).buffer(0)


def eight(far):
    r = far / math.cos(math.pi / 8)
    return plot([(DOME[0] + r * math.sin((k + 0.5) * math.pi / 4), DOME[1] + r * math.cos((k + 0.5) * math.pi / 4)) for k in range(8)])


def masses():
    """What stands of it in a few clear blocks, metres over the pavement before the great door, all well inside what is built."""
    u, w = DOME
    block = plot([(u - BLOCK[0], w + BLOCK[0]), (u + BLOCK[0], w + BLOCK[0]), (u + BLOCK[0], w - BLOCK[0]), (u - BLOCK[0], w - BLOCK[0])])
    return ([(eaves - 0.4, plot(ring).buffer(-0.6, join_style=2)) for eaves, ring in HOUSES.values()]
            + [(BLOCK[1] - 0.4, block.buffer(-0.4, join_style=2))] + [(high, eight(far - 0.4)) for far, high in (DRUM, *RINGS)])
