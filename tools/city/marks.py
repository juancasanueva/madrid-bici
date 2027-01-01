"""Writes data/landmarks.json: monuments that are modelled by hand, with their outlines from the street map."""
import json
import math

import numpy as np
import shapely
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union

import armeria
import bilbao
import bolsa
import botanico
import canalejas
import colon
import cortes
import francisco
import villa
import isidro
import encarnacion
import equitativa
import cruz
import longoria
import manuel
import salamanca
import salesas
import hospicio
import descalzas
import espanol
import gines
import granvia
import santacruz
import senado
import academia
import caixa
import calatravas
import cason
import jose
import navy
import prensa
import row
import thyssen
from area import RAW
from build import Map

WAYS = {"alcala": 174805987, "cibeles": 1346140195, "carlos": 1221366184, "felipe": 1221372149, "oso": 1221366732}
streets = Map()
out = []
for name, way in WAYS.items():
    ring = streets.line(streets.ways[way])
    shape = Polygon(ring)
    c = shape.centroid
    around = list(shape.minimum_rotated_rectangle.exterior.coords)
    out.append(dict(name=name, x=round(c.x, 2), z=round(c.y, 2), ring=[[round(a, 2), round(b, 2)] for a, b in ring], box=[[round(a, 2), round(b, 2)] for a, b in around[:4]]))
    if name == "alcala":
        out[-1]["solid"] = False  # People walk and ride through its arches.
    print(name, round(c.x, 1), round(c.y, 1), "area", round(shape.area, 1), out[-1]["box"])
def turned(x, z, dx, dz, shape):
    """A plan drawn looking at the front, x to the right and o towards the eye, put where its front looks along (dx, dz)."""
    long = (dx * dx + dz * dz) ** .5
    dx, dz = dx / long, dz / long
    return shapely.transform(shape, lambda p: np.column_stack([x + p[:, 0] * dz + p[:, 1] * dx, z - p[:, 0] * dx + p[:, 1] * dz]))


# Whole models that take the place of a house, or stand where the cadastre has none. The same places as SPOTS in landmarks.ts.
PLANS = [
    ("debod", -1280, -672.9, .978, -.2086, unary_union([box(-6.2, -19.8, 6.2, 0), box(-12.08, -5.6, -6.2, -1.15)]), False), ("cervantes", -849.75, -572.7, -.82, .572, unary_union([box(-8.6, -6.5, 8.6, 12), box(-1.3, 11, 1.3, 15.4), Point(0, -6.5).buffer(7.2)]), False),
    ("oriente", -820.2, -33, .99, -.1, box(-5.1, -3.8, 5.1, 3.8), False),
]
for name, x, z, dx, dz, plan, cut in PLANS:
    shape = turned(x, z, dx, dz, plan)
    out.append(dict(name=name, x=x, z=z, ring=[[round(a, 2), round(b, 2)] for a, b in shape.exterior.coords], cut=cut))
# The gate of the botanical garden towards the museum, which the records take for a house of four storeys: one rides through its porch. The pavilion, the school and the glasshouses of the garden (src/city/botanico).
for name, way in (("murillo", botanico.MURILLO), ("pavilion", botanico.PAVILION), ("palms", botanico.PALMS), ("glass", botanico.GLASS), ("school", botanico.SCHOOL)):
    shape = botanico.area(streets, way)
    out.append(dict(name=name, x=round(shape.centroid.x, 2), z=round(shape.centroid.y, 2), ring=[[round(a, 2), round(b, 2)] for a, b in shape.exterior.coords], cut=True, solid=name != "murillo"))
# Small works of the records that stand where a model does: the platform in the pool of Debod, a sentry box before the Congress.
out += [dict(name="pool", x=-1247, z=-681, r=34, solid=False, cut=True), dict(name="box", x=508.5, z=239, r=4, solid=False),
        # The lift of the car park under the Plaza de Oriente, built by the game.
        dict(name="lift", x=-770.2, z=10.4, r=4, solid=False),
        # The west end of the café in the Plaza de España, a plot of its own in the records.
        dict(name="cafe", x=-848, z=-640.5, r=6, solid=False)]


# Great houses drawn by hand in a few clear blocks, where the cadastre splits them into dozens: (part, metres up to the roof, outline).
# The part says which bays from Blender dress it (GREAT in kits.ts); what lies inside a higher part goes to that one.
def local(x, z, dx, dz):
    """Outlines drawn as seen from the front: x to the right, o towards the eye, the front looking along (dx, dz)."""
    return lambda *pts: shapely.transform(Polygon(pts), lambda p: np.column_stack([x + (p[:, 0] * dz + p[:, 1] * dx) / math.hypot(dx, dz), z + (-p[:, 0] * dx + p[:, 1] * dz) / math.hypot(dx, dz)]))


def rect(x0, x1, o0, o1):
    return (x0, o0), (x1, o0), (x1, o1), (x0, o1)


spain = local(-728.9, -662.5, -.818, .576)
phone, arts, post, books = local(50.8, -232.8, .108, .994), local(502, -35, -.272, -.962), local(876.25, -95.5, -.782, -.624), local(1055.8, -618.6, -.942, -.336)
TOWER = [(-814.5, -736.5), (-800.5, -712.5), (-803, -701), (-822, -688), (-834, -705), (-836, -716), (-830, -727)]
# The prow of the Capitol is round.
PROW = Polygon([(-356, -277.5), (-315.3, -242.5), (-384, -247), (-380, -258), (-366.5, -265), (-361, -275.5)])
PROW = PROW.buffer(-4.3).buffer(4.3, quad_segs=5).union(PROW.intersection(box(-400, -300, -335, -200)))
PALACE = [(842.5, -17.6), (922, -12), (921.5, -137.5), (890.6, -132), (891, -114), (861.5, -77), (844.8, -74), (845, -66), (839.4, -30)]
MASSES = {
    "españa": [
        ("espana_wing", 48.6, Polygon([(-725, -727.7), (-717.8, -726.3), (-665.4, -649.6), (-666.7, -642), (-694, -622), (-703.2, -624.2), (-713, -640), (-744.4, -684), (-754.8, -699.5), (-753, -708.6)])),
        ("espana_side", 74.6, spain(*rect(-36, 36, -34, -6))), ("espana", 80.2, spain(*rect(-30.5, 30.5, -40, .3))), ("espana_top", 106.8, spain(*rect(-17, 17, -28, -1.8)))],
    "torre": [
        ("torre", 126, Polygon(TOWER)), ("torre_top", 137.6, Polygon(TOWER).buffer(-3.4, join_style=2)),
        ("torre_wing", 62.2, Polygon([(-822, -688), (-833, -680), (-846, -698.5), (-834, -705)])), ("torre_wing", 39.8, Polygon([(-833, -680), (-839.5, -674.5), (-854.5, -695), (-845.5, -701), (-846, -698.5)])),
        ("torre_wing", 36, Polygon([(-824, -756), (-813, -734), (-830, -727), (-836, -716), (-834, -705), (-845.5, -701), (-863, -733), (-829.7, -747.5), (-831, -752)]))],
    "capitol": [
        ("capitol", 36, PROW), ("capitol_prow", 39.6, PROW.intersection(box(-342, -300, -300, -200))), ("capitol_top", 56.4, PROW.buffer(-1.1).intersection(box(-337, -300, -300, -200)))],
    "telefonica": [
        ("telefonica", 45.3, Polygon([(32.5, -288), (27, -238.5), (30, -235), (71.5, -230.5), (74.3, -232.3), (84.5, -265.5), (58, -274.5), (59, -280)])),
        ("telefonica", 50.6, phone(*rect(-15, 15, -26, -1.6))), ("telefonica", 56.4, phone(*rect(-7.6, 7.6, -15.6, -.3)))],
    "bellas": [
        ("bellas", 25, Polygon([(487.7, -31), (516, -39), (527.4, 1), (526.4, 3), (528.5, 4), (533.5, 21.5), (507.7, 29), (491.7, -19)])),
        ("bellas_step", 33.6, arts(*rect(-14.2, 11.5, -44, -3.6))), ("bellas_step", 41.4, arts(*rect(-12.4, 6, -30, -7.4))), ("bellas_tower", 50, arts(*rect(4.6, 13.2, -20.5, -12)))],
    # The western block is built in code (src/city/cibeles/palace): left out are the arcade on the Paseo del Prado and the depth of the portal and the great arch. Its neighbour across the passage has bays of its own.
    "cibeles": [
        ("cib_wing", 20.8, Polygon([(937.6, -140), (957.4, -143), (957.8, -9.6), (938, -11)])),
        ("opera", 20.4, Polygon(PALACE).buffer(-.65, join_style=2).difference(local(842.17, -47.82, -.988, -.154)(*rect(-14, 14, -5.6, 3))).difference(post(*rect(-4.8, 4.8, -2.3, 3)))), ("opera", 29, post(*rect(-19.7, 19.7, -17, -5.9))), ("opera", 29.8, post(*rect(-9.8, 9.8, -14, -2.2))),
        ("opera", 38, post((-6.4, -2), (6.4, -2), (7.1, -2.7), (7.1, -15.5), (6.4, -16.2), (-6.4, -16.2), (-7.1, -15.5), (-7.1, -2.7))), ("opera", 57, post((-1.7, -4.9), (1.7, -4.9), (4.1, -7.4), (4.1, -10.7), (1.7, -13.2), (-1.7, -13.2), (-4.1, -10.7), (-4.1, -7.4))),
        *[("opera", 31.4, local(x, z, dx, dz)(*rect(-4.85, 4.85, -4.85, 4.85))) for x, z, dx, dz in ((896.1, -127.5, -.1, -.995), (850.2, -70.1, -.12, -.993), (845, -23.6, -.995, .1))],
        *[("opera", 36.8, Point(x, z).buffer(3.5, quad_segs=4)) for x, z in ((891.7, -119.3), (857, -76.4))]],
    "cervantes": [
        ("cer_low", 22, Polygon([(541.5, -158.4), (548.6, -159.5), (580.6, -164.5), (582.8, -121.2), (578.2, -115), (550.7, -110), (548.8, -119.9), (553.9, -121), (550.9, -137.3), (545.5, -137.4)])),
        ("cer_top", 28, Polygon([(541.5, -158.4), (575.1, -163.6), (577.2, -123.4), (573.6, -119.4), (549.6, -115.4), (548.8, -119.9), (553.9, -121), (550.9, -137.3), (545.5, -137.4)]))],
    "biblioteca": [
        ("bib_wing", 17.5, books(*rect(-59.4, 59.4, -121, -4.3))), *[("bib_pavilion", 20.3, books(*rect(a, a + 12.6, b, b + 12.6))) for a in (-60.6, 48) for b in (-121.7, -16.2)], ("bib_middle", 20.4, books(*rect(-10.4, 10.4, -20, .5)))],
}
# The opera, built in code (src/city/oriente/opera): only what it shades and what stops wheels. In the axes of the garden, metres over the pavement before it, as in plan.ts there.
def garden(*pts):
    c, s = math.cos(.0912), math.sin(.0912)
    return shapely.transform(Polygon(pts), lambda p: np.column_stack([-820.2 + p[:, 0] * c - p[:, 1] * s, -33 + p[:, 0] * s + p[:, 1] * c]))


def bow(a, b, sag, n=8):
    """From a to b, swinging back in the middle."""
    return [(a[0] + (b[0] - a[0]) * t + sag * (1 - (2 * t - 1) ** 2), a[1] + (b[1] - a[1]) * t) for t in (i / n for i in range(n + 1))]


HULL = garden((88, -16.9), (88, 16.3), (158.8, 34.9), (191.7, 19.3), (191.5, -19.4), (157.2, -34.1))
MASSES["teatro"] = [("opera", 8.7, garden(*bow((79.7, -16.1), (81.3, 15.9), 1.75), (97.5, 20.1), (96, -20.2), (85.6, -17.6))), ("opera", 27.8, garden(*bow((85.6, -17.6), (87.1, 17.4), 1.75), (97.5, 20.1), (96, -20.2))),
                    ("opera", 18.8, HULL), ("opera", 25.2, HULL.buffer(-1.4, join_style=2)), ("opera", 30.4, HULL.buffer(-3.6, join_style=2)), ("opera", 32.9, HULL.buffer(-8.2, join_style=2)),
                    ("opera", 40, garden((132.3, -21.2), (132.3, 17.3), (158.6, 17.3), (158.6, -21.2))), ("opera", 45.5, garden((132.3, -8), (132.3, 4), (158.6, 4), (158.6, -8)))]
FOOT = {"teatro": -.87, "whale": -4.6, "asturiana": -10.7, "gallardo": -8.4, "teresa": -12, "hotel": -6.2, "cibeles": 7.75, "linares": 4.65, "buenavista": 13.45, "banco": 2.1, "prado": -6, "canovas": -4, "lealtad": -2.2, "jeronimos": 4.7, "claustro": -1, "armeria": .13, "almudena": .13, "miguel": 10.3, "congreso": 5.1, "bolsa": 2.2, "francisco": -5.1, "colon": 15.9, "torres": 14.1, "villa": 5.6, "lujanes": 5.6, "lujan": 4.9, "cisneros": 4.3, "isidro": 4.1, "encarnacion": 1.5, "cruz": 13.6, "longoria": 16.3, "salesas": 19.9, "justicia": 17, "hospicio": 25.2, "descalzas": 8.1, "espanol": 14.3, "thyssen": -3.2, "gines": 2.9, "santacruz": 15.1, "senado": senado.FOOT, "camara": senado.FOOT, "academia": academia.FOOT, "cason": cason.FOOT, "caixa": caixa.FOOT, "calatravas": calatravas.FOOT, "navy": navy.FOOT, "jose": jose.FOOT, "equitativa": equitativa.FOOT, "prensa": prensa.FOOT, "manuel": manuel.FOOT, "salamanca": salamanca.FOOT, "bilbao": bilbao.FOOT, **{name: place[3] for name, place in row.PLACES.items()}}
# About the Plaza de España, built in code as well (src/city/espana): the café like a whale, the house of the mining company, the Casa Gallardo, the church with the convent beside it, the white hotel.
MASSES["whale"] = [("opera", 3.3, Polygon(streets.line(streets.ways[1373418367])).buffer(-.5))]
MINES = Polygon([(-820.7, -471.2), (-827.3, -481.6), (-854.5, -460.5), (-857.4, -455), (-860.3, -429.6), (-847.9, -429.3), (-846.3, -448.7), (-843, -454.3)])
MASSES["asturiana"] = [("opera", 14.1, MINES), ("opera", 17.35, MINES.buffer(-1.75, join_style=2)), ("opera", 8.5, Polygon([(-820.7, -471.2), (-809.4, -452.8), (-847.9, -429.3), (-846.3, -448.7), (-843, -454.3)]))]
CORNER = Polygon([(-1007.5, -592.7), (-989.7, -568), (-987.1, -567.5), (-965, -583.7), (-982.3, -607.1), (-986.8, -607.6), (-988.7, -606.1)])
MASSES["gallardo"] = [("opera", 23.9, CORNER), ("opera", 24.9, CORNER.buffer(-1.55, join_style=2))]
COURT = Polygon([(-1036.8, -510.6), (-1035.4, -512.6), (-1061.8, -531.9), (-1074.2, -531.1), (-1084.5, -518.5), (-1075.8, -512.1), (-1068.6, -521.8), (-1066, -522), (-1041.8, -503.9)])
MASSES["teresa"] = [("opera", 16.4, COURT), ("opera", 13, Polygon([(-1041, -503.2), (-1045.5, -506.7), (-1061.6, -485.1), (-1057.1, -481.9)])), ("opera", 15.8, Polygon([(-1023.4, -499.5), (-1031.8, -505.8), (-1051.3, -479.9), (-1042.9, -473.6)])),
                    ("opera", 11.8, Polygon([(-1021.7, -499.1), (-1036.5, -510.3), (-1041.8, -503.9), (-1041, -503.2), (-1057.2, -481.9), (-1054, -479.6), (-1061.4, -469.6), (-1049.8, -460.8), (-1042.2, -470.8)]))]
WHITE = Polygon([(-751.2, -538.6), (-787.4, -511.6), (-771.3, -481.9), (-744.9, -498.1), (-749.5, -506.8), (-755.6, -514.3), (-761.6, -515.3), (-743.9, -528.6)])
MASSES["hotel"] = [("opera", 32.5, WHITE.buffer(-.4, join_style=2)), ("opera", 54.2, WHITE.buffer(-4.6, join_style=2).buffer(0).intersection(Polygon([(-755, -536.1), (-784.8, -513.8), (-772, -496.6), (-752, -512)])))]
# On the Plaza de Cibeles (src/city/cibeles): the Palacio de Linares, its round middle between the two streets, and the Palacio de Buenavista about its two courts.
LINARES = Polygon([(876.5, -215.7), (868.5, -192.2), (872, -187.7), (871.9, -185.2), (872.8, -182.8), (874.4, -180.7), (876.8, -179.2), (879.6, -178.7), (884.2, -173.5), (908.6, -177.7), (907.9, -189.8), (903.3, -189.2), (901.3, -200.3), (900.3, -203.2), (897.7, -205.1), (898.3, -207.8)])
MASSES["linares"] = [("opera", 18.7, LINARES.buffer(-.55, join_style=2)), ("opera", 7.6, Polygon([(883.4, -213.6), (884, -214.4), (887, -215.6), (890.2, -214.3), (891.4, -211.6), (891.1, -210.8)]))]
BUENA = Polygon([(642.2, -248.5), (639.6, -378.5), (710.2, -378.7), (709.2, -250)], [[(657.1, -270.2), (690.6, -271), (690.6, -286.9), (657.4, -286.9)], [(653.7, -306), (693, -306), (693.4, -360.2), (653.2, -360)]])
MASSES["buenavista"] = [("opera", 20.3, BUENA.buffer(-.6, join_style=2)), ("opera", 23.2, BUENA.buffer(-5, join_style=2))]
# The Banco de España (src/city/cibeles/bank): its fronts are built, behind their slate the roof lies level about three courts and the glass over the old hall; doors and loggias lie up to 1.2 m deep.
BANK = Polygon([(594.5, 42.9), (601.2, 50.2), (652.4, 60.9), (658.8, 64.6), (695.1, 72.5), (729.6, -84.4), (720.8, -92.9), (667.9, -82.2), (643.65, -75.87), (590.3, -60.9), (587.7, -62.7), (578.6, -50.1), (581.1, -48.5), (581.1, -31), (582.6, -31)])
YARD = Polygon([(601, -38.7), (619.1, -2.5), (622.7, 2.1), (627, 2.7), (661.1, -7.4), (669.7, -5.6), (661.5, 33.5), (663.9, 38.1), (669.1, 39.3), (672.1, 37.8), (671.2, 47.5), (655.5, 44.8), (654.9, 42.9), (617.2, 35), (612.9, 28.6), (610.4, 28)])
SLOT = Polygon([(676.5, -37.4), (673, -20.7), (665.1, -22.4), (667.6, -34.8)])
HALL = Polygon([(631.2, -14.6), (624.3, -18.4), (618.6, -37.5), (622.6, -44.3), (641.6, -49.9), (648.5, -46.1), (654, -27), (650.2, -20.1)])
MASSES["banco"] = [("opera", 16.5, BANK.buffer(-1.45, join_style=2).difference(BANK.buffer(-6, join_style=2))), ("opera", 23.3, BANK.buffer(-4.25, join_style=2).difference(unary_union([YARD, SLOT, HALL]))), ("opera", 21.5, HALL), ("opera", 22.5, Polygon([(624, 23.6), (626.8, 14.5), (638.3, 10.7), (649.4, 13.9), (650.7, 19.5), (647.8, 32), (632.3, 28.6)]))]
# The Prado Museum (src/city/prado/museum), in its own axes: along its front from north to south, and outwards. The two blocks with the porch and the round hall between the arms of the northern one, the long gallery with
# its lower colonnade before it, the block of the portico, the apse, the wings behind; last the two small houses, the terrace and the landings of the stairs, and the box garden over the new halls.
prado = local(844.2, 489, -.9876, .1568)
ROUNDED = [(-9.9, -25), (9.9, -25)] + [(9.9 * math.cos(math.radians(a)), -45.8 - 9.9 * math.sin(math.radians(a))) for a in range(0, 181, 12)]
MASSES["prado"] = [
    ("opera", 19, prado(*rect(57, 99.2, -42.1, 1.05)).difference(prado(*rect(70.5, 85, -27.4, -12.6)))),
    ("opera", 19, unary_union([prado(*rect(-100, -57.2, -11.9, 1.05)), prado(*rect(-100, -57.2, -41.9, -28.9)), prado(*rect(-92, -57.2, -30, -10.6))]).buffer(0)),
    ("opera", 17.2, prado(*rect(-58, 58, -26, -12.6))), ("opera", 12.9, prado(*rect(-58, 58, -12.7, -10.25))), ("opera", 17.2, prado(*rect(-9.4, 9.4, -13, -5.9))),
    ("opera", 17.4, prado(*ROUNDED)), ("opera", 12, prado(*rect(-17.6, 17.6, -50.6, -25))),
    ("opera", 15.4, prado(*rect(-58.2, -17.2, -58.6, -25))), ("opera", 15.4, prado(*rect(16.9, 57.4, -58.6, -25))),
    ("opera", 8.8, prado((-100.4, -50.2), (-100.4, -55.8), (-98, -58.4), (-76.9, -58.6), (-77.1, -50.1))), ("opera", 8.8, prado((76, -50.7), (76, -59), (97.2, -59.1), (99.8, -56.1), (99.8, -50.8))),
    ("opera", 6.8, prado(*rect(-106.5, -91, -27.1, -13.5))), ("opera", 3.4, prado(*rect(-106.5, -99, -39.2, -1.4))),
    ("opera", 6.1, prado((-51.6, -64.7), (62.4, -64.7), (62.4, -72.6), (24, -78.4), (-51.6, -85.6))),
]
# The great hotel on the Plaza de Cánovas (src/city/canovas) about its yard with the glass dome, and the smaller one on the Plaza de la Lealtad (src/city/lealtad/hotel): up to the edge of the roof, and behind it the slate.
GREAT = Polygon(streets.line(streets.ways[194167609])).buffer(0)
MASSES["canovas"] = [("opera", 27.6, GREAT.buffer(-.75, join_style=2).difference(GREAT.buffer(-17, join_style=2))), ("opera", 32.6, GREAT.buffer(-4.6, join_style=2).difference(GREAT.buffer(-15, join_style=2))), ("opera", 9, GREAT.buffer(-16.9, join_style=2))]
WHITEST = Polygon(streets.line(streets.ways[259583572])).buffer(0)
LIGHTS = Polygon([(866.9, 299.6), (866.6, 286.6), (836.4, 287.3), (836.9, 300.1)])
MASSES["lealtad"] = [("opera", 25.4, WHITEST.buffer(-.7, join_style=2).difference(LIGHTS)), ("opera", 28.6, WHITEST.buffer(-3.6, join_style=2).difference(LIGHTS.buffer(1.2, join_style=2))), ("opera", 7.6, LIGHTS)]
# The church of San Jerónimo (src/city/jeronimos): porch, aisles, nave, transept, choir and towers; and the brick cube over the old cloister with the low house before it.
MASSES["jeronimos"] = [("opera", 9.6, box(949.2, 401.6, 952.8, 413.4)), ("opera", 12.2, box(952.6, 396.2, 989, 418.8)), ("opera", 21.4, box(952.6, 401.6, 989, 413.5)), ("opera", 21.4, box(988.8, 397.9, 1000.6, 417.5)),
                       ("opera", 19, Polygon([(1000.4, 401), (1004.9, 401.6), (1007.3, 403.9), (1007.2, 411.6), (1004.8, 413.9), (1000.4, 414.4)])), ("opera", 33.6, box(1001, 397.6, 1004.8, 401.3)), ("opera", 33.6, box(1000.9, 414.3, 1004.7, 417.4))]
MASSES["claustro"] = [("opera", 19.4, box(951.6, 424, 988.4, 461.4)), ("opera", 7, Polygon([(941.6, 424.2), (941.6, 437), (944, 437), (944, 442), (951.7, 442), (951.7, 424.2)]))]
# The low wings round the great court of the Royal Palace (src/city/armeria): the records have them as parts of the palace. Left out of the masses are the walks behind the arches, seven of them open to the park.
def armoury(*pts):
    return Polygon([armeria.place(u, w) for u, w in pts])


for name, ring in (("wing_west", [(-83, -146.05), (-64.6, -146.05), (-64.6, -141.5), (-53.7, -141.5), (-53.7, .6), (-83, .6)]), ("wing_east", [(55.2, -128.3), (57.1, -128.3), (57.2, -128.6), (61.5, -128.6), (61.5, -94.3), (83, -94.3), (83, 0), (55.2, 0)]),
                   # Under the clock the front of the palace steps forward (clock.ts).
                   ("clock", [(-10.15, -149.6), (10.45, -149.6), (10.45, -144.6), (-10.15, -144.6)]),
                   # The cathedral (src/city/almudena): the houses behind it stay.
                   ("cathedral", [(-66.9, 51.2), (-54.6, 51.2), (-54.6, 55.9), (-19.7, 55.9), (-19.7, 50.9), (19.7, 50.9), (19.7, 55.9), (54.9, 55.9), (54.9, 51.8), (67, 51.8), (67, 98.9), (34.4, 98.9), (34.4, 128.4), (27.2, 128.4), (27.2, 138.2), (23.8, 140.8), (20.2, 140.8),
                                  (14.2, 143.9), (11.9, 148.1), (5, 151.1), (1.4, 152.7), (-2, 152.7), (-6.4, 150.7), (-9.7, 150.3), (-12.6, 147.9), (-14.8, 143.8), (-20.8, 140.7), (-24.4, 140.7), (-27.2, 137.9), (-27.7, 125.3), (-36, 125.3), (-36, 96.6), (-34.7, 93.8), (-19.3, 93.8), (-19.3, 67.2), (-21.7, 67.2), (-21.7, 66), (-54.6, 66), (-54.6, 66.7), (-66.9, 66.7)])):
    c = armoury(*ring)
    out.append(dict(name=name, x=round(c.centroid.x, 2), z=round(c.centroid.y, 2), ring=[[round(a, 2), round(b, 2)] for a, b in c.exterior.coords], cut=True, solid=False))
MASSES["armeria"] = [("opera", 9.9, armoury((-81.9, -145.9), (-64.6, -145.9), (-64.6, -141.5), (-54.3, -141.5), (-54.3, -128.2), (-60.3, -128.2), (-60.3, -85.4), (-81.9, -85.4))), ("opera", 9.9, armoury((-81.2, -45.4), (-60.3, -45.4), (-60.3, -20.6), (-54.3, -20.6), (-54.3, .1), (-81.2, .1))),
                     ("opera", 9.9, armoury((55.55, -20.6), (60.8, -20.6), (60.8, -94.25), (81.9, -94.25), (81.9, -.5), (55.55, -.5))), ("opera", 9.9, armoury((60.8, -128.3), (61.6, -128.3), (61.6, -94.3), (60.8, -94.3))),
                     ("opera", 30.9, armoury((-10.05, -149.5), (10.35, -149.5), (10.35, -147.1), (-10.05, -147.1)))]


def around(u, w, r, n=16):
    return armoury(*[(u + r * math.cos(k * math.tau / n), w + r * math.sin(k * math.tau / n)) for k in range(n)])


OCTAGON = [(-6.8, 100.7), (6.8, 100.7), (10.3, 104.2), (10.3, 117.9), (6.8, 121.4), (-6.8, 121.4), (-10.3, 117.9), (-10.3, 104.2)]
MASSES["almudena"] = [
    # The wings along the square, the cloister behind the eastern one; the floor of the porch, the wall behind its columns, the towers up to their bells and their points.
    ("opera", 16.6, armoury((-66.6, 51.6), (-54.8, 51.6), (-54.8, 56.4), (-19.3, 56.4), (-19.3, 65.6), (-54.8, 65.6), (-54.8, 66.4), (-66.6, 66.4))),
    ("opera", 16.6, armoury((19.3, 56.8), (55.2, 56.8), (55.2, 52.2), (66.6, 52.2), (66.6, 98.5), (34.1, 98.5), (34.1, 65.5), (19.3, 65.5)).difference(armoury((40.7, 72.5), (59.3, 72.5), (59.3, 91), (40.7, 91)))),
    ("opera", 2.9, armoury((-12.4, 51.5), (12.4, 51.5), (12.4, 56), (-12.4, 56))), ("opera", 28, armoury((-12.4, 55.9), (12.4, 55.9), (12.4, 58.3), (-12.4, 58.3))),
    *[("opera", high, armoury(*[(e * 15.9 + a * r, 54.75 + b * r) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))])) for e in (-1, 1) for high, r in ((33.5, 3.4), (50, 1.6))],
    # Nave, aisles, the arms of the cross, the square under the drum, the drum, the dome, the lantern, the choir and the chapels round it.
    ("opera", 28, armoury((-6.8, 58.2), (6.7, 58.2), (6.7, 97.4), (-6.8, 97.4))), ("opera", 12.6, armoury((-18.9, 58.2), (18.9, 58.2), (18.9, 97.2), (-18.9, 97.2))),
    ("opera", 28.6, armoury((-35.6, 104.2), (33.9, 104.2), (33.9, 117.9), (-35.6, 117.9))), ("opera", 12.6, armoury((-35.6, 97), (33.9, 97), (33.9, 124.7), (-35.6, 124.7))),
    ("opera", 36, armoury((-13.5, 97.4), (13.5, 97.4), (13.5, 124.6), (-13.5, 124.6))), ("opera", 46.5, armoury(*OCTAGON)), ("opera", 53, around(0, 111, 7.6)), ("opera", 65, around(0, 111, 2.1, 8)),
    ("opera", 28, armoury((-6.8, 117.9), (6.7, 117.9), (6.7, 134.2), (5.2, 138.3), (2, 140.7), (-2.2, 140.7), (-5.7, 138.2), (-6.8, 134.2))),
    ("opera", 12.6, armoury((-27.4, 124.6), (27, 124.6), (26.2, 137.8), (23.7, 140.3), (20.2, 140.3), (14, 143.2), (11.7, 147.8), (5, 150.4), (1.4, 152.2), (-2, 152.2), (-6.4, 150.1), (-9.7, 149.8), (-12.4, 147.7), (-14.6, 143.3), (-20.8, 140.2), (-24.4, 140.2), (-26.9, 137.6)))]
# The market hall of San Miguel (src/city/miguel) under its two roofs: one looks through its glass, so all that is known of it are the eaves and the ridges. The Congreso (src/city/cortes) with its chamber, its front rooms and its courts.
MARKET = Polygon([(-536.3, 280.6), (-525.2, 301.3), (-526.3, 304.2), (-575.5, 316.4), (-580.1, 293.5)])
MASSES["miguel"] = [("opera", 7.1, MARKET.buffer(-.7, join_style=2)), ("opera", 7.8, MARKET.buffer(-5.2, join_style=2))]
MASSES["congreso"] = [("opera", 12.6, cortes.plot(cortes.BODY).buffer(-.5, join_style=2)), ("opera", 13.8, cortes.plot([(-21, -58), (21.4, -58), (21.4, -8.6), (-21, -8.6)]))]
# The Bolsa (src/city/bolsa) and San Francisco el Grande (src/city/francisco).
MASSES["bolsa"] = [("opera", high, shape) for high, shape in bolsa.masses()]
MASSES["francisco"] = [("opera", high, shape) for high, shape in francisco.masses()]
# The small house in the gardens of Colón, over the hall below the ground that the records take for a house as wide as the gardens, and the twin towers across the square (src/city/colon). The old houses on the Plaza de la Villa (src/city/villa): what is built of them is cut out of their plots, the rest stays.
MASSES["colon"] = [("opera", high, shape) for high, shape in colon.masses()]
MASSES["torres"] = [("opera", high, shape) for high, shape in colon.towers()]
for name, blocks in villa.masses().items():
    MASSES[name] = [("opera", high, shape) for high, shape in blocks]
    plan = villa.drawn()[name]
    out.append(dict(name=f"plot_{name}", x=round(plan.centroid.x, 2), z=round(plan.centroid.y, 2), ring=[[round(a, 2), round(b, 2)] for a, b in plan.exterior.coords], cut=True, solid=False))
# San Isidro (src/city/isidro) and the Encarnación (src/city/encarnacion): the houses behind the choir and the cloisters stay.
for name, place in (("isidro", isidro), ("encarnacion", encarnacion)):
    MASSES[name] = [("opera", high, shape) for high, shape in place.masses()]
    for k, plan in enumerate(getattr(place.drawn(), "geoms", [place.drawn()])):
        out.append(dict(name=f"plot_{name}{k or ''}", x=round(plan.centroid.x, 2), z=round(plan.centroid.y, 2), ring=[[round(a, 2), round(b, 2)] for a, b in plan.exterior.coords], cut=True, solid=False))
# The Palacio de Santa Cruz (src/city/cruz) and the Palacio Longoria (src/city/longoria) fill their plots.
MASSES["cruz"] = [("opera", high, shape) for high, shape in cruz.masses()]
MASSES["longoria"] = [("opera", high, shape) for high, shape in longoria.masses()]
# The wing of the Thyssen (src/city/thyssen), the narrow bay of the Senate (src/city/senado) and the Palacio de la Equitativa (src/city/equitativa) are cut out of the plots they lie in, and so are the fronts of the customs house, the academy and the Casino (src/city/row), of the Banco de Bilbao (src/city/bilbao) of the three houses on the Plaza de Canalejas (src/city/canalejas) and of those at the mouth of the Gran Vía (src/city/granvia).
for name, plan in (("thyssen", thyssen.drawn()), ("senado", senado.drawn()), ("equitativa", equitativa.drawn()), ("bilbao", bilbao.drawn()), *((name, row.drawn(name)) for name in row.PLACES), *((name, place.drawn(name)) for place in (canalejas, granvia) for name in place.CUT)):
    out.append(dict(name=f"plot_{name}", x=round(plan.centroid.x, 2), z=round(plan.centroid.y, 2), ring=[[round(a, 2), round(b, 2)] for a, b in plan.exterior.coords], cut=True, solid=False))
# So do the church of the Salesas, the court beside it (src/city/salesas), the Hospicio (src/city/hospicio), the Descalzas Reales (src/city/descalzas), the Teatro Español (src/city/espanol), the Thyssen (src/city/thyssen), San Ginés (src/city/gines), Santa Cruz (src/city/santacruz), the Senate with its round hall (src/city/senado), the Academia (src/city/academia), the Casón (src/city/cason), CaixaForum (src/city/caixa), the church of the Calatravas (src/city/calatravas), the headquarters of the Navy (src/city/navy), San José (src/city/jose), the Equitativa, the Palacio de la Prensa (src/city/prensa), San Manuel y San Benito (src/city/manuel), the Palacio de Salamanca (src/city/salamanca), the three houses in a row on the Calle de Alcalá (src/city/row), the Banco de Bilbao and the three houses on the Plaza de Canalejas.
for name, blocks in (("salesas", salesas.masses()), ("justicia", salesas.court()), ("hospicio", hospicio.masses()), ("descalzas", descalzas.masses()), ("espanol", espanol.masses()), ("thyssen", thyssen.masses()), ("gines", gines.masses()), ("santacruz", santacruz.masses()), ("senado", senado.masses()), ("camara", senado.modern()), ("academia", academia.masses()), ("cason", cason.masses()), ("caixa", caixa.masses()), ("calatravas", calatravas.masses()), ("navy", navy.masses()), ("jose", jose.masses()), ("equitativa", equitativa.masses()), ("prensa", prensa.masses()), ("manuel", manuel.masses()), ("salamanca", salamanca.masses()), ("bilbao", bilbao.masses()), *((name, row.masses(name)) for name in row.PLACES), *((name, place.masses(name)) for place in (canalejas, granvia) for name in place.CUT)):
    MASSES[name] = [("opera", high, shape) for high, shape in blocks]
for house, parts in MASSES.items():
    for part, high, shape in parts:
        # Nave, towers and dome bring roofs of their own, and so do the market, the Congreso, the Bolsa, San Francisco and the houses of Colón and the Plaza de la Villa; only the wings lie flat.
        bare = {"bare": True} if house in ("miguel", "congreso", "bolsa", "francisco", "colon", "torres", "isidro", "encarnacion", "cruz", "longoria", "salesas", "justicia", "hospicio", "descalzas", "espanol", "thyssen", "gines", "santacruz", "senado", "camara", "academia", "cason", "caixa", "calatravas", "navy", "jose", "equitativa", "prensa", "manuel", "salamanca", "bilbao", *row.PLACES, *canalejas.CUT, *granvia.CUT, *villa.drawn()) or house == "almudena" and high != 16.6 else {}
        out.append(dict(house=house, part=part, high=high, **bare, ring=[[round(a, 2), round(b, 2)] for a, b in shape.exterior.coords], **({"holes": [[[round(a, 2), round(b, 2)] for a, b in hole.coords] for hole in shape.interiors]} if shape.interiors else {}), **({"foot": FOOT[house]} if house in FOOT else {})))
(RAW.parent / "landmarks.json").write_text(json.dumps(out))
for way in (16322055, 192107181, 1353629692, 254145873, 4291319):
    p = Polygon(streets.line(streets.ways[way]))
    print(way, streets.ways[way]["tags"].get("name"), [round(v, 1) for v in p.bounds], round(p.area))
for r in streets.relations:
    if r["id"] in (4655046, 4292199, 2614014):
        pts = [q for m in r["members"] if m["type"] == "way" and m["ref"] in streets.ways for q in streets.line(streets.ways[m["ref"]])]
        print(r["id"], r["tags"].get("name"), [round(f(q[i] for q in pts), 1) for f in (min, max) for i in (0, 1)])
for i, p, t in streets.points(lambda t: "Correos" in t.get("name", "") or "Kilómetro" in t.get("name", "")):
    print(t.get("name"), p)
