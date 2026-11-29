#!/usr/bin/env python3
"""Palmarés completos de las cinco grandes ligas (campeón de cada temporada), para los estudios de
tools/curiosidades_ligas.py. El año es el de FINAL de la temporada (1929 = 1928-29).

Contrastado (29-nov-2026) con las listas de campeones de RSSSF (rsssf.org: spanchamp, engchamp, italchamp,
gerchamp, franchamp) y con los recuentos oficiales de LaLiga, Premier League, Lega Serie A, DFL/DFB y LFP
(Real Madrid 36 y Barcelona 29 Ligas; Man United y Liverpool 20, Arsenal 14; Juventus 36, Inter 21, Milan 19;
Bayern 35 títulos alemanes, 34 de ellos en la Bundesliga; PSG 14 y Saint-Étienne 10).
Temporadas sin campeón: None + nota. Tras cada temporada hay que añadir el campeón nuevo (los recuentos de
`comprobar()` fallarán a propósito hasta actualizar también OFICIAL)."""

# ── España · Primera División (LaLiga) ── 1936-37 a 1938-39 sin liga (Guerra Civil)
ESP = [
    (1929, "Barcelona"), (1930, "Athletic Club"), (1931, "Athletic Club"), (1932, "Real Madrid"), (1933, "Real Madrid"),
    (1934, "Athletic Club"), (1935, "Real Betis"), (1936, "Athletic Club"),
    (1940, "Atlético de Madrid"), (1941, "Atlético de Madrid"), (1942, "Valencia"), (1943, "Athletic Club"), (1944, "Valencia"),
    (1945, "Barcelona"), (1946, "Sevilla"), (1947, "Valencia"), (1948, "Barcelona"), (1949, "Barcelona"),
    (1950, "Atlético de Madrid"), (1951, "Atlético de Madrid"), (1952, "Barcelona"), (1953, "Barcelona"), (1954, "Real Madrid"),
    (1955, "Real Madrid"), (1956, "Athletic Club"), (1957, "Real Madrid"), (1958, "Real Madrid"), (1959, "Barcelona"),
    (1960, "Barcelona"), (1961, "Real Madrid"), (1962, "Real Madrid"), (1963, "Real Madrid"), (1964, "Real Madrid"),
    (1965, "Real Madrid"), (1966, "Atlético de Madrid"), (1967, "Real Madrid"), (1968, "Real Madrid"), (1969, "Real Madrid"),
    (1970, "Atlético de Madrid"), (1971, "Valencia"), (1972, "Real Madrid"), (1973, "Atlético de Madrid"), (1974, "Barcelona"),
    (1975, "Real Madrid"), (1976, "Real Madrid"), (1977, "Atlético de Madrid"), (1978, "Real Madrid"), (1979, "Real Madrid"),
    (1980, "Real Madrid"), (1981, "Real Sociedad"), (1982, "Real Sociedad"), (1983, "Athletic Club"), (1984, "Athletic Club"),
    (1985, "Barcelona"), (1986, "Real Madrid"), (1987, "Real Madrid"), (1988, "Real Madrid"), (1989, "Real Madrid"),
    (1990, "Real Madrid"), (1991, "Barcelona"), (1992, "Barcelona"), (1993, "Barcelona"), (1994, "Barcelona"),
    (1995, "Real Madrid"), (1996, "Atlético de Madrid"), (1997, "Real Madrid"), (1998, "Barcelona"), (1999, "Barcelona"),
    (2000, "Deportivo de La Coruña"), (2001, "Real Madrid"), (2002, "Valencia"), (2003, "Real Madrid"), (2004, "Valencia"),
    (2005, "Barcelona"), (2006, "Barcelona"), (2007, "Real Madrid"), (2008, "Real Madrid"), (2009, "Barcelona"),
    (2010, "Barcelona"), (2011, "Barcelona"), (2012, "Real Madrid"), (2013, "Barcelona"), (2014, "Atlético de Madrid"),
    (2015, "Barcelona"), (2016, "Barcelona"), (2017, "Real Madrid"), (2018, "Barcelona"), (2019, "Barcelona"),
    (2020, "Real Madrid"), (2021, "Atlético de Madrid"), (2022, "Real Madrid"), (2023, "Barcelona"), (2024, "Real Madrid"),
    (2025, "Barcelona"), (2026, "Barcelona"),
]
ESP_HUECOS = {1937: "guerra", 1938: "guerra", 1939: "guerra"}

# ── Inglaterra · First Division (1888-1992) y Premier League (desde 1992-93) ──
ENG = [
    (1889, "Preston North End"), (1890, "Preston North End"), (1891, "Everton"), (1892, "Sunderland"), (1893, "Sunderland"),
    (1894, "Aston Villa"), (1895, "Sunderland"), (1896, "Aston Villa"), (1897, "Aston Villa"), (1898, "Sheffield United"),
    (1899, "Aston Villa"), (1900, "Aston Villa"), (1901, "Liverpool"), (1902, "Sunderland"), (1903, "Sheffield Wednesday"),
    (1904, "Sheffield Wednesday"), (1905, "Newcastle United"), (1906, "Liverpool"), (1907, "Newcastle United"), (1908, "Manchester United"),
    (1909, "Newcastle United"), (1910, "Aston Villa"), (1911, "Manchester United"), (1912, "Blackburn Rovers"), (1913, "Sunderland"),
    (1914, "Blackburn Rovers"), (1915, "Everton"),
    (1920, "West Bromwich Albion"), (1921, "Burnley"), (1922, "Liverpool"), (1923, "Liverpool"), (1924, "Huddersfield Town"),
    (1925, "Huddersfield Town"), (1926, "Huddersfield Town"), (1927, "Newcastle United"), (1928, "Everton"), (1929, "Sheffield Wednesday"),
    (1930, "Sheffield Wednesday"), (1931, "Arsenal"), (1932, "Everton"), (1933, "Arsenal"), (1934, "Arsenal"),
    (1935, "Arsenal"), (1936, "Sunderland"), (1937, "Manchester City"), (1938, "Arsenal"), (1939, "Everton"),
    (1947, "Liverpool"), (1948, "Arsenal"), (1949, "Portsmouth"), (1950, "Portsmouth"), (1951, "Tottenham Hotspur"),
    (1952, "Manchester United"), (1953, "Arsenal"), (1954, "Wolverhampton Wanderers"), (1955, "Chelsea"), (1956, "Manchester United"),
    (1957, "Manchester United"), (1958, "Wolverhampton Wanderers"), (1959, "Wolverhampton Wanderers"), (1960, "Burnley"), (1961, "Tottenham Hotspur"),
    (1962, "Ipswich Town"), (1963, "Everton"), (1964, "Liverpool"), (1965, "Manchester United"), (1966, "Liverpool"),
    (1967, "Manchester United"), (1968, "Manchester City"), (1969, "Leeds United"), (1970, "Everton"), (1971, "Arsenal"),
    (1972, "Derby County"), (1973, "Liverpool"), (1974, "Leeds United"), (1975, "Derby County"), (1976, "Liverpool"),
    (1977, "Liverpool"), (1978, "Nottingham Forest"), (1979, "Liverpool"), (1980, "Liverpool"), (1981, "Aston Villa"),
    (1982, "Liverpool"), (1983, "Liverpool"), (1984, "Liverpool"), (1985, "Everton"), (1986, "Liverpool"),
    (1987, "Everton"), (1988, "Liverpool"), (1989, "Arsenal"), (1990, "Liverpool"), (1991, "Arsenal"),
    (1992, "Leeds United"), (1993, "Manchester United"), (1994, "Manchester United"), (1995, "Blackburn Rovers"), (1996, "Manchester United"),
    (1997, "Manchester United"), (1998, "Arsenal"), (1999, "Manchester United"), (2000, "Manchester United"), (2001, "Manchester United"),
    (2002, "Arsenal"), (2003, "Manchester United"), (2004, "Arsenal"), (2005, "Chelsea"), (2006, "Chelsea"),
    (2007, "Manchester United"), (2008, "Manchester United"), (2009, "Manchester United"), (2010, "Chelsea"), (2011, "Manchester United"),
    (2012, "Manchester City"), (2013, "Manchester United"), (2014, "Manchester City"), (2015, "Chelsea"), (2016, "Leicester City"),
    (2017, "Chelsea"), (2018, "Manchester City"), (2019, "Manchester City"), (2020, "Liverpool"), (2021, "Manchester City"),
    (2022, "Manchester City"), (2023, "Manchester City"), (2024, "Manchester City"), (2025, "Liverpool"), (2026, "Arsenal"),
]
ENG_HUECOS = {**{y: "guerra" for y in range(1916, 1920)}, **{y: "guerra" for y in range(1940, 1947)}}

# ── Italia · campeonato italiano (1898) y Serie A de grupo único (desde 1929-30) ──
# 1922: dos campeones reconocidos (Pro Vercelli en la CCI y Novese en la FIGC). 1927 (Torino) y 2005 (Juventus): títulos revocados,
# sin asignar. 2006: revocado a la Juventus y asignado al Inter. 1915: asignado al Genoa en 1921. 1944: título honorífico del Spezia (no cuenta).
ITA = [
    (1898, "Genoa"), (1899, "Genoa"), (1900, "Genoa"), (1901, "Milan"), (1902, "Genoa"), (1903, "Genoa"), (1904, "Genoa"),
    (1905, "Juventus"), (1906, "Milan"), (1907, "Milan"), (1908, "Pro Vercelli"), (1909, "Pro Vercelli"), (1910, "Inter"),
    (1911, "Pro Vercelli"), (1912, "Pro Vercelli"), (1913, "Pro Vercelli"), (1914, "Casale"), (1915, "Genoa"),
    (1920, "Inter"), (1921, "Pro Vercelli"), (1922, "Pro Vercelli"), (1922, "Novese"), (1923, "Genoa"), (1924, "Genoa"),
    (1925, "Bologna"), (1926, "Juventus"), (1928, "Torino"), (1929, "Bologna"),
    (1930, "Inter"), (1931, "Juventus"), (1932, "Juventus"), (1933, "Juventus"), (1934, "Juventus"), (1935, "Juventus"),
    (1936, "Bologna"), (1937, "Bologna"), (1938, "Inter"), (1939, "Bologna"), (1940, "Inter"), (1941, "Bologna"),
    (1942, "Roma"), (1943, "Torino"), (1946, "Torino"), (1947, "Torino"), (1948, "Torino"), (1949, "Torino"),
    (1950, "Juventus"), (1951, "Milan"), (1952, "Juventus"), (1953, "Inter"), (1954, "Inter"), (1955, "Milan"),
    (1956, "Fiorentina"), (1957, "Milan"), (1958, "Juventus"), (1959, "Milan"), (1960, "Juventus"), (1961, "Juventus"),
    (1962, "Milan"), (1963, "Inter"), (1964, "Bologna"), (1965, "Inter"), (1966, "Inter"), (1967, "Juventus"),
    (1968, "Milan"), (1969, "Fiorentina"), (1970, "Cagliari"), (1971, "Inter"), (1972, "Juventus"), (1973, "Juventus"),
    (1974, "Lazio"), (1975, "Juventus"), (1976, "Torino"), (1977, "Juventus"), (1978, "Juventus"), (1979, "Milan"),
    (1980, "Inter"), (1981, "Juventus"), (1982, "Juventus"), (1983, "Roma"), (1984, "Juventus"), (1985, "Hellas Verona"),
    (1986, "Juventus"), (1987, "Napoli"), (1988, "Milan"), (1989, "Inter"), (1990, "Napoli"), (1991, "Sampdoria"),
    (1992, "Milan"), (1993, "Milan"), (1994, "Milan"), (1995, "Juventus"), (1996, "Milan"), (1997, "Juventus"),
    (1998, "Juventus"), (1999, "Milan"), (2000, "Lazio"), (2001, "Roma"), (2002, "Juventus"), (2003, "Juventus"),
    (2004, "Milan"), (2006, "Inter"), (2007, "Inter"), (2008, "Inter"), (2009, "Inter"), (2010, "Inter"),
    (2011, "Milan"), (2012, "Juventus"), (2013, "Juventus"), (2014, "Juventus"), (2015, "Juventus"), (2016, "Juventus"),
    (2017, "Juventus"), (2018, "Juventus"), (2019, "Juventus"), (2020, "Juventus"), (2021, "Inter"), (2022, "Milan"),
    (2023, "Napoli"), (2024, "Inter"), (2025, "Napoli"), (2026, "Inter"),
]
ITA_HUECOS = {1916: "guerra", 1917: "guerra", 1918: "guerra", 1919: "guerra", 1927: "revocado", 1944: "guerra", 1945: "guerra", 2005: "revocado"}

# ── Alemania · campeonato alemán (1903-1963, fase final entre campeones regionales) y Bundesliga (desde 1963-64) ──
# 1904: no se terminó; 1915-1919 y 1945-1947: guerra; 1922: no se adjudicó (el Hamburgo renunció). 1941: Rapid de Viena (Austria anexionada).
ALE = [
    (1903, "VfB Leipzig"), (1905, "Union 92 Berlín"), (1906, "VfB Leipzig"), (1907, "Freiburger FC"), (1908, "Viktoria 89 Berlín"),
    (1909, "Phönix Karlsruhe"), (1910, "Karlsruher FV"), (1911, "Viktoria 89 Berlín"), (1912, "Holstein Kiel"), (1913, "VfB Leipzig"),
    (1914, "SpVgg Fürth"), (1920, "Núremberg"), (1921, "Núremberg"), (1923, "Hamburgo"), (1924, "Núremberg"),
    (1925, "Núremberg"), (1926, "SpVgg Fürth"), (1927, "Núremberg"), (1928, "Hamburgo"), (1929, "SpVgg Fürth"),
    (1930, "Hertha Berlín"), (1931, "Hertha Berlín"), (1932, "Bayern de Múnich"), (1933, "Fortuna Düsseldorf"), (1934, "Schalke 04"),
    (1935, "Schalke 04"), (1936, "Núremberg"), (1937, "Schalke 04"), (1938, "Hannover 96"), (1939, "Schalke 04"),
    (1940, "Schalke 04"), (1941, "Rapid de Viena"), (1942, "Schalke 04"), (1943, "Dresdner SC"), (1944, "Dresdner SC"),
    (1948, "Núremberg"), (1949, "VfR Mannheim"), (1950, "VfB Stuttgart"), (1951, "Kaiserslautern"), (1952, "VfB Stuttgart"),
    (1953, "Kaiserslautern"), (1954, "Hannover 96"), (1955, "Rot-Weiss Essen"), (1956, "Borussia Dortmund"), (1957, "Borussia Dortmund"),
    (1958, "Schalke 04"), (1959, "Eintracht Fráncfort"), (1960, "Hamburgo"), (1961, "Núremberg"), (1962, "Colonia"),
    (1963, "Borussia Dortmund"),
    # Bundesliga
    (1964, "Colonia"), (1965, "Werder Bremen"), (1966, "1860 Múnich"), (1967, "Eintracht Braunschweig"), (1968, "Núremberg"),
    (1969, "Bayern de Múnich"), (1970, "Borussia Mönchengladbach"), (1971, "Borussia Mönchengladbach"), (1972, "Bayern de Múnich"), (1973, "Bayern de Múnich"),
    (1974, "Bayern de Múnich"), (1975, "Borussia Mönchengladbach"), (1976, "Borussia Mönchengladbach"), (1977, "Borussia Mönchengladbach"), (1978, "Colonia"),
    (1979, "Hamburgo"), (1980, "Bayern de Múnich"), (1981, "Bayern de Múnich"), (1982, "Hamburgo"), (1983, "Hamburgo"),
    (1984, "VfB Stuttgart"), (1985, "Bayern de Múnich"), (1986, "Bayern de Múnich"), (1987, "Bayern de Múnich"), (1988, "Werder Bremen"),
    (1989, "Bayern de Múnich"), (1990, "Bayern de Múnich"), (1991, "Kaiserslautern"), (1992, "VfB Stuttgart"), (1993, "Werder Bremen"),
    (1994, "Bayern de Múnich"), (1995, "Borussia Dortmund"), (1996, "Borussia Dortmund"), (1997, "Bayern de Múnich"), (1998, "Kaiserslautern"),
    (1999, "Bayern de Múnich"), (2000, "Bayern de Múnich"), (2001, "Bayern de Múnich"), (2002, "Borussia Dortmund"), (2003, "Bayern de Múnich"),
    (2004, "Werder Bremen"), (2005, "Bayern de Múnich"), (2006, "Bayern de Múnich"), (2007, "VfB Stuttgart"), (2008, "Bayern de Múnich"),
    (2009, "Wolfsburgo"), (2010, "Bayern de Múnich"), (2011, "Borussia Dortmund"), (2012, "Borussia Dortmund"), (2013, "Bayern de Múnich"),
    (2014, "Bayern de Múnich"), (2015, "Bayern de Múnich"), (2016, "Bayern de Múnich"), (2017, "Bayern de Múnich"), (2018, "Bayern de Múnich"),
    (2019, "Bayern de Múnich"), (2020, "Bayern de Múnich"), (2021, "Bayern de Múnich"), (2022, "Bayern de Múnich"), (2023, "Bayern de Múnich"),
    (2024, "Bayer Leverkusen"), (2025, "Bayern de Múnich"), (2026, "Bayern de Múnich"),
]
ALE_HUECOS = {1904: "anulado", **{y: "guerra" for y in range(1915, 1920)}, 1922: "sin adjudicar", 1945: "guerra", 1946: "guerra", 1947: "guerra"}
BUNDESLIGA_DESDE = 1964

# ── Francia · campeonato profesional (Division 1 desde 1932-33; Ligue 1 desde 2002-03) ──
# 1939-40 a 1944-45: campeonatos de guerra no oficiales. 1993: título retirado al Marsella (caso VA-OM) y no adjudicado.
FRA = [
    (1933, "Olympique Lillois"), (1934, "Sète"), (1935, "Sochaux"), (1936, "Racing Club de París"), (1937, "Olympique de Marsella"),
    (1938, "Sochaux"), (1939, "Sète"), (1946, "Lille"), (1947, "Roubaix-Tourcoing"), (1948, "Olympique de Marsella"),
    (1949, "Stade de Reims"), (1950, "Girondins de Burdeos"), (1951, "Niza"), (1952, "Niza"), (1953, "Stade de Reims"),
    (1954, "Lille"), (1955, "Stade de Reims"), (1956, "Niza"), (1957, "Saint-Étienne"), (1958, "Stade de Reims"),
    (1959, "Niza"), (1960, "Stade de Reims"), (1961, "Mónaco"), (1962, "Stade de Reims"), (1963, "Mónaco"),
    (1964, "Saint-Étienne"), (1965, "Nantes"), (1966, "Nantes"), (1967, "Saint-Étienne"), (1968, "Saint-Étienne"),
    (1969, "Saint-Étienne"), (1970, "Saint-Étienne"), (1971, "Olympique de Marsella"), (1972, "Olympique de Marsella"), (1973, "Nantes"),
    (1974, "Saint-Étienne"), (1975, "Saint-Étienne"), (1976, "Saint-Étienne"), (1977, "Nantes"), (1978, "Mónaco"),
    (1979, "Estrasburgo"), (1980, "Nantes"), (1981, "Saint-Étienne"), (1982, "Mónaco"), (1983, "Nantes"),
    (1984, "Girondins de Burdeos"), (1985, "Girondins de Burdeos"), (1986, "París Saint-Germain"), (1987, "Girondins de Burdeos"), (1988, "Mónaco"),
    (1989, "Olympique de Marsella"), (1990, "Olympique de Marsella"), (1991, "Olympique de Marsella"), (1992, "Olympique de Marsella"),
    (1994, "París Saint-Germain"), (1995, "Nantes"), (1996, "Auxerre"), (1997, "Mónaco"), (1998, "Lens"),
    (1999, "Girondins de Burdeos"), (2000, "Mónaco"), (2001, "Nantes"), (2002, "Olympique de Lyon"), (2003, "Olympique de Lyon"),
    (2004, "Olympique de Lyon"), (2005, "Olympique de Lyon"), (2006, "Olympique de Lyon"), (2007, "Olympique de Lyon"), (2008, "Olympique de Lyon"),
    (2009, "Girondins de Burdeos"), (2010, "Olympique de Marsella"), (2011, "Lille"), (2012, "Montpellier"), (2013, "París Saint-Germain"),
    (2014, "París Saint-Germain"), (2015, "París Saint-Germain"), (2016, "París Saint-Germain"), (2017, "Mónaco"), (2018, "París Saint-Germain"),
    (2019, "París Saint-Germain"), (2020, "París Saint-Germain"), (2021, "Lille"), (2022, "París Saint-Germain"), (2023, "París Saint-Germain"),
    (2024, "París Saint-Germain"), (2025, "París Saint-Germain"), (2026, "París Saint-Germain"),
]
FRA_HUECOS = {**{y: "guerra" for y in range(1940, 1946)}, 1993: "revocado"}

# Recuentos oficiales que deben salir de las listas (si no, el generador se detiene)
OFICIAL = {
    "ESP": {"Real Madrid": 36, "Barcelona": 29, "Atlético de Madrid": 11, "Athletic Club": 8, "Valencia": 6, "Real Sociedad": 2,
            "Deportivo de La Coruña": 1, "Sevilla": 1, "Real Betis": 1},
    "ENG": {"Manchester United": 20, "Liverpool": 20, "Arsenal": 14, "Manchester City": 10, "Everton": 9, "Aston Villa": 7,
            "Sunderland": 6, "Chelsea": 6, "Newcastle United": 4, "Sheffield Wednesday": 4, "Leicester City": 1},
    "ITA": {"Juventus": 36, "Inter": 21, "Milan": 19, "Genoa": 9, "Torino": 7, "Bologna": 7, "Pro Vercelli": 7, "Napoli": 4,
            "Roma": 3, "Lazio": 2, "Fiorentina": 2},
    "ALE": {"Bayern de Múnich": 35, "Núremberg": 9, "Borussia Dortmund": 8, "Schalke 04": 7, "Hamburgo": 6, "VfB Stuttgart": 5,
            "Borussia Mönchengladbach": 5, "Werder Bremen": 4, "Kaiserslautern": 4, "Colonia": 3},
    "FRA": {"París Saint-Germain": 14, "Saint-Étienne": 10, "Olympique de Marsella": 9, "Nantes": 8, "Mónaco": 8,
            "Olympique de Lyon": 7, "Girondins de Burdeos": 6, "Stade de Reims": 6, "Niza": 4, "Lille": 4},
}
TEMPORADAS = {"ESP": ESP, "ENG": ENG, "ITA": ITA, "ALE": ALE, "FRA": FRA}
HUECOS = {"ESP": ESP_HUECOS, "ENG": ENG_HUECOS, "ITA": ITA_HUECOS, "ALE": ALE_HUECOS, "FRA": FRA_HUECOS}
INICIO = {"ESP": 1929, "ENG": 1889, "ITA": 1898, "ALE": 1903, "FRA": 1933}
FIN = 2026

def comprobar():
    for k, W in TEMPORADAS.items():
        cuenta = {}
        for y, c in W: cuenta[c] = cuenta.get(c, 0) + 1
        for c, n in OFICIAL[k].items():
            assert cuenta.get(c) == n, (k, c, cuenta.get(c), n)
        años = [y for y, c in W]
        assert años == sorted(años), k
        # cada temporada entre el inicio y el final tiene un campeón o un hueco documentado (Italia 1922: dos campeones)
        for y in range(INICIO[k], FIN + 1):
            n = años.count(y)
            assert (n >= 1) != (y in HUECOS[k]), (k, y)
            assert n <= (2 if (k, y) == ("ITA", 1922) else 1), (k, y)
    assert sum(1 for y, c in ALE if y >= BUNDESLIGA_DESDE and c == "Bayern de Múnich") == 34
    return True

if __name__ == "__main__":
    print("OK" if comprobar() else "error")
    for k, W in TEMPORADAS.items(): print(k, len(W), "títulos,", len({c for y, c in W}), "campeones distintos")

# ── Copa del Rey (Campeonato de España): año de la final de cada edición (la de 2020 se jugó el 3-4-2021) ──
# 1910 y 1913: dos torneos paralelos, dos campeones reconocidos. 1937-1938: sin Copa (guerra). 1902 (Copa de la Coronación, Vizcaya) no es oficial.
# Racing de Irún (1913) es antecesor del Real Unión y el Club Ciclista de San Sebastián (1909) de la Real Sociedad: se cuentan aparte, como hace LaLiga.
# Contrastado con RSSSF (spancuphist) y con el palmarés de LaLiga.com (19-abr-2026) el 29-nov-2026.
CDR = [(1903, "Athletic Club"), (1904, "Athletic Club"), (1905, "Real Madrid"), (1906, "Real Madrid"), (1907, "Real Madrid"), (1908, "Real Madrid"),
       (1909, "Club Ciclista de San Sebastián"), (1910, "Athletic Club"), (1910, "Barcelona"), (1911, "Athletic Club"), (1912, "Barcelona"),
       (1913, "Racing de Irún"), (1913, "Barcelona"), (1914, "Athletic Club"), (1915, "Athletic Club"), (1916, "Athletic Club"), (1917, "Real Madrid"),
       (1918, "Real Unión"), (1919, "Arenas Club"), (1920, "Barcelona"), (1921, "Athletic Club"), (1922, "Barcelona"), (1923, "Athletic Club"),
       (1924, "Real Unión"), (1925, "Barcelona"), (1926, "Barcelona"), (1927, "Real Unión"), (1928, "Barcelona"), (1929, "Espanyol"),
       (1930, "Athletic Club"), (1931, "Athletic Club"), (1932, "Athletic Club"), (1933, "Athletic Club"), (1934, "Real Madrid"), (1935, "Sevilla"),
       (1936, "Real Madrid"), (1939, "Sevilla"), (1940, "Espanyol"), (1941, "Valencia"), (1942, "Barcelona"), (1943, "Athletic Club"),
       (1944, "Athletic Club"), (1945, "Athletic Club"), (1946, "Real Madrid"), (1947, "Real Madrid"), (1948, "Sevilla"), (1949, "Valencia"),
       (1950, "Athletic Club"), (1951, "Barcelona"), (1952, "Barcelona"), (1953, "Barcelona"), (1954, "Valencia"), (1955, "Athletic Club"),
       (1956, "Athletic Club"), (1957, "Barcelona"), (1958, "Athletic Club"), (1959, "Barcelona"), (1960, "Atlético de Madrid"), (1961, "Atlético de Madrid"),
       (1962, "Real Madrid"), (1963, "Barcelona"), (1964, "Real Zaragoza"), (1965, "Atlético de Madrid"), (1966, "Real Zaragoza"), (1967, "Valencia"),
       (1968, "Barcelona"), (1969, "Athletic Club"), (1970, "Real Madrid"), (1971, "Barcelona"), (1972, "Atlético de Madrid"), (1973, "Athletic Club"),
       (1974, "Real Madrid"), (1975, "Real Madrid"), (1976, "Atlético de Madrid"), (1977, "Real Betis"), (1978, "Barcelona"), (1979, "Valencia"),
       (1980, "Real Madrid"), (1981, "Barcelona"), (1982, "Real Madrid"), (1983, "Barcelona"), (1984, "Athletic Club"), (1985, "Atlético de Madrid"),
       (1986, "Real Zaragoza"), (1987, "Real Sociedad"), (1988, "Barcelona"), (1989, "Real Madrid"), (1990, "Barcelona"), (1991, "Atlético de Madrid"),
       (1992, "Atlético de Madrid"), (1993, "Real Madrid"), (1994, "Real Zaragoza"), (1995, "Deportivo de La Coruña"), (1996, "Atlético de Madrid"), (1997, "Barcelona"),
       (1998, "Barcelona"), (1999, "Valencia"), (2000, "Espanyol"), (2001, "Real Zaragoza"), (2002, "Deportivo de La Coruña"), (2003, "Mallorca"),
       (2004, "Real Zaragoza"), (2005, "Real Betis"), (2006, "Espanyol"), (2007, "Sevilla"), (2008, "Valencia"), (2009, "Barcelona"),
       (2010, "Sevilla"), (2011, "Real Madrid"), (2012, "Barcelona"), (2013, "Atlético de Madrid"), (2014, "Real Madrid"), (2015, "Barcelona"),
       (2016, "Barcelona"), (2017, "Barcelona"), (2018, "Barcelona"), (2019, "Valencia"), (2020, "Real Sociedad"), (2021, "Barcelona"),
       (2022, "Real Betis"), (2023, "Real Madrid"), (2024, "Athletic Club"), (2025, "Barcelona"), (2026, "Real Sociedad")]
CDR_OFICIAL = {"Barcelona": 32, "Athletic Club": 24, "Real Madrid": 20, "Atlético de Madrid": 10, "Valencia": 8, "Real Zaragoza": 6, "Sevilla": 5,
               "Espanyol": 4, "Real Sociedad": 3, "Real Betis": 3, "Real Unión": 3, "Deportivo de La Coruña": 2, "Mallorca": 1, "Arenas Club": 1,
               "Club Ciclista de San Sebastián": 1, "Racing de Irún": 1}

def comprobar_cdr():
    c = {}
    for y, x in CDR: c[x] = c.get(x, 0) + 1
    assert c == CDR_OFICIAL, {k: (c.get(k), v) for k, v in CDR_OFICIAL.items() if c.get(k) != v}
    años = [y for y, x in CDR]
    for y in range(1903, FIN + 1):
        assert años.count(y) == (0 if y in (1937, 1938) else 2 if y in (1910, 1913) else 1), y
    return True
