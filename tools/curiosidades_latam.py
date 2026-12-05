#!/usr/bin/env python3
"""Estudios PROPIOS del fútbol sudamericano (es/en): Copa América 1916-2024 y Copa Libertadores 1960-2026.
Todas las cifras se CALCULAN aquí a partir de tools/latam_palmares.py (contrastado con RSSSF y con los recuentos de la CONMEBOL);
lo único escrito a mano es el contexto histórico (hechos estables) y la interpretación.
Orden: curiosidades.py -> ... -> curiosidades_ligas.py -> curiosidades_latam.py -> curiosidades_temas.py -> ... -> seo.py"""
import os, sys, json as _json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import curiosidades as C
import curiosidades_datos as D
from curiosidades import e, cabecera, pie, Idioma
from curiosidades import COPA as COPA_IC
import curiosidades_estadisticas as S
import latam_palmares as P
C.LANGS = ["es", "en"]; LANGS = C.LANGS
P.comprobar()
FECHA = ("Datos revisados el 5 de diciembre de 2026 (Copa América 2024 y final de la Libertadores 2026)",
         "Data reviewed on 5 December 2026 (2024 Copa América and 2026 Libertadores final)")

CA = dict(es="estadisticas-copa-america-campeones-1916-2024", en="copa-america-winners-statistics-1916-2024", col="#0ea5e9", ic=COPA_IC,
    t=("Estadísticas de la Copa América 1916-2024: campeones, podios, rachas y anfitriones", "Copa América statistics 1916–2024: winners, podiums, streaks and hosts"),
    d=("Estudio propio con las 48 Copas América: títulos y podios por selección, quién domina cada década, rachas, sequías, cuánto pesa jugar en casa y tabla filtrable.",
       "Our own study of all 48 Copa América editions: titles and podiums per nation, who dominated each decade, streaks, droughts, how much home advantage matters and a filterable table."))
LIB = dict(es="estadisticas-copa-libertadores-campeones-1960-2026", en="copa-libertadores-winners-statistics-1960-2026", col="#ca8a04", ic=COPA_IC,
    t=("Estadísticas de la Copa Libertadores 1960-2026: campeones, finales, países y rachas", "Copa Libertadores statistics 1960–2026: winners, finals, countries and streaks"),
    d=("Estudio propio con las 67 finales de la Libertadores: títulos por club y por país, finales jugadas y perdidas, la racha brasileña, finales a penales, sequías y tabla filtrable.",
       "Our own study of all 67 Libertadores finals: titles per club and per country, finals played and lost, the Brazilian streak, finals decided on penalties, droughts and a filterable table."))
PAGINAS = [CA, LIB]
for _p in PAGINAS: D.todas_slugs[_p["es"]] = D.todas_slugs[_p["en"]] = (_p["es"], _p["en"])

cuenta = P.cuenta
def num(L, x): return S.num(L, x)
def dec(L, x, d=1): return S.dec(L, x, d)
def pct(L, a, b): return dec(L, 100 * a / b, 0) + " %"
def sel(L, x): return x if L.lang == "es" else P.SEL_EN.get(x, x)
def pa(L, k): return P.PAISES[k][0 if L.lang == "es" else 1]
def ya(L, y):
    """etiqueta del año (las dos Copas de 1959)"""
    if y == 1959.5: return "1959 (Ecuador)"
    if y == 1959: return "1959 (Argentina)"
    return str(int(y))
def junta(L, xs):
    y = " y " if L.lang == "es" else " and "
    return xs[0] if len(xs) == 1 else ", ".join(xs[:-1]) + y + xs[-1]
def dataset_ld(L, titulo, desc, ruta, desde, hasta, variables):
    d = {"@context": "https://schema.org", "@type": "Dataset", "name": titulo, "description": desc,
         "url": "https://tikitexto.com/" + L.prefix + ruta, "inLanguage": L.lang, "isAccessibleForFree": True,
         "temporalCoverage": f"{desde}/{hasta}", "variableMeasured": variables,
         "creator": {"@type": "Organization", "name": "TIKITEXTO", "url": "https://tikitexto.com/"},
         "isBasedOn": ["https://www.rsssf.org/"], "dateModified": "2026-12-05"}
    return '<script type="application/ld+json">' + _json.dumps(d, ensure_ascii=False) + '</script>\n'
def enlaces(L, actual):
    es = L.lang == "es"; xs = []
    for p in PAGINAS:
        if p is actual: continue
        xs.append(f'<a href="{L.url("curiosidades/" + p[L.lang] + "/")}">{e(p["t"][0 if es else 1].split(":")[0])}</a>')
    for sl_es, sl_en, t_es, t_en in TEMAS_ENL:
        xs.append(f'<a href="{L.url("curiosidades/" + (sl_es if es else sl_en) + "/")}">{e(t_es if es else t_en)}</a>')
    return f'<div class="caja"><b>{"Más fútbol de Latinoamérica" if es else "More Latin American football"}:</b> ' + " · ".join(xs) + "</div>\n"
TEMAS_ENL = [("curiosidades-seleccion-argentina", "argentina-national-team-facts", "Selección argentina", "Argentina"),
             ("curiosidades-seleccion-mexico", "mexico-national-team-facts", "Selección mexicana", "Mexico"),
             ("curiosidades-seleccion-uruguay", "uruguay-national-team-facts", "Selección uruguaya", "Uruguay"),
             ("curiosidades-seleccion-chile", "chile-national-team-facts", "Selección chilena", "Chile"),
             ("curiosidades-seleccion-peru", "peru-national-team-facts", "Selección peruana", "Peru"),
             ("curiosidades-seleccion-colombia", "colombia-national-team-facts", "Selección colombiana", "Colombia")]

def cab(L, p, desde, hasta, variables):
    es = L.lang == "es"; i = 0 if es else 1
    ruta = "curiosidades/" + p[L.lang] + "/"
    h = cabecera(L, p["t"][i] + " | TIKITEXTO", p["d"][i], ruta, p["t"][i], p["ic"])
    h = D.alinear(L, h, ruta, p[L.lang], (p["es"], p["en"]))
    h = h.replace(L.ui["checked"], FECHA[i])
    h = h.replace("</head>", dataset_ld(L, p["t"][i], p["d"][i], ruta, desde, hasta, variables) + "</head>", 1)
    return ruta, h + f'<div class="caja">{e(p["d"][i])}</div>\n' + S.SCRIPT

# ================================================================ Copa América
def calc_ca():
    W = P.COPA_AMERICA; r = {"W": W, "n": len(W)}
    r["tit"] = cuenta(c for _, _, c, _, _ in W)
    pod = {}
    for y, s, c, a, b in W:
        for k, x in enumerate((c, a, b)):
            pod.setdefault(x, [0, 0, 0]); pod[x][k] += 1
    r["pod"] = sorted(pod.items(), key=lambda kv: (-kv[1][0], -kv[1][1], -kv[1][2], kv[0]))
    r["conmebol"] = ["Argentina", "Bolivia", "Brasil", "Chile", "Colombia", "Ecuador", "Paraguay", "Perú", "Uruguay", "Venezuela"]
    r["nunca"] = [x for x in r["conmebol"] if x not in dict(r["tit"])]
    r["invitados"] = sorted({x for y, s, c, a, b in W for x in (c, a, b) if x not in r["conmebol"]})
    con = [(y, s, c) for y, s, c, a, b in W if s]
    r["sede_n"] = len(con); r["sede_gana"] = [(y, c) for y, s, c in con if s == c]
    hosts = {}
    for y, s, c in con:
        hosts.setdefault(s, [0, 0]); hosts[s][0] += 1; hosts[s][1] += s == c
    r["hosts"] = sorted(hosts.items(), key=lambda kv: (-kv[1][0], kv[0]))
    r["rachas"] = S.rachas([(y, c) for y, s, c, a, b in W], lambda x: x[1])
    gaps = []
    for x, _ in r["tit"]:
        ys = [y for y, s, c, a, b in W if c == x]
        gaps += [(int(b) - int(a), x, a, b) for a, b in zip(ys, ys[1:])]
    r["gaps"] = sorted(gaps, key=lambda g: (-g[0], g[1]))
    r["actual"] = sorted(((2024 - int(max(y for y, s, c, a, b in W if c == x)), x, max(y for y, s, c, a, b in W if c == x)) for x, _ in r["tit"]), key=lambda g: (-g[0], g[1]))
    return r

def pagina_ca(L):
    es = L.lang == "es"; i = 0 if es else 1; p = CA; r = calc_ca(); W = r["W"]; s = lambda x: sel(L, x)
    ruta, h = cab(L, p, 1916, 2024, ["títulos por selección" if es else "titles per nation", "podios" if es else "podiums", "anfitriones" if es else "hosts"])
    top = r["tit"]; rm = r["rachas"][0]; g = r["gaps"][0]
    ed_sede = r["sede_n"]; gana_sede = len(r["sede_gana"])
    assert top[0] == ("Argentina", 16) and top[1] == ("Uruguay", 15) and len(rm) == 3 and r["nunca"] == ["Ecuador", "Venezuela"]
    h += S.h2("Lo más llamativo en 8 datos" if es else "The key findings in 8 numbers")
    h += S.lista([
        (f"<b>Argentina</b> es la selección con más Copas América ({top[0][1]}), una más que <b>Uruguay</b> ({top[1][1]}); muy lejos queda {s(top[2][0])} ({top[2][1]})." if es else
         f"<b>Argentina</b> have won the most Copa América titles ({top[0][1]}), one more than <b>Uruguay</b> ({top[1][1]}); {s(top[2][0])} are well behind ({top[2][1]})."),
        (f"Solo <b>{len(top)} selecciones</b> la han ganado, y las {len(top)} son sudamericanas. De los diez países de la CONMEBOL, nunca la han ganado {junta(L, [s(x) for x in r['nunca']])}." if es else
         f"Only <b>{len(top)} nations</b> have won it, all {len(top)} South American. Of the ten CONMEBOL members, {junta(L, [s(x) for x in r['nunca']])} have never won it."),
        (f"Argentina y Uruguay suman <b>{top[0][1] + top[1][1]} de las {r['n']}</b> ediciones ({pct(L, top[0][1] + top[1][1], r['n'])})." if es else
         f"Argentina and Uruguay account for <b>{top[0][1] + top[1][1]} of the {r['n']}</b> editions ({pct(L, top[0][1] + top[1][1], r['n'])})."),
        (f"El anfitrión fue campeón <b>{gana_sede} veces en {ed_sede}</b> ediciones con sede fija ({pct(L, gana_sede, ed_sede)}): jugar en casa pesa mucho." if es else
         f"The host won <b>{gana_sede} times in {ed_sede}</b> editions with a fixed host ({pct(L, gana_sede, ed_sede)}): home advantage counts for a lot."),
        (f"La racha más larga es la de <b>Argentina: {len(rm)} Copas seguidas</b> ({', '.join(ya(L, y) for y, x in rm)})." if es else
         f"The longest streak is <b>Argentina's: {len(rm)} titles in a row</b> ({', '.join(ya(L, y) for y, x in rm)})."),
        (f"La espera más larga entre dos títulos es la de <b>{s(g[1])}: {g[0]} años</b> ({ya(L, g[2])} y {ya(L, g[3])})." if es else
         f"The longest wait between two titles is <b>{s(g[1])}'s: {g[0]} years</b> ({ya(L, g[2])} and {ya(L, g[3])})."),
        (f"<b>México</b> es el invitado con mejor historial: dos veces subcampeón (1993 y 2001) y tres veces tercero, sin llegar a ganarla." if es else
         f"<b>Mexico</b> are the most successful guest nation: runners-up twice (1993 and 2001) and third three times, without winning it."),
        (f"Hubo <b>dos Copas en 1959</b> (en Argentina y en Ecuador) y desde 1993 la juegan selecciones invitadas: han subido al podio {junta(L, [s(x) for x in r['invitados']])}." if es else
         f"There were <b>two tournaments in 1959</b> (in Argentina and Ecuador) and since 1993 guest nations have taken part: {junta(L, [s(x) for x in r['invitados']])} have reached the podium."),
    ])
    h += S.h2("La historia de la Copa en tres claves" if es else "The history of the Copa América in three keys")
    h += S.par(*([
        "Es el torneo de selecciones más antiguo del mundo que sigue en marcha: se jugó por primera vez en 1916 en Buenos Aires, para celebrar el centenario de la independencia argentina, y ese mismo año nació la CONMEBOL. Durante décadas se llamó Campeonato Sudamericano de Selecciones; el nombre de Copa América llegó en 1975, cuando además dejó de tener una sede fija y se jugó durante tres ediciones con partidos de ida y vuelta.",
        "Su historia es la de un duelo rioplatense: Uruguay ganó tres de las cuatro primeras y Argentina dominó los años 40, con tres seguidas entre 1945 y 1947. Brasil ganó en casa sus cuatro primeras Copas (1919, 1922, 1949 y 1989) y vivió su gran época entre 1997 y 2007, con cuatro títulos en cinco ediciones. Bolivia (1963) y Colombia (2001) la ganaron como anfitrionas, y Perú se impuso en 1975 tras un desempate ante Colombia en Caracas.",
        "Desde 1993 se invita a selecciones de fuera de Sudamérica, sobre todo de la CONCACAF. En 2016 se jugó la Copa del Centenario en Estados Unidos, con 16 selecciones, y la de 2024 repitió sede y formato. Chile ganó sus dos únicos títulos seguidos (2015 y 2016), los dos ante Argentina en los penales; Argentina se cobró la revancha con las Copas de 2021, en el Maracaná ante Brasil, y de 2024, ante Colombia en la prórroga."] if es else [
        "It is the oldest national-team tournament in the world still being played: it was first held in 1916 in Buenos Aires, to celebrate the centenary of Argentine independence, and CONMEBOL was founded that same year. For decades it was called the South American Championship; the name Copa América arrived in 1975, when it also dropped a fixed host and was played for three editions with home-and-away matches.",
        "Its history is a River Plate rivalry: Uruguay won three of the first four and Argentina dominated the 1940s, with three in a row between 1945 and 1947. Brazil won their first four titles at home (1919, 1922, 1949 and 1989) and enjoyed their best spell between 1997 and 2007, with four titles in five editions. Bolivia (1963) and Colombia (2001) won it as hosts, and Peru triumphed in 1975 after a play-off against Colombia in Caracas.",
        "Since 1993 nations from outside South America have been invited, mostly from CONCACAF. In 2016 the Centenary edition was held in the United States with 16 teams, and the 2024 edition repeated the host and format. Chile won their only two titles back to back (2015 and 2016), both against Argentina on penalties; Argentina got their revenge with the 2021 title, at the Maracanã against Brazil, and the 2024 one, against Colombia in extra time."]))
    h += S.h2(f"Títulos por selección ({r['n']} ediciones)" if es else f"Titles per nation ({r['n']} editions)")
    h += S.barras("Copas América por selección" if es else "Copa América titles per nation", [(s(x), t) for x, t in top], color=p["col"])
    h += S.h2("El medallero: campeones, subcampeones y terceros" if es else "The medal table: winners, runners-up and third places")
    h += C.tabla(("Selección", "Títulos", "Subcampeón", "Tercero", "Podios") if es else ("Nation", "Titles", "Runner-up", "Third", "Podiums"),
                 [(s(x), a, b, c, a + b + c) for x, (a, b, c) in r["pod"]])
    pod = dict(r["pod"]); mp = max(r["pod"], key=lambda kv: sum(kv[1]))
    h += S.par((f"{s(mp[0])} es la selección con más podios ({sum(mp[1])}). Brasil acumula {pod['Brasil'][1]} subcampeonatos y Chile fue segundo cuatro veces (1955, 1956, 1979 y 1987) antes de ganar sus dos títulos. Entre los invitados, además de México, Honduras fue tercera en 2001 en su única participación." if es else
                f"{s(mp[0])} have the most podiums ({sum(mp[1])}). Brazil have {pod['Brasil'][1]} runner-up finishes and Chile finished second four times (1955, 1956, 1979 and 1987) before winning their two titles. Among the guests, besides Mexico, Honduras finished third in 2001 in their only appearance."))
    assert pod["Chile"][1] == 4 and pod["México"] == [0, 2, 3] and pod["Honduras"] == [0, 0, 1]
    decs = sorted({int(y) // 10 * 10 for y, *_ in W})
    h += S.h2("Década a década" if es else "Decade by decade")
    h += C.tabla(("Década", "Ediciones", "Campeones", "Selección con más títulos") if es else ("Decade", "Editions", "Winners", "Most titles"),
                 [(f"{d}s" if not es else f"{d}-{(d + 9) % 100:02d}", sum(1 for y, *_ in W if int(y) // 10 * 10 == d),
                   ", ".join(s(c) for y, _, c, _, _ in W if int(y) // 10 * 10 == d),
                   ", ".join(f"{s(x)} ({t})" for x, t in cuenta(c for y, _, c, _, _ in W if int(y) // 10 * 10 == d)[:1])) for d in decs])
    h += S.par(("En los años 50 se jugaron seis ediciones (siete contando las dos de 1959); en cambio, entre 1967 y 1975 pasaron ocho años sin Copa, el parón más largo de su historia." if es else
                "Six editions were played in the 1950s (seven counting the two of 1959); by contrast, eight years went by without a tournament between 1967 and 1975, the longest gap in its history."))
    h += S.h2("¿Cuánto pesa jugar en casa?" if es else "How much does home advantage matter?")
    h += C.tabla(("País anfitrión", "Veces sede", "Campeón en casa") if es else ("Host country", "Times host", "Won at home"), [(s(x), a, b) for x, (a, b) in r["hosts"]])
    hs = dict(r["hosts"])
    assert hs["Uruguay"] == [7, 7] and hs["Chile"] == [7, 1] and hs["Ecuador"] == [3, 0] and hs["Argentina"] == [9, 6] and hs["Perú"] == [6, 1]
    h += S.par(("Uruguay ganó las siete Copas que organizó. En el otro extremo, Chile fue sede siete veces y solo ganó una (2015), Perú ganó una de las seis que organizó (1939) y Ecuador, sede en 1947, 1959 y 1993, nunca la ha ganado. Bolivia (1963) y Colombia (2001) consiguieron en casa su único título." if es else
                "Uruguay won all seven tournaments they hosted. At the other extreme, Chile hosted seven times and won only once (2015), Peru won one of the six they hosted (1939) and Ecuador, hosts in 1947, 1959 and 1993, have never won it. Bolivia (1963) and Colombia (2001) won their only title at home."))
    h += S.h2("Rachas y sequías" if es else "Streaks and droughts")
    h += C.tabla(("Selección", "Títulos seguidos", "Ediciones") if es else ("Nation", "Titles in a row", "Editions"),
                 [(s(x[0][1]), len(x), ", ".join(ya(L, y) for y, z in x)) for x in r["rachas"] if len(x) >= 2])
    h += C.tabla(("Selección", "Entre los títulos de", "Años de espera") if es else ("Nation", "Between the titles of", "Years waited"),
                 [(s(x), f"{ya(L, a)} y {ya(L, b)}" if es else f"{ya(L, a)} and {ya(L, b)}", gg) for gg, x, a, b in r["gaps"][:8]])
    assert (28, "Argentina", 1993, 2021) in r["gaps"] and (32, "Argentina", 1959, 1991) in r["gaps"]
    h += S.par((f"Argentina pasó 28 años sin ganarla entre 1993 y 2021, y ya había esperado 32 entre 1959 y 1991. Hoy, la selección campeona que más tiempo lleva sin ganarla es {s(r['actual'][0][1])}: su único título es de {ya(L, r['actual'][0][2])}, hace {r['actual'][0][0]} años." if es else
                f"Argentina went 28 years without winning it between 1993 and 2021, and had already waited 32 between 1959 and 1991. Today, the former champion waiting longest is {s(r['actual'][0][1])}: their only title came in {ya(L, r['actual'][0][2])}, {r['actual'][0][0]} years ago."))
    assert r["actual"][0][1] == "Bolivia"
    h += enlaces(L, p)
    h += S.h2(f"Las {r['n']} ediciones en una tabla filtrable" if es else f"All {r['n']} editions in a filterable table")
    h += S.tabla_f(("Año", "Sede", "Campeón", "Subcampeón", "Tercero") if es else ("Year", "Host", "Winner", "Runner-up", "Third"),
                   [(ya(L, y), s(sd) if sd else ("Sin sede fija" if es else "No fixed host"), s(c), s(a), s(b)) for y, sd, c, a, b in reversed(W)],
                   "Escribe una selección o un año para filtrar; pulsa una cabecera para ordenar." if es else "Type a nation or a year to filter; click a header to sort.")
    h += S.h2("Cómo hemos hecho este estudio" if es else "How we made this study")
    h += S.par(("Las cifras las calcula un programa a partir de la lista de campeón, subcampeón y tercero de cada edición, contrastada con RSSSF y con el palmarés oficial de la CONMEBOL, que reconoce como Copa América las ediciones «extra» de 1935, 1941, 1945, 1946, 1956 y la segunda de 1959. En 1975, 1979 y 1983 no hubo sede fija y no cuentan en el análisis de anfitriones. En las ediciones jugadas como liguilla, el «subcampeón» es el segundo clasificado." if es else
                "The figures are computed by a program from the list of winner, runner-up and third place of each edition, checked against RSSSF and CONMEBOL's official roll of honour, which recognises the 'extra' tournaments of 1935, 1941, 1945, 1946, 1956 and the second one of 1959 as Copa América editions. In 1975, 1979 and 1983 there was no fixed host and those editions are left out of the host analysis. In editions played as a round robin, the 'runner-up' is the team that finished second."))
    h += C.faq(L, [
        ("¿Qué selección tiene más Copas América?", "Which nation has won the most Copa América titles?", f"Argentina, con {top[0][1]}; le siguen Uruguay ({top[1][1]}) y Brasil ({top[2][1]}).", f"Argentina, with {top[0][1]}; then Uruguay ({top[1][1]}) and Brazil ({top[2][1]})."),
        ("¿Quién ganó la última Copa América?", "Who won the latest Copa América?", "Argentina ganó la de 2024 en Estados Unidos: venció 1-0 a Colombia en la final, con un gol de Lautaro Martínez en la prórroga.", "Argentina won the 2024 edition in the United States, beating Colombia 1-0 in the final with an extra-time goal by Lautaro Martínez."),
        ("¿Qué países de Sudamérica no han ganado nunca la Copa América?", "Which South American countries have never won the Copa América?", "Ecuador y Venezuela.", "Ecuador and Venezuela."),
        ("¿Cuántas Copas América ha ganado Perú?", "How many Copa América titles have Peru won?", "Dos: 1939, como anfitrión, y 1975. También fue subcampeón en 2019.", "Two: 1939, as hosts, and 1975. They were also runners-up in 2019."),
        ("¿Ha ganado México la Copa América?", "Have Mexico ever won the Copa América?", "No. Participó como invitado desde 1993 y fue subcampeón en 1993 y 2001 y tercero en 1997, 1999 y 2007.", "No. They took part as guests from 1993 and were runners-up in 1993 and 2001 and third in 1997, 1999 and 2007.")])
    src = '<a href="https://www.conmebol.com/" rel="noopener" target="_blank">CONMEBOL</a> · <a href="https://rsssf.org/tabless/sachamp.html" rel="noopener" target="_blank">RSSSF</a>'
    h += f'<p class="fecha">{"Fuentes" if es else "Sources"}: {src}. {e(FECHA[i])}.</p>\n'
    return ruta, h + pie(L)

# ================================================================ Copa Libertadores
def calc_lib():
    W = P.LIBERTADORES; r = {"W": W, "n": len(W)}
    r["tit"] = cuenta(c for _, c, _, _ in W)
    fin = {}
    for y, c, s, _ in W:
        for k, x in enumerate((c, s)):
            fin.setdefault(x, [0, 0]); fin[x][k] += 1
    r["fin"] = sorted(fin.items(), key=lambda kv: (-kv[1][0], -sum(kv[1]), kv[0]))
    r["pais"] = cuenta(P.PAIS_CLUB[c] for _, c, _, _ in W)
    fp = {}
    for y, c, s, _ in W:
        for k, x in enumerate((c, s)):
            q = P.PAIS_CLUB[x]; fp.setdefault(q, [0, 0]); fp[q][k] += 1
    r["fpais"] = sorted(fp.items(), key=lambda kv: (-kv[1][0], -kv[1][1], kv[0]))
    r["rachas_c"] = S.rachas([(y, c) for y, c, s, _ in W], lambda x: x[1])
    r["rachas_p"] = S.rachas([(y, P.PAIS_CLUB[c]) for y, c, s, _ in W], lambda x: x[1])
    r["mismo"] = [(y, c, s) for y, c, s, _ in W if P.PAIS_CLUB[c] == P.PAIS_CLUB[s]]
    gaps = []
    for x, _ in r["tit"]:
        ys = [y for y, c, s, _ in W if c == x]
        gaps += [(b - a, x, a, b) for a, b in zip(ys, ys[1:])]
    r["gaps"] = sorted(gaps, key=lambda g: (-g[0], g[1]))
    primera = {}
    for y, c, s, _ in W: primera.setdefault(P.PAIS_CLUB[c], (y, c))
    r["primera"] = sorted(primera.items(), key=lambda kv: kv[1][0])
    r["sin_titulo"] = sorted({P.PAIS_CLUB[s] for _, _, s, _ in W} - {P.PAIS_CLUB[c] for _, c, _, _ in W})
    r["perdedores"] = sorted(((v[1], x) for x, v in fin.items() if v[0] == 0), key=lambda t: (-t[0], t[1]))
    return r

def pagina_lib(L):
    es = L.lang == "es"; i = 0 if es else 1; p = LIB; r = calc_lib(); W = r["W"]; pais = lambda k: pa(L, k)
    ruta, h = cab(L, p, 1960, 2026, ["títulos por club" if es else "titles per club", "títulos por país" if es else "titles per country", "finales" if es else "finals"])
    top = r["tit"]; rc = r["rachas_c"][0]; rp = r["rachas_p"][0]; fin = dict(r["fin"]); g = r["gaps"][0]
    pais_t = dict(r["pais"]); pen = len(P.LIB_PENALES)
    assert top[0] == ("Independiente", 7) and len(rc) == 4 and rp[0][1] == "BR" and len(rp) == 8 and rp[-1][0] == 2026
    assert set(r["sin_titulo"]) == {"MX", "PE"}
    mas_fin = max(r["fin"], key=lambda kv: sum(kv[1]))
    h += S.h2("Lo más llamativo en 8 datos" if es else "The key findings in 8 numbers")
    h += S.lista([
        (f"<b>Independiente</b>, el «Rey de Copas», sigue siendo el club con más Libertadores ({top[0][1]}); le siguen Boca Juniors ({top[1][1]}) y Peñarol ({top[2][1]})." if es else
         f"<b>Independiente</b>, the 'King of Cups', are still the club with most Libertadores titles ({top[0][1]}); then Boca Juniors ({top[1][1]}) and Peñarol ({top[2][1]})."),
        (f"<b>Brasil ({pais_t['BR']}) ya supera a Argentina ({pais_t['AR']})</b> en títulos por país: los clubes brasileños han ganado las {len(rp)} últimas ediciones ({rp[0][0]}-{rp[-1][0]})." if es else
         f"<b>Brazil ({pais_t['BR']}) have now overtaken Argentina ({pais_t['AR']})</b> in titles per country: Brazilian clubs have won the last {len(rp)} editions ({rp[0][0]}–{rp[-1][0]})."),
        (f"<b>{len(top)} clubes distintos</b> de {len(r['pais'])} países la han ganado; {junta(L, [pais(k) for k in r['sin_titulo']])} han jugado finales pero no tienen ningún título." if es else
         f"<b>{len(top)} different clubs</b> from {len(r['pais'])} countries have won it; {junta(L, [pais(k) for k in r['sin_titulo']])} have reached finals without winning the title."),
        (f"La racha más larga de un club es la de <b>Independiente: {len(rc)} seguidas</b> ({rc[0][0]}-{rc[-1][0]})." if es else
         f"The longest club streak is <b>Independiente's: {len(rc)} in a row</b> ({rc[0][0]}–{rc[-1][0]})."),
        (f"{mas_fin[0]} es el club con más finales: <b>{sum(mas_fin[1])}</b> ({mas_fin[1][0]} ganadas y {mas_fin[1][1]} perdidas)." if es else
         f"{mas_fin[0]} have played the most finals: <b>{sum(mas_fin[1])}</b> ({mas_fin[1][0]} won and {mas_fin[1][1]} lost)."),
        (f"<b>{pen} finales</b> se decidieron en los penales, la última en {max(P.LIB_PENALES)}." if es else f"<b>{pen} finals</b> were decided on penalties, the last in {max(P.LIB_PENALES)}."),
        (f"<b>{len(r['mismo'])} finales</b> enfrentaron a dos clubes del mismo país; desde 2019, cinco de las ocho finales han sido entre brasileños." if es else
         f"<b>{len(r['mismo'])} finals</b> pitted two clubs from the same country against each other; since 2019, five of the eight finals have been all-Brazilian."),
        (f"La espera más larga entre dos títulos es la {'del ' if es else ''}<b>{g[1]}: {g[0]} años</b> ({g[2]} y {g[3]})." if es else
         f"The longest wait between two titles is <b>{g[1]}'s: {g[0]} years</b> ({g[2]} and {g[3]})."),
    ])
    assert sum(1 for y, c, s in r["mismo"] if y >= 2019 and P.PAIS_CLUB[c] == "BR") == 5
    h += S.h2("La historia de la Libertadores en tres claves" if es else "The history of the Libertadores in three keys")
    h += S.par(*([
        "La Copa de Campeones de América nació en 1960 con siete clubes campeones de su país. Peñarol ganó las dos primeras ediciones con Alberto Spencer, que sigue siendo el máximo goleador de la historia del torneo, y el Santos de Pelé se llevó las de 1962 y 1963. El nombre de Libertadores, en homenaje a los próceres de la independencia, se adoptó en 1965.",
        "Los años 60 y 70 fueron argentinos: Independiente ganó cuatro seguidas entre 1972 y 1975, Estudiantes tres entre 1968 y 1970 y Boca Juniors dos en 1977 y 1978. Después la copa se repartió como nunca: Olimpia dio a Paraguay su primer título en 1979, Atlético Nacional a Colombia en 1989 y Colo-Colo a Chile en 1991. Ecuador estrenó su palmarés con la LDU Quito en 2008, y el Once Caldas colombiano dio la gran sorpresa de 2004.",
        "Los clubes mexicanos jugaron la Libertadores entre 1998 y 2016 y llegaron a tres finales (Cruz Azul en 2001, Guadalajara en 2010 y Tigres en 2015). Desde 2019 la final es a partido único: aquel año, en Lima, el Flamengo remontó a River Plate con dos goles de Gabriel Barbosa en los últimos minutos. Un año antes, la final de vuelta entre River y Boca se trasladó al Santiago Bernabéu de Madrid después del ataque al autobús de Boca, la única final de la historia jugada fuera de América."] if es else [
        "The Copa de Campeones de América was born in 1960 with seven national champions. Peñarol won the first two editions with Alberto Spencer, who is still the tournament's all-time top scorer, and Pelé's Santos took the 1962 and 1963 titles. The name Libertadores, honouring the heroes of independence, was adopted in 1965.",
        "The 1960s and 1970s belonged to Argentina: Independiente won four in a row between 1972 and 1975, Estudiantes three between 1968 and 1970 and Boca Juniors two in 1977 and 1978. Then the title was shared out as never before: Olimpia gave Paraguay their first title in 1979, Atlético Nacional did the same for Colombia in 1989 and Colo-Colo for Chile in 1991. Ecuador opened their account with LDU Quito in 2008, and Colombia's Once Caldas were the great surprise of 2004.",
        "Mexican clubs played in the Libertadores between 1998 and 2016 and reached three finals (Cruz Azul in 2001, Guadalajara in 2010 and Tigres in 2015). Since 2019 the final has been a single match: that year, in Lima, Flamengo came from behind against River Plate with two late goals by Gabriel Barbosa. A year earlier, the second leg of the River–Boca final was moved to Madrid's Santiago Bernabéu after the attack on Boca's bus, the only final ever played outside the Americas."]))
    h += S.h2(f"Títulos por club ({r['n']} ediciones)" if es else f"Titles per club ({r['n']} editions)")
    h += S.barras("Libertadores por club" if es else "Libertadores titles per club", [(x, t) for x, t in top], color=p["col"])
    h += C.tabla(("Club", "País", "Títulos", "Finales perdidas", "Finales jugadas") if es else ("Club", "Country", "Titles", "Finals lost", "Finals played"),
                 [(x, pais(P.PAIS_CLUB[x]), a, b, a + b) for x, (a, b) in r["fin"]])
    pf = r["perdedores"][0]
    h += S.par((f"El club con más finales perdidas sin ningún título es el {pf[1]} ({pf[0]}: 1985, 1986, 1987 y 1996). Boca Juniors es el club que más finales ha perdido entre los campeones ({fin['Boca Juniors'][1]})." if es else
                f"The club with the most lost finals and no title is {pf[1]} ({pf[0]}: 1985, 1986, 1987 and 1996). Among the winners, Boca Juniors have lost the most finals ({fin['Boca Juniors'][1]})."))
    assert pf[1] == "América de Cali" and pf[0] == 4
    h += S.h2("Títulos por país" if es else "Titles per country")
    h += S.barras("Libertadores por país" if es else "Libertadores titles per country", [(pais(k), t) for k, t in r["pais"]], color="#16a34a")
    h += C.tabla(("País", "Títulos", "Subcampeonatos", "Clubes campeones", "Primer título") if es else ("Country", "Titles", "Runner-up finishes", "Winning clubs", "First title"),
                 [(pais(k), a, b, len({c for _, c, _, _ in W if P.PAIS_CLUB[c] == k}), (f"{dict(r['primera'])[k][0]} ({dict(r['primera'])[k][1]})" if k in dict(r["primera"]) else "—")) for k, (a, b) in r["fpais"]])
    h += S.par(("Perú tiene dos subcampeonatos (Universitario en 1972 y Sporting Cristal en 1997) y México, tres; Bolivia y Venezuela no han llegado nunca a una final." if es else
                "Peru have two runner-up finishes (Universitario in 1972 and Sporting Cristal in 1997) and Mexico three; Bolivia and Venezuela have never reached a final."))
    decs = sorted({y // 10 * 10 for y, *_ in W})
    h += S.h2("Década a década: de la hegemonía argentina a la brasileña" if es else "Decade by decade: from Argentine to Brazilian dominance")
    h += C.tabla(("Década", "Argentina", "Brasil", "Uruguay", "Otros", "Club con más títulos") if es else ("Decade", "Argentina", "Brazil", "Uruguay", "Others", "Most titles"),
                 [((f"{d}-{(d + 9) % 100:02d}" if es else f"{d}s"),
                   sum(1 for y, c, _, _ in W if y // 10 * 10 == d and P.PAIS_CLUB[c] == "AR"),
                   sum(1 for y, c, _, _ in W if y // 10 * 10 == d and P.PAIS_CLUB[c] == "BR"),
                   sum(1 for y, c, _, _ in W if y // 10 * 10 == d and P.PAIS_CLUB[c] == "UY"),
                   sum(1 for y, c, _, _ in W if y // 10 * 10 == d and P.PAIS_CLUB[c] not in ("AR", "BR", "UY")),
                   ", ".join(f"{x} ({t})" for x, t in cuenta(c for y, c, _, _ in W if y // 10 * 10 == d)[:1])) for d in decs])
    ar70 = sum(1 for y, c, _, _ in W if 1970 <= y < 1980 and P.PAIS_CLUB[c] == "AR"); br20 = sum(1 for y, c, _, _ in W if y >= 2020 and P.PAIS_CLUB[c] == "BR")
    h += S.par((f"En los años 70 los clubes argentinos ganaron {ar70} de las 10 ediciones; en los 2020, los brasileños llevan {br20} de {sum(1 for y, *_ in W if y >= 2020)}. Es el dominio más fuerte de un país desde los primeros años del torneo." if es else
                f"In the 1970s Argentine clubs won {ar70} of the 10 editions; in the 2020s Brazilian clubs have won {br20} of {sum(1 for y, *_ in W if y >= 2020)}. It is the strongest dominance by one country since the tournament's early years."))
    h += S.h2("Rachas y sequías" if es else "Streaks and droughts")
    h += C.tabla(("Club", "Títulos seguidos", "Años") if es else ("Club", "Titles in a row", "Years"), [(x[0][1], len(x), f"{x[0][0]} - {x[-1][0]}") for x in r["rachas_c"] if len(x) >= 2])
    h += C.tabla(("País", "Títulos seguidos", "Años") if es else ("Country", "Titles in a row", "Years"), [(pais(x[0][1]), len(x), f"{x[0][0]} - {x[-1][0]}") for x in r["rachas_p"] if len(x) >= 4])
    h += C.tabla(("Club", "Entre los títulos de", "Años de espera") if es else ("Club", "Between the titles of", "Years waited"),
                 [(x, f"{a} y {b}" if es else f"{a} and {b}", gg) for gg, x, a, b in r["gaps"][:8]])
    h += S.h2("Finales a penales y finales entre clubes del mismo país" if es else "Finals on penalties and all-national finals")
    h += C.tabla(("Año", "Campeón", "Subcampeón") if es else ("Year", "Winner", "Runner-up"), [(y, c, s) for y, c, s, _ in W if y in P.LIB_PENALES])
    h += C.tabla(("Año", "Final", "País") if es else ("Year", "Final", "Country"), [(y, f"{c} - {s}", pais(P.PAIS_CLUB[c])) for y, c, s in r["mismo"]])
    h += enlaces(L, p)
    h += S.h2(f"Las {r['n']} finales en una tabla filtrable" if es else f"All {r['n']} finals in a filterable table")
    cc = {}; filas = []
    for y, c, s, sede in W:
        cc[c] = cc.get(c, 0) + 1
        filas.append((y, c, pais(P.PAIS_CLUB[c]), s, cc[c], sede or ("Ida y vuelta" if es else "Two legs"), ("Sí" if es else "Yes") if y in P.LIB_PENALES else ""))
    h += S.tabla_f(("Año", "Campeón", "País", "Subcampeón", "Título nº", "Final única o desempate", "Penales") if es else ("Year", "Winner", "Country", "Runner-up", "Title no.", "Single final or play-off", "Penalties"),
                   list(reversed(filas)), "Escribe un club, un país o un año para filtrar; pulsa una cabecera para ordenar." if es else "Type a club, a country or a year to filter; click a header to sort.")
    h += S.h2("Cómo hemos hecho este estudio" if es else "How we made this study")
    h += S.par(("Las cifras las calcula un programa a partir de la lista de campeón y subcampeón de cada edición, contrastada con RSSSF y con los recuentos oficiales de la CONMEBOL. Hasta 2018 la final se jugaba a ida y vuelta, con un partido de desempate en campo neutral si hacía falta (en la tabla aparece la ciudad del desempate); desde 2019 es un partido único en sede fijada de antemano. «Penales» marca las finales que se decidieron en la tanda." if es else
                "The figures are computed by a program from the list of winners and runners-up of each edition, checked against RSSSF and CONMEBOL's official counts. Until 2018 the final was played over two legs, with a play-off at a neutral venue if needed (the table shows the play-off city); since 2019 it has been a single match at a pre-set venue. 'Penalties' marks the finals decided by a shoot-out."))
    h += C.faq(L, [
        ("¿Qué club tiene más Copas Libertadores?", "Which club has won the most Copa Libertadores titles?", f"Independiente, con {top[0][1]}; le siguen Boca Juniors ({top[1][1]}) y Peñarol ({top[2][1]}).", f"Independiente, with {top[0][1]}; then Boca Juniors ({top[1][1]}) and Peñarol ({top[2][1]})."),
        ("¿Qué país tiene más Libertadores?", "Which country has won the most Libertadores titles?", f"Brasil, con {pais_t['BR']}, por delante de Argentina ({pais_t['AR']}) y Uruguay ({pais_t['UY']}).", f"Brazil, with {pais_t['BR']}, ahead of Argentina ({pais_t['AR']}) and Uruguay ({pais_t['UY']})."),
        ("¿Quién ganó la Libertadores 2026?", "Who won the 2026 Libertadores?", "El Palmeiras, que venció 1-0 al Estudiantes en la final de Montevideo. Fue su cuarto título.", "Palmeiras, who beat Estudiantes 1-0 in the final in Montevideo. It was their fourth title."),
        ("¿Algún club mexicano ha ganado la Libertadores?", "Has a Mexican club ever won the Libertadores?", "No. Cruz Azul (2001), Guadalajara (2010) y Tigres (2015) llegaron a la final y la perdieron.", "No. Cruz Azul (2001), Guadalajara (2010) and Tigres (2015) reached the final and lost it."),
        ("¿Algún club peruano ha ganado la Libertadores?", "Has a Peruvian club ever won the Libertadores?", "No. Universitario (1972) y Sporting Cristal (1997) fueron subcampeones.", "No. Universitario (1972) and Sporting Cristal (1997) were runners-up.")])
    src = '<a href="https://www.conmebol.com/libertadores/" rel="noopener" target="_blank">CONMEBOL Libertadores</a> · <a href="https://rsssf.org/sacups/copalib.html" rel="noopener" target="_blank">RSSSF</a>'
    h += f'<p class="fecha">{"Fuentes" if es else "Sources"}: {src}. {e(FECHA[i])}.</p>\n'
    return ruta, h + pie(L)

def resumen(L):
    """datos para las tarjetas del índice de curiosidades"""
    es = L.lang == "es"; a = calc_ca(); b = calc_lib()
    return [(CA, ("%d ediciones · %d campeones · máximo: Argentina (%d)" if es else "%d editions · %d winners · leader: Argentina (%d)") % (a["n"], len(a["tit"]), a["tit"][0][1])),
            (LIB, ("%d finales · %d campeones · máximo: Independiente (%d)" if es else "%d finals · %d winners · leader: Independiente (%d)") % (b["n"], len(b["tit"]), b["tit"][0][1]))]

if __name__ == "__main__":
    out = []
    for lg in LANGS:
        L = Idioma(lg)
        for ruta, cont in (pagina_ca(L), pagina_lib(L)):
            cont = C.con_huecos(L, cont)
            d = os.path.join(C.RAIZ, L.prefix + ruta); os.makedirs(d, exist_ok=True)
            open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(cont)
            out.append(L.prefix + ruta)
    print(len(out), "páginas"); print("\n".join(out))
