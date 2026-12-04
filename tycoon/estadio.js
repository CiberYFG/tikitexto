/* ESTADIO TYCOON · segundo juego del Mundo Tycoon de TIKITEXTO (BASE: la idea y un primer tramo jugable; no está acabado)
   Construyes tu estadio grada a grada. Cada 20 s hay día de partido: entra gente (la que cabe y la que quiere venir) y se factura entrada,
   bar, tienda y aparcamiento. Las obras tardan (también sin conexión). Tocar las gradas anima al público y un dirigible dorado cruza de vez en cuando.
   Economía pura en estadio_eco.js (probada con un bot: ~80-110 min para completar todo lo de esta base). Todo se dibuja en <canvas> con código propio:
   sin escudos, fotos ni marcas. Textos en 6 idiomas dentro de este archivo. */
import { E, ITEMS, ORDEN, CATS, CAT_N, lv, cap, atractivo, demanda, asistencia, prima, entrada, porFan, porPartido, porSeg, valorToque, precio, nivelDe, maxDe, disponible, cumple, enObra, avanza, compra, catDe, PRECIOS, pol, TIPOS, partido, cubierto, NUEVO_MIN, estrellasGana, multEstrellas, ESTRELLA } from "./estadio_eco.js";

const T = {
  cerrar: ["Cerrar", "Close", "Fechar", "Fermer", "Chiudi", "Schließen"],
  musica: ["Música", "Music", "Música", "Musique", "Musica", "Musik"],
  construir: ["Construir", "Build", "Construir", "Construire", "Costruisci", "Bauen"],
  animar: ["¡ANIMAR!", "CHEER!", "ANIMAR!", "ENCOURAGER !", "INCITA!", "ANFEUERN!"],
  hitos: ["Hitos", "Goals", "Metas", "Objectifs", "Traguardi", "Meilensteine"],
  aforo: ["Aforo", "Capacity", "Capacidade", "Capacité", "Capienza", "Kapazität"],
  asist: ["Asistencia", "Attendance", "Público", "Affluence", "Affluenza", "Zuschauer"],
  dia: ["Día de partido", "Match day", "Dia de jogo", "Jour de match", "Giorno di partita", "Spieltag"],
  desc: ["Descanso", "Break", "Intervalo", "Pause", "Pausa", "Pause"],
  c_llena: ["🔴 Más gente que asientos · construye ›", "🔴 More fans than seats · build ›", "🔴 Mais gente que assentos · construa ›", "🔴 Plus de monde que de places · construis ›", "🔴 Più gente che posti · costruisci ›", "🔴 Mehr Fans als Plätze · bau aus ›"],
  c_vacia: ["🟢 Sobran asientos · sube el atractivo ›", "🟢 Empty seats · raise the appeal ›", "🟢 Sobram assentos · aumente o atrativo ›", "🟢 Places libres · augmente l’attrait ›", "🟢 Posti liberi · aumenta il fascino ›", "🟢 Plätze frei · mehr Attraktivität ›"],
  g_gradas: ["Gradas", "Stands", "Arquibancadas", "Tribunes", "Tribune", "Tribünen"],
  g_serv: ["Servicios", "Services", "Serviços", "Services", "Servizi", "Service"],
  g_atr: ["Atractivo", "Appeal", "Atrativo", "Attrait", "Attrattiva", "Attraktivität"],
  g_ing: ["Ingresos", "Income", "Receitas", "Revenus", "Entrate", "Einnahmen"],
  n_sur: ["Grada Sur", "South Stand", "Arquibancada Sul", "Tribune Sud", "Tribuna Sud", "Südtribüne"],
  n_norte: ["Grada Norte", "North Stand", "Arquibancada Norte", "Tribune Nord", "Tribuna Nord", "Nordtribüne"],
  n_este: ["Grada Este", "East Stand", "Arquibancada Leste", "Tribune Est", "Tribuna Est", "Osttribüne"],
  n_oeste: ["Grada Oeste", "West Stand", "Arquibancada Oeste", "Tribune Ouest", "Tribuna Ovest", "Westtribüne"],
  n_bar: ["Bar", "Bar", "Bar", "Buvette", "Bar", "Imbiss"],
  n_tienda: ["Tienda del club", "Club shop", "Loja do clube", "Boutique du club", "Negozio del club", "Fanshop"],
  n_parking: ["Aparcamiento", "Car park", "Estacionamento", "Parking", "Parcheggio", "Parkplatz"],
  n_cesped: ["Césped", "Pitch", "Gramado", "Pelouse", "Prato", "Rasen"],
  n_focos: ["Focos", "Floodlights", "Refletores", "Projecteurs", "Riflettori", "Flutlicht"],
  n_marcador: ["Marcador", "Scoreboard", "Placar", "Tableau d’affichage", "Tabellone", "Anzeigetafel"],
  n_pantallas: ["Pantallas gigantes", "Giant screens", "Telões gigantes", "Écrans géants", "Maxischermi", "Riesenleinwände"],
  n_marketing: ["Marketing", "Marketing", "Marketing", "Marketing", "Marketing", "Marketing"],
  n_tq: ["Taquilla", "Ticket office", "Bilheteria", "Billetterie", "Biglietteria", "Kasse"],
  n_ul: ["Peña ultra", "Ultras group", "Torcida organizada", "Groupe d’ultras", "Gruppo ultras", "Ultra-Gruppe"],
  d_grada: ["Más asientos: cada nivel amplía el aforo.", "More seats: each level adds capacity.", "Mais assentos: cada nível aumenta a capacidade.", "Plus de places : chaque niveau augmente la capacité.", "Più posti: ogni livello aumenta la capienza.", "Mehr Plätze: Jede Stufe erhöht die Kapazität."],
  d_bar: ["Cada aficionado gasta más en comida y bebida.", "Every fan spends more on food and drink.", "Cada torcedor gasta mais em comida e bebida.", "Chaque supporter dépense plus en nourriture et boissons.", "Ogni tifoso spende di più in cibo e bevande.", "Jeder Fan gibt mehr für Essen und Getränke aus."],
  d_tienda: ["Bufandas y camisetas: más gasto por aficionado.", "Scarves and shirts: more spend per fan.", "Cachecóis e camisas: mais gasto por torcedor.", "Écharpes et maillots : plus de dépenses par supporter.", "Sciarpe e maglie: più spesa per tifoso.", "Schals und Trikots: mehr Umsatz pro Fan."],
  d_parking: ["Quien viene en coche paga por aparcar.", "Fans who drive pay to park.", "Quem vem de carro paga para estacionar.", "Ceux qui viennent en voiture paient le parking.", "Chi viene in auto paga il parcheggio.", "Wer mit dem Auto kommt, zahlt fürs Parken."],
  d_cesped: ["Un campo cuidado atrae a más gente.", "A well-kept pitch draws more people.", "Um gramado bem cuidado atrai mais gente.", "Une pelouse soignée attire plus de monde.", "Un prato curato attira più gente.", "Ein gepflegter Rasen zieht mehr Leute an."],
  d_focos: ["Partidos con luz: más gente quiere venir.", "Floodlit games: more people want to come.", "Jogos com luz: mais gente quer vir.", "Matchs sous les projecteurs : plus de monde veut venir.", "Partite con le luci: più gente vuole venire.", "Flutlichtspiele: mehr Leute wollen kommen."],
  d_marcador: ["Un marcador grande atrae a más público.", "A big scoreboard draws a bigger crowd.", "Um placar grande atrai mais público.", "Un grand tableau attire plus de public.", "Un grande tabellone attira più pubblico.", "Eine große Anzeigetafel lockt mehr Publikum an."],
  d_pantallas: ["Repeticiones y ambiente: aún más demanda.", "Replays and atmosphere: even more demand.", "Replays e clima: ainda mais demanda.", "Ralentis et ambiance : encore plus de demande.", "Replay e atmosfera: ancora più domanda.", "Wiederholungen und Stimmung: noch mehr Nachfrage."],
  d_marketing: ["Campañas en la ciudad: +12 % de demanda por nivel.", "City-wide campaigns: +12% demand per level.", "Campanhas na cidade: +12 % de demanda por nível.", "Campagnes en ville : +12 % de demande par niveau.", "Campagne in città: +12% di domanda per livello.", "Kampagnen in der Stadt: +12 % Nachfrage pro Stufe."],
  d_tq: ["Sube el precio de la entrada un 7 % por nivel.", "Raises the ticket price by 7% per level.", "Aumenta o preço do ingresso em 7 % por nível.", "Augmente le prix du billet de 7 % par niveau.", "Aumenta il prezzo del biglietto del 7% per livello.", "Erhöht den Ticketpreis pro Stufe um 7 %."],
  d_ul: ["Cada toque a la grada vale más.", "Each tap on the stands is worth more.", "Cada toque na arquibancada vale mais.", "Chaque toucher sur les tribunes rapporte plus.", "Ogni tocco sulle tribune vale di più.", "Jedes Antippen der Tribüne bringt mehr."],
  e_aforo: ["Aforo {a} → {b}", "Capacity {a} → {b}", "Capacidade {a} → {b}", "Capacité {a} → {b}", "Capienza {a} → {b}", "Kapazität {a} → {b}"],
  e_dem: ["Demanda ×{a} → ×{b}", "Demand ×{a} → ×{b}", "Demanda ×{a} → ×{b}", "Demande ×{a} → ×{b}", "Domanda ×{a} → ×{b}", "Nachfrage ×{a} → ×{b}"],
  e_fan: ["Por aficionado +{a} → +{b}", "Per fan +{a} → +{b}", "Por torcedor +{a} → +{b}", "Par supporter +{a} → +{b}", "Per tifoso +{a} → +{b}", "Pro Fan +{a} → +{b}"],
  e_ent: ["Entrada {a} → {b}", "Ticket {a} → {b}", "Ingresso {a} → {b}", "Billet {a} → {b}", "Biglietto {a} → {b}", "Ticket {a} → {b}"],
  e_ul: ["Toque {a} → {b} s de ingresos", "Tap {a} → {b} s of income", "Toque {a} → {b} s de receita", "Toucher {a} → {b} s de revenus", "Tocco {a} → {b} s di entrate", "Tipp {a} → {b} s Einnahmen"],
  ahora: ["Ahora", "Now", "Agora", "Maintenant", "Ora", "Jetzt"],
  nivel: ["Nivel {n}", "Level {n}", "Nível {n}", "Niveau {n}", "Livello {n}", "Stufe {n}"],
  max: ["MÁX.", "MAX", "MÁX.", "MAX", "MAX", "MAX"],
  obra: ["🏗️ En obras · {t}", "🏗️ Under construction · {t}", "🏗️ Em obras · {t}", "🏗️ En travaux · {t}", "🏗️ In costruzione · {t}", "🏗️ Im Bau · {t}"],
  bloq: ["🔒 Necesitas: {n}", "🔒 You need: {n}", "🔒 Você precisa: {n}", "🔒 Il te faut : {n}", "🔒 Ti serve: {n}", "🔒 Du brauchst: {n}"],
  reqn: ["{i} nivel {n}", "{i} level {n}", "{i} nível {n}", "{i} niveau {n}", "{i} livello {n}", "{i} Stufe {n}"],
  listo: ["¡Obra terminada!", "Construction finished!", "Obra concluída!", "Travaux terminés !", "Lavori finiti!", "Bau fertig!"],
  tiki: ["🎁 +1 tikitexto", "🎁 +1 tikitexto", "🎁 +1 tikitexto", "🎁 +1 tikitexto", "🎁 +1 tikitexto", "🎁 +1 tikitexto"],
  catSube: ["Tu estadio sube de categoría", "Your stadium moves up a category", "Seu estádio sobe de categoria", "Ton stade monte en catégorie", "Il tuo stadio sale di categoria", "Dein Stadion steigt in eine höhere Kategorie auf"],
  dir: ["¡Dirigible dorado!", "Golden blimp!", "Dirigível dourado!", "Dirigeable doré !", "Dirigibile dorato!", "Goldener Zeppelin!"],
  gol: ["¡GOL!", "GOAL!", "GOL!", "BUT !", "GOL!", "TOR!"],
  offTit: ["Mientras no estabas…", "While you were away…", "Enquanto você estava fora…", "Pendant ton absence…", "Mentre non c’eri…", "Während du weg warst…"],
  offTxt: ["Tu estadio ha seguido recaudando.", "Your stadium kept earning.", "Seu estádio continuou arrecadando.", "Ton stade a continué à encaisser.", "Il tuo stadio ha continuato a incassare.", "Dein Stadion hat weiter eingenommen."],
  cobrar: ["Cobrar", "Collect", "Receber", "Encaisser", "Incassa", "Einsammeln"],
  h1: ["Toca ¡ANIMAR! para ganar monedas", "Tap CHEER! to earn coins", "Toque em ANIMAR! para ganhar moedas", "Touche ENCOURAGER ! pour gagner des pièces", "Tocca INCITA! per guadagnare monete", "Tippe auf ANFEUERN!, um Münzen zu verdienen"],
  h2: ["Abre Construir para levantar tu primera grada", "Open Build to raise your first stand", "Abra Construir para erguer sua primeira arquibancada", "Ouvre Construire pour bâtir ta première tribune", "Apri Costruisci per alzare la tua prima tribuna", "Öffne Bauen, um deine erste Tribüne zu errichten"],
  h3: ["Pulsa aquí para comprar la Grada Sur", "Tap here to buy the South Stand", "Toque aqui para comprar a Arquibancada Sul", "Touche ici pour acheter la Tribune Sud", "Tocca qui per comprare la Tribuna Sud", "Tippe hier, um die Südtribüne zu kaufen"],
  sinDinero: ["No tienes suficiente dinero", "Not enough money", "Dinheiro insuficiente", "Pas assez d’argent", "Soldi insufficienti", "Nicht genug Geld"],
  hitosT: ["Categorías del estadio", "Stadium categories", "Categorias do estádio", "Catégories du stade", "Categorie dello stadio", "Stadionkategorien"],
  aforoDe: ["Aforo de {n}", "Capacity {n}", "Capacidade {n}", "Capacité {n}", "Capienza {n}", "Kapazität {n}"],
  actual: ["Actual", "Current", "Atual", "Actuelle", "Attuale", "Aktuell"],
  estad: ["Estadísticas", "Statistics", "Estatísticas", "Statistiques", "Statistiche", "Statistiken"],
  partN: ["Partidos jugados", "Matches played", "Jogos disputados", "Matchs joués", "Partite giocate", "Gespielte Spiele"],
  recN: ["Total recaudado", "Total earned", "Total arrecadado", "Total encaissé", "Totale incassato", "Gesamteinnahmen"],
  toqN: ["Toques a las gradas", "Taps on the stands", "Toques nas arquibancadas", "Touchers sur les tribunes", "Tocchi alle tribune", "Antippen der Tribünen"],
  dirN: ["Dirigibles dorados", "Golden blimps", "Dirigíveis dourados", "Dirigeables dorés", "Dirigibili dorati", "Goldene Zeppeline"],
  recau: ["Recaudación", "Takings", "Arrecadação", "Recette", "Incasso", "Einnahmen"],
  h4: ["¡Comprada! Cierra y sigue animando mientras se construye", "Bought! Close this and keep cheering while it builds", "Comprada! Feche e continue animando enquanto constrói", "Acheté ! Ferme et continue d’encourager pendant les travaux", "Comprata! Chiudi e continua a incitare durante i lavori", "Gekauft! Schließe und feuere weiter an, während gebaut wird"],
  h5: ["Mientras se construye, ¡sigue animando!", "While it builds, keep cheering!", "Enquanto constrói, continue animando!", "Pendant les travaux, continue d’encourager !", "Durante i lavori, continua a incitare!", "Während gebaut wird, feuere weiter an!"],
  h6: ["¡Grada lista! Ahora mejora la taquilla", "Stand ready! Now upgrade the ticket office", "Arquibancada pronta! Agora melhore a bilheteria", "Tribune prête ! Améliore maintenant la billetterie", "Tribuna pronta! Ora potenzia la biglietteria", "Tribüne fertig! Rüste jetzt die Kasse auf"],
  h7: ["Sube la taquilla: ganas más por cada entrada", "Upgrade the ticket office: more money per ticket", "Melhore a bilheteria: ganhe mais por ingresso", "Améliore la billetterie : plus d’argent par billet", "Potenzia la biglietteria: più soldi per biglietto", "Rüste die Kasse auf: mehr Geld pro Ticket"],
  mejor: ["★ Mejor compra", "★ Best buy", "★ Melhor compra", "★ Meilleur achat", "★ Miglior acquisto", "★ Bester Kauf"],
  lleno: ["LLENO", "FULL", "LOTADO", "COMPLET", "PIENO", "VOLL"],
  nv: ["N{n}", "L{n}", "N{n}", "N{n}", "L{n}", "S{n}"],
  verMas: ["Toca un solar vacío para construir", "Tap an empty plot to build", "Toque em um terreno vazio para construir", "Touche un terrain vide pour construire", "Tocca un terreno vuoto per costruire", "Tippe auf ein leeres Grundstück zum Bauen"],
  club: ["Club", "Club", "Clube", "Club", "Club", "Verein"],
  tuEq: ["Tu club", "Your club", "Seu clube", "Ton club", "Il tuo club", "Dein Verein"],
  t_amis: ["Amistoso", "Friendly", "Amistoso", "Match amical", "Amichevole", "Freundschaftsspiel"],
  t_liga: ["Liga", "League", "Liga", "Championnat", "Campionato", "Liga"],
  t_derbi: ["Derbi", "Derby", "Clássico", "Derby", "Derby", "Derby"],
  t_copa: ["Copa", "Cup", "Copa", "Coupe", "Coppa", "Pokal"],
  prox: ["Próximo: {x}", "Next: {x}", "Próximo: {x}", "Prochain : {x}", "Prossima: {x}", "Nächstes: {x}"],
  pp0: ["Muy bajos", "Very low", "Muito baixos", "Très bas", "Molto bassi", "Sehr niedrig"],
  pp1: ["Bajos", "Low", "Baixos", "Bas", "Bassi", "Niedrig"],
  pp2: ["Normales", "Normal", "Normais", "Normaux", "Normali", "Normal"],
  pp3: ["Altos", "High", "Altos", "Élevés", "Alti", "Hoch"],
  pp4: ["Muy altos", "Very high", "Muito altos", "Très élevés", "Molto alti", "Sehr hoch"],
  entradaL: ["Precios", "Prices", "Preços", "Prix", "Prezzi", "Preise"],
  ppE: ["Gasto por aficionado ×{p} · público ×{d}", "Spend per fan ×{p} · crowd ×{d}", "Gasto por torcedor ×{p} · público ×{d}", "Dépense par supporter ×{p} · public ×{d}", "Spesa per tifoso ×{p} · pubblico ×{d}", "Ausgaben pro Fan ×{p} · Publikum ×{d}"],
  c_llena2: ["🔴 Lleno: {n} se quedan fuera · sube precios o amplía ›", "🔴 Full: {n} left outside · raise prices or expand ›", "🔴 Lotado: {n} ficam fora · suba os preços ou amplie ›", "🔴 Complet : {n} restent dehors · monte les prix ou agrandis ›", "🔴 Pieno: {n} restano fuori · alza i prezzi o amplia ›", "🔴 Voll: {n} bleiben draußen · Preise rauf oder ausbauen ›"],
  c_vacia2: ["🟢 Sobran asientos · baja precios o sube el atractivo ›", "🟢 Empty seats · lower prices or raise the appeal ›", "🟢 Sobram assentos · baixe os preços ou aumente o atrativo ›", "🟢 Places libres · baisse les prix ou augmente l’attrait ›", "🟢 Posti liberi · abbassa i prezzi o aumenta l’attrattiva ›", "🟢 Freie Plätze · Preise runter oder mehr Attraktivität ›"],
  c_lluvia: ["☔ Llueve: solo se llenan las gradas con techo (nivel 4) ›", "☔ Raining: only roofed stands fill up (level 4) ›", "☔ Chovendo: só lotam as arquibancadas cobertas (nível 4) ›", "☔ Il pleut : seules les tribunes couvertes se remplissent (niveau 4) ›", "☔ Piove: si riempiono solo le tribune coperte (livello 4) ›", "☔ Regen: Nur überdachte Tribünen füllen sich (Stufe 4) ›"],
  final: ["Final", "Full time", "Fim de jogo", "Fin du match", "Finale", "Abpfiff"],
  e_gana: ["+{n} por partido", "+{n} per match", "+{n} por jogo", "+{n} par match", "+{n} a partita", "+{n} pro Spiel"],
  e_gr0: ["Ahora no se nota: sobran asientos (sube antes el atractivo)", "No effect yet: seats are empty (raise the appeal first)", "Ainda não faz efeito: sobram assentos (aumente antes o atrativo)", "Pas d’effet pour l’instant : places vides (augmente d’abord l’attrait)", "Per ora nessun effetto: posti liberi (aumenta prima l’attrattiva)", "Noch keine Wirkung: Plätze frei (erst Attraktivität steigern)"],
  dinT: ["¿De dónde sale el dinero?", "Where does the money come from?", "De onde vem o dinheiro?", "D’où vient l’argent ?", "Da dove arrivano i soldi?", "Woher kommt das Geld?"],
  dinTxt: ["En un partido de liga quieren venir {d} y caben {c}: entran {a}. Cada uno paga:", "For a league match {d} want to come and {c} fit: {a} get in. Each one pays:", "Num jogo da liga {d} querem vir e cabem {c}: entram {a}. Cada um paga:", "Pour un match de championnat, {d} veulent venir et {c} peuvent entrer : {a} entrent. Chacun paie :", "In una partita di campionato vogliono venire in {d} e ne entrano {c}: ne entrano {a}. Ognuno paga:", "Bei einem Ligaspiel wollen {d} kommen, {c} passen rein: {a} kommen. Jeder zahlt:"],
  d_ent: ["Entradas", "Tickets", "Ingressos", "Billets", "Biglietti", "Tickets"],
  totalP: ["Total por partido", "Total per match", "Total por jogo", "Total par match", "Totale a partita", "Gesamt pro Spiel"],
  multis: ["Precios: {p} · Prima por lleno ×{r} · Estrellas ×{e}", "Prices: {p} · Sell-out bonus ×{r} · Stars ×{e}", "Preços: {p} · Bônus de lotação ×{r} · Estrelas ×{e}", "Prix : {p} · Bonus complet ×{r} · Étoiles ×{e}", "Prezzi: {p} · Bonus tutto esaurito ×{r} · Stelle ×{e}", "Preise: {p} · Ausverkauft-Bonus ×{r} · Sterne ×{e}"],
  misT: ["Misiones", "Missions", "Missões", "Missions", "Missioni", "Missionen"],
  m_toq: ["Anima {n} veces", "Cheer {n} times", "Anime {n} vezes", "Encourage {n} fois", "Incita {n} volte", "Feuere {n}-mal an"],
  m_lle: ["Llena el estadio en {n} partidos", "Sell out {n} matches", "Lote o estádio em {n} jogos", "Remplis le stade lors de {n} matchs", "Riempi lo stadio in {n} partite", "Fülle das Stadion in {n} Spielen"],
  m_obr: ["Termina {n} obras", "Finish {n} builds", "Conclua {n} obras", "Termine {n} chantiers", "Completa {n} lavori", "Schließe {n} Bauten ab"],
  m_dir: ["Coge un dirigible dorado", "Catch a golden blimp", "Pegue um dirigível dourado", "Attrape un dirigeable doré", "Prendi un dirigibile dorato", "Fang einen goldenen Zeppelin"],
  m_rec: ["Recauda {n} en un partido", "Earn {n} in one match", "Arrecade {n} em um jogo", "Encaisse {n} en un match", "Incassa {n} in una partita", "Nimm {n} in einem Spiel ein"],
  m_der: ["Llena el estadio en un derbi o una copa", "Sell out a derby or a cup match", "Lote o estádio num clássico ou jogo de copa", "Remplis le stade pour un derby ou un match de coupe", "Riempi lo stadio in un derby o una partita di coppa", "Fülle das Stadion bei einem Derby oder Pokalspiel"],
  m_alt: ["Juega {n} partidos con precios altos", "Play {n} matches with high prices", "Jogue {n} partidas com preços altos", "Joue {n} matchs avec des prix élevés", "Gioca {n} partite con prezzi alti", "Spiele {n} Partien mit hohen Preisen"],
  misHecha: ["¡Misión cumplida!", "Mission complete!", "Missão cumprida!", "Mission accomplie !", "Missione compiuta!", "Mission erfüllt!"],
  misCada: ["Cada 10 misiones cumplidas: 🎁 +1 tikitexto", "Every 10 missions completed: 🎁 +1 tikitexto", "A cada 10 missões cumpridas: 🎁 +1 tikitexto", "Toutes les 10 missions accomplies : 🎁 +1 tikitexto", "Ogni 10 missioni compiute: 🎁 +1 tikitexto", "Alle 10 erfüllten Missionen: 🎁 +1 tikitexto"],
  nuevoT: ["Estadio nuevo", "New stadium", "Estádio novo", "Nouveau stade", "Stadio nuovo", "Neues Stadion"],
  nuevoTxt: ["Empiezas de cero en un estadio nuevo, pero ganas estrellas: cada ⭐ da +25 % de ingresos para siempre.", "You start from scratch in a new stadium, but earn stars: each ⭐ gives +25% income forever.", "Você recomeça do zero num estádio novo, mas ganha estrelas: cada ⭐ dá +25 % de receita para sempre.", "Tu repars de zéro dans un nouveau stade, mais tu gagnes des étoiles : chaque ⭐ donne +25 % de revenus pour toujours.", "Riparti da zero in uno stadio nuovo, ma guadagni stelle: ogni ⭐ dà +25% di entrate per sempre.", "Du fängst in einem neuen Stadion bei null an, bekommst aber Sterne: Jeder ⭐ bringt für immer +25 % Einnahmen."],
  nuevoReq: ["Necesitas {n} de aforo (ahora {a})", "You need a capacity of {n} (now {a})", "Você precisa de {n} de capacidade (agora {a})", "Il te faut une capacité de {n} (actuellement {a})", "Ti serve una capienza di {n} (ora {a})", "Du brauchst {n} Plätze (jetzt {a})"],
  nuevoBt: ["Estrenar estadio (+{n} ⭐)", "Open new stadium (+{n} ⭐)", "Inaugurar estádio (+{n} ⭐)", "Inaugurer le stade (+{n} ⭐)", "Inaugura lo stadio (+{n} ⭐)", "Neues Stadion eröffnen (+{n} ⭐)"],
  nuevoSeg: ["¿Seguro? Toca otra vez", "Sure? Tap again", "Certeza? Toque de novo", "Sûr ? Touche encore", "Sicuro? Tocca di nuovo", "Sicher? Nochmal tippen"],
  nuevoOk: ["¡Estadio nuevo!", "New stadium!", "Estádio novo!", "Nouveau stade !", "Stadio nuovo!", "Neues Stadion!"],
  estrN: ["⭐ Estrellas: {n} (+{p} % de ingresos)", "⭐ Stars: {n} (+{p}% income)", "⭐ Estrelas: {n} (+{p} % de receita)", "⭐ Étoiles : {n} (+{p} % de revenus)", "⭐ Stelle: {n} (+{p}% di entrate)", "⭐ Sterne: {n} (+{p} % Einnahmen)"],
  llenN: ["Partidos con lleno", "Sell-outs", "Jogos lotados", "Matchs à guichets fermés", "Partite col tutto esaurito", "Ausverkaufte Spiele"],
  misN: ["Misiones cumplidas", "Missions completed", "Missões cumpridas", "Missions accomplies", "Missioni compiute", "Erfüllte Missionen"],
  ayuda: ["¿Cómo funciona?", "How does it work?", "Como funciona?", "Comment ça marche ?", "Come funziona?", "Wie funktioniert es?"],
  sig: ["Siguiente", "Next", "Próximo", "Suivant", "Avanti", "Weiter"],
  aJugar: ["¡A jugar!", "Let’s play!", "Vamos jogar!", "C’est parti !", "Si gioca!", "Los geht’s!"],
  ay1t: ["Gradas = aforo", "Stands = capacity", "Arquibancadas = capacidade", "Tribunes = capacité", "Tribune = capienza", "Tribünen = Kapazität"],
  ay1: ["Cada grada añade asientos. El aforo es cuánta gente CABE en tu estadio.", "Each stand adds seats. Capacity is how many people FIT in your stadium.", "Cada arquibancada acrescenta assentos. A capacidade é quanta gente CABE no estádio.", "Chaque tribune ajoute des places. La capacité, c’est combien de personnes TIENNENT dans ton stade.", "Ogni tribuna aggiunge posti. La capienza è quante persone ENTRANO nel tuo stadio.", "Jede Tribüne bringt Plätze. Die Kapazität ist, wie viele Leute in dein Stadion PASSEN."],
  ay2t: ["Atractivo = demanda", "Appeal = demand", "Atrativo = demanda", "Attrait = demande", "Attrattiva = domanda", "Attraktivität = Nachfrage"],
  ay2: ["Césped, focos, marcador, pantallas y marketing hacen que más gente QUIERA venir.", "Pitch, floodlights, scoreboard, screens and marketing make more people WANT to come.", "Gramado, refletores, placar, telões e marketing fazem mais gente QUERER vir.", "Pelouse, projecteurs, tableau, écrans et marketing donnent ENVIE de venir à plus de monde.", "Prato, riflettori, tabellone, maxischermi e marketing fanno VOLER venire più gente.", "Rasen, Flutlicht, Anzeigetafel, Leinwände und Marketing sorgen dafür, dass mehr Leute kommen WOLLEN."],
  ay3t: ["Cada partido cobras", "You get paid every match", "Você recebe a cada jogo", "Chaque match te rapporte", "Ogni partita incassi", "Jedes Spiel bringt Geld"],
  ay3: ["Entra el número más pequeño: los que caben o los que quieren venir. Cada uno paga entrada + bar + tienda + aparcamiento.", "The smaller number gets in: those who fit or those who want to come. Each pays ticket + bar + shop + parking.", "Entra o menor número: os que cabem ou os que querem vir. Cada um paga ingresso + bar + loja + estacionamento.", "Le plus petit nombre entre : ceux qui tiennent ou ceux qui veulent venir. Chacun paie billet + buvette + boutique + parking.", "Entra il numero più piccolo: chi ci sta o chi vuole venire. Ognuno paga biglietto + bar + negozio + parcheggio.", "Es kommt die kleinere Zahl rein: wer Platz hat oder wer kommen will. Jeder zahlt Ticket + Imbiss + Fanshop + Parkplatz."],
  ay4t: ["Los precios los pones tú", "You set the prices", "Você define os preços", "C’est toi qui fixes les prix", "I prezzi li decidi tu", "Die Preise bestimmst du"],
  ay4: ["🎟️ Con − y + pones los precios del estadio (entrada, bar, tienda y aparcamiento). Si se llena y se queda gente fuera, súbelos. Si sobran asientos, bájalos: vendrá más gente.", "🎟️ Use − and + to set the stadium prices (ticket, bar, shop and parking). If it fills up and people are left outside, raise them. If seats are empty, lower them: more people will come.", "🎟️ Com − e + você define os preços do estádio (ingresso, bar, loja e estacionamento). Se lotar e ficar gente de fora, suba. Se sobrarem assentos, baixe: virá mais gente.", "🎟️ Avec − et + tu fixes les prix du stade (billet, buvette, boutique et parking). S’il est plein et que des gens restent dehors, monte-les. S’il reste des places, baisse-les : plus de monde viendra.", "🎟️ Con − e + decidi i prezzi dello stadio (biglietto, bar, negozio e parcheggio). Se è pieno e resta gente fuori, alzali. Se ci sono posti liberi, abbassali: verrà più gente.", "🎟️ Mit − und + legst du die Stadionpreise fest (Ticket, Imbiss, Fanshop, Parkplatz). Ist es voll und bleiben Leute draußen, erhöhe sie. Sind Plätze frei, senke sie: Dann kommen mehr Leute."],
  ay5t: ["Partidos especiales y lluvia", "Special matches and rain", "Jogos especiais e chuva", "Matchs spéciaux et pluie", "Partite speciali e pioggia", "Besondere Spiele und Regen"],
  ay5: ["🔥 Los derbis y 🏆 las copas atraen a mucha más gente. ☔ Con lluvia solo se llenan las gradas con techo (nivel 4 o más).", "🔥 Derbies and 🏆 cup matches draw far bigger crowds. ☔ When it rains only roofed stands fill up (level 4 or more).", "🔥 Clássicos e 🏆 jogos de copa atraem muito mais gente. ☔ Com chuva só lotam as arquibancadas cobertas (nível 4 ou mais).", "🔥 Les derbys et 🏆 les matchs de coupe attirent bien plus de monde. ☔ Sous la pluie, seules les tribunes couvertes se remplissent (niveau 4 ou plus).", "🔥 I derby e 🏆 le partite di coppa attirano molta più gente. ☔ Con la pioggia si riempiono solo le tribune coperte (livello 4 o più).", "🔥 Derbys und 🏆 Pokalspiele locken viel mehr Leute an. ☔ Bei Regen füllen sich nur überdachte Tribünen (ab Stufe 4)."],
  ay6t: ["Misiones y estadio nuevo", "Missions and a new stadium", "Missões e estádio novo", "Missions et nouveau stade", "Missioni e stadio nuovo", "Missionen und neues Stadion"],
  ay6: ["🎯 En Club tienes misiones con premio. ⭐ Con 20.000 de aforo puedes estrenar estadio: empiezas de cero, pero cada estrella da +25 % de ingresos para siempre.", "🎯 Club has missions with rewards. ⭐ With 20,000 capacity you can open a new stadium: you start over, but each star gives +25% income forever.", "🎯 Em Clube há missões com prêmio. ⭐ Com 20.000 de capacidade você pode inaugurar um estádio novo: recomeça do zero, mas cada estrela dá +25 % de receita para sempre.", "🎯 Dans Club, tu as des missions avec récompense. ⭐ Avec 20 000 places, tu peux inaugurer un nouveau stade : tu repars de zéro, mais chaque étoile donne +25 % de revenus pour toujours.", "🎯 In Club ci sono missioni con premio. ⭐ Con 20.000 di capienza puoi inaugurare uno stadio nuovo: riparti da zero, ma ogni stella dà +25% di entrate per sempre.", "🎯 Unter Verein gibt es Missionen mit Belohnung. ⭐ Mit 20.000 Plätzen kannst du ein neues Stadion eröffnen: Du fängst neu an, aber jeder Stern bringt für immer +25 % Einnahmen."],
  entendido: ["Entendido", "Got it", "Entendi", "Compris", "Capito", "Verstanden"],
  tip_lleno: ["¡Lleno total! Se han quedado {n} personas fuera. Sube los precios 🎟️ o amplía las gradas.", "Sold out! {n} people were left outside. Raise prices 🎟️ or expand the stands.", "Lotado! {n} pessoas ficaram de fora. Suba os preços 🎟️ ou amplie as arquibancadas.", "Complet ! {n} personnes sont restées dehors. Monte les prix 🎟️ ou agrandis les tribunes.", "Tutto esaurito! {n} persone sono rimaste fuori. Alza i prezzi 🎟️ o amplia le tribune.", "Ausverkauft! {n} Leute blieben draußen. Erhöhe die Preise 🎟️ oder baue die Tribünen aus."],
  tip_vacia: ["Hay muchos asientos vacíos: baja los precios 🎟️ o mejora el atractivo (césped, focos, marketing…).", "Lots of empty seats: lower prices 🎟️ or improve the appeal (pitch, floodlights, marketing…).", "Muitos assentos vazios: baixe os preços 🎟️ ou melhore o atrativo (gramado, refletores, marketing…).", "Beaucoup de places vides : baisse les prix 🎟️ ou améliore l’attrait (pelouse, projecteurs, marketing…).", "Molti posti vuoti: abbassa i prezzi 🎟️ o migliora l’attrattiva (prato, riflettori, marketing…).", "Viele leere Plätze: Senke die Preise 🎟️ oder steigere die Attraktivität (Rasen, Flutlicht, Marketing…)."],
  tip_lluvia: ["☔ Llueve: hoy solo se llenan las gradas con techo. Las gradas tienen techo desde el nivel 4.", "☔ It’s raining: today only roofed stands fill up. Stands get a roof from level 4.", "☔ Está chovendo: hoje só lotam as arquibancadas cobertas. Elas ganham cobertura a partir do nível 4.", "☔ Il pleut : aujourd’hui, seules les tribunes couvertes se remplissent. Les tribunes ont un toit dès le niveau 4.", "☔ Piove: oggi si riempiono solo le tribune coperte. Le tribune hanno il tetto dal livello 4.", "☔ Es regnet: Heute füllen sich nur überdachte Tribünen. Ab Stufe 4 haben Tribünen ein Dach."],
  tip_derbi: ["🔥 ¡Derbi! Hoy quiere venir mucha más gente de lo normal: buen día para subir los precios.", "🔥 Derby! Far more people want to come today: a good day to raise prices.", "🔥 Clássico! Hoje muito mais gente quer vir: bom dia para subir os preços.", "🔥 Derby ! Bien plus de monde veut venir aujourd’hui : bon jour pour monter les prix.", "🔥 Derby! Oggi vuole venire molta più gente del solito: buon giorno per alzare i prezzi.", "🔥 Derby! Heute wollen viel mehr Leute kommen: ein guter Tag, um die Preise zu erhöhen."],
  tip_copa: ["🏆 ¡Partido de copa! La demanda se dispara: cuanto más aforo, más recaudas.", "🏆 Cup match! Demand soars: the more capacity, the more you earn.", "🏆 Jogo de copa! A demanda dispara: quanto mais capacidade, mais você arrecada.", "🏆 Match de coupe ! La demande explose : plus tu as de places, plus tu encaisses.", "🏆 Partita di coppa! La domanda vola: più capienza hai, più incassi.", "🏆 Pokalspiel! Die Nachfrage explodiert: Je mehr Plätze, desto mehr Einnahmen."],
  tip_nuevo: ["⭐ ¡Ya puedes estrenar un estadio nuevo! Míralo en Club.", "⭐ You can now open a new stadium! Check it in Club.", "⭐ Já pode inaugurar um estádio novo! Veja em Clube.", "⭐ Tu peux maintenant inaugurer un nouveau stade ! Regarde dans Club.", "⭐ Ora puoi inaugurare uno stadio nuovo! Guarda in Club.", "⭐ Du kannst jetzt ein neues Stadion eröffnen! Schau unter Verein."],
  tip_mis: ["🎯 ¡Misión cumplida! Cobra el premio en Club.", "🎯 Mission complete! Collect the reward in Club.", "🎯 Missão cumprida! Receba o prêmio em Clube.", "🎯 Mission accomplie ! Récupère la récompense dans Club.", "🎯 Missione compiuta! Ritira il premio in Club.", "🎯 Mission erfüllt! Hol dir die Belohnung unter Verein."],
};
/* rivales inventados (ningún club real) */
const RIVALES = ["Atlético Ribera", "Deportivo Faro", "Unión Sierra", "Real Valle", "Sporting Puerto", "CD Molinos", "Racing Brisa", "Club Olivar", "Atlético Bahía", "Unión Campiña", "Deportivo Alcor", "CF Colinas"];
const DERBI_R = "Racing Ciudad";
const MIS_K = ["toq", "lle", "obr", "dir", "rec", "der", "alt"];
const PAL = ["#e5484d", "#3b7bff", "#2fbf71", "#ffc83d"];                     // sur, norte, este, oeste
const SUELO = ["sur", "norte", "este", "oeste"];
const PIEL = ["#f5d0a9", "#e8b988", "#c98f5f", "#8d5a3a", "#f1c27d"];
const PELO = ["#2b1b12", "#5a3a1c", "#c98a3a", "#141414", "#8a8a8a", "#b5532a"];
const KIT = [
  { shirt: "#e5484d", shirt2: "#ff8f8f", short: "#ffffff", sock: "#e5484d" },
  { shirt: "#2e63ff", shirt2: "#ffffff", short: "#14206b", sock: "#2e63ff", stripe: 1 },
];
const KITP = [{ shirt: "#ffd23a", shirt2: "#ffd23a", short: "#222222", sock: "#ffd23a" }, { shirt: "#2fe08a", shirt2: "#2fe08a", short: "#222222", sock: "#2fe08a" }];
const KITA = { shirt: "#17171d", shirt2: "#ffd23a", short: "#17171d", sock: "#17171d" };
/* formaciones normalizadas (x 0-1, y 0-1) del equipo que defiende abajo; el otro equipo se espeja */
const FORM = [
  [[.5, .96], [.14, .8], [.38, .83], [.62, .83], [.86, .8], [.14, .6], [.38, .58], [.62, .58], [.86, .6], [.36, .4], [.64, .4]],
  [[.5, .96], [.14, .8], [.38, .83], [.62, .83], [.86, .8], [.26, .62], [.5, .57], [.74, .62], [.18, .4], [.5, .35], [.82, .4]],
];
const mezcla = (a, b, k) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = (s) => Math.round(((x >> s) & 255) * (1 - k) + ((y >> s) & 255) * k); return "rgb(" + c(16) + "," + c(8) + "," + c(0) + ")"; };

export { E, ITEMS, ORDEN };
export function crear(api, raiz, X) {
  const L = X.L, fmt = (n) => X.fmt(n, L), t = (k, v) => X.tx(T, k, L, v);
  const au = X.crearAudio(api);
  const reducido = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
  const num = (v, d) => (Math.round(v * 100) / 100).toLocaleString(api.locale || "es", { maximumFractionDigits: d === undefined ? 2 : d });
  const nombre = (id) => t("n_" + id);
  const catN = (i) => CAT_N[i][L] || CAT_N[i][0];

  /* ───── estado guardado ───── */
  const S = api.datos("estadio");
  const nuevo = !S.v;
  if (nuevo) Object.assign(S, { v: 1, hv: 2, mon: 40, n: {}, ob: {}, tq: 0, ul: 0, mp: 0, rec: 0, ct: 0, af: E.CAP0, hint: 0, mus: true, st: { toq: 0, dir: 0 }, t: Date.now() });
  S.n = S.n || {}; S.ob = S.ob || {}; S.st = S.st || { toq: 0, dir: 0 };
  for (const k of ["lle", "obr", "der", "alt"]) S.st[k] = S.st[k] || 0;
  S.pp = S.pp || 0; S.es = S.es || 0; S.mi = S.mi || 0; S.tips = S.tips || {}; S.mis = Array.isArray(S.mis) ? S.mis : [];
  if (S.hv !== 2) { S.hint = (S.hint >= 3 || S.mp > 3) ? 7 : 0; S.hv = 2; }   // guía nueva con flechas
  const ahoraS = () => Date.now() / 1000;
  avanza(S, ahoraS());                                         // obras que terminaron mientras no estabas

  /* ───── sesión ───── */
  const R = { cic: 0, fin: false, abierto: true, last: 0, raf: 0, sheet: null, monVis: S.mon, hud: 0, combo: 0, comboT: 0, tapT: 0, sh: 0, dir: null, dirT: 25 + Math.random() * 15, chk: 0, score: [0, 0], golT: 6, golPend: null, bob: { sur: 0, norte: 0, este: 0, oeste: 0 }, nPop: 0, tCoin: 0, cT: 0, acum: 0, flash: 0, tt: 0, cache: null, ckey: "", guiaK: "" };
  const parts = [], textos = [], monedas = [], aros = [], gente = [], jug = [], gotas = [];
  R.ctx = { tipo: "liga", lluvia: false, rival: RIVALES[0] }; R.prox = null; R.pr = partido(S, R.ctx);
  for (let i = 0; i < 22; i++) { const eq = i < 11 ? 0 : 1, k = i % 11; jug.push({ x: 0, y: 0, vx: 0, vy: 1, sp: 0, ph: Math.random() * 6, eq, k, hx: 0, hy: 0, piel: PIEL[Math.floor(hash(i, 3, 1) * 5)], pelo: PELO[Math.floor(hash(i, 4, 2) * 6)], lean: 0 }); }
  const arb = { x: 0, y: 0, vx: 0, vy: 1, sp: 0, ph: 0, eq: 2, k: 0, piel: PIEL[1], pelo: PELO[3], lean: 0 };
  const bola = { x: 0, y: 0, z: 0, rot: 0 };
  const pl = { holder: 10, pass: null, shot: null, hold: 0.8, pausa: 0, sacaEq: 0 };

  /* ───── DOM (reutiliza las clases cn-* de Cantera) ───── */
  raiz.innerHTML = "";
  const w = document.createElement("div"); w.className = "cn es"; w.setAttribute("data-no-t", "");
  w.innerHTML =
    '<header class="cn-top">' +
      '<button type="button" class="cn-ic" data-es="salir" aria-label="' + t("cerrar") + '">✕</button>' +
      '<div class="cn-mon" aria-live="off"><span class="cn-moneda" aria-hidden="true"></span><b data-es-mon>0</b><small data-es-ps></small></div>' +
      '<div class="es-ics"><button type="button" class="cn-ic" data-es="ayuda" aria-label="' + t("ayuda") + '">?</button><button type="button" class="cn-ic" data-es="musica" aria-label="' + t("musica") + '" aria-pressed="true">♫</button></div>' +
    '</header>' +
    '<div class="es-info"><div class="es-cat"><span class="es-cat__ico" aria-hidden="true">🏟️</span><div><b data-es-cat></b><small data-es-aforo></small></div></div>' +
      '<div class="es-dia"><small data-es-dia></small><span class="cn-prog"><i data-es-prog></i></span></div></div>' +
    '<div class="es-med"><div class="es-med__t"><span data-es-pub></span><em data-es-pct></em></div><div class="es-med__bar"><i data-es-bar></i><s data-es-dem></s></div></div>' +
    '<div class="es-fila"><button type="button" class="es-consejo" data-es="construir" data-es-con></button>' +
      '<div class="es-pr" role="group" aria-label="' + t("entradaL") + '"><button type="button" data-es="pp-" aria-label="−">−</button><span><small>🎟️ ' + t("entradaL") + '</small><b data-es-ppn></b></span><button type="button" data-es="pp+" aria-label="+">+</button></div></div>' +
    '<div class="cn-zona"><canvas class="cn-cv" aria-label="Estadio"></canvas><div class="cn-boost" data-es-combo hidden></div><div class="es-parte" data-es-parte hidden></div><div class="es-tip" data-es-tip hidden><p data-es-tipt></p><button type="button" data-es="tip-x">' + t("entendido") + '</button></div></div>' +
    '<footer class="cn-bot">' +
      '<button type="button" class="cn-lado es-lado" data-es="construir"><span aria-hidden="true">🏗️</span>' + t("construir") + '<i class="cn-punto" data-es-pc hidden></i></button>' +
      '<button type="button" class="cn-fichar" data-es="animar"><b>' + t("animar") + '</b><span data-es-val></span></button>' +
      '<button type="button" class="cn-lado es-lado" data-es="club"><span aria-hidden="true">🏆</span>' + t("club") + '<i class="cn-punto" data-es-mc hidden></i></button>' +
    '</footer>' +
    '<div class="cn-hoja" data-es-hoja hidden><div class="cn-hoja__caja"><header><h2 data-es-ht></h2><button type="button" class="cn-ic" data-es="hoja-x" aria-label="' + t("cerrar") + '">✕</button></header><div data-es-hc></div></div></div>' +
    '<div class="cn-capa" data-es-capa hidden></div><div class="cn-toast" data-es-toast hidden></div>' +
    '<div class="es-flecha" data-es-flecha hidden><div class="es-burb" data-es-burb></div><svg class="es-flecha__f" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 44 L4 22 H14 V2 H26 V22 H36 Z" /></svg></div>';
  raiz.appendChild(w);
  const $ = (s) => w.querySelector(s);
  const cv = $(".cn-cv"), zona = $(".cn-zona");
  let g = cv.getContext("2d");
  const el = { mon: $("[data-es-mon]"), ps: $("[data-es-ps]"), cat: $("[data-es-cat]"), aforo: $("[data-es-aforo]"), dia: $("[data-es-dia]"), prog: $("[data-es-prog]"), con: $("[data-es-con]"),
    pub: $("[data-es-pub]"), pct: $("[data-es-pct]"), bar: $("[data-es-bar]"), dem: $("[data-es-dem]"), med: $(".es-med"),
    combo: $("[data-es-combo]"), val: $("[data-es-val]"), pc: $("[data-es-pc]"), hoja: $("[data-es-hoja]"), ht: $("[data-es-ht]"), hc: $("[data-es-hc]"),
    capa: $("[data-es-capa]"), toast: $("[data-es-toast]"), mus: $("[data-es=musica]"), animar: $("[data-es=animar]"), construir: $(".es-lado[data-es=construir]"), flecha: $("[data-es-flecha]"), burb: $("[data-es-burb]"),
    ppn: $("[data-es-ppn]"), mc: $("[data-es-mc]"), parte: $("[data-es-parte]"), tip: $("[data-es-tip]"), tipt: $("[data-es-tipt]"), club: $(".es-lado[data-es=club]") };

  /* ───── medidas ───── */
  const M = { W: 0, H: 0, dpr: 1, sx0: 0, sy0: 0, sx1: 0, sy1: 0, px0: 0, py0: 0, px1: 0, py1: 0, pw: 0, ph: 0, tH: 0, tV: 0, mt: 0, esc: 1, sl: {}, plots: {} };
  function medir() {
    const r = zona.getBoundingClientRect(); M.W = Math.max(220, r.width); M.H = Math.max(240, r.height);
    M.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.round(M.W * M.dpr); cv.height = Math.round(M.H * M.dpr);
    M.mt = Math.max(30, Math.min(46, M.H * 0.075));                          // franja de servicios arriba y abajo
    const sh = M.H - 2 * M.mt - 8, sw = Math.min(M.W - 12, sh * 0.86, 540);
    M.sx0 = (M.W - sw) / 2; M.sx1 = M.sx0 + sw; M.sy0 = M.mt + 4; M.sy1 = M.sy0 + sh;
    const pw = sw * 0.38, ph = Math.min(pw * 1.5, sh * 0.44), cx = M.W / 2, cy = (M.sy0 + M.sy1) / 2;
    M.pw = pw; M.ph = ph; M.px0 = cx - pw / 2; M.px1 = cx + pw / 2; M.py0 = cy - ph / 2; M.py1 = cy + ph / 2;
    M.tH = (sw - pw) / 2 - 3; M.tV = (sh - ph) / 2 - 3;                     // grosor máximo de las gradas (este/oeste y norte/sur)
    M.esc = Math.max(0.8, Math.min(1.3, pw / 150));
    const yb = M.sy1 + 7, hb = M.mt - 10, yt = 8, hh = M.mt - 10, wb = Math.min(124, sw * 0.3), wm = Math.min(124, sw * 0.34), ws = Math.min(76, sw * 0.2);
    M.sl = { bar: { x: M.sx0, y: yb, w: wb, h: hb }, tienda: { x: M.sx1 - wb, y: yb, w: wb, h: hb }, parking: { x: M.sx0 + wb + 8, y: yb, w: sw - 2 * wb - 16, h: hb },
      marcador: { x: cx - wm / 2, y: yt, w: wm, h: hh }, pantallas: { x: M.sx0, y: yt, w: ws, h: hh }, pantallas2: { x: M.sx1 - ws, y: yt, w: ws, h: hh } };
    R.cache = null;
  }
  const thMax = (id) => (id === "este" || id === "oeste" ? M.tH : M.tV);
  const thN = (id, n) => (n <= 0 ? 0 : thMax(id) * (0.42 + 0.58 * (n - 1) / 5));
  const gth = (id) => thN(id, lv(S, id));
  /* marco local de cada grada: u a lo largo de la banda, v hacia fuera del campo */
  function marco(id) {
    const T = { norte: gth("norte"), sur: gth("sur"), este: gth("este"), oeste: gth("oeste") }, L1 = M.px1 - M.px0, L2 = M.py1 - M.py0;
    if (id === "norte") return { m: [1, 0, 0, -1, M.px0, M.py0], L: L1, eL: T.oeste, eR: T.este };
    if (id === "sur") return { m: [1, 0, 0, 1, M.px0, M.py1], L: L1, eL: T.oeste, eR: T.este };
    if (id === "este") return { m: [0, 1, 1, 0, M.px1, M.py0], L: L2, eL: T.norte, eR: T.sur };
    return { m: [0, 1, -1, 0, M.px0, M.py0], L: L2, eL: T.norte, eR: T.sur };
  }
  const aG = (F, u, v) => ({ x: F.m[0] * u + F.m[2] * v + F.m[4], y: F.m[1] * u + F.m[3] * v + F.m[5] });
  function puerta(id) { const F = marco(id), D = Math.max(gth(id), 10), p = aG(F, F.L / 2, D); return { gx: p.x, gy: p.y, dx: F.m[2], dy: F.m[3] }; }

  /* ───── ayudas de dibujo ───── */
  const rr = (x, y, w2, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w2, y, x + w2, y + h, r); g.arcTo(x + w2, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w2, y, r); g.closePath(); };
  function hash(a, b, c) { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  const fmtT = (s) => { s = Math.max(0, Math.ceil(s)); return s < 60 ? s + " s" : s < 3600 ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") : Math.floor(s / 3600) + " h " + String(Math.floor(s % 3600 / 60)).padStart(2, "0") + " min"; };
  function textoF(x, y, s, col, esc) { textos.push({ x, y, s, col, esc: esc || 1, t: 0, vida: 1.1 }); }
  function chispas(x, y, cols, n, v) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = (0.4 + Math.random()) * (v || 120); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, vida: 0.5 + Math.random() * 0.4, t: 0, col: cols[i % cols.length], tam: 2 + Math.random() * 2, tipo: "p" }); } }
  function confeti(x, y, n, s) { const C = ["#ffd23a", "#ff3b6b", "#38e07b", "#19d3ff", "#fff"]; for (let i = 0; i < n; i++) parts.push({ x: x + (Math.random() - 0.5) * (s || 80), y, vx: (Math.random() - 0.5) * 240, vy: -160 - Math.random() * 220, vida: 1.2 + Math.random() * 0.8, t: 0, col: C[i % C.length], tam: 4 + Math.random() * 3, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, tipo: "c" }); }
  function lanzaMoneda(x, y) { monedas.push({ x, y, vx: (Math.random() - 0.5) * 70, vy: -70 - Math.random() * 60, t: 0 }); }
  let toastT = 0;
  function toast(s, tipo) { el.toast.textContent = s; el.toast.className = "cn-toast" + (tipo ? " cn-toast--" + tipo : ""); el.toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.toast.hidden = true; }, 2300); }
  function banner(a, b, col) { const d = document.createElement("div"); d.className = "cn-banner"; d.style.setProperty("--c", col); d.innerHTML = "<b></b><small></small>"; d.firstChild.textContent = a; d.lastChild.textContent = b; zona.appendChild(d); setTimeout(() => d.remove(), 2600); }
  function shake(b) { b.classList.remove("cn-sacude"); void b.offsetWidth; b.classList.add("cn-sacude"); }
  /* lotes de rectángulos y círculos por color (muchas formas, pocas llamadas) */
  const lote = () => ({ r: new Map(), c: new Map() });
  const lr = (B, col, x, y, w2, h) => { let a = B.r.get(col); if (!a) B.r.set(col, a = []); a.push(x, y, w2, h); };
  const lc = (B, col, x, y, r) => { let a = B.c.get(col); if (!a) B.c.set(col, a = []); a.push(x, y, r); };
  function vuelca(B) {
    for (const [col, a] of B.r) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < a.length; i += 4) g.rect(a[i], a[i + 1], a[i + 2], a[i + 3]); g.fill(); }
    for (const [col, a] of B.c) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < a.length; i += 3) { g.moveTo(a[i] + a[i + 2], a[i + 1]); g.arc(a[i], a[i + 1], a[i + 2], 0, 6.283); } g.fill(); }
  }

  /* ───── lógica ───── */
  const despues = (id) => { const S2 = { n: Object.assign({}, S.n), tq: S.tq, ul: S.ul, pp: S.pp, es: S.es }; if (id === "tq") S2.tq++; else if (id === "ul") S2.ul++; else S2.n[id] = lv(S, id) + 1; return S2; };
  function terminadas(lista) {
    if (!lista.length) return;
    lista.forEach((id) => {
      const nv = lv(S, id); au.mejora(); au.fusion(Math.min(10, nv * 2));
      banner(t("listo"), nombre(id) + " · " + t("nivel", { n: nv }), "#ffd23a");
      if (SUELO.indexOf(id) >= 0) { const p = puerta(id); confeti(p.gx, p.gy, 40, 90); } else confeti(M.W / 2, M.H * 0.35, 30, 120);
    });
    S.st.obr += lista.length;
    R.cache = null; comprobarCat(); R.pr = partido(S, R.ctx); guarda();
  }
  function comprobarCat() {
    S.af = cap(S);
    const k = catDe(S);
    if (k > (S.ct || 0)) {
      S.ct = k; au.record(); confeti(M.W / 2, M.H * 0.3, 70, M.W * 0.6);
      if (k >= 3) { try { api.tiki(); } catch (e) { /* sin tikitexto */ } }
      banner(catN(k), t("catSube") + (k >= 3 ? " · " + t("tiki") : ""), "#ff8a3d");
    }
  }
  /* ───── partidos: rival, tipo (amistoso, liga, derbi, copa) y clima ───── */
  function sorteaPartido() {
    if (S.hint < 7) return { tipo: "liga", lluvia: false, rival: RIVALES[S.mp % RIVALES.length] };   // durante la guía, partidos normales
    let x = Math.random(), tipo = "liga";
    for (const k of Object.keys(TIPOS)) { x -= TIPOS[k].w; if (x < 0) { tipo = k; break; } }
    return { tipo, lluvia: Math.random() < 0.2, rival: tipo === "derbi" ? DERBI_R : RIVALES[Math.floor(Math.random() * RIVALES.length)] };
  }
  const tipoTxt = (c) => TIPOS[c.tipo].ico + " " + t("t_" + c.tipo) + (c.lluvia ? " ☔" : "");
  function empiezaPartido() {
    R.fin = false; R.score = [0, 0]; R.golT = 4 + Math.random() * 4; R.acum = 0; R.golPend = null;
    R.ctx = R.prox || sorteaPartido(); R.prox = sorteaPartido(); R.pr = partido(S, R.ctx);
    au.silbato();
    saque(Math.random() < 0.5 ? 0 : 1);
    if (R.ctx.tipo === "derbi" || R.ctx.tipo === "copa") { banner(tipoTxt(R.ctx), "vs " + R.ctx.rival, R.ctx.tipo === "copa" ? "#ffd23a" : "#ff4b4b"); if (R.ctx.tipo === "copa") confeti(M.W / 2, M.H * 0.3, 40, M.W * 0.6); tip("tip_" + R.ctx.tipo); }
    if (R.ctx.lluvia && R.pr.cub < 1) tip("tip_lluvia");
  }
  function finPartido() {
    R.fin = true; S.mp++; au.pita();
    const P = R.pr;
    if (P.lleno) { S.st.lle++; if (R.ctx.tipo === "derbi" || R.ctx.tipo === "copa") S.st.der++; }
    if ((S.pp || 0) > 0) S.st.alt++;
    S.mis.forEach((m) => { if (m.k === "rec") m.v = Math.max(m.v || 0, R.acum); });
    parte();
    if (R.acum > 0) { au.ovacion(0.8); guarda(); }
    if (P.lleno && P.fuera >= 1 && !R.ctx.lluvia) tip("tip_lleno", { n: fmt(P.fuera) });
    else if (S.mp > 6 && P.asis < P.cap * 0.55 && !R.ctx.lluvia) tip("tip_vacia");
  }
  /* parte del partido: marcador, público y de dónde ha salido el dinero */
  let parteT = 0;
  function parte() {
    if (R.sheet || !el.capa.hidden) return;
    const P = R.pr, k = P.total > 0 ? R.acum / P.total : 0, c = R.ctx;
    const it = (ic, v) => '<span><i aria-hidden="true">' + ic + "</i>" + fmt(v * k) + "</span>";
    el.parte.innerHTML = '<small class="es-parte__tipo" data-k="' + c.tipo + '">' + tipoTxt(c) + " · " + t("final") + "</small>" +
      '<b class="es-parte__res">' + t("tuEq") + " <em>" + R.score[0] + " - " + R.score[1] + "</em> " + c.rival + "</b>" +
      '<p class="es-parte__pub">👥 ' + fmt(P.asis) + " / " + fmt(P.cap) + (P.lleno ? ' <strong>' + t("lleno") + "</strong>" : "") + "</p>" +
      '<p class="es-parte__des">' + it("🎟️", P.ent) + it("🍺", P.bar) + it("🧣", P.tienda) + it("🅿️", P.parking) + "</p>" +
      '<p class="es-parte__tot"><span class="cn-moneda cn-moneda--s"></span>+' + fmt(R.acum) + "</p>";
    el.parte.hidden = false; el.parte.classList.remove("es-parte--sal"); void el.parte.offsetWidth; el.parte.classList.add("es-parte--sal");
    clearTimeout(parteT); parteT = setTimeout(() => { el.parte.hidden = true; }, 3800);
  }
  /* consejos que salen una sola vez, la primera vez que pasa algo */
  let tipT = 0;
  function tip(k, v) {
    if (S.hint < 7 || S.tips[k] || !el.capa.hidden || R.sheet) return;
    S.tips[k] = 1; el.tipt.textContent = t(k, v); el.tip.hidden = false; au.mejora();
    clearTimeout(tipT); tipT = setTimeout(() => { el.tip.hidden = true; }, 8000);
  }
  /* ───── misiones ───── */
  function misObj(k) {
    const d = Math.min(12, S.mi || 0);
    if (k === "toq") return 30 + 10 * d;
    if (k === "lle") return 2 + Math.floor(d / 4);
    if (k === "obr") return 1 + Math.floor(d / 5);
    if (k === "alt") return 3;
    if (k === "rec") return Math.max(50, Math.round(porPartido(S) * 1.5));
    return 1;
  }
  const misCont = (k) => (k === "toq" ? S.st.toq : k === "dir" ? S.st.dir : S.st[k] || 0);
  const misProg = (m) => (m.k === "rec" ? m.v || 0 : misCont(m.k) - m.b);
  const misOk = (m) => misProg(m) >= m.o;
  function nuevaMision() {
    const act = S.mis.map((m) => m.k);
    let pool = MIS_K.filter((k) => act.indexOf(k) < 0);
    if (S.hint < 7) pool = pool.filter((k) => k === "toq" || k === "lle" || k === "obr" || k === "dir");
    const k = pool[Math.floor(Math.random() * pool.length)] || "toq";
    return { k, o: misObj(k), b: misCont(k), v: 0, r: Math.max(60, Math.round(porSeg(S) * (40 + 10 * Math.min(8, S.mi || 0)))) };
  }
  while (S.mis.length < 3) S.mis.push(nuevaMision());
  const misTxt = (m) => t("m_" + m.k, { n: m.k === "rec" ? fmt(m.o) : m.o });
  function reclamar(i) {
    const m = S.mis[i]; if (!m || !misOk(m)) return false;
    S.mon += m.r; S.rec += m.r; S.mi++;
    au.record(); confeti(M.W / 2, M.H * 0.35, 50, M.W * 0.5); textoF(M.W / 2, M.H * 0.4, "+" + fmt(m.r), "#ffe066", 1.5);
    let sub = "+" + fmt(m.r);
    if (S.mi % 10 === 0) { try { api.tiki(); } catch (e) { /* sin tikitexto */ } sub += " · " + t("tiki"); }
    banner(t("misHecha"), sub, "#38e07b");
    S.mis[i] = nuevaMision(); R.hud = 1; guarda(); firmaAnt = ""; refrescaHoja(true); pintaHud();
    return true;
  }
  function avisaMisiones() {
    S.mis.forEach((m) => { if (!m.av && misOk(m)) { m.av = 1; toast("🎯 " + t("misHecha") + " · " + misTxt(m), "ok"); tip("tip_mis"); } });
  }
  /* ───── estadio nuevo (empezar de cero a cambio de estrellas) ───── */
  let confNuevo = 0;
  function nuevoEstadio(seguro) {
    const n = estrellasGana(S); if (!n) return false;
    if (!seguro && performance.now() - confNuevo > 4000) { confNuevo = performance.now(); firmaAnt = ""; refrescaHoja(true); return false; }
    confNuevo = 0;
    S.es += n; S.ne = (S.ne || 0) + 1; S.n = {}; S.ob = {}; S.tq = 0; S.ul = 0; S.pp = 0; S.mon = 40 + 300 * S.es; S.af = cap(S);
    if (S.ne === 1) { try { api.tiki(); } catch (e) { /* sin tikitexto */ } }
    S.mis = []; while (S.mis.length < 3) S.mis.push(nuevaMision());
    R.cache = null; R.pr = partido(S, R.ctx); cierraHoja(); au.record();
    confeti(M.W / 2, M.H * 0.3, 90, M.W * 0.7); banner(t("nuevoOk"), "+" + n + " ⭐" + (S.ne === 1 ? " · " + t("tiki") : ""), "#ffd23a");
    pintaHud(); guarda(); return true;
  }
  /* ───── ayuda: 6 tarjetas que explican el juego ───── */
  const AY = ["🏟️", "✨", "💰", "🎟️", "🔥", "⭐"];
  function ayuda(i) {
    i = i || 0; R.ay = i;
    let pts = ""; for (let k = 0; k < AY.length; k++) pts += '<i class="' + (k === i ? "on" : "") + '"></i>';
    el.capa.innerHTML = '<div class="cn-modal es-ay"><div class="es-ay__ico" aria-hidden="true">' + AY[i] + '</div><small class="es-ay__n">' + t("ayuda") + " · " + (i + 1) + "/" + AY.length + '</small><h2>' + t("ay" + (i + 1) + "t") + "</h2><p>" + t("ay" + (i + 1)) + '</p><div class="es-ay__pts" aria-hidden="true">' + pts + "</div>" +
      '<button type="button" class="cn-bt" data-es="' + (i < AY.length - 1 ? "ay-sig" : "ay-fin") + '">' + (i < AY.length - 1 ? t("sig") + " ›" : t("aJugar")) + "</button></div>";
    el.capa.hidden = false; el.flecha.hidden = true;
  }
  const PX = (nx) => M.px0 + 6 + nx * (M.pw - 12), PY = (ny) => M.py0 + 6 + ny * (M.ph - 12);
  function reposo(q) {
    const f = FORM[q.eq][q.k]; q.hx = f[0]; q.hy = q.eq ? 1 - f[1] : f[1];
    q.x = PX(q.hx) + (hash(q.k, q.eq, 7) - 0.5) * 6; q.y = PY(q.hy); q.vx = 0; q.vy = q.eq ? 1 : -1; q.sp = 0; q.lean = 0;
  }
  function saque(eq) {
    jug.forEach(reposo);
    const cx = (M.px0 + M.px1) / 2, cy = (M.py0 + M.py1) / 2, h = eq * 11 + 10;
    jug[h].x = cx - 4; jug[h].y = cy + 2; pl.holder = h; pl.pass = null; pl.shot = null; pl.hold = 0.9; pl.pausa = 0;
    bola.x = cx; bola.y = cy; bola.z = 0;
    arb.x = cx + M.pw * 0.28; arb.y = cy + 6;
  }
  function animar(x, y) {
    const ahora = performance.now();
    R.combo = ahora - R.tapT < 650 ? Math.min(30, R.combo + 1) : 1; R.tapT = ahora; R.comboT = 0.9;
    const m = 1 + Math.min(2, R.combo / 12);
    const v = valorToque(S) * m + 0.2;
    S.mon += v; S.rec += v; S.st.toq++;
    /* sin sonido al animar (a petición del titular) */
    if (x === undefined) { x = M.W / 2 + (Math.random() - 0.5) * M.W * 0.4; y = M.H * 0.5; }
    textoF(x, y - 8, "+" + fmt(v), m > 1.5 ? "#ffe066" : "#fff", 0.8 + 0.2 * m);
    chispas(x, y, ["#ffe066", "#ffffff"], 4, 90); R.hud = Math.max(R.hud, 0.4);
    let mejor = null, md = 1e9;
    SUELO.forEach((id) => { const p = puerta(id), dd = Math.hypot(x - p.gx, y - p.gy); if (dd < md) { md = dd; mejor = id; } });
    if (mejor) R.bob[mejor] = 1;
    pintaHud();
  }
  function comprar(id) {
    if (!disponible(S, id)) return;
    const p = precio(S, id);
    if (S.mon < p) { au.error(); toast(t("sinDinero")); shake(el.hc); return; }
    if (compra(S, id, ahoraS())) {
      au.compra(); grua(id);
      if (S.ob[id]) { if (SUELO.indexOf(id) >= 0) { const q = puerta(id); chispas(q.gx, q.gy, ["#ffcc00", "#fff"], 14, 140); } }
      else { au.mejora(); textoF(M.W / 2, M.H * 0.4, "+", "#9dffb8", 1.4); }
      R.cache = null; R.hud = 1; pintaHud(); guarda(); firmaAnt = ""; refrescaHoja(true);
    }
  }
  function lanzaDirigible() { const dir = Math.random() < 0.5 ? 1 : -1; R.dir = { x: dir > 0 ? -70 : M.W + 70, y: M.H * (0.12 + Math.random() * 0.12), vx: dir * (60 + Math.random() * 30), t: 0, ph: Math.random() * 6 }; }
  function cogeDirigible() {
    const d = R.dir; if (!d) return;
    const v = Math.max(30, porSeg(S) * 15); S.mon += v; S.rec += v; S.st.dir++;
    au.destello(); confeti(d.x, d.y, 50, 70); textoF(d.x, d.y + 10, "+" + fmt(v), "#ffe066", 1.5); banner(t("dir"), "+" + fmt(v), "#ffd23a");
    R.dir = null; R.dirT = 40 + Math.random() * 40; R.hud = 1;
  }
  function gol(eq) {
    R.score[eq]++; R.flash = 1; au.gol(); const cx = (M.px0 + M.px1) / 2, gy = eq === 0 ? M.py0 : M.py1;
    textoF(cx, (M.py0 + M.py1) / 2, t("gol"), "#fff", 1.7); confeti(cx, gy, 24, 100);
  }

  /* ───── la jugada: pases, regates y disparos con portero ───── */
  const tiene = (i) => jug[i];
  function rivalGK(eq) { return jug[(1 - eq) * 11]; }
  function pasa() {
    const h = jug[pl.holder], eq = h.eq, adelante = eq === 0 ? -1 : 1;
    let to = -1;
    if (R.golPend !== null && R.golPend !== eq && Math.random() < 0.9) {            // robo: el balón pasa al rival
      let md = 1e9; for (let i = (1 - eq) * 11 + 1; i < (1 - eq) * 11 + 11; i++) { const dd = Math.hypot(jug[i].x - h.x, jug[i].y - h.y); if (dd < md) { md = dd; to = i; } }
    } else {
      let ms = -1e9;
      for (let i = eq * 11 + 1; i < eq * 11 + 11; i++) {
        if (i === pl.holder) continue; const q = jug[i], dd = Math.hypot(q.x - h.x, q.y - h.y);
        if (dd < 18 || dd > M.ph * 0.7) continue;
        const prog = (q.y - h.y) * adelante, sc = prog * (R.golPend === eq ? 1.4 : 0.5) - dd * 0.25 + Math.random() * M.ph * 0.25;
        if (sc > ms) { ms = sc; to = i; }
      }
      if (to < 0) to = eq * 11 + 1 + Math.floor(Math.random() * 10);
    }
    const q = jug[to], d = Math.max(0.28, Math.min(0.8, Math.hypot(q.x - h.x, q.y - h.y) / 200));
    pl.pass = { x0: bola.x, y0: bola.y, to, t: 0, d };
  }
  function dispara() {
    const h = jug[pl.holder], eq = h.eq, gy = eq === 0 ? M.py0 : M.py1, cx = (M.px0 + M.px1) / 2, gw = M.pw * 0.2;
    const gx = cx + (Math.random() - 0.5) * gw * 0.9, res = R.golPend === eq ? "gol" : Math.random() < 0.65 ? "para" : "fuera", k = rivalGK(eq);
    let x1 = gx, y1 = gy + (eq === 0 ? -3 : 3);
    if (res === "para") { x1 = k.x; y1 = k.y + (eq === 0 ? 2 : -2); }
    if (res === "fuera") { x1 = gx + (Math.random() < 0.5 ? -1 : 1) * gw * 0.8; y1 = gy + (eq === 0 ? -6 : 6); }
    pl.shot = { x0: bola.x, y0: bola.y, x1, y1, t: 0, d: 0.34 + Math.random() * 0.14, res, eq, gx };
  }
  function resuelve(s) {
    if (s.res === "gol") { gol(s.eq); R.golPend = null; pl.pausa = 1.5; pl.sacaEq = 1 - s.eq; return; }
    const k = (1 - s.eq) * 11; pl.holder = k; pl.hold = 0.9; if (s.res === "para") textoF(bola.x, bola.y - 14, "✋", "#fff", 1);
  }
  function juegaBola(dt) {
    if (pl.pausa > 0) { pl.pausa -= dt; if (pl.pausa <= 0) saque(pl.sacaEq); return; }
    if (pl.shot) {
      const s = pl.shot; s.t += dt / s.d; const k = Math.min(1, s.t);
      bola.x = s.x0 + (s.x1 - s.x0) * k; bola.y = s.y0 + (s.y1 - s.y0) * k; bola.z = Math.sin(Math.PI * k) * 5; bola.rot += dt * 18;
      if (k >= 1) { const sh = pl.shot; pl.shot = null; resuelve(sh); }
      return;
    }
    if (pl.pass) {
      const p = pl.pass, q = jug[p.to]; p.t += dt / p.d; const k = Math.min(1, p.t);
      bola.x = p.x0 + (q.x - p.x0) * k; bola.y = p.y0 + (q.y - p.y0) * k; bola.z = Math.sin(Math.PI * k) * 6; bola.rot += dt * 12;
      if (k >= 1) { pl.holder = p.to; pl.pass = null; pl.hold = 0.35 + Math.random() * 0.6; bola.z = 0; }
      return;
    }
    const h = jug[pl.holder]; bola.x += (h.x + h.vx * 0.12 - bola.x) * Math.min(1, dt * 14); bola.y += (h.y - 1 - bola.y) * Math.min(1, dt * 14); bola.z = 0; bola.rot += h.sp * dt * 0.3;
    pl.hold -= dt;
    if (pl.hold <= 0) {
      const eq = h.eq, meta = eq === 0 ? M.py0 : M.py1, dist = Math.abs(h.y - meta) / M.ph;
      if (h.k !== 0 && ((R.golPend === eq && dist < 0.5) || (dist < 0.26 && Math.random() < 0.55))) dispara(); else pasa();
    }
  }
  function mueveJugadores(dt) {
    R.tt += dt;
    const cx = (M.px0 + M.px1) / 2, bn = (bola.y - M.py0) / M.ph, vmax = 40 * M.esc;
    const s = pl.shot;
    for (let i = 0; i < 22; i++) {
      const q = jug[i], H = FORM[q.eq][q.k], hy = q.eq ? 1 - H[1] : H[1];
      let tx, ty;
      if (q.k === 0) {                                          // portero
        ty = q.eq ? PY(0.04) : PY(0.96);
        tx = cx + Math.max(-1, Math.min(1, (bola.x - cx) / (M.pw * 0.5))) * M.pw * 0.12;
        if (s && s.eq !== q.eq) { tx = s.res === "gol" ? s.gx + (s.gx < cx ? 1 : -1) * M.pw * 0.07 : s.x1; q.lean = Math.max(-1, Math.min(1, (tx - q.x) / 10)) * 0.9; } else q.lean *= 0.9;
      } else {
        const shift = (bn - 0.5) * 0.5 * (0.5 + 0.5 * (q.eq ? 1 - H[1] : H[1]));
        ty = PY(Math.max(0.05, Math.min(0.95, hy + shift))) + Math.sin(R.tt * 0.7 + i * 1.7) * 4;
        tx = PX(H[0]) + (bola.x - cx) * 0.3 + Math.cos(R.tt * 0.6 + i * 2.3) * 5;
        if (i === pl.holder && !pl.shot) { ty += (q.eq === 0 ? -1 : 1) * 24; tx += (cx - q.x) * 0.15; }
        if (pl.pass && pl.pass.to === i) { tx = q.x; ty = q.y; }
        tx = Math.max(M.px0 + 5, Math.min(M.px1 - 5, tx)); ty = Math.max(M.py0 + 5, Math.min(M.py1 - 5, ty));
      }
      const dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy), v = Math.min(vmax * (i === pl.holder ? 0.7 : 1), d * 2.4);
      if (d > 0.4) { q.vx = dx / d * v; q.vy = dy / d * v; } else { q.vx *= 0.8; q.vy *= 0.8; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.sp = Math.hypot(q.vx, q.vy); q.ph += q.sp * dt * 0.42;
    }
    const dx = bola.x - arb.x, dy = bola.y + 14 - arb.y, d = Math.hypot(dx, dy), v = Math.min(22, d * 1.5);
    if (d > 1) { arb.vx = dx / d * v; arb.vy = dy / d * v; } arb.x += arb.vx * dt; arb.y += arb.vy * dt; arb.sp = v; arb.ph += v * dt * 0.42;
  }

  /* ───── dibujo: escena estática (con caché) ───── */
  function escenario() {
    const gr = g.createLinearGradient(0, 0, 0, M.H); gr.addColorStop(0, "#2b7a4f"); gr.addColorStop(1, "#1b4f38");
    g.fillStyle = gr; g.fillRect(0, 0, M.W, M.H);
    /* hierba moteada y árboles fuera de la plaza */
    const B = lote();
    for (let i = 0; i < 160; i++) { const x = hash(i, 1, 9) * M.W, y = hash(i, 2, 9) * M.H; lr(B, "rgba(255,255,255,.04)", x, y, 3, 1.5); lr(B, "rgba(0,0,0,.05)", x + 2, y + 2, 2, 1.5); }
    vuelca(B);
    const fuera = (x, y, r) => x > M.sx0 - 10 - r && x < M.sx1 + 10 + r && y > M.sy0 - M.mt - 6 - r && y < M.sy1 + M.mt + 6 + r;
    for (let i = 0; i < 40; i++) {
      const x = hash(i, 5, 3) * M.W, y = hash(i, 6, 3) * M.H, r = 6 + hash(i, 7, 3) * 6;
      if (fuera(x, y, r)) continue;
      g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(x + 3, y + r * 0.8, r, r * 0.55, 0, 0, 6.283); g.fill();
      g.fillStyle = "#1c6b3c"; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.fillStyle = "#2f9b57"; g.beginPath(); g.arc(x - r * 0.25, y - r * 0.3, r * 0.62, 0, 6.283); g.fill(); g.fillStyle = "#53c97b"; g.beginPath(); g.arc(x - r * 0.4, y - r * 0.5, r * 0.28, 0, 6.283); g.fill();
    }
    /* plaza */
    const x = M.sx0 - 6, y = M.sy0 - M.mt + 2, w2 = M.sx1 - M.sx0 + 12, h = M.sy1 - M.sy0 + 2 * M.mt - 4;
    g.fillStyle = "rgba(0,0,0,.28)"; rr(x + 3, y + 5, w2, h, 18); g.fill();
    const pg = g.createLinearGradient(0, y, 0, y + h); pg.addColorStop(0, "#454e7a"); pg.addColorStop(1, "#343c63");
    g.fillStyle = pg; rr(x, y, w2, h, 18); g.fill();
    g.save(); rr(x, y, w2, h, 18); g.clip(); g.strokeStyle = "rgba(255,255,255,.045)"; g.lineWidth = 1;
    for (let i = -h; i < w2; i += 14) { g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + h, y); g.stroke(); }
    g.restore();
    g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 2; rr(x, y, w2, h, 18); g.stroke();
  }
  function campo() {
    const x = M.px0, y = M.py0, w2 = M.pw, h = M.ph, n = 12, cu = lv(S, "cesped");
    const a = cu >= 5 ? "#23b04f" : "#27a64d", b = cu >= 5 ? "#188f3d" : "#1f9042";
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x - 2, y - 2, w2 + 4, h + 4);
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(x, y + h * i / n, w2, h / n + 0.6); }
    if (cu >= 3) { g.fillStyle = "rgba(255,255,255,.045)"; for (let i = 0; i < n; i += 2) for (let j = 0; j < 6; j++) g.fillRect(x + w2 * (j + (i % 4 ? 0.5 : 0)) / 6, y + h * i / n, w2 / 12, h / n); }
    const Bn = lote(); for (let i = 0; i < 260; i++) lr(Bn, i % 2 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.06)", x + hash(i, 1, 4) * w2, y + hash(i, 2, 4) * h, 1.6, 1.2); vuelca(Bn);
    /* sombras de las gradas sobre el césped */
    SUELO.forEach((id) => {
      const nv = lv(S, id); if (!nv) return; const F = marco(id), a0 = 0.16 + 0.03 * nv;
      const p0 = aG(F, F.L / 2, 0), p1 = aG(F, F.L / 2, 14), gr = g.createLinearGradient(p0.x, p0.y, p1.x, p1.y); gr.addColorStop(0, "rgba(0,0,0," + a0 + ")"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.save(); g.beginPath(); g.rect(x, y, w2, h); g.clip(); g.fillStyle = gr; g.fillRect(x, y, w2, h); g.restore();
    });
    g.strokeStyle = "rgba(255,255,255,.88)"; g.lineWidth = 1.5; const m = 4; g.strokeRect(x + m, y + m, w2 - 2 * m, h - 2 * m);
    g.beginPath(); g.moveTo(x + m, y + h / 2); g.lineTo(x + w2 - m, y + h / 2); g.stroke();
    g.beginPath(); g.arc(x + w2 / 2, y + h / 2, w2 * 0.15, 0, 6.283); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x + w2 / 2, y + h / 2, 1.6, 0, 6.283); g.fill();
    const pw = w2 * 0.56, ph = h * 0.15, gw = w2 * 0.26, gh = h * 0.06;
    g.strokeRect(x + (w2 - pw) / 2, y + m, pw, ph); g.strokeRect(x + (w2 - pw) / 2, y + h - m - ph, pw, ph);
    g.strokeRect(x + (w2 - gw) / 2, y + m, gw, gh); g.strokeRect(x + (w2 - gw) / 2, y + h - m - gh, gw, gh);
    g.beginPath(); g.arc(x + w2 / 2, y + m + ph * 0.8, w2 * 0.11, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke(); g.beginPath(); g.arc(x + w2 / 2, y + h - m - ph * 0.8, w2 * 0.11, 1.25 * Math.PI, 1.75 * Math.PI); g.stroke();
    [[x + m, y + m, 0], [x + w2 - m, y + m, 1], [x + m, y + h - m, 3], [x + w2 - m, y + h - m, 2]].forEach(([cx, cy, q]) => { g.beginPath(); g.arc(cx, cy, 5, q * Math.PI / 2, q * Math.PI / 2 + Math.PI / 2); g.stroke(); });
    /* porterías con red */
    [[y - 5, -1], [y + h, 1]].forEach(([gy2]) => {
      const gx = x + (w2 - gw * 0.78) / 2, ww = gw * 0.78; g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(gx, gy2, ww, 5);
      g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 0.6; for (let i = 0; i <= ww; i += 3) { g.beginPath(); g.moveTo(gx + i, gy2); g.lineTo(gx + i, gy2 + 5); g.stroke(); }
      g.strokeStyle = "#fff"; g.lineWidth = 1.6; g.strokeRect(gx, gy2, ww, 5);
    });
  }
  /* una grada en su marco local: escalones, aficionados, pasillos, tejado según el nivel */
  function grada(id, idx, occ, bobk, ts) {
    const nv = lv(S, id); if (nv <= 0) return;
    const F = marco(id), D = gth(id), Lg = F.L, eL = F.eL, eR = F.eR;
    g.save(); g.transform(F.m[0], F.m[1], F.m[2], F.m[3], F.m[4], F.m[5]);
    const trazo = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(Lg, 0); g.lineTo(Lg + eR, D); g.lineTo(-eL, D); g.closePath(); };
    const madera = nv <= 1;
    const bg = g.createLinearGradient(0, 0, 0, D); bg.addColorStop(0, madera ? "#6a4e31" : "#8088aa"); bg.addColorStop(1, madera ? "#4d3a26" : "#6a7295");
    trazo(); g.fillStyle = bg; g.fill();
    g.save(); trazo(); g.clip();
    const rh = 6.4, nr = Math.max(1, Math.floor(D / rh)), rh2 = D / nr, B = lote(), Hd = lote();
    const verde = PAL[idx], secA = mezcla(verde, "#10163a", 0.38), secB = mezcla(verde, "#10163a", 0.18), secC = mezcla(verde, "#ffffff", 0.28);
    for (let r = 0; r < nr; r++) {
      const v0 = r * rh2, fr = (v0 + rh2 / 2) / D, ul = -eL * fr, ur = Lg + eR * fr, len = ur - ul;
      lr(B, madera ? (r % 2 ? "#6b4f33" : "#785a3a") : (r % 2 ? "#8991b3" : "#7c85a8"), ul - 3, v0, len + 6, rh2);
      lr(B, "rgba(255,255,255,.18)", ul - 3, v0, len + 6, 0.8); lr(B, "rgba(0,0,0,.2)", ul - 3, v0 + rh2 - 0.8, len + 6, 0.8);
      const secs = Math.max(1, Math.round(len / 78)), per = Math.max(3, Math.floor(len / (6.2 * secs))), ns = secs * per, sww = len / ns, pr = Math.min(1, occ * (1.3 - 0.55 * fr));
      for (let i = 0; i < ns; i++) {
        const x = ul + (i + 0.5) * sww;
        if (i % per === 0 && i > 0) { lr(B, "#bcc3de", x - sww / 2, v0, sww, rh2); continue; }          // pasillo
        const sec = Math.floor(i / per), u = hash(idx + 1, r, i);
        const ec = madera ? "#9a7650" : nv >= 3 && sec % 2 ? secC : sec % 2 ? secB : secA;
        let dy = 0;
        if (u < pr) {
          if (bobk > 0) dy = Math.sin(i * 0.9 + r * 0.7 + ts * 0.02) * 1.8 * bobk;
          lr(B, ec, x - sww / 2 + 0.7, v0 + 1, sww - 1.4, rh2 - 2);
          const k = hash(idx + 9, r, i), col = k < 0.5 ? verde : k < 0.72 ? "#ffffff" : k < 0.84 ? "#1b2250" : k < 0.93 ? PAL[(idx + 1) % 4] : "#ffe066";
          lr(B, col, x - sww * 0.3, v0 + rh2 * 0.42 + dy, sww * 0.6, rh2 * 0.5);
          lc(Hd, PIEL[Math.floor(hash(idx + 3, r, i) * 5)], x, v0 + rh2 * 0.3 + dy, Math.max(1.1, rh2 * 0.19));
          if (bobk > 0.4 && k > 0.5) lr(B, "#f5d0a9", x - sww * 0.45, v0 + dy - 0.4, 1, 1.8);
        } else lr(B, ec, x - sww / 2 + 0.7, v0 + 1, sww - 1.4, rh2 - 2);
      }
    }
    vuelca(B); vuelca(Hd);
    if (nv >= 5) {                                          // segundo anillo: pasillo central de cristal
      const v = D * 0.3; g.fillStyle = "rgba(205,212,236,.92)"; g.fillRect(-eL - 4, v, Lg + eL + eR + 8, 5); g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(-eL - 4, v + 5, Lg + eL + eR + 8, 1.2);
      g.fillStyle = "rgba(255,255,255,.05)"; g.fillRect(-eL - 4, v + 6, Lg + eL + eR + 8, D);
    }
    if (nv >= 4) {                                          // tejado
      const v = D * (nv >= 6 ? 0.34 : 0.5);
      g.fillStyle = "rgba(14,20,56,.36)"; g.fillRect(-eL - 4, v, Lg + eL + eR + 8, D - v + 2);
      g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 1; g.beginPath();
      for (let u = -eL - 4; u < Lg + eR + 4; u += 14) { g.moveTo(u, v); g.lineTo(u + 7, D); g.moveTo(u + 14, v); g.lineTo(u + 7, D); } g.stroke();
      g.fillStyle = "#e4eaff"; g.fillRect(-eL - 4, v - 1.4, Lg + eL + eR + 8, 2.4);
      g.fillStyle = "#cfd8f6"; for (let u = 0; u <= Lg; u += 36) { g.beginPath(); g.arc(u, v, 1.9, 0, 6.283); g.fill(); }
      g.fillStyle = "#b9c4ec"; g.fillRect(-eL - 4, D - 3, Lg + eL + eR + 8, 3);
    }
    g.restore();
    if (nv >= 6) { g.strokeStyle = "#ffd23a"; g.lineWidth = 2.4; trazo(); g.stroke(); }
    else { g.strokeStyle = "rgba(0,0,0,.5)"; g.lineWidth = 1.4; trazo(); g.stroke(); }
    /* valla de publicidad en el borde del campo */
    const cols = ["#e5484d", "#ffd23a", "#2fbf71", "#3b7bff", "#ffffff"], pw = Math.max(10, Lg / 14);
    for (let u = 0, k = 0; u < Lg; u += pw, k++) { g.fillStyle = cols[(k + idx) % 5]; g.fillRect(u, -3.8, Math.min(pw, Lg - u) - 0.8, 3.4); }
    g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, -0.5, Lg, 0.7);
    /* puerta de acceso */
    g.fillStyle = "#ffd23a"; g.fillRect(Lg / 2 - 9, D - 1.2, 18, 3.4); g.fillStyle = "#7a3b00"; g.fillRect(Lg / 2 - 5, D - 0.5, 10, 2.2);
    g.restore();
  }
  /* solar: espacio vacío donde construir (se puede tocar) */
  function solar(id, idx, nx, ny, rect, etiqueta) {
    g.save(); g.setLineDash([6, 5]); g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 1.5; g.fillStyle = "rgba(255,255,255,.07)";
    rr(rect.x, rect.y, rect.w, rect.h, 8); g.fill(); g.stroke(); g.restore();
    const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
    g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(cx, cy - (etiqueta ? 4 : 0), Math.min(11, rect.h * 0.3), 0, 6.283); g.fillStyle = "rgba(255,210,58,.9)"; g.fill();
    g.fillStyle = "#3a1500"; g.font = "900 " + Math.round(Math.min(11, rect.h * 0.3) * 1.5) + "px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("+", cx, cy - (etiqueta ? 4 : 0) + 0.5);
    if (etiqueta) { g.fillStyle = "#fff"; g.font = "800 9px system-ui, sans-serif"; g.fillText(etiqueta, cx, cy + Math.min(11, rect.h * 0.3) + 4); }
    M.plots[id] = rect;
  }
  function solarGrada(id, idx) {
    const F = marco(id), D = Math.max(thN(id, 1) * 0.8, 24), Lg = F.L;
    const a = aG(F, 2, 2), b = aG(F, Lg - 2, D), rect = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
    solar(id, idx, 0, 0, rect, nombre(id));
  }
  /* servicios */
  function servicio(id) {
    const r = M.sl[id], nv = lv(S, id), x = r.x, y = r.y, w2 = r.w, h = r.h;
    if (nv <= 0) { solar(id, 0, 0, 0, r, null); g.font = "700 14px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.globalAlpha = 0.55; g.fillText(ITEMS[id].ico, x + 12, y + h / 2); g.globalAlpha = 1; return; }
    g.fillStyle = "rgba(0,0,0,.3)"; rr(x + 1, y + 3, w2, h, 7); g.fill();
    if (id === "parking") {
      g.fillStyle = "#3d4566"; rr(x, y, w2, h, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 1; rr(x, y, w2, h, 7); g.stroke();
      const n = Math.min(26, 4 + nv * 4), cw = Math.max(7, Math.min(13, (w2 - 10) / 13)), col = ["#ff5a5a", "#5ac8ff", "#ffe066", "#f2f2f2", "#7dffb0", "#c28bff"];
      g.strokeStyle = "rgba(255,255,255,.3)"; for (let i = 0; i <= 13; i++) { const cx = x + 5 + i * (w2 - 10) / 13; g.beginPath(); g.moveTo(cx, y + 3); g.lineTo(cx, y + h - 3); g.stroke(); }
      for (let i = 0; i < n; i++) {
        const slot = Math.floor(hash(7, i, nv) * 26), cx = x + 6 + (slot % 13) * (w2 - 10) / 13, cy = y + 4 + Math.floor(slot / 13) * (h / 2 - 2), chh = h / 2 - 6;
        g.fillStyle = col[i % 6]; rr(cx, cy, cw * 0.72, chh, 2); g.fill(); g.fillStyle = "rgba(20,30,60,.65)"; g.fillRect(cx + 1, cy + chh * 0.25, cw * 0.72 - 2, chh * 0.28);
      }
    } else {
      const c1 = id === "bar" ? "#c9732a" : "#6a4fe0", c2 = id === "bar" ? "#e0483d" : "#ffd23a";
      g.fillStyle = c1; rr(x, y, w2, h, 7); g.fill();
      g.save(); rr(x, y, w2, h * 0.45, 7); g.clip(); const sw = 8; for (let i = 0; i * sw < w2; i++) { g.fillStyle = i % 2 ? "#fff" : c2; g.fillRect(x + i * sw, y, sw, h * 0.45); } g.restore();
      g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x, y + h * 0.45, w2, 2);
      g.strokeStyle = "rgba(0,0,0,.45)"; g.lineWidth = 1.2; rr(x, y, w2, h, 7); g.stroke();
      g.font = "700 " + Math.round(h * 0.52) + "px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText(ITEMS[id].ico, x + w2 / 2 - 9, y + h * 0.7);
    }
    g.fillStyle = "rgba(10,10,40,.8)"; rr(x + w2 - 24, y + 2, 22, 11, 5); g.fill(); g.fillStyle = "#fff"; g.font = "900 8px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t("nv", { n: nv }), x + w2 - 13, y + 7.8);
  }
  function marcadorEstatico() {
    const r = M.sl.marcador, nm = lv(S, "marcador");
    if (nm <= 0) { solar("marcador", 0, 0, 0, r, null); g.font = "700 14px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.globalAlpha = 0.55; g.fillText("📟", r.x + 12, r.y + r.h / 2); g.globalAlpha = 1; return; }
    g.fillStyle = "#222a4c"; g.fillRect(r.x + r.w * 0.2, r.y + r.h - 2, 5, 5); g.fillRect(r.x + r.w * 0.8 - 5, r.y + r.h - 2, 5, 5);
    g.fillStyle = "#0b0f24"; rr(r.x, r.y, r.w, r.h, 6); g.fill(); g.strokeStyle = nm >= 4 ? "#ffd23a" : "#8d96c8"; g.lineWidth = 1.6; g.stroke();
  }
  function pantallasEstatico() {
    ["pantallas", "pantallas2"].forEach((k) => {
      const r = M.sl[k], np = lv(S, "pantallas");
      if (np <= 0) { if (k === "pantallas") solar("pantallas", 0, 0, 0, r, null); else { g.save(); g.setLineDash([5, 4]); g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = 1.2; rr(r.x, r.y, r.w, r.h, 5); g.stroke(); g.restore(); } return; }
      g.fillStyle = "#222a4c"; g.fillRect(r.x + r.w / 2 - 2, r.y + r.h - 1, 4, 4);
      g.fillStyle = "#0b0f24"; rr(r.x, r.y, r.w, r.h, 5); g.fill(); g.strokeStyle = "#8d96c8"; g.lineWidth = 1.4; g.stroke();
    });
  }
  function estatica(occ) {
    escenario(); campo();
    M.plots = {};
    SUELO.forEach((id, i) => { if (lv(S, id) > 0) grada(id, i, occ, 0, 0); else if (!S.ob[id]) solarGrada(id, i); });
    ["bar", "tienda", "parking"].forEach(servicio);
    marcadorEstatico(); pantallasEstatico();
  }
  /* ───── dibujo: capa viva ───── */
  function obraRect(poligono, fin, dur, centro) {
    g.save(); g.beginPath(); poligono(); g.clip();
    g.fillStyle = "rgba(24,22,34,.78)"; g.fillRect(-4000, -4000, 8000, 8000);
    g.strokeStyle = "#ffcc00"; g.lineWidth = 5; const off = (performance.now() / 70) % 22;
    for (let i = -400; i < 400; i += 22) { g.beginPath(); g.moveTo(centro.x + i + off - 220, centro.y + 220); g.lineTo(centro.x + i + off + 220, centro.y - 220); g.stroke(); }
    g.restore();
    const k = 1 - Math.max(0, (fin - ahoraS()) / dur), cx = centro.x, cy = centro.y;
    g.fillStyle = "rgba(10,10,40,.9)"; rr(cx - 28, cy - 12, 56, 24, 9); g.fill(); g.strokeStyle = "#ffcc00"; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = "rgba(255,255,255,.15)"; rr(cx - 23, cy + 5, 46, 4, 2); g.fill(); g.fillStyle = "#ffe066"; rr(cx - 23, cy + 5, 46 * Math.max(0.04, Math.min(1, k)), 4, 2); g.fill();
    g.font = "900 11px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText("🏗️ " + fmtT(fin - ahoraS()), cx, cy - 2);
  }
  function obraGrada(id) {
    const ob = S.ob[id]; if (!ob) return;
    const nv = lv(S, id), F = marco(id), D0 = gth(id), D1 = thN(id, nv + 1), Lg = F.L, eL = F.eL, eR = F.eR;
    const nuevoPoli = () => { g.moveTo(0, 0); g.lineTo(Lg, 0); g.lineTo(Lg + eR, D1); g.lineTo(-eL, D1); g.closePath(); };
    g.save(); g.transform(F.m[0], F.m[1], F.m[2], F.m[3], F.m[4], F.m[5]);
    /* la parte nueva (entre el grosor actual y el futuro) se levanta poco a poco */
    const k = 1 - Math.max(0, (ob.fin - ahoraS()) / ob.dur), hecho = D0 + (D1 - D0) * Math.min(1, k);
    g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(Lg, 0); g.lineTo(Lg + eR, D1); g.lineTo(-eL, D1); g.closePath(); g.clip();
    g.fillStyle = "#6d6a64"; g.fillRect(-eL - 4, D0, Lg + eL + eR + 8, Math.max(0, hecho - D0));       // hormigón ya levantado
    g.fillStyle = "rgba(255,255,255,.12)"; for (let v = D0; v < hecho; v += 6.4) g.fillRect(-eL - 4, v, Lg + eL + eR + 8, 0.8);
    g.fillStyle = "rgba(24,22,34,.74)"; g.fillRect(-eL - 4, hecho, Lg + eL + eR + 8, Math.max(0, D1 - hecho + 2));   // andamio sin acabar
    g.strokeStyle = "rgba(255,204,0,.8)"; g.lineWidth = 3.6; const off = (performance.now() / 70) % 18;
    for (let i = -D1 - 18; i < Lg + eL + eR + D1; i += 18) { g.beginPath(); g.moveTo(-eL + i + off, D1 + 4); g.lineTo(-eL + i + off + D1 + 4, hecho - 2); g.stroke(); }
    g.strokeStyle = "rgba(220,225,245,.6)"; g.lineWidth = 1; for (let u = -eL; u < Lg + eR; u += 22) { g.beginPath(); g.moveTo(u, D0); g.lineTo(u, D1); g.stroke(); }
    g.beginPath(); g.moveTo(-eL, hecho); g.lineTo(Lg + eR, hecho); g.stroke();
    g.restore();
    g.strokeStyle = "#ffcc00"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Lg, 0); g.lineTo(Lg + eR, D1); g.lineTo(-eL, D1); g.closePath(); g.stroke();
    g.restore();
    const c = aG(F, Lg / 2, (D1 + D0) / 2 + 1); pastilla(c.x, c.y, ob);
  }
  function pastilla(cx, cy, ob) {
    const k = 1 - Math.max(0, (ob.fin - ahoraS()) / ob.dur);
    g.fillStyle = "rgba(10,10,40,.92)"; rr(cx - 28, cy - 12, 56, 24, 9); g.fill(); g.strokeStyle = "#ffcc00"; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = "rgba(255,255,255,.15)"; rr(cx - 23, cy + 5, 46, 4, 2); g.fill(); g.fillStyle = "#ffe066"; rr(cx - 23, cy + 5, 46 * Math.max(0.04, Math.min(1, k)), 4, 2); g.fill();
    g.font = "900 11px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText("🏗️ " + fmtT(ob.fin - ahoraS()), cx, cy - 2);
  }
  function obraEdificio(id, r) { const ob = S.ob[id]; if (!ob) return; obraRect(() => { rr(r.x, r.y, r.w, r.h, 7); }, ob.fin, ob.dur, { x: r.x + r.w / 2, y: r.y + r.h / 2 }); }
  function obraSolar(id) {                                 // grada nueva (nivel 0 → 1): el solar entero en obras
    const ob = S.ob[id]; if (!ob || lv(S, id) > 0) return; obraGrada(id);
  }
  function vivoServicios(ts) {
    ["bar", "tienda", "parking", "marcador", "pantallas"].forEach((id) => { if (S.ob[id]) obraEdificio(id, M.sl[id]); });
    if (S.ob.pantallas) obraEdificio("pantallas", M.sl.pantallas2);
    const nm = lv(S, "marcador");
    if (nm > 0 && !S.ob.marcador) {
      const r = M.sl.marcador, hh = r.h; g.font = "900 " + Math.round(hh * 0.62) + "px ui-monospace, Consolas, monospace"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillStyle = R.flash > 0 && Math.floor(ts / 120) % 2 ? "#fff" : "#ff5a3a"; g.fillText(R.score[0] + " - " + R.score[1], r.x + r.w / 2, r.y + hh / 2 + 1);
      g.fillStyle = "rgba(255,255,255,.07)"; for (let y = r.y + 3; y < r.y + hh - 2; y += 3) g.fillRect(r.x + 3, y, r.w - 6, 0.8);
    }
    const np = lv(S, "pantallas");
    if (np > 0 && !S.ob.pantallas) {
      ["pantallas", "pantallas2"].forEach((k, j) => {
        const r = M.sl[k], hue = (ts / 18 + j * 120) % 360, e = 3;
        const gr = g.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h); gr.addColorStop(0, "hsl(" + hue + ",85%," + (42 + 5 * np) + "%)"); gr.addColorStop(1, "hsl(" + (hue + 60) + ",85%," + (32 + 5 * np) + "%)");
        g.fillStyle = gr; rr(r.x + e, r.y + e, r.w - 2 * e, r.h - 2 * e, 3); g.fill();
        g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(r.x + r.w / 2 + Math.sin(ts / 300 + j) * (r.w * 0.25), r.y + r.h / 2 + Math.cos(ts / 260) * 3, 2.2, 0, 6.283); g.fill();
      });
    }
  }
  function ledVivo(ts) {                                   // las vallas LED brillan con las pantallas gigantes
    const np = lv(S, "pantallas"); if (np <= 0) return;
    SUELO.forEach((id, idx) => {
      if (lv(S, id) <= 0) return; const F = marco(id); g.save(); g.transform(F.m[0], F.m[1], F.m[2], F.m[3], F.m[4], F.m[5]);
      const n = Math.max(6, Math.round(F.L / 12)), pw = F.L / n;
      for (let i = 0; i < n; i++) { g.fillStyle = "hsl(" + ((ts / 12 + i * 28 + idx * 70) % 360) + ",90%," + (48 + np * 3) + "%)"; g.fillRect(i * pw, -3.8, pw - 0.8, 3.4); }
      g.restore();
    });
  }
  function banderas(ts) {
    SUELO.forEach((id, idx) => {
      if (lv(S, id) < 6) return; const F = marco(id), D = gth(id);
      [[-F.eL, D], [F.L + F.eR, D]].forEach(([u, v], j) => {
        const p = aG(F, u, v); g.fillStyle = "#e9edff"; g.fillRect(p.x - 0.8, p.y - 12, 1.6, 12);
        g.fillStyle = PAL[idx]; g.beginPath(); const o = Math.sin(ts / 160 + j * 2 + idx) * 1.8; g.moveTo(p.x + 0.8, p.y - 12); g.lineTo(p.x + 9, p.y - 10 + o); g.lineTo(p.x + 0.8, p.y - 7.5); g.closePath(); g.fill();
      });
    });
  }
  function pastillasNivel() {
    SUELO.forEach((id, idx) => {
      const nv = lv(S, id); if (nv <= 0 || S.ob[id]) return; const F = marco(id), D = gth(id), c = aG(F, F.L / 2, D * 0.5);
      g.fillStyle = "rgba(10,10,40,.78)"; rr(c.x - 15, c.y - 6, 30, 12, 6); g.fill(); g.strokeStyle = nv >= 6 ? "#ffd23a" : "rgba(255,255,255,.4)"; g.lineWidth = 1; g.stroke();
      g.fillStyle = "#fff"; g.font = "900 8.5px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(nombre(id).split(" ").pop().slice(0, 5).toUpperCase() + " " + nv, c.x, c.y + 0.5);
    });
  }
  /* jugadores con cuerpo: sombra, piernas que corren, camiseta, brazos y cabeza con pelo */
  function figura(q) {
    const kit = q.eq === 2 ? KITA : q.k === 0 ? KITP[q.eq] : KIT[q.eq], s = M.esc * 0.92, run = Math.min(1, q.sp / 26), sw = Math.sin(q.ph) * 2.6 * run, bob = Math.abs(Math.sin(q.ph)) * 0.8 * run;
    g.save(); g.translate(q.x, q.y); g.scale(s, s);
    g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(0, 0.8, 4.8, 1.8, 0, 0, 6.283); g.fill();
    if (q.lean) g.rotate(q.lean);
    g.lineCap = "round"; g.lineWidth = 2; g.strokeStyle = kit.sock; g.beginPath(); g.moveTo(-1.6, -3.6 - bob); g.lineTo(-1.6 + sw, -0.4); g.moveTo(1.6, -3.6 - bob); g.lineTo(1.6 - sw, -0.4); g.stroke();
    g.fillStyle = "#111"; g.beginPath(); g.arc(-1.6 + sw, -0.4, 1.3, 0, 6.283); g.arc(1.6 - sw, -0.4, 1.3, 0, 6.283); g.fill();
    g.fillStyle = kit.short; rr(-3.3, -6.2 - bob, 6.6, 3, 1.2); g.fill();
    g.fillStyle = kit.shirt; rr(-3.8, -11 - bob, 7.6, 5.6, 2.2); g.fill();
    if (kit.stripe) { g.fillStyle = kit.shirt2; g.fillRect(-1.9, -11 - bob, 1.3, 5.4); g.fillRect(0.9, -11 - bob, 1.3, 5.4); }
    else if (q.eq === 2) { g.fillStyle = kit.shirt2; g.fillRect(-3.8, -8.2 - bob, 7.6, 1); }
    else { g.fillStyle = kit.shirt2; g.fillRect(-3.8, -11 - bob, 7.6, 1); }
    g.fillStyle = q.piel; g.beginPath(); g.arc(-4.6, -8 - bob + sw * 0.35, 1.2, 0, 6.283); g.arc(4.6, -8 - bob - sw * 0.35, 1.2, 0, 6.283); g.fill();
    if (q.k === 0 && q.eq !== 2) { g.fillStyle = "#fff"; g.beginPath(); g.arc(-4.8, -8.2 - bob, 1.7, 0, 6.283); g.arc(4.8, -8.2 - bob, 1.7, 0, 6.283); g.fill(); }
    const hy = -14 - bob; g.fillStyle = q.piel; g.beginPath(); g.arc(0, hy, 2.9, 0, 6.283); g.fill();
    g.fillStyle = q.pelo; g.beginPath(); g.arc(0, hy, 3, q.vy < -2 ? 0 : Math.PI, q.vy < -2 ? 6.283 : 2 * Math.PI); g.fill();
    if (q.vy >= -2) { g.fillStyle = "#1b1b24"; g.fillRect(-1.4, hy + 0.2, 0.9, 0.9); g.fillRect(0.6, hy + 0.2, 0.9, 0.9); }
    g.restore();
  }
  function dibujaBola() {
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(bola.x + 0.5, bola.y + 0.8, 2.6, 1.1, 0, 0, 6.283); g.fill();
    const y = bola.y - bola.z - 2.4, r = 2.7 * Math.max(0.9, M.esc * 0.95);
    g.fillStyle = "#fff"; g.beginPath(); g.arc(bola.x, y, r, 0, 6.283); g.fill();
    g.fillStyle = "#1c1c28"; for (let i = 0; i < 3; i++) { const a = bola.rot + i * 2.094; g.beginPath(); g.arc(bola.x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.27, 0, 6.283); g.fill(); }
    g.strokeStyle = "rgba(0,0,0,.45)"; g.lineWidth = 0.7; g.beginPath(); g.arc(bola.x, y, r, 0, 6.283); g.stroke();
  }
  function dibujaDirigible(d) {
    g.save(); g.translate(d.x, d.y + Math.sin(d.t * 2 + d.ph) * 4); if (d.vx < 0) g.scale(-1, 1);
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(2, 26, 34, 5, 0, 0, 6.283); g.fill();
    const gr = g.createLinearGradient(0, -14, 0, 16); gr.addColorStop(0, "#fff3a0"); gr.addColorStop(0.5, "#ffd23a"); gr.addColorStop(1, "#d98a00");
    g.fillStyle = gr; g.strokeStyle = "#a86500"; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 36, 15, 0, 0, 6.283); g.fill(); g.stroke();
    g.fillStyle = "#d98a00"; g.beginPath(); g.moveTo(-30, -2); g.lineTo(-44, -14); g.lineTo(-40, 2); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-30, 2); g.lineTo(-44, 14); g.lineTo(-40, -2); g.closePath(); g.fill();
    g.fillStyle = "#7a3b00"; g.fillRect(-8, 14, 16, 6); g.restore();
    g.save(); g.translate(d.x, d.y + Math.sin(d.t * 2 + d.ph) * 4); g.fillStyle = "#7a3b00"; g.font = "900 11px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TIKI", 0, 0); g.restore();
  }
  /* lluvia: gotas en diagonal y el cielo algo más oscuro (los partidos con ☔) */
  function lluvia(dt, k) {
    if (!gotas.length) for (let i = 0; i < 140; i++) gotas.push({ x: Math.random() * M.W, y: Math.random() * M.H, l: 7 + Math.random() * 8, v: 420 + Math.random() * 220 });
    g.fillStyle = "rgba(14,22,48," + (0.2 * k) + ")"; g.fillRect(-10, -10, M.W + 20, M.H + 20);
    g.strokeStyle = "rgba(190,210,255," + (0.5 * k) + ")"; g.lineWidth = 1.1; g.beginPath();
    const mov = reducido ? 0 : dt;
    for (const d of gotas) {
      d.y += d.v * mov; d.x -= d.v * 0.25 * mov; if (d.y > M.H + 10) { d.y = -10; d.x = Math.random() * (M.W + 60); } if (d.x < -20) d.x += M.W + 40;
      g.moveTo(d.x, d.y); g.lineTo(d.x + d.l * 0.25, d.y - d.l);
    }
    g.stroke();
  }
  function dibuja(ts, dt) {
    const A = R.pr.asis, CP = cap(S), enPartido = R.cic < E.PARTIDO;
    const t0 = R.cic, ramp = enPartido ? Math.min(1, t0 / 5) : Math.max(0, 1 - (t0 - E.PARTIDO) / 3);
    const occ = Math.min(1, A / CP) * ramp, ob = Math.round(occ * 16) / 16;
    const clave = M.W + "x" + M.H + "|" + JSON.stringify(S.n) + "|" + Object.keys(S.ob).join() + "|" + ob;
    if (!R.cache || R.ckey !== clave) {
      if (!R.cache) R.cache = document.createElement("canvas");
      R.cache.width = cv.width; R.cache.height = cv.height; const cg = R.cache.getContext("2d"), gv = g; g = cg; g.setTransform(M.dpr, 0, 0, M.dpr, 0, 0); estatica(ob); g = gv; R.ckey = clave;
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(R.cache, 0, 0); g.setTransform(M.dpr, 0, 0, M.dpr, 0, 0);
    const sh = R.sh > 0 ? (Math.random() - 0.5) * 4 : 0; if (sh) g.translate(sh, 0);
    /* gradas que saltan al animar (se redibujan encima) */
    SUELO.forEach((id, i) => { if (R.bob[id] > 0 && lv(S, id) > 0) grada(id, i, occ, R.bob[id], ts); });
    ledVivo(ts);
    SUELO.forEach((id) => { if (S.ob[id]) obraGrada(id); });
    vivoServicios(ts); pastillasNivel(); banderas(ts);
    /* los 20 de pie junto a la banda (campo de barrio) */
    const n0 = Math.round(E.CAP0 * Math.min(1, A / CP) * ramp * (CP > 400 ? 0 : 1));
    for (let i = 0; i < n0; i++) { const u = i / E.CAP0, px = M.px0 + M.pw * (0.06 + 0.88 * ((u * 2) % 1)), py = u < 0.5 ? M.py0 - 7 - hash(3, i, 1) * 3 : M.py1 + 7 + hash(3, i, 2) * 3; g.fillStyle = PAL[i % 4]; g.fillRect(px - 1.8, py - 1, 3.6, 3.4); g.fillStyle = PIEL[i % 5]; g.beginPath(); g.arc(px, py - 2, 1.6, 0, 6.283); g.fill(); }
    /* jugadores ordenados por profundidad + balón */
    const todos = jug.concat([arb]).sort((a, b) => a.y - b.y); let bolaDibujada = false;
    for (const q of todos) { if (!bolaDibujada && bola.y < q.y) { dibujaBola(); bolaDibujada = true; } figura(q); }
    if (!bolaDibujada) dibujaBola();
    for (const f of gente) { const k = f.t / f.vida; g.globalAlpha = k < 0.1 ? k * 10 : k > 0.85 ? (1 - k) / 0.15 : 1; g.fillStyle = f.col; g.fillRect(f.x + (f.tx - f.x) * k - 1.4, f.y + (f.ty - f.y) * k - 1, 2.8, 3); g.fillStyle = f.piel; g.beginPath(); g.arc(f.x + (f.tx - f.x) * k, f.y + (f.ty - f.y) * k - 2.2, 1.5, 0, 6.283); g.fill(); }
    g.globalAlpha = 1;
    /* focos: torres en las esquinas y luz de noche */
    const nf = lv(S, "focos"), noche = Math.min(0.55, nf * 0.12);
    if (nf > 0) {
      g.fillStyle = "rgba(6,10,40," + (noche * 0.9) + ")"; g.fillRect(-10, -10, M.W + 20, M.H + 20);
      [[M.sx0 + 2, M.sy0 + 2], [M.sx1 - 2, M.sy0 + 2], [M.sx0 + 2, M.sy1 - 2], [M.sx1 - 2, M.sy1 - 2]].forEach(([fx, fy]) => {
        const cx = (M.px0 + M.px1) / 2, cy = (M.py0 + M.py1) / 2, gr = g.createRadialGradient(fx, fy, 2, cx, cy, Math.max(M.W, M.H) * 0.55);
        gr.addColorStop(0, "rgba(255,244,190," + (0.07 + 0.024 * nf) + ")"); gr.addColorStop(1, "rgba(255,244,190,0)");
        g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = gr; g.beginPath(); g.arc(fx, fy, Math.max(M.W, M.H) * 0.55, 0, 6.283); g.fill(); g.restore();
        g.fillStyle = "#aeb6d8"; g.fillRect(fx - 1.5, fy - 1.5, 3, 3); g.fillStyle = "#fff6c0"; g.beginPath(); g.arc(fx, fy, 4.8, 0, 6.283); g.fill(); g.fillStyle = "rgba(255,246,192,.28)"; g.beginPath(); g.arc(fx, fy, 9, 0, 6.283); g.fill();
      });
    }
    if (R.ctx.lluvia && (enPartido || ramp > 0)) lluvia(dt, enPartido ? Math.min(1, R.cic / 1.5) : ramp);
    if (R.dir) dibujaDirigible(R.dir);
    for (const p of parts) {
      g.globalAlpha = Math.max(0, 1 - p.t / p.vida); g.fillStyle = p.col;
      if (p.tipo === "c") { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.tam / 2, -p.tam / 4, p.tam, p.tam / 2); g.restore(); } else { g.beginPath(); g.arc(p.x, p.y, p.tam, 0, 6.283); g.fill(); }
    }
    g.globalAlpha = 1;
    for (const a of aros) { g.globalAlpha = 1 - a.t / 0.55; g.strokeStyle = a.col; g.lineWidth = 4 * (1 - a.t / 0.55) + 1; g.beginPath(); g.arc(a.x, a.y, a.r, 0, 6.283); g.stroke(); }
    g.globalAlpha = 1;
    for (const m of monedas) { g.fillStyle = "#ffd23a"; g.strokeStyle = "#a86500"; g.lineWidth = 1.5; g.beginPath(); g.arc(m.x, m.y, 5, 0, 6.283); g.fill(); g.stroke(); g.fillStyle = "#fff6b0"; g.fillRect(m.x - 1, m.y - 3, 1.6, 4); }
    for (const q of textos) {
      const k = q.t / q.vida, e = Math.min(1, q.t * 6);
      g.globalAlpha = 1 - Math.max(0, k - 0.6) / 0.4; g.font = "900 " + Math.round(17 * q.esc * (0.6 + 0.4 * e)) + "px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.lineWidth = 4; g.strokeStyle = "rgba(10,10,40,.85)"; g.strokeText(q.s, q.x, q.y); g.fillStyle = q.col; g.fillText(q.s, q.x, q.y);
    }
    g.globalAlpha = 1;
  }

  /* ───── mini grúa que cruza la pantalla (1,5 s) al mejorar algo ───── */
  const SVG_GRUA = '<svg viewBox="0 0 150 96" aria-hidden="true"><ellipse cx="78" cy="90" rx="62" ry="4" fill="rgba(0,0,0,.28)"/>' +
    '<g class="es-gr-humo"><circle cx="140" cy="62" r="5" fill="#d8dcee"/><circle cx="148" cy="54" r="3.4" fill="#e9ecf8"/></g>' +
    '<g class="es-gr-cuerpo">' +
      '<path d="M96 60 L38 14" stroke="#c98a00" stroke-width="9" stroke-linecap="round"/><path d="M96 60 L38 14" stroke="#ffc400" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M44 18 L26 6" stroke="#8a8fa8" stroke-width="5" stroke-linecap="round"/><path d="M84 66 L64 40" stroke="#6b7090" stroke-width="3.2" stroke-linecap="round"/>' +
      '<g class="es-gr-carga"><line x1="26" y1="6" x2="26" y2="34" stroke="#2a2a38" stroke-width="1.4"/><rect x="14" y="34" width="24" height="9" rx="1.5" fill="#ffcc00" stroke="#7a5200" stroke-width="1.2"/><path d="M18 34 l6 9 M26 34 l6 9 M34 34 l4 6" stroke="#222" stroke-width="2"/><circle cx="26" cy="6" r="2.4" fill="#444"/></g>' +
      '<rect x="30" y="58" width="104" height="17" rx="5" fill="#ffc400" stroke="#7a5200" stroke-width="1.6"/><rect x="30" y="68" width="104" height="4" fill="#e09a00"/><path d="M100 58 h10 v17 h-10z" fill="#e09a00"/>' +
      '<path d="M16 62 q0 -20 16 -20 h18 q6 0 6 8 v24 h-40z" fill="#ffd633" stroke="#7a5200" stroke-width="1.6"/><path d="M24 62 q0 -14 10 -14 h12 v14z" fill="#aee0ff" stroke="#3b6a8a" stroke-width="1.2"/>' +
      '<circle cx="35" cy="54" r="4" fill="#f1c27d"/><path d="M30.6 53 a4.4 4.4 0 0 1 8.8 0z" fill="#ff7a1a"/><rect x="29.5" y="52.6" width="10" height="1.4" fill="#ff7a1a"/>' +
    '</g>' +
    '<g class="es-gr-rueda" style="transform-origin:42px 78px"><circle cx="42" cy="78" r="10" fill="#1d1f2c"/><circle cx="42" cy="78" r="4.4" fill="#b6bbd2"/><path d="M42 69v18M33 78h18" stroke="#6a6f8c" stroke-width="2"/></g>' +
    '<g class="es-gr-rueda" style="transform-origin:84px 78px"><circle cx="84" cy="78" r="10" fill="#1d1f2c"/><circle cx="84" cy="78" r="4.4" fill="#b6bbd2"/><path d="M84 69v18M75 78h18" stroke="#6a6f8c" stroke-width="2"/></g>' +
    '<g class="es-gr-rueda" style="transform-origin:118px 78px"><circle cx="118" cy="78" r="10" fill="#1d1f2c"/><circle cx="118" cy="78" r="4.4" fill="#b6bbd2"/><path d="M118 69v18M109 78h18" stroke="#6a6f8c" stroke-width="2"/></g></svg>';
  function yGrua(id) {
    const T = (k) => Math.max(gth(k), 30);
    if (id === "norte") return M.py0 - T("norte") * 0.5;
    if (id === "sur") return M.py1 + T("sur") * 0.5;
    if (id === "bar" || id === "tienda" || id === "parking") return M.sl.bar.y + M.sl.bar.h;
    if (id === "marcador" || id === "pantallas") return M.sl.marcador.y + M.sl.marcador.h + 26;
    if (id === "este" || id === "oeste") return (M.py0 + M.py1) / 2;
    return M.sy1 - 24;
  }
  function grua(id) {
    const wr = w.getBoundingClientRect(), e = document.createElement("div"); e.className = "es-grua"; e.innerHTML = SVG_GRUA;
    let top;
    const cj = w.querySelector(".cn-hoja__caja");
    if (R.sheet && cj) top = cj.getBoundingClientRect().top - wr.top - 78;
    else top = zona.offsetTop + yGrua(id) - 64;
    top = Math.max(70, Math.min(wr.height - 110, top)); e.style.top = top + "px";
    w.appendChild(e);
    try {
      const a = reducido ? e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1500 })
        : e.animate([{ transform: "translateX(" + (wr.width + 10) + "px)" }, { transform: "translateX(-170px)" }], { duration: 1500, easing: "linear" });
      a.onfinish = () => e.remove();
    } catch (err) { /* sin animaciones */ }
    setTimeout(() => e.remove(), 1800);
    const todas = w.querySelectorAll(".es-grua"); if (todas.length > 3) todas[0].remove();
  }

  /* ───── interfaz ───── */
  function pintaHud() {
    el.ps.textContent = "+" + fmt(porSeg(S)) + "/s";
    const P = R.pr, k = catDe(S), A = Math.round(P.asis), CP = cap(S), dem = P.dem, lleno = P.lleno;
    el.cat.textContent = catN(k) + (S.es ? " " + "⭐".repeat(Math.min(5, S.es)) + (S.es > 5 ? "+" : "") : "");
    el.aforo.textContent = t("aforo") + " " + fmt(CP);
    const enP = R.cic < E.PARTIDO, c = enP ? R.ctx : (R.prox || R.ctx);
    const dTxt = enP ? tipoTxt(c) + " · vs " + c.rival : t("prox", { x: tipoTxt(c) }); if (el.dia.textContent !== dTxt) el.dia.textContent = dTxt;
    el.pub.textContent = "👥 " + t("asist") + " " + fmt(A);
    el.pct.textContent = lleno ? t("lleno") : Math.round(A / CP * 100) + " %";
    el.bar.style.width = Math.min(100, A / CP * 100) + "%"; el.dem.style.left = Math.min(100, dem / CP * 100) + "%";
    el.med.dataset.k = lleno ? "llena" : "vacia";
    const llueve = P.lluvia && P.cub < 1;
    el.con.textContent = llueve ? t("c_lluvia") : lleno ? t("c_llena2", { n: fmt(P.fuera) }) : t("c_vacia2");
    el.con.dataset.k = llueve ? "lluvia" : lleno ? "llena" : "vacia";
    const ip = 2 + (S.pp || 0); el.ppn.textContent = t("pp" + ip); el.ppn.parentNode.parentNode.dataset.k = ip;
    w.querySelector("[data-es='pp-']").disabled = ip <= 0; w.querySelector("[data-es='pp+']").disabled = ip >= 4;
    const mc = S.mis.filter(misOk).length; el.mc.hidden = !mc; el.mc.textContent = mc;
    el.val.textContent = "+" + fmt(valorToque(S) + 0.2);
    el.mus.setAttribute("aria-pressed", S.mus ? "true" : "false"); el.mus.classList.toggle("cn-ic--off", !S.mus);
    let pc = 0; for (const id of ORDEN.concat(["tq", "ul"])) if (disponible(S, id) && S.mon >= precio(S, id)) pc++;
    el.pc.hidden = !pc; el.pc.textContent = pc;
    guia();
  }
  /* guía de la primera vez: una flecha que señala el botón exacto */
  let pulsado = null, guiaScroll = -1;
  function quitaPulso() { if (pulsado) { pulsado.classList.remove("es-pulso"); pulsado = null; } }
  /* al acabar la guía (o la primera vez tras esta versión), la ayuda se abre sola una vez */
  function ayudaUnaVez() { if (S.ay || R.ayT || !el.capa.hidden || R.sheet) return; R.ayT = setTimeout(() => { R.ayT = 0; if (!S.ay && el.capa.hidden && R.abierto && !R.sheet) { S.ay = 1; ayuda(0); } }, 900); }
  function guia() {
    const abierta = R.sheet === "construir", hay = !el.capa.hidden;
    if (S.hint >= 7) { if (!el.flecha.hidden) el.flecha.hidden = true; quitaPulso(); ayudaUnaVez(); return; }
    if (S.hint === 0 && S.st.toq >= 3) S.hint = 1;
    if (S.hint === 1 && abierta) S.hint = 2;
    if (S.hint <= 2 && (lv(S, "sur") > 0 || S.ob.sur)) S.hint = 3;
    if (S.hint === 3 && !abierta) S.hint = 4;
    if (S.hint === 4 && lv(S, "sur") > 0) S.hint = 5;
    if (S.hint === 5 && abierta) S.hint = 6;
    if (S.hint >= 4 && S.tq > 0) S.hint = 7;
    if (S.hint >= 7) { el.flecha.hidden = true; quitaPulso(); ayudaUnaVez(); return; }
    const sel = {
      0: [el.animar, "h1"], 1: [el.construir, "h2"],
      2: [abierta ? $("[data-es-up=sur]") : el.construir, abierta ? "h3" : "h2"],
      3: [abierta ? $("[data-es=hoja-x]") : el.animar, abierta ? "h4" : "h5"],
      4: [abierta ? null : el.animar, "h5"], 5: [abierta ? null : el.construir, "h6"],
      6: [abierta ? $("[data-es-up=tq]") : el.construir, abierta ? "h7" : "h6"],
    }[S.hint];
    const tg = sel && sel[0];
    if (!tg || hay || (!abierta && R.sheet)) { el.flecha.hidden = true; quitaPulso(); return; }
    if (S.hint === 6 && abierta && guiaScroll !== 6) { guiaScroll = 6; try { tg.scrollIntoView({ block: "center" }); } catch (e) { /* sin scroll */ } }
    if (pulsado !== tg) { quitaPulso(); tg.classList.add("es-pulso"); pulsado = tg; }
    const txt = t(sel[1]); if (el.burb.textContent !== txt) el.burb.textContent = txt;
    el.flecha.hidden = false;
    const wr = w.getBoundingClientRect(), tr = tg.getBoundingClientRect(), fw = el.flecha.offsetWidth, fh = el.flecha.offsetHeight;
    const cx = tr.left - wr.left + tr.width / 2, arriba = tr.top - wr.top < fh + 90;
    const left = Math.max(fw / 2 + 8, Math.min(wr.width - fw / 2 - 8, cx));
    el.flecha.style.left = left + "px"; el.flecha.style.top = (arriba ? tr.bottom - wr.top + 4 : tr.top - wr.top - fh - 4) + "px";
    el.flecha.style.setProperty("--ax", Math.max(-fw / 2 + 24, Math.min(fw / 2 - 24, cx - left)) + "px");
    el.flecha.dataset.dir = arriba ? "arriba" : "abajo";
  }
  const REQ = (id) => Object.keys(ITEMS[id].req).filter((k) => lv(S, k) < ITEMS[id].req[k]).map((k) => t("reqn", { i: nombre(k), n: ITEMS[id].req[k] })).join(", ");
  function efecto(id) {
    const S2 = despues(id), g0 = porPartido(S), g1 = porPartido(S2), gana = g1 - g0;
    const extra = gana > g0 * 0.01 && gana >= 0.5 ? ' · <strong class="es-gana">' + t("e_gana", { n: fmt(gana) }) + "</strong>" : SUELO.indexOf(id) >= 0 ? '<br><span class="es-gr0">' + t("e_gr0") + "</span>" : "";
    return efecto0(id, S2) + extra;
  }
  function efecto0(id, S2) {
    if (SUELO.indexOf(id) >= 0) return t("e_aforo", { a: fmt(cap(S)), b: fmt(cap(S2)) });
    if (ITEMS[id] && ITEMS[id].fan) return t("e_fan", { a: num(ITEMS[id].fan[lv(S, id)]), b: num(ITEMS[id].fan[lv(S, id) + 1]) });
    if (ITEMS[id] && ITEMS[id].mult) return t("e_dem", { a: num(atractivo(S)), b: num(atractivo(S2)) });
    if (id === "tq") return t("e_ent", { a: num(entrada(S)), b: num(entrada(S2)) });
    return t("e_ul", { a: num(E.TOQUE + 0.1 * S.ul), b: num(E.TOQUE + 0.1 * (S.ul + 1)) });
  }
  function firmaHoja() {
    if (R.sheet === "construir") return ORDEN.concat(["tq", "ul"]).map((id) => nivelDe(S, id) + (disponible(S, id) ? "o" : "x") + (enObra(S, id) ? "w" : "") + (S.mon >= precio(S, id) ? "1" : "0")).join("|");
    if (R.sheet === "club") return [catDe(S), S.mp, S.es, S.pp, cap(S) >= NUEVO_MIN, confNuevo > 0, S.mis.map((m) => m.k + misProg(m) + "/" + m.o).join(","), ORDEN.map((id) => lv(S, id)).join(""), S.tq].join("|");
    return "";
  }
  let firmaAnt = "";
  function refrescaHoja(fuerza) { if (!R.sheet) return; const f = firmaHoja(); if (fuerza || f !== firmaAnt) { firmaAnt = f; if (R.sheet === "construir") hojaConstruir(); else hojaClub(); } }
  function abreHoja(c, foco) { R.sheet = c; el.hoja.hidden = false; el.parte.hidden = true; el.tip.hidden = true; firmaAnt = firmaHoja(); if (c === "construir") hojaConstruir(); else hojaClub(); if (foco) { const b = el.hc.querySelector('[data-es-up="' + foco + '"]'); if (b) try { b.scrollIntoView({ block: "center" }); } catch (e) { /* sin scroll */ } } guia(); }
  function cierraHoja() { R.sheet = null; el.hoja.hidden = true; guia(); }
  const COL_ITEM = { sur: PAL[0], norte: PAL[1], este: PAL[2], oeste: PAL[3], bar: "#c9732a", tienda: "#6a4fe0", parking: "#4a5373", cesped: "#27a64d", focos: "#e0c030", marcador: "#e0483d", pantallas: "#19a7ff", marketing: "#ff4f9a", tq: "#ffb13a", ul: "#8f5bff" };
  function mejorCompra() {
    let mejor = null, mg = 0;
    for (const id of ORDEN.concat(["tq"])) {
      if (!disponible(S, id) || (id !== "tq" && !cumple(S, id)) || S.mon < precio(S, id)) continue;
      const S2 = despues(id), gan = (porSeg(S2) - porSeg(S)) / precio(S, id);
      if (gan > mg) { mg = gan; mejor = id; }
    }
    return mejor;
  }
  function hojaConstruir() {
    el.ht.textContent = t("construir");
    const GR = [["gradas", ["sur", "norte", "este", "oeste"]], ["serv", ["bar", "tienda", "parking"]], ["atr", ["cesped", "focos", "marcador", "pantallas", "marketing"]], ["ing", ["tq", "ul"]]], best = mejorCompra();
    let h = '<nav class="es-chips">' + GR.map(([gk]) => '<button type="button" data-es-ir="' + gk + '">' + t("g_" + gk) + "</button>").join("") + "</nav>";
    for (const [gk, ids] of GR) {
      h += '<h3 class="es-grupo" data-es-g="' + gk + '">' + t("g_" + gk) + '</h3><ul class="cn-lista">';
      for (const id of ids) {
        const nv = nivelDe(S, id), mx = maxDe(id), fin = nv >= mx, ob = S.ob[id], libre = (id === "tq" || id === "ul") ? true : cumple(S, id), pr = precio(S, id), puede = !fin && !ob && libre && S.mon >= pr;
        const ico = id === "tq" ? "🎟️" : id === "ul" ? "📯" : ITEMS[id].ico;
        const dk = SUELO.indexOf(id) >= 0 ? "d_grada" : "d_" + id;
        let d = t(dk);
        if (!fin && !ob && libre) d += '<em class="cn-ahora">' + efecto(id) + "</em>";
        if (ob) d += '<em class="cn-bloq" data-es-t="' + id + '">' + t("obra", { t: fmtT(ob.fin - ahoraS()) }) + "</em>";
        else if (!libre && !fin) d += '<em class="cn-bloq">' + t("bloq", { n: REQ(id) }) + "</em>";
        let pips = ""; if (mx <= 8) { for (let i = 0; i < mx; i++) pips += '<i class="' + (i < nv ? "on" : "") + '"></i>'; pips = '<span class="es-pips" aria-hidden="true">' + pips + "</span>"; }
        const prog = ob ? '<span class="es-obra"><i data-es-ob="' + id + '" style="width:' + Math.round((1 - Math.max(0, (ob.fin - ahoraS()) / ob.dur)) * 100) + '%"></i></span>' : "";
        h += '<li class="cn-item es-it' + (puede ? " cn-item--ok" : "") + (id === best ? " es-it--mejor" : "") + (!libre && !fin ? " es-it--bloq" : "") + '" style="--c:' + COL_ITEM[id] + '">' +
          (id === best ? '<span class="es-mejor">' + t("mejor") + "</span>" : "") +
          '<span class="es-it__ico" aria-hidden="true">' + ico + '</span><span class="cn-item__txt"><b>' + nombre(id) + ' <small>' + t("nivel", { n: nv }) + "</small></b>" + pips + '<small class="cn-desc">' + d + "</small>" + prog + "</span>" +
          '<button type="button" class="cn-comprar" data-es-up="' + id + '"' + (puede ? "" : " disabled") + ">" + (fin ? t("max") : ob ? "🏗️" : '<span class="cn-moneda cn-moneda--s"></span>' + fmt(pr)) + "</button></li>";
      }
      h += "</ul>";
    }
    el.hc.innerHTML = h;
  }
  function hojaClub() {
    el.ht.textContent = t("club");
    const k = catDe(S), B = partido(S, { tipo: "liga" }), ip = 2 + (S.pp || 0);
    const SEC = [["mis", t("misT")], ["din", t("dinT")], ["nuevo", t("nuevoT")], ["cat", t("hitosT")], ["est", t("estad")]];
    let h = '<nav class="es-chips">' + SEC.map(([sk, sn]) => '<button type="button" data-es-ir="' + sk + '">' + sn.replace(/[¿?]/g, "") + "</button>").join("") + "</nav>";
    /* misiones */
    h += '<h3 class="es-grupo" data-es-g="mis">🎯 ' + t("misT") + '</h3><ul class="cn-lista">';
    S.mis.forEach((m, i) => {
      const pr = Math.min(m.o, misProg(m)), ok = misOk(m), pc = Math.round(pr / m.o * 100);
      h += '<li class="cn-item es-it es-mis' + (ok ? " cn-item--ok" : "") + '" style="--c:#38e07b"><span class="es-it__ico" aria-hidden="true">' + (ok ? "✅" : "🎯") + '</span><span class="cn-item__txt"><b>' + misTxt(m) + "</b>" +
        '<span class="es-obra es-mis__bar"><i style="width:' + pc + '%"></i></span><small class="cn-desc">' + (m.k === "rec" ? fmt(pr) + " / " + fmt(m.o) : pr + " / " + m.o) + "</small></span>" +
        '<button type="button" class="cn-comprar" data-es-mis="' + i + '"' + (ok ? "" : " disabled") + '><span class="cn-moneda cn-moneda--s"></span>' + fmt(m.r) + "</button></li>";
    });
    h += '</ul><p class="es-nota">' + t("misCada") + " · " + t("misN") + ": " + fmt(S.mi) + "</p>";
    /* de dónde sale el dinero */
    const filas = [["🎟️", t("d_ent"), B.ent], ["🍺", nombre("bar"), B.bar], ["🧣", nombre("tienda"), B.tienda], ["🅿️", nombre("parking"), B.parking]], mx = Math.max(1, ...filas.map((f) => f[2]));
    h += '<h3 class="es-grupo" data-es-g="din">💰 ' + t("dinT") + '</h3><div class="es-din"><p>' + t("dinTxt", { d: fmt(B.dem), c: fmt(B.cap), a: fmt(B.asis) }) + "</p>";
    filas.forEach(([ic, nm, v]) => { h += '<div class="es-din__f"><span>' + ic + " " + nm + '</span><span class="es-din__b"><i style="width:' + Math.round(v / mx * 100) + '%"></i></span><b>' + fmt(v) + "</b></div>"; });
    h += '<div class="es-din__f es-din__tot"><span>' + t("totalP") + "</span><span></span><b>" + fmt(B.total) + '</b></div><small class="es-nota">' + t("multis", { p: t("pp" + ip), r: num(B.prima), e: num(multEstrellas(S)) }) + "</small></div>";
    /* estadio nuevo */
    const nG = estrellasGana(S), seg = confNuevo > 0 && performance.now() - confNuevo < 4000;
    h += '<h3 class="es-grupo" data-es-g="nuevo">⭐ ' + t("nuevoT") + '</h3><div class="es-nuevo' + (nG ? " es-nuevo--ok" : "") + '"><p>' + t("nuevoTxt") + "</p>" +
      (S.es ? '<p class="es-nuevo__e">' + t("estrN", { n: S.es, p: Math.round(S.es * ESTRELLA * 100) }) + "</p>" : "") +
      (nG ? '<button type="button" class="cn-bt' + (seg ? " es-bt--seg" : "") + '" data-es="nuevo">' + (seg ? t("nuevoSeg") : t("nuevoBt", { n: nG })) + "</button>"
        : '<p class="cn-bloq">🔒 ' + t("nuevoReq", { n: fmt(NUEVO_MIN), a: fmt(cap(S)) }) + '</p><span class="es-obra"><i style="width:' + Math.min(100, Math.round(cap(S) / NUEVO_MIN * 100)) + '%"></i></span>') + "</div>";
    /* categorías */
    h += '<h3 class="es-grupo" data-es-g="cat">🏟️ ' + t("hitosT") + '</h3><ul class="cn-lista">';
    CATS.forEach((m, i) => {
      const ok = i <= k, act = i === k;
      h += '<li class="cn-item es-it' + (act ? " cn-item--ok" : "") + '" style="--c:#ff8a3d"><span class="es-it__ico" aria-hidden="true">' + (ok ? "✅" : "🔒") + '</span><span class="cn-item__txt"><b>' + catN(i) + (act ? ' <small>' + t("actual") + '</small>' : "") + '</b><small>' + t("aforoDe", { n: fmt(m) }) + (i >= 3 ? " · " + t("tiki") : "") + '</small></span></li>';
    });
    h += '</ul><h3 class="es-grupo" data-es-g="est">📊 ' + t("estad") + '</h3><ul class="cn-lista">';
    [["partN", "⚽", fmt(S.mp)], ["llenN", "🎉", fmt(S.st.lle)], ["recN", "💰", fmt(S.rec)], ["misN", "🎯", fmt(S.mi)], ["toqN", "👆", fmt(S.st.toq)], ["dirN", "🎈", fmt(S.st.dir)]].forEach(([k2, ic, v]) => {
      h += '<li class="cn-item es-it" style="--c:#3b7bff"><span class="es-it__ico" aria-hidden="true">' + ic + '</span><span class="cn-item__txt"><b>' + t(k2) + '</b></span><b class="es-val">' + v + '</b></li>';
    });
    el.hc.innerHTML = h + "</ul>";
  }
  function actualizaTemporizadores() {
    if (!R.sheet) return;
    el.hc.querySelectorAll("[data-es-t]").forEach((e) => { const ob = S.ob[e.dataset.esT]; if (ob) e.textContent = t("obra", { t: fmtT(ob.fin - ahoraS()) }); });
    el.hc.querySelectorAll("[data-es-ob]").forEach((e) => { const ob = S.ob[e.dataset.esOb]; if (ob) e.style.width = Math.round((1 - Math.max(0, (ob.fin - ahoraS()) / ob.dur)) * 100) + "%"; });
  }
  function cerrarCapa() { el.capa.hidden = true; el.capa.innerHTML = ""; }
  function offlineInicio() {
    const seg = (Date.now() - (S.t || Date.now())) / 1000;
    if (nuevo || seg < 60) return;
    const o = X.offline(porSeg(S), seg, 3);
    if (o.valor < 1) return;
    el.capa.innerHTML = '<div class="cn-modal"><div class="cn-copa" aria-hidden="true">💤</div><h2>' + t("offTit") + '</h2><p>' + t("offTxt") + '</p><p class="cn-gran"><span class="cn-moneda"></span>' + fmt(o.valor) + '</p>' +
      '<button type="button" class="cn-bt" data-es="cobrar">' + t("cobrar") + '</button></div>';
    el.capa.hidden = false; R.offline = o.valor;
  }
  w.addEventListener("click", (e) => {
    const ir = e.target.closest("[data-es-ir]");
    if (ir) { const h3 = el.hc.querySelector('[data-es-g="' + ir.dataset.esIr + '"]'); if (h3) try { h3.scrollIntoView({ block: "start", behavior: reducido ? "auto" : "smooth" }); } catch (err) { /* sin scroll */ } return; }
    const b = e.target.closest("[data-es],[data-es-up],[data-es-mis]"); if (!b) { if (e.target === el.hoja) cierraHoja(); else if (e.target.closest("[data-es-parte]")) el.parte.hidden = true; return; }
    au.despierta();
    if (b.dataset.esUp) { comprar(b.dataset.esUp); return; }
    if (b.dataset.esMis !== undefined) { reclamar(+b.dataset.esMis); return; }
    const a = b.dataset.es;
    if (a === "salir") cerrar();
    else if (a === "construir") abreHoja("construir");
    else if (a === "club") abreHoja("club");
    else if (a === "pp-" || a === "pp+") precioEntrada(a === "pp+" ? 1 : -1);
    else if (a === "ayuda") ayuda(0);
    else if (a === "ay-sig") ayuda((R.ay || 0) + 1);
    else if (a === "ay-fin") { cerrarCapa(); guia(); }
    else if (a === "tip-x") el.tip.hidden = true;
    else if (a === "nuevo") nuevoEstadio();
    else if (a === "hoja-x") cierraHoja();
    else if (a === "animar") animar();
    else if (a === "cobrar") { S.mon += R.offline || 0; S.rec += R.offline || 0; confeti(M.W / 2, M.H * 0.4, 40, 160); textoF(M.W / 2, M.H * 0.4, "+" + fmt(R.offline || 0), "#ffe066", 1.6); R.offline = 0; cerrarCapa(); au.mejora(); guarda(); }
    else if (a === "musica") { S.mus = !S.mus; au.musica(S.mus); pintaHud(); guarda(); }
  });
  function precioEntrada(d) {
    const n = Math.max(-2, Math.min(2, (S.pp || 0) + d)); if (n === S.pp) return;
    S.pp = n; R.pr = partido(S, R.ctx); const P = pol(S);
    toast("🎟️ " + t("pp" + (n + 2)) + " · " + t("ppE", { p: num(P.p), d: num(P.d) })); au.compra(); pintaHud(); guarda(); firmaAnt = ""; refrescaHoja(true);
  }
  function punto(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  cv.addEventListener("pointerdown", (e) => {
    au.despierta(); const p = punto(e);
    if (R.dir && Math.hypot(p.x - R.dir.x, p.y - R.dir.y) < 46) { cogeDirigible(); return; }
    for (const id in M.plots) { const r = M.plots[id]; if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h && !S.ob[id] && lv(S, id) <= 0) { abreHoja("construir", id === "pantallas2" ? "pantallas" : id); return; } }
    animar(p.x, p.y);
  });
  function tecla(e) {
    if (e.key === "Escape") { e.preventDefault(); if (!el.capa.hidden) cerrarCapa(); else if (R.sheet) cierraHoja(); else cerrar(); }
    else if ((e.key === " " || e.key === "Enter") && !R.sheet && el.capa.hidden && document.activeElement === document.body) { e.preventDefault(); animar(); }
  }
  document.addEventListener("keydown", tecla);

  /* ───── bucle ───── */
  let saveT = 0, coinT = 0, walkT = 0;
  function paso(dt) {
    R.chk += dt; if (R.chk > 0.25) { R.chk = 0; terminadas(avanza(S, ahoraS())); comprobarCat(); R.pr = partido(S, R.ctx); avisaMisiones(); if (estrellasGana(S)) tip("tip_nuevo"); }
    R.cic += dt;
    if (R.cic >= E.CICLO) { R.cic -= E.CICLO; empiezaPartido(); }
    const enPartido = R.cic < E.PARTIDO;
    if (!R.partidoIni) { R.partidoIni = true; empiezaPartido(); }
    if (enPartido) {
      const v = R.pr.total / E.PARTIDO * dt; S.mon += v; S.rec += v; R.acum += v;
      mueveJugadores(dt); juegaBola(dt);
      R.golT -= dt; if (R.golT <= 0) { R.golT = 5 + Math.random() * 5; if (R.score[0] + R.score[1] < 6 && R.golPend === null) R.golPend = Math.random() < 0.5 ? 0 : 1; }
      coinT += dt; if (coinT > 0.4) { coinT = 0; const id = SUELO[Math.floor(Math.random() * 4)], q = puerta(id); lanzaMoneda(q.gx, q.gy); }
    } else if (!R.fin) finPartido();
    else mueveJugadores(dt * 0.4);
    /* gente que llega (primeros 6 s) o se va (primeros 3 s del descanso) */
    const entra = enPartido && R.cic < 6, sale = !enPartido && R.cic - E.PARTIDO < 3;
    if ((entra || sale) && R.pr.asis > 0) {
      walkT += dt * Math.min(40, 6 + R.pr.asis / 6);
      while (walkT >= 1) {
        walkT -= 1; const id = SUELO[Math.floor(Math.random() * 4)], q = puerta(id), ang = (Math.random() - 0.5) * 1.2;
        const lejos = 30 + Math.random() * 26, ox = q.gx + (q.dx * Math.cos(ang) - q.dy * Math.sin(ang)) * lejos + (q.dy ? (Math.random() - 0.5) * 50 : 0), oy = q.gy + (q.dy * Math.cos(ang) + q.dx * Math.sin(ang)) * lejos + (q.dx ? (Math.random() - 0.5) * 50 : 0);
        const col = PAL[Math.floor(Math.random() * 4)], piel = PIEL[Math.floor(Math.random() * 5)];
        gente.push(entra ? { x: ox, y: oy, tx: q.gx, ty: q.gy, t: 0, vida: 1.6 + Math.random() * 0.8, col, piel } : { x: q.gx, y: q.gy, tx: ox, ty: oy, t: 0, vida: 1.6 + Math.random() * 0.8, col, piel });
      }
    }
    for (let i = gente.length - 1; i >= 0; i--) { gente[i].t += dt; if (gente[i].t > gente[i].vida) gente.splice(i, 1); }
    if (gente.length > 160) gente.splice(0, gente.length - 160);
    if (!R.dir) { R.dirT -= dt; if (R.dirT <= 0) lanzaDirigible(); }
    else { const d = R.dir; d.t += dt; d.x += d.vx * dt; if (d.x < -90 || d.x > M.W + 90) { R.dir = null; R.dirT = 40 + Math.random() * 40; } }
    for (const id in R.bob) if (R.bob[id] > 0) R.bob[id] = Math.max(0, R.bob[id] - dt * 2.5);
    if (R.comboT > 0) { R.comboT -= dt; if (R.comboT <= 0) R.combo = 0; }
    if (R.flash > 0) R.flash = Math.max(0, R.flash - dt * 1.5);
    if (R.sh > 0) R.sh = Math.max(0, R.sh - dt);
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.vida) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.tipo === "c" ? 420 : 120) * dt; p.vx *= 0.99; if (p.rot !== undefined) p.rot += p.vr * dt; }
    for (let i = textos.length - 1; i >= 0; i--) { const q = textos[i]; q.t += dt; q.y -= 30 * dt; if (q.t > q.vida) textos.splice(i, 1); }
    for (let i = aros.length - 1; i >= 0; i--) { const a = aros[i]; a.t += dt; a.r += 240 * dt; if (a.t > 0.55) aros.splice(i, 1); }
    for (let i = monedas.length - 1; i >= 0; i--) {
      const m = monedas[i]; m.t += dt;
      if (m.t < 0.3) { m.x += m.vx * dt; m.y += m.vy * dt; m.vy += 500 * dt; }
      else { const k = Math.min(1, dt * 6); m.x += (M.W / 2 - m.x) * k; m.y += (-16 - m.y) * k; }
      if (m.t > 0.3 && m.y < 4) { monedas.splice(i, 1); R.hud = Math.max(R.hud, 0.6); if (performance.now() - R.tCoin > 90) { R.tCoin = performance.now(); au.moneda(R.nPop++); } }
      else if (m.t > 2) monedas.splice(i, 1);
    }
    if (monedas.length > 50) monedas.splice(0, monedas.length - 50);
    if (parts.length > 400) parts.splice(0, parts.length - 400);
    saveT += dt; if (saveT > 5) { saveT = 0; guarda(); }
  }
  function hud(dt) {
    R.monVis += (S.mon - R.monVis) * Math.min(1, dt * 8); if (Math.abs(S.mon - R.monVis) < 0.5) R.monVis = S.mon;
    el.mon.textContent = fmt(R.monVis);
    if (R.hud > 0) { R.hud = Math.max(0, R.hud - dt * 5); el.mon.style.transform = "scale(" + (1 + R.hud * 0.12) + ")"; }
    const enP = R.cic < E.PARTIDO;
    el.prog.style.width = Math.round((enP ? R.cic / E.PARTIDO : (R.cic - E.PARTIDO) / (E.CICLO - E.PARTIDO)) * 100) + "%";
    el.combo.hidden = !(R.combo > 4); if (R.combo > 4) el.combo.textContent = "×" + num(1 + Math.min(2, R.combo / 12), 1) + " · " + R.combo;
  }
  let hudT = 0;
  function bucle(ts) {
    if (!R.abierto) return;
    R.raf = requestAnimationFrame(bucle);
    const dt = Math.min(0.1, R.last ? (ts - R.last) / 1000 : 0.016); R.last = ts;
    paso(dt); dibuja(ts, dt); hud(dt);
    hudT += dt; if (hudT > 0.25) { hudT = 0; pintaHud(); refrescaHoja(); actualizaTemporizadores(); }
  }
  function guarda() { S.t = Date.now(); S.af = cap(S); try { api.guardar(); } catch (e) { /* sin guardado */ } }
  function vis() { if (document.hidden) guarda(); }
  document.addEventListener("visibilitychange", vis);
  const ro = new ResizeObserver(() => { medir(); jug.forEach(reposo); }); ro.observe(zona);
  function cerrar() {
    if (!R.abierto) return;
    R.abierto = false; cancelAnimationFrame(R.raf); guarda(); au.musica(false); setTimeout(() => au.parar(), 400);
    document.removeEventListener("keydown", tecla); document.removeEventListener("visibilitychange", vis); ro.disconnect();
    X.salir();
  }

  medir(); jug.forEach(reposo); comprobarCat(); pintaHud(); offlineInicio();
  if (S.mus) { const enciende = () => { au.musica(true); cv.removeEventListener("pointerdown", enciende); w.removeEventListener("click", enciende); }; cv.addEventListener("pointerdown", enciende); w.addEventListener("click", enciende); }
  R.raf = requestAnimationFrame(bucle);

  return {
    S, R, E, ITEMS, ORDEN, cerrar, animar, comprar, porSeg: () => porSeg(S), cap: () => cap(S), demanda: () => demanda(S), asistencia: () => asistencia(S), porPartido: () => porPartido(S),
    precio: (id) => precio(S, id), disponible: (id) => disponible(S, id), catDe: () => catDe(S), lanzaDirigible, cogeDirigible, terminadas: () => { terminadas(avanza(S, ahoraS())); comprobarCat(); },
    paso: (dt) => paso(dt), medir, M, abreHoja, cierraHoja, guarda, grua, guia, jug, bola, pl, mejorCompra,
    partido: (ctx) => partido(S, ctx || R.ctx), precioEntrada, reclamar, misOk, misProg, nuevaMision, nuevoEstadio, ayuda, tip, empiezaPartido, finPartido, sorteaPartido,
  };
}
