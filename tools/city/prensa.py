"""The Palacio de la Prensa on the Plaza del Callao: a tower of brick over a wing along the Gran Vía, behind both the hall of the cinema, low and with a round end.
The same places as src/city/prensa/places.ts, from the land register, the picture from the air and photographs, in metres on the map."""
from shapely.geometry import Polygon

# How high the pavement before the tower lies over the sea of the map.
FOOT = 17.2
# Its parts one by one: how high their walls go over that pavement, their outline.
HOUSES = {
    "hall": (16.4, [(-277, -279.8), (-268.6, -279.1), (-268.3, -283.8), (-265.9, -317), (-266.4, -318.4), (-267.9, -319.6), (-269.5, -319.9), (-270.8, -319.4), (-296.9, -299.1), (-290.1, -290.6), (-285.5, -286.4)]),
    "wing": (35.6, [(-311.4, -287.1), (-311.1, -286.3), (-288.6, -267.1), (-284, -266.7), (-277, -279.8), (-285.5, -286.4), (-290.1, -290.6), (-296.9, -299.1), (-311.2, -287.9)]),
    "step": (41.6, [(-305.3, -287), (-289.1, -273.2), (-277, -279.8), (-285.5, -286.4), (-290.1, -290.6), (-294.5, -296.1), (-300, -291.9)]),
    "core": (50.4, [(-288.7, -276), (-281.5, -276), (-277, -279.8), (-285.5, -286.4), (-289.9, -281.4)]),
    "tower": (57.4, [(-289.1, -273), (-289.4, -269.3), (-289, -268), (-287.4, -266.9), (-272.1, -265.7), (-270.5, -266.3), (-269.7, -267.7), (-268.7, -279.1), (-268.8, -282), (-270.6, -283.9), (-276.5, -284.4), (-277, -279.8), (-285, -279.2), (-288.7, -276)]),
}


def drawn():
    """All of its plot: it stands alone between four streets."""
    return Polygon([(-311.4, -287.1), (-311.1, -286.3), (-288.6, -267.1), (-287.4, -266.9), (-272.1, -265.7), (-270.5, -266.3), (-269.7, -267.7), (-268.3, -283.8), (-265.9, -317), (-266.4, -318.4), (-267.9, -319.6), (-269.5, -319.9), (-270.8, -319.4), (-296.9, -299.1), (-311.2, -287.9)])


def masses():
    """What stands of it in a few clear blocks, metres over the pavement before the tower, all well inside what is built."""
    out = []
    for eaves, ring in HOUSES.values():
        shape = Polygon(ring).buffer(-0.6, join_style=2)
        out += [(eaves - 0.4, part) for part in getattr(shape, "geoms", [shape]) if part.area > 4]
    return out
