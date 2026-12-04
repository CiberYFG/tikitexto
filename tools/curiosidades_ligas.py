#!/usr/bin/env python3
"""Estudios PROPIOS de las cinco grandes ligas (es/en) + comparativa «¿qué liga es más competida?».
Todas las cifras se CALCULAN aquí a partir de tools/ligas_palmares.py (contrastado con RSSSF y con los recuentos oficiales);
lo único escrito a mano es el contexto histórico (hechos estables) y la interpretación.
Orden: curiosidades.py -> ... -> curiosidades_estadisticas.py -> curiosidades_ligas.py -> curiosidades_temas.py -> ... -> seo.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import curiosidades as C
import curiosidades_datos as D
from curiosidades import e, cabecera, pie, Idioma, LIGA
from curiosidades import COPA as COPA_IC
import curiosidades_estadisticas as S
import ligas_palmares as P
C.LANGS = ["es", "en"]; LANGS = C.LANGS
P.comprobar()
FECHA = ("Datos cerrados con la temporada 2025-26 · revisado el 29 de noviembre de 2026", "Data closed with the 2025–26 season · reviewed on 29 November 2026")

# nombres en inglés de los clubes que en español se escriben distinto
CLUB_EN = {"Atlético de Madrid": "Atlético Madrid", "Deportivo de La Coruña": "Deportivo La Coruña", "Bayern de Múnich": "Bayern Munich",
           "Núremberg": "1. FC Nürnberg", "Hamburgo": "Hamburger SV", "Colonia": "1. FC Köln", "Kaiserslautern": "1. FC Kaiserslautern",
           "Eintracht Fráncfort": "Eintracht Frankfurt", "1860 Múnich": "1860 Munich", "Wolfsburgo": "VfL Wolfsburg", "Rapid de Viena": "Rapid Vienna",
           "Union 92 Berlín": "Union 92 Berlin", "Viktoria 89 Berlín": "Viktoria 89 Berlin", "Hertha Berlín": "Hertha BSC",
           "Olympique de Marsella": "Marseille", "Girondins de Burdeos": "Bordeaux", "Niza": "Nice", "Mónaco": "Monaco", "Estrasburgo": "Strasbourg",
           "Racing Club de París": "Racing Club de Paris", "París Saint-Germain": "Paris Saint-Germain", "Olympique de Lyon": "Lyon", "Stade de Reims": "Reims"}
def cl(L, c): return c if L.lang == "es" else CLUB_EN.get(c, c)
FEM = {"Juventus", "Real Sociedad", "Fiorentina", "Sampdoria", "Lazio", "Roma", "Novese", "Pro Vercelli"}
def el(x, may=False):
    a = ("La " if may else "la ") if x in FEM else ("El " if may else "el ")
    return a + x
def del_(x): return ("de la " if x in FEM else "del ") + x
def dlab(L, d, tabla=False):
    if L.lang != "es": return f"{d}s"
    return f"{d}-{(d + 9) % 100:02d}" if tabla else f"la década de {d}"
def junta(L, xs):
    y = " y " if L.lang == "es" else " and "
    return xs[0] if len(xs) == 1 else ", ".join(xs[:-1]) + y + xs[-1]
def lider(L, tit, art=False, may=False):
    """club(es) con más títulos (con empate) -> texto"""
    mx = tit[0][1]; cs = [cl(L, c) for c, n in tit if n == mx]
    if L.lang == "es" and art: cs = [el(c, may and k == 0) for k, c in enumerate(cs)]
    return (" y " if L.lang == "es" else " and ").join(cs), mx, len(cs) > 1

def temp(y):
    """año final -> etiqueta de temporada (1929 -> 1928-29; 1900 -> 1899-1900)"""
    return f"{y - 1}-{y}" if y % 100 == 0 else f"{y - 1}-{y % 100:02d}"

# ---------------------------------------------------------------- las ligas
LIGAS = {
 "ESP": dict(es="estadisticas-laliga-campeones-1929-2026", en="la-liga-champions-statistics-1929-2026", col="#e11d48",
    nom=("LaLiga", "LaLiga"), pais=("España", "Spain"), arranque=1929,
    t=("Estadísticas de LaLiga 1929-2026: todos los campeones, rachas, sequías y décadas", "LaLiga statistics 1929–2026: every champion, streaks, droughts and decades"),
    d=("Estudio propio con las 95 Ligas españolas: títulos por club, quién domina cada década, las rachas más largas, las sequías y los campeones de una sola vez, con gráficos y tabla filtrable.",
       "Our own study of all 95 Spanish league titles: titles per club, who dominated each decade, the longest streaks, droughts and one-time winners, with charts and a filterable table."),
    fuente=("https://www.laliga.com/laliga-easports/historico", "LaLiga.com · histórico", "LaLiga.com · history"), rsssf="https://rsssf.org/tabless/spanchamp.html",
    ctx=([
      "La Liga nació en febrero de 1929 con diez equipos y un formato de todos contra todos que hoy parece obvio, pero que entonces era una novedad: hasta ese año el campeón de España se decidía en la Copa. El Barcelona ganó aquella primera edición y el Athletic Club, con jugadores formados en su entorno, dominó los años 30. La Guerra Civil interrumpió el campeonato tres temporadas (1936-37 a 1938-39).",
      "La gran historia de la Liga es la de dos ciclos del Real Madrid de cinco títulos seguidos (1960-61 a 1964-65 y 1985-86 a 1989-90, la época de la «Quinta del Buitre») y la del Barcelona de Johan Cruyff, que ganó cuatro seguidas entre 1990-91 y 1993-94. Desde entonces, el reparto se ha vuelto casi un duelo: Real Madrid y Barcelona suman la gran mayoría de los títulos de los últimos treinta años.",
      "Las excepciones son las que dan sabor al palmarés: la Real Sociedad ganó dos Ligas seguidas (1980-81 y 1981-82), el Deportivo de La Coruña firmó su único título en 1999-2000, el Valencia ganó dos en tres años (2001-02 y 2003-04) y el Atlético de Madrid rompió el duopolio en 2013-14 y 2020-21. Athletic Club, Real Madrid y Barcelona son, además, los tres clubes que nunca han descendido de Primera."],
     ["The Spanish league began in February 1929 with ten teams and a round-robin format that seems obvious today but was new then: until that year the Spanish champion was decided in the Cup. Barcelona won that first edition and Athletic Club, with players developed in its own region, dominated the 1930s. The Civil War interrupted the championship for three seasons (1936–37 to 1938–39).",
      "The big story of LaLiga is two Real Madrid cycles of five titles in a row (1960–61 to 1964–65 and 1985–86 to 1989–90, the 'Quinta del Buitre' era) and Johan Cruyff's Barcelona, who won four in a row between 1990–91 and 1993–94. Since then the title race has become almost a two-horse affair: Real Madrid and Barcelona account for the vast majority of the titles of the last thirty years.",
      "The exceptions give the roll of honour its flavour: Real Sociedad won back-to-back titles (1980–81 and 1981–82), Deportivo La Coruña won their only title in 1999–2000, Valencia won two in three years (2001–02 and 2003–04) and Atlético Madrid broke the duopoly in 2013–14 and 2020–21. Athletic Club, Real Madrid and Barcelona are also the only three clubs that have never been relegated from the top flight."])),
 "ENG": dict(es="estadisticas-campeones-liga-inglesa-premier-league-1889-2026", en="english-league-champions-premier-league-statistics-1889-2026", col="#7c3aed",
    nom=("la liga inglesa", "the English league"), pais=("Inglaterra", "England"), arranque=1889,
    t=("Estadísticas de los campeones de Inglaterra 1889-2026: First Division y Premier League", "English champions statistics 1889–2026: First Division and Premier League"),
    d=("Estudio propio con los 127 campeones de la máxima categoría inglesa desde 1888-89: títulos por club, la era Premier League, rachas, sequías, campeones recién ascendidos y tabla filtrable.",
       "Our own study of the 127 English top-flight champions since 1888–89: titles per club, the Premier League era, streaks, droughts, newly promoted champions and a filterable table."),
    fuente=("https://www.premierleague.com/history", "PremierLeague.com · historia", "PremierLeague.com · history"), rsssf="https://rsssf.org/tablese/engchamp.html",
    ctx=([
      "La Football League echó a andar en 1888 por iniciativa de William McGregor, directivo del Aston Villa, y es la liga más antigua del mundo. Su primer campeón, el Preston North End, terminó la temporada 1888-89 sin perder ningún partido. En 1992 los clubes de la primera división se separaron para crear la Premier League, pero el campeonato es el mismo: por eso este estudio cuenta todos los títulos de la máxima categoría desde 1888-89.",
      "Inglaterra es la gran liga con más campeones distintos, y su historia está hecha de dinastías que se suceden: el Huddersfield de Herbert Chapman ganó tres seguidas en los años 20 y el Arsenal lo repitió en los 30; el Liverpool dominó los 70 y los 80; el Manchester United de Alex Ferguson, los primeros veinte años de la Premier; y el Manchester City encadenó cuatro títulos seguidos entre 2020-21 y 2023-24, algo que nadie había hecho antes en la máxima categoría inglesa.",
      "También es la liga de las sorpresas: el Ipswich Town (1961-62) y el Nottingham Forest (1977-78) fueron campeones en su primera temporada tras subir, y el Leicester City ganó la Premier de 2015-16 cuando casi nadie lo creía posible. En 2025-26 el Arsenal volvió a ganar la liga 22 años después de su temporada sin derrotas de 2003-04."],
     ["The Football League kicked off in 1888 on the initiative of William McGregor, an Aston Villa director, and it is the oldest league in the world. Its first champions, Preston North End, went through the 1888–89 season unbeaten. In 1992 the top-division clubs broke away to form the Premier League, but it is the same championship: that is why this study counts every top-flight title since 1888–89.",
      "England is the big league with the most different champions, and its history is a succession of dynasties: Herbert Chapman's Huddersfield won three in a row in the 1920s and Arsenal repeated the feat in the 1930s; Liverpool dominated the 1970s and 1980s; Alex Ferguson's Manchester United, the first twenty years of the Premier League; and Manchester City won four in a row between 2020–21 and 2023–24, something nobody had done before in the English top flight.",
      "It is also the league of surprises: Ipswich Town (1961–62) and Nottingham Forest (1977–78) were champions in their first season after promotion, and Leicester City won the 2015–16 Premier League when almost nobody thought it possible. In 2025–26 Arsenal won the league again, 22 years after their unbeaten 2003–04 season."])),
 "ITA": dict(es="estadisticas-serie-a-scudetti-1898-2026", en="serie-a-scudetto-winners-statistics-1898-2026", col="#2563eb",
    nom=("la Serie A", "Serie A"), pais=("Italia", "Italy"), arranque=1898,
    t=("Estadísticas de la Serie A 1898-2026: todos los scudetti, rachas, sequías y títulos revocados", "Serie A statistics 1898–2026: every scudetto, streaks, droughts and revoked titles"),
    d=("Estudio propio con los 122 scudetti del fútbol italiano: títulos por club, la era de grupo único desde 1929-30, las rachas de Juventus y Torino, los títulos revocados y tabla filtrable.",
       "Our own study of the 122 Italian league titles: titles per club, the single-group era since 1929–30, the Juventus and Torino streaks, revoked titles and a filterable table."),
    fuente=("https://www.legaseriea.it/it/serie-a/albo-d-oro", "Lega Serie A · albo d'oro", "Lega Serie A · roll of honour"), rsssf="https://rsssf.org/tablesi/italchamp.html",
    ctx=([
      "El primer campeonato italiano se jugó en un solo día, el 8 de mayo de 1898 en Turín, y lo ganó el Genoa. Durante tres décadas el título se decidió por eliminatorias y grupos regionales; la Serie A de grupo único, todos contra todos, empezó en 1929-30. La federación reconoce todos esos títulos, y por eso el recuento oficial de scudetti incluye los de antes de 1929 (Genoa, Pro Vercelli y Casale ganaron casi todos los suyos en esa época).",
      "Italia tiene dos particularidades en su palmarés. En 1921-22 hubo dos campeonatos paralelos y la federación reconoce a los dos campeones (Pro Vercelli y Novese). Y dos títulos fueron revocados: el de 1926-27 al Torino (caso Allemandi) y el de 2004-05 a la Juventus por el escándalo «Calciopoli», que además supuso asignar el de 2005-06 al Inter. Las temporadas de las dos guerras mundiales no tienen campeón.",
      "Las rachas definen la historia del scudetto: la Juventus ganó cinco seguidos en los años 30 y nueve seguidos entre 2011-12 y 2019-20, el récord italiano; el «Gran Torino» ganó cinco seguidos (contando 1942-43 y las cuatro temporadas de 1945-46 a 1948-49) antes de la tragedia de Superga en 1949. Cada diez títulos un club luce una estrella en la camiseta: la Juventus tiene tres y el Inter, que ganó el de 2025-26, dos."],
     ["The first Italian championship was played in a single day, 8 May 1898 in Turin, and was won by Genoa. For three decades the title was decided by knockout rounds and regional groups; the single-group Serie A, everyone against everyone, began in 1929–30. The federation recognises all those titles, which is why the official scudetto count includes those before 1929 (Genoa, Pro Vercelli and Casale won almost all of theirs in that period).",
      "Italy's roll of honour has two quirks. In 1921–22 there were two parallel championships and the federation recognises both champions (Pro Vercelli and Novese). And two titles were revoked: Torino's 1926–27 title (the Allemandi case) and Juventus's 2004–05 title in the 'Calciopoli' scandal, which also meant the 2005–06 title was awarded to Inter. The seasons of the two World Wars have no champion.",
      "Streaks define the history of the scudetto: Juventus won five in a row in the 1930s and nine in a row between 2011–12 and 2019–20, the Italian record; 'Il Grande Torino' won five in a row (counting 1942–43 and the four seasons from 1945–46 to 1948–49) before the Superga air disaster of 1949. Every ten titles a club wears a star on its shirt: Juventus have three and Inter, who won the 2025–26 title, two."])),
 "ALE": dict(es="estadisticas-bundesliga-campeones-1964-2026", en="bundesliga-champions-statistics-1964-2026", col="#dc2626",
    nom=("la Bundesliga", "the Bundesliga"), pais=("Alemania", "Germany"), arranque=1964,
    t=("Estadísticas de la Bundesliga 1964-2026: campeones, la era del Bayern y el campeonato alemán desde 1903", "Bundesliga statistics 1964–2026: champions, the Bayern era and the German championship since 1903"),
    d=("Estudio propio con las 63 Bundesligas y los 114 campeonatos alemanes desde 1903: títulos por club, la racha de 11 del Bayern, quién le ha ganado, campeones de una vez y tabla filtrable.",
       "Our own study of the 63 Bundesliga seasons and the 114 German championships since 1903: titles per club, Bayern's run of 11, who has beaten them, one-time winners and a filterable table."),
    fuente=("https://www.bundesliga.com/en/bundesliga/stats/champions", "Bundesliga.com · campeones", "Bundesliga.com · champions"), rsssf="https://rsssf.org/tablesd/duitchamp.html",
    ctx=([
      "Hasta 1963 Alemania no tenía una liga nacional: el campeón salía de una fase final entre los ganadores de los campeonatos regionales, que empezó en 1903 con el VfB Leipzig como primer campeón. La federación alemana (DFB) aprobó la Bundesliga en julio de 1962, tras un Mundial decepcionante, y la liga arrancó en agosto de 1963 con 16 clubes. Su primer campeón fue el 1. FC Köln en 1963-64. Este estudio analiza sobre todo la Bundesliga, pero incluye al final el palmarés completo del campeonato alemán.",
      "La historia de la Bundesliga se divide en antes y después del Bayern. En los años 70 el título se lo repartían el Bayern y el Borussia Mönchengladbach; en los 80 y 90 aparecieron el Hamburgo, el Werder Bremen, el Stuttgart, el Kaiserslautern (campeón en 1997-98 nada más ascender) y el Borussia Dortmund. Desde 2012-13 el Bayern ganó once títulos seguidos, un récord en las grandes ligas europeas, hasta que el Bayer Leverkusen de Xabi Alonso lo cortó en 2023-24 sin perder un solo partido de liga.",
      "El Bayern cuenta 35 títulos de campeón de Alemania: 34 en la Bundesliga y el de 1932. Detrás, el Núremberg (9) y el Dortmund (8) lideran el palmarés histórico. Una rareza: el Rapid de Viena figura como campeón alemán de 1941, cuando Austria estaba anexionada al Reich."],
     ["Until 1963 Germany had no national league: the champion came from a final round between the winners of the regional championships, which started in 1903 with VfB Leipzig as the first champions. The German federation (DFB) approved the Bundesliga in July 1962, after a disappointing World Cup, and the league kicked off in August 1963 with 16 clubs. Its first champions were 1. FC Köln in 1963–64. This study focuses on the Bundesliga, but it includes the complete German championship roll of honour at the end.",
      "The history of the Bundesliga divides into before and after Bayern. In the 1970s Bayern and Borussia Mönchengladbach shared the titles; in the 1980s and 1990s came Hamburger SV, Werder Bremen, Stuttgart, Kaiserslautern (champions in 1997–98 straight after promotion) and Borussia Dortmund. From 2012–13 Bayern won eleven titles in a row, a record in Europe's big leagues, until Xabi Alonso's Bayer Leverkusen ended it in 2023–24 without losing a single league match.",
      "Bayern count 35 German titles: 34 in the Bundesliga and the 1932 title. Behind them, Nürnberg (9) and Dortmund (8) lead the all-time list. A curiosity: Rapid Vienna are listed as German champions in 1941, when Austria had been annexed to the Reich."])),
 "FRA": dict(es="estadisticas-ligue-1-campeones-1933-2026", en="ligue-1-champions-statistics-1933-2026", col="#0891b2",
    nom=("la Ligue 1", "Ligue 1"), pais=("Francia", "France"), arranque=1933,
    t=("Estadísticas de la Ligue 1 1933-2026: campeones, la era del PSG, rachas y sequías", "Ligue 1 statistics 1933–2026: champions, the PSG era, streaks and droughts"),
    d=("Estudio propio con los 87 campeonatos profesionales de Francia: títulos por club, del Saint-Étienne y el Lyon al PSG, el título retirado de 1993, rachas, sequías y tabla filtrable.",
       "Our own study of France's 87 professional championships: titles per club, from Saint-Étienne and Lyon to PSG, the stripped 1993 title, streaks, droughts and a filterable table."),
    fuente=("https://ligue1.com/fr/competitions/ligue1mcdonalds/palmares", "Ligue1.com · palmarés", "Ligue1.com · roll of honour"), rsssf="https://rsssf.org/tablesf/franchamp.html",
    ctx=([
      "El campeonato profesional francés empezó en 1932-33 con el nombre de Division Nationale y lo ganó el Olympique Lillois. Los campeonatos que se jugaron durante la Segunda Guerra Mundial no son oficiales, y el título de 1992-93 se retiró al Olympique de Marsella por el caso de compra de un partido (VA-OM) y quedó sin adjudicar. Desde 2002 se llama Ligue 1 y desde 2023-24 la juegan 18 equipos.",
      "Francia ha tenido varias eras muy distintas: el Stade de Reims de Raymond Kopa en los años 50, el Saint-Étienne de los 60 y 70 (diez títulos, récord durante décadas), el Olympique de Marsella de finales de los 80 y principios de los 90, y el Olympique de Lyon, que ganó siete seguidos entre 2001-02 y 2007-08.",
      "Desde que Qatar Sports Investments compró el club en 2011, el París Saint-Germain se ha convertido en el gran dominador: en 2025-26 ganó su 14.º título, el quinto seguido, y superó al Saint-Étienne como club con más campeonatos. Entre medias solo lo frenaron el Montpellier (2011-12), el Mónaco (2016-17) y el Lille (2020-21)."],
     ["The French professional championship began in 1932–33 under the name Division Nationale and was won by Olympique Lillois. The championships played during the Second World War are not official, and the 1992–93 title was stripped from Olympique de Marseille over a match-fixing case (VA-OM) and left unawarded. It has been called Ligue 1 since 2002 and has had 18 clubs since 2023–24.",
      "France has had several very different eras: Raymond Kopa's Stade de Reims in the 1950s, the Saint-Étienne of the 1960s and 1970s (ten titles, a record for decades), Olympique de Marseille in the late 1980s and early 1990s, and Olympique Lyonnais, who won seven in a row between 2001–02 and 2007–08.",
      "Since Qatar Sports Investments bought the club in 2011, Paris Saint-Germain have become the dominant force: in 2025–26 they won their 14th title, their fifth in a row, and overtook Saint-Étienne as the club with most championships. In between, only Montpellier (2011–12), Monaco (2016–17) and Lille (2020–21) stopped them."])),
}
ANA = {'ESP': ('Lo que más llama la atención de LaLiga es lo pronto que se cerró. Desde 1949-50, Real Madrid y Barcelona se han llevado 59 de las 77 Ligas, y en las últimas 22 temporadas solo el Atlético de Madrid (2013-14 y 2020-21) ha roto el duopolio. Ninguna de las otras grandes ligas tiene a dos clubes tan por encima del resto durante tanto tiempo.', 'El contraste está en los primeros años: en los años 40 hubo cinco campeones distintos, y el Athletic Club, el Valencia o el Sevilla ganaban con frecuencia. El Athletic, el cuarto club con más Ligas, no gana desde 1983-84, y la Real Sociedad no lo hace desde 1981-82.', 'What stands out most about LaLiga is how early it closed up. Since 1949–50, Real Madrid and Barcelona have taken 59 of the 77 titles, and in the last 22 seasons only Atlético Madrid (2013–14 and 2020–21) have broken the duopoly. None of the other big leagues has had two clubs so far ahead of the rest for so long.', 'The contrast is in the early years: the 1940s had five different champions, and Athletic Club, Valencia and Sevilla won often. Athletic, the club with the fourth most titles, have not won since 1983–84, and Real Sociedad not since 1981–82.'), 'ENG': ('Inglaterra es la liga más variada de la historia, pero la variedad ha ido bajando. Entre 1947 y 1970 hubo 12 campeones distintos en 24 temporadas; desde que nació la Premier League, en 1992-93, solo 7 en 34. Las dinastías se suceden: Liverpool en los 70 y 80, Manchester United en los 90 y 2000, y Manchester City, que ganó 8 de las 15 ligas entre 2011-12 y 2025-26.', 'Aun así, la Premier sigue siendo de las grandes ligas con más cambios de campeón: el título cambió de manos en 22 de sus 34 temporadas, y el Leicester City de 2015-16 demostró que todavía cabe una sorpresa.', 'England is the most varied league in history, but the variety has been shrinking. Between 1947 and 1970 there were 12 different champions in 24 seasons; since the Premier League began in 1992–93, only 7 in 34. Dynasties follow one another: Liverpool in the 1970s and 1980s, Manchester United in the 1990s and 2000s, and Manchester City, who won 8 of the 15 titles between 2011–12 and 2025–26.', "Even so, the Premier League is still one of the big leagues where the champion changes most often: the title changed hands in 22 of its 34 seasons, and Leicester City's 2015–16 showed there is still room for a surprise."), 'ITA': ('La Serie A es la liga de los tres grandes del norte: desde 1989-90, Juventus, Inter y Milan han ganado 30 de los 36 scudetti. Pero las últimas temporadas son de las más abiertas en décadas. Tras los nueve títulos seguidos de la Juventus, entre 2020-21 y 2025-26 se lo han repartido el Inter (tres veces), el Milan y el Napoli (dos), sin que la Juventus haya vuelto a ganar.', 'Otro rasgo propio: Italia no tiene un campeón nuevo desde la Sampdoria de 1990-91, la sequía más larga de las cinco grandes ligas. Antes, Lazio (1973-74), Hellas Verona (1984-85) y Sampdoria habían ganado su primer título en menos de veinte años.', "Serie A is the league of the three northern giants: since 1989–90, Juventus, Inter and Milan have won 30 of the 36 titles. But recent seasons are among the most open in decades. After Juventus's nine in a row, between 2020–21 and 2025–26 the title has gone to Inter (three times), Milan and Napoli (twice), without Juventus winning again.", 'Another trait of its own: Italy has had no first-time champion since Sampdoria in 1990–91, the longest such wait in the big five leagues. Before that, Lazio (1973–74), Hellas Verona (1984–85) and Sampdoria had all won their first title within twenty years.'), 'ALE': ('La Bundesliga empezó como una de las ligas más repartidas de Europa: en sus primeras 27 temporadas, hasta 1989-90, hubo 9 campeones distintos, y los cinco primeros títulos fueron para cinco clubes diferentes. Desde 1989-90, el Bayern ha ganado 24 de las 37 ligas, y eso la convierte en la más concentrada de las cinco grandes.', 'Lo curioso es que, fuera del Bayern, la lista es larga: 12 clubes distintos han ganado al menos una Bundesliga, y la más reciente sorpresa, el Bayer Leverkusen invicto de 2023-24, es también el campeón nuevo más reciente de las cinco grandes ligas.', 'The Bundesliga began as one of the most open leagues in Europe: in its first 27 seasons, up to 1989–90, there were 9 different champions, and the first five titles went to five different clubs. Since 1989–90, Bayern have won 24 of the 37 titles, which makes it the most concentrated of the big five.', "Curiously, outside Bayern the list is long: 12 different clubs have won at least one Bundesliga, and the latest surprise, Bayer Leverkusen's unbeaten 2023–24, is also the most recent first-time champion in the big five leagues."), 'FRA': ('Francia ha sido durante décadas la liga de los ciclos cortos y los campeones sorprendentes: entre 1989-90 y 2011-12 ganaron 10 clubes distintos, desde el Marsella de Tapie hasta el Montpellier, pasando por el Auxerre, el Lens o los siete títulos seguidos del Lyon. Por eso, mirando desde 1992-93, es la más repartida de las cinco grandes.', 'La era del PSG ha cambiado ese perfil: 12 de las 14 ligas entre 2012-13 y 2025-26. Y los grandes campeones históricos llevan mucho sin ganar: el Saint-Étienne no es campeón desde 1980-81 y el Stade de Reims, desde 1961-62.', "For decades France was the league of short cycles and surprise champions: between 1989–90 and 2011–12 ten different clubs won it, from Tapie's Marseille to Montpellier, via Auxerre, Lens and Lyon's seven in a row. That is why, looking from 1992–93, it is the most open of the big five.", 'The PSG era has changed that profile: 12 of the 14 titles between 2012–13 and 2025–26. And the great historic champions have long been waiting: Saint-Étienne have not been champions since 1980–81 and Stade de Reims since 1961–62.')}

COMP = dict(es="que-liga-es-mas-competida-comparativa-grandes-ligas", en="most-competitive-league-big-five-comparison", ic=LIGA,
    t=("¿Qué liga es más competida? Comparativa de LaLiga, Premier, Serie A, Bundesliga y Ligue 1", "Which league is the most competitive? LaLiga, Premier League, Serie A, Bundesliga and Ligue 1 compared"),
    d=("Estudio propio que mide con los palmarés completos cuánto se reparte el título en las cinco grandes ligas: campeones distintos, peso del club dominante, rachas, cambios de campeón y últimos campeones nuevos.",
       "Our own study that uses the complete rolls of honour to measure how widely the title is shared in Europe's big five leagues: different champions, weight of the dominant club, streaks, changes of champion and the latest first-time champions."))
ORDEN = ["ENG", "ESP", "ITA", "ALE", "FRA"]
for _k, _p in LIGAS.items(): D.todas_slugs[_p["es"]] = D.todas_slugs[_p["en"]] = (_p["es"], _p["en"])
D.todas_slugs[COMP["es"]] = D.todas_slugs[COMP["en"]] = (COMP["es"], COMP["en"])
PAGINAS = [LIGAS[k] for k in ORDEN] + [COMP]   # para seo.py (sitemap) y el índice de curiosidades

# ---------------------------------------------------------------- cálculos
def serie(k):
    """temporadas que se analizan: en Alemania, solo la Bundesliga"""
    W = P.TEMPORADAS[k]
    return [x for x in W if x[0] >= P.BUNDESLIGA_DESDE] if k == "ALE" else list(W)

def cuenta(W):
    t = {}
    for y, c in W: t[c] = t.get(c, 0) + 1
    return sorted(t.items(), key=lambda kv: (-kv[1], [y for y, x in W if x == kv[0]][0]))

def efectivo(W):
    """número efectivo de campeones (inverso del índice de Herfindahl): cuántos campeones «iguales» equivaldrían al reparto real"""
    n = len(W); return 1 / sum((v / n) ** 2 for _, v in cuenta(W))

def ventana(W, desde):
    return [x for x in W if x[0] >= desde]

def calc(k):
    W = serie(k); n = len(W); r = {"W": W, "n": n, "k": k}
    r["tit"] = cuenta(W); r["distintos"] = len(r["tit"])
    primera = {}
    for y, c in W: primera.setdefault(c, y)
    r["primera"] = primera
    r["nuevos"] = sorted(primera.items(), key=lambda kv: kv[1])
    r["ult_nuevo"] = r["nuevos"][-1]
    ultimo = {}
    for y, c in W: ultimo[c] = y
    r["ultimo"] = ultimo
    r["unicos"] = [c for c, t in r["tit"] if t == 1]
    decs = sorted({y // 10 * 10 for y, c in W}); r["decs"] = decs
    r["dec"] = {}
    for d in decs:
        Wd = [x for x in W if x[0] // 10 * 10 == d]
        r["dec"][d] = dict(n=len(Wd), dist=len({c for y, c in Wd}), top=cuenta(Wd), nuevos=sum(1 for y, c in Wd if primera[c] == y))
    rs = S.rachas(W, lambda x: x[1])
    r["rachas"] = [x for x in rs if len(x) >= 3][:8]
    r["racha_max"] = rs[0]
    r["revalida"] = sum(1 for a, b in zip(W, W[1:]) if a[1] == b[1])
    gaps = []
    for c, t in r["tit"]:
        ys = [y for y, x in W if x == c]
        for a, b in zip(ys, ys[1:]): gaps.append((b - a, c, a, b))
    r["gaps"] = sorted(gaps, key=lambda g: (-g[0], g[1]))[:6]
    r["espera"] = sorted(((P.FIN - ultimo[c], c, ultimo[c], t) for c, t in r["tit"] if t >= 2 and P.FIN - ultimo[c] >= 10), key=lambda x: (-x[0], x[1]))[:8]
    num_t = []; cc = {}
    for y, c in W: cc[c] = cc.get(c, 0) + 1; num_t.append(cc[c])
    r["num"] = num_t
    r["ef"] = efectivo(W)
    r["eras"] = []
    for etq, desde in ((("Desde 1992-93", "Since 1992–93"), 1993), (("Últimas 20 temporadas", "Last 20 seasons"), P.FIN - 19), (("Últimas 10 temporadas", "Last 10 seasons"), P.FIN - 9)):
        Wv = ventana(W, desde); tv = cuenta(Wv)
        r["eras"].append(dict(etq=etq, n=len(Wv), dist=len(tv), top=tv[0], ef=efectivo(Wv), top2=sum(v for _, v in tv[:2])))
    return r

def num(L, x): return S.num(L, x)
def dec(L, x, d=1): return S.dec(L, x, d)
def pct(L, a, b): return dec(L, 100 * a / b, 0) + " %"


import json as _json
def dataset_ld(L, titulo, desc, ruta, desde, hasta, variables):
    """JSON-LD Dataset (Google Dataset Search) para los estudios de datos"""
    d = {"@context": "https://schema.org", "@type": "Dataset", "name": titulo, "description": desc,
         "url": "https://tikitexto.com/" + L.prefix + ruta, "inLanguage": L.lang, "isAccessibleForFree": True,
         "temporalCoverage": f"{desde}/{hasta}", "variableMeasured": variables,
         "creator": {"@type": "Organization", "name": "TIKITEXTO", "url": "https://tikitexto.com/"},
         "isBasedOn": ["https://www.rsssf.org/"], "dateModified": "2026-11-29"}
    return '<script type="application/ld+json">' + _json.dumps(d, ensure_ascii=False) + '</script>\n'

# ---------------------------------------------------------------- páginas por liga
def enlaces_ligas(L, actual):
    es = L.lang == "es"
    out = []
    for k in ORDEN:
        p = LIGAS[k]
        if k == actual: continue
        out.append(f'<a href="{L.url("curiosidades/" + p[L.lang] + "/")}">{e(p["t"][0 if es else 1].split(":")[0])}</a>')
    out.append(f'<a href="{L.url("curiosidades/" + COMP[L.lang] + "/")}"><b>{e(COMP["t"][0 if es else 1].split("?")[0] + "?")}</b></a>')
    return '<p class="indice">' + "".join(out) + "</p>\n"

def pagina_liga(L, k):
    es = L.lang == "es"; i = 0 if es else 1; p = LIGAS[k]; r = calc(k); W = r["W"]; n = r["n"]
    ruta = "curiosidades/" + p[L.lang] + "/"
    h = cabecera(L, p["t"][i] + " | TIKITEXTO", p["d"][i], ruta, p["t"][i], LIGA)
    h = D.alinear(L, h, ruta, p[L.lang], (p["es"], p["en"]))
    h = h.replace(L.ui["checked"], FECHA[i])
    h = h.replace("</head>", dataset_ld(L, p["t"][i], p["d"][i], ruta, W[0][0] - 1, W[-1][0], ["títulos de liga por club" if es else "league titles per club", "campeón por temporada" if es else "champion per season"]) + "</head>", 1)
    c = lambda x: cl(L, x); top = r["tit"]; rc = r["racha_max"]; gap = r["gaps"][0]; un = r["unicos"]
    nom = p["nom"][i]
    h += f'<div class="caja">{e(p["d"][i])}</div>\n' + S.SCRIPT
    # 1. hallazgos
    h += S.h2("Lo más llamativo en 8 datos" if es else "The key findings in 8 numbers")
    e20 = r["eras"][1]; e10 = r["eras"][2]
    datos = [
        ((f"{el(c(top[0][0]), True)[:3]}<b>{c(top[0][0])}</b> y {el(c(top[1][0]))[:3]}<b>{c(top[1][0])}</b> comparten el récord con {top[0][1]} títulos cada uno de los {n} ({pct(L, top[0][1], n)} cada uno); {el(c(top[2][0]))} es tercero con {top[2][1]}." if es else
          f"<b>{c(top[0][0])}</b> and <b>{c(top[1][0])}</b> share the record with {top[0][1]} titles each out of {n} ({pct(L, top[0][1], n)} each); {c(top[2][0])} are third with {top[2][1]}.") if top[0][1] == top[1][1] else
         (f"{el(c(top[0][0]), True)[:3]}<b>{c(top[0][0])}</b> tiene {top[0][1]} de los {n} títulos ({pct(L, top[0][1], n)}); {el(c(top[1][0]))} le sigue con {top[1][1]} y {el(c(top[2][0]))} con {top[2][1]}." if es else
          f"<b>{c(top[0][0])}</b> hold {top[0][1]} of the {n} titles ({pct(L, top[0][1], n)}); {c(top[1][0])} follow with {top[1][1]} and {c(top[2][0])} with {top[2][1]}.")),
        (f"Solo <b>{r['distintos']} clubes</b> han sido campeones en {n} temporadas; los dos primeros suman {top[0][1] + top[1][1]} títulos ({pct(L, top[0][1] + top[1][1], n)})." if es else
         f"Only <b>{r['distintos']} clubs</b> have been champions in {n} seasons; the top two account for {top[0][1] + top[1][1]} titles ({pct(L, top[0][1] + top[1][1], n)})."),
        (f"La racha más larga es de <b>{len(rc)} títulos seguidos</b>: {el(c(rc[0][1]))}, de {temp(rc[0][0])} a {temp(rc[-1][0])}." if es else
         f"The longest streak is <b>{len(rc)} titles in a row</b>: {c(rc[0][1])}, from {temp(rc[0][0])} to {temp(rc[-1][0])}."),
        (f"El campeón repitió título la temporada siguiente <b>{r['revalida']} veces</b> de {n - 1} ({pct(L, r['revalida'], n - 1)})." if es else
         f"The champion retained the title the following season <b>{r['revalida']} times</b> out of {n - 1} ({pct(L, r['revalida'], n - 1)})."),
        (f"En las últimas 20 temporadas han ganado <b>{e20['dist']} clubes distintos</b>, y {el(c(e20['top'][0]))} se llevó {e20['top'][1]}; en las últimas 10, {e10['dist']} ({c(e10['top'][0])}, {e10['top'][1]})." if es else
         f"In the last 20 seasons <b>{e20['dist']} different clubs</b> have won, with {c(e20['top'][0])} taking {e20['top'][1]}; in the last 10, {e10['dist']} ({c(e10['top'][0])}, {e10['top'][1]})."),
        (f"El último campeón por primera vez fue {el(c(r['ult_nuevo'][0]))[:3]}<b>{c(r['ult_nuevo'][0])} en {temp(r['ult_nuevo'][1])}</b>, hace {P.FIN - r['ult_nuevo'][1]} temporadas." if es else
         f"The last first-time champion was <b>{c(r['ult_nuevo'][0])} in {temp(r['ult_nuevo'][1])}</b>, {P.FIN - r['ult_nuevo'][1]} seasons ago."),
        (f"La espera más larga entre dos títulos del mismo club es la {del_(c(gap[1]))[:-len(c(gap[1]))]}<b>{c(gap[1])}: {gap[0]} años</b> ({temp(gap[2])} y {temp(gap[3])})." if es else
         f"The longest wait between two titles of the same club is <b>{c(gap[1])}'s: {gap[0]} years</b> ({temp(gap[2])} and {temp(gap[3])})."),
        (f"<b>{len(un)} clubes</b> han ganado {nom} una sola vez: {', '.join(c(x) for x in un)}." if es else
         f"<b>{len(un)} clubs</b> have won {nom} only once: {', '.join(c(x) for x in un)}.") if un else
        (f"Ningún campeón lo ha sido una sola vez: todos han repetido al menos un título." if es else "No champion has won only once: all have repeated at least once."),
    ]
    h += S.lista(datos)
    # 2. contexto
    h += S.h2(f"La historia de {nom} en tres claves" if es else f"The history of {nom} in three keys")
    h += S.par(*p["ctx"][i])
    a = ANA[k]
    h += S.h2("Lo que dicen los datos" if es else "What the numbers say")
    h += S.par(a[0], a[1]) if es else S.par(a[2], a[3])
    # 3. títulos por club
    h += S.h2(f"Títulos por club ({n} temporadas)" if es else f"Titles per club ({n} seasons)")
    h += S.barras("Títulos por club" if es else "Titles per club", [(c(x), t) for x, t in top], color=p["col"])
    h += C.tabla(("Club", "Títulos", "Primer título", "Último título") if es else ("Club", "Titles", "First title", "Latest title"),
                 [(c(x), t, temp(r["primera"][x]), temp(r["ultimo"][x])) for x, t in top])
    tres = [x for x, t in top if t >= 3]
    h += S.par((f"{len(tres)} clubes tienen tres o más títulos y entre ellos reúnen {sum(t for x, t in top if t >= 3)} de los {n} ({pct(L, sum(t for x, t in top if t >= 3), n)})." if es else
                f"{len(tres)} clubs have three or more titles and between them they hold {sum(t for x, t in top if t >= 3)} of the {n} ({pct(L, sum(t for x, t in top if t >= 3), n)})."))
    # 4. décadas
    h += S.h2("Década a década" if es else "Decade by decade")
    h += S.columnas("Campeones distintos por década" if es else "Different champions per decade", [(dlab(L, d, True), r["dec"][d]["dist"]) for d in r["decs"]], color=p["col"])
    filas = [(dlab(L, d, True), r["dec"][d]["n"], ", ".join(f"{c(x)} ({t})" for x, t in r["dec"][d]["top"][:2]), r["dec"][d]["dist"], r["dec"][d]["nuevos"]) for d in r["decs"]]
    h += C.tabla(("Década", "Temporadas", "Clubes con más títulos", "Campeones distintos", "Campeones nuevos") if es else ("Decade", "Seasons", "Clubs with most titles", "Different champions", "New champions"), filas)
    # 5. rachas
    h += S.h2("Las rachas más largas" if es else "The longest streaks")
    h += C.tabla(("Club", "Títulos seguidos", "Temporadas") if es else ("Club", "Titles in a row", "Seasons"), [(c(x[0][1]), len(x), f"{temp(x[0][0])} - {temp(x[-1][0])}") for x in r["rachas"]])
    # 6. sequías
    h += S.h2("Sequías y esperas" if es else "Droughts and waits")
    h += C.tabla(("Club", "Entre los títulos de", "Años de espera") if es else ("Club", "Between the titles of", "Years waited"), [(c(x), f"{temp(a)} y {temp(b)}" if es else f"{temp(a)} and {temp(b)}", g) for g, x, a, b in r["gaps"]])
    if r["espera"]:
        h += C.tabla(("Club", "Títulos", "Último título", "Años sin ganar") if es else ("Club", "Titles", "Latest title", "Years without winning"), [(c(x), t, temp(y), a) for a, x, y, t in r["espera"]])
    # 7. campeones nuevos
    h += S.h2("Cuándo ganó cada club su primer título" if es else "When each club won its first title")
    h += C.tabla(("Temporada", "Club", "Títulos en total") if es else ("Season", "Club", "Total titles"), [(temp(y), c(x), dict(top)[x]) for x, y in r["nuevos"]])
    # 8. eras recientes
    h += S.h2("¿Está más repartida que antes?" if es else "Is it more open than it used to be?")
    filas = [(x["etq"][i], x["n"], x["dist"], f"{c(x['top'][0])} ({x['top'][1]})", pct(L, x["top2"], x["n"]), dec(L, x["ef"])) for x in r["eras"]]
    filas.append(("Toda la historia" if es else "All-time", n, r["distintos"], "%s (%d)" % lider(L, top)[:2], pct(L, top[0][1] + top[1][1], n), dec(L, r["ef"])))
    h += C.tabla(("Periodo", "Temporadas", "Campeones distintos", "Club con más títulos", "Peso de los dos primeros", "Nº efectivo de campeones") if es else
                 ("Period", "Seasons", "Different champions", "Club with most titles", "Share of the top two", "Effective no. of champions"), filas)
    mas = "más" if r["eras"][1]["ef"] < r["ef"] else "menos"
    h += S.par((f"Comparando las últimas 20 temporadas con toda la historia, el número efectivo de campeones pasa de {dec(L, r['ef'])} a {dec(L, r['eras'][1]['ef'])}: {nom} está hoy {mas} concentrada que en el conjunto de su historia." if es else
                f"Comparing the last 20 seasons with the whole history, the effective number of champions goes from {dec(L, r['ef'])} to {dec(L, r['eras'][1]['ef'])}: {nom} is now {'more' if mas == 'más' else 'less'} concentrated than over its whole history."))
    h += enlaces_ligas(L, k)
    # 9. tabla completa
    h += S.h2(f"Las {n} temporadas en una tabla filtrable" if es else f"All {n} seasons in a filterable table")
    h += S.tabla_f(("Temporada", "Campeón", "Título nº del club") if es else ("Season", "Champion", "Club's title no."), [(temp(y), c(x), r["num"][j]) for j, (y, x) in reversed(list(enumerate(W)))],
                   "Escribe un club o un año para filtrar; pulsa una cabecera para ordenar." if es else "Type a club or a year to filter; click a header to sort.")
    if k == "ALE":
        h += alemania_completa(L)
    # 10. método
    h += S.h2("Fuentes y método" if es else "Sources and method")
    hue = {"guerra": ("guerra", "war"), "revocado": ("título revocado o retirado", "title revoked or stripped"), "anulado": ("campeonato anulado", "championship annulled"), "sin adjudicar": ("título sin adjudicar", "title not awarded")}
    huecos = P.HUECOS[k] if k != "ALE" else {y: v for y, v in P.HUECOS[k].items() if y >= 1964}
    hz = "; ".join(f"{temp(y)} ({hue[v][i]})" for y, v in sorted(huecos.items())) or ("ninguna" if es else "none")
    ucomp = L.url("curiosidades/" + COMP[L.lang] + "/")
    h += (f'<p>{e(("Datos contrastados temporada a temporada con RSSSF y con el recuento oficial de títulos. Temporadas sin campeón en el periodo: " if es else "Data checked season by season against RSSSF and the official title count. Seasons without a champion in the period: ") + hz + ".")}'
          + (e(" En 1921-22 la federación reconoce dos campeones." if es else " In 1921–22 the federation recognises two champions.") if k == "ITA" else "")
          + f' <a href="{ucomp}#metodo">{"Cómo calculamos rachas, sequías y el número efectivo de campeones" if es else "How we compute streaks, droughts and the effective number of champions"}</a>.</p>\n')
    # 11. FAQ
    faqs = [
        (f"¿Quién ha ganado más veces {nom}?", f"Who has won {nom} the most times?",
         (f"{el(c(top[0][0]), True)} y {el(c(top[1][0]))}, empatados con {top[0][1]} títulos; les sigue {el(c(top[2][0]))} ({top[2][1]})." if top[0][1] == top[1][1] else f"{el(c(top[0][0]), True)}, con {top[0][1]} títulos; le siguen {el(c(top[1][0]))} ({top[1][1]}) y {el(c(top[2][0]))} ({top[2][1]})."),
         (f"{c(top[0][0])} and {c(top[1][0])}, level on {top[0][1]} titles; then {c(top[2][0])} ({top[2][1]})." if top[0][1] == top[1][1] else f"{c(top[0][0])}, with {top[0][1]} titles; then {c(top[1][0])} ({top[1][1]}) and {c(top[2][0])} ({top[2][1]}).")),
        (f"¿Cuál es la racha más larga de títulos seguidos en {nom}?", f"What is the longest run of consecutive titles in {nom}?",
         f"{len(rc)}, {del_(c(rc[0][1]))} entre {temp(rc[0][0])} y {temp(rc[-1][0])}.", f"{len(rc)}, by {c(rc[0][1])} between {temp(rc[0][0])} and {temp(rc[-1][0])}."),
        (f"¿Quién ganó {nom} en 2025-26?", f"Who won {nom} in 2025–26?",
         f"{el(c(W[-1][1]), True)}, su título número {r['num'][-1]}.", f"{c(W[-1][1])}, their title number {r['num'][-1]}."),
    ]
    if k == "ESP":
        faqs.append(("¿Qué equipos no han descendido nunca de Primera?", "Which clubs have never been relegated from LaLiga?",
                     "El Athletic Club, el Real Madrid y el Barcelona, los tres que han jugado todas las temporadas desde 1929.", "Athletic Club, Real Madrid and Barcelona, the three that have played every season since 1929."))
    if k == "ENG":
        faqs.append(("¿Qué equipo ganó la liga inglesa sin perder ningún partido?", "Which team won the English league without losing a match?",
                     "Dos: el Preston North End en la primera temporada, 1888-89, y el Arsenal en la Premier League de 2003-04, con 38 partidos sin derrota.", "Two: Preston North End in the very first season, 1888–89, and Arsenal in the 2003–04 Premier League, unbeaten in 38 matches."))
    if k == "FRA":
        faqs.append(("¿Por qué no hay campeón de Francia en 1992-93?", "Why is there no French champion for 1992–93?",
                     "Porque el título se retiró al Olympique de Marsella por el caso de compra de partidos VA-OM y no se adjudicó a ningún otro club.", "Because the title was stripped from Olympique de Marseille over the VA-OM match-fixing case and was not awarded to any other club."))
    if k == "ALE":
        faqs.append(("¿Cuántos títulos de campeón de Alemania tiene el Bayern?", "How many German titles do Bayern have?",
                     "35: 34 en la Bundesliga y el campeonato alemán de 1932.", "35: 34 in the Bundesliga and the 1932 German championship."))
    if k == "ITA":
        faqs.append(("¿Qué scudetti fueron revocados?", "Which scudetti were revoked?",
                     "El de 1926-27 al Torino (caso Allemandi), que no se asignó, y el de 2004-05 a la Juventus por Calciopoli, que tampoco; el de 2005-06 se le retiró también a la Juventus y se asignó al Inter.",
                     "Torino's 1926–27 title (the Allemandi case), which was not reassigned, and Juventus's 2004–05 title over Calciopoli, which was not reassigned either; the 2005–06 title was also taken from Juventus and awarded to Inter."))
    h += C.faq(L, faqs)
    src = (f'<a href="{p["fuente"][0]}" rel="noopener" target="_blank">{e(p["fuente"][1 + i])}</a> · '
           f'<a href="{p["rsssf"]}" rel="noopener" target="_blank">RSSSF</a>')
    h += f'<p class="fecha">{"Fuentes" if es else "Sources"}: {src}. {e(FECHA[i])}.</p>\n'
    return ruta, h + pie(L)

def alemania_completa(L):
    es = L.lang == "es"; W = P.ALE; n = len(W); c = lambda x: cl(L, x); t = cuenta(W)
    h = S.h2("El campeonato alemán completo (1903-2026)" if es else "The complete German championship (1903–2026)")
    h += S.par((f"Antes de la Bundesliga hubo {sum(1 for y, x in W if y < 1964)} campeonatos alemanes. Sumados a las {sum(1 for y, x in W if y >= 1964)} Bundesligas dan {n} títulos repartidos entre {len(t)} clubes, muchos más que en la era de la liga única: el formato de fase final entre campeones regionales favorecía la variedad." if es else
                f"Before the Bundesliga there were {sum(1 for y, x in W if y < 1964)} German championships. Added to the {sum(1 for y, x in W if y >= 1964)} Bundesliga seasons they make {n} titles shared among {len(t)} clubs, many more than in the single-league era: the final-round format between regional champions favoured variety."))
    h += S.barras("Campeonatos de Alemania por club (top 12)" if es else "German championships per club (top 12)", [(c(x), v) for x, v in t[:12]], color="#991b1b")
    h += S.tabla_f(("Temporada", "Campeón", "Competición") if es else ("Season", "Champion", "Competition"),
                   [(temp(y), c(x), "Bundesliga" if y >= 1964 else ("Fase final" if es else "Final round")) for y, x in reversed(W)],
                   "Escribe un club o un año para filtrar." if es else "Type a club or a year to filter.")
    return h

COPA = dict(es="estadisticas-copa-del-rey-campeones-1903-2026", en="copa-del-rey-winners-statistics-1903-2026", col="#b45309",
    t=("Estadísticas de la Copa del Rey 1903-2026: todos los campeones, rachas y décadas", "Copa del Rey statistics 1903–2026: every winner, streaks and decades"),
    d=("Estudio propio con las 122 ediciones de la Copa del Rey: títulos por club, quién domina cada década, rachas, sequías, campeones de una vez y comparación con la Liga, con tabla filtrable.",
       "Our own study of all 122 Copa del Rey editions: titles per club, who dominated each decade, streaks, droughts, one-time winners and a comparison with the league, with a filterable table."),
    ctx=([
      "La Copa es la competición más antigua del fútbol español: se juega desde 1903, 26 años antes que la Liga, y durante sus primeras décadas su ganador era el campeón de España, de ahí su nombre oficial, Campeonato de España. Ha cambiado de nombre con la jefatura del Estado: Copa del Rey Alfonso XIII hasta 1931, Copa del Presidente de la República entre 1932 y 1936, Copa del Generalísimo entre 1939 y 1976 y, desde 1977, Copa del Rey de nuevo.",
      "El Athletic Club dominó los inicios: ganó las dos primeras ediciones (1903 y 1904) y cuatro seguidas entre 1930 y 1933. El Barcelona es el club con más Copas y encadenó cuatro entre 2015 y 2018; el Real Madrid, entonces Madrid FC, ganó cuatro seguidas entre 1905 y 1908. En 1910 y 1913 la división entre federaciones hizo que se jugaran dos torneos paralelos, y hoy se reconocen los dos campeones de cada año. La Copa de la Coronación de 1902, que ganó el Vizcaya, se considera la precursora y no cuenta en el palmarés.",
      "La Copa es mucho más abierta que la Liga: la han ganado clubes que nunca fueron campeones de Liga, como el Zaragoza, el Espanyol, el Mallorca o el Real Unión. Entre las finales recientes más recordadas están la del Athletic en 2024, que volvió a ganarla 40 años después, y la de la Real Sociedad en 2026, que se impuso al Atlético de Madrid en la tanda de penaltis."],
     ["The Cup is Spanish football's oldest competition: it has been played since 1903, 26 years before the league, and for its first decades the winner was the champion of Spain, hence its official name, Campeonato de España. It has changed name with the head of state: King Alfonso XIII's Cup until 1931, the President of the Republic's Cup between 1932 and 1936, the Generalísimo's Cup between 1939 and 1976 and, since 1977, the King's Cup again.",
      "Athletic Club dominated the early years: they won the first two editions (1903 and 1904) and four in a row between 1930 and 1933. Barcelona are the club with most Cups and won four in a row between 2015 and 2018; Real Madrid, then Madrid FC, won four in a row between 1905 and 1908. In 1910 and 1913 a split between federations meant two parallel tournaments were played, and both champions of each year are recognised today. The 1902 Coronation Cup, won by Vizcaya, is considered the forerunner and does not count in the roll of honour.",
      "The Cup is far more open than the league: it has been won by clubs that were never league champions, such as Zaragoza, Espanyol, Mallorca or Real Unión. Among the most memorable recent finals are Athletic's in 2024, who won it again 40 years later, and Real Sociedad's in 2026, who beat Atlético Madrid on penalties."]))
D.todas_slugs[COPA["es"]] = D.todas_slugs[COPA["en"]] = (COPA["es"], COPA["en"])
PAGINAS.append(COPA)

def pagina_copa(L):
    P.comprobar_cdr()
    es = L.lang == "es"; i = 0 if es else 1; p = COPA; W = list(P.CDR); n = len(W)
    ruta = "curiosidades/" + p[L.lang] + "/"
    h = cabecera(L, p["t"][i] + " | TIKITEXTO", p["d"][i], ruta, p["t"][i], COPA_IC)
    h = D.alinear(L, h, ruta, p[L.lang], (p["es"], p["en"]))
    h = h.replace(L.ui["checked"], FECHA[i])
    h = h.replace("</head>", dataset_ld(L, p["t"][i], p["d"][i], ruta, 1903, P.FIN, ["Copas del Rey por club" if es else "Copa del Rey titles per club", "campeón por edición" if es else "winner per edition"]) + "</head>", 1)
    c = lambda x: cl(L, x); top = cuenta(W); ed = len({y for y, x in W})
    primera, ultimo = {}, {}
    for y, x in W: primera.setdefault(x, y); ultimo[x] = y
    un = [x for x, t in top if t == 1]
    rs = S.rachas(W, lambda x: x[1]); rmax = rs[0]
    gaps = sorted(((b - a, x, a, b) for x, t in top for a, b in zip([y for y, z in W if z == x], [y for y, z in W if z == x][1:])), key=lambda g: (-g[0], g[1]))[:6]
    liga = {x for y, x in P.ESP}; solo_copa = [x for x, t in top if x not in liga and x not in ("Club Ciclista de San Sebastián", "Racing de Irún")]
    lt = dict(cuenta(P.ESP))
    por_año = {}
    for y, x in W: por_año.setdefault(y, set()).add(x)
    años_ed = sorted(por_año); reval = sum(1 for a, b in zip(años_ed, años_ed[1:]) if por_año[a] & por_año[b])
    W20 = [x for x in W if x[0] > P.FIN - 20]; t20 = cuenta(W20)
    dobles = [y for y, x in P.ESP if (y, x) in set(W)]
    h += f'<div class="caja">{e(p["d"][i])}</div>\n' + S.SCRIPT
    h += S.h2("Lo más llamativo en 8 datos" if es else "The key findings in 8 numbers")
    h += S.lista([
        (f"{el(c(top[0][0]), True)[:3]}<b>{c(top[0][0])}</b> tiene {top[0][1]} Copas; {el(c(top[1][0]))} le sigue con {top[1][1]} y {el(c(top[2][0]))} con {top[2][1]}." if es else
         f"<b>{c(top[0][0])}</b> have {top[0][1]} Cups; {c(top[1][0])} follow with {top[1][1]} and {c(top[2][0])} with {top[2][1]}."),
        (f"<b>{len(top)} clubes distintos</b> han ganado la Copa, frente a {len(liga)} campeones de Liga: la Copa está mucho más repartida." if es else
         f"<b>{len(top)} different clubs</b> have won the Cup, against {len(liga)} league champions: the Cup is far more widely shared."),
        (f"<b>{len(solo_copa)} clubes</b> ganaron la Copa sin ser nunca campeones de Liga: {', '.join(c(x) for x in solo_copa)}." if es else
         f"<b>{len(solo_copa)} clubs</b> won the Cup without ever being league champions: {', '.join(c(x) for x in solo_copa)}."),
        (f"La racha más larga es de <b>{len(rmax)} Copas seguidas</b>: {el(c(rmax[0][1]))}, de {rmax[0][0]} a {rmax[-1][0]}." if es else
         f"The longest streak is <b>{len(rmax)} Cups in a row</b>: {c(rmax[0][1])}, from {rmax[0][0]} to {rmax[-1][0]}."),
        (f"El campeón revalidó la Copa al año siguiente {reval} veces en {ed} ediciones." if es else f"The holder retained the Cup the following year {reval} times in {ed} editions."),
        (f"La espera más larga entre dos Copas del mismo club es la {del_(c(gaps[0][1]))}: <b>{gaps[0][0]} años</b> ({gaps[0][2]} y {gaps[0][3]})." if es else
         f"The longest wait between two Cups for the same club is {c(gaps[0][1])}'s: <b>{gaps[0][0]} years</b> ({gaps[0][2]} and {gaps[0][3]})."),
        (f"En las últimas 20 ediciones han ganado <b>{len(t20)} clubes distintos</b> ({el(c(t20[0][0]))}, {t20[0][1]}), más del doble que en la Liga en el mismo periodo." if es else
         f"In the last 20 editions <b>{len(t20)} different clubs</b> have won ({c(t20[0][0])}, {t20[0][1]}), more than twice as many as in the league over the same period."),
        (f"<b>{len(dobles)} veces</b> el mismo club ganó Liga y Copa en la misma temporada (el «doblete»)." if es else f"<b>{len(dobles)} times</b> the same club won the league and the Cup in the same season (the 'double')."),
    ])
    assert len(t20) >= 2 * len({x for y, x in P.ESP if y > P.FIN - 20})
    h += S.h2("La historia de la Copa en tres claves" if es else "The history of the Cup in three keys")
    h += S.par(*p["ctx"][i])
    h += S.h2(f"Copas por club ({n} títulos en {ed} ediciones)" if es else f"Cups per club ({n} titles in {ed} editions)")
    h += S.barras("Copas del Rey por club" if es else "Copa del Rey titles per club", [(c(x), t) for x, t in top], color=p["col"])
    h += C.tabla(("Club", "Copas", "Ligas", "Primera Copa", "Última Copa") if es else ("Club", "Cups", "Leagues", "First Cup", "Latest Cup"),
                 [(c(x), t, lt.get(x, 0), primera[x], ultimo[x]) for x, t in top])
    h += S.par(("El Club Ciclista de San Sebastián (1909) es el antecesor de la Real Sociedad y el Racing de Irún (1913), uno de los clubes que se fusionaron para formar el Real Unión; los contamos aparte, como hace el palmarés oficial." if es else
                "Club Ciclista de San Sebastián (1909) was the forerunner of Real Sociedad and Racing de Irún (1913) one of the clubs that merged to form Real Unión; we count them separately, as the official roll of honour does."))
    decs = sorted({y // 10 * 10 for y, x in W})
    h += S.h2("Década a década" if es else "Decade by decade")
    h += S.columnas("Campeones distintos por década" if es else "Different winners per decade", [(dlab(L, d, True), len({x for y, x in W if y // 10 * 10 == d})) for d in decs], color=p["col"])
    h += C.tabla(("Década", "Títulos", "Clubes con más Copas", "Campeones distintos") if es else ("Decade", "Titles", "Clubs with most Cups", "Different winners"),
                 [(dlab(L, d, True), sum(1 for y, x in W if y // 10 * 10 == d), ", ".join(f"{c(x)} ({t})" for x, t in cuenta([w for w in W if w[0] // 10 * 10 == d])[:2]), len({x for y, x in W if y // 10 * 10 == d})) for d in decs])
    h += S.h2("Las rachas más largas" if es else "The longest streaks")
    h += C.tabla(("Club", "Copas seguidas", "Años") if es else ("Club", "Cups in a row", "Years"), [(c(x[0][1]), len(x), f"{x[0][0]} - {x[-1][0]}") for x in rs if len(x) >= 3])
    h += S.h2("Sequías: cuánto se puede tardar en volver a ganarla" if es else "Droughts: how long a club can wait")
    h += C.tabla(("Club", "Entre las Copas de", "Años de espera") if es else ("Club", "Between the Cups of", "Years waited"), [(c(x), f"{a} y {b}" if es else f"{a} and {b}", g) for g, x, a, b in gaps])
    h += S.h2("Copa y Liga: el doblete" if es else "Cup and league: the double")
    dob = cuenta([(y, x) for y, x in P.ESP if (y, x) in set(W)])
    h += C.tabla(("Club", "Dobletes", "Temporadas") if es else ("Club", "Doubles", "Seasons"), [(c(x), t, ", ".join(temp(y) for y, z in P.ESP if z == x and (y, x) in set(W))) for x, t in dob])
    h += S.par((f"El doblete es raro: {len(dobles)} en {len(P.ESP)} temporadas de Liga. Lo han logrado {len(dob)} clubes, y {el(c(dob[0][0]))} es quien más veces lo ha hecho." if es else
                f"The double is rare: {len(dobles)} in {len(P.ESP)} league seasons. {len(dob)} clubs have done it, and {c(dob[0][0])} have done it most often."))
    h += enlaces_ligas(L, None)
    h += S.h2(f"Las {ed} ediciones en una tabla filtrable" if es else f"All {ed} editions in a filterable table")
    cc = {}; filas = []
    for y, x in W: cc[x] = cc.get(x, 0) + 1; filas.append((y, c(x), cc[x]))
    h += S.tabla_f(("Año", "Campeón", "Copa nº del club") if es else ("Year", "Winner", "Club's Cup no."), list(reversed(filas)),
                   "Escribe un club o un año para filtrar; pulsa una cabecera para ordenar." if es else "Type a club or a year to filter; click a header to sort.")
    h += S.h2("Cómo hemos hecho este estudio" if es else "How we made this study")
    h += S.par(("Las cifras las calcula un programa a partir de la lista de campeones de cada edición, contrastada con RSSSF y con el palmarés oficial que publica LaLiga. El año es el de la final: la de la edición de 2020 se jugó en abril de 2021 por la pandemia. Las ediciones de 1910 y 1913 tienen dos campeones cada una, y en 1937 y 1938 no hubo Copa por la Guerra Civil." if es else
                "The figures are computed by a program from the list of winners of each edition, checked against RSSSF and the official roll of honour published by LaLiga. The year is that of the final: the 2020 edition's final was played in April 2021 because of the pandemic. The 1910 and 1913 editions have two winners each, and there was no Cup in 1937 and 1938 because of the Civil War."))
    h += C.faq(L, [
        ("¿Quién ha ganado más Copas del Rey?", "Who has won the most Copa del Rey titles?", f"{el(c(top[0][0]), True)}, con {top[0][1]}; le siguen {el(c(top[1][0]))} ({top[1][1]}) y {el(c(top[2][0]))} ({top[2][1]}).", f"{c(top[0][0])}, with {top[0][1]}; then {c(top[1][0])} ({top[1][1]}) and {c(top[2][0])} ({top[2][1]})."),
        ("¿Quién ganó la Copa del Rey en 2026?", "Who won the 2026 Copa del Rey?", "La Real Sociedad, que venció al Atlético de Madrid en la tanda de penaltis. Fue su tercera Copa (cuarta si se suma la del Club Ciclista de San Sebastián de 1909).", "Real Sociedad, who beat Atlético Madrid on penalties. It was their third Cup (fourth counting Club Ciclista de San Sebastián's in 1909)."),
        ("¿Cuántos equipos distintos han ganado la Copa del Rey?", "How many different clubs have won the Copa del Rey?", f"{len(top)}, contando por separado al Club Ciclista de San Sebastián y al Racing de Irún.", f"{len(top)}, counting Club Ciclista de San Sebastián and Racing de Irún separately."),
        ("¿Desde cuándo se juega la Copa del Rey?", "Since when has the Copa del Rey been played?", "Desde 1903. Es la competición más antigua del fútbol español; la Liga empezó en 1929.", "Since 1903. It is Spanish football's oldest competition; the league began in 1929."),
        ("¿Por qué hay dos campeones en 1910 y 1913?", "Why are there two winners in 1910 and 1913?", "Porque esos años se jugaron dos torneos paralelos organizados por federaciones distintas, y se reconocen los dos.", "Because in those years two parallel tournaments were organised by different federations, and both are recognised.")])
    src = '<a href="https://www.laliga.com/noticias/palmares-copa-del-rey" rel="noopener" target="_blank">LaLiga.com · palmarés de la Copa del Rey</a> · <a href="https://rsssf.org/tabless/spancuphist.html" rel="noopener" target="_blank">RSSSF</a>'
    h += f'<p class="fecha">{"Fuentes" if es else "Sources"}: {src}. {e(FECHA[i])}.</p>\n'
    return ruta, h + pie(L)

# ---------------------------------------------------------------- comparativa
def calc_comp():
    out = {}
    for k in ORDEN:
        W = serie(k); r = calc(k)
        d93 = ventana(W, 1993); t93 = cuenta(d93)
        cambios = lambda V: sum(1 for a, b in zip(V, V[1:]) if a[1] != b[1])
        d20 = ventana(W, P.FIN - 19); d10 = ventana(W, P.FIN - 9)
        out[k] = dict(r=r, n93=len(d93), dist93=len(t93), top93=t93[0], ef93=efectivo(d93), cambios93=cambios(d93), racha93=S.rachas(d93, lambda x: x[1])[0],
                      dist20=len({x for y, x in d20}), top20=cuenta(d20)[0], ef20=efectivo(d20), dist10=len({x for y, x in d10}), top10=cuenta(d10)[0])
    return out

def ucl_por_liga():
    """Copas de Europa y Champions de los clubes de cada liga (lista de curiosidades.CHAMPIONS)"""
    m = {"ES": "ESP", "EN": "ENG", "IT": "ITA", "DE": "ALE", "FR": "FRA"}
    t = {k: 0 for k in ORDEN}; t93 = {k: 0 for k in ORDEN}
    for y, c in C.CHAMPIONS:
        p = S.PAIS_C.get(c)
        if p in m:
            t[m[p]] += 1
            if y >= 1993: t93[m[p]] += 1
    return t, t93

def pagina_comp(L):
    es = L.lang == "es"; i = 0 if es else 1; p = COMP; R = calc_comp()
    ruta = "curiosidades/" + p[L.lang] + "/"
    h = cabecera(L, p["t"][i] + " | TIKITEXTO", p["d"][i], ruta, p["t"][i], p["ic"])
    h = D.alinear(L, h, ruta, p[L.lang], (p["es"], p["en"]))
    h = h.replace(L.ui["checked"], FECHA[i])
    h = h.replace("</head>", dataset_ld(L, p["t"][i], p["d"][i], ruta, 1888, P.FIN, ["campeones distintos" if es else "different champions", "número efectivo de campeones" if es else "effective number of champions"]) + "</head>", 1)
    c = lambda x: cl(L, x); nl = lambda k: LIGAS[k]["nom"][i]; NOM = {k: ("Premier" if k == "ENG" else ("LaLiga" if k == "ESP" else ("Serie A" if k == "ITA" else ("Bundesliga" if k == "ALE" else "Ligue 1")))) for k in ORDEN}
    rank = lambda campo, inv=False: sorted(ORDEN, key=lambda k: ((R[k][campo][1] / R[k]["n93"]) if campo == "top93" else R[k][campo]))
    abierta = rank("ef93")[::-1]; cerrada = rank("ef93")
    n93 = R["ENG"]["n93"]
    assert all(R[k]["n93"] in (n93, n93 - 1) for k in ORDEN)   # Francia: 1992-93 sin campeón
    h += f'<div class="caja">{e(p["d"][i])}</div>\n'
    h += S.h2("La respuesta corta" if es else "The short answer")
    h += S.par((f"Desde 1992-93, el año en que nació la Premier League ({n93} temporadas), la liga más repartida es la <b>{NOM[abierta[0]]}</b>: han ganado {R[abierta[0]]['dist93']} clubes distintos y su número efectivo de campeones es {dec(L, R[abierta[0]]['ef93'])}. La más cerrada es la <b>{NOM[cerrada[0]]}</b>, donde {el(c(R[cerrada[0]]['top93'][0]))} ganó {R[cerrada[0]]['top93'][1]} de las {R[cerrada[0]]['n93']} ({pct(L, R[cerrada[0]]['top93'][1], R[cerrada[0]]['n93'])})." if es else
                f"Since 1992–93, the year the Premier League was born ({n93} seasons), the most open league is <b>{NOM[abierta[0]]}</b>: {R[abierta[0]]['dist93']} different clubs have won it and its effective number of champions is {dec(L, R[abierta[0]]['ef93'])}. The most closed is the <b>{NOM[cerrada[0]]}</b>, where {c(R[cerrada[0]]['top93'][0])} won {R[cerrada[0]]['top93'][1]} of the {R[cerrada[0]]['n93']} ({pct(L, R[cerrada[0]]['top93'][1], R[cerrada[0]]['n93'])})."),
               ("Pero «competida» se puede medir de varias formas, y no todas dan el mismo orden. Aquí van seis medidas calculadas con los palmarés completos y verificados de las cinco ligas." if es else
                "But 'competitive' can be measured in several ways, and they do not all give the same order. Here are six measures computed from the complete, verified rolls of honour of the five leagues."))
    # tabla resumen
    h += S.h2(f"Las cinco ligas desde 1992-93 en una tabla" if es else "The five leagues since 1992–93 in one table")
    filas = [(NOM[k], R[k]["dist93"], f"{c(R[k]['top93'][0])} ({R[k]['top93'][1]})", pct(L, R[k]["top93"][1], R[k]["n93"]), dec(L, R[k]["ef93"]), R[k]["cambios93"], f"{len(R[k]['racha93'])} ({c(R[k]['racha93'][0][1])})")
             for k in abierta]
    h += C.tabla(("Liga", "Campeones distintos", "Club con más títulos", "Peso del dominador", "Nº efectivo de campeones", "Cambios de campeón", "Racha más larga") if es else
                 ("League", "Different champions", "Club with most titles", "Share of the leader", "Effective no. of champions", "Changes of champion", "Longest streak"), filas)
    h += S.par(("Ordenadas de más a menos repartida según el número efectivo de campeones. «Cambios de campeón» cuenta las temporadas en las que el campeón fue distinto del de la temporada anterior: cuantos más, menos previsible es la liga." if es else
                "Ordered from most to least open by effective number of champions. 'Changes of champion' counts the seasons in which the champion differed from the previous season's: the more there are, the less predictable the league."))
    # 1 campeones distintos
    h += S.h2("1. Campeones distintos" if es else "1. Different champions")
    h += S.barras(f"Campeones distintos desde 1992-93" if es else "Different champions since 1992–93", [(NOM[k], R[k]["dist93"]) for k in rank("dist93")[::-1]], color="#2563eb")
    h += S.par(("Es la medida más intuitiva, pero engaña un poco: una liga puede tener muchos campeones distintos y, aun así, uno que gane casi siempre. Por eso conviene mirarla junto al peso del dominador." if es else
                "It is the most intuitive measure, but it is slightly misleading: a league can have many different champions and still have one that almost always wins. That is why it should be read alongside the weight of the leader."))
    # 2 peso del dominador
    h += S.h2("2. Cuánto pesa el club dominante" if es else "2. How much the dominant club weighs")
    h += S.barras("Títulos del club dominante desde 1992-93 (%)" if es else "Titles of the dominant club since 1992–93 (%)", [(f"{NOM[k]} · {c(R[k]['top93'][0])}", round(100 * R[k]["top93"][1] / R[k]["n93"])) for k in rank("top93")], color="#dc2626")
    # 3 número efectivo
    h += S.h2("3. El número efectivo de campeones" if es else "3. The effective number of champions")
    h += S.barras("Número efectivo de campeones desde 1992-93 (×10)" if es else "Effective number of champions since 1992–93 (×10)", [(NOM[k], round(10 * R[k]["ef93"])) for k in abierta], color="#0f9d58")
    h += S.par(("Resume en una cifra cuántos clubes «de verdad» se reparten el título: es el inverso de la suma de los cuadrados de las cuotas de títulos. Si cuatro clubes hubieran ganado exactamente lo mismo, valdría 4. En la gráfica aparece multiplicado por diez para que se lea mejor (35 = 3,5)." if es else
                "It sums up in one figure how many clubs 'really' share the title: it is the inverse of the sum of the squared title shares. If four clubs had won exactly the same, it would be 4. In the chart it is multiplied by ten for readability (35 = 3.5)."))
    # 4 ventanas
    h += S.h2("4. ¿Y en los últimos años?" if es else "4. And in recent years?")
    filas = [(NOM[k], R[k]["dist20"], f"{c(R[k]['top20'][0])} ({R[k]['top20'][1]})", dec(L, R[k]["ef20"]), R[k]["dist10"], f"{c(R[k]['top10'][0])} ({R[k]['top10'][1]})") for k in sorted(ORDEN, key=lambda k: -R[k]["ef20"])]
    h += C.tabla(("Liga", "Campeones distintos (20 temp.)", "Dominador (20 temp.)", "Nº efectivo (20 temp.)", "Campeones distintos (10 temp.)", "Dominador (10 temp.)") if es else
                 ("League", "Different champions (20 seasons)", "Leader (20 seasons)", "Effective no. (20 seasons)", "Different champions (10 seasons)", "Leader (10 seasons)"), filas)
    a20 = max(ORDEN, key=lambda k: R[k]["ef20"]); c20 = min(ORDEN, key=lambda k: R[k]["ef20"])
    h += S.par((f"En las últimas 20 temporadas (2006-07 a 2025-26) la más repartida es la {NOM[a20]} ({dec(L, R[a20]['ef20'])}) y la más cerrada, la {NOM[c20]} ({dec(L, R[c20]['ef20'])})." if es else
                f"Over the last 20 seasons (2006–07 to 2025–26) the most open is the {NOM[a20]} ({dec(L, R[a20]['ef20'])}) and the most closed, the {NOM[c20]} ({dec(L, R[c20]['ef20'])})."))
    # 5 toda la historia
    h += S.h2("5. Toda la historia" if es else "5. The whole history")
    filas = [(NOM[k], R[k]["r"]["n"], R[k]["r"]["distintos"], "%s (%d)" % lider(L, R[k]["r"]["tit"])[:2], dec(L, R[k]["r"]["ef"]), f"{c(R[k]['r']['ult_nuevo'][0])} ({temp(R[k]['r']['ult_nuevo'][1])})")
             for k in sorted(ORDEN, key=lambda k: -R[k]["r"]["ef"])]
    h += C.tabla(("Liga", "Temporadas", "Campeones distintos", "Club con más títulos", "Nº efectivo", "Último campeón nuevo") if es else
                 ("League", "Seasons", "Different champions", "Club with most titles", "Effective no.", "Last first-time champion"), filas)
    h += S.par(("Ojo con las fechas: la liga inglesa empezó en 1888-89 y la Bundesliga en 1963-64, así que las cifras de toda la historia no comparan periodos iguales. Por eso la comparación principal de esta página usa el mismo periodo para las cinco ligas (desde 1992-93)." if es else
                "Mind the dates: the English league started in 1888–89 and the Bundesliga in 1963–64, so the all-time figures do not compare equal periods. That is why the main comparison on this page uses the same period for all five leagues (since 1992–93)."))
    # 6 ultimo nuevo
    h += S.h2("6. ¿Cuánto hace que no sale un campeón nuevo?" if es else "6. How long since a new champion appeared?")
    orden_n = sorted(ORDEN, key=lambda k: -R[k]["r"]["ult_nuevo"][1])
    h += S.lista([(f"<b>{NOM[k]}</b>: {c(R[k]['r']['ult_nuevo'][0])} en {temp(R[k]['r']['ult_nuevo'][1])} (hace {P.FIN - R[k]['r']['ult_nuevo'][1]} temporadas)." if es else
                   f"<b>{NOM[k]}</b>: {c(R[k]['r']['ult_nuevo'][0])} in {temp(R[k]['r']['ult_nuevo'][1])} ({P.FIN - R[k]['r']['ult_nuevo'][1]} seasons ago).") for k in orden_n])
    ultn = orden_n[0]
    h += S.par((f"Una paradoja: la liga más cerrada por reparto del título, la {NOM[ultn]}, es la que ha tenido el campeón nuevo más reciente. Que el dominador gane casi siempre no impide que, de vez en cuando, aparezca un campeón inesperado." if es else
                f"A paradox: the league that is most closed by title spread, the {NOM[ultn]}, is the one with the most recent first-time champion. A dominant club winning almost every year does not stop an unexpected champion from appearing now and then.") if ultn == cerrada[0] else "")
    # Europa
    t, t93 = ucl_por_liga()
    h += S.h2("Bonus: ¿la liga más competida es también la más fuerte en Europa?" if es else "Bonus: is the most competitive league also the strongest in Europe?")
    h += C.tabla(("Liga", "Copas de Europa y Champions de sus clubes", "Desde 1992-93") if es else ("League", "European Cups and Champions Leagues of its clubs", "Since 1992–93"), [(NOM[k], t[k], t93[k]) for k in sorted(ORDEN, key=lambda k: -t[k])])
    clubs_ucl = {k: len({c_ for y_, c_ in C.CHAMPIONS if S.PAIS_C.get(c_) == {"ESP": "ES", "ENG": "EN", "ITA": "IT", "ALE": "DE", "FRA": "FR"}[k]}) for k in ORDEN}
    eu1 = max(ORDEN, key=lambda k: t[k]); euc = max(ORDEN, key=lambda k: clubs_ucl[k])
    assert eu1 == "ESP" and euc == "ENG"
    h += S.par((f"No necesariamente. La {NOM[eu1]}, una de las más concentradas en su campeonato, es la que más títulos europeos suma ({t[eu1]}), pero los ganaron solo {clubs_ucl[eu1]} clubes. Los {t[euc]} de la liga inglesa se reparten entre {clubs_ucl[euc]} clubes distintos, el máximo de las cinco. La Copa de Europa mide la fuerza de los mejores; el reparto del título nacional mide la igualdad entre todos, y son cosas distintas." if es else
                f"Not necessarily. {NOM[eu1]}, one of the most concentrated domestically, has the most European titles ({t[eu1]}), but only {clubs_ucl[eu1]} clubs won them. England's {t[euc]} are shared among {clubs_ucl[euc]} different clubs, the most of the five. The European Cup measures the strength of the best clubs; the spread of the domestic title measures equality among all of them, and they are different things."))
    h += S.h2("Los estudios de cada liga" if es else "The study of each league")
    h += S.lista([f'<a href="{L.url("curiosidades/" + LIGAS[k][L.lang] + "/")}">{e(LIGAS[k]["t"][i])}</a>' for k in ORDEN])
    h += S.h2("Cómo hemos hecho esta comparativa" if es else "How we made this comparison", "metodo")
    h += S.par(("Usamos los palmarés completos de las cinco ligas (contrastados con RSSSF y con los recuentos oficiales). En Alemania solo cuenta la Bundesliga (desde 1963-64), porque antes el campeón salía de una fase final entre campeones regionales. En la liga inglesa se cuentan juntas la First Division y la Premier League, que son la misma máxima categoría. Las Copas de Europa salen de nuestra lista de campeones de la Copa de Europa y la Champions League, contrastada con UEFA.com." if es else
                "We use the complete rolls of honour of the five leagues (checked against RSSSF and the official title counts). In Germany only the Bundesliga counts (since 1963–64), because before that the champion came from a final round between regional champions. In England the First Division and the Premier League are counted together, as they are the same top division. The European Cups come from our list of European Cup and Champions League winners, checked against UEFA.com."),
               ("Un programa calcula todas las cifras a partir de la lista de campeones, sin nada escrito a mano. Una racha son los títulos seguidos de un mismo club; las temporadas sin campeón (guerras, títulos revocados) no la cortan, porque nadie más ganó en medio. Una sequía es el tiempo entre dos títulos del mismo club. El número efectivo de campeones es el inverso de la suma de los cuadrados de las cuotas de títulos (índice de Herfindahl): si diez clubes hubieran ganado lo mismo valdría 10, y si ganara siempre el mismo, 1." if es else
                "A program computes every figure from the list of champions, with nothing typed by hand. A streak is a run of consecutive titles by the same club; seasons without a champion (wars, revoked titles) do not break it, because nobody else won in between. A drought is the time between two titles of the same club. The effective number of champions is the inverse of the sum of the squared title shares (Herfindahl index): if ten clubs had won the same it would be 10, and if the same club always won, 1."))
    h += C.faq(L, [
        ("¿Cuál es la liga más competida de Europa?", "Which is the most competitive league in Europe?",
         f"Por reparto del título desde 1992-93, la {NOM[abierta[0]]}: {R[abierta[0]]['dist93']} campeones distintos y un número efectivo de campeones de {dec(L, R[abierta[0]]['ef93'])}, el más alto de las cinco grandes ligas.",
         f"By how widely the title is shared since 1992–93, the {NOM[abierta[0]]}: {R[abierta[0]]['dist93']} different champions and an effective number of champions of {dec(L, R[abierta[0]]['ef93'])}, the highest of the big five leagues."),
        ("¿Cuál es la liga menos competida de las cinco grandes?", "Which is the least competitive of the big five leagues?",
         f"La {NOM[cerrada[0]]}: {el(c(R[cerrada[0]]['top93'][0]))} ha ganado {R[cerrada[0]]['top93'][1]} de los {R[cerrada[0]]['n93']} títulos desde 1992-93.",
         f"The {NOM[cerrada[0]]}: {c(R[cerrada[0]]['top93'][0])} have won {R[cerrada[0]]['top93'][1]} of the {R[cerrada[0]]['n93']} titles since 1992–93."),
        ("¿Qué liga ha tenido más campeones distintos?", "Which league has had the most different champions?",
         f"Desde 1992-93, la {NOM[rank('dist93')[-1]]} ({R[rank('dist93')[-1]]['dist93']}). En toda su historia, la liga inglesa ({R['ENG']['r']['distintos']} desde 1888-89).",
         f"Since 1992–93, the {NOM[rank('dist93')[-1]]} ({R[rank('dist93')[-1]]['dist93']}). Over its whole history, the English league ({R['ENG']['r']['distintos']} since 1888–89)."),
        ("¿Qué es el número efectivo de campeones?", "What is the effective number of champions?",
         "Una medida de concentración: el inverso de la suma de los cuadrados de las cuotas de títulos. Dice cuántos campeones con el mismo número de títulos darían un reparto igual de concentrado que el real.",
         "A concentration measure: the inverse of the sum of the squared title shares. It tells how many champions with the same number of titles would give a split as concentrated as the real one."),
    ])
    h += f'<p class="fecha">{"Fuentes" if es else "Sources"}: RSSSF, LaLiga, Premier League, Lega Serie A, Bundesliga (DFL), Ligue 1 (LFP) y UEFA.com. {e(FECHA[i])}.</p>\n'
    return ruta, h + pie(L)

if __name__ == "__main__":
    out = []
    for lg in LANGS:
        L = Idioma(lg)
        pags = [pagina_liga(L, k) for k in ORDEN] + [pagina_comp(L), pagina_copa(L)]
        for ruta, cont in pags:
            cont = C.con_huecos(L, cont)
            slug = ruta.rstrip("/").split("/")[-1]
            if os.path.exists(os.path.join(C.RAIZ, "img", "og", slug + ".png")):   # imagen para compartir propia (tools/og_estudios.py)
                cont = cont.replace("https://tikitexto.com/icons/og-tikitexto.png", "https://tikitexto.com/img/og/" + slug + ".png")
            d = os.path.join(C.RAIZ, L.prefix + ruta); os.makedirs(d, exist_ok=True)
            open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(cont)
            out.append(L.prefix + ruta)
    print(len(out), "páginas"); print("\n".join(out))
