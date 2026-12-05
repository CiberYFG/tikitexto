# -*- coding: utf-8 -*-
"""Ajusta títulos y descripciones demasiado largos de las páginas del sitemap (solo etiquetas <title>, og/twitter y meta description).
No toca el h1, el texto de la página ni el JSON-LD.
Reglas: título ≤ 62 caracteres con la marca « | TIKITEXTO »; si no cabe se quita la marca; si aun así pasa de 65 se corta antes de «: » o «? »
(solo si queda ≥ 25 caracteres). Descripción ≤ 155: se corta en el último punto, dos puntos o coma antes del límite (o en una palabra).
CAMBIOS: títulos/descripciones escritos a mano para páginas con muchas impresiones y pocos clics (ruta → (título, descripción)).
Orden: … → csp.py → titulos.py → lastmod.py → buscador.py (idempotente; regenerar.sh ya lo hace)."""
import html, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MARCA = " | TIKITEXTO"
MAX_T, LIM_T, MAX_D = 62, 65, 155

CAMBIOS = {
    "curiosidades/estadisticas-copa-del-rey-campeones-1903-2026/": ("Campeones de la Copa del Rey 1903-2026: palmarés y datos", "Todos los campeones de la Copa: Barcelona 32, Athletic 24, Real Madrid 20, Atlético 10. Rachas, sequías, dobletes con la Liga y cada edición."),
    "en/curiosidades/copa-del-rey-winners-statistics-1903-2026/": ("Copa del Rey winners 1903–2026: every champion and statistics", "Every Copa del Rey winner: Barcelona 32, Athletic 24, Real Madrid 20, Atlético 10. Streaks, droughts, league-and-cup doubles and every edition."),
    # Latinoamérica (5-dic-2026): las cifras de las descripciones son fijas, revisarlas tras cada Copa América y cada final de la Libertadores
    "curiosidades/estadisticas-copa-america-campeones-1916-2024/": ("Campeones de la Copa América 1916-2024: palmarés y datos", "Todos los campeones de la Copa América: Argentina 16, Uruguay 15, Brasil 9. Podios, anfitriones, rachas, sequías y las 48 ediciones."),
    "en/curiosidades/copa-america-winners-statistics-1916-2024/": ("Copa América winners 1916–2024: every champion and statistics", "Every Copa América winner: Argentina 16, Uruguay 15, Brazil 9. Podiums, hosts, streaks, droughts and all 48 editions."),
    "curiosidades/estadisticas-copa-libertadores-campeones-1960-2026/": ("Campeones de la Copa Libertadores 1960-2026: palmarés y datos", "Todos los campeones de la Libertadores: Independiente 7, Boca 6, Peñarol 5. Títulos por país (Brasil 26, Argentina 25), finales y rachas."),
    "en/curiosidades/copa-libertadores-winners-statistics-1960-2026/": ("Copa Libertadores winners 1960–2026: every champion and statistics", "Every Libertadores winner: Independiente 7, Boca 6, Peñarol 5. Titles by country (Brazil 26, Argentina 25), finals and streaks."),
    # páginas en primera página de Google sin clics (29-nov-2026): título que responde a la búsqueda
    "articulos/trofeos-mas-importantes-del-futbol/": ("¿Cuál es el trofeo más importante del fútbol? Ranking", "El trofeo más importante es la Copa del Mundo; entre clubes, la Champions League, y el premio individual, el Balón de Oro. El orden de prestigio y por qué."),
    "peques/chistes-de-futbol/": ("40 chistes de fútbol para niños, cortos y limpios", "Chistes cortos de fútbol para niños: de pregunta y respuesta y de conversación, sobre porteros, delanteros y árbitros. Para reír en casa o en el recreo."),
    "peques/adivinanzas-de-futbol/": ("24 adivinanzas de fútbol para niños, con respuesta", "Adivinanzas de fútbol para niños con la respuesta escondida: el balón, el portero, la red, el árbitro… ¿Cuántas aciertas sin mirar? Para jugar en familia."),
    "curiosidades/mas-partidos-con-la-seleccion/": ("¿Qué jugador tiene más partidos con su selección?", "Cristiano Ronaldo, con 234 partidos con Portugal, lidera el ranking de internacionalidades; le siguen Messi y Modrić (208). La lista completa, con fuentes."),
    "articulos/como-es-un-estadio-de-futbol-por-dentro-partes-y-funcionamiento/": ("Partes de un estadio de fútbol y cómo funciona por dentro", "Las partes de un estadio de fútbol: terreno de juego, vestuarios, banquillos, gradas, palcos, iluminación, accesos y seguridad. Cómo funciona un día de partido."),
    "articulos/quien-es-quien-en-un-partido-arbitros-y-senales/": ("Árbitro, asistentes, cuarto árbitro y VAR: quién es quién", "Qué hace cada miembro del equipo arbitral: el árbitro, los asistentes de banda, el cuarto árbitro y el VAR, y qué significan sus señales durante el partido."),
    "articulos/origenes-del-futbol-moderno-de-1863-a-hoy/": ("¿Cuándo y dónde se inventó el fútbol? Orígenes (1863)", "El fútbol moderno nació en Inglaterra el 26 de octubre de 1863, con la Football Association. Quién lo inventó, sus primeras reglas, la FIFA y el primer Mundial."),
    # estudios de las grandes ligas (29-nov-2026; revisar cifras tras cada temporada)
    "curiosidades/estadisticas-laliga-campeones-1929-2026/": ("Campeones de LaLiga 1929-2026: palmarés y estadísticas", "Todos los campeones de Liga: Real Madrid 36, Barcelona 29, Atlético 11. Títulos por club y década, rachas, sequías y quién ganó cada temporada."),
    "en/curiosidades/la-liga-champions-statistics-1929-2026/": ("LaLiga winners 1929–2026: every champion and statistics", "Every Spanish league champion: Real Madrid 36, Barcelona 29, Atlético 11. Titles by club and decade, streaks, droughts and each season's winner."),
    "curiosidades/estadisticas-campeones-liga-inglesa-premier-league-1889-2026/": ("Campeones de la liga inglesa y la Premier League 1889-2026", "Todos los campeones de Inglaterra desde 1888-89: Manchester United y Liverpool 20, Arsenal 14, City 10. Rachas, sequías y cada temporada."),
    "en/curiosidades/english-league-champions-premier-league-statistics-1889-2026/": ("English league champions 1889–2026, Premier League included", "Every English champion since 1888–89: Manchester United and Liverpool 20, Arsenal 14, City 10. Streaks, droughts and every season's winner."),
    "curiosidades/estadisticas-serie-a-scudetti-1898-2026/": ("Campeones de la Serie A 1898-2026: todos los scudetti", "Todos los campeones de Italia: Juventus 36, Inter 21, Milan 19. Títulos revocados, rachas como los 9 de la Juve, décadas y cada temporada."),
    "en/curiosidades/serie-a-scudetto-winners-statistics-1898-2026/": ("Serie A winners 1898–2026: every scudetto and statistics", "Every Italian champion: Juventus 36, Inter 21, Milan 19. Revoked titles, streaks such as Juve's nine, decades and every season's winner."),
    "curiosidades/estadisticas-bundesliga-campeones-1964-2026/": ("Campeones de la Bundesliga 1964-2026 y de Alemania desde 1903", "Todos los campeones: Bayern 34 Bundesligas (35 títulos alemanes), Gladbach y Dortmund 5. La racha de 11, quién le ganó y cada temporada."),
    "en/curiosidades/bundesliga-champions-statistics-1964-2026/": ("Bundesliga winners 1964–2026 and German champions since 1903", "Every champion: Bayern 34 Bundesliga titles (35 German titles), Gladbach and Dortmund 5. The run of 11, who beat them and every season."),
    "curiosidades/estadisticas-ligue-1-campeones-1933-2026/": ("Campeones de la Ligue 1 1933-2026: palmarés y estadísticas", "Todos los campeones de Francia: PSG 14, Saint-Étienne 10, Marsella 9. El título retirado de 1993, los 7 del Lyon y cada temporada."),
    "en/curiosidades/ligue-1-champions-statistics-1933-2026/": ("Ligue 1 winners 1933–2026: every champion and statistics", "Every French champion: PSG 14, Saint-Étienne 10, Marseille 9. The stripped 1993 title, Lyon's seven in a row and every season's winner."),
    "curiosidades/que-liga-es-mas-competida-comparativa-grandes-ligas/": ("¿Qué liga es más competida? Comparativa de las 5 grandes", "LaLiga, Premier, Serie A, Bundesliga y Ligue 1 comparadas con sus palmarés completos: campeones distintos, peso del dominador y rachas."),
    "en/curiosidades/most-competitive-league-big-five-comparison/": ("Which league is the most competitive? The big five compared", "LaLiga, Premier League, Serie A, Bundesliga and Ligue 1 compared with their full rolls of honour: different champions, the leader's share and streaks."),
    "curiosidades/ligas/": ("Fundación de las ligas de fútbol: años y primeros campeones", "Cuándo y cómo nacieron 13 ligas: Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Eredivisie, Brasileirão, MLS y más. Años y primeros campeones."),
    "curiosidades/trofeos/": ("Historia de los trofeos de fútbol más importantes", "Cómo nacieron la FA Cup, la Copa del Rey, la Copa del Mundo, la Champions League y el Balón de Oro, entre otros trofeos de nueve países."),
    "en/curiosidades/ballon-dor-winners/": ("Ballon d'Or winners: who has won the most? Full list", "Who has won the most Ballon d'Or awards? Messi 8, Cristiano Ronaldo 5. Full list of winners, top countries and the latest winner, Harry Kane (2026)."),
    "articulos/paises-con-mas-balones-de-oro/": ("¿Qué países tienen más Balones de Oro? Ranking completo", "Qué países han ganado más Balones de Oro: Argentina y Francia (8), Portugal, Alemania y Países Bajos (7), Inglaterra (6). Ranking con sus jugadores."),
    "articulos/champions-europa-league-conference-league-diferencias/": ("Champions, Europa League y Conference League: diferencias", "Las tres competiciones de clubes de la UEFA explicadas: quién juega cada una, cómo se clasifican los equipos y en qué se diferencian."),
}


def corta_titulo(t):
    if not t.endswith(MARCA) or len(t) <= MAX_T: return t
    base = t[:-len(MARCA)]
    if len(base) <= LIM_T: return base
    m = re.search(r"^(.{25,}?)(?:: |\? |: ¿)", base)
    if m:
        cab = m.group(1) + ("?" if base[len(m.group(1)):len(m.group(1)) + 1] == "?" else "")
        if len(cab) <= LIM_T: return cab
    return base  # sin marca; el título largo se deja tal cual (no se mutila)


def corta_desc(d):
    if len(d) <= 158: return d
    c = d[:MAX_D + 1]
    for sep in (". ", ": ", ", "):
        i = c.rfind(sep)
        if i >= 90: return c[:i].rstrip(" ,:;") + ("." if sep != ". " else ".")
    i = c.rfind(" ")
    return c[:i].rstrip(" ,:;.") + "…"


def sust(txt, patron, nuevo):
    return re.sub(patron, lambda m: m.group(1) + html.escape(nuevo, quote=True).replace("&#x27;", "'") + m.group(3), txt, count=1, flags=re.S)


def main(ver=False):
    sm = open(os.path.join(RAIZ, "sitemap.xml"), encoding="utf-8").read()
    n = 0
    for loc in re.findall(r"<loc>https://tikitexto.com/([^<]*)</loc>", sm):
        if loc == "" or loc.rstrip("/") in ("en", "pt", "fr", "it", "de"): continue
        p = os.path.join(RAIZ, loc + "index.html" if loc.endswith("/") else loc)
        if not os.path.exists(p): continue
        t = open(p, encoding="utf-8").read(); o = t
        mt = re.search(r"(<title>)(.*?)(</title>)", t, re.S); md = re.search(r'(<meta name="description" content=")(.*?)(">)', t, re.S)
        if not mt or not md: continue
        tit, des = html.unescape(mt.group(2)), html.unescape(md.group(2))
        if loc in CAMBIOS:
            tit, des = CAMBIOS[loc]
            if len(tit + MARCA) <= MAX_T + 3: tit += MARCA
        else:
            tit, des = corta_titulo(tit), corta_desc(des)
        t = sust(t, r"(<title>)(.*?)(</title>)", tit)
        t = sust(t, r'(<meta name="description" content=")(.*?)(">)', des)
        t = sust(t, r'(<meta property="og:title" content=")(.*?)(">)', tit)
        t = sust(t, r'(<meta property="og:description" content=")(.*?)(">)', des)
        t = sust(t, r'(<meta name="twitter:title" content=")(.*?)(">)', tit)
        t = sust(t, r'(<meta name="twitter:description" content=")(.*?)(">)', des)
        if t != o:
            n += 1
            if not ver: open(p, "w", encoding="utf-8").write(t)
    print("titulos: %d páginas ajustadas" % n)


if __name__ == "__main__":
    main("--check" in sys.argv)
