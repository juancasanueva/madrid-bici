"""Three houses about the Plaza de Canalejas: the Casa de Allende, the Edificio Meneses and the Banco Hispano Americano. Only their fronts are built by hand, as deep as the first rooms; behind them the houses stay as the land register has them.
The same places as src/city/canalejas/places.ts, from the land register and photographs, in metres on the map."""
from shapely.geometry import Point, Polygon

# What is cut out of the plot of each: along the street, then back along the line where the land register takes over.
CUT = {
    "allende": [(218.89, 174.49), (201.77, 173.8), (201.15, 173.46), (200.44, 173.26), (199.7, 173.19), (198.97, 173.27), (198.26, 173.48), (197.61, 173.83), (197.04, 174.29), (196.56, 174.85), (196.2, 175.5), (195.97, 176.2), (195.88, 176.93), (195.74, 177.74), (193.11, 181.21), (197.46, 184.87), (200.62, 181.18), (203.04, 179.01), (211.16, 179.39), (219.05, 179.76)],
    "meneses": [(193.1, 181.21), (191.88, 182.57), (190.59, 183.87), (189.22, 185.1), (187.8, 186.26), (186.32, 187.33), (185.69, 187.21), (185.06, 187.33), (184.43, 187.62), (183.91, 188.07), (183.51, 188.64), (183.28, 189.28), (183.22, 189.97), (183.31, 190.56), (183.52, 191.08), (183.99, 197.58), (189.08, 197.58), (189, 193.58), (190.6, 191.17), (197.46, 184.87)],
    "hispano": [(119.19, 154.22), (149.9, 156.64), (150.46, 155.36), (151.62, 153.26), (152.96, 151.26), (154.46, 149.39), (156.12, 147.66), (157.92, 146.07), (159.85, 144.65), (161.9, 143.4), (164.05, 142.33), (166.28, 141.45), (168.58, 140.77), (169.96, 140.49), (178.73, 125.68), (169.99, 120.89), (163.65, 131.86), (160.72, 132.85), (157.88, 134.1), (155.17, 135.58), (152.6, 137.3), (150.18, 139.24), (147.94, 141.38), (145.9, 143.7), (143.98, 146.32), (134.22, 145.47), (133.87, 149.97), (122.9, 148.93), (119.62, 148.62)],
}
# How high the walls of each go over the pavement; the round towers: their middles, how wide they are to a side, how high.
EAVES = {"allende": 22, "meneses": 22, "hispano": 22.5}
TOWERS = {"allende": [((199.73, 177.04), 3.85, 31)], "meneses": [((185.86, 189.85), 2.3, 28)], "hispano": []}


def drawn(name):
    """What is cut out of the plot; the rest of it stays."""
    return Polygon(CUT[name]).buffer(0).buffer(0.05, join_style=2)


def masses(name):
    """What stands of it in a few clear blocks, metres over the pavement, all well inside what is built."""
    shape = Polygon(CUT[name]).buffer(0).buffer(-1.1, join_style=2)
    return [(EAVES[name] - 0.5, part) for part in getattr(shape, "geoms", [shape]) if part.area > 4] + [(high - 0.5, Point(at).buffer(r - 1.1, 6)) for at, r, high in TOWERS[name]]
