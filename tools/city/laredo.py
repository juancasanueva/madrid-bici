"""Gran Vía 1, the house with the round tower behind the Edificio Metrópolis. It is built by hand over its whole plot.
The same places as src/city/laredo/places.ts, from the land register and photographs, in metres on the map."""
from shapely.geometry import Point, Polygon

# About how high the pavement before it lies over the sea of the map where it is lowest.
FOOT = 9.9
CUT = [(346.87, -103.17), (362.15, -99.17), (399.9, -96.35), (401.05, -97.36), (402.64, -96.72), (404.35, -96.72), (405.94, -97.36), (407.17, -98.56), (407.87, -100.12), (407.93, -101.84), (407.33, -103.45), (406.17, -104.74), (404.61, -105.5), (402.83, -105.59), (402.44, -106.92), (354.12, -125.73), (348.56, -108.42)]
# The middle of its tower; its walls and the two little temples on them: how wide to a side, how high over the sea.
TOWER = (403.49, -101.14)
ROUND = [(4.5, 36.4), (4.2, 40.6), (1.9, 45.9)]
# How high the walls of the rest go over the sea.
EAVES = 32.2


def masses():
    """What stands of it in a few clear blocks, metres over the lowest pavement, all well inside what is built."""
    return [(EAVES - 0.5 - FOOT, Polygon(CUT).buffer(-1.1, join_style=2))] + [(high - 0.5 - FOOT, Point(TOWER).buffer(r - (1.1 if r > 3 else 0.5), 6)) for r, high in ROUND]
