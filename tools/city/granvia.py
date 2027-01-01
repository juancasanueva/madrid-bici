"""The corner where the Gran Vía leaves the Calle de Alcalá: the Edificio Metrópolis, La Gran Peña and the priest's house of San José. Only their fronts are built by hand, as deep as the first rooms; behind them the houses stay as the land register has them.
The same places as src/city/granvia/places.ts, from the land register and photographs, in metres on the map."""
from shapely.geometry import Point, Polygon

# What is cut out of the plot of each: along the street, then back along the line where the land register takes over.
CUT = {
    "metropolis": [(413.6, -56.4), (443.2, -68.9), (442.68, -70.13), (443.94, -69.98), (445.21, -70.05), (446.45, -70.35), (447.62, -70.86), (448.67, -71.56), (449.59, -72.45), (450.34, -73.47), (450.89, -74.62), (451.24, -75.84), (451.36, -77.11), (451.26, -78.38), (450.94, -79.61), (450.4, -80.76), (449.67, -81.8), (448.77, -82.7), (447.73, -83.43), (446.57, -83.96), (445.34, -84.28), (444.07, -84.37), (442.81, -84.25), (441.58, -83.9), (440.44, -83.34), (440.5, -84.1), (410.3, -86.4), (412.3, -80.75), (437.9, -78.78), (437.9, -72.63), (411.46, -61.47)],
    "pena": [(425.4, -125), (448.8, -116.2), (449.15, -116.56), (450.24, -115.69), (451.49, -115.06), (452.84, -114.71), (454.24, -114.63), (455.62, -114.85), (456.92, -115.35), (458.1, -116.1), (459.1, -117.08), (459.87, -118.24), (460.39, -119.54), (460.63, -120.91), (460.59, -122.31), (460.26, -123.67), (459.65, -124.93), (460.1, -125.2), (456.7, -149), (451.26, -148.22), (453.95, -129.37), (446.99, -122.76), (427.34, -130.15)],
    "parroco": [(469, -129.7), (471.61, -111.59), (471.86, -111.29), (471.94, -110.59), (472.14, -109.92), (472.44, -109.29), (472.85, -108.72), (473.34, -108.22), (473.91, -107.81), (474.54, -107.5), (475.21, -107.3), (475.46, -107.01), (489.5, -100.8), (490.6, -101), (489.55, -105.4), (480.91, -110.06), (475.81, -117.55), (474.46, -126.85), (472.2, -126.5), (471.3, -130.2)],
}
# How high the walls of each go over the pavement; what stands higher: its middle, how wide it is to a side, how high.
EAVES = {"metropolis": 19.5, "pena": 25, "parroco": 19.5}
TOWERS = {
    "metropolis": [((444.16, -77.174), 7.2, 27.5), ((444.16, -77.174), 5.6, 35)],
    "pena": [((429.08, -126.56), 3.7, 31), ((447.24, -119.72), 3.7, 31), ((456.98, -127.58), 3.7, 31), ((454.35, -145.9), 3.7, 31), ((453.64, -121.67), 4.79, 30.5)],
    "parroco": [((475.04, -110.56), 2.93, 25.5)],
}

# Between two houses, where a rider would find a slit beside the blocks above.
STUBS = {"parroco": [(18, [(469.7, -131.2), (472.4, -131.2), (472.4, -127.5), (470.5, -127.5)]), (18, [(488.7, -102.1), (491, -101.7), (491, -104.2), (488.7, -104.2)])]}


def drawn(name):
    """What is cut out of the plot; the rest of it stays."""
    return Polygon(CUT[name]).buffer(0).buffer(0.05, join_style=2)


def masses(name):
    """What stands of it in a few clear blocks, metres over the pavement, all well inside what is built."""
    shape = Polygon(CUT[name]).buffer(0).buffer(-1.1, join_style=2)
    return [(EAVES[name] - 0.5, part) for part in getattr(shape, "geoms", [shape]) if part.area > 4] + [(high - 0.5, Point(at).buffer(r - 1.1, 6)) for at, r, high in TOWERS[name]] + [(high, Polygon(line)) for high, line in STUBS.get(name, [])]
