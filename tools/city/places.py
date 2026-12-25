"""Writes public/city/places.json: the quarters with their borders (street map) and the sights to find.

  cd tools/city && uv run --with pyproj,shapely places.py
"""
import json
import time
import urllib.parse
import urllib.request

from pyproj import Transformer
from shapely.geometry import LineString, box
from shapely.ops import polygonize, unary_union

from area import OUT, RAW, X0, X1, Y0, Y1, local

# name, x, z, how near counts as found, year, a line about it
SIGHTS = [
    ("Puerta de Alcalá", 872, -50, 55, "1778", "Sabatini's royal gate for Charles III, older than the Arc de Triomphe."),
    ("Fuente de Cibeles", 501, 19, 45, "1782", "The goddess Cybele in a chariot drawn by two lions."),
    ("Palacio de Cibeles", 598, 75, 60, "1919", "Built as the head post office, now the city hall."),
    ("Fuente de Neptuno", 408, 470, 45, "1777", "The sea god on his shell, designed by Ventura Rodríguez."),
    ("Edificio Metrópolis", 128, 79, 45, "1911", "Slate dome, gold leaf and a winged Victory where the Gran Vía begins."),
    ("Edificio Telefónica", -244, -110, 45, "1929", "Eighty-nine metres high, among the first skyscrapers of Europe."),
    ("Edificio Carrión", -655, -110, 45, "1933", "The rounded prow over Callao, known by the cinema on its ground floor."),
    ("Casa de Correos", -410, 330, 45, "1768", "Its clock rings in the New Year for all of Spain."),
    ("Kilómetro Cero", -410, 312, 9, "", "The stone from which Spain measures its radial roads."),
    ("El Oso y el Madroño", -309, 269, 22, "1967", "The bear and the strawberry tree, straight from the city's arms."),
    ("Plaza Mayor", -714, 445, 48, "1619", "Bull runs, markets and coronations have all been held between these arcades."),
    ("Mercado de San Miguel", -853, 451, 40, "1916", "A market hall of iron and glass."),
    ("Círculo de Bellas Artes", 211, 145, 32, "1926", "Antonio Palacios built it for the artists; Minerva watches from the roof."),
    ("Banco de España", 354, 139, 70, "1891", "The country's gold lies deep below the corner of Cibeles."),
    ("Congreso de los Diputados", 185, 347, 45, "1850", "Two bronze lions, cast from captured cannon, guard the steps."),
    ("Biblioteca Nacional", 745, -467, 60, "1892", "A copy of every book printed in Spain is kept here."),
    ("Museo del Prado", 560, 640, 75, "1819", "Velázquez, Goya and Bosch under one roof."),
    ("Teatro Real", -1000, 129, 50, "1850", "The opera house, opposite the royal palace."),
    ("Monumento a Cervantes", -1148, -423, 40, "1929", "Don Quixote and Sancho Panza ride out in bronze."),
    ("Chocolatería San Ginés", -664, 294, 24, "1894", "Hot chocolate and churros, day and night."),
    ("Botín", -767, 581, 24, "1725", "In the record books as the oldest restaurant in the world."),
    ("Palacio Longoria", 198, -653, 35, "1904", "A banker's house of flowing stone, rare Art Nouveau in Madrid."),
]


def quarters():
    path = RAW / "quarters.json"
    back = Transformer.from_crs(25830, 4326, always_xy=True)
    (w, s), (e, n) = back.transform(X0, Y0), back.transform(X1, Y1)
    if not path.exists():
        query = f'[out:json][timeout:60];relation["boundary"="administrative"]["admin_level"="10"]({s},{w},{n},{e});out geom;'
        ask = urllib.request.Request("https://overpass-api.de/api/interpreter", data=urllib.parse.urlencode({"data": query}).encode(), headers={"User-Agent": "citybuild/0.1"})
        for wait in (2, 6, 15, 30, 0):  # the public service is busy at times
            try:
                path.write_bytes(urllib.request.urlopen(ask, timeout=90).read())
                break
            except OSError:
                if not wait:
                    raise
                time.sleep(wait)
    to = Transformer.from_crs(4326, 25830, always_xy=True)
    frame = box(X0 - 50, Y0 - 50, X1 + 50, Y1 + 50)
    out = []
    for r in json.loads(path.read_text())["elements"]:
        lines = [LineString([to.transform(p["lon"], p["lat"]) for p in m["geometry"]]) for m in r["members"] if m["type"] == "way" and m.get("role") in ("outer", "") and len(m.get("geometry", [])) > 1]
        for shape in polygonize(unary_union(lines)):
            part = shape.intersection(frame).simplify(3)
            for p in getattr(part, "geoms", [part]):
                if p.geom_type == "Polygon" and p.area > 1000:
                    out.append(dict(name=r["tags"]["name"], ring=[[round(v) for v in local(*c)] for c in p.exterior.coords[:-1]]))
    return out


if __name__ == "__main__":
    made = dict(quarters=quarters(), sights=[dict(zip(("name", "x", "z", "near", "year", "line"), s)) for s in SIGHTS])
    (OUT / "places.json").write_text(json.dumps(made, ensure_ascii=False, separators=(",", ":")))
    print([(q["name"], len(q["ring"])) for q in made["quarters"]], (OUT / "places.json").stat().st_size)
