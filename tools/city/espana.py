"""The Plaza de España as it was laid anew in 2021: which bed is lawn and which is planted, where one walks on slabs and where on sand
under the old planes, and what grows there. The outlines come from the street map, the rest from the picture from the air and from a
photograph taken from the tower, laid flat on the map. The same places as src/city/espana/places.ts."""
import math
from functools import lru_cache

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

PARK = 4308024
# The great circle, as far as its last band of cobbles.
RING, REACH = (-816.5, -601.7), 38.8

# A place inside every bed, and what it is: lawn, a meadow of high grass, shrubs on bare earth, or a bank without an edge of stone.
BEDS = [
    (-789, -668, "lawn"), (-814, -650, "lawn"), (-800, -640, "lawn"), (-768, -639, "lawn"), (-759, -594, "lawn"), (-781, -578, "lawn"), (-827, -550, "lawn"), (-869, -607, "lawn"), (-751, -611, "shrub"),
    (-851, -569, "shrub"), (-853, -625, "shrub"), (-805, -558, "shrub"), (-854, -540, "shrub"), (-897, -602, "shrub"), (-887, -579, "shrub"), (-895, -557, "shrub"), (-942, -559, "shrub"), (-910, -556, "shrub"),
    (-963, -561, "shrub"), (-981, -546, "shrub"), (-864, -525, "shrub"), (-883, -513, "shrub"), (-903, -519, "shrub"), (-946, -519, "shrub"), (-951, -510, "shrub"), (-922, -495, "shrub"),
    (-836, -519, "bank"), (-885, -471, "meadow"), (-922, -465, "meadow"), (-905, -482, "bank"), (-933, -459, "meadow"), (-954, -472, "bank"), (-975, -505, "bank"), (-887, -424, "meadow"), (-854, -401, "bank"),
]
# Rows of clipped shrubs along the path for bicycles.
ROWS = [(-968, -517), (-927, -470), (-892, -418), (-850, -474), (-836, -481), (-992, -550)]
# Ways of slabs through the sand: the number on the map, half as wide.
WAYS = {1443024912: 4.1, 1005996788: 3.3, 1005996756: 3.4, 1005996731: 1.75, 1005996732: 2, 1005996760: 1.9, 1005996753: 2.3, 1005996754: 2, 1005996783: 2.1, 1005996785: 1.6, 1005996765: 2.2, 136840719: 1.6, 1005996786: 1.5, 1005996793: 1.6, 1005996796: 1.3}
# The brown path for bicycles north of the square, and how far the slabs reach beside it.
TRACK, HALF, BESIDE = 1008639303, 1.55, 6.5
PLAYGROUND = (-927, -557)
# Outside the park, but laid with the same slabs: up to the road from the Gran Vía to the Calle de la Princesa.
EAST = Polygon([(-801.6, -679.8), (-797, -691), (-773, -701), (-727, -622), (-727, -588), (-781, -548), (-783, -549.9), (-776, -571), (-767, -580), (-740, -594), (-739, -600), (-750, -624), (-778, -667.6)])
# Where the ground between the beds is sand: under the planes, and as a seam along the lawns next to the circle.
SANDY = Polygon([(-893, -618), (-885, -624), (-877.5, -628.3), (-872, -627), (-863.5, -619.5), (-857.2, -612.5), (-856.8, -607), (-860, -600.5), (-866.5, -592), (-836, -561), (-830, -561.6), (-823, -558.2), (-816.5, -551), (-813, -545), (-811, -528),
                 (-862, -491.6), (-893, -489), (-896, -447), (-902, -446), (-917, -462), (-938, -486), (-990, -536), (-988, -543), (-975, -558), (-953, -575), (-916, -596)])
# The two fountains beside the park: the marble cloud and the shell of bronze, each with its own basin.
# How far the lawns and the beds between stone edges lie above the pavement.
LIFT = 0.3
CLOUD, SHELL = (-897, -386), (-1021, -525)

PLANE, STREET, CYPRESS, YOUNG, PINE, HOLM = 0, 1, 2, 3, 6, 7
# Trees that stand alone, with their heights: the great pine on its lawn, a cypress at the corner, old planes along the road and beside the houses.
ALONE = [(-799.4, -640.4, PINE, 12.5), (-771, -574.2, CYPRESS, 10), (-794, -546.5, PLANE, 15), (-789, -552.4, PLANE, 14), (-782.5, -556.2, PLANE, 15.5), (-775.5, -560.4, PLANE, 14.5), (-769, -564.6, PLANE, 13),
         (-760.5, -570.8, PLANE, 12), (-753, -575, PLANE, 15.5), (-746, -579.4, PLANE, 16), (-739, -583.6, PLANE, 15), (-811.5, -670.2, PLANE, 15), (-807, -675.4, PLANE, 13), (-816.6, -673.6, PLANE, 12), (-856.4, -640.2, PLANE, 14)]

# The old planes in the lower half, where their crowns stand in the picture from the air.
OLD = [(-986.9, -540), (-982.5, -549.7), (-980, -542.5), (-973, -555.8), (-972.3, -541.3), (-965.5, -556.6), (-964.8, -526.7), (-962.8, -549.5), (-958.5, -518.5), (-958, -561.6), (-955.3, -553.6), (-952.7, -566.8), (-951.9, -528.9), (-948.4, -543.8), (-947.6, -554.7), (-946.5, -562.7), (-945.2, -518.9), (-944.1, -569.5), (-943.3, -576.9), (-942.1, -549.4), (-941.2, -541.8), (-939.2, -563.8), (-937.8, -516.6), (-936.8, -555.5), (-936.6, -571.1), (-935.5, -578.3), (-935.3, -528.1), (-934, -547.9), (-933, -511.2), (-932.7, -540.7), (-931.7, -521.7), (-927.9, -528.7), (-927.8, -578.1), (-925.2, -506.9), (-924.9, -543.4), (-924.4, -584.8), (-922.8, -522.9), (-920.6, -549.7), (-920.5, -578.6), (-920.1, -499.5), (-917.4, -528.9), (-917.1, -570.8), (-916.9, -513.3), (-915.6, -591.4), (-912.6, -519.6), (-911.8, -533.8), (-911.1, -557.3), (-911.1, -549.7), (-910.6, -542.1), (-907.1, -501.7), (-906.9, -576.8), (-906.4, -598.2), (-905.9, -569.3), (-905.9, -508.8), (-905.5, -522.7), (-904.7, -553.4), (-904.2, -546.2), (-902.8, -487.9), (-902.4, -530.2), (-901.5, -515.4), (-900.5, -603.4), (-900.5, -496.7), (-900, -584.3), (-899.2, -596.2), (-898.6, -503.9), (-898.3, -558.4), (-897.7, -574.4), (-893, -602.7), (-892.1, -580.5), (-890.9, -609.9), (-888.1, -498.2), (-887.4, -507.7), (-886.5, -523.4), (-886.2, -598.4), (-885, -491.2), (-884.7, -515.1), (-884.3, -582), (-883.7, -591.7), (-883.3, -530.6), (-881.1, -503.5), (-879.5, -520.4), (-877.1, -511.4), (-876.6, -626.8), (-875.6, -531.4), (-875.5, -497.2), (-870.2, -540.4), (-870.1, -516.8), (-867.8, -524.5), (-867.7, -509.8), (-862.5, -515.4), (-862.3, -542), (-859.9, -523.8), (-858.3, -535.5), (-854.3, -514.3), (-853.6, -542.7), (-853.1, -528.1), (-850.9, -535.3), (-848.6, -521.3), (-848.1, -548.5), (-842.4, -526.8), (-842, -535.3), (-841.3, -544.7), (-835.1, -537.8), (-834.7, -528.5), (-827.9, -535), (-826.4, -527.2), (-826.1, -519.5), (-820.9, -537.4), (-817.7, -528.3), (-813.9, -541.5), (-808.7, -536.5), (-800.2, -541.2)]

# The Cuesta de San Vicente dives under the park: the asphalt of its cutting between two walls, as far as the mouth and a little behind it. Beyond x = START the road lies as the street does.
START, MOUTH, DEEP = -797, -863.5, 5.4
CUTTING = Polygon([(-797, -527.8), (-806, -521), (-820, -510.6), (-824, -508.1), (-824.2, -509.1), (-832.5, -511.7), (-848, -503), (-861, -494), (-863, -492.6), (MOUTH, -491), (-871, -491), (-871, -477.4), (MOUTH, -477.4), (-862.6, -475.6), (-860.6, -474.9), (-857.6, -475.8), (-848, -482.5), (-838, -489), (-826, -495), (-815, -500), (-797, -511.5)])
MIDDLE = LineString([(-780, -527), (-797, -519), (-815, -508), (-838, -499.5), (-848, -493), (-863.5, -484.2), (-890, -484.2)])
# The lane for buses and taxis beside it dives on its own, passes under the pavement and comes out next to the road below: the middle of it, the open ramp, the pavement above, the open end.
LANE = LineString([(-751.1, -566.5), (-764, -556.4), (-782.2, -542.3), (-784.2, -540.7), (-796, -532), (-807.9, -523.3), (-820.2, -514.2), (-831, -508.4), (-845, -501.9), (-858, -493.2), (-866, -488), (-884, -484.6)])
RAMP = Polygon([(-752, -567.9), (-765, -557.9), (-783.4, -543.5), (-785.3, -541.9), (-783.1, -539.4), (-781.1, -541), (-763, -555), (-750.2, -565.2)])
COVER = Polygon([(-785.3, -541.9), (-809.4, -525), (-806.8, -521.7), (-806, -521), (-797, -527.8), (-783.1, -539.4)])
OUT = Polygon([(-809.4, -525), (-820, -517), (-832.5, -511.7), (-824.2, -509.1), (-820.4, -511.5), (-806.8, -521.7)])
# How deep the lane lies along its way: metres from its beginning, metres under the street.
DIVE = [(0, 0), (4, 0.15), (36, 3.75), (40, 3.9), (60, 3.9), (72, 3.72), (84, 3.1), (94, 2.5)]
DIVES = unary_union([CUTTING, OUT, RAMP])
# Where the cars turn, unseen, under the park: the end of the one street and the beginning of the other.
UNDER, TURN = -1, (-885, -484.2)
DOWN, UP = 4334161, 542325013
# The middle of the road below, up to the street; the way out of a garage that would come through its wall.
ROAD = [(-866, -482.6), (-857.8, -485.2), (-842.1, -495.4), (-828, -501.4), (-816.9, -506.2), (-793.9, -523.4)]
GARAGE = 82552699


def turning(streets, ways):
    """Leads the two streets down between their walls and joins them under the park, or their cars would end at the mouth."""
    streets.at[UNDER] = TURN
    ways[:] = [way for way in ways if way["id"] != GARAGE]
    first = UNDER - 1
    for way in ways:
        if way["id"] in (DOWN, UP):
            line = [(-745, -571.9), *LANE.coords] if way["id"] == DOWN else ROAD
            own = [first - i for i in range(len(line))]
            streets.at.update(zip(own, line))
            first -= len(line)
            way["nodes"] = [way["nodes"][0], *own, UNDER] if way["id"] == DOWN else [UNDER, *own, way["nodes"][-1]]
            if way["id"] == DOWN:
                way["width"], way["parking"] = 3.7, 0


def cutting(ground, x, z):
    """How high the asphalt lies in the cutting, level from side to side."""
    x, z = np.asarray(x, float), np.asarray(z, float)
    far = np.clip((START - x) / (START - MOUTH), 0, 1)
    on = shapely.line_interpolate_point(MIDDLE, shapely.line_locate_point(MIDDLE, shapely.points(np.maximum(x, MOUTH), z)))
    flat = np.clip((START - x) / 14, 0, 1)
    ease = far * far * (3 - 2 * far) * 0.6 + far * 0.4
    return ground.at(x, z) * (1 - flat) + ground.at(shapely.get_x(on), shapely.get_y(on)) * flat - DEEP * ease


def lane(ground, x, z):
    """How high the lane for buses lies: down on its ramp, then along under the pavement until the road beside it is as deep."""
    x, z = np.asarray(x, float), np.asarray(z, float)
    s = shapely.line_locate_point(LANE, shapely.points(x, z))
    on = shapely.line_interpolate_point(LANE, s)
    street, meet = np.clip(s / 6, 0, 1), LANE.project(Point(-831, -508.4))
    own = ground.at(x, z) * (1 - street) + ground.at(shapely.get_x(on), shapely.get_y(on)) * street - np.interp(s, *zip(*DIVE))
    both = np.clip((s - meet + 18) / 12, 0, 1)
    both = both * both * (3 - 2 * both)
    return own * (1 - both) + cutting(ground, x, z) * both


def dive(ground, x, z):
    """The asphalt of all that goes down there."""
    x, z = np.asarray(x, float), np.asarray(z, float)
    return np.where(shapely.contains_xy(CUTTING.buffer(0.02), x, z), cutting(ground, x, z), lane(ground, x, z))


def tunnel(ground):
    """What the game builds the walls on: lines along the rim, each point with its place, the height of the asphalt and of the ground outside; the lane where it runs unseen; and how deep the road lies under the park."""
    def wall(points, height):
        line = LineString(points)
        at = np.unique(np.concatenate([np.arange(0, line.length, 1.6), [line.project(Point(p)) for p in line.coords]]).round(2))
        p = np.array([line.interpolate(d).coords[0] for d in at])
        return [[round(float(v), 2) for v in row] for row in zip(p[:, 0], p[:, 1], height(ground, p[:, 0], p[:, 1]), ground.at(p[:, 0], p[:, 1]))]
    ring = list(CUTTING.exterior.coords[:-1])
    cut = lambda a, b: ring[ring.index(a):ring.index(b) + 1]
    north = [(-809.4, -525), (-820, -517)] + cut((-832.5, -511.7), (MOUTH, -491))
    round_ = lambda ground, x, z: np.where(np.asarray(x) > -832.4, lane(ground, x, z), cutting(ground, x, z))
    low = [LANE.interpolate(d).coords[0] for d in np.arange(LANE.project(Point(-783, -541.6)), LANE.project(Point(-810, -521.7)), 2)]
    return dict(level=round(float(cutting(ground, [-868], [-484.2])[0]), 2),
                walls=dict(north=wall(north, round_), mouth=wall([(MOUTH, -491), (MOUTH, -477.4)], cutting), south=wall(cut((MOUTH, -477.4), (-797, -511.5)), cutting),
                           between=wall(cut((-797, -527.8), (-824, -508.1)), cutting), behind=wall([(-824.2, -509.1), (-820.4, -511.5), (-806.8, -521.7)], lane),
                           right=wall([(-752, -567.9), (-765, -557.9), (-783.4, -543.5), (-785.3, -541.9)], lane), left=wall([(-783.1, -539.4), (-781.1, -541), (-763, -555), (-750.2, -565.2)], lane)),
                lane=[[round(x, 2), round(z, 2), round(float(lane(ground, [x], [z])[0]), 2), round(float(ground.at(np.array([x]), np.array([z]))[0]), 2)] for x, z in low])


@lru_cache(1)
def laid(streets):
    """All shapes of the square, from the street map."""
    out = type("Square", (), {})()
    line = lambda way: LineString(streets.line(streets.ways[way]))
    park = Polygon(streets.line(streets.ways[PARK])).buffer(0)
    gardens = [p for p, t in streets.areas(lambda t: t.get("leisure") == "garden" or t.get("landuse") == "grass") if p.intersects(park.buffer(12))]
    holding = lambda x, z: min((p for p in gardens if p.contains(Point(x, z))), key=lambda p: p.area, default=None)
    beds = [(holding(x, z), kind, (x, z)) for x, z, kind in BEDS]
    missing = [at for p, _, at in beds if p is None]
    if missing:
        raise SystemExit(f"no bed of the Plaza de España at {missing}")
    out.beds = [(p, kind) for p, kind, _ in beds]
    out.rows = [p for p in (holding(x, z) for x, z in ROWS) if p is not None and not any(p is bed for bed, _ in out.beds)]
    green = unary_union([p for p, _ in out.beds] + out.rows)
    of = lambda *kinds: unary_union([p for p, kind in out.beds if kind in kinds])
    track = line(TRACK)
    out.track = track.buffer(HALF, cap_style=2)
    beside = track.buffer(BESIDE, cap_style=2).intersection(unary_union([park, park.buffer(BESIDE * 2, join_style=2)])).difference(out.track)
    # Only on the side of the square, the other one belongs to the houses.
    beside = unary_union([p for p in getattr(beside, "geoms", [beside]) if p.distance(park) < 0.5 and p.centroid.distance(park) < 4])
    ways = unary_union([line(w).buffer(half, join_style=1) for w, half in WAYS.items()])
    ground = unary_union([park, EAST, beside]).buffer(0.05)
    sand = SANDY.intersection(park).difference(ways)
    # Lawns and beds of shrubs lie as high as their edges of stone, banks and rows as high as the ground about them.
    out.turf, out.soil, out.bank = of("lawn", "meadow"), of("shrub"), unary_union([of("bank"), *out.rows])
    out.sand = sand.difference(green).buffer(0)
    out.slabs = ground.difference(unary_union([sand, green, out.track])).buffer(0)
    out.ground = unary_union([ground, green, out.track])
    for shape in (out.ground, out.slabs):
        shapely.prepare(shape)
    return out


def edges(square):
    """The outlines the game builds the stone edges and the plants on: kind and corners against the clock as seen from above."""
    rows = [(kind, p) for p, kind in square.beds] + [("row", p) for p in square.rows]
    out = []
    for kind, p in rows:
        ring = shapely.simplify(shapely.geometry.polygon.orient(p, -1).exterior, 0.06)
        out.append([kind, [[round(x, 2), round(z, 2)] for x, z in ring.coords[:-1]]])
    return out


def trees(streets):
    """Those of the square, as the list of the city keeps them: x, z, kind, height. The street map has every tree set in 2021; how old each is follows from where it stands."""
    square, out = laid(streets), [list(t) for t in ALONE]
    chance = lambda x, z: float(np.random.default_rng(abs(int(x * 13 + z * 7))).random())
    out += [[x, z, PLANE, round(13.5 + 3 * chance(x, z), 1)] for x, z in OLD]
    holms = unary_union([p for p, kind in square.beds if kind == "shrub" and p.distance(Point(-851, -569)) < 1]).buffer(1.5)
    old = SANDY.difference(unary_union([p for p, kind in square.beds if kind == "bank"]))
    for _, (x, z), _ in streets.points(lambda t: t.get("natural") == "tree"):
        p, own = Point(x, z), chance(x, z)
        if not square.ground.contains(p) or DIVES.buffer(1).contains(p) or any(math.dist((x, z), t[:2]) < 4.5 for t in out[:len(ALONE)]):
            continue
        if holms.contains(p):
            kind, high = HOLM, 2.7 + own
        elif old.contains(p) and x < -868 and z < -545:
            kind, high = PLANE, 14 + 2.5 * own
        elif z > -521 and x > -874 and z < -490:
            kind, high = PLANE, 10 + 2.5 * own
        elif z > -535 and x < -874:
            kind, high = STREET, 6.8 + 1.4 * own
        else:
            kind, high = YOUNG, 8.5 + 2.4 * own
        out.append([round(x, 2), round(z, 2), kind, round(high, 1)])
    return out


def ours(streets, x, z):
    """Whether the square has its own tree there, or none."""
    return laid(streets).ground.contains(Point(x, z))


def open_(streets, x, z):
    """Whether a lamp, a bench or a basin of the lists would stand where the square is furnished piece by piece, see src/city/espana/."""
    return ours(streets, x, z) or math.dist((x, z), SHELL) < 9 or math.dist((x, z), CLOUD) < 9
