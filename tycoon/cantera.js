/* CANTERA TYCOON · primer juego del Mundo Tycoon de TIKITEXTO
   Ficha chavales, fusiona dos iguales para subirlos de nivel, gana partidos y asciende de división.
   Todo se dibuja en <canvas> con código propio (jugadores inventados, sin escudos, fotos ni nombres reales).
   Economía ajustada por simulación (1-dic-2026): 5 ligas × 6 niveles + campeón; un jugador perfecto tarda ~2 h 45 min en ser campeón
   y una persona, unas 3-4 h. */

const C = {
  G: 2.3,          // ingreso ×G por nivel
  INC0: 0.48,      // monedas/s de un jugador de nivel 1 (×0,8 desde el 30-nov-2026)
  PRICE0: 6, PGROW: 1.13,         // fichar: PRICE0 · G^(nivelFichaje−1) · PGROW^n (1,13 desde el 1-dic-2026)
  DIVM: 1.129,                    // +12,9 % de ingresos por nivel de liga (≈ ×1,5 cada tres niveles)
  OJ0: 500, OJG: 3.05,            // ojeador
  ENT0: 60, ENT: 0.04, ENTT: 9,   // entrenador: +4 % por nivel; precio = ENTT s de tus ingresos base (3-dic-2026: antes ×2,4 por nivel y se quedaba sin nada asequible)
  FIS0: 150, FIS: 0.06, FIST: 12, // fisio: +6 % por toque por nivel; precio = FIST s de ingresos base
  CAM0: 3000, CAMG: 25,           // ampliar campo (9 → 12 huecos)
  ASI0: 20000, ASIG: 40, ASI: [0, 30, 20, 12, 6], // asistente: fusión automática cada n s
  PERIODO: 3,                     // cada jugador suelta una moneda cada 3 s
  TAP: 3,                         // un toque = 3 s de producción de ese jugador
  PARTIDO: 8,                     // tras cada partido, 8 s hasta el siguiente (el partido es un minijuego de 10 s)
  MINI: 10,                       // duración del minijuego de remates
  REGALO: 180,                    // regalo del ojeador cada 3 min
  ORO_P: 0.08,                    // probabilidad de jugador dorado al fusionar
  BANCO: 8, DIVS: 31, NIV: 6,     // 5 ligas × 6 niveles (d 0-29) y d 30 = campeón
};
const cap = (d) => 7 + d;                              // nivel máximo de jugador en la etapa d (7 … 37)
/* victorias para subir: 2 en Aficionado, 3 en Amateur … 6 en Primera y 8 para ser campeón; desde el 3-dic-2026 los partidos son más seguidos (ciclo ≈ 23 s en toda la partida), así que se multiplican ×1,2 (d 6-11) y ×1,7 (d 12+) para que subir tarde lo mismo que antes */
const victorias = (d) => { const b = d >= 29 ? 8 : 2 + Math.floor(d / 6); return Math.max(2, Math.round(b * (d < 6 ? 1 : d < 12 ? 1.5 : 2.1))); };
/* niveles «recomendados» de entrenador y fisio en cada etapa: hasta ahí cuestan unos 10 s de tus ingresos; más allá cada nivel sale un 10 % más caro (al ascender vuelven a ser baratos), así siempre hay algo que mejorar */
const pasado = (n, max) => Math.pow(1.1, Math.max(0, n - max));
const entMax = (d) => 10 + 9 * d;
const fisMax = (d) => Math.min(120, 8 + 4 * d);
/* arranque suave (2-dic-2026): hasta la división 18 el rival es más flojo (×0,08 al empezar, ×1 desde la 18) para que los primeros partidos se puedan ganar */
const RIV0 = 0.1, RIVD = 18;
const suave = (u) => Math.pow(RIV0, 1 - Math.min(1, u / RIVD));
const rival = (d) => 9 * Math.pow(2, cap(d) - 1) * suave(d);      // fuerza del rival al acabar el nivel
/* el rival sube de forma continua con las victorias del nivel (sin saltos al ascender): u = división + fracción de victorias */
const rivalAct = (d, w) => { const u = d + Math.min(1, Math.max(0, w / victorias(Math.min(d, 29)))); return 9 * Math.pow(2, 5.5 + u) * suave(u); };
/* más ritmo al principio: partidos y regalos más seguidos en las primeras ligas */
const tPartido = () => C.PARTIDO;
const tRegalo = (d) => (d < 6 ? 90 : C.REGALO);
const ojeMax = (d) => Math.min(cap(d) - 3, d + 2);

/* Ligas: Aficionado, Amateur, Tercera, Segunda y Primera, con 6 niveles cada una (d 0-29); d = 30 es «Campeón de Primera». */
const LIGAS = [
  { ico: "🥾", col: "#38e07b", n: ["Liga Aficionado", "Sunday League", "Liga de Várzea", "Ligue du dimanche", "Lega di quartiere", "Freizeitliga"] },
  { ico: "🏘️", col: "#19d3ff", n: ["Liga Amateur", "Amateur League", "Liga Amadora", "Ligue amateur", "Lega amatoriale", "Amateurliga"] },
  { ico: "🥉", col: "#ff8a3d", n: ["Tercera División", "Third Division", "Terceira Divisão", "Troisième division", "Terza divisione", "Dritte Liga"] },
  { ico: "🥈", col: "#c7cfff", n: ["Segunda División", "Second Division", "Segunda Divisão", "Deuxième division", "Seconda divisione", "Zweite Liga"] },
  { ico: "🏆", col: "#ffd23a", n: ["Primera División", "First Division", "Primeira Divisão", "Première division", "Prima divisione", "Erste Liga"] },
];
const liga = (d) => Math.min(4, Math.floor(d / C.NIV));
const nivelLiga = (d) => (d % C.NIV) + 1;
const nuevaLiga = (d) => d > 0 && d < C.DIVS - 1 && d % C.NIV === 0;
const RIVALES = ["Unión Barrio Sur", "Peña Los Pinos", "CD Ribera", "Atlético Faro", "Juventud Molinos", "Sporting Valle",
  "Deportivo Cumbre", "CF Puerto Alto", "Atlético Arenal", "Unión Lagos", "Real Sierra Azul", "CD Viento Norte",
  "Olímpica Norte", "Racing Imperial", "Club Estrella Polar", "Deportivo Volcán", "Atlético Tormenta", "CF Marea Roja",
  "Sporting Cordillera", "Unión Relámpago", "Real Horizonte", "Galaxia FC", "Titanes CF", "Club Meteoro",
  "Atlético Aurora", "Deportivo Eclipse", "Real Cometa", "Imperio FC", "Dinastía United", "Leyendas XI", "Leyendas XI"];
/* nombre de una etapa: «Liga Amateur · Nivel 3» */
const etapa = (d, L, t) => LIGAS[liga(d)].n[L] + " · " + t("nivel", { n: nivelLiga(d) });
const DERBI = "Real Rival de Siempre";
const TIER = [
  ["Benjamín", "Kid", "Infantil", "Poussin", "Pulcino", "Bambini"],
  ["Juvenil", "Youth", "Juvenil", "Junior", "Primavera", "Jugend"],
  ["Profesional", "Pro", "Profissional", "Pro", "Professionista", "Profi"],
  ["Estrella", "Star", "Estrela", "Star", "Stella", "Star"],
  ["Crack", "Superstar", "Craque", "Crack", "Fuoriclasse", "Superstar"],
  ["Leyenda", "Legend", "Lenda", "Légende", "Leggenda", "Legende"],
  ["Balón de Oro", "Golden Ball", "Bola de Ouro", "Ballon d’Or", "Pallone d’Oro", "Goldener Ball"],
];
const T = {
  fichar: ["FICHAR", "SIGN", "CONTRATAR", "RECRUTER", "INGAGGIA", "HOLEN"],
  nv: ["Nv", "Lv", "Nv", "Niv", "Lv", "St"],
  mejoras: ["Mejoras", "Upgrades", "Melhorias", "Améliorations", "Potenziamenti", "Upgrades"],
  objetivos: ["Objetivos", "Goals", "Objetivos", "Objectifs", "Obiettivi", "Ziele"],
  partido: ["Partido", "Match", "Partida", "Match", "Partita", "Spiel"],
  jugar: ["¡Jugar!", "Play!", "Jogar!", "Jouer !", "Gioca!", "Spielen!"],
  disp: ["¡Partido disponible!", "Match ready!", "Partida disponível!", "Match disponible !", "Partita disponibile!", "Spiel bereit!"],
  disp2: ["Gana para subir de liga", "Win to move up", "Vença para subir", "Gagne pour monter", "Vinci per salire", "Gewinne und steige auf"],
  division: ["División", "Division", "Divisão", "Division", "Divisione", "Liga"],
  vic: ["victorias", "wins", "vitórias", "victoires", "vittorie", "Siege"],
  banquillo: ["Banquillo", "Bench", "Banco", "Banc", "Panchina", "Bank"],
  sinSitio: ["¡No hay sitio! Fusiona jugadores iguales", "No room! Merge identical players", "Sem espaço! Funda jogadores iguais", "Plus de place ! Fusionne des joueurs identiques", "Niente spazio! Fondi giocatori uguali", "Kein Platz! Verschmelze gleiche Spieler"],
  maxDiv: ["Nivel máximo en esta división: asciende para subirlo", "Max level for this division: get promoted to go higher", "Nível máximo nesta divisão: suba para ir além", "Niveau max dans cette division : monte pour aller plus haut", "Livello massimo in questa divisione: sali per andare oltre", "Höchststufe in dieser Liga: steig auf für mehr"],
  sinDinero: ["No tienes monedas suficientes", "Not enough coins", "Moedas insuficientes", "Pas assez de pièces", "Monete insufficienti", "Nicht genug Münzen"],
  regaloOk: ["¡Un ojeador te trae un jugador!", "A scout brings you a player!", "Um olheiro traz um jogador!", "Un recruteur t’amène un joueur !", "Un osservatore ti porta un giocatore!", "Ein Scout bringt dir einen Spieler!"],
  oro: ["¡Balón dorado! Ingresos ×2 durante 30 s", "Golden ball! Income ×2 for 30 s", "Bola dourada! Renda ×2 por 30 s", "Ballon doré ! Revenus ×2 pendant 30 s", "Pallone d’oro! Entrate ×2 per 30 s", "Goldener Ball! Einnahmen ×2 für 30 s"],
  offTit: ["Mientras no estabas…", "While you were away…", "Enquanto você estava fora…", "Pendant ton absence…", "Mentre eri via…", "Während du weg warst…"],
  offTxt: ["Tu cantera ha seguido entrenando y ha ganado", "Your academy kept training and earned", "Sua base continuou treinando e ganhou", "Ton centre a continué à s’entraîner et a gagné", "Il tuo vivaio ha continuato ad allenarsi e ha guadagnato", "Deine Akademie hat weiter trainiert und verdient"],
  cobrar: ["Cobrar", "Collect", "Coletar", "Encaisser", "Incassa", "Kassieren"],
  fuerza: ["Fuerza", "Power", "Força", "Force", "Forza", "Stärke"],
  prob: ["Probabilidad de ganar", "Chance to win", "Chance de vencer", "Chance de gagner", "Probabilità di vincere", "Siegchance"],
  gana: ["¡VICTORIA!", "VICTORY!", "VITÓRIA!", "VICTOIRE !", "VITTORIA!", "SIEG!"],
  pierde: ["Derrota", "Defeat", "Derrota", "Défaite", "Sconfitta", "Niederlage"],
  premio: ["Premio", "Reward", "Prêmio", "Récompense", "Premio", "Belohnung"],
  ascenso: ["¡ASCENSO!", "PROMOTED!", "ACESSO!", "PROMOTION !", "PROMOZIONE!", "AUFSTIEG!"],
  ahora: ["Ahora juegas en {x}", "You now play in {x}", "Agora você joga na {x}", "Tu joues maintenant en {x}", "Ora giochi in {x}", "Du spielst jetzt in der {x}"],
  desbloq: ["Nivel máximo de jugador: {n} · Ingresos +13 %", "Max player level: {n} · Income +13%", "Nível máximo: {n} · Renda +13 %", "Niveau max : {n} · Revenus +13 %", "Livello massimo: {n} · Entrate +13%", "Höchststufe: {n} · Einnahmen +13 %"],
  tiki: ["+1 tikitexto", "+1 tikitexto", "+1 tikitexto", "+1 tikitexto", "+1 tikitexto", "+1 Tikitexto"],
  nuevaLiga: ["¡NUEVA LIGA!", "NEW LEAGUE!", "NOVA LIGA!", "NOUVELLE LIGUE !", "NUOVA LEGA!", "NEUE LIGA!"],
  subeNivel: ["¡SUBES DE NIVEL!", "LEVEL UP!", "SUBIU DE NÍVEL!", "NIVEAU SUPÉRIEUR !", "SALI DI LIVELLO!", "STUFE HÖHER!"],
  campeones: ["¡CAMPEONES!", "CHAMPIONS!", "CAMPEÕES!", "CHAMPIONS !", "CAMPIONI!", "MEISTER!"],
  campeon: ["Campeón de Primera", "First Division champions", "Campeão da Primeira", "Champion de Première", "Campione di Prima", "Meister der Ersten Liga"],
  ganaste: ["Has ganado la Primera División con tu cantera", "You won the First Division with your academy", "Você venceu a Primeira Divisão com sua base", "Tu as gagné la Première division avec ton centre", "Hai vinto la Prima divisione con il tuo vivaio", "Du hast mit deiner Akademie die Erste Liga gewonnen"],
  esp1: ["Ya puedes ampliar el campo y pronto tendrás un asistente", "You can now enlarge the pitch, and an assistant is coming soon", "Já pode ampliar o campo e logo terá um assistente", "Tu peux agrandir le terrain et un assistant arrive bientôt", "Ora puoi allargare il campo e presto avrai un assistente", "Du kannst das Feld vergrößern, bald kommt ein Assistent"],
  esp2: ["Partidos de noche con focos y un estadio de verdad", "Night matches under floodlights in a real stadium", "Jogos noturnos com refletores num estádio de verdade", "Matchs de nuit sous les projecteurs dans un vrai stade", "Partite in notturna con i riflettori in un vero stadio", "Flutlichtspiele in einem echten Stadion"],
  esp3: ["Llegan los derbis: algunos partidos dan premio ×3", "Derbies arrive: some matches pay ×3", "Chegam os clássicos: algumas partidas pagam ×3", "Les derbys arrivent : certains matchs rapportent ×3", "Arrivano i derby: alcune partite pagano ×3", "Derbys kommen: manche Spiele zahlen ×3"],
  esp4: ["Fuegos artificiales y balones dorados el doble de a menudo", "Fireworks and golden balls twice as often", "Fogos de artifício e bolas douradas com o dobro da frequência", "Feux d’artifice et ballons dorés deux fois plus souvent", "Fuochi d’artificio e palloni d’oro il doppio delle volte", "Feuerwerk und doppelt so oft goldene Bälle"],
  mini: ["Toca los círculos cuando se cierren", "Tap the circles as they close", "Toque nos círculos quando fecharem", "Touche les cercles quand ils se ferment", "Tocca i cerchi quando si chiudono", "Tippe die Kreise, wenn sie sich schließen"],
  mPerf: ["¡PERFECTO!", "PERFECT!", "PERFEITO!", "PARFAIT !", "PERFETTO!", "PERFEKT!"],
  mBien: ["¡BIEN!", "NICE!", "BOA!", "BIEN !", "BENE!", "GUT!"],
  mFallo: ["¡FALLO!", "MISS!", "ERROU!", "RATÉ !", "MANCATO!", "DANEBEN!"],
  mGol: ["¡GOOOL!", "GOOOAL!", "GOOOL!", "BUUUT !", "GOOOL!", "TOOOR!"],
  mRebote: ["¡Gol de rebote!", "Rebound goal!", "Gol de rebote!", "But sur le rebond !", "Gol di rimbalzo!", "Abstauber-Tor!"],
  mRival: ["¡GOL DEL RIVAL!", "RIVAL GOAL!", "GOL DO RIVAL!", "BUT ADVERSE !", "GOL AVVERSARIO!", "GEGENTOR!"],
  mRacha: ["RACHA", "STREAK", "SEQUÊNCIA", "SÉRIE", "SERIE", "SERIE"],
  mRitmo: ["Ritmo", "Rhythm", "Ritmo", "Rythme", "Ritmo", "Rhythmus"],
  derbi: ["🔥 DERBI · premio ×3", "🔥 DERBY · reward ×3", "🔥 CLÁSSICO · prêmio ×3", "🔥 DERBY · récompense ×3", "🔥 DERBY · premio ×3", "🔥 DERBY · Belohnung ×3"],
  completado: ["¡Cantera completada! Eres una leyenda", "Academy complete! You are a legend", "Base completa! Você é uma lenda", "Centre terminé ! Tu es une légende", "Vivaio completato! Sei una leggenda", "Akademie geschafft! Du bist eine Legende"],
  seguir: ["Seguir jugando", "Keep playing", "Continuar", "Continuer", "Continua", "Weiterspielen"],
  cerrar: ["Cerrar", "Close", "Fechar", "Fermer", "Chiudi", "Schließen"],
  reclamar: ["Reclamar", "Claim", "Resgatar", "Réclamer", "Riscatta", "Abholen"],
  max: ["Máx.", "Max", "Máx.", "Max", "Max", "Max"],
  nivel: ["Nivel {n}", "Level {n}", "Nível {n}", "Niveau {n}", "Livello {n}", "Stufe {n}"],
  bloq: ["Se desbloquea en: {n}", "Unlocks at: {n}", "Libera em: {n}", "Débloqué en : {n}", "Si sblocca in: {n}", "Ab: {n}"],
  ojeTope: ["Asciende para mejorar al ojeador", "Get promoted to upgrade the scout", "Suba de divisão para melhorar o olheiro", "Monte pour améliorer le recruteur", "Sali di divisione per migliorare l’osservatore", "Steig auf, um den Scout zu verbessern"],
  record: ["¡Nuevo récord: nivel {n}!", "New record: level {n}!", "Novo recorde: nível {n}!", "Nouveau record : niveau {n} !", "Nuovo record: livello {n}!", "Neuer Rekord: Stufe {n}!"],
  combo: ["COMBO", "COMBO", "COMBO", "COMBO", "COMBO", "COMBO"],
  musica: ["Música", "Music", "Música", "Musique", "Musica", "Musik"],
  h1: ["Toca FICHAR: tu fichaje llega al banquillo", "Tap SIGN: your signing arrives on the bench", "Toque CONTRATAR: o reforço chega ao banco", "Touche RECRUTER : ta recrue arrive sur le banc", "Tocca INGAGGIA: il nuovo arriva in panchina", "Tippe HOLEN: der Neue kommt auf die Bank"],
  h2: ["Arrástralo al campo: solo ganan monedas los del campo", "Drag him onto the pitch: only pitch players earn coins", "Arraste-o para o campo: só ganha quem está em campo", "Glisse-le sur le terrain : seuls ceux du terrain rapportent", "Trascinalo in campo: guadagna solo chi gioca", "Zieh ihn aufs Feld: nur Feldspieler verdienen"],
  h3: ["Arrastra un jugador encima de otro igual para fusionarlos", "Drag a player onto an identical one to merge them", "Arraste um jogador sobre outro igual para fundi-los", "Glisse un joueur sur un joueur identique pour les fusionner", "Trascina un giocatore su uno uguale per fonderli", "Zieh einen Spieler auf einen gleichen, um sie zu verschmelzen"],
  h4: ["Toca a tus jugadores para ganar monedas extra", "Tap your players for extra coins", "Toque nos jogadores para ganhar moedas extras", "Touche tes joueurs pour gagner des pièces en plus", "Tocca i giocatori per monete extra", "Tippe deine Spieler an für Extramünzen"],
  h5: ["Cuando el partido esté listo, ¡juega para ascender!", "When the match is ready, play to get promoted!", "Quando a partida estiver pronta, jogue para subir!", "Quand le match est prêt, joue pour monter !", "Quando la partita è pronta, gioca per salire!", "Wenn das Spiel bereit ist, spiel für den Aufstieg!"],
  vender: ["Vender", "Sell", "Vender", "Vendre", "Vendi", "Verkaufen"],
  venderQ: ["¿Vender a tu jugador de nivel {n}?", "Sell your level {n} player?", "Vender seu jogador de nível {n}?", "Vendre ton joueur de niveau {n} ?", "Vendere il tuo giocatore di livello {n}?", "Deinen Spieler der Stufe {n} verkaufen?"],
  venderTxt: ["Recibes la mitad de lo que vale: {x}", "You get half of what he is worth: {x}", "Você recebe metade do valor: {x}", "Tu reçois la moitié de sa valeur : {x}", "Ricevi metà del suo valore: {x}", "Du bekommst die Hälfte seines Werts: {x}"],
  no: ["No", "No", "Não", "Non", "No", "Nein"],
  ahora: ["Ahora", "Now", "Agora", "Actuel", "Ora", "Jetzt"],
  noTienes: ["no tienes", "none", "nenhum", "aucun", "nessuno", "keiner"],
  cada: ["cada {n} s", "every {n} s", "a cada {n} s", "toutes les {n} s", "ogni {n} s", "alle {n} s"],
  huecosN: ["{n} huecos", "{n} slots", "{n} vagas", "{n} places", "{n} posti", "{n} Plätze"],
  up_ent: ["Entrenador · más ingresos", "Coach · more income", "Treinador · mais renda", "Entraîneur · plus de revenus", "Allenatore · più entrate", "Trainer · mehr Einnahmen"],
  up_ent_d: ["Todos tus jugadores del campo ganan un 4 % más por cada nivel de entrenador. Cada ascenso abarata los siguientes niveles.", "All your pitch players earn 4% more for each coach level. Every promotion makes the next levels cheaper.", "Todos os jogadores em campo ganham 4% a mais por nível de treinador. Cada acesso barateia os próximos níveis.", "Tous tes joueurs sur le terrain gagnent 4 % de plus par niveau d’entraîneur. Chaque promotion rend les niveaux suivants moins chers.", "Tutti i giocatori in campo guadagnano il 4% in più per ogni livello di allenatore. Ogni promozione rende più economici i livelli successivi.", "Alle Feldspieler verdienen pro Trainerstufe 4 % mehr. Jeder Aufstieg macht die nächsten Stufen günstiger."],
  up_oje: ["Ojeador · fichajes mejores", "Scout · better signings", "Olheiro · reforços melhores", "Recruteur · meilleures recrues", "Osservatore · ingaggi migliori", "Scout · bessere Neuzugänge"],
  up_oje_d: ["Los jugadores que fichas llegan con un nivel más. Además, el precio de fichar vuelve a empezar desde abajo.", "The players you sign arrive one level higher. The signing price also starts again from the bottom.", "Os jogadores contratados chegam com um nível a mais. O preço de contratar volta ao mínimo.", "Les joueurs recrutés arrivent avec un niveau de plus. Le prix de recrutement repart du minimum.", "I giocatori ingaggiati arrivano con un livello in più. Il prezzo d’ingaggio riparte dal minimo.", "Neue Spieler kommen eine Stufe höher. Der Preis fürs Holen fängt wieder unten an."],
  up_fis: ["Fisio · más por toque", "Physio · more per tap", "Fisio · mais por toque", "Kiné · plus par toucher", "Fisioterapista · più per tocco", "Physio · mehr pro Tipp"],
  up_fis_d: ["Cada vez que tocas a un jugador del campo ganas un 6 % más de monedas por nivel de fisio. Cada ascenso abarata los siguientes niveles.", "Each time you tap a pitch player you earn 6% more coins per physio level. Every promotion makes the next levels cheaper.", "Cada toque num jogador em campo rende 6% mais moedas por nível de fisio. Cada acesso barateia os próximos níveis.", "Chaque fois que tu touches un joueur du terrain, tu gagnes 6 % de pièces en plus par niveau de kiné. Chaque promotion rend les niveaux suivants moins chers.", "Ogni tocco su un giocatore in campo rende il 6% di monete in più per livello di fisioterapista. Ogni promozione rende più economici i livelli successivi.", "Jeder Tipp auf einen Feldspieler bringt 6 % mehr Münzen pro Physio-Stufe. Jeder Aufstieg macht die nächsten Stufen günstiger."],
  up_cam: ["Ampliar campo · más jugadores", "Bigger pitch · more players", "Ampliar campo · mais jogadores", "Agrandir le terrain · plus de joueurs", "Allarga il campo · più giocatori", "Größeres Feld · mehr Spieler"],
  up_cam_d: ["Añade un hueco más al campo, así tienes un jugador más ganando monedas y sumando fuerza en los partidos.", "Adds one more pitch slot, so one more player earns coins and adds power for matches.", "Adiciona uma vaga no campo: mais um jogador ganhando moedas e somando força nas partidas.", "Ajoute une place sur le terrain : un joueur de plus qui rapporte et renforce l’équipe en match.", "Aggiunge un posto in campo: un giocatore in più che guadagna e dà forza nelle partite.", "Ein Feldplatz mehr: ein Spieler mehr, der verdient und im Spiel Stärke bringt."],
  up_asi: ["Asistente · fusiona solo", "Assistant · merges for you", "Assistente · funde sozinho", "Assistant · fusionne pour toi", "Assistente · fonde per te", "Assistent · verschmilzt für dich"],
  up_asi_d: ["Un ayudante busca dos jugadores iguales y los fusiona él solo cada cierto tiempo, aunque no toques nada.", "A helper finds two identical players and merges them by himself every so often, even if you don't touch anything.", "Um ajudante encontra dois jogadores iguais e os funde sozinho de tempos em tempos.", "Un assistant trouve deux joueurs identiques et les fusionne tout seul régulièrement.", "Un aiutante trova due giocatori uguali e li fonde da solo di tanto in tanto.", "Ein Helfer findet zwei gleiche Spieler und verschmilzt sie regelmäßig von selbst."],
  m_fus: ["Fusiona {n} jugadores", "Merge {n} players", "Funda {n} jogadores", "Fusionne {n} joueurs", "Fondi {n} giocatori", "Verschmilz {n} Spieler"],
  m_fich: ["Ficha {n} jugadores", "Sign {n} players", "Contrate {n} jogadores", "Recrute {n} joueurs", "Ingaggia {n} giocatori", "Hol {n} Spieler"],
  m_tap: ["Toca a tus jugadores {n} veces", "Tap your players {n} times", "Toque nos jogadores {n} vezes", "Touche tes joueurs {n} fois", "Tocca i giocatori {n} volte", "Tippe {n}-mal auf Spieler"],
  m_par: ["Gana {n} partidos", "Win {n} matches", "Vença {n} partidas", "Gagne {n} matchs", "Vinci {n} partite", "Gewinne {n} Spiele"],
  m_niv: ["Consigue un jugador de nivel {n}", "Get a level {n} player", "Tenha um jogador de nível {n}", "Obtiens un joueur de niveau {n}", "Ottieni un giocatore di livello {n}", "Hol einen Spieler der Stufe {n}"],
  m_oro: ["Atrapa {n} balones dorados", "Catch {n} golden balls", "Pegue {n} bolas douradas", "Attrape {n} ballons dorés", "Prendi {n} palloni d’oro", "Fang {n} goldene Bälle"],
};

export function crear(api, raiz, X) {
  const L = X.L, fmt = (n) => X.fmt(n, L), t = (k, v) => X.tx(T, k, L, v);
  const au = X.crearAudio(api);
  const reducido = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();

  /* ───── estado guardado ───── */
  const S = api.datos("cantera");
  const nuevo = !S.v;
  if (nuevo) Object.assign(S, { v: 1, mon: 40, fl: 1, n: 0, ent: 0, fis: 0, cam: 0, asi: 0, d: 0, dm: 0, w: 0, mus: true, sid: 1,
    p: new Array(12).fill(null), b: new Array(C.BANCO).fill(null), best: 1, regT: 0, ptT: 30, st: { fus: 0, fich: 0, tap: 0, par: 0, gan: 0, oro: 0, obj: 0 }, mis: null, hint: 0, t: Date.now() });
  if (nuevo) S.v = 3;
  /* partidas de la versión 1 (10 etapas): se pasa a 5 ligas × 6 niveles sin bajar el nivel máximo de jugador */
  if (S.v === 1) {
    const MAPA = [0, 6, 9, 12, 15, 18, 21, 24, 27, 30], m = (x) => MAPA[Math.max(0, Math.min(9, x | 0))];
    S.d = m(S.d); S.dm = Math.max(S.d, m(S.dm)); S.w = 0; S.v = 2;
  }
  /* versión 3 (3-dic-2026): entrenador +4 % y fisio +6 % por nivel (antes +20 % y +25 %): cada nivel viejo = 5 y 4 nuevos, así no se pierde nada */
  if (S.v === 2) { S.ent = Math.round((S.ent || 0) * 5); S.fis = Math.round((S.fis || 0) * 4); S.v = 3; }
  S.p = S.p || new Array(12).fill(null); S.b = S.b || new Array(C.BANCO).fill(null); S.st = S.st || { fus: 0, fich: 0, tap: 0, par: 0, gan: 0, oro: 0, obj: 0 };

  /* ───── economía ───── */
  const huecos = () => 9 + S.cam;
  const inc = (q) => C.INC0 * Math.pow(C.G, q.L - 1) * (q.g ? 2 : 1);
  const mult = () => (1 + C.ENT * S.ent) * Math.pow(C.DIVM, S.d) * (R.boost > 0 ? 2 : 1);
  const porSeg = (sinBoost) => { let s = 0; for (let i = 0; i < huecos(); i++) if (S.p[i]) s += inc(S.p[i]); return s * (1 + C.ENT * S.ent) * Math.pow(C.DIVM, S.d) * (!sinBoost && R.boost > 0 ? 2 : 1); };
  /* ingresos por segundo sin entrenador ni balón dorado: de ahí cuelgan los precios de entrenador y fisio (siempre ≈ 10 s de ingresos) */
  const baseInc = () => porSeg(true) / (1 + C.ENT * S.ent);
  const precioFichar = () => C.PRICE0 * Math.pow(C.G, S.fl - 1) * Math.pow(C.PGROW, S.n);
  const fuerza = () => { let f = 0; for (let i = 0; i < huecos(); i++) { const q = S.p[i]; if (q) f += Math.pow(2, q.L) * (q.g ? 1.5 : 1); } return f; };
  const probGanar = () => { const f = fuerza(), r = rivalAct(S.d, S.w); return f * f / (f * f + r * r); };
  const MEJ = {
    ent: { precio: () => Math.max(C.ENT0 * Math.pow(1.1, S.ent), baseInc() * C.ENTT * (1 + S.ent / 100)) * pasado(S.ent, entMax(S.d)), lvl: () => S.ent, max: 999, ok: () => true },
    oje: { precio: () => C.OJ0 * Math.pow(C.OJG, S.fl), lvl: () => S.fl, max: 40, ok: () => S.fl < ojeMax(S.d) },
    fis: { precio: () => Math.max(C.FIS0 * Math.pow(1.1, S.fis), baseInc() * C.FIST * (1 + S.fis / 100)) * pasado(S.fis, fisMax(S.d)), lvl: () => S.fis, max: 999, ok: () => true },
    cam: { precio: () => C.CAM0 * Math.pow(C.CAMG, S.cam), lvl: () => S.cam, max: 3, ok: () => S.d >= C.NIV * (1 + S.cam), req: () => C.NIV * (1 + S.cam) },
    asi: { precio: () => C.ASI0 * Math.pow(C.ASIG, S.asi), lvl: () => S.asi, max: 4, ok: () => S.d >= C.NIV + 3, req: () => C.NIV + 3 },
  };

  /* ───── estado de la sesión ───── */
  const R = { boost: 0, combo: 0, comboT: 0, oroT: 25, oroB: null, asiT: 0, sh: 0, monVis: S.mon, hud: 0, partido: null, abierto: true, last: 0, raf: 0, toast: null, sheet: null, nPop: 0, tCoin: 0 };
  const parts = [], textos = [], monedas = [], aros = [];
  const fase = {};   // animaciones por jugador (id → {pop, hop, kick})

  /* ───── DOM ───── */
  raiz.innerHTML = "";
  const w = document.createElement("div"); w.className = "cn"; w.setAttribute("data-no-t", "");
  w.innerHTML =
    '<header class="cn-top">' +
      '<button type="button" class="cn-ic" data-cn="salir" aria-label="' + t("cerrar") + '">✕</button>' +
      '<div class="cn-mon" aria-live="off"><span class="cn-moneda" aria-hidden="true"></span><b data-cn-mon>0</b><small data-cn-ps></small></div>' +
      '<button type="button" class="cn-ic" data-cn="musica" aria-label="' + t("musica") + '" aria-pressed="true">♫</button>' +
    '</header>' +
    '<div class="cn-liga"><div class="cn-liga__info"><span class="cn-escudo" aria-hidden="true" data-cn-esc></span><div><small class="cn-liga__k" data-cn-lk></small><b data-cn-div></b></div></div>' +
      '<button type="button" class="cn-partido" data-cn="partido"><span class="cn-partido__bola" aria-hidden="true">⚽</span><b>' + t("partido") + '</b><em data-cn-pt></em><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16" data-cn-ring></circle></svg></button></div>' +
    '<div class="cn-zona"><canvas class="cn-cv" aria-label="Cantera"></canvas>' +
      '<button type="button" class="cn-regalo" data-cn="regalo" aria-label="🎁"><span aria-hidden="true">🎁</span><em data-cn-reg></em></button>' +
      '<button type="button" class="cn-aviso" data-cn="aviso" data-cn-aviso hidden><b aria-hidden="true">⚽</b><span><i>' + t("disp") + '</i><small>' + t("disp2") + '</small></span></button><div class="cn-boost" data-cn-boost hidden></div><p class="cn-pista" data-cn-hint hidden></p></div>' +
    '<footer class="cn-bot">' +
      '<button type="button" class="cn-lado" data-cn="mejoras"><span aria-hidden="true">🛠️</span>' + t("mejoras") + '<i class="cn-punto" data-cn-pm hidden></i></button>' +
      '<button type="button" class="cn-fichar" data-cn="fichar"><b>' + t("fichar") + '</b><span><em class="cn-niv" data-cn-fl></em><span class="cn-moneda cn-moneda--s" aria-hidden="true"></span><i data-cn-precio></i></span></button>' +
      '<button type="button" class="cn-lado" data-cn="objetivos"><span aria-hidden="true">🎯</span>' + t("objetivos") + '<i class="cn-punto" data-cn-po hidden></i></button>' +
    '</footer>' +
    '<div class="cn-hoja" data-cn-hoja hidden><div class="cn-hoja__caja"><header><h2 data-cn-ht></h2><button type="button" class="cn-ic" data-cn="hoja-x" aria-label="' + t("cerrar") + '">✕</button></header><div data-cn-hc></div></div></div>' +
    '<div class="cn-capa" data-cn-capa hidden></div><div class="cn-toast" data-cn-toast hidden></div>';
  raiz.appendChild(w);
  const $ = (s) => w.querySelector(s);
  const cv = $(".cn-cv"), g = cv.getContext("2d"), zona = $(".cn-zona");
  const el = { mon: $("[data-cn-mon]"), ps: $("[data-cn-ps]"), div: $("[data-cn-div]"), lk: $("[data-cn-lk]"), pt: $("[data-cn-pt]"), ring: $("[data-cn-ring]"), partido: $("[data-cn=partido]"),
    fichar: $("[data-cn=fichar]"), fl: $("[data-cn-fl]"), precio: $("[data-cn-precio]"), reg: $("[data-cn-reg]"), regalo: $("[data-cn=regalo]"), boost: $("[data-cn-boost]"), aviso: $("[data-cn-aviso]"), hint: $("[data-cn-hint]"),
    hoja: $("[data-cn-hoja]"), ht: $("[data-cn-ht]"), hc: $("[data-cn-hc]"), capa: $("[data-cn-capa]"), toast: $("[data-cn-toast]"), pm: $("[data-cn-pm]"), po: $("[data-cn-po]"), mus: $("[data-cn=musica]"), esc: $("[data-cn-esc]") };

  /* ───── medidas del lienzo ───── */
  const M = { W: 0, H: 0, dpr: 1, c: 80, bc: 60, px: 0, py: 0, bx: 0, by: 0, st: 50, rows: 3 };
  function medir() {
    const r = zona.getBoundingClientRect(); M.W = Math.max(200, r.width); M.H = Math.max(240, r.height);
    M.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.round(M.W * M.dpr); cv.height = Math.round(M.H * M.dpr);
    M.rows = Math.ceil(huecos() / 3);
    M.st = Math.max(34, Math.min(80, M.H * 0.09));
    const disp = M.H - M.st - 34 - 50, anch = Math.min(M.W - 20, 500);
    M.c = Math.min(anch / 3, disp / (M.rows + 2 * 0.74 + 0.1));
    M.bc = Math.min(M.c * 0.74, (M.W - 16) / 4);
    M.px = (M.W - 3 * M.c) / 2; M.py = M.st + 6;
    M.by = M.py + M.rows * M.c + 24; M.bx = (M.W - 4 * M.bc) / 2;
  }
  /* geometría de un hueco: "p3" (campo) o "b2" (banquillo) */
  function rect(k) {
    const i = +k.slice(1);
    if (k[0] === "p") return { x: M.px + (i % 3) * M.c, y: M.py + Math.floor(i / 3) * M.c, s: M.c };
    return { x: M.bx + (i % 4) * M.bc, y: M.by + Math.floor(i / 4) * M.bc, s: M.bc };
  }
  const get = (k) => (k[0] === "p" ? S.p : S.b)[+k.slice(1)];
  const put = (k, q) => { (k[0] === "p" ? S.p : S.b)[+k.slice(1)] = q; };
  function todasClaves() { const a = []; for (let i = 0; i < huecos(); i++) a.push("p" + i); for (let i = 0; i < C.BANCO; i++) a.push("b" + i); return a; }
  function hueco(x, y) {
    for (const k of todasClaves()) { const r = rect(k); if (x >= r.x && x < r.x + r.s && y >= r.y && y < r.y + r.s) return k; }
    return null;
  }
  function libre() { return todasClaves().find((k) => !get(k)) || null; }
  /* los fichajes van al banquillo; solo si está lleno, a un hueco libre del campo */
  function libreFichaje() { for (let i = 0; i < C.BANCO; i++) if (!S.b[i]) return "b" + i; return libre(); }
  /* papelera: vender un jugador por la mitad de lo que vale */
  const valor = (q) => C.PRICE0 * Math.pow(C.G, q.L - 1) * (q.g ? 2 : 1);
  const venta = (q) => Math.max(1, Math.floor(valor(q) / 2));
  /* debajo del banquillo, lejos del camino banquillo → campo (antes se vendía sin querer) */
  function papelera() { const r = Math.max(15, Math.min(21, M.bc * 0.27)); return { x: M.bx + 4 * M.bc - r - 2, y: M.by + 2 * M.bc + 10 + r, r: D.mov ? r * 1.3 : r }; }
  function sobrePapelera(x, y) { const b = papelera(); return Math.hypot(x - b.x, y - b.y) < b.r + 6; }
  function vender(k, confirmado) {
    const q = get(k); if (!q) return false;
    const v = venta(q);
    if (!confirmado && q.L >= 6) {
      el.capa.innerHTML = '<div class="cn-modal"><div class="cn-copa" aria-hidden="true">🗑️</div><h2>' + t("venderQ", { n: q.L }) + '</h2><p>' + t("venderTxt", { x: fmt(v) }) + '</p>' +
        '<div class="cn-fila"><button type="button" class="cn-bt cn-bt--gris" data-cn="capa-x">' + t("no") + '</button><button type="button" class="cn-bt cn-bt--rojo" data-cn-vende="' + k + '">' + t("vender") + '</button></div></div>';
      el.capa.hidden = false; return false;
    }
    put(k, null); S.mon += v; S.st.ven = (S.st.ven || 0) + 1;
    const b = papelera(); chispas(b.x, b.y, ["#ffd23a", "#fff", "#ff6b3b"], 18, 3); textoF(b.x - 20, b.y - 18, "+" + fmt(v), "#ffe066", 1);
    au.compra(); pintaHud(); guarda(); return true;
  }

  /* ───── acciones ───── */
  const nuevoJug = (L, gOro) => ({ L, g: gOro ? 1 : 0, id: S.sid++, sk: Math.floor(Math.random() * 1e6) });
  function fichar(gratis) {
    const k = libreFichaje();
    if (!k) { toast(t("sinSitio")); au.error(); return false; }
    const pr = precioFichar();
    if (!gratis) { if (S.mon < pr) { toast(t("sinDinero")); au.error(); shake(el.fichar); return false; } S.mon -= pr; S.n++; S.st.fich++; }
    const q = nuevoJug(gratis ? Math.max(1, S.fl + (Math.random() < 0.35 ? 1 : 0)) : S.fl);
    if (q.L > cap(S.d)) q.L = cap(S.d);
    put(k, q); fase[q.id] = { pop: 1 };
    const r = rect(k); chispas(r.x + r.s / 2, r.y + r.s / 2, ["#fff", "#ffe066", "#5ef1ff"], 14, r.s * 0.02);
    au.compra(); if (S.hint === 0) S.hint = 1;
    if (q.L > S.best) record(q.L);
    pintaHud(); guarda(); return true;
  }
  function fusionar(a, b, auto) {
    const A = get(a), B = get(b);
    const n = { L: B.L + 1, g: (A.g && B.g) || Math.random() < C.ORO_P ? 1 : 0, id: S.sid++, sk: B.sk };
    put(a, null); put(b, n); fase[n.id] = { pop: 1.2 };
    S.st.fus++;
    const r = rect(b), cx = r.x + r.s / 2, cy = r.y + r.s / 2;
    aros.push({ x: cx, y: cy, r: r.s * 0.2, t: 0, col: colorNivel(n.L) });
    confeti(cx, cy, 26 + Math.min(40, n.L * 2), r.s);
    textoF(cx, r.y + r.s * 0.15, "¡" + t("nv") + " " + n.L + "!", colorNivel(n.L), 1 + Math.min(0.6, n.L / 40));
    if (n.g) { textoF(cx, r.y + r.s * 0.35, "★ ORO ★", "#ffd23a", 1.1); chispas(cx, cy, ["#fff3a0", "#ffd23a", "#fff"], 30, r.s * 0.03); }
    au.fusion(n.L);
    if (!auto && S.hint === 2) S.hint = 3;
    if (n.L > S.best) record(n.L);
    pintaHud(); guarda();
  }
  function soltar(a, b) {
    if (!b || a === b) return false;
    const A = get(a), B = get(b);
    if (!A) return false;
    if (!B) { put(b, A); put(a, null); au.soltar(); if (S.hint === 1 && b[0] === "p") S.hint = 2; pintaHud(); guarda(); return true; }
    if (B.L === A.L) {
      if (A.L >= cap(S.d)) { toast(t("maxDiv")); au.error(); return false; }
      fusionar(a, b); return true;
    }
    put(a, B); put(b, A); au.soltar(); if (S.hint === 1 && b[0] === "p") S.hint = 2; pintaHud(); guarda(); return true;
  }
  function record(lv) {
    S.best = lv; R.sh = 0.45;
    const tier = TIER[Math.min(TIER.length - 1, Math.floor((lv - 1) / 5))][L];
    banner(t("record", { n: lv }), tier, colorNivel(lv));
    au.record();
  }
  function tocar(k) {
    const q = get(k); if (!q) return;
    const f = fase[q.id] || (fase[q.id] = {});
    const ahora = performance.now() / 1000;
    if (k[0] === "b") { f.hop = 1; au.pop(); return; }
    if (f.cd && ahora - f.cd < 0.18) return;
    f.cd = ahora; f.kick = 1;
    if (ahora - R.comboT < 0.7) R.combo = Math.min(10, R.combo + 1); else R.combo = 1;
    R.comboT = ahora;
    const cm = 1 + (R.combo - 1) * 0.15;
    const v = inc(q) * mult() * C.TAP * (1 + C.FIS * S.fis) * cm;
    S.mon += v; S.st.tap++;
    const r = rect(k);
    lanzaMoneda(r.x + r.s / 2, r.y + r.s * 0.3, v, true);
    au.toque(); if (R.combo >= 3) au.combo(R.combo);
    if (R.combo >= 3) textoF(r.x + r.s / 2, r.y - 4, t("combo") + " ×" + cm.toFixed(2).replace(/0$/, ""), "#ff5edb", 0.9);
    if (S.hint === 3 && S.st.tap >= 5) S.hint = 4;
  }
  function mejorar(id) {
    const m = MEJ[id]; if (!m) return false;
    if (m.lvl() >= m.max || !m.ok()) { au.error(); return false; }
    const pr = m.precio(); if (S.mon < pr) { au.error(); toast(t("sinDinero")); return false; }
    S.mon -= pr;
    if (id === "ent") S.ent++; else if (id === "oje") { S.fl++; S.n = 0; } else if (id === "fis") S.fis++; else if (id === "cam") { S.cam++; medir(); } else if (id === "asi") S.asi++;
    au.mejora(); chispas(M.W / 2, M.H - 10, ["#5ef1ff", "#fff", "#7dff8a"], 24, 3);
    pintaHud(); guarda(); if (R.sheet === "mejoras") hojaMejoras(); return true;
  }
  function asistente() {
    if (!S.asi) return;
    const ks = todasClaves().filter((k) => get(k) && get(k).L < cap(S.d));
    ks.sort((a, b) => (a[0] === "p" ? 0 : 1) - (b[0] === "p" ? 0 : 1));
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
      if (get(ks[i]).L === get(ks[j]).L) { fusionar(ks[j], ks[i], true); return; }
    }
  }

  /* ───── partidos y ascensos ───── */
  function jugarPartido(forzar) {
    if (R.partido) return null;
    if (!forzar && S.ptT > 0) { au.error(); return null; }
    if (!S.p.some((q, i) => q && i < huecos())) { toast(t("h1")); au.error(); return null; }
    S.ptT = 0;
    const p = probGanar(), gana = forzar === "gana" ? true : forzar === "pierde" ? false : Math.random() < p;
    let a = gana ? 1 + Math.floor(Math.random() * 3) : Math.floor(Math.random() * 2), b = gana ? Math.floor(Math.random() * a) : a + 1 + Math.floor(Math.random() * 2);
    const goles = []; for (let i = 0; i < a; i++) goles.push(0); for (let i = 0; i < b; i++) goles.push(1);
    goles.sort(() => Math.random() - 0.5);
    const ps = porSeg(true);
    const derbi = liga(S.d) >= 3 && S.st.par % 4 === 3;
    R.partido = { gana, a, b, goles, i: 0, tt: 0, derbi, premio: Math.max(20, ps * (gana ? 20 : 5)) * (derbi ? 3 : 1) };
    S.st.par++; if (gana) S.st.gan++;
    capaPartido(p);
    au.silbato();
    return R.partido;
  }
  function finPartido() {
    const P = R.partido; if (!P) return;
    S.mon += P.premio;
    let asc = false;
    if (P.gana) { S.w++; if (S.d < C.DIVS - 1 && S.w >= victorias(S.d)) asc = true; }
    R.partido = null; S.ptT = tPartido(); guarda(); pintaHud();
    if (asc) ascender(); else cerrarCapa();
  }
  function ascender() {
    S.d++; S.w = 0;
    let tk = false;
    if (S.d > S.dm) { S.dm = S.d; if (S.d % 3 === 0 || S.d >= C.DIVS - 1) { tk = true; try { api.tiki(); } catch (e) { /* sin tikitexto */ } } }
    medir(); guarda(); pintaHud();
    au.ascenso(); for (let i = 0; i < 4; i++) setTimeout(() => confeti(M.W * (0.2 + 0.2 * i), M.H * 0.3, 60, M.c), i * 220);
    const fin = S.d >= C.DIVS - 1, lg = LIGAS[liga(S.d)], nl = nuevaLiga(S.d);
    const extra = (tk ? '<p class="cn-tiki">⚡ ' + t("tiki") + '</p>' : '') + '<button type="button" class="cn-bt" data-cn="capa-x">' + t("seguir") + '</button></div>';
    if (fin) {
      el.capa.innerHTML = '<div class="cn-modal cn-modal--asc cn-modal--camp" style="--c:#ffd23a"><p class="cn-modal__kick">' + t("campeones") + '</p><div class="cn-trofeo" aria-hidden="true">🏆</div>' +
        '<h2>' + t("ganaste") + '</h2><p class="cn-fin">' + t("completado") + '</p>' + extra;
      for (let i = 0; i < 10; i++) setTimeout(() => fuegos(M.W * (0.15 + Math.random() * 0.7), M.H * (0.15 + Math.random() * 0.3)), 300 + i * 350);
    } else if (nl) {
      el.capa.innerHTML = '<div class="cn-modal cn-modal--asc cn-modal--liga" style="--c:' + lg.col + '"><p class="cn-modal__kick">' + t("nuevaLiga") + '</p><div class="cn-insignia" aria-hidden="true"><span>' + lg.ico + '</span></div>' +
        '<h2>' + lg.n[L] + '</h2><p class="cn-esp">✨ ' + t("esp" + liga(S.d)) + '</p><p>' + t("desbloq", { n: cap(S.d) }) + '</p>' + extra;
      for (let i = 0; i < 5; i++) setTimeout(() => fuegos(M.W * (0.2 + Math.random() * 0.6), M.H * 0.25), 250 + i * 300);
    } else {
      el.capa.innerHTML = '<div class="cn-modal cn-modal--asc" style="--c:' + lg.col + '"><p class="cn-modal__kick">' + t("subeNivel") + '</p><div class="cn-copa" aria-hidden="true">' + lg.ico + '</div>' +
        '<h2>' + lg.n[L] + ' · ' + t("nivel", { n: nivelLiga(S.d) }) + '</h2><p>' + t("desbloq", { n: cap(S.d) }) + '</p>' + extra;
    }
    el.capa.hidden = false; el.capa.querySelector("button").focus();
  }

  /* ───── objetivos ───── */
  const TIPOS_M = ["fus", "fich", "tap", "par", "niv", "oro"];
  function nuevaMision(c) {
    const tp = TIPOS_M[c % TIPOS_M.length];
    const n = tp === "fus" ? 5 + 3 * c : tp === "fich" ? 8 + 4 * c : tp === "tap" ? 40 + 15 * c : tp === "par" ? 1 + Math.floor(c / 3) : tp === "niv" ? Math.min(cap(S.d), S.best + 1) : 1 + Math.floor(c / 5);
    const base = tp === "niv" ? 0 : tp === "fus" ? S.st.fus : tp === "fich" ? S.st.fich : tp === "tap" ? S.st.tap : tp === "par" ? S.st.gan : S.st.oro;
    return { tp, n, base, c };
  }
  function progreso(m) {
    if (m.tp === "niv") return Math.min(m.n, S.best);
    const v = m.tp === "fus" ? S.st.fus : m.tp === "fich" ? S.st.fich : m.tp === "tap" ? S.st.tap : m.tp === "par" ? S.st.gan : S.st.oro;
    return Math.min(m.n, v - m.base);
  }
  function misiones() {
    if (!S.mis) { S.mis = []; for (let i = 0; i < 3; i++) S.mis.push(nuevaMision(S.st.obj + i)); S.mc = 3; }
    return S.mis;
  }
  const premioMision = (m) => Math.max(40, porSeg(true) * (60 + 10 * m.c));
  function reclamar(i) {
    const m = misiones()[i]; if (!m || progreso(m) < m.n) return false;
    const v = premioMision(m); S.mon += v; S.st.obj++;
    S.mis[i] = nuevaMision(S.mc++);
    au.mejora(); lanzaLluvia(v); pintaHud(); guarda(); if (R.sheet === "objetivos") hojaObjetivos(); return true;
  }

  /* ───── regalo y balón dorado ───── */
  function regalo() {
    if (S.regT > 0) { au.error(); return false; }
    if (!libreFichaje()) { toast(t("sinSitio")); au.error(); return false; }
    S.regT = tRegalo(S.d); fichar(true); toast(t("regaloOk"), "ok"); return true;
  }
  function lanzaOro() {
    const izq = Math.random() < 0.5, y0 = M.py + M.c * (0.4 + Math.random() * (M.rows - 0.8));
    R.oroB = { x: izq ? -30 : M.W + 30, y: y0, vx: (izq ? 1 : -1) * M.W / 6.5, t: 0, y0, ph: Math.random() * 6 };
  }
  function cogeOro() {
    const o = R.oroB; R.oroB = null; R.boost = Math.min(120, R.boost + 30); S.st.oro++;
    chispas(o.x, o.y, ["#fff3a0", "#ffd23a", "#ff9f1a", "#fff"], 50, 6); aros.push({ x: o.x, y: o.y, r: 10, t: 0, col: "#ffd23a" });
    toast(t("oro"), "oro"); au.destello(); textoF(o.x, o.y - 20, "×2", "#ffd23a", 1.6);
  }

  /* ───── efectos ───── */
  const PALETA = ["#ff3b6b", "#ff8a1f", "#ffd23a", "#38e07b", "#19d3ff", "#3b7bff", "#8f5bff", "#ff5edb", "#00e5b0", "#ff6b3b", "#b4ff3b", "#ffffff"];
  function colorNivel(L) { return PALETA[(L - 1) % PALETA.length]; }
  function confeti(x, y, n, s) {
    if (reducido) n = Math.min(n, 10);
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (60 + Math.random() * 220) * (s / 90 + 0.4);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, vida: 1.2 + Math.random() * 0.8, t: 0, col: PALETA[Math.floor(Math.random() * 10)], tam: 3 + Math.random() * 4, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, tipo: "c" }); }
  }
  function fuegos(x, y) {
    const cols = [["#ff3b6b", "#ffd23a"], ["#19d3ff", "#ffffff"], ["#8f5bff", "#ff5edb"], ["#38e07b", "#b4ff3b"], ["#ffd23a", "#ffffff"]][Math.floor(Math.random() * 5)];
    const n = reducido ? 12 : 46;
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, v = 90 + Math.random() * 70;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1 + Math.random() * 0.5, t: 0, col: cols[i % 2], tam: 2.4, tipo: "f" }); }
    au.fuego();
  }
  function chispas(x, y, cols, n, v) {
    if (reducido) n = Math.min(n, 8);
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = (40 + Math.random() * 160) * (v || 1) / 2;
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vida: 0.5 + Math.random() * 0.5, t: 0, col: cols[i % cols.length], tam: 2 + Math.random() * 2.5, tipo: "s" }); }
  }
  function textoF(x, y, s, col, esc) { textos.push({ x, y, s, col, esc: esc || 1, t: 0, vida: 1.1 }); }
  function lanzaMoneda(x, y, v, grande) {
    monedas.push({ x, y, vx: (Math.random() - 0.5) * 120, vy: -180 - Math.random() * 90, t: 0, v, x0: x, y0: y, grande });
    if (grande) textoF(x, y - 10, "+" + fmt(v), "#ffe066", 0.95);
  }
  function lanzaLluvia(v) { for (let i = 0; i < 16; i++) monedas.push({ x: M.W / 2 + (Math.random() - 0.5) * M.W * 0.6, y: M.H * 0.6, vx: (Math.random() - 0.5) * 200, vy: -260 - Math.random() * 200, t: 0, v: 0, grande: true }); textoF(M.W / 2, M.H * 0.5, "+" + fmt(v), "#ffe066", 1.6); }
  function shake(b) { b.classList.remove("cn-sacude"); void b.offsetWidth; b.classList.add("cn-sacude"); }
  let toastT = 0;
  function toast(s, tipo) {
    el.toast.textContent = s; el.toast.className = "cn-toast" + (tipo ? " cn-toast--" + tipo : ""); el.toast.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { el.toast.hidden = true; }, 2300);
  }
  function banner(a, b, col) {
    const d = document.createElement("div"); d.className = "cn-banner"; d.style.setProperty("--c", col);
    d.innerHTML = "<b></b><small></small>"; d.firstChild.textContent = a; d.lastChild.textContent = b;
    zona.appendChild(d); setTimeout(() => d.remove(), 2600);
  }

  /* ───── dibujo ───── */
  function rr(x, y, w2, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w2, y, x + w2, y + h, r); g.arcTo(x + w2, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w2, y, r); g.closePath(); }
  /* Cada liga tiene su escenario: campo de barrio, estadio pequeño, focos, derbis y la gran noche de Primera */
  const CIELO_L = [["#5cc8ff", "#c8f0ff"], ["#4aa3ff", "#ffd9a0"], ["#1b2766", "#4a3d9e"], ["#3a1a6e", "#ff6b9a"], ["#070824", "#2a1660"]];
  function fondo(ts) {
    const lg = liga(S.d), camp = S.d >= C.DIVS - 1, cs = CIELO_L[lg], H0 = M.st + 20;
    let gr = g.createLinearGradient(0, 0, 0, H0); gr.addColorStop(0, cs[0]); gr.addColorStop(1, cs[1]);
    g.fillStyle = gr; g.fillRect(0, 0, M.W, H0);
    if (lg >= 2) { g.fillStyle = "#fff"; for (let i = 0; i < 30; i++) { const x = (i * 97.3) % M.W, y = (i * 37.7) % (M.st * 0.45); g.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(ts / 700 + i)); g.fillRect(x, y, 1.5, 1.5); } g.globalAlpha = 1; }
    if (lg === 0) {
      /* barrio: árboles, valla de madera, unos pocos vecinos y pájaros */
      g.fillStyle = "#2f9e44"; for (let i = 0; i < 9; i++) { const x = (i + 0.3) * M.W / 8, r = M.st * (0.28 + (i % 3) * 0.05); g.beginPath(); g.arc(x, M.st * 0.62, r, 0, 6.283); g.fill(); }
      g.fillStyle = "#6b4a2b"; g.fillRect(0, M.st * 0.72, M.W, 4); g.fillRect(0, M.st * 0.86, M.W, 4);
      for (let x = 4; x < M.W; x += 16) g.fillRect(x, M.st * 0.66, 4, M.st * 0.34);
      for (let i = 0; i < 7; i++) { const x = (i * 131.7 + 40) % M.W, sal = Math.max(0, Math.sin(ts / 180 + i * 2)) * (R.partido ? 4 : 1.5);
        g.fillStyle = PALETA[(i * 3) % 10]; g.beginPath(); g.arc(x, M.st * 0.78 - sal, M.st * 0.07, 0, 6.283); g.fill(); g.fillStyle = PIEL[i % 5]; g.beginPath(); g.arc(x, M.st * 0.66 - sal, M.st * 0.05, 0, 6.283); g.fill(); }
      g.strokeStyle = "rgba(30,30,60,.7)"; g.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const x = ((ts / 40 + i * 140) % (M.W + 60)) - 30, y = M.st * (0.18 + i * 0.08) + Math.sin(ts / 300 + i) * 3, a = Math.sin(ts / 90 + i) * 3;
        g.beginPath(); g.moveTo(x - 5, y - a); g.lineTo(x, y); g.lineTo(x + 5, y - a); g.stroke(); }
    } else {
      /* gradas: más filas y más gente en cada liga */
      const filas = [0, 2, 3, 4, 5][lg], dens = [0, 0.4, 0.62, 0.78, 0.93][lg], fh = (M.st * 0.68) / filas;
      for (let f = 0; f < filas; f++) {
        const y = M.st * 0.3 + f * fh;
        g.fillStyle = f % 2 ? "rgba(20,20,60,.6)" : "rgba(34,30,88,.6)"; g.fillRect(0, y, M.W, fh);
        const n = Math.floor(M.W / 7.5);
        for (let i = 0; i < n; i++) {
          if (((i * 7919 + f * 131) % 100) / 100 > dens) continue;
          const x = (i + 0.5) * (M.W / n), sal = Math.max(0, Math.sin(ts / 170 + i * 1.7 + f)) * (R.partido || R.boost > 0 || camp ? 4 : 1.6);
          g.fillStyle = camp && (i + f) % 3 === 0 ? "#ffd23a" : PALETA[(i * 3 + f * 5) % 10]; g.beginPath(); g.arc(x, y + fh * 0.55 - sal, Math.max(1.5, fh * 0.24), 0, 6.283); g.fill();
        }
      }
      if (lg === 1) { /* banderines en lo alto de la grada */
        for (let i = 0; i < 12; i++) { const x = (i + 0.5) * M.W / 12, y = M.st * 0.3, o = Math.sin(ts / 260 + i) * 3;
          g.fillStyle = "#fff"; g.fillRect(x - 0.8, y - 14, 1.6, 14); g.fillStyle = PALETA[i % 10]; g.beginPath(); g.moveTo(x + 0.8, y - 14); g.lineTo(x + 11 + o, y - 10); g.lineTo(x + 0.8, y - 6); g.fill(); }
      }
      if (lg >= 3) { /* bufandas al viento */
        for (let i = 0; i < 9; i++) { const x = (i + 0.5) * M.W / 9, y = M.st * 0.42 + (i % 2) * M.st * 0.15, a = Math.sin(ts / 200 + i) * 0.5;
          g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = i % 2 ? "#ff3b6b" : "#ffffff"; g.fillRect(-12, -2.5, 24, 5); g.fillStyle = i % 2 ? "#ffffff" : "#3b7bff"; g.fillRect(-4, -2.5, 8, 5); g.restore(); }
      }
      if (lg >= 4 && !reducido) { /* flashes de cámaras */
        for (let i = 0; i < 4; i++) { const k = Math.floor(ts / 90) * 7 + i * 131; if (k % 11 < 2) { g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc((k * 53) % M.W, M.st * 0.35 + (k * 17) % (M.st * 0.55), 2.2, 0, 6.283); g.fill(); } }
      }
    }
    /* focos desde la Tercera */
    if (lg >= 2) for (const fx of [0.07, 0.93]) {
      const x = M.W * fx, y = M.st * 0.16;
      gr = g.createRadialGradient(x, y, 0, x, y, M.st * 1.7); gr.addColorStop(0, "rgba(255,255,220,.55)"); gr.addColorStop(1, "rgba(255,255,220,0)");
      g.fillStyle = gr; g.fillRect(x - M.st * 1.7, 0, M.st * 3.4, M.st * 2);
      g.fillStyle = "#fffbe0"; rr(x - 10, y - 4, 20, 8, 3); g.fill();
    }
    /* césped */
    const y0 = M.st, h = M.by - M.st - 8;
    gr = g.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, "#22b14c"); gr.addColorStop(1, "#159a3e");
    g.fillStyle = gr; g.fillRect(0, y0, M.W, h);
    const nf = 8; for (let i = 0; i < nf; i++) if (i % 2) { g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(0, y0 + i * h / nf, M.W, h / nf); }
    g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 2;
    g.strokeRect(10, y0 + 6, M.W - 20, h - 12);
    g.beginPath(); g.moveTo(10, y0 + h / 2); g.lineTo(M.W - 10, y0 + h / 2); g.stroke();
    g.beginPath(); g.arc(M.W / 2, y0 + h / 2, Math.min(M.W, h) * 0.14, 0, 6.283); g.stroke();
    /* banquillo */
    gr = g.createLinearGradient(0, M.by - 22, 0, M.H); gr.addColorStop(0, "#1b2a6b"); gr.addColorStop(1, "#0d1440");
    g.fillStyle = gr; g.fillRect(0, M.by - 22, M.W, M.H - M.by + 22);
    g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(0, M.by - 22, M.W, 3);
    g.fillStyle = "rgba(255,255,255,.75)"; g.font = "800 " + Math.round(11 + M.c * 0.03) + "px system-ui, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle";
    g.fillText(t("banquillo").toUpperCase() + "  ·  " + S.b.filter(Boolean).length + "/" + C.BANCO, M.bx + 4, M.by - 11);
  }
  function celda(k, hl) {
    const r = rect(k), m = r.s * 0.06;
    rr(r.x + m, r.y + m, r.s - 2 * m, r.s - 2 * m, r.s * 0.16);
    g.fillStyle = k[0] === "p" ? "rgba(255,255,255,.13)" : "rgba(255,255,255,.07)"; g.fill();
    g.lineWidth = hl ? 3 : 1.5; g.strokeStyle = hl || (k[0] === "p" ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.18)"); g.stroke();
  }
  const PIEL = ["#f6d1b1", "#e8b48a", "#c68a5d", "#8d5a3b", "#5c3a24"], PELO = ["#2b1a0e", "#5a3311", "#d9a441", "#111", "#b4421f", "#e8e3d6", "#1d2a6b"];
  /* Jugador: figura 2D tipo pegatina (contorno oscuro, colores planos, cabeza grande). 100 unidades de alto. */
  const TINTA = "#1d1b3a";
  function trazo(lw) { g.lineWidth = lw || 3; g.strokeStyle = TINTA; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); }
  function jugador(q, cx, cy, s, ts, opts) {
    const f = fase[q.id] || {}, ph = (q.sk % 628) / 100, o = opts || {};
    const pop = f.pop ? 1 + Math.sin(Math.min(1, 1 - f.pop) * Math.PI) * 0.22 : 1;
    const esc = s / 100 * pop * (o.arr ? 1.12 : 1);
    const bob = reducido ? 0 : Math.sin(ts / 280 + ph) * 1.6 - (f.hop || 0) * 12 - (f.kick || 0) * 5;
    const col = colorNivel(q.L), patron = Math.floor((q.L - 1) / 12) % 3, piel = PIEL[q.sk % 5], pelo = PELO[(q.sk >> 3) % 7], estilo = (q.sk >> 6) % 5;
    const osc = mezcla(col, "#000000", 0.28), cla = mezcla(col, "#ffffff", 0.35);
    g.save(); g.translate(cx, cy + 4 * esc); g.scale(esc, esc);
    /* aura (niveles altos y dorados) */
    if (q.L >= 16 || q.g) {
      const a = q.g ? "#ffd23a" : col, rad = 44 + Math.sin(ts / 300 + ph) * 3;
      const gr = g.createRadialGradient(0, 0, 18, 0, 0, rad); gr.addColorStop(0, hexA(a, 0)); gr.addColorStop(0.7, hexA(a, 0.35)); gr.addColorStop(1, hexA(a, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rad, 0, 6.283); g.fill();
    }
    /* sombra */
    g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(0, 41, 20, 5, 0, 0, 6.283); g.fill();
    g.translate(0, bob);
    /* piernas: medias del color de la camiseta y botas */
    const bota = q.L >= 12 ? "#ffcf2e" : "#22223a";
    for (const sx of [-1, 1]) {
      g.beginPath(); g.roundRect(sx * 8 - 5, 20, 10, 15, 4); g.fillStyle = col; g.fill(); trazo(2.5);
      g.beginPath(); g.roundRect(sx * 8 - 6.5 + sx * 1.5, 32, 13, 7, 3.5); g.fillStyle = bota; g.fill(); trazo(2.5);
    }
    /* pantalón */
    g.beginPath(); g.roundRect(-15, 11, 30, 12, 5); g.fillStyle = patron === 1 ? "#ffffff" : "#232a5c"; g.fill(); trazo();
    /* brazos (detrás del cuerpo) */
    for (const sx of [-1, 1]) {
      g.beginPath(); g.ellipse(sx * 19, 0, 6, 9, sx * 0.35, 0, 6.283); g.fillStyle = col; g.fill(); trazo(2.5);
      g.beginPath(); g.arc(sx * 21, 9, 4.2, 0, 6.283); g.fillStyle = piel; g.fill(); trazo(2.2);
    }
    /* camiseta */
    g.beginPath(); g.roundRect(-17, -12, 34, 28, 10); g.fillStyle = col; g.fill();
    g.save(); g.clip();
    if (patron === 1) { g.fillStyle = "rgba(255,255,255,.65)"; for (let x = -13; x <= 13; x += 9) g.fillRect(x - 2.2, -14, 4.4, 32); }
    if (patron === 2) { g.fillStyle = osc; g.fillRect(-18, -1, 36, 6); }
    g.fillStyle = cla; g.globalAlpha = 0.55; g.fillRect(-17, -12, 34, 5); g.globalAlpha = 1;
    g.restore();
    g.beginPath(); g.roundRect(-17, -12, 34, 28, 10); trazo(q.g ? 3.2 : 3); if (q.g) { g.strokeStyle = "#ffd23a"; g.lineWidth = 1.6; g.stroke(); }
    /* cuello en pico */
    g.beginPath(); g.moveTo(-6, -12); g.lineTo(0, -5); g.lineTo(6, -12); g.fillStyle = "#ffffff"; g.fill(); trazo(2);
    /* dorsal */
    g.font = "900 " + (q.L >= 10 ? 12 : 14) + "px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 3; g.strokeStyle = TINTA; g.strokeText(String(q.L), 0, 4.5); g.fillStyle = "#ffffff"; g.fillText(String(q.L), 0, 4.5);
    /* cabeza */
    g.beginPath(); g.arc(0, -30, 19, 0, 6.283); g.fillStyle = piel; g.fill(); trazo();
    /* orejas */
    for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * 18.5, -28, 4, 0, 6.283); g.fillStyle = piel; g.fill(); trazo(2.2); }
    g.beginPath(); g.arc(0, -30, 19, 0, 6.283); g.fillStyle = piel; g.fill(); trazo();
    /* pelo */
    g.fillStyle = pelo; g.beginPath();
    if (estilo === 0) { g.arc(0, -31, 19.5, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(0, -38, -19.4, -33); }
    else if (estilo === 1) { g.moveTo(-19, -31); for (let k = 0; k < 6; k++) { const x = -19 + k * 7.6; g.lineTo(x + 3.8, -53 + (k % 2) * 4); g.lineTo(x + 7.6, -40); } g.lineTo(19, -31); g.quadraticCurveTo(0, -40, -19, -31); }
    else if (estilo === 2) { g.arc(0, -36, 20, Math.PI * 0.9, Math.PI * 2.1); g.closePath(); }
    else if (estilo === 3) { g.arc(0, -31, 19.5, Math.PI, 0); g.lineTo(19.5, -24); g.lineTo(13, -26); g.quadraticCurveTo(0, -42, -13, -26); g.lineTo(-19.5, -24); g.closePath(); }
    else { g.arc(0, -32, 19.5, Math.PI * 1.12, Math.PI * 1.88); g.quadraticCurveTo(6, -36, -17, -40); }
    g.fill(); trazo(2.6);
    if (q.L >= 20) { g.beginPath(); g.roundRect(-19, -40, 38, 5, 2.5); g.fillStyle = "#ffffff"; g.fill(); trazo(2); g.fillStyle = "#ffd23a"; star(0, -37.5, 3.2); }
    /* cara */
    g.fillStyle = TINTA;
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 6.5, -27, 2.6, 3.4, 0, 0, 6.283); g.fill(); }
    g.fillStyle = "#ffffff"; for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * 6.5 + 0.9, -28.2, 0.95, 0, 6.283); g.fill(); }
    g.beginPath(); g.arc(0, -21.5, 4.2, 0.25, Math.PI - 0.25); g.lineWidth = 2.2; g.strokeStyle = TINTA; g.lineCap = "round"; g.stroke();
    g.fillStyle = "rgba(255,90,110,.35)"; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 11.5, -21.5, 3.2, 2, 0, 0, 6.283); g.fill(); }
    /* corona */
    if (q.L >= 30) { g.beginPath(); g.moveTo(-12, -47); g.lineTo(-12, -57); g.lineTo(-6, -51); g.lineTo(0, -60); g.lineTo(6, -51); g.lineTo(12, -57); g.lineTo(12, -47); g.closePath(); g.fillStyle = "#ffd23a"; g.fill(); trazo(2.2); }
    /* balón que bota en el pie */
    if (!o.sinBalon) {
      const bh = reducido ? 0 : Math.abs(Math.sin(ts / 330 + ph)) * 14 + (f.kick || 0) * 26;
      balon(17, 36 - bh, 5.6);
    }
    g.restore();
    /* insignia de nivel */
    if (!o.sinChapa) {
      const r = Math.max(8, s * 0.13), x = cx - s * 0.37, y = cy - s * 0.36;
      g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fillStyle = q.g ? "#ffd23a" : col; g.fill(); g.lineWidth = 2.5; g.strokeStyle = TINTA; g.stroke();
      g.fillStyle = q.g ? "#2b1b00" : contraste(col); g.font = "900 " + Math.round(r * 1.05) + "px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(q.L), x, y + 0.5);
    }
    if (q.g && !reducido) { g.fillStyle = "#fff"; for (let i = 0; i < 3; i++) { const a = ts / 500 + i * 2.1; g.globalAlpha = 0.5 + 0.5 * Math.sin(ts / 200 + i); star(cx + Math.cos(a) * s * 0.36, cy + Math.sin(a) * s * 0.3, 2.4); } g.globalAlpha = 1; }
  }
  function mezcla(a, b, k) { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16); const c = (s0) => Math.round(((x >> s0) & 255) * (1 - k) + ((y >> s0) & 255) * k); return "rgb(" + c(16) + "," + c(8) + "," + c(0) + ")"; }
  function balon(x, y, r) {
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
    g.strokeStyle = TINTA; g.lineWidth = 1.8; g.stroke();
    g.fillStyle = TINTA; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.5708; g.lineTo(x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42); } g.closePath(); g.fill();
  }
  function star(x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr2 = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath(); g.fill(); }
  function hexA(h, a) { const n = parseInt(h.slice(1), 16); return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; }
  function contraste(h) { const n = parseInt(h.slice(1), 16), l = (n >> 16 & 255) * 0.3 + (n >> 8 & 255) * 0.59 + (n & 255) * 0.11; return l > 150 ? "#14183a" : "#fff"; }
  function moneda(x, y, r) {
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); gr.addColorStop(0, "#fff6b0"); gr.addColorStop(0.5, "#ffd23a"); gr.addColorStop(1, "#d98a00");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
    g.strokeStyle = "#a86500"; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = "#a86500"; g.font = "900 " + Math.round(r * 1.1) + "px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("T", x, y + 0.5);
  }

  /* ───── arrastrar y tocar ───── */
  const D = { k: null, x: 0, y: 0, x0: 0, y0: 0, mov: false, id: -1 };
  function punto(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  cv.addEventListener("pointerdown", (e) => {
    au.despierta();
    const p = punto(e);
    if (R.oroB && Math.hypot(p.x - R.oroB.x, p.y - R.oroB.y) < Math.max(34, M.c * 0.35)) { cogeOro(); return; }
    const k = hueco(p.x, p.y);
    if (k && get(k)) { D.k = k; D.x = D.x0 = p.x; D.y = D.y0 = p.y; D.mov = false; D.id = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* sin captura */ } }
  });
  cv.addEventListener("pointermove", (e) => {
    if (!D.k || e.pointerId !== D.id) return;
    const p = punto(e); D.x = p.x; D.y = p.y;
    if (!D.mov && Math.hypot(p.x - D.x0, p.y - D.y0) > 9) { D.mov = true; au.coger(); }
  });
  const fin = (e) => {
    if (!D.k || e.pointerId !== D.id) return;
    const k = D.k; D.k = null;
    if (D.mov && sobrePapelera(D.x, D.y)) vender(k);
    else if (D.mov) soltar(k, hueco(D.x, D.y)); else tocar(k);
  };
  cv.addEventListener("pointerup", fin); cv.addEventListener("pointercancel", (e) => { if (e.pointerId === D.id) D.k = null; });

  /* ───── interfaz ───── */
  function pintaHud() {
    el.ps.textContent = "+" + fmt(porSeg()) + "/s";
    const lg = LIGAS[liga(S.d)], camp = S.d >= C.DIVS - 1;
    el.div.textContent = camp ? t("campeon") : lg.n[L];
    el.lk.textContent = camp ? "★ ★ ★" : t("nivel", { n: nivelLiga(S.d) }) + " · " + S.w + "/" + victorias(S.d) + " " + t("vic");
    el.esc.textContent = camp ? "🏆" : lg.ico; el.esc.style.setProperty("--c", lg.col);
    w.dataset.liga = camp ? "c" : String(liga(S.d));
    el.fl.textContent = t("nv") + " " + S.fl; el.precio.textContent = fmt(precioFichar());
    el.fichar.classList.toggle("cn-off", S.mon < precioFichar() || !libre());
    let pm = false; for (const id in MEJ) { const m = MEJ[id]; if (m.lvl() < m.max && m.ok() && S.mon >= m.precio()) pm = true; } el.pm.hidden = !pm;
    el.po.hidden = !misiones().some((m) => progreso(m) >= m.n);
    el.mus.setAttribute("aria-pressed", S.mus ? "true" : "false"); el.mus.classList.toggle("cn-ic--off", !S.mus);
    medirSiCambia();
  }
  let ultHuecos = huecos(); function medirSiCambia() { if (ultHuecos !== huecos()) { ultHuecos = huecos(); medir(); } }
  const num1 = (v) => (Math.round(v * 100) / 100).toLocaleString(api.locale || "es", { maximumFractionDigits: 2 });
  /* firma de lo que se ve en la hoja abierta: si cambia (por ejemplo, ya llegas al precio), se vuelve a pintar sola */
  function firmaHoja() {
    if (R.sheet === "mejoras") return Object.keys(MEJ).map((id) => { const m = MEJ[id]; return m.lvl() + (m.ok() ? "o" : "x") + (S.mon >= m.precio() ? "1" : "0"); }).join("|") + S.fl + S.d;
    if (R.sheet === "objetivos") return misiones().map((m) => m.tp + m.n + ":" + progreso(m)).join("|");
    return "";
  }
  let firmaAnt = "";
  function refrescaHoja() { if (!R.sheet) return; const f = firmaHoja(); if (f !== firmaAnt) { firmaAnt = f; if (R.sheet === "mejoras") hojaMejoras(); else hojaObjetivos(); } }
  function abreHoja(cual) { R.sheet = cual; el.hoja.hidden = false; firmaAnt = firmaHoja(); if (cual === "mejoras") hojaMejoras(); else hojaObjetivos(); }
  function cierraHoja() { R.sheet = null; el.hoja.hidden = true; }
  function hojaMejoras() {
    el.ht.textContent = t("mejoras");
    const ico = { ent: "📋", oje: "🔭", fis: "💆", cam: "🏟️", asi: "🤝" };
    let h = '<ul class="cn-lista">';
    for (const id of ["ent", "oje", "fis", "cam", "asi"]) {
      const m = MEJ[id], lv = m.lvl(), max = lv >= m.max, ok = m.ok(), pr = m.precio(), puede = !max && ok && S.mon >= pr;
      let d = t("up_" + id + "_d");
      const ah = id === "ent" ? "+" + Math.round(100 * C.ENT * S.ent) + " % → +" + Math.round(100 * C.ENT * (S.ent + 1)) + " %"
        : id === "oje" ? t("nv") + " " + S.fl + " → " + t("nv") + " " + (S.fl + 1)
        : id === "fis" ? "+" + Math.round(100 * C.FIS * S.fis) + " % → +" + Math.round(100 * C.FIS * (S.fis + 1)) + " %"
        : id === "cam" ? t("huecosN", { n: 9 + S.cam }) + " → " + t("huecosN", { n: 10 + S.cam })
        : (S.asi ? t("cada", { n: C.ASI[S.asi] }) : t("noTienes")) + " → " + t("cada", { n: C.ASI[Math.min(4, S.asi + 1)] });
      if (!max) d += '<em class="cn-ahora">' + t("ahora") + ": " + ah + "</em>";
      if (!ok && !max) d += '<em class="cn-bloq">🔒 ' + (id === "oje" ? t("ojeTope") : t("bloq", { n: etapa(m.req ? m.req() : C.NIV, L, t) })) + "</em>";
      h += '<li class="cn-item' + (puede ? " cn-item--ok" : "") + '"><span class="cn-item__ico" aria-hidden="true">' + ico[id] + '</span><span class="cn-item__txt"><b>' + t("up_" + id) +
        ' <small>' + (id === "oje" ? t("nv") + " " + lv : t("nivel", { n: lv })) + '</small></b><small class="cn-desc">' + d + '</small></span>' +
        '<button type="button" class="cn-comprar" data-cn-up="' + id + '"' + (puede ? "" : " disabled") + '>' + (max ? t("max") : '<span class="cn-moneda cn-moneda--s"></span>' + fmt(pr)) + '</button></li>';
    }
    el.hc.innerHTML = h + "</ul>";
  }
  function hojaObjetivos() {
    el.ht.textContent = t("objetivos");
    const ICO = { fus: "✨", fich: "✍️", tap: "👆", par: "⚽", niv: "⭐", oro: "🟡" };
    let h = '<ul class="cn-lista">';
    misiones().forEach((m, i) => {
      const p = progreso(m), ok = p >= m.n;
      h += '<li class="cn-item' + (ok ? " cn-item--ok" : "") + '"><span class="cn-item__ico" aria-hidden="true">' + ICO[m.tp] + '</span><span class="cn-item__txt"><b>' + t("m_" + m.tp, { n: m.n }) + '</b>' +
        '<span class="cn-barra"><i style="width:' + Math.round(p / m.n * 100) + '%"></i></span><small>' + p + ' / ' + m.n + ' · ' + t("premio") + ': ' + fmt(premioMision(m)) + '</small></span>' +
        '<button type="button" class="cn-comprar" data-cn-mis="' + i + '"' + (ok ? "" : " disabled") + '>' + t("reclamar") + '</button></li>';
    });
    el.hc.innerHTML = h + "</ul>";
  }
  /* ───── minijuego del partido: remates al ritmo (10 s) ─────
     El resultado (y los goles de cada equipo) se sortea ANTES, en jugarPartido, con la probabilidad de siempre: lo que toques no lo cambia.
     Tu ritmo solo decide cuándo y cómo se celebran los goles que ya estaban decididos. Todo el dibujo es propio (sin escudos ni marcas). */
  const MW = 320, MH = 230, MR = 17, PORT = { x0: 44, x1: 276, y0: 18, y1: 112 }, BOLA0 = { x: 160, y: 205 };
  function miniCrea(P) {
    const obj = []; let ult = null;
    for (let i = 0; i < 12; i++) {
      let x, y, k = 0;
      do { x = PORT.x0 + 30 + Math.random() * (PORT.x1 - PORT.x0 - 60); y = PORT.y0 + 26 + Math.random() * (PORT.y1 - PORT.y0 - 46); k++; } while (ult && Math.hypot(x - ult.x, y - ult.y) < 72 && k < 30);
      ult = { x, y }; obj.push({ t: 1.0 + i * 0.72, x, y, e: 0 });
    }
    const tot = P.goles.length, evt = [];
    for (let i = 0; i < tot; i++) evt.push({ t: 1.9 + i * (6.2 / Math.max(1, tot)), quien: P.goles[i], h: false, esp: false, tom: false });
    return { obj, evt, cmb: 0, max: 0, hits: 0, perf: 0, fal: 0, vuelos: [], ps: [], tx: [], ar: [], flash: 0, flashC: "#fff", rojo: 0, tem: 0, kx: 160, kdx: 160, kd: 0, pie: 0, cv: null, cx: null, cw: 0, tAnt: 0 };
  }
  function miniInicia(P) {
    if (!P) return;
    const cvm = el.capa.querySelector("[data-cn-mini]"); if (!cvm) return;
    const m = P.m = miniCrea(P); m.cv = cvm; m.cx = cvm.getContext("2d");
    cvm.addEventListener("pointerdown", (e) => { e.preventDefault(); miniToca(P, e); });
    miniDibuja(P);
  }
  function miniCierra(P) { if (P && P.m) { P.m.cv = null; P.m.cx = null; } }
  function miniTxt(m, x, y, s, col, esc, vida) { m.tx.push({ x, y, s, col, esc: esc || 1, t: 0, vida: vida || 0.9 }); }
  function miniChispas(m, x, y, cols, n, v) {
    if (reducido) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, sp = (0.4 + Math.random()) * (v || 120); m.ps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, t: 0, vida: 0.5 + Math.random() * 0.5, col: cols[i % cols.length], tam: 2 + Math.random() * 3 }); }
  }
  function miniToca(P, e) {
    const m = P.m; if (!m || !m.cv || P.fin || P.tt >= C.MINI) return;
    const r = m.cv.getBoundingClientRect(), x = (e.clientX - r.left) * MW / r.width, y = (e.clientY - r.top) * MH / r.height;
    let mejor = null, bd = 9;
    for (const o of m.obj) { if (o.e) continue; const dt = Math.abs(P.tt - o.t); if (dt < 0.3 && dt < bd && Math.hypot(x - o.x, y - o.y) < MR * 2.5) { mejor = o; bd = dt; } }
    m.pie = 1;
    if (!mejor) { au.coger(); miniChispas(m, x, y, ["#fff"], 4, 50); return; }
    const perf = bd < 0.11; mejor.e = 1; mejor.perf = perf;
    m.cmb++; m.max = Math.max(m.max, m.cmb); m.hits++; if (perf) m.perf++;
    au.remate(m.cmb - 1, perf); if (m.cmb % 5 === 0) { au.racha(m.cmb); miniTxt(m, MW / 2, 150, t("mRacha") + " ×" + m.cmb, "#ff5edb", 1.5, 1.1); m.flash = 0.35; m.flashC = "#ff5edb"; }
    let ev = null; for (const q of m.evt) if (q.quien === 0 && q.esp && !q.h && !q.tom) { ev = q; break; }
    if (ev) ev.tom = true;
    m.vuelos.push({ x0: BOLA0.x, y0: BOLA0.y, x1: mejor.x, y1: mejor.y, t: 0, d: 0.17, gol: ev });
    miniTxt(m, mejor.x, mejor.y - 26, perf ? t("mPerf") : t("mBien"), perf ? "#ffe27a" : "#7df3ff", perf ? 1.25 : 1, 0.7);
    m.ar.push({ x: mejor.x, y: mejor.y, t: 0, col: perf ? "#ffe27a" : "#7df3ff" });
  }
  function miniGol(P, ev, rebote, x, y) {
    const m = P.m; if (!m || ev.h) return; ev.h = true; P.i++;
    const sp = el.capa.querySelector("[data-g" + ev.quien + "]");
    if (sp) { sp.textContent = String(+sp.textContent + 1); sp.classList.remove("cn-pum"); void sp.offsetWidth; sp.classList.add("cn-pum"); }
    if (ev.quien === 0) {
      au.golazo(); m.flash = 0.9; m.flashC = "#ffe27a"; m.tem = reducido ? 0 : 0.5;
      miniTxt(m, MW / 2, 150, rebote ? t("mRebote") : t("mGol"), "#ffe27a", rebote ? 1.3 : 2, 1.3);
      const xx = x == null ? PORT.x0 + 60 + Math.random() * (PORT.x1 - PORT.x0 - 120) : x;
      m.kdx = xx < 160 ? PORT.x1 - 50 : PORT.x0 + 50; m.kd = 1;
      miniChispas(m, xx, y == null ? 70 : y, ["#ffe27a", "#fff", "#7dff8a", "#ff5edb", "#7df3ff"], 46, 190);
    } else {
      au.abucheo(); m.rojo = 0.8; m.tem = reducido ? 0 : 0.35;
      miniTxt(m, MW / 2, 150, t("mRival"), "#ff6b8b", 1.25, 1.2);
    }
  }
  function miniPaso(P, dt) {
    const m = P.m; if (!m) return;
    const tt = P.tt;
    for (const o of m.obj) if (!o.e && tt > o.t + 0.3) { o.e = -1; if (m.cmb > 0 || tt < C.MINI) { au.falla(); miniTxt(m, o.x, o.y - 22, t("mFallo"), "#ff9aa8", 0.9, 0.55); } m.cmb = 0; m.fal++; }
    for (const ev of m.evt) {
      if (ev.h) continue;
      if (ev.quien === 1 && tt >= ev.t) miniGol(P, ev, false);
      else if (ev.quien === 0 && tt >= ev.t) { ev.esp = true; if (!ev.tom && tt >= ev.t + 1.3) miniGol(P, ev, true); }
    }
    for (let i = m.vuelos.length - 1; i >= 0; i--) {
      const v = m.vuelos[i]; v.t += dt;
      if (v.t >= v.d) { m.vuelos.splice(i, 1); miniChispas(m, v.x1, v.y1, ["#fff", "#7df3ff", "#ffe27a"], 12, 110); if (v.gol) miniGol(P, v.gol, false, v.x1, v.y1); }
    }
    if (tt >= C.MINI && !P.cierre) { P.cierre = true; for (const ev of m.evt) if (!ev.h) miniGol(P, ev, ev.quien === 0); au.pita(); }
    m.flash = Math.max(0, m.flash - dt * 1.6); m.rojo = Math.max(0, m.rojo - dt * 1.4); m.tem = Math.max(0, m.tem - dt); m.pie = Math.max(0, m.pie - dt * 5); m.kd = Math.max(0, m.kd - dt * 0.7);
    for (let i = m.ps.length - 1; i >= 0; i--) { const q = m.ps[i]; q.t += dt; if (q.t > q.vida) { m.ps.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 360 * dt; }
    for (let i = m.tx.length - 1; i >= 0; i--) { const q = m.tx[i]; q.t += dt; q.y -= 22 * dt; if (q.t > q.vida) m.tx.splice(i, 1); }
    for (let i = m.ar.length - 1; i >= 0; i--) { m.ar[i].t += dt; if (m.ar[i].t > 0.4) m.ar.splice(i, 1); }
    if (m.ps.length > 220) m.ps.splice(0, m.ps.length - 220);
  }
  function miniDibuja(P) {
    const m = P.m; if (!m || !m.cv || !m.cx) return;
    const cw = m.cv.clientWidth || 300, dpr = Math.min(window.devicePixelRatio || 1, 2.5), px = Math.round(cw * dpr);
    if (m.cv.width !== px) { m.cv.width = px; m.cv.height = Math.round(px * MH / MW); }
    const x = m.cx, k = m.cv.width / MW, tt = P.tt;
    x.setTransform(k, 0, 0, k, 0, 0);
    if (m.tem > 0) x.translate((Math.random() - 0.5) * m.tem * 9, (Math.random() - 0.5) * m.tem * 9);
    /* césped con franjas y área */
    const gr = x.createLinearGradient(0, 0, 0, MH); gr.addColorStop(0, "#157a3a"); gr.addColorStop(1, "#22b14c"); x.fillStyle = gr; x.fillRect(-10, -10, MW + 20, MH + 20);
    x.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 8; i++) if (i % 2) x.fillRect(-10, i * 30, MW + 20, 30);
    x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2; x.strokeRect(PORT.x0 - 14, 8, PORT.x1 - PORT.x0 + 28, 118);
    x.beginPath(); x.arc(160, 218, 54, Math.PI * 1.15, Math.PI * 1.85); x.stroke();
    /* portería: red, palos y larguero */
    x.fillStyle = "rgba(10,20,40,.55)"; x.fillRect(PORT.x0, PORT.y0, PORT.x1 - PORT.x0, PORT.y1 - PORT.y0);
    x.strokeStyle = "rgba(255,255,255,.2)"; x.lineWidth = 1; x.beginPath();
    for (let i = PORT.x0; i <= PORT.x1; i += 14) { x.moveTo(i, PORT.y0); x.lineTo(i, PORT.y1); }
    for (let j = PORT.y0; j <= PORT.y1; j += 14) { x.moveTo(PORT.x0, j); x.lineTo(PORT.x1, j); }
    x.stroke();
    /* portero (pegatina) */
    const kb = 160 + Math.sin(tt * 1.7) * 38; m.kx += ((m.kd > 0 ? m.kdx : kb) - m.kx) * 0.12;
    const kx = m.kx, ky = PORT.y1 - 20, ang = m.kd > 0 ? (m.kdx < 160 ? -0.9 : 0.9) * Math.min(1, m.kd * 1.6) : 0;
    x.save(); x.translate(kx, ky); x.rotate(ang);
    x.fillStyle = "#ff8a1f"; x.strokeStyle = TINTA; x.lineWidth = 2; x.beginPath(); x.roundRect(-9, -10, 18, 24, 5); x.fill(); x.stroke();
    x.fillStyle = "#ffd9b0"; x.beginPath(); x.arc(0, -17, 8, 0, 6.283); x.fill(); x.stroke();
    x.strokeStyle = "#ff8a1f"; x.lineWidth = 5; x.lineCap = "round"; x.beginPath(); x.moveTo(-9, -6); x.lineTo(-19, m.kd > 0 ? -16 : 2); x.moveTo(9, -6); x.lineTo(19, m.kd > 0 ? -16 : 2); x.stroke();
    x.restore();
    x.fillStyle = "#fff"; x.fillRect(PORT.x0 - 3, PORT.y0 - 3, 5, PORT.y1 - PORT.y0 + 3); x.fillRect(PORT.x1 - 2, PORT.y0 - 3, 5, PORT.y1 - PORT.y0 + 3); x.fillRect(PORT.x0 - 3, PORT.y0 - 4, PORT.x1 - PORT.x0 + 6, 5);
    /* objetivos: el círculo exterior se cierra sobre el interior; hay que tocar cuando coinciden */
    for (const o of m.obj) {
      if (o.e) continue;
      const falta = o.t - tt; if (falta > 1.05) continue;
      const a = Math.min(1, (1.05 - falta) * 4), cerca = Math.abs(falta) < 0.11, r = MR * (1 + 1.7 * Math.max(0, falta));
      x.globalAlpha = a;
      x.fillStyle = cerca ? "rgba(255,226,122,.55)" : "rgba(125,243,255,.28)"; x.beginPath(); x.arc(o.x, o.y, MR, 0, 6.283); x.fill();
      x.lineWidth = 3; x.strokeStyle = cerca ? "#ffe27a" : "#7df3ff"; x.beginPath(); x.arc(o.x, o.y, MR, 0, 6.283); x.stroke();
      x.lineWidth = 4; x.strokeStyle = cerca ? "#fff" : "rgba(255,255,255,.9)"; x.beginPath(); x.arc(o.x, o.y, Math.max(MR * 0.95, r), 0, 6.283); x.stroke();
      if (cerca) { x.shadowColor = "#ffe27a"; x.shadowBlur = 16; x.beginPath(); x.arc(o.x, o.y, MR + 3, 0, 6.283); x.stroke(); x.shadowBlur = 0; }
      x.globalAlpha = 1;
    }
    for (const a of m.ar) { x.globalAlpha = 1 - a.t / 0.4; x.strokeStyle = a.col; x.lineWidth = 3; x.beginPath(); x.arc(a.x, a.y, MR + a.t * 90, 0, 6.283); x.stroke(); x.globalAlpha = 1; }
    /* delantero y balón */
    const pc = PALETA[S.d % PALETA.length], kick = m.pie > 0 ? m.pie : 0;
    x.save(); x.translate(122, 196);
    x.fillStyle = pc; x.strokeStyle = TINTA; x.lineWidth = 2; x.beginPath(); x.roundRect(-9, -12, 18, 24, 5); x.fill(); x.stroke();
    x.fillStyle = "#ffd9b0"; x.beginPath(); x.arc(0, -19, 8, 0, 6.283); x.fill(); x.stroke();
    x.strokeStyle = TINTA; x.lineWidth = 5; x.lineCap = "round"; x.beginPath(); x.moveTo(-4, 12); x.lineTo(-6, 26); x.moveTo(4, 12); x.lineTo(4 + kick * 20, 26 - kick * 6); x.stroke();
    x.restore();
    for (const v of m.vuelos) {
      const u = v.t / v.d, bx = v.x0 + (v.x1 - v.x0) * u, by = v.y0 + (v.y1 - v.y0) * u - Math.sin(u * Math.PI) * 26, rr = 9 - 3.5 * u;
      x.fillStyle = "rgba(255,255,255,.3)"; x.beginPath(); x.arc(bx - (v.x1 - v.x0) * 0.04, by - (v.y1 - v.y0) * 0.04, rr + 2, 0, 6.283); x.fill();
      x.fillStyle = "#fff"; x.strokeStyle = TINTA; x.lineWidth = 2; x.beginPath(); x.arc(bx, by, rr, 0, 6.283); x.fill(); x.stroke();
    }
    if (!m.vuelos.length) { x.fillStyle = "#fff"; x.strokeStyle = TINTA; x.lineWidth = 2; x.beginPath(); x.arc(BOLA0.x - 10 + (kick ? 8 : 0), BOLA0.y, 9, 0, 6.283); x.fill(); x.stroke(); x.fillStyle = TINTA; x.beginPath(); x.arc(BOLA0.x - 10 + (kick ? 8 : 0), BOLA0.y, 3.2, 0, 6.283); x.fill(); }
    /* partículas y textos */
    for (const q of m.ps) { x.globalAlpha = Math.max(0, 1 - q.t / q.vida); x.fillStyle = q.col; x.fillRect(q.x - q.tam / 2, q.y - q.tam / 2, q.tam, q.tam); }
    x.globalAlpha = 1; x.textAlign = "center"; x.lineJoin = "round";
    for (const q of m.tx) { const a = Math.min(1, (q.vida - q.t) * 3), pop = 1 + Math.max(0, 0.35 - q.t) * 1.4; x.globalAlpha = Math.max(0, a); x.font = "900 " + Math.round(17 * q.esc * pop) + "px system-ui,sans-serif"; x.lineWidth = 4; x.strokeStyle = "rgba(20,10,60,.85)"; x.strokeText(q.s, q.x, q.y); x.fillStyle = q.col; x.fillText(q.s, q.x, q.y); }
    x.globalAlpha = 1;
    /* racha y reloj */
    if (m.cmb >= 2) { x.textAlign = "left"; x.font = "900 " + (13 + Math.min(8, m.cmb)) + "px system-ui,sans-serif"; x.lineWidth = 3; x.strokeStyle = "rgba(20,10,60,.85)"; const sx = "×" + m.cmb; x.strokeText(sx, 8, 143); x.fillStyle = m.cmb >= 5 ? "#ff5edb" : "#ffe27a"; x.fillText(sx, 8, 143); }
    const fr = Math.max(0, 1 - tt / C.MINI);
    x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(0, MH - 7, MW, 7); x.fillStyle = fr > 0.3 ? "#7dff8a" : "#ff6b3b"; x.fillRect(0, MH - 7, MW * fr, 7);
    x.textAlign = "right"; x.font = "900 13px system-ui,sans-serif"; x.fillStyle = "#fff"; x.fillText(Math.ceil(Math.max(0, C.MINI - tt)) + " s", MW - 8, 143);
    if (tt < 2.3) { x.globalAlpha = Math.min(1, (2.3 - tt) * 2); x.textAlign = "center"; x.font = "800 13px system-ui,sans-serif"; x.lineWidth = 4; x.strokeStyle = "rgba(20,10,60,.9)"; x.strokeText(t("mini"), MW / 2, 172); x.fillStyle = "#fff"; x.fillText(t("mini"), MW / 2, 172); x.globalAlpha = 1; }
    if (m.flash > 0) { x.globalAlpha = m.flash * 0.45; x.fillStyle = m.flashC; x.fillRect(-10, -10, MW + 20, MH + 20); x.globalAlpha = 1; }
    if (m.rojo > 0) { x.globalAlpha = m.rojo * 0.4; x.fillStyle = "#ff1744"; x.fillRect(-10, -10, MW + 20, MH + 20); x.globalAlpha = 1; }
  }
  function capaPartido(p) {
    const r = R.partido && R.partido.derbi ? DERBI : RIVALES[Math.min(S.d, RIVALES.length - 1)];
    el.capa.innerHTML = '<div class="cn-modal cn-modal--par"><div class="cn-marcador"><span class="cn-eq cn-eq--yo"><i style="--c:' + PALETA[S.d % PALETA.length] + '">' + (S.d + 1) + '</i>Cantera</span>' +
      '<b class="cn-goles"><span data-g0>0</span>–<span data-g1>0</span></b><span class="cn-eq"><i style="--c:#ff3b6b">R</i>' + r + '</span></div>' +
      '<canvas class="cn-mini" data-cn-mini aria-label="' + t("mini") + '"></canvas>' +
      '' + (R.partido && R.partido.derbi ? '<p class="cn-derbi">' + t("derbi") + '</p>' : '') + '<p class="cn-prob">' + t("prob") + ': <b>' + Math.round(p * 100) + ' %</b> · ' + t("fuerza") + ' ' + fmt(fuerza()) + ' vs ' + fmt(rivalAct(S.d, S.w)) + '</p>' +
      '<p class="cn-res" data-res></p><button type="button" class="cn-bt" data-cn="capa-x" hidden>' + t("seguir") + '</button></div>';
    el.capa.hidden = false;
    miniInicia(R.partido);
  }
  function cerrarCapa() { el.capa.hidden = true; el.capa.innerHTML = ""; }
  function offlineInicio() {
    const seg = (Date.now() - (S.t || Date.now())) / 1000;
    if (nuevo || seg < 60) return;
    const o = X.offline(porSeg(true), seg, 3);
    if (o.valor < 1) return;
    el.capa.innerHTML = '<div class="cn-modal"><div class="cn-copa" aria-hidden="true">💤</div><h2>' + t("offTit") + '</h2><p>' + t("offTxt") + '</p><p class="cn-gran"><span class="cn-moneda"></span>' + fmt(o.valor) + '</p>' +
      '<button type="button" class="cn-bt" data-cn="cobrar">' + t("cobrar") + '</button></div>';
    el.capa.hidden = false; R.offline = o.valor;
  }
  w.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cn],[data-cn-up],[data-cn-mis],[data-cn-vende]"); if (!b) { if (e.target === el.hoja) cierraHoja(); return; }
    au.despierta();
    if (b.dataset.cnUp) { mejorar(b.dataset.cnUp); return; }
    if (b.dataset.cnMis) { reclamar(+b.dataset.cnMis); return; }
    if (b.dataset.cnVende) { cerrarCapa(); vender(b.dataset.cnVende, true); return; }
    const a = b.dataset.cn;
    if (a === "salir") cerrar();
    else if (a === "fichar") fichar();
    else if (a === "mejoras") abreHoja("mejoras");
    else if (a === "objetivos") abreHoja("objetivos");
    else if (a === "hoja-x") cierraHoja();
    else if (a === "partido" || a === "aviso") jugarPartido();
    else if (a === "regalo") regalo();
    else if (a === "capa-x") { if (R.partido) finPartido(); else cerrarCapa(); }
    else if (a === "cobrar") { S.mon += R.offline || 0; lanzaLluvia(R.offline || 0); R.offline = 0; cerrarCapa(); au.mejora(); guarda(); }
    else if (a === "musica") { S.mus = !S.mus; au.musica(S.mus); pintaHud(); guarda(); }
  });
  function tecla(e) {
    if (e.key === "Escape") { e.preventDefault(); if (!el.capa.hidden) { if (R.partido) finPartido(); else cerrarCapa(); } else if (R.sheet) cierraHoja(); else cerrar(); }
    else if ((e.key === " " || e.key === "f") && !R.sheet && el.capa.hidden) { e.preventDefault(); fichar(); }
  }
  document.addEventListener("keydown", tecla);

  /* ───── bucle ───── */
  let saveT = 0, prodT = 0;
  function paso(dt, ts) {
    /* producción: cada jugador del campo suelta una moneda cada PERIODO s */
    const mm = mult();
    prodT += dt;
    for (let i = 0; i < huecos(); i++) {
      const q = S.p[i]; if (!q) continue;
      const f = fase[q.id] || (fase[q.id] = {});
      f.pt = (f.pt === undefined ? Math.random() * C.PERIODO : f.pt) + dt;
      if (f.pt >= C.PERIODO) { f.pt -= C.PERIODO; const v = inc(q) * mm * C.PERIODO; S.mon += v; f.kick = 1; const r = rect("p" + i); lanzaMoneda(r.x + r.s / 2, r.y + r.s * 0.45, v, false); }
    }
    for (const id in fase) { const f = fase[id]; if (f.pop) f.pop = Math.max(0, f.pop - dt * 3); if (f.hop) f.hop = Math.max(0, f.hop - dt * 4); if (f.kick) f.kick = Math.max(0, f.kick - dt * 3); }
    if (S.ptT > 0) S.ptT = Math.max(0, S.ptT - dt);
    if (S.regT > 0) S.regT = Math.max(0, S.regT - dt);
    if (R.boost > 0) R.boost = Math.max(0, R.boost - dt);
    if (R.sh > 0) R.sh = Math.max(0, R.sh - dt);
    /* balón dorado */
    if (!R.oroB) { R.oroT -= dt; if (R.oroT <= 0) { R.oroT = (45 + Math.random() * 45) * (liga(S.d) >= 4 ? 0.5 : 1); lanzaOro(); } }
    else { const o = R.oroB; o.t += dt; o.x += o.vx * dt; o.y = o.y0 + Math.sin(o.t * 3 + o.ph) * M.c * 0.35; if (o.x < -60 || o.x > M.W + 60) R.oroB = null; }
    /* Primera: fuegos artificiales sobre la grada; campeón: confeti dorado */
    if (liga(S.d) >= 4 && !reducido) { R.fgT = (R.fgT || 3) - dt; if (R.fgT <= 0) { R.fgT = 2.5 + Math.random() * 3; fuegos(M.W * (0.1 + Math.random() * 0.8), M.st * (0.2 + Math.random() * 0.4)); } }
    if (S.d >= C.DIVS - 1 && !reducido && Math.random() < dt * 6) parts.push({ x: Math.random() * M.W, y: -6, vx: (Math.random() - 0.5) * 30, vy: 40, vida: 4, t: 0, col: Math.random() < 0.6 ? "#ffd23a" : "#fff3a0", tam: 4, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 8, tipo: "c" });
    /* asistente */
    if (S.asi) { R.asiT += dt; if (R.asiT >= C.ASI[S.asi]) { R.asiT = 0; asistente(); } }
    /* partido en curso: minijuego de remates de 10 s (el resultado ya está sorteado) */
    const P = R.partido;
    if (P) {
      P.tt += dt;
      miniPaso(P, dt);
      if (P.tt >= C.MINI + 0.7 && !P.fin) {
        P.fin = true; miniCierra(P); const res = el.capa.querySelector("[data-res]"), bt = el.capa.querySelector("[data-cn=capa-x]");
        const n = P.m ? P.m.obj.length : 12, est = P.m ? Math.round(3 * P.m.hits / n) : 0;
        if (res) { res.innerHTML = (P.gana ? "<b class='cn-v'>" + t("gana") + "</b>" : "<b class='cn-d'>" + t("pierde") + "</b>") + "<span>" + t("premio") + ": <span class='cn-moneda cn-moneda--s'></span>" + fmt(P.premio) + "</span>" +
          (P.gana && S.d < C.DIVS - 1 ? "<span class='cn-subir'>🏆 " + Math.min(victorias(S.d), S.w + 1) + "/" + victorias(S.d) + " " + t("vic") + "</span>" : "") +
          "<span class='cn-rit'>" + t("mRitmo") + " " + "★".repeat(est) + "☆".repeat(3 - est) + "</span>"; }
        if (bt) { bt.hidden = false; bt.focus(); }
        if (P.gana) { au.ovacion(1.2); confeti(M.W / 2, M.H * 0.3, 50, M.c); }
      }
    }
    /* partículas */
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.vida) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.tipo === "c" ? 420 : p.tipo === "f" ? 50 : 120) * dt; if (p.tipo === "f") { p.vx *= 0.97; p.vy *= 0.97; } p.vx *= 0.99; if (p.rot !== undefined) p.rot += p.vr * dt; }
    for (let i = textos.length - 1; i >= 0; i--) { const q = textos[i]; q.t += dt; q.y -= 32 * dt; if (q.t > q.vida) textos.splice(i, 1); }
    for (let i = aros.length - 1; i >= 0; i--) { const a = aros[i]; a.t += dt; a.r += 260 * dt; if (a.t > 0.55) aros.splice(i, 1); }
    for (let i = monedas.length - 1; i >= 0; i--) {
      const m = monedas[i]; m.t += dt;
      if (m.t < 0.35) { m.x += m.vx * dt; m.y += m.vy * dt; m.vy += 700 * dt; }
      else { const k = Math.min(1, dt * 7); m.x += (M.W / 2 - m.x) * k; m.y += (-16 - m.y) * k; }
      if (m.t > 0.35 && m.y < 4) { monedas.splice(i, 1); R.hud = 1; if (performance.now() - R.tCoin > 70) { R.tCoin = performance.now(); au.moneda(R.nPop++); } }
      else if (m.t > 2) monedas.splice(i, 1);
    }
    if (monedas.length > 70) monedas.splice(0, monedas.length - 70);
    if (parts.length > 500) parts.splice(0, parts.length - 500);
    saveT += dt; if (saveT > 5) { saveT = 0; guarda(); }
  }
  function dibuja(ts) {
    g.setTransform(M.dpr, 0, 0, M.dpr, 0, 0);
    g.clearRect(0, 0, M.W, M.H);
    if (R.sh > 0 && !reducido) g.translate((Math.random() - 0.5) * R.sh * 10, (Math.random() - 0.5) * R.sh * 10);
    fondo(ts);
    const objetivo = D.k && D.mov ? hueco(D.x, D.y) : null, A = D.k ? get(D.k) : null;
    for (const k of todasClaves()) {
      let hl = null;
      if (objetivo === k && A && k !== D.k) { const B = get(k); hl = !B ? "#5ef1ff" : B.L === A.L ? (A.L >= cap(S.d) ? "#ff3b6b" : "#7dff8a") : "#ffd23a"; }
      else if (D.k && D.mov && A && get(k) && get(k).L === A.L && k !== D.k) hl = "rgba(125,255,138,.65)";
      celda(k, hl);
      const q = get(k);
      if (q && !(D.mov && k === D.k)) { const r = rect(k); jugador(q, r.x + r.s / 2, r.y + r.s / 2, r.s * 0.92, ts, { sinBalon: k[0] === "b" }); }
      else if (!q && k[0] === "p" && S.hint === 0) { const r = rect(k); g.fillStyle = "rgba(255,255,255,.35)"; g.font = "800 " + Math.round(r.s * 0.3) + "px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("+", r.x + r.s / 2, r.y + r.s / 2); }
    }
    /* papelera (vender por la mitad) */
    { const pb = papelera(), en = D.k && D.mov && sobrePapelera(D.x, D.y);
      g.save(); g.translate(pb.x, pb.y);
      g.fillStyle = en ? "#ff3b6b" : D.k && D.mov ? "rgba(255,59,107,.55)" : "rgba(255,255,255,.14)"; g.beginPath(); g.arc(0, 0, pb.r, 0, 6.283); g.fill();
      g.lineWidth = 2; g.strokeStyle = en ? "#fff" : "rgba(255,255,255,.35)"; g.stroke();
      const u = pb.r / 20; g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineWidth = 1.6 * u;
      g.fillRect(-8 * u, -9 * u, 16 * u, 3 * u); g.fillRect(-3 * u, -12 * u, 6 * u, 3 * u);
      g.beginPath(); g.moveTo(-7 * u, -5 * u); g.lineTo(-5.5 * u, 10 * u); g.lineTo(5.5 * u, 10 * u); g.lineTo(7 * u, -5 * u); g.closePath(); g.fill();
      g.strokeStyle = en ? "#ff3b6b" : "rgba(13,20,64,.7)"; g.beginPath(); for (const xx of [-3, 0, 3]) { g.moveTo(xx * u, -2 * u); g.lineTo(xx * u * 0.9, 7.5 * u); } g.stroke();
      g.restore();
      if (D.k && D.mov && get(D.k)) { g.font = "900 12px system-ui, sans-serif"; g.textAlign = "right"; g.textBaseline = "middle"; g.lineWidth = 3; g.strokeStyle = "rgba(10,10,40,.9)";
        const tx2 = "🗑 " + t("vender") + " +" + fmt(venta(get(D.k))); g.strokeText(tx2, pb.x - pb.r - 6, pb.y); g.fillStyle = en ? "#ffe066" : "#fff"; g.fillText(tx2, pb.x - pb.r - 6, pb.y); } }
    /* monedas */
    for (const m of monedas) moneda(m.x, m.y, m.grande ? 8 : 5.5);
    /* balón dorado */
    if (R.oroB) {
      const o = R.oroB, rr2 = Math.max(16, M.c * 0.17);
      const gr = g.createRadialGradient(o.x, o.y, 2, o.x, o.y, rr2 * 2.6); gr.addColorStop(0, "rgba(255,230,120,.8)"); gr.addColorStop(1, "rgba(255,200,40,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(o.x, o.y, rr2 * 2.6, 0, 6.283); g.fill();
      g.save(); g.translate(o.x, o.y); g.rotate(o.t * 5);
      const gb = g.createRadialGradient(-rr2 * 0.3, -rr2 * 0.3, 1, 0, 0, rr2); gb.addColorStop(0, "#fffbe0"); gb.addColorStop(0.5, "#ffd23a"); gb.addColorStop(1, "#c77d00");
      g.fillStyle = gb; g.beginPath(); g.arc(0, 0, rr2, 0, 6.283); g.fill();
      g.fillStyle = "#9a5c00"; star(0, 0, rr2 * 0.45); g.restore();
      if (!reducido && Math.random() < 0.6) parts.push({ x: o.x - Math.sign(o.vx) * rr2, y: o.y + (Math.random() - 0.5) * rr2, vx: -o.vx * 0.2, vy: (Math.random() - 0.5) * 40, vida: 0.5, t: 0, col: Math.random() < 0.5 ? "#ffd23a" : "#fff", tam: 2.5, tipo: "s" });
    }
    /* partículas */
    for (const p of parts) {
      g.globalAlpha = Math.max(0, 1 - p.t / p.vida); g.fillStyle = p.col;
      if (p.tipo === "c") { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.tam / 2, -p.tam / 4, p.tam, p.tam / 2); g.restore(); }
      else { g.beginPath(); g.arc(p.x, p.y, p.tam, 0, 6.283); g.fill(); }
    }
    g.globalAlpha = 1;
    for (const a of aros) { g.globalAlpha = 1 - a.t / 0.55; g.strokeStyle = a.col; g.lineWidth = 5 * (1 - a.t / 0.55) + 1; g.beginPath(); g.arc(a.x, a.y, a.r, 0, 6.283); g.stroke(); }
    g.globalAlpha = 1;
    for (const q of textos) {
      const k = q.t / q.vida, e = Math.min(1, q.t * 6);
      g.globalAlpha = 1 - Math.max(0, k - 0.6) / 0.4;
      g.font = "900 " + Math.round(18 * q.esc * (0.6 + 0.4 * e)) + "px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.lineWidth = 4; g.strokeStyle = "rgba(10,10,40,.85)"; g.strokeText(q.s, q.x, q.y); g.fillStyle = q.col; g.fillText(q.s, q.x, q.y);
    }
    g.globalAlpha = 1;
    /* jugador arrastrado */
    if (D.k && D.mov && A) jugador(A, D.x, D.y - 10, M.c * 1.0, ts, { arr: true });
  }
  function hud(dt) {
    R.monVis += (S.mon - R.monVis) * Math.min(1, dt * 8); if (Math.abs(S.mon - R.monVis) < 0.5) R.monVis = S.mon;
    el.mon.textContent = fmt(R.monVis);
    if (R.hud > 0) { R.hud = Math.max(0, R.hud - dt * 5); el.mon.style.transform = "scale(" + (1 + R.hud * 0.12) + ")"; }
    const pr = Math.min(1, S.ptT / tPartido(S.d)); el.ring.style.strokeDashoffset = String(100.5 * pr);
    el.partido.classList.toggle("cn-listo", S.ptT <= 0);
    el.aviso.hidden = !(S.ptT <= 0 && !R.partido && el.capa.hidden && el.hoja.hidden); el.pt.textContent = S.ptT > 0 ? Math.ceil(S.ptT) + " s" : t("jugar");
    el.regalo.classList.toggle("cn-listo", S.regT <= 0); el.reg.textContent = S.regT > 0 ? Math.floor(S.regT / 60) + ":" + String(Math.floor(S.regT % 60)).padStart(2, "0") : "!";
    el.boost.hidden = !(R.boost > 0); if (R.boost > 0) el.boost.textContent = "×2 · " + Math.ceil(R.boost) + " s";
    const hs = ["h1", "h2", "h3", "h4", "h5"][S.hint]; el.hint.hidden = !hs || !!R.partido; if (hs) el.hint.textContent = hs ? t(hs) : "";
    if (S.hint === 4 && S.st.par > 0) S.hint = 5;
  }
  let hudT = 0;
  function bucle(ts) {
    if (!R.abierto) return;
    R.raf = requestAnimationFrame(bucle);
    const dt = Math.min(0.1, R.last ? (ts - R.last) / 1000 : 0.016); R.last = ts;
    paso(dt, ts); dibuja(ts); if (R.partido && R.partido.m) miniDibuja(R.partido);
    hudT += dt; hud(dt); if (hudT > 0.25) { hudT = 0; pintaHud(); refrescaHoja(); }
  }
  function guarda() { S.t = Date.now(); try { api.guardar(); } catch (e) { /* sin guardado */ } }
  function vis() { if (document.hidden) guarda(); }
  document.addEventListener("visibilitychange", vis);
  const ro = new ResizeObserver(() => medir()); ro.observe(zona);
  function cerrar() {
    if (!R.abierto) return;
    R.abierto = false; cancelAnimationFrame(R.raf); guarda(); au.musica(false); setTimeout(() => au.parar(), 400);
    document.removeEventListener("keydown", tecla); document.removeEventListener("visibilitychange", vis); ro.disconnect();
    X.salir();
  }

  medir(); misiones(); pintaHud(); offlineInicio();
  if (S.mus) { const enciende = () => { au.musica(true); cv.removeEventListener("pointerdown", enciende); w.removeEventListener("click", enciende); }; cv.addEventListener("pointerdown", enciende); w.addEventListener("click", enciende); }
  R.raf = requestAnimationFrame(bucle);

  return {
    S, R, C, cerrar, fichar, soltar, tocar, vender, venta, mejorar, jugarPartido, finPartido, regalo, reclamar, misiones, progreso, porSeg, precioFichar, fuerza, probGanar,
    cap, victorias, rival, MEJ, entMax, fisMax, baseInc, lanzaOro: () => { lanzaOro(); return R.oroB; }, cogeOro, paso: (dt) => paso(dt, performance.now()), medir, M, rect,
  };
}
