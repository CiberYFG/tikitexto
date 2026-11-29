# -*- coding: utf-8 -*-
"""Artículos largos (parte P, 29-nov-2026): historia de la Bundesliga, historia de la Ligue 1 y guía de cómo funcionan las
cinco grandes ligas. Texto propio de TIKITEXTO. Hechos históricos estables; los palmarés se apoyan en tools/ligas_palmares.py
(contrastado con RSSSF y los recuentos oficiales). Revisar tras cada temporada: campeones, número de equipos y reglas de descenso."""

DFL = ("Bundesliga (DFL)", "https://www.bundesliga.com/")
DFB = ("DFB (Federación Alemana de Fútbol)", "https://www.dfb.de/")
LFP = ("Ligue 1 (LFP)", "https://ligue1.com/")
FFF = ("FFF (Federación Francesa de Fútbol)", "https://www.fff.fr/")
UEFA = ("UEFA.com", "https://www.uefa.com/")
PREMIER = ("Premier League", "https://www.premierleague.com/")
LALIGA = ("LaLiga", "https://www.laliga.com/")
SERIEA = ("Lega Serie A", "https://www.legaseriea.it/")
RSSSF = ("RSSSF (archivo de estadísticas del fútbol)", "https://www.rsssf.org/")

BUNDESLIGA = dict(
    slug="historia-de-la-bundesliga-de-1963-a-hoy-bayern-gladbach-dortmund-y-leverkusen",
    titulo="Historia de la Bundesliga: de 1963 al Bayern de las once ligas y el Leverkusen invicto",
    desc="Cómo nació la Bundesliga en 1963, la rivalidad Bayern-Gladbach de los setenta, la llegada de los clubes del Este en 1991, la regla del 50+1, la racha de once títulos del Bayern y el Leverkusen invicto de 2023-24.",
    resumen="Alemania fue de las últimas grandes potencias en tener una liga nacional, y aun así la Bundesliga se ha convertido en una de las más seguidas del mundo. Este repaso cuenta cómo nació, qué equipos marcaron cada época y qué la hace distinta: estadios llenos, socios con voz y un campeón casi siempre bávaro.",
    enlaces=[("Todos los campeones y la racha del Bayern en datos", "/curiosidades/estadisticas-bundesliga-campeones-1964-2026/"), ("¿Qué liga es más competida?", "/curiosidades/que-liga-es-mas-competida-comparativa-grandes-ligas/")],
    secciones=[
        ("Una liga nacional que llegó tarde", [
            "Hasta los años sesenta, Alemania no tenía una liga nacional. Los clubes jugaban en ligas regionales (Oberligas) y el campeón de Alemania salía de una fase final entre los mejores de cada región, un sistema que se usaba desde 1903, cuando el VfB Leipzig ganó el primer título. Los jugadores eran, oficialmente, aficionados o semiprofesionales, y muchos de los mejores se marchaban a Italia o España, donde cobraban más.",
            "El cambio llegó tras el Mundial de 1962, en el que la selección cayó en cuartos de final. El 28 de julio de 1962, en un congreso en Dortmund, la federación alemana (DFB) votó crear una liga profesional única. La Bundesliga arrancó el 24 de agosto de 1963 con 16 clubes elegidos por sus resultados deportivos, su situación económica y su peso regional. El 1. FC Köln fue el primer campeón, en la temporada 1963-64, y la liga pasó a 18 equipos en 1965-66, el número que mantiene hoy.",
        ]),
        ("Los setenta: Bayern contra Gladbach", [
            "La primera gran rivalidad de la Bundesliga fue entre dos estilos. El Borussia Mönchengladbach de Hennes Weisweiler jugaba un fútbol ofensivo y joven, con Günter Netzer y Berti Vogts; el Bayern de Múnich, recién ascendido en 1965, tenía la columna vertebral de la selección: Sepp Maier en la portería, Franz Beckenbauer como líbero y Gerd Müller en el área. Entre 1969 y 1977 se repartieron casi todos los títulos: el Gladbach ganó cinco y el Bayern cuatro, con tres seguidos entre 1972 y 1974.",
            "Gerd Müller dejó récords que duraron décadas: marcó 40 goles en la temporada 1971-72, una cifra que nadie superó hasta que Robert Lewandowski hizo 41 en 2020-21, y terminó su carrera con 365 goles en la Bundesliga, todavía el máximo histórico. En 1971 la liga vivió también su gran escándalo, un amaño de partidos en la lucha por el descenso que acabó con sanciones a jugadores, directivos y clubes.",
        ]),
        ("De Hamburgo a Kaiserslautern: los años de la variedad", [
            "En los años ochenta y noventa el título viajó más. El Hamburgo, con Ernst Happel en el banquillo, ganó la liga en 1981-82 y 1982-83 y la Copa de Europa de 1983; el Werder Bremen de Otto Rehhagel fue campeón en 1987-88 y 1992-93; el Stuttgart ganó en 1983-84 y 1991-92, y el Borussia Dortmund de Ottmar Hitzfeld encadenó dos títulos (1994-95 y 1995-96) antes de ganar la Champions de 1997.",
            "La historia más sorprendente la firmó el Kaiserslautern: ascendió en 1997 y, con Rehhagel como entrenador, fue campeón en 1997-98, su primera temporada de vuelta en Primera, algo que no ha vuelto a pasar. Mientras tanto, la reunificación de Alemania llevó a la liga a los clubes del Este: en 1991-92 se jugó con 20 equipos para acoger al Hansa Rostock y al Dynamo Dresden, y a partir de la temporada siguiente se volvió a los 18.",
        ]),
        ("La era del Bayern: once títulos seguidos", [
            "Desde finales de los noventa el Bayern ha ganado la gran mayoría de las Bundesligas. El Borussia Dortmund de Jürgen Klopp fue la gran excepción, con dos títulos seguidos (2010-11 y 2011-12), igual que el Wolfsburgo en 2008-09. Después, el Bayern ganó once ligas consecutivas entre 2012-13 y 2022-23, un récord en las cinco grandes ligas europeas, con entrenadores tan distintos como Jupp Heynckes, Pep Guardiola, Carlo Ancelotti, Hansi Flick o Julian Nagelsmann.",
            "La racha se cortó en 2023-24 de la forma más llamativa: el Bayer Leverkusen de Xabi Alonso ganó su primera Bundesliga sin perder un solo partido de liga, algo que ningún equipo había logrado antes en la competición. El Bayern recuperó el título en 2024-25 y lo revalidó en 2025-26, y con ese ya suma 35 campeonatos de Alemania: 34 en la Bundesliga y el de 1932.",
        ]),
        ("El fútbol alemán más allá del Bayern", [
            "Que el título casi siempre acabe en Múnich no significa que la liga sea aburrida por debajo. El Borussia Dortmund es el gran rival de las últimas décadas: además de sus títulos, jugó en 2013 la primera final de la Champions entre dos clubes alemanes, en Wembley, contra el Bayern. El RB Leipzig, fundado en 2009, llegó a la Bundesliga en 2016 y fue subcampeón en su primera temporada, una subida tan rápida como discutida por su vínculo con una empresa.",
            "También hay historias de clubes modestos. El Union Berlin, del este de la capital, ascendió por primera vez en 2019 y cuatro años después jugaba la Champions League. El Friburgo mantuvo durante más de una década al mismo entrenador, Christian Streich, y se convirtió en ejemplo de estabilidad, y el Heidenheim, un club de una ciudad pequeña, debutó en la Bundesliga en 2023 y llegó a jugar en Europa. Son casos que explican por qué los estadios se llenan aunque el campeón parezca escrito.",
        ]),
        ("Lo que hace distinta a la Bundesliga", [
            "La seña de identidad más conocida es la regla del 50+1: los socios del club deben conservar la mayoría de los votos, de modo que un inversor no puede hacerse con el control total. Hay excepciones históricas para clubes ligados durante décadas a una empresa, como el Bayer Leverkusen y el Wolfsburgo. La regla se asocia a otro rasgo de la liga: entradas más baratas que en otras grandes ligas, gradas de pie en muchos estadios y algunas de las asistencias medias más altas del mundo, con el muro amarillo del Dortmund como imagen más famosa.",
            "El formato también tiene detalles propios. Descienden dos equipos directamente, y el 16.º juega una promoción a doble partido (la «Relegation») contra el tercero de la 2. Bundesliga, un sistema que se recuperó en 2008-09. Y la temporada se detiene unas semanas en invierno, alrededor de Navidad, una pausa que la Premier League, por ejemplo, no tiene.",
        ]),
    ],
    fuentes=[DFL, DFB, RSSSF, UEFA],
    relac=["quien-es-el-dueno-de-un-club-de-futbol-socios-regla-50-1-sad-y-multipropiedad", "historia-de-la-premier-league-de-1992-a-hoy-invencibles-leicester-y-globalizacion", "historia-de-la-serie-a-y-el-calcio-del-catenaccio-al-calciopoli-y-la-actualidad", "como-funcionan-las-cinco-grandes-ligas-equipos-descensos-plazas-europeas-y-calendario"],
    faq=[
        ("¿Cuándo se fundó la Bundesliga?", "", "La DFB aprobó su creación el 28 de julio de 1962 y la primera jornada se jugó el 24 de agosto de 1963, con 16 clubes.", ""),
        ("¿Quién fue el primer campeón de la Bundesliga?", "", "El 1. FC Köln, en la temporada 1963-64.", ""),
        ("¿Quién ha ganado más Bundesligas?", "", "El Bayern de Múnich, con 34 Bundesligas hasta 2025-26 (35 títulos de campeón de Alemania contando el de 1932).", ""),
        ("¿Qué es la regla del 50+1?", "", "La norma de la liga alemana que obliga a que los socios del club conserven la mayoría de los votos, para que ningún inversor externo tome el control.", ""),
        ("¿Cuántos equipos descienden en la Bundesliga?", "", "Dos directamente; el 16.º juega una eliminatoria de promoción a ida y vuelta contra el tercero de la 2. Bundesliga.", ""),
    ],
)

LIGUE1 = dict(
    slug="historia-de-la-ligue-1-del-stade-de-reims-al-psg-saint-etienne-marsella-y-lyon",
    titulo="Historia de la Ligue 1: del Stade de Reims y el Saint-Étienne al Lyon y el PSG",
    desc="Cómo nació el campeonato profesional francés en 1932, el Reims de Kopa, los Verts del Saint-Étienne, el Marsella campeón de Europa y el título retirado de 1993, los siete títulos seguidos del Lyon y la era del PSG.",
    resumen="La liga francesa ha tenido un dueño distinto en casi cada época: Reims en los cincuenta, Saint-Étienne en los setenta, Marsella a principios de los noventa, Lyon en los dos mil y el PSG desde 2013. Este artículo recorre esas eras y explica por qué Francia, gran cantera de futbolistas, ha tenido durante años una liga más modesta que su selección.",
    enlaces=[("Todos los campeones de la Ligue 1 en datos", "/curiosidades/estadisticas-ligue-1-campeones-1933-2026/"), ("¿Qué liga es más competida?", "/curiosidades/que-liga-es-mas-competida-comparativa-grandes-ligas/")],
    secciones=[
        ("Los orígenes: profesionalismo en 1932", [
            "Francia tuvo campeonatos regionales y torneos de federaciones rivales desde finales del siglo XIX, pero el campeonato profesional nacional no llegó hasta la temporada 1932-33. Se llamó Division Nationale y su primer campeón fue el Olympique Lillois, uno de los clubes que más tarde se fusionarían para formar el actual Lille. El torneo se interrumpió durante la Segunda Guerra Mundial: los campeonatos de esos años se jugaron por zonas y no se consideran oficiales.",
            "El nombre ha cambiado varias veces: Division Nationale, Division 1 y, desde 2002, Ligue 1. La organiza la Liga de Fútbol Profesional (LFP). Un rasgo curioso es que uno de sus clubes no es francés: el AS Monaco representa al Principado de Mónaco y ha sido campeón ocho veces.",
        ]),
        ("El Reims de Kopa y los «Verts» del Saint-Étienne", [
            "El primer gran equipo de la posguerra fue el Stade de Reims, que ganó seis títulos entre 1949 y 1962 y jugó dos finales de la Copa de Europa (1956 y 1959), ambas perdidas ante el Real Madrid. Allí jugaron Raymond Kopa, Balón de Oro de 1958, y Just Fontaine, que marcó 13 goles en el Mundial de 1958, todavía el récord en una sola edición.",
            "Después llegó el Saint-Étienne, «les Verts», que ganó diez ligas entre 1957 y 1981, siete de ellas entre 1967 y 1976. Su equipo de los setenta llegó a la final de la Copa de Europa de 1976 en Glasgow, perdida 1-0 ante el Bayern, y se convirtió en un fenómeno popular en todo el país. Durante décadas, sus diez títulos fueron el récord de la liga francesa. En la misma época el Nantes, con su «jeu à la nantaise» de pases cortos y movimiento, ganó ocho ligas entre 1965 y 2001.",
        ]),
        ("El Marsella de Tapie y el título que nunca se entregó", [
            "A finales de los ochenta, el Olympique de Marsella del empresario Bernard Tapie reunió a figuras como Jean-Pierre Papin, Chris Waddle o Didier Deschamps y ganó cuatro ligas seguidas (1988-89 a 1991-92). En 1993 se convirtió en el primer club francés en ganar la Champions League, al vencer 1-0 al Milan en Múnich.",
            "Pocos días antes de esa final había jugado un partido de liga contra el Valenciennes que destapó un caso de compra de jugadores rivales, conocido como «VA-OM». La justicia deportiva retiró al Marsella el título de liga de 1992-93, que quedó sin adjudicar, y el club fue descendido administrativamente. La Champions League, en cambio, no se le retiró.",
        ]),
        ("Los siete títulos seguidos del Lyon", [
            "El Olympique de Lyon, que nunca había sido campeón, ganó su primera liga en 2001-02 y no la soltó hasta 2007-08: siete títulos seguidos, el récord de la liga francesa. Lo hizo con un modelo de gestión muy elogiado, basado en vender caro y reinvertir bien, y con jugadores como Juninho Pernambucano, famoso por sus lanzamientos de falta, Michael Essien o Karim Benzema, formado en la cantera.",
            "Tras el Lyon vino una etapa más abierta: el Bordeaux de Laurent Blanc ganó en 2008-09, el Marsella en 2009-10, el Lille en 2010-11 y el Montpellier, que nunca había sido campeón, en 2011-12, con Olivier Giroud como máximo goleador.",
        ]),
        ("La era del PSG", [
            "En 2011 el fondo Qatar Sports Investments compró el París Saint-Germain y cambió el mapa del fútbol francés. Con fichajes como Zlatan Ibrahimović, Neymar, que llegó en 2017 por 222 millones de euros, el traspaso más caro de la historia, o Kylian Mbappé, el PSG ha ganado doce de las catorce ligas entre 2012-13 y 2025-26. Solo el Mónaco (2016-17), con un Mbappé de 18 años, y el Lille (2020-21) le arrebataron el título en ese tiempo.",
            "Con el título de 2025-26, el quinto seguido, el PSG llegó a 14 y superó al Saint-Étienne como club con más campeonatos de Francia. En Europa, el club ganó por fin la Champions League en 2025 y la revalidó en 2026. Mientras tanto, la Ligue 1 redujo su número de equipos de 20 a 18 a partir de la temporada 2023-24.",
        ]),
        ("Estadios y rivalidades", [
            "El partido más esperado del año es «Le Classique», el PSG-Olympique de Marsella, que enfrenta a la capital con la gran ciudad del sur y a los dos clubes franceses campeones de Europa. El Stade Vélodrome de Marsella, con unos 67.000 asientos, es el mayor estadio de club del país, y su ambiente es famoso en toda Europa; el PSG juega en el Parc des Princes, un estadio más pequeño pero con una grada muy ruidosa.",
            "Hay otras rivalidades con mucha historia. El «Derby du Nord» enfrenta al Lens y al Lille, dos ciudades mineras e industriales separadas por pocos kilómetros, y el derbi del Ródano, entre el Lyon y el Saint-Étienne, es uno de los más intensos del país por la cercanía y por la lucha de ambos clubes por ser el más grande de la región. El Saint-Étienne, además, conserva una de las aficiones más fieles de Francia aunque haya pasado temporadas en segunda división.",
        ]),
        ("Una liga que exporta talento", [
            "Francia es una de las mayores canteras del mundo: campeona del mundo en 1998 y 2018 y finalista en 2006 y 2022, forma a muchos de los jugadores que después triunfan en Inglaterra, España, Italia o Alemania. Para los clubes franceses, vender bien a sus jóvenes es parte esencial del negocio, y eso explica que la liga, con excepción del PSG, compita con presupuestos más modestos que los de las otras grandes ligas.",
            "El sistema de descenso refleja el nuevo tamaño de la liga: con 18 equipos, bajan dos directamente y el 16.º juega una eliminatoria de promoción («barrage») contra un equipo de la Ligue 2.",
        ]),
    ],
    fuentes=[LFP, FFF, RSSSF, UEFA],
    relac=["historia-de-la-champions-league-de-la-copa-de-europa-a-hoy", "historia-de-la-bundesliga-de-1963-a-hoy-bayern-gladbach-dortmund-y-leverkusen", "historia-del-futbol-en-espana-de-los-primeros-clubes-a-laliga", "como-funcionan-las-cinco-grandes-ligas-equipos-descensos-plazas-europeas-y-calendario"],
    faq=[
        ("¿Desde cuándo existe la Ligue 1?", "", "El campeonato profesional francés empezó en 1932-33; se llama Ligue 1 desde 2002.", ""),
        ("¿Qué club tiene más ligas francesas?", "", "El París Saint-Germain, con 14 títulos hasta 2025-26, por delante del Saint-Étienne (10) y el Marsella (9).", ""),
        ("¿Por qué no tiene campeón la temporada 1992-93?", "", "Porque el título se retiró al Olympique de Marsella por el caso de compra de partidos VA-OM y no se adjudicó a ningún otro club.", ""),
        ("¿Cuántos equipos juegan la Ligue 1?", "", "18 desde la temporada 2023-24; antes eran 20.", ""),
        ("¿Juega el Mónaco en la liga francesa?", "", "Sí. El AS Monaco, del Principado de Mónaco, juega en la liga francesa y ha sido campeón ocho veces.", ""),
    ],
)

GUIA = dict(
    slug="como-funcionan-las-cinco-grandes-ligas-equipos-descensos-plazas-europeas-y-calendario",
    titulo="Cómo funcionan las cinco grandes ligas: equipos, descensos, plazas europeas y calendario",
    desc="Guía práctica de LaLiga, Premier League, Serie A, Bundesliga y Ligue 1: cuántos equipos juegan, cuántos descienden y cómo son las promociones, cómo se reparten las plazas de Champions y qué diferencia a cada calendario.",
    resumen="Las cinco grandes ligas europeas se parecen mucho (todos contra todos, tres puntos por victoria), pero cada una tiene sus reglas: número de equipos, promociones de descenso, criterios de desempate, límites de jugadores extracomunitarios o la pausa de invierno. Esta guía las explica una a una para que entiendas cualquier clasificación.",
    enlaces=[("¿Qué liga es más competida? Comparativa con datos", "/curiosidades/que-liga-es-mas-competida-comparativa-grandes-ligas/"), ("Cuándo nació cada liga", "/curiosidades/ligas/")],
    secciones=[
        ("Lo que tienen en común", [
            "Las cinco grandes ligas —LaLiga en España, la Premier League en Inglaterra, la Serie A en Italia, la Bundesliga en Alemania y la Ligue 1 en Francia— se juegan con el mismo sistema básico: todos los equipos se enfrentan dos veces, una en casa y otra fuera, y gana el que más puntos suma al final. Cada victoria vale tres puntos, el empate uno y la derrota ninguno. Inglaterra adoptó los tres puntos en 1981 y el resto de grandes ligas lo hizo a mediados de los noventa, después de que la FIFA lo usara en el Mundial de 1994.",
            "Todas tienen ascensos y descensos con su segunda división y reparten plazas para las competiciones de la UEFA (Champions League, Europa League y Conference League) según la posición final. Lo que cambia de una a otra es el tamaño, la forma de descender y algunos detalles del calendario y del reglamento.",
        ]),
        ("Cuántos equipos juegan en cada liga", [
            "LaLiga, la Premier League y la Serie A tienen 20 equipos, así que cada uno juega 38 jornadas. La Bundesliga tiene 18 desde 1965-66 (salvo en 1991-92, cuando fueron 20 para acoger a dos clubes del Este) y juega 34 jornadas. La Ligue 1 también tiene 18 equipos y 34 jornadas desde la temporada 2023-24; antes eran 20.",
            "Esa diferencia importa más de lo que parece: con menos partidos de liga, los clubes alemanes y franceses tienen algo más de margen en el calendario, y con menos equipos cada partido pesa más en la clasificación. A cambio, los estadios juegan menos fechas en casa y los ingresos por taquilla de liga son menores.",
        ]),
        ("Cuántos descienden y cómo son las promociones", [
            "En LaLiga, la Premier League y la Serie A bajan los tres últimos directamente. Por arriba, de la segunda división suben dos equipos de forma directa y un tercero sale de una eliminatoria de promoción entre los siguientes clasificados: en Inglaterra, la final del «play-off» de la Championship se juega en Wembley y se considera uno de los partidos más valiosos del mundo por el dinero que da subir. En Italia, desde 2022-23 un empate a puntos por el título o por evitar el descenso se resuelve en el campo, con un desempate («spareggio»), en lugar de mirar los resultados entre los implicados, aunque el reglamento prevé excepciones, por ejemplo cuando uno de los equipos juega una final europea.",
            "En la Bundesliga y la Ligue 1, con 18 equipos, descienden dos directamente y el 16.º juega una promoción a doble partido contra un equipo de segunda: en Alemania contra el tercero de la 2. Bundesliga (la «Relegation») y en Francia contra el ganador de las eliminatorias de la Ligue 2 (el «barrage»). Es una última oportunidad que da muchas emociones en mayo.",
        ]),
        ("Si hay empate a puntos", [
            "Los criterios de desempate cambian según el país, y conocerlos evita sustos al leer una clasificación. En LaLiga, si dos equipos acaban igualados se mira primero el enfrentamiento directo entre ellos y después la diferencia de goles general. En la Premier League manda primero la diferencia de goles general, luego los goles marcados y después los resultados entre los implicados. La Bundesliga también da prioridad a la diferencia de goles y a los goles marcados.",
            "Por eso un mismo empate puede resolverse de forma distinta en Madrid que en Londres. En nuestro artículo sobre cómo se decide quién gana la liga explicamos los criterios con más detalle y con ejemplos de temporadas que se resolvieron así.",
        ]),
        ("Cómo se reparten las plazas europeas", [
            "El número de plazas para la Champions League depende del ranking de la UEFA, que mide los resultados de los clubes de cada país en las competiciones europeas de los últimos cinco años. Las cuatro federaciones mejor clasificadas reciben cuatro plazas directas para la fase de liga de la Champions; la quinta recibe tres directas y una para la fase previa. En las últimas temporadas España, Inglaterra, Italia y Alemania han ocupado esos cuatro primeros puestos y Francia el quinto, aunque el orden puede cambiar.",
            "Desde la temporada 2024-25, además, las dos federaciones cuyos clubes obtuvieron mejores resultados en Europa la temporada anterior reciben una plaza extra para la Champions (las «plazas por rendimiento europeo»), que va al siguiente clasificado de la liga. Las plazas de Europa League y Conference League se reparten entre los siguientes clasificados y el campeón de copa, con reglas que cambian si ese campeón ya se ha clasificado por la liga.",
        ]),
        ("Calendario, pausa de invierno y extranjeros", [
            "El calendario también tiene personalidad. La Premier League es famosa por jugar en Navidad, con el «Boxing Day» del 26 de diciembre como jornada tradicional, mientras que la Bundesliga se detiene varias semanas en invierno y LaLiga y la Serie A suelen hacer una pausa más corta en esas fechas. Las cinco paran durante las ventanas internacionales de la FIFA, cuando los jugadores se van con sus selecciones.",
            "Las reglas sobre extranjeros son distintas en cada país. En LaLiga cada club puede inscribir como máximo tres jugadores extracomunitarios. En la Premier League, tras la salida del Reino Unido de la Unión Europea, los futbolistas extranjeros necesitan un permiso de trabajo que se concede por puntos (partidos internacionales, nivel del club de origen…), y cada plantilla de 25 debe incluir ocho jugadores formados en clubes ingleses o galeses. En Alemania, las plantillas deben tener un mínimo de jugadores formados en el país, y la UEFA exige algo parecido en sus competiciones.",
        ]),
        ("Cómo se reparte el dinero de la televisión", [
            "La gran diferencia económica entre las ligas está en los derechos de televisión. La Premier League vende sus derechos de forma conjunta desde su creación en 1992 y reparte una parte importante a partes iguales entre los veinte clubes, por eso incluso los equipos recién ascendidos ingresan más que muchos clubes de otras ligas. LaLiga pasó a la venta centralizada en 2015, por ley, después de años en los que cada club negociaba lo suyo y los grandes se llevaban mucho más que el resto.",
            "La Serie A, la Bundesliga y la Ligue 1 también venden sus derechos de forma colectiva, con repartos que combinan una parte igual para todos, otra por resultados deportivos y otra por audiencia o historia. Esas diferencias de reparto ayudan a explicar por qué unas ligas son más igualadas que otras, algo que medimos con datos en nuestra comparativa de las cinco grandes ligas.",
        ]),
    ],
    fuentes=[LALIGA, PREMIER, SERIEA, DFL, LFP, UEFA],
    relac=["como-se-decide-quien-gana-la-liga-desempates", "formatos-de-competicion-liga-copa-y-playoff", "champions-europa-league-conference-league-diferencias", "calendario-del-futbol-temporadas-ventanas-de-fichajes-y-fechas-fifa"],
    faq=[
        ("¿Cuántos equipos juegan en cada una de las cinco grandes ligas?", "", "LaLiga, Premier League y Serie A, 20 (38 jornadas); Bundesliga y Ligue 1, 18 (34 jornadas).", ""),
        ("¿Cuántos equipos descienden en LaLiga, la Premier y la Serie A?", "", "Tres en cada una, directamente.", ""),
        ("¿Cuántos equipos descienden en la Bundesliga y la Ligue 1?", "", "Dos directamente; el 16.º juega una promoción contra un equipo de segunda división.", ""),
        ("¿Cuántos equipos de cada liga van a la Champions?", "", "Depende del ranking de la UEFA: las cuatro mejores federaciones tienen cuatro plazas directas y, desde 2024-25, las dos con mejor rendimiento europeo la temporada anterior reciben una más.", ""),
        ("¿Cuántos extracomunitarios puede tener un equipo de LaLiga?", "", "Tres como máximo en la plantilla inscrita.", ""),
    ],
)

ARTICULOS_P = [BUNDESLIGA, LIGUE1, GUIA]
