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
    ("Puerta de Alcalá", 1172, -200, 55, "1778", "Sabatini's royal gate for Charles III, older than the Arc de Triomphe."),
    ("Fuente de Cibeles", 801, -131, 45, "1782", "The goddess Cybele in a chariot drawn by two lions."),
    ("Palacio de Cibeles", 898, -75, 60, "1919", "Built as the head post office, now the city hall."),
    ("Fuente de Neptuno", 708, 320, 45, "1777", "The sea god on his shell, designed by Ventura Rodríguez."),
    ("Edificio Metrópolis", 428, -71, 45, "1911", "Slate dome, gold leaf and a winged Victory where the Gran Vía begins."),
    ("Edificio Telefónica", 56, -260, 45, "1929", "Eighty-nine metres high, among the first skyscrapers of Europe."),
    ("Edificio Carrión", -355, -260, 45, "1933", "The rounded prow over Callao, known by the cinema on its ground floor."),
    ("Casa de Correos", -110, 180, 45, "1768", "Its clock rings in the New Year for all of Spain."),
    ("Kilómetro Cero", -110, 162, 9, "", "The stone from which Spain measures its radial roads."),
    ("El Oso y el Madroño", -9, 119, 22, "1967", "The bear and the strawberry tree, straight from the city's arms."),
    ("La Mariblanca", -174, 136, 14, "", "A copy of the white lady who stood on the fountain of the square four hundred years ago."),
    ("La Ballena de Sol", -34, 138, 16, "2009", "Two shells of glass over the way down to the trains. Madrid calls them the whale."),
    ("Plaza Mayor", -414, 295, 48, "1619", "Bull runs, markets and coronations have all been held between these arcades."),
    ("Casa de la Panadería", -416.8, 259.4, 16, "1674", "The bakers of the town worked below, the kings watched the bull runs from the balcony above."),
    ("Mercado de San Miguel", -553, 301, 40, "1916", "A market hall of iron and glass."),
    ("Círculo de Bellas Artes", 506, -20, 42, "1926", "Antonio Palacios built it for the artists, with a café below and a terrace on the roof; Minerva keeps watch there with her spear."),
    ("Gran Vía 1", 398, -106, 27, "1917", "Pictures of small stones shine under the arches of its tower, which carries two little temples, one on the other."),
    ("Banco de España", 654, -11, 70, "1891", "The country's gold lies deep below the corner of Cibeles."),
    ("Congreso de los Diputados", 485, 197, 45, "1850", "Two bronze lions, cast from captured cannon, guard the steps."),
    ("Biblioteca Nacional", 1045, -617, 60, "1892", "A copy of every book printed in Spain is kept here."),
    ("Plaza de Colón", 1040, -768, 45, "1885", "Columbus stands on a gothic column over his pool; the flag beside him is larger than a tennis court."),
    ("Museo del Prado", 860, 490, 75, "1819", "Velázquez, Goya and Bosch under one roof."),
    ("San Jerónimo el Real", 940, 402, 42, "1505", "The heirs to the crown were sworn in here for three hundred years; a king was married at its altar in 1906."),
    ("Monumento a los Caídos por España", 816, 195.8, 36, "1840", "The flame burns where the French shot rebels of the second of May 1808."),
    ("Teatro Real", -700, -21, 50, "1850", "The opera house, opposite the royal palace."),
    ("Monumento a Cervantes", -848, -573, 40, "1929", "Don Quixote and Sancho Panza ride out in bronze."),
    ("Chocolatería San Ginés", -364, 144, 24, "1894", "Hot chocolate and churros, day and night."),
    ("Plaza de la Villa", -671, 316, 28, "1696", "The city was governed from here for three hundred years; in the old tower, they say, a king of France was held prisoner."),
    ("Botín", -467, 431, 24, "1725", "In the record books as the oldest restaurant in the world."),
    ("Las Salesas Reales", 722, -634, 42, "1757", "Queen Barbara of Braganza built it with a convent to retire to; she and Ferdinand VI lie buried inside."),
    ("Museo de Historia de Madrid", 138, -844, 32, "1726", "A hospice for the poor, given the most lavish doorway in Madrid by Pedro de Ribera."),
    ("Museo Thyssen-Bornemisza", 660, 245, 48, "1992", "One of the great private collections of painting, in a palace of brick and granite that took this shape in 1805."),
    ("Iglesia de San Ginés", -371, 85, 34, "1645", "Quevedo was christened in this parish and Lope de Vega married in it; old books are sold along its wall."),
    ("Las Descalzas Reales", -315, -8, 34, "1559", "Joanna of Austria, a daughter of Charles V, founded this convent in the very house where she was born."),
    ("Teatro Español", 180, 366, 34, "1583", "Plays have been given on this spot since 1583, when it was an open courtyard."),
    ("Iglesia de Santa Cruz", -240, 376, 34, "1902", "The tower of the old church was called the watchtower of the court; this one was finished with gifts from the people of Madrid."),
    ("Palacio del Senado", -772, -320, 42, "1835", "The Senate moved into a college of Augustinian friars, for whose church El Greco had painted the altarpiece."),
    ("Real Academia Española", 985, 332, 36, "1894", "Its members look after the Spanish language and its dictionary, each from a chair named after a letter."),
    ("Casón del Buen Retiro", 1060, 324, 42, "1637", "The ballroom of a palace that is gone, under a ceiling by Luca Giordano; Picasso's Guernica hung here when it came to Spain in 1981."),
    ("Parterre del Retiro", 1245, 321, 55, "1716", "A French garden for Philip V. Its ahuehuete, a cypress from Mexico, is often called the oldest tree in Madrid."),
    ("Paseo de las Estatuas", 1337, 154, 60, "1750", "Kings and queens of stone, carved for the roof of the Palacio Real and taken down again in 1760."),
    ("Estanque Grande del Retiro", 1478, 118, 45, "1634", "The pond of a palace that is gone. Across the water Alfonso XII rides above a half circle of columns."),
    ("San Manuel y San Benito", 1410, -282, 42, "1910", "It bears the names of the patron saints of the couple who paid for it. Its dome takes after the churches of Byzantium."),
    ("Palacio del Marqués de Salamanca", 950, -372, 48, "1855", "José de Salamanca lived here. He laid Madrid's first railway and the quarter that bears his name. The gates stand open."),
    ("Real Casa de la Aduana", 113, 79, 34, "1769", "Sabatini built it as the customs house of Madrid. Since 1845 the ministers of finance have worked behind its satyrs."),
    ("Real Academia de Bellas Artes", 164, 58, 22, "1774", "Charles III put art and nature under one roof here, as the words over the door say. Its museum is older than the Prado."),
    ("Casino de Madrid", 194, 46, 22, "1910", "No plan won the contest for the house of this club, so it bought the six best and had one made out of them."),
    ("Antiguo Banco de Bilbao", 250, 47, 32, "1923", "The chariots on its towers shone like gold until the Civil War, when they lost their shine so that no bomber could steer by them."),
    ("Casa de Allende", 202, 171, 20, "1920", "A mining magnate from León had it built with a gallery of wood, as houses have them in the mountains of Cantabria."),
    ("Edificio Meneses", 180, 185, 20, "1915", "One of the first fronts in Madrid to set walls of glass between giant columns. A small round temple stands on its corner."),
    ("Banco Hispano Americano", 161, 150, 26, "1906", "Its founder had made his fortune in Mexico. Calculation and Economy watch over the door."),
    ("CaixaForum", 779, 790, 36, "2008", "A power station of 1901, cut loose from the ground: one rides in under its brick walls."),
    ("Iglesia de las Calatravas", 301, -3, 34, "1678", "Built for the nuns of an order of knights; their convent is gone, and its front has been red since 1858."),
    ("Cuartel General de la Armada", 850, 14, 42, "1928", "The Navy looks after its maps in here, among them the oldest one known that shows America, drawn in 1500."),
    ("La Gran Peña", 456, -112, 26, "1916", "A club founded by army officers in 1869 has met here ever since the king opened the house."),
    ("Casa del Cura de San José", 471, -106, 20, "1913", "The old house of the priest was the first to fall for the Gran Vía. Juan Moya gave this one its baroque front."),
    ("Iglesia de San José", 502, -98, 34, "1748", "In 1910 the king struck the first blow for the Gran Vía against the house beside it; the church was spared."),
    ("Viaducto de Segovia", -947, 457, 46, "1934", "The first bridge over this valley was of iron, in 1874. This one of concrete took its place."),
    ("Palacio de la Equitativa", 214, 64, 36, "1891", "An insurance company from New York built it. Heads of elephants hold up its long balcony."),
    ("Real Jardín Botánico", 899, 719, 88, "1781", "Charles III moved his garden of plants here. Its great elm is called the trousers, for its two legs."),
    ("Palacio de la Prensa", -279, -262, 32, "1929", "For a year the tallest house of Madrid. The city's journalists built it, with a cinema at its foot."),
    ("Palacio Longoria", 498, -803, 35, "1904", "A banker's house of flowing stone, rare Art Nouveau in Madrid."),
    ("Palacio de Santa Cruz", -309, 354, 34, "1643", "Built as the prison of the court; now ministers for foreign affairs work between its slate spires."),
    ("Palacio Real", -902, -28, 60, "1764", "The largest royal palace in western Europe, with more than three thousand rooms."),
    ("Catedral de la Almudena", -1005, 188, 50, "1993", "Begun in 1883 and consecrated a hundred and ten years later."),
    ("Plaza de Oriente", -821, -33, 35, "1844", "Philip IV on a rearing horse, among kings carved for the roof of the palace."),
    ("Real Monasterio de la Encarnación", -747, -196, 35, "1616", "Nuns still live behind it; they keep a phial of blood that is said to turn liquid every July."),
    ("Jardines de Sabatini", -978, -195, 45, "1933", "Clipped hedges where the royal stables used to stand."),
    ("Templo de Debod", -1262, -676, 60, "1972", "Two thousand years old: Egypt's thanks for help in saving Abu Simbel."),
    ("San Francisco el Grande", -985, 832, 50, "1784", "Its dome, thirty-three metres wide, is among the largest of any church."),
    ("Edificio España", -728, -632, 50, "1953", "Brick and limestone in steps, the giant of the Gran Vía."),
    ("Torre de Madrid", -808, -690, 45, "1957", "A hundred and forty-two metres of concrete over the Plaza de España."),
    ("Colegiata de San Isidro", -422, 568, 35, "1664", "The city's cathedral until La Almudena was finished."),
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
