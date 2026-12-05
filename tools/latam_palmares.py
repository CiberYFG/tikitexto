# -*- coding: utf-8 -*-
"""Palmarés completos de la Copa América (1916-2024) y la Copa Libertadores (1960-2026).
Fuente: RSSSF (Copa América Palmares, actualizado el 24-jul-2024; Copa Libertadores, actualizado el 30-nov-2026),
contrastado el 5-dic-2026 con los recuentos oficiales de la CONMEBOL. comprobar() falla si algo no cuadra.
Lo usan tools/curiosidades_latam.py (estudios), tools/curiosidades_temas.py (temas de selecciones) y tools/trivia_datos.py.
Tras cada Copa América o final de la Libertadores: añadir la edición y actualizar OFICIAL_*."""

# Copa América: (año, sede, campeón, segundo, tercero). Sede "" = sin sede fija (1975, 1979, 1983, ida y vuelta).
# 1959 tuvo dos ediciones: la de marzo en Argentina y la «extra» de diciembre en Ecuador (año 1959.5 para ordenarlas).
COPA_AMERICA = [
    (1916, "Argentina", "Uruguay", "Argentina", "Brasil"),
    (1917, "Uruguay", "Uruguay", "Argentina", "Brasil"),
    (1919, "Brasil", "Brasil", "Uruguay", "Argentina"),
    (1920, "Chile", "Uruguay", "Argentina", "Brasil"),
    (1921, "Argentina", "Argentina", "Brasil", "Uruguay"),
    (1922, "Brasil", "Brasil", "Paraguay", "Uruguay"),
    (1923, "Uruguay", "Uruguay", "Argentina", "Paraguay"),
    (1924, "Uruguay", "Uruguay", "Argentina", "Paraguay"),
    (1925, "Argentina", "Argentina", "Brasil", "Paraguay"),
    (1926, "Chile", "Uruguay", "Argentina", "Chile"),
    (1927, "Perú", "Argentina", "Uruguay", "Perú"),
    (1929, "Argentina", "Argentina", "Paraguay", "Uruguay"),
    (1935, "Perú", "Uruguay", "Argentina", "Perú"),
    (1937, "Argentina", "Argentina", "Brasil", "Paraguay"),
    (1939, "Perú", "Perú", "Uruguay", "Paraguay"),
    (1941, "Chile", "Argentina", "Uruguay", "Chile"),
    (1942, "Uruguay", "Uruguay", "Argentina", "Brasil"),
    (1945, "Chile", "Argentina", "Brasil", "Chile"),
    (1946, "Argentina", "Argentina", "Brasil", "Paraguay"),
    (1947, "Ecuador", "Argentina", "Paraguay", "Uruguay"),
    (1949, "Brasil", "Brasil", "Paraguay", "Perú"),
    (1953, "Perú", "Paraguay", "Brasil", "Uruguay"),
    (1955, "Chile", "Argentina", "Chile", "Perú"),
    (1956, "Uruguay", "Uruguay", "Chile", "Argentina"),
    (1957, "Perú", "Argentina", "Brasil", "Uruguay"),
    (1959, "Argentina", "Argentina", "Brasil", "Paraguay"),
    (1959.5, "Ecuador", "Uruguay", "Argentina", "Brasil"),
    (1963, "Bolivia", "Bolivia", "Paraguay", "Argentina"),
    (1967, "Uruguay", "Uruguay", "Argentina", "Chile"),
    (1975, "", "Perú", "Colombia", "Brasil"),
    (1979, "", "Paraguay", "Chile", "Brasil"),
    (1983, "", "Uruguay", "Brasil", "Paraguay"),
    (1987, "Argentina", "Uruguay", "Chile", "Colombia"),
    (1989, "Brasil", "Brasil", "Uruguay", "Argentina"),
    (1991, "Chile", "Argentina", "Brasil", "Chile"),
    (1993, "Ecuador", "Argentina", "México", "Colombia"),
    (1995, "Uruguay", "Uruguay", "Brasil", "Colombia"),
    (1997, "Bolivia", "Brasil", "Bolivia", "México"),
    (1999, "Paraguay", "Brasil", "Uruguay", "México"),
    (2001, "Colombia", "Colombia", "México", "Honduras"),
    (2004, "Perú", "Brasil", "Argentina", "Uruguay"),
    (2007, "Venezuela", "Brasil", "Argentina", "México"),
    (2011, "Argentina", "Uruguay", "Paraguay", "Perú"),
    (2015, "Chile", "Chile", "Argentina", "Perú"),
    (2016, "Estados Unidos", "Chile", "Argentina", "Colombia"),
    (2019, "Brasil", "Brasil", "Perú", "Argentina"),
    (2021, "Brasil", "Argentina", "Brasil", "Colombia"),
    (2024, "Estados Unidos", "Argentina", "Colombia", "Uruguay"),
]
# ediciones «extra» (sin trofeo en su día; la CONMEBOL las reconoció después como Copa América)
EXTRA_CA = {1935, 1941, 1945, 1946, 1956, 1959.5}
OFICIAL_CA = {"Argentina": 16, "Uruguay": 15, "Brasil": 9, "Chile": 2, "Paraguay": 2, "Perú": 2, "Bolivia": 1, "Colombia": 1}

# Copa Libertadores: (año, campeón, subcampeón, sede de la final única o del desempate; "" si fue a ida y vuelta)
LIBERTADORES = [
    (1960, "Peñarol", "Olimpia", ""), (1961, "Peñarol", "Palmeiras", ""), (1962, "Santos", "Peñarol", "Buenos Aires"),
    (1963, "Santos", "Boca Juniors", ""), (1964, "Independiente", "Nacional", ""), (1965, "Independiente", "Peñarol", "Santiago"),
    (1966, "Peñarol", "River Plate", "Santiago"), (1967, "Racing Club", "Nacional", "Santiago"), (1968, "Estudiantes", "Palmeiras", "Montevideo"),
    (1969, "Estudiantes", "Nacional", ""), (1970, "Estudiantes", "Peñarol", ""), (1971, "Nacional", "Estudiantes", "Lima"),
    (1972, "Independiente", "Universitario", ""), (1973, "Independiente", "Colo-Colo", "Montevideo"), (1974, "Independiente", "São Paulo", "Santiago"),
    (1975, "Independiente", "Unión Española", "Asunción"), (1976, "Cruzeiro", "River Plate", "Santiago"), (1977, "Boca Juniors", "Cruzeiro", "Montevideo"),
    (1978, "Boca Juniors", "Deportivo Cali", ""), (1979, "Olimpia", "Boca Juniors", ""), (1980, "Nacional", "Internacional", ""),
    (1981, "Flamengo", "Cobreloa", "Montevideo"), (1982, "Peñarol", "Cobreloa", ""), (1983, "Grêmio", "Peñarol", ""),
    (1984, "Independiente", "Grêmio", ""), (1985, "Argentinos Juniors", "América de Cali", "Asunción"), (1986, "River Plate", "América de Cali", ""),
    (1987, "Peñarol", "América de Cali", "Santiago"), (1988, "Nacional", "Newell's Old Boys", ""), (1989, "Atlético Nacional", "Olimpia", ""),
    (1990, "Olimpia", "Barcelona SC", ""), (1991, "Colo-Colo", "Olimpia", ""), (1992, "São Paulo", "Newell's Old Boys", ""),
    (1993, "São Paulo", "Universidad Católica", ""), (1994, "Vélez Sarsfield", "São Paulo", ""), (1995, "Grêmio", "Atlético Nacional", ""),
    (1996, "River Plate", "América de Cali", ""), (1997, "Cruzeiro", "Sporting Cristal", ""), (1998, "Vasco da Gama", "Barcelona SC", ""),
    (1999, "Palmeiras", "Deportivo Cali", ""), (2000, "Boca Juniors", "Palmeiras", ""), (2001, "Boca Juniors", "Cruz Azul", ""),
    (2002, "Olimpia", "São Caetano", ""), (2003, "Boca Juniors", "Santos", ""), (2004, "Once Caldas", "Boca Juniors", ""),
    (2005, "São Paulo", "Athletico Paranaense", ""), (2006, "Internacional", "São Paulo", ""), (2007, "Boca Juniors", "Grêmio", ""),
    (2008, "LDU Quito", "Fluminense", ""), (2009, "Estudiantes", "Cruzeiro", ""), (2010, "Internacional", "Guadalajara", ""),
    (2011, "Santos", "Peñarol", ""), (2012, "Corinthians", "Boca Juniors", ""), (2013, "Atlético Mineiro", "Olimpia", ""),
    (2014, "San Lorenzo", "Nacional (Asunción)", ""), (2015, "River Plate", "Tigres", ""), (2016, "Atlético Nacional", "Independiente del Valle", ""),
    (2017, "Grêmio", "Lanús", ""), (2018, "River Plate", "Boca Juniors", "Madrid"), (2019, "Flamengo", "River Plate", "Lima"),
    (2020, "Palmeiras", "Santos", "Río de Janeiro"), (2021, "Palmeiras", "Flamengo", "Montevideo"), (2022, "Flamengo", "Athletico Paranaense", "Guayaquil"),
    (2023, "Fluminense", "Boca Juniors", "Río de Janeiro"), (2024, "Botafogo", "Atlético Mineiro", "Buenos Aires"), (2025, "Flamengo", "Palmeiras", "Lima"),
    (2026, "Palmeiras", "Estudiantes", "Montevideo"),
]
# finales decididas en los penales (RSSSF)
LIB_PENALES = {1977, 1985, 1989, 1992, 1994, 1999, 2000, 2001, 2002, 2004, 2008, 2013}
PAIS_CLUB = {
    "Peñarol": "UY", "Nacional": "UY", "Olimpia": "PY", "Nacional (Asunción)": "PY",
    "Palmeiras": "BR", "Santos": "BR", "São Paulo": "BR", "Cruzeiro": "BR", "Internacional": "BR", "Flamengo": "BR", "Grêmio": "BR",
    "Vasco da Gama": "BR", "São Caetano": "BR", "Athletico Paranaense": "BR", "Fluminense": "BR", "Corinthians": "BR", "Atlético Mineiro": "BR", "Botafogo": "BR",
    "Boca Juniors": "AR", "Independiente": "AR", "River Plate": "AR", "Racing Club": "AR", "Estudiantes": "AR", "Argentinos Juniors": "AR",
    "Newell's Old Boys": "AR", "Vélez Sarsfield": "AR", "San Lorenzo": "AR", "Lanús": "AR",
    "Universitario": "PE", "Sporting Cristal": "PE",
    "Colo-Colo": "CL", "Unión Española": "CL", "Cobreloa": "CL", "Universidad Católica": "CL",
    "Deportivo Cali": "CO", "América de Cali": "CO", "Atlético Nacional": "CO", "Once Caldas": "CO",
    "Barcelona SC": "EC", "LDU Quito": "EC", "Independiente del Valle": "EC",
    "Cruz Azul": "MX", "Guadalajara": "MX", "Tigres": "MX",
}
PAISES = {"AR": ("Argentina", "Argentina"), "BR": ("Brasil", "Brazil"), "UY": ("Uruguay", "Uruguay"), "PY": ("Paraguay", "Paraguay"),
          "CO": ("Colombia", "Colombia"), "CL": ("Chile", "Chile"), "EC": ("Ecuador", "Ecuador"), "PE": ("Perú", "Peru"), "MX": ("México", "Mexico")}
CIUDAD_CLUB = {"Nacional": "Montevideo", "Nacional (Asunción)": "Asunción", "Guadalajara": "Guadalajara"}
OFICIAL_LIB_PAIS = {"BR": 26, "AR": 25, "UY": 8, "CO": 3, "PY": 3, "CL": 1, "EC": 1}
OFICIAL_LIB_CLUB = {"Independiente": 7, "Boca Juniors": 6, "Peñarol": 5, "Estudiantes": 4, "Flamengo": 4, "Palmeiras": 4, "River Plate": 4,
                    "Grêmio": 3, "Nacional": 3, "Olimpia": 3, "Santos": 3, "São Paulo": 3}
SEL_EN = {"Brasil": "Brazil", "Perú": "Peru", "México": "Mexico", "Estados Unidos": "United States"}
CLUB_EN = {"Nacional (Asunción)": "Nacional (Asunción)", "Universidad Católica": "Universidad Católica", "América de Cali": "América de Cali"}


def cuenta(lista):
    d = {}
    for x in lista: d[x] = d.get(x, 0) + 1
    return sorted(d.items(), key=lambda kv: (-kv[1], kv[0]))


def comprobar():
    assert len(COPA_AMERICA) == 48, len(COPA_AMERICA)
    assert dict(cuenta(c for _, _, c, _, _ in COPA_AMERICA)) == OFICIAL_CA
    anos = [a for a, *_ in COPA_AMERICA]
    assert anos == sorted(anos) and len(set(anos)) == len(anos)
    assert len(LIBERTADORES) == 2026 - 1960 + 1 and [a for a, *_ in LIBERTADORES] == list(range(1960, 2027))
    for a, c, s, _ in LIBERTADORES:
        assert c in PAIS_CLUB and s in PAIS_CLUB and c != s, (a, c, s)
    assert dict(cuenta(PAIS_CLUB[c] for _, c, _, _ in LIBERTADORES)) == OFICIAL_LIB_PAIS
    cl = dict(cuenta(c for _, c, _, _ in LIBERTADORES))
    for k, v in OFICIAL_LIB_CLUB.items(): assert cl[k] == v, (k, cl[k], v)
    assert len(cl) == 27
    assert LIB_PENALES <= {a for a, *_ in LIBERTADORES}
    return True


comprobar()
