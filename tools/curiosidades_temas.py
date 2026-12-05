#!/usr/bin/env python3
"""Curiosidades por tema (clubes, competiciones, jugadores): 16 páginas es/en + índice «más curiosidades».
Orden: curiosidades.py -> curiosidades_datos.py -> curiosidades_historia.py -> curiosidades_temas.py -> seo.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import curiosidades as C
import curiosidades_datos as D
from curiosidades import e, cabecera, pie, entrada, Idioma, COPA, BALON, LIGA
import temas_data as T
C.LANGS = ["es", "en"]
LANGS = C.LANGS
ICONOS = {"COPA": COPA, "BALON": BALON, "LIGA": LIGA}
INTERNAS = {"PICHICHI": ("pichichi-historia", "pichichi-trophy-history"), "BALON": ("balon-de-oro-ganadores", "ballon-dor-winners"),
            "SELEC": ("maximos-goleadores-selecciones", "international-top-scorers"), "CHAMP": ("maximos-goleadores-champions", "champions-league-top-scorers")}
FECHA = ("Datos a 2 de noviembre de 2026", "Data as of 2 November 2026")
HUB = ("curiosidades-por-temas", "football-trivia-by-topic")
HUB_T = ("Curiosidades del fútbol por equipos, competiciones y jugadores", "Football curiosities by club, competition and player")
HUB_D = ("Datos curiosos del Real Madrid, Barça, Bayern, Juventus, Milan, Brasil, Messi, Cristiano, Champions, Mundial, Premier League, LaLiga, Eurocopa y más, con fuentes.",
         "Curiosities about Real Madrid, Barça, Bayern, Juventus, Milan, Brazil, Messi, Cristiano, the Champions League, the World Cup, the Premier League, La Liga, the Euros and more, with sources.")
for t in T.TEMAS: D.todas_slugs[t["es"]] = D.todas_slugs[t["en"]] = (t["es"], t["en"])
D.todas_slugs[HUB[0]] = D.todas_slugs[HUB[1]] = HUB

FAQ_TEMAS = {
 "curiosidades-messi": [
  ("¿Cuántos Balones de Oro tiene Messi?", "How many Ballons d'Or does Messi have?", "Ocho: 2009, 2010, 2011, 2012, 2015, 2019, 2021 y 2023. Es el jugador con más premios.", "Eight: 2009, 2010, 2011, 2012, 2015, 2019, 2021 and 2023. He is the most decorated player."),
  ("¿Cuándo ganó Messi el Mundial?", "When did Messi win the World Cup?", "En 2022, en Catar. Argentina empató 3-3 con Francia en la final y ganó 4-2 en los penaltis.", "In 2022, in Qatar. Argentina drew 3-3 with France in the final and won 4-2 on penalties."),
  ("¿Cuántos goles ha marcado Messi con Argentina?", "How many goals has Messi scored for Argentina?", "126 goles en 208 partidos, el segundo mejor registro de la historia de las selecciones. Se despidió de Argentina en octubre de 2026.", "126 goals in 208 games, the second-best record in international football. He said goodbye to Argentina in October 2026."),
  ("¿Cuántos Pichichis ha ganado Messi?", "How many Pichichi awards has Messi won?", "Ocho, más que ningún otro jugador. Cinco de ellos fueron seguidos, de 2016-17 a 2020-21.", "Eight, more than anyone else. Five were in a row, from 2016–17 to 2020–21."),
  ("¿Cuál es el dato más curioso de Messi?", "What is the most curious fact about Messi?", "Que su fichaje por el Barcelona, a los 13 años, se cerró según la historia con un compromiso escrito en una servilleta de papel en el año 2000.", "That, according to the story, his move to Barcelona at 13 was sealed with a commitment written on a paper napkin in 2000.")],
 "curiosidades-cristiano-ronaldo": [
  ("¿Cuántos Balones de Oro tiene Cristiano Ronaldo?", "How many Ballons d'Or does Cristiano Ronaldo have?", "Cinco: 2008, 2013, 2014, 2016 y 2017.", "Five: 2008, 2013, 2014, 2016 and 2017."),
  ("¿Cuántos goles ha marcado Cristiano con Portugal?", "How many goals has Cristiano scored for Portugal?", "146 goles en 234 partidos, el máximo goleador y el jugador con más partidos de la historia de las selecciones. Se retiró de Portugal en noviembre de 2026.", "146 goals in 234 games, the all-time top scorer and most-capped player in international football. He retired from Portugal in November 2026."),
  ("¿Cuántas Champions League ha ganado Cristiano Ronaldo?", "How many Champions Leagues has Cristiano Ronaldo won?", "Cinco: una con el Manchester United (2008) y cuatro con el Real Madrid (2014, 2016, 2017 y 2018).", "Five: one with Manchester United (2008) and four with Real Madrid (2014, 2016, 2017 and 2018)."),
  ("¿Cuántos goles marcó Cristiano en el Real Madrid?", "How many goals did Cristiano score for Real Madrid?", "450 goles en 438 partidos entre 2009 y 2018. Es el máximo goleador de la historia del club.", "450 goals in 438 games between 2009 and 2018. He is the club's all-time top scorer.")],
 "curiosidades-real-madrid": [
  ("¿Cuántas Copas de Europa tiene el Real Madrid?", "How many European Cups does Real Madrid have?", "15, la última en 2024. Es el club con más títulos de la Copa de Europa y la Champions League.", "15, the latest in 2024. It is the club with the most European Cup and Champions League titles."),
  ("¿Cuántas Ligas ha ganado el Real Madrid?", "How many league titles has Real Madrid won?", "36 campeonatos de Liga, más que ningún otro club.", "36 league titles, more than any other club."),
  ("¿Cuándo se fundó el Real Madrid y por qué se llama «Real»?", "When was Real Madrid founded and why is it called «Real»?", "Se fundó en 1902 como Madrid Football Club. En 1920, el rey Alfonso XIII le concedió el título de «Real».", "It was founded in 1902 as Madrid Football Club. In 1920, King Alfonso XIII granted it the title «Real»."),
  ("¿Qué es la Décima del Real Madrid?", "What is Real Madrid's «Décima»?", "Su décima Copa de Europa, ganada en 2014 en Lisboa por 4-1 en la prórroga, con un gol de Sergio Ramos en el minuto 93 para empatar.", "Its tenth European Cup, won in Lisbon in 2014 by 4-1 after extra time, with Sergio Ramos equalising in the 93rd minute.")],
 "curiosidades-barcelona": [
  ("¿Cuándo se fundó el FC Barcelona?", "When was FC Barcelona founded?", "El 29 de noviembre de 1899, por iniciativa del suizo Joan Gamper.", "On 29 November 1899, on the initiative of the Swiss Joan Gamper."),
  ("¿Cuántas Champions tiene el Barcelona?", "How many Champions Leagues does Barcelona have?", "Cinco: 1992, 2006, 2009, 2011 y 2015.", "Five: 1992, 2006, 2009, 2011 and 2015."),
  ("¿Qué fue el sextete del Barça en 2009?", "What was Barça's sextuple in 2009?", "En 2009, con Guardiola, ganó los seis títulos en juego: Liga, Copa, Champions, Supercopa de España, Supercopa de Europa y Mundial de Clubes.", "In 2009, under Guardiola, it won all six titles available: league, cup, Champions League, Spanish Super Cup, UEFA Super Cup and Club World Cup.")],
 "curiosidades-balon-de-oro": [
  ("¿Quién ha ganado más Balones de Oro?", "Who has won the most Ballons d'Or?", "Lionel Messi, con ocho. Cristiano Ronaldo tiene cinco.", "Lionel Messi, with eight. Cristiano Ronaldo has five."),
  ("¿Qué portero ha ganado el Balón de Oro?", "Which goalkeeper has won the Ballon d'Or?", "Solo Lev Yashin, en 1963. Es el único guardameta que lo ha conseguido.", "Only Lev Yashin, in 1963. He is the only goalkeeper to have won it."),
  ("¿Quién ganó el Balón de Oro 2026?", "Who won the 2026 Ballon d'Or?", "Harry Kane, el primer inglés en ganarlo desde Michael Owen en 2001.", "Harry Kane, the first English winner since Michael Owen in 2001."),
  ("¿Quién fue el primer no europeo en ganar el Balón de Oro?", "Who was the first non-European to win the Ballon d'Or?", "El liberiano George Weah, en 1995, el año en que se abrió el premio a jugadores de todo el mundo.", "Liberia's George Weah, in 1995, the year the award was opened to players from all over the world.")],
 "curiosidades-champions-league": [
  ("¿Quién ha ganado más Champions League?", "Who has won the most Champions Leagues?", "El Real Madrid, con 15 Copas de Europa y Champions League.", "Real Madrid, with 15 European Cups and Champions Leagues."),
  ("¿Qué entrenador ha ganado más Champions?", "Which manager has won the most Champions Leagues?", "Carlo Ancelotti, con cinco: dos con el Milan y tres con el Real Madrid.", "Carlo Ancelotti, with five: two with Milan and three with Real Madrid."),
  ("¿Quién es el máximo goleador de la Champions?", "Who is the Champions League's top scorer?", "Cristiano Ronaldo, con 140 goles.", "Cristiano Ronaldo, with 140 goals."),
  ("¿Cuál es la mayor goleada en una final?", "What is the biggest win in a final?", "El 5-0 del París Saint-Germain al Inter en la final de 2025, en Múnich.", "Paris Saint-Germain's 5-0 win over Inter in the 2025 final, in Munich.")],
 "curiosidades-mundial-futbol": [
  ("¿Qué selección ha ganado más Mundiales?", "Which team has won the most World Cups?", "Brasil, con cinco. Alemania e Italia tienen cuatro cada una.", "Brazil, with five. Germany and Italy have four each."),
  ("¿Cuántas selecciones juegan el Mundial?", "How many teams play in the World Cup?", "48 desde 2026. Fueron 13 en 1930, 24 de 1982 a 1994 y 32 de 1998 a 2022.", "48 since 2026. There were 13 in 1930, 24 from 1982 to 1994 and 32 from 1998 to 2022."),
  ("¿Quién ha marcado más goles en un Mundial?", "Who has scored the most goals in one World Cup?", "Just Fontaine, con 13 goles en 1958.", "Just Fontaine, with 13 goals in 1958.")],
 "curiosidades-laliga": [
  ("¿Qué clubes han ganado LaLiga?", "Which clubs have won La Liga?", "Solo nueve: Real Madrid (36), Barcelona (29), Atlético de Madrid (11), Athletic Club (8), Valencia (6), Real Sociedad (2), y Deportivo, Sevilla y Betis (1 cada uno).", "Only nine: Real Madrid (36), Barcelona (29), Atlético de Madrid (11), Athletic Club (8), Valencia (6), Real Sociedad (2), and Deportivo, Sevilla and Betis (1 each)."),
  ("¿Quién fue el máximo goleador de LaLiga 2025-26?", "Who was La Liga's top scorer in 2025–26?", "Kylian Mbappé, con 25 goles.", "Kylian Mbappé, with 25 goals.")],
 "curiosidades-premier-league": [
  ("¿Quién ganó la Premier League 2025-26?", "Who won the 2025–26 Premier League?", "El Arsenal, el 19 de mayo de 2026, 22 años después de su título anterior.", "Arsenal, on 19 May 2026, 22 years after their previous title."),
  ("¿Quiénes fueron los Invencibles?", "Who were the Invincibles?", "El Arsenal de Arsène Wenger, que ganó la Premier de 2003-04 sin perder ningún partido de los 38.", "Arsène Wenger's Arsenal, who won the 2003–04 Premier League without losing any of their 38 games."),
  ("¿Quién es el máximo goleador de la Premier League?", "Who is the Premier League's all-time top scorer?", "Alan Shearer, con 260 goles.", "Alan Shearer, with 260 goals.")],
}
FAQ_TEMAS.update(T.FAQ_NUEVOS)
FAQ_TEMAS.update(T.FAQ_LATAM)

CLUBES_EU = {"curiosidades-real-madrid": "Real Madrid", "curiosidades-barcelona": "Barcelona", "curiosidades-manchester-united": "Manchester United",
             "curiosidades-liverpool": "Liverpool", "curiosidades-bayern-munich": "Bayern de Múnich", "curiosidades-juventus": "Juventus", "curiosidades-ac-milan": "Milan"}
NOM_EN = {"Bayern de Múnich": "Bayern Munich", "Milan": "AC Milan"}

def _pl(n, uno, varios): return uno if n == 1 else varios

LIGA_CLUB = {"curiosidades-real-madrid": ("ESP", "Real Madrid"), "curiosidades-barcelona": ("ESP", "Barcelona"), "curiosidades-manchester-united": ("ENG", "Manchester United"),
             "curiosidades-liverpool": ("ENG", "Liverpool"), "curiosidades-bayern-munich": ("ALE", "Bayern de Múnich"), "curiosidades-juventus": ("ITA", "Juventus"), "curiosidades-ac-milan": ("ITA", "Milan")}
LIGA_TEMA = {"curiosidades-laliga": "ESP", "curiosidades-premier-league": "ENG"}

def bloque_liga(L, t):
    """Títulos de liga del club calculados con tools/ligas_palmares.py + enlace al estudio de su liga (29-nov-2026)."""
    import ligas_palmares as P, curiosidades_ligas as G, curiosidades_estadisticas as S
    es = L.lang == "es"; slug = t["es"]; i = 0 if es else 1
    if slug in LIGA_TEMA:
        k = LIGA_TEMA[slug]; p = G.LIGAS[k]; r = G.calc(k); top = r["tit"]
        url = L.url("curiosidades/" + p[L.lang] + "/")
        txt = (f"Hemos calculado todo el palmarés: {r['n']} temporadas con campeón, {r['distintos']} campeones distintos y {G.cl(L, top[0][0])} al frente con {top[0][1]} títulos. Rachas, sequías y quién ganó cada temporada en el estudio completo." if es else
               f"We have computed the whole roll of honour: {r['n']} seasons with a champion, {r['distintos']} different champions and {G.cl(L, top[0][0])} on top with {top[0][1]} titles. Streaks, droughts and every season's winner in the full study.")
        return f'<div class="caja">📊 {e(txt)} <a href="{url}">{e(p["t"][i].split(":")[0])} →</a></div>\n'
    if slug not in LIGA_CLUB: return ""
    k, club = LIGA_CLUB[slug]; p = G.LIGAS[k]
    W = P.TEMPORADAS[k]; ys = [y for y, c in W if c == club]
    bl = [y for y in ys if y >= P.BUNDESLIGA_DESDE] if k == "ALE" else ys
    rs = [x for x in S.rachas(W if k != "ALE" else [w for w in W if w[0] >= P.BUNDESLIGA_DESDE], lambda x: x[1]) if x[0][1] == club]
    rmax = max(rs, key=len) if rs else None
    tabla = G.cuenta(G.serie(k)); mio = dict(tabla)[club]
    pos = 1 + sum(1 for c, n_ in tabla if n_ > mio); empat = [c for c, n_ in tabla if n_ == mio and c != club]
    nom = G.cl(L, club); liga = p["nom"][i]; n = len(bl)
    dec = {}
    for y in bl: dec[y // 10 * 10] = dec.get(y // 10 * 10, 0) + 1
    mejor = max(dec.items(), key=lambda kv: (kv[1], kv[0]))
    url = L.url("curiosidades/" + p[L.lang] + "/")
    if es:
        h = f"<h2>{e(nom)} en {e(liga)}: sus títulos, temporada a temporada</h2>\n"
        q = (f"{G.el(nom, True)} ha ganado {liga} {n} {_pl(n, 'vez', 'veces')} ({(f'comparte con {G.el(G.cl(L, empat[0]))} el récord de títulos' if empat else 'es el club con más títulos') if pos == 1 else (f'es el {pos}.º club con más títulos' + (f', empatado con {G.el(G.cl(L, empat[0]))}' if empat else ''))}): el primero en {G.temp(bl[0])} y el último, por ahora, en {G.temp(bl[-1])}. "
             f"Su mejor década fue la de {mejor[0]} ({mejor[0]}-{(mejor[0] + 9) % 100:02d}), con {mejor[1]} {_pl(mejor[1], 'título', 'títulos')}" + (f", y su racha más larga, {len(rmax)} seguidos ({G.temp(rmax[0][0])} a {G.temp(rmax[-1][0])})." if rmax and len(rmax) >= 2 else "."))
        if k == "ALE": q += " A esos títulos de la Bundesliga se suma el campeonato alemán de 1932: 35 en total."
    else:
        h = f"<h2>{e(nom)} in {e(liga)}: their titles, season by season</h2>\n"
        q = (f"{nom} have won {liga} {n} {_pl(n, 'time', 'times')} ({(f'level with {G.cl(L, empat[0])} for the most titles' if empat else 'the most of any club') if pos == 1 else (f'the {pos}th most of any club' if pos > 3 else ['', '', 'the second most of any club', 'the third most of any club'][pos]) + (f', level with {G.cl(L, empat[0])}' if empat else '')}): the first in {G.temp(bl[0])} and the latest, so far, in {G.temp(bl[-1])}. "
             f"Their best decade was the {mejor[0]}s, with {mejor[1]} {_pl(mejor[1], 'title', 'titles')}" + (f", and their longest run was {len(rmax)} in a row ({G.temp(rmax[0][0])} to {G.temp(rmax[-1][0])})." if rmax and len(rmax) >= 2 else "."))
        if k == "ALE": q += " Add the 1932 German championship to those Bundesliga titles: 35 in all."
    h += f"<p>{e(q)}</p>\n"
    h += '<p class="indice">' + "".join(f'<a href="{url}">{G.temp(y)}</a>' for y in bl) + "</p>\n"
    h += f'<p>📊 <a href="{url}">{e(p["t"][i])}</a></p>\n'
    if k == "ESP":
        cdr = [y for y, c in P.CDR if c == club]; ucp = L.url("curiosidades/" + G.COPA[L.lang] + "/")
        q2 = (f"En la Copa del Rey suma {len(cdr)} títulos, el primero en {cdr[0]} y el último en {cdr[-1]}." if es else f"In the Copa del Rey they have {len(cdr)} titles, the first in {cdr[0]} and the latest in {cdr[-1]}.")
        h += f'<p>{e(q2)} 🏆 <a href="{ucp}">{e(G.COPA["t"][i].split(":")[0])}</a></p>\n'
    return h

def bloque_calculado(L, t):
    """Sección con datos calculados desde las listas del propio sitio (campeones de la Copa de Europa / finales de la Eurocopa)."""
    es = L.lang == "es"; slug = t["es"]; h = ""
    if slug in CLUBES_EU:
        club = CLUBES_EU[slug]; nom = club if es else NOM_EN.get(club, club)
        ys = [y for y, c in C.CHAMPIONS if c == club]; n = len(ys)
        gaps = [(b - a, a, b) for a, b in zip(ys, ys[1:])]
        dec = {}
        for y in ys: dec[y // 10 * 10] = dec.get(y // 10 * 10, 0) + 1
        dtxt = ", ".join(f"{d}s: {v}" for d, v in sorted(dec.items()))
        if es:
            h += f"<h2>{e(nom)} en la Copa de Europa, año a año</h2>\n"
            p = f"{nom} ha ganado la Copa de Europa y la Champions League {n} {_pl(n, 'vez', 'veces')}: la primera en {ys[0]} y la última, de momento, en {ys[-1]}. "
            if gaps:
                g1 = max(gaps); g2 = min(gaps)
                p += f"El mayor intervalo entre dos títulos fue de {g1[0]} años ({g1[1]}-{g1[2]}) y el más corto, de {g2[0]} {_pl(g2[0], 'año', 'años')} ({g2[1]}-{g2[2]}). "
            p += f"Por décadas: {dtxt}. Cálculo propio a partir de la lista de campeones de la UEFA ({C.CHAMPIONS[0][0]}-{C.CHAMPIONS[-1][0]})."
        else:
            h += f"<h2>{e(nom)} in the European Cup, year by year</h2>\n"
            p = f"{nom} has won the European Cup and Champions League {n} {_pl(n, 'time', 'times')}: the first in {ys[0]} and the latest, so far, in {ys[-1]}. "
            if gaps:
                g1 = max(gaps); g2 = min(gaps)
                p += f"The longest gap between two titles was {g1[0]} years ({g1[1]}–{g1[2]}) and the shortest, {g2[0]} {_pl(g2[0], 'year', 'years')} ({g2[1]}–{g2[2]}). "
            p += f"By decade: {dtxt}. Our own calculation from UEFA's list of champions ({C.CHAMPIONS[0][0]}–{C.CHAMPIONS[-1][0]})."
        h += f"<p>{e(p)}</p>\n"
        if n >= 2:
            fil = "".join(f"<tr><td>{i + 1}</td><td>{y}</td><td>{'—' if i == 0 else y - ys[i - 1]}</td></tr>" for i, y in enumerate(ys))
            cab = ("Título", "Año de la final", "Años desde el anterior") if es else ("Title", "Year of the final", "Years since the previous one")
            h += f"<table><thead><tr><th>{cab[0]}</th><th>{cab[1]}</th><th>{cab[2]}</th></tr></thead><tbody>{fil}</tbody></table>\n"
    elif slug == "curiosidades-eurocopa":
        import curiosidades_estadisticas as S
        h += f"<h2>{'Todas las finales de la Eurocopa' if es else 'Every European Championship final'}</h2>\n"
        h += f"<p>{e('Año, sede, campeón, subcampeón y resultado de las 17 ediciones disputadas entre 1960 y 2024, según UEFA.com.' if es else 'Year, host, champion, runner-up and score of the 17 editions played between 1960 and 2024, according to UEFA.com.')}</p>\n"
        cab = ("Año", "Sede", "Campeón", "Subcampeón", "Resultado") if es else ("Year", "Host", "Champion", "Runner-up", "Score")
        fil = "".join(f"<tr><td>{x[0]}</td><td>{e(S.seu(L, x[1]))}</td><td>{e(S.seu(L, x[2]))}</td><td>{e(S.seu(L, x[3]))}</td><td>{e(S.celda_eu(L, x[4]))}</td></tr>" for x in S.EURO)
        h += "<table><thead><tr>" + "".join(f"<th>{c}</th>" for c in cab) + f"</tr></thead><tbody>{fil}</tbody></table>\n"
    return h

SEL_LATAM = {"curiosidades-seleccion-argentina": ("Argentina", "AR"), "curiosidades-seleccion-mexico": ("México", "MX"), "curiosidades-seleccion-uruguay": ("Uruguay", "UY"),
             "curiosidades-seleccion-chile": ("Chile", "CL"), "curiosidades-seleccion-peru": ("Perú", "PE"), "curiosidades-seleccion-colombia": ("Colombia", "CO"),
             "curiosidades-seleccion-brasil": ("Brasil", "BR")}
def bloque_latam(L, t):
    """historial calculado en la Copa América y títulos de los clubes del país en la Libertadores (tools/latam_palmares.py)"""
    if t["es"] not in SEL_LATAM: return ""
    import latam_palmares as P
    es = L.lang == "es"; sel, pk = SEL_LATAM[t["es"]]; nom = sel if es else P.SEL_EN.get(sel, sel)
    ya = lambda y: "1959 (Ecuador)" if y == 1959.5 else ("1959 (Argentina)" if y == 1959 else str(int(y)))
    pos = {0: [], 1: [], 2: []}
    for y, sd, c, a, b in P.COPA_AMERICA:
        for k, x in enumerate((c, a, b)):
            if x == sel: pos[k].append(y)
    casa = [y for y, sd, c, a, b in P.COPA_AMERICA if sd == sel]
    h = f"<h2>{e(('%s en la Copa América, en cifras' % nom) if es else ('%s in the Copa América, in numbers' % nom))}</h2>\n"
    lab = (("Campeón", "Subcampeón", "Tercero") if es else ("Winner", "Runner-up", "Third"))
    if es:
        p = f"{nom} suma {len(pos[0])} {_pl(len(pos[0]), 'título', 'títulos')}, {len(pos[1])} {_pl(len(pos[1]), 'subcampeonato', 'subcampeonatos')} y {len(pos[2])} {_pl(len(pos[2]), 'tercer puesto', 'terceros puestos')} en la Copa América. "
        if casa: p += f"Ha sido sede {len(casa)} {_pl(len(casa), 'vez', 'veces')} y ganó en casa {sum(1 for y in casa if y in pos[0])}. "
    else:
        p = f"{nom} have {len(pos[0])} {_pl(len(pos[0]), 'title', 'titles')}, {len(pos[1])} runner-up {_pl(len(pos[1]), 'finish', 'finishes')} and {len(pos[2])} third {_pl(len(pos[2]), 'place', 'places')} in the Copa América. "
        if casa: p += f"They have hosted it {len(casa)} {_pl(len(casa), 'time', 'times')} and won at home {sum(1 for y in casa if y in pos[0])}. "
    h += f"<p>{e(p)}</p>\n<table><thead><tr><th>{'Puesto' if es else 'Finish'}</th><th>{'Veces' if es else 'Times'}</th><th>{'Años' if es else 'Years'}</th></tr></thead><tbody>"
    h += "".join(f"<tr><td>{lab[k]}</td><td>{len(pos[k])}</td><td>{e(', '.join(ya(y) for y in pos[k]) or '—')}</td></tr>" for k in range(3)) + "</tbody></table>\n"
    gan = P.cuenta(c for y, c, s, _ in P.LIBERTADORES if P.PAIS_CLUB[c] == pk)
    sub = P.cuenta(s for y, c, s, _ in P.LIBERTADORES if P.PAIS_CLUB[s] == pk)
    h += f"<h2>{e(('Los clubes de %s en la Copa Libertadores' % nom) if es else ('Clubs from %s in the Copa Libertadores' % nom))}</h2>\n"
    if gan:
        txt = (f"Los clubes de {nom} han ganado {sum(n for _, n in gan)} Libertadores: " + ", ".join(f"{c} ({n})" for c, n in gan) + "." if es else
               f"Clubs from {nom} have won {sum(n for _, n in gan)} Libertadores titles: " + ", ".join(f"{c} ({n})" for c, n in gan) + ".")
    else:
        txt = (f"Ningún club de {nom} ha ganado la Libertadores, pero han llegado a la final: " + ", ".join(f"{c} ({', '.join(str(y) for y, cc, s, _ in P.LIBERTADORES if s == c)})" for c, n in sub) + "." if es else
               f"No club from {nom} has won the Libertadores, but some have reached the final: " + ", ".join(f"{c} ({', '.join(str(y) for y, cc, s, _ in P.LIBERTADORES if s == c)})" for c, n in sub) + ".")
    h += f"<p>{e(txt)} {e('Cálculo propio a partir de los palmarés completos de RSSSF y la CONMEBOL.' if es else 'Our own calculation from the complete RSSSF and CONMEBOL records.')} "
    import curiosidades_latam as X
    h += f'<a href="{L.url("curiosidades/" + X.CA[L.lang] + "/")}">{e("Estudio de la Copa América" if es else "Copa América study")}</a> · <a href="{L.url("curiosidades/" + X.LIB[L.lang] + "/")}">{e("Estudio de la Libertadores" if es else "Libertadores study")}</a></p>\n'
    return h

def pagina(L, t):
    es = L.lang == "es"; k = 0 if es else 1
    ruta = "curiosidades/" + t[L.lang] + "/"
    h = cabecera(L, t["t"][k] + " | TIKITEXTO", t["d"][k], ruta, t["t"][k], ICONOS[t["ic"]])
    h = D.alinear(L, h, ruta, t[L.lang], (t["es"], t["en"]))
    h = h.replace(L.ui["checked"], FECHA[k])
    h += f'<div class="caja">{e(t["intro"][k])}</div>\n'
    h += '<p class="indice">' + "".join(f'<a href="#h{i}">{e(x[k])}</a>' for i, x in enumerate(t["hechos"])) + '</p>\n'
    for i, x in enumerate(t["hechos"]):
        h += entrada(L, ICONOS[t["ic"]], str(i + 1), e(x[k]), [e(x[2 + k])], None, f"h{i}")
    h += bloque_calculado(L, t)
    h += bloque_liga(L, t)
    h += bloque_latam(L, t)
    h += C.faq(L, FAQ_TEMAS.get(t["es"], []))
    ext, internos = [], []
    for n, u in t["src"]:
        if u in INTERNAS: internos.append((n, L.url("curiosidades/" + INTERNAS[u][k] + "/")))
        else: ext.append(f'<a href="{u}" rel="noopener" target="_blank">{e(n)}</a>')
    h += f'<p class="fecha">{"Fuentes" if es else "Sources"}: {" · ".join(ext)}. {e(FECHA[k])}.</p>\n'
    if internos:
        h += f'<h2>{"Datos relacionados" if es else "Related stats"}</h2>\n<p class="indice">' + "".join(f'<a href="{u}">{e(n.split(" · ")[-1])}</a>' for n, u in internos) + '</p>\n'
    otras = [q for q in T.TEMAS if q is not t][:8]
    h += f'<h2>{"Más curiosidades" if es else "More curiosities"}</h2>\n<p class="indice">' + "".join(f'<a href="{L.url("curiosidades/" + q[L.lang] + "/")}">{e(q["t"][k])}</a>' for q in otras) + f'<a href="{L.url("curiosidades/" + HUB[k] + "/")}">{"Ver todas →" if es else "See all →"}</a></p>\n'
    h += f'<p><a class="jugar" href="{L.play()}">{e("⚽ ¿Cuánto sabes de fútbol? Juega" if es else "⚽ How much do you know about football? Play")}</a></p>\n'
    return ruta, h + pie(L)

def hub(L):
    es = L.lang == "es"; k = 0 if es else 1
    ruta = "curiosidades/" + HUB[k] + "/"
    h = cabecera(L, HUB_T[k] + " | TIKITEXTO", HUB_D[k], ruta, HUB_T[k])
    h = D.alinear(L, h, ruta, HUB[k], HUB)
    import hubs_texto as _HT
    h += f'<div class="caja">{e(HUB_D[k])}</div>\n' + _HT.parrafos("temas", L.lang) + '<div class="tarjetas">\n'
    for q in T.TEMAS:
        h += f'<a class="tarjeta" href="{L.url("curiosidades/" + q[L.lang] + "/")}">{ICONOS[q["ic"]]}<b>{e(q["t"][k])}</b><span>{len(q["hechos"])} {"curiosidades" if es else "facts"}</span></a>\n'
    return ruta, h + '</div>\n' + pie(L)

if __name__ == "__main__":
    out = []
    for lg in LANGS:
        L = Idioma(lg)
        for ruta, cont in [hub(L)] + [pagina(L, t) for t in T.TEMAS]:
            cont = C.con_huecos(L, cont)
            d = os.path.join(C.RAIZ, L.prefix + ruta); os.makedirs(d, exist_ok=True)
            open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(cont); out.append(L.prefix + ruta)
    import json
    _dd = []
    for q in T.TEMAS:
        for i, x in enumerate(q["hechos"]):
            _dd.append({"h": x[0], "he": x[1], "t": x[2], "te": x[3], "u": f"/curiosidades/{q['es']}/#h{i}", "ue": f"/en/curiosidades/{q['en']}/#h{i}"})
    open(os.path.join(C.RAIZ, "dato_dia.json"), "w", encoding="utf-8").write(json.dumps(_dd, ensure_ascii=False, separators=(",", ":")))
    print(len(out), "páginas;", len(_dd), "datos del día")
