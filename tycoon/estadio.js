/* ESTADIO TYCOON · segundo juego del Mundo Tycoon de TIKITEXTO (BASE: la idea y un primer tramo jugable; no está acabado)
   Construyes tu estadio grada a grada. Cada 20 s hay día de partido: entra gente (la que cabe y la que quiere venir) y se factura entrada,
   bar, tienda y aparcamiento. Las obras tardan (también sin conexión). Tocar las gradas anima al público y un dirigible dorado cruza de vez en cuando.
   Economía pura en estadio_eco.js (probada con un bot: ~80-110 min para completar todo lo de esta base). Todo se dibuja en <canvas> con código propio:
   sin escudos, fotos ni marcas. Textos en 6 idiomas dentro de este archivo. */
import { E, ITEMS, ORDEN, CATS, CAT_N, lv, cap, atractivo, demanda, asistencia, prima, entrada, porFan, porPartido, porSeg, valorToque, precio, nivelDe, maxDe, disponible, cumple, enObra, avanza, compra, catDe } from "./estadio_eco.js";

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
  c_llena: ["¡Entradas agotadas! Construye más gradas.", "Sold out! Build more stands.", "Ingressos esgotados! Construa mais arquibancadas.", "Complet ! Construis d’autres tribunes.", "Tutto esaurito! Costruisci altre tribune.", "Ausverkauft! Bau mehr Tribünen."],
  c_vacia: ["Quedan sitios libres: sube el atractivo.", "Seats left: raise the appeal.", "Há lugares livres: aumente o atrativo.", "Il reste des places : augmente l’attrait.", "Ci sono posti liberi: aumenta il fascino.", "Plätze frei: steigere die Attraktivität."],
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
  h1: ["Toca las gradas para animar al público", "Tap the stands to cheer the crowd", "Toque nas arquibancadas para animar o público", "Touche les tribunes pour encourager le public", "Tocca le tribune per incitare il pubblico", "Tippe auf die Tribünen, um das Publikum anzufeuern"],
  h2: ["Construye tu primera grada: 🏗️ Construir", "Build your first stand: 🏗️ Build", "Construa sua primeira arquibancada: 🏗️ Construir", "Construis ta première tribune : 🏗️ Construire", "Costruisci la tua prima tribuna: 🏗️ Costruisci", "Bau deine erste Tribüne: 🏗️ Bauen"],
  h3: ["Sube la taquilla para ganar más por entrada", "Upgrade the ticket office to earn more per ticket", "Melhore a bilheteria para ganhar mais por ingresso", "Améliore la billetterie pour gagner plus par billet", "Potenzia la biglietteria per guadagnare di più a biglietto", "Rüste die Kasse auf, um pro Ticket mehr zu verdienen"],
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
};
const PAL = ["#e5484d", "#3b7bff", "#2fbf71", "#ffc83d"];                     // sur, norte, este, oeste
const SUELO = ["sur", "norte", "este", "oeste"];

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
  if (nuevo) Object.assign(S, { v: 1, mon: 40, n: {}, ob: {}, tq: 0, ul: 0, mp: 0, rec: 0, ct: 0, af: E.CAP0, hint: 0, mus: true, st: { toq: 0, dir: 0 }, t: Date.now() });
  S.n = S.n || {}; S.ob = S.ob || {}; S.st = S.st || { toq: 0, dir: 0 };
  const ahoraS = () => Date.now() / 1000;
  avanza(S, ahoraS());                                         // obras que terminaron mientras no estabas

  /* ───── sesión ───── */
  const R = { cic: 0, fin: false, abierto: true, last: 0, raf: 0, sheet: null, monVis: S.mon, hud: 0, combo: 0, comboT: 0, tapT: 0, sh: 0, dir: null, dirT: 25 + Math.random() * 15, chk: 0, score: [0, 0], golT: 6, bob: { sur: 0, norte: 0, este: 0, oeste: 0 }, nPop: 0, tCoin: 0, cT: 0, acum: 0, flash: 0 };
  const parts = [], textos = [], monedas = [], aros = [], gente = [], jug = [];
  for (let i = 0; i < 22; i++) jug.push({ x: 0, y: 0, tx: 0, ty: 0, eq: i < 11 ? 0 : 1 });
  const bola = { x: 0, y: 0, tx: 0, ty: 0 };

  /* ───── DOM (reutiliza las clases cn-* de Cantera) ───── */
  raiz.innerHTML = "";
  const w = document.createElement("div"); w.className = "cn es"; w.setAttribute("data-no-t", "");
  w.innerHTML =
    '<header class="cn-top">' +
      '<button type="button" class="cn-ic" data-es="salir" aria-label="' + t("cerrar") + '">✕</button>' +
      '<div class="cn-mon" aria-live="off"><span class="cn-moneda" aria-hidden="true"></span><b data-es-mon>0</b><small data-es-ps></small></div>' +
      '<button type="button" class="cn-ic" data-es="musica" aria-label="' + t("musica") + '" aria-pressed="true">♫</button>' +
    '</header>' +
    '<div class="es-info"><div class="es-cat"><span class="es-cat__ico" aria-hidden="true">🏟️</span><div><b data-es-cat></b><small data-es-aforo></small></div></div>' +
      '<div class="es-dia"><small data-es-dia></small><span class="cn-prog"><i data-es-prog></i></span></div></div>' +
    '<p class="es-consejo" data-es-con></p>' +
    '<div class="cn-zona"><canvas class="cn-cv" aria-label="Estadio"></canvas><div class="cn-boost" data-es-combo hidden></div><p class="cn-pista" data-es-hint hidden></p></div>' +
    '<footer class="cn-bot">' +
      '<button type="button" class="cn-lado" data-es="construir"><span aria-hidden="true">🏗️</span>' + t("construir") + '<i class="cn-punto" data-es-pc hidden></i></button>' +
      '<button type="button" class="cn-fichar" data-es="animar"><b>' + t("animar") + '</b><span data-es-val></span></button>' +
      '<button type="button" class="cn-lado" data-es="hitos"><span aria-hidden="true">🏆</span>' + t("hitos") + '</button>' +
    '</footer>' +
    '<div class="cn-hoja" data-es-hoja hidden><div class="cn-hoja__caja"><header><h2 data-es-ht></h2><button type="button" class="cn-ic" data-es="hoja-x" aria-label="' + t("cerrar") + '">✕</button></header><div data-es-hc></div></div></div>' +
    '<div class="cn-capa" data-es-capa hidden></div><div class="cn-toast" data-es-toast hidden></div>';
  raiz.appendChild(w);
  const $ = (s) => w.querySelector(s);
  const cv = $(".cn-cv"), g = cv.getContext("2d"), zona = $(".cn-zona");
  const el = { mon: $("[data-es-mon]"), ps: $("[data-es-ps]"), cat: $("[data-es-cat]"), aforo: $("[data-es-aforo]"), dia: $("[data-es-dia]"), prog: $("[data-es-prog]"), con: $("[data-es-con]"),
    combo: $("[data-es-combo]"), hint: $("[data-es-hint]"), val: $("[data-es-val]"), pc: $("[data-es-pc]"), hoja: $("[data-es-hoja]"), ht: $("[data-es-ht]"), hc: $("[data-es-hc]"),
    capa: $("[data-es-capa]"), toast: $("[data-es-toast]"), mus: $("[data-es=musica]"), animar: $("[data-es=animar]") };

  /* ───── medidas ───── */
  const M = { W: 0, H: 0, dpr: 1, sx0: 0, sy0: 0, sx1: 0, sy1: 0, px0: 0, py0: 0, px1: 0, py1: 0, tmax: 0, mt: 0 };
  function medir() {
    const r = zona.getBoundingClientRect(); M.W = Math.max(220, r.width); M.H = Math.max(240, r.height);
    M.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.round(M.W * M.dpr); cv.height = Math.round(M.H * M.dpr);
    M.mt = Math.max(30, Math.min(46, M.H * 0.075));                          // franja de servicios arriba y abajo
    const sh = M.H - 2 * M.mt - 8, sw = Math.min(M.W - 16, sh * 0.8, 520);
    M.sx0 = (M.W - sw) / 2; M.sx1 = M.sx0 + sw; M.sy0 = M.mt + 4; M.sy1 = M.sy0 + sh;
    M.tmax = Math.min(sw, sh) * 0.2;
    M.px0 = M.sx0 + M.tmax; M.px1 = M.sx1 - M.tmax; M.py0 = M.sy0 + M.tmax; M.py1 = M.sy1 - M.tmax;
  }
  const th = (id, nivel) => (nivel <= 0 ? 0 : M.tmax * (0.3 + 0.7 * nivel / 6));
  /* rectángulo de la grada con un grosor dado (crece hacia fuera desde el campo) + puerta y dirección de entrada */
  function standRect(id, grosor) {
    if (id === "sur") return { x: M.px0, y: M.py1, w: M.px1 - M.px0, h: grosor, gx: (M.px0 + M.px1) / 2, gy: M.py1 + grosor, dx: 0, dy: 1, horiz: true };
    if (id === "norte") return { x: M.px0, y: M.py0 - grosor, w: M.px1 - M.px0, h: grosor, gx: (M.px0 + M.px1) / 2, gy: M.py0 - grosor, dx: 0, dy: -1, horiz: true };
    if (id === "este") return { x: M.px1, y: M.py0, w: grosor, h: M.py1 - M.py0, gx: M.px1 + grosor, gy: (M.py0 + M.py1) / 2, dx: 1, dy: 0, horiz: false };
    return { x: M.px0 - grosor, y: M.py0, w: grosor, h: M.py1 - M.py0, gx: M.px0 - grosor, gy: (M.py0 + M.py1) / 2, dx: -1, dy: 0, horiz: false };
  }

  /* ───── ayudas de dibujo ───── */
  const rr = (x, y, w2, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w2, y, x + w2, y + h, r); g.arcTo(x + w2, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w2, y, r); g.closePath(); };
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; };
  const hash = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const fmtT = (s) => { s = Math.max(0, Math.ceil(s)); return s < 60 ? s + " s" : s < 3600 ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") : Math.floor(s / 3600) + " h " + String(Math.floor(s % 3600 / 60)).padStart(2, "0") + " min"; };
  function textoF(x, y, s, col, esc) { textos.push({ x, y, s, col, esc: esc || 1, t: 0, vida: 1.1 }); }
  function chispas(x, y, cols, n, v) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = (0.4 + Math.random()) * (v || 120); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, vida: 0.5 + Math.random() * 0.4, t: 0, col: cols[i % cols.length], tam: 2 + Math.random() * 2, tipo: "p" }); } }
  function confeti(x, y, n, s) { const C = ["#ffd23a", "#ff3b6b", "#38e07b", "#19d3ff", "#fff"]; for (let i = 0; i < n; i++) parts.push({ x: x + (Math.random() - 0.5) * (s || 80), y, vx: (Math.random() - 0.5) * 240, vy: -160 - Math.random() * 220, vida: 1.2 + Math.random() * 0.8, t: 0, col: C[i % C.length], tam: 4 + Math.random() * 3, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, tipo: "c" }); }
  function lanzaMoneda(x, y) { monedas.push({ x, y, vx: (Math.random() - 0.5) * 70, vy: -70 - Math.random() * 60, t: 0 }); }
  let toastT = 0;
  function toast(s, tipo) { el.toast.textContent = s; el.toast.className = "cn-toast" + (tipo ? " cn-toast--" + tipo : ""); el.toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.toast.hidden = true; }, 2300); }
  function banner(a, b, col) { const d = document.createElement("div"); d.className = "cn-banner"; d.style.setProperty("--c", col); d.innerHTML = "<b></b><small></small>"; d.firstChild.textContent = a; d.lastChild.textContent = b; zona.appendChild(d); setTimeout(() => d.remove(), 2600); }
  function shake(b) { b.classList.remove("cn-sacude"); void b.offsetWidth; b.classList.add("cn-sacude"); }

  /* ───── lógica ───── */
  const despues = (id) => { const S2 = { n: Object.assign({}, S.n), tq: S.tq, ul: S.ul }; if (id === "tq") S2.tq++; else if (id === "ul") S2.ul++; else S2.n[id] = lv(S, id) + 1; return S2; };
  function terminadas(lista) {
    if (!lista.length) return;
    lista.forEach((id) => {
      const nv = lv(S, id); au.mejora(); au.fusion(Math.min(10, nv * 2));
      banner(t("listo"), nombre(id) + " · " + t("nivel", { n: nv }), "#ffd23a");
      const gr = SUELO.indexOf(id) >= 0 ? standRect(id, th(id, nv)) : null;
      if (gr) confeti(gr.gx, gr.gy, 40, 90); else confeti(M.W / 2, M.H * 0.35, 30, 120);
    });
    comprobarCat(); medirSiCambia(); guarda();
  }
  function comprobarCat() {
    S.af = cap(S);
    const k = catDe(S);
    if (k > (S.ct || 0)) {
      S.ct = k; au.record(); confeti(M.W / 2, M.H * 0.3, 70, M.W * 0.6);
      let extra = catN(k);
      if (k >= 3) { extra += " · " + t("tiki"); try { api.tiki(); } catch (e) { /* sin tikitexto */ } }
      banner(catN(k), t("catSube") + (k >= 3 ? " · " + t("tiki") : ""), "#ff8a3d");
      if (api.racha) { /* los tycoon aún no cuentan para la racha diaria */ }
    }
  }
  function empiezaPartido() {
    R.fin = false; R.score = [0, 0]; R.golT = 4 + Math.random() * 4; R.acum = 0;
    if (!nuevo || S.mp > 0 || true) au.silbato();
    jug.forEach((q, i) => reposo(q, i));
  }
  function reposo(q, i) {
    const cx = (M.px0 + M.px1) / 2, cy = (M.py0 + M.py1) / 2, aw = M.px1 - M.px0, ah = M.py1 - M.py0, lado = i < 11 ? 1 : -1, k = i % 11;
    const fila = k === 0 ? 0 : k <= 4 ? 1 : k <= 8 ? 2 : 3;
    q.x = q.tx = cx + (((k * 37) % 5) - 2) * aw * 0.16; q.y = q.ty = cy + lado * (0.08 + fila * 0.1) * ah + (fila === 0 ? lado * 0.12 * ah : 0);
    q.x = q.tx = Math.max(M.px0 + 6, Math.min(M.px1 - 6, q.x)); q.y = q.ty = Math.max(M.py0 + 6, Math.min(M.py1 - 6, q.y));
    bola.x = bola.tx = cx; bola.y = bola.ty = cy;
  }
  function animar(x, y) {
    const ahora = performance.now();
    R.combo = ahora - R.tapT < 650 ? Math.min(30, R.combo + 1) : 1; R.tapT = ahora; R.comboT = 0.9;
    const m = 1 + Math.min(2, R.combo / 12);
    const v = valorToque(S) * m + 0.2;
    S.mon += v; S.rec += v; S.st.toq++;
    if (S.hint === 0 && S.st.toq >= 5) S.hint = 1;
    au.toque(); if (R.combo > 1 && R.combo % 5 === 0) au.combo(Math.min(10, R.combo / 5));
    if (x === undefined) { x = M.W / 2 + (Math.random() - 0.5) * M.W * 0.4; y = M.H * 0.5; }
    textoF(x, y - 8, "+" + fmt(v), m > 1.5 ? "#ffe066" : "#fff", 0.8 + 0.2 * m);
    chispas(x, y, ["#ffe066", "#ffffff"], 4, 90); R.hud = Math.max(R.hud, 0.4);
    /* la grada más cercana salta */
    let mejor = null, md = 1e9;
    SUELO.forEach((id) => { const q = standRect(id, Math.max(th(id, lv(S, id)), 10)); const dd = Math.hypot(x - (q.x + q.w / 2), y - (q.y + q.h / 2)); if (dd < md) { md = dd; mejor = id; } });
    if (mejor) R.bob[mejor] = 1;
    pintaHud();
  }
  function comprar(id) {
    if (!disponible(S, id)) return;
    const p = precio(S, id);
    if (S.mon < p) { au.error(); toast(t("sinDinero")); shake(el.hc); return; }
    if (compra(S, id, ahoraS())) {
      au.compra();
      if (id === "tq" && S.hint === 2) S.hint = 3;
      if (SUELO.indexOf(id) >= 0 && S.hint === 1) S.hint = 2;
      if (S.ob[id]) { const q = SUELO.indexOf(id) >= 0 ? standRect(id, Math.max(10, th(id, lv(S, id)))) : null; if (q) chispas(q.x + q.w / 2, q.y + q.h / 2, ["#ffcc00", "#fff"], 14, 140); }
      else { au.mejora(); textoF(M.W / 2, M.H * 0.4, "+", "#9dffb8", 1.4); }
      R.hud = 1; pintaHud(); guarda(); firmaAnt = ""; refrescaHoja(true);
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
    R.score[eq]++; R.flash = 1; au.gol(); textoF((M.px0 + M.px1) / 2, (M.py0 + M.py1) / 2, t("gol"), "#fff", 1.7);
    confeti((M.px0 + M.px1) / 2, (M.py0 + M.py1) / 2, 20, 100);
  }

  /* ───── dibujo ───── */
  function fondo(ts) {
    const noche = Math.min(0.55, lv(S, "focos") * 0.12);
    const gr = g.createLinearGradient(0, 0, 0, M.H); gr.addColorStop(0, "#27704a"); gr.addColorStop(1, "#1a4a35");
    g.fillStyle = gr; g.fillRect(0, 0, M.W, M.H);
    /* plaza del estadio */
    g.fillStyle = "#3a4268"; rr(M.sx0 - 6, M.sy0 - 6, M.sx1 - M.sx0 + 12, M.sy1 - M.sy0 + 12, 16); g.fill();
    g.strokeStyle = "rgba(255,255,255,.12)"; g.lineWidth = 2; g.stroke();
    return noche;
  }
  function campo(ts) {
    const x = M.px0, y = M.py0, w2 = M.px1 - M.px0, h = M.py1 - M.py0, n = 10, cu = lv(S, "cesped");
    const a = cu >= 4 ? "#1fa346" : "#25a24b", b = cu >= 4 ? "#168a3a" : "#1f9042";
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(x, y + h * i / n, w2, h / n + 1); }
    if (cu >= 6) { g.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < n; i += 2) for (let j = 0; j < 4; j++) g.fillRect(x + w2 * (j + (i % 4 ? 0.5 : 0)) / 4, y + h * i / n, w2 / 8, h / n); }
    g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 1.6; g.strokeRect(x + 3, y + 3, w2 - 6, h - 6);
    g.beginPath(); g.moveTo(x + 3, y + h / 2); g.lineTo(x + w2 - 3, y + h / 2); g.stroke();
    g.beginPath(); g.arc(x + w2 / 2, y + h / 2, Math.min(w2, h) * 0.13, 0, 6.283); g.stroke();
    const pw = w2 * 0.46, ph = h * 0.13;
    g.strokeRect(x + (w2 - pw) / 2, y + 3, pw, ph); g.strokeRect(x + (w2 - pw) / 2, y + h - 3 - ph, pw, ph);
    g.fillStyle = "rgba(255,255,255,.9)"; g.fillRect(x + w2 / 2 - w2 * 0.09, y - 2, w2 * 0.18, 4); g.fillRect(x + w2 / 2 - w2 * 0.09, y + h - 2, w2 * 0.18, 4);
  }
  /* obra: franjas amarillas y negras + grúa + cuenta atrás */
  function obra(x, y, w2, h, fin, dur) {
    g.save(); g.beginPath(); g.rect(x, y, w2, h); g.clip();
    g.fillStyle = "rgba(20,20,30,.8)"; g.fillRect(x, y, w2, h);
    g.strokeStyle = "#ffcc00"; g.lineWidth = 6;
    const off = (performance.now() / 60) % 24;
    for (let i = -h; i < w2 + h; i += 24) { g.beginPath(); g.moveTo(x + i + off, y + h); g.lineTo(x + i + off + h, y); g.stroke(); }
    g.restore();
    const cx = x + w2 / 2, cy = y + h / 2, k = 1 - Math.max(0, (fin - ahoraS()) / dur);
    g.fillStyle = "rgba(10,10,40,.85)"; rr(cx - 26, cy - 11, 52, 22, 8); g.fill();
    g.fillStyle = "#ffe066"; rr(cx - 23, cy + 4, 46 * Math.max(0, Math.min(1, k)), 4, 2); g.fill();
    g.font = "900 11px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText("🏗️ " + fmtT(fin - ahoraS()), cx, cy - 2);
  }
  /* una grada: base, filas de asientos con la afición dentro y detalles según el nivel */
  function grada(id, idx, occ, ts) {
    const nv = lv(S, id), ob = S.ob[id];
    const grosor = th(id, nv), q = standRect(id, ob ? Math.max(grosor, th(id, nv + 1)) : Math.max(grosor, 0));
    if (nv <= 0 && !ob) {
      /* solar vacío: recuadro discontinuo con un + */
      const s = standRect(id, M.tmax * 0.5); g.save(); g.setLineDash([6, 5]); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 1.5; rr(s.x + 1, s.y + 1, s.w - 2, s.h - 2, 8); g.stroke(); g.restore();
      g.fillStyle = "rgba(255,255,255,.55)"; g.font = "900 20px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("+", s.x + s.w / 2, s.y + s.h / 2);
      return;
    }
    if (ob && nv <= 0) { obra(q.x, q.y, q.w, q.h, ob.fin, ob.dur); return; }
    const hb = R.bob[id] || 0;
    /* hormigón / madera */
    g.fillStyle = nv <= 2 ? "#7a5a3a" : "#8c93b0"; g.fillRect(q.x, q.y, q.w, q.h);
    const cs = 5.4, cols = Math.max(2, Math.floor((q.horiz ? q.w : q.h) / cs)), rows = Math.max(1, Math.floor((q.horiz ? q.h : q.w) / cs));
    const cw = (q.horiz ? q.w : q.h) / cols, ch = (q.horiz ? q.h : q.w) / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const u = hash(idx + 1, r, c), x0 = q.horiz ? q.x + c * cw : q.x + r * ch, y0 = q.horiz ? q.y + r * ch : q.y + c * cw;
      const bw = q.horiz ? cw : ch, bh = q.horiz ? ch : cw;
      let col;
      if (u < occ) { const k = hash(idx + 9, r, c); col = k < 0.62 ? PAL[idx] : k < 0.82 ? "#ffffff" : k < 0.92 ? "#1b2250" : "#f5d6a8"; }
      else col = (r + c) % 2 ? "#586089" : "#5f6794";
      const salto = u < occ && hb > 0 ? Math.sin(c * 0.9 + ts * 0.018) * 1.6 * hb : 0;
      g.fillStyle = col; g.fillRect(x0 + 0.8 + (q.horiz ? 0 : salto), y0 + 0.8 + (q.horiz ? salto : 0), bw - 1.6, bh - 1.6);
    }
    if (nv >= 4) { g.fillStyle = "rgba(10,10,40,.28)"; if (q.horiz) g.fillRect(q.x, q.dy > 0 ? q.y + q.h * 0.55 : q.y, q.w, q.h * 0.45); else g.fillRect(q.dx > 0 ? q.x + q.w * 0.55 : q.x, q.y, q.w * 0.45, q.h); }
    if (nv >= 6) { g.strokeStyle = "#ffd23a"; g.lineWidth = 2; g.strokeRect(q.x + 1, q.y + 1, q.w - 2, q.h - 2); }
    g.strokeStyle = "rgba(0,0,0,.45)"; g.lineWidth = 1.5; g.strokeRect(q.x, q.y, q.w, q.h);
    /* puerta */
    g.fillStyle = "#ffe066"; if (q.horiz) g.fillRect(q.gx - 8, q.dy > 0 ? q.gy - 1 : q.gy - 2, 16, 3); else g.fillRect(q.dx > 0 ? q.gx - 1 : q.gx - 2, q.gy - 8, 3, 16);
    if (ob) { const x0 = q.x, y0 = q.y; obra(x0, y0, q.w, q.h, ob.fin, ob.dur); }
  }
  function servicio(id, x, y, w2, h, ts) {
    const nv = lv(S, id), ob = S.ob[id];
    const col = { bar: "#e0883a", tienda: "#7a5cff", parking: "#4a5373" }[id];
    if (nv <= 0 && !ob) { g.save(); g.setLineDash([5, 4]); g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 1.2; rr(x, y, w2, h, 6); g.stroke(); g.restore(); g.fillStyle = "rgba(255,255,255,.4)"; g.font = "700 16px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ITEMS[id].ico, x + w2 / 2, y + h / 2); return; }
    g.fillStyle = col; rr(x, y, w2, h, 6); g.fill(); g.strokeStyle = "rgba(0,0,0,.45)"; g.lineWidth = 1.2; g.stroke();
    if (id === "parking") {
      const n = Math.min(24, 3 + nv * 4), cw = Math.max(5, Math.min(11, (w2 - 8) / 12));
      for (let i = 0; i < n; i++) { const cx = x + 4 + (i % 12) * (w2 - 8) / 12, cy = y + 4 + Math.floor(i / 12) * (h / 2 - 1); g.fillStyle = ["#ff5a5a", "#5ac8ff", "#ffe066", "#fff", "#7dffb0"][i % 5]; g.fillRect(cx, cy, cw * 0.8, h / 2 - 5); }
    } else {
      g.fillStyle = "rgba(255,255,255,.9)"; g.fillRect(x + 4, y + 4, w2 - 8, 4);
      g.fillStyle = "#fff"; g.font = "700 " + Math.round(h * 0.5) + "px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ITEMS[id].ico, x + w2 / 2 - 8, y + h * 0.62);
      g.font = "900 10px system-ui, sans-serif"; g.fillStyle = "#fff"; g.fillText("N" + nv, x + w2 / 2 + 12, y + h * 0.62);
    }
    if (ob) obra(x, y, w2, h, ob.fin, ob.dur);
  }
  function servicios(ts) {
    const yb = M.sy1 + 8, hb = M.mt - 12, yt = M.sy0 - M.mt + 4, wb = Math.min(110, (M.sx1 - M.sx0) * 0.3);
    servicio("bar", M.sx0, yb, wb, hb, ts); servicio("tienda", M.sx1 - wb, yb, wb, hb, ts); servicio("parking", M.sx0 + wb + 8, yb, M.sx1 - M.sx0 - 2 * wb - 16, hb, ts);
    /* marcador (arriba, centro) y pantallas (a los lados) */
    const nm = lv(S, "marcador"), np = lv(S, "pantallas"), cx = (M.sx0 + M.sx1) / 2, wm = Math.min(120, (M.sx1 - M.sx0) * 0.34);
    const hy = yt, hh = M.mt - 10;
    if (nm > 0 || S.ob.marcador) {
      g.fillStyle = "#0b0f24"; rr(cx - wm / 2, hy, wm, hh, 6); g.fill(); g.strokeStyle = "#ffd23a"; g.lineWidth = 1.5; g.stroke();
      g.font = "900 " + Math.round(hh * 0.62) + "px ui-monospace, Consolas, monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = R.flash > 0 && Math.floor(ts / 120) % 2 ? "#fff" : "#ff5a3a";
      g.fillText(R.score[0] + " - " + R.score[1], cx, hy + hh / 2 + 1);
      if (S.ob.marcador) obra(cx - wm / 2, hy, wm, hh, S.ob.marcador.fin, S.ob.marcador.dur);
    } else { g.save(); g.setLineDash([5, 4]); g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 1.2; rr(cx - wm / 2, hy, wm, hh, 6); g.stroke(); g.restore(); g.fillStyle = "rgba(255,255,255,.4)"; g.font = "700 15px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("📟", cx, hy + hh / 2); }
    const ws = Math.min(70, (M.sx1 - M.sx0) * 0.2);
    [[M.sx0, 0], [M.sx1 - ws, 1]].forEach(([px, k]) => {
      if (np > 0 || S.ob.pantallas) {
        const hue = (ts / 18 + k * 120) % 360;
        g.fillStyle = "#0b0f24"; rr(px, hy, ws, hh, 5); g.fill();
        g.fillStyle = "hsl(" + hue + ",80%," + (45 + 6 * np) + "%)"; rr(px + 3, hy + 3, ws - 6, hh - 6, 3); g.fill();
        if (S.ob.pantallas) obra(px, hy, ws, hh, S.ob.pantallas.fin, S.ob.pantallas.dur);
      } else { g.save(); g.setLineDash([5, 4]); g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = 1.2; rr(px, hy, ws, hh, 5); g.stroke(); g.restore(); }
    });
  }
  function jugadores(dt, enPartido) {
    for (const q of jug) {
      if (enPartido) { q.x += (q.tx - q.x) * Math.min(1, dt * 1.6); q.y += (q.ty - q.y) * Math.min(1, dt * 1.6); }
    }
    bola.x += (bola.tx - bola.x) * Math.min(1, dt * 3); bola.y += (bola.ty - bola.y) * Math.min(1, dt * 3);
    for (const q of jug) { g.fillStyle = q.eq ? "#2a56ff" : "#ff3b3b"; g.beginPath(); g.arc(q.x, q.y, 3.4, 0, 6.283); g.fill(); g.strokeStyle = "rgba(0,0,0,.4)"; g.lineWidth = 1; g.stroke(); }
    g.fillStyle = "#fff"; g.beginPath(); g.arc(bola.x, bola.y, 2.8, 0, 6.283); g.fill(); g.strokeStyle = "#111"; g.lineWidth = 1; g.stroke();
  }
  function dibujaDirigible(d, ts) {
    g.save(); g.translate(d.x, d.y + Math.sin(d.t * 2 + d.ph) * 4); if (d.vx < 0) g.scale(-1, 1);
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(2, 26, 34, 5, 0, 0, 6.283); g.fill();
    const gr = g.createLinearGradient(0, -14, 0, 16); gr.addColorStop(0, "#fff3a0"); gr.addColorStop(0.5, "#ffd23a"); gr.addColorStop(1, "#d98a00");
    g.fillStyle = gr; g.strokeStyle = "#a86500"; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 36, 15, 0, 0, 6.283); g.fill(); g.stroke();
    g.fillStyle = "#d98a00"; g.beginPath(); g.moveTo(-30, -2); g.lineTo(-44, -14); g.lineTo(-40, 2); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-30, 2); g.lineTo(-44, 14); g.lineTo(-40, -2); g.closePath(); g.fill();
    g.fillStyle = "#7a3b00"; g.fillRect(-8, 14, 16, 6); g.restore();
    g.save(); g.translate(d.x, d.y + Math.sin(d.t * 2 + d.ph) * 4); g.fillStyle = "#7a3b00"; g.font = "900 11px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TIKI", 0, 0); g.restore();
  }
  function dibuja(ts, dt) {
    g.setTransform(M.dpr, 0, 0, M.dpr, 0, 0);
    const sh = R.sh > 0 ? (Math.random() - 0.5) * 4 : 0; if (sh) g.translate(sh, 0);
    const noche = fondo(ts);
    campo(ts);
    const A = asistencia(S), CP = cap(S), enPartido = R.cic < E.PARTIDO;
    const t0 = R.cic, ramp = enPartido ? Math.min(1, t0 / 5) : Math.max(0, 1 - (t0 - E.PARTIDO) / 3);
    const occ = Math.min(1, A / CP) * ramp;
    SUELO.forEach((id, i) => grada(id, i, occ, ts));
    /* los 20 de pie junto a la banda (campo de barrio) */
    const n0 = Math.round(E.CAP0 * Math.min(1, A / CP) * ramp * (CP > 400 ? 0 : 1));
    for (let i = 0; i < n0; i++) { const u = i / E.CAP0, px = M.px0 + (M.px1 - M.px0) * (0.06 + 0.88 * ((u * 2) % 1)), py = u < 0.5 ? M.py0 - 5 - hash(3, i, 1) * 3 : M.py1 + 5 + hash(3, i, 2) * 3; g.fillStyle = PAL[i % 4]; g.beginPath(); g.arc(px, py, 2.4, 0, 6.283); g.fill(); }
    jugadores(dt, enPartido);
    servicios(ts);
    /* gente que entra o sale por las puertas */
    for (const f of gente) { const k = f.t / f.vida; g.globalAlpha = k < 0.1 ? k * 10 : k > 0.85 ? (1 - k) / 0.15 : 1; g.fillStyle = f.col; g.beginPath(); g.arc(f.x + (f.tx - f.x) * k, f.y + (f.ty - f.y) * k, 1.9, 0, 6.283); g.fill(); }
    g.globalAlpha = 1;
    /* focos: torres en las esquinas y conos de luz de noche */
    const nf = lv(S, "focos");
    if (nf > 0) {
      g.fillStyle = "rgba(6,10,40," + (noche * 0.9) + ")"; g.fillRect(-10, -10, M.W + 20, M.H + 20);
      [[M.sx0, M.sy0], [M.sx1, M.sy0], [M.sx0, M.sy1], [M.sx1, M.sy1]].forEach(([fx, fy], i) => {
        const cx = (M.px0 + M.px1) / 2, cy = (M.py0 + M.py1) / 2, gr = g.createRadialGradient(fx, fy, 2, cx, cy, Math.max(M.W, M.H) * 0.55);
        gr.addColorStop(0, "rgba(255,244,190," + (0.06 + 0.022 * nf) + ")"); gr.addColorStop(1, "rgba(255,244,190,0)");
        g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = gr; g.beginPath(); g.arc(fx, fy, Math.max(M.W, M.H) * 0.55, 0, 6.283); g.fill(); g.restore();
        g.fillStyle = "#c8cee8"; g.fillRect(fx - 2, fy - 2, 4, 4); g.fillStyle = "#fff6c0"; g.beginPath(); g.arc(fx, fy, 4.5, 0, 6.283); g.fill();
      });
    }
    if (R.dir) dibujaDirigible(R.dir, ts);
    for (const p of parts) {
      g.globalAlpha = Math.max(0, 1 - p.t / p.vida); g.fillStyle = p.col;
      if (p.tipo === "c") { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.tam / 2, -p.tam / 4, p.tam, p.tam / 2); g.restore(); } else { g.beginPath(); g.arc(p.x, p.y, p.tam, 0, 6.283); g.fill(); }
    }
    g.globalAlpha = 1;
    for (const a of aros) { g.globalAlpha = 1 - a.t / 0.55; g.strokeStyle = a.col; g.lineWidth = 4 * (1 - a.t / 0.55) + 1; g.beginPath(); g.arc(a.x, a.y, a.r, 0, 6.283); g.stroke(); }
    g.globalAlpha = 1;
    for (const m of monedas) { g.fillStyle = "#ffd23a"; g.strokeStyle = "#a86500"; g.lineWidth = 1.5; g.beginPath(); g.arc(m.x, m.y, 5, 0, 6.283); g.fill(); g.stroke(); }
    for (const q of textos) {
      const k = q.t / q.vida, e = Math.min(1, q.t * 6);
      g.globalAlpha = 1 - Math.max(0, k - 0.6) / 0.4; g.font = "900 " + Math.round(17 * q.esc * (0.6 + 0.4 * e)) + "px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.lineWidth = 4; g.strokeStyle = "rgba(10,10,40,.85)"; g.strokeText(q.s, q.x, q.y); g.fillStyle = q.col; g.fillText(q.s, q.x, q.y);
    }
    g.globalAlpha = 1;
  }

  /* ───── interfaz ───── */
  function pintaHud() {
    el.ps.textContent = "+" + fmt(porSeg(S)) + "/s";
    const k = catDe(S);
    el.cat.textContent = catN(k);
    const A = Math.round(asistencia(S));
    el.aforo.textContent = t("aforo") + " " + fmt(cap(S)) + " · " + t("asist") + " " + fmt(A);
    el.con.textContent = demanda(S) >= cap(S) ? t("c_llena") : t("c_vacia");
    el.con.dataset.k = demanda(S) >= cap(S) ? "llena" : "vacia";
    el.val.textContent = "+" + fmt(valorToque(S) + 0.2);
    el.mus.setAttribute("aria-pressed", S.mus ? "true" : "false"); el.mus.classList.toggle("cn-ic--off", !S.mus);
    let pc = false; for (const id of ORDEN.concat(["tq", "ul"])) if (disponible(S, id) && S.mon >= precio(S, id)) { pc = true; break; }
    el.pc.hidden = !pc;
    const hs = ["h1", "h2", "h3"][S.hint]; el.hint.hidden = !hs || !el.capa.hidden; if (hs) el.hint.textContent = t(hs);
    if (S.hint === 1 && (lv(S, "sur") > 0 || S.ob.sur)) S.hint = 2;
    if (S.hint === 2 && S.tq > 0) S.hint = 3;
  }
  let ultAf = cap(S); function medirSiCambia() { if (ultAf !== cap(S)) ultAf = cap(S); }
  const REQ = (id) => Object.keys(ITEMS[id].req).filter((k) => lv(S, k) < ITEMS[id].req[k]).map((k) => t("reqn", { i: nombre(k), n: ITEMS[id].req[k] })).join(", ");
  function efecto(id) {
    const S2 = despues(id);
    if (SUELO.indexOf(id) >= 0) return t("e_aforo", { a: fmt(cap(S)), b: fmt(cap(S2)) });
    if (ITEMS[id] && ITEMS[id].fan) return t("e_fan", { a: num(ITEMS[id].fan[lv(S, id)]), b: num(ITEMS[id].fan[lv(S, id) + 1]) });
    if (ITEMS[id] && ITEMS[id].mult) return t("e_dem", { a: num(atractivo(S)), b: num(atractivo(S2)) });
    if (id === "tq") return t("e_ent", { a: num(entrada(S)), b: num(entrada(S2)) });
    return t("e_ul", { a: num(E.TOQUE + 0.1 * S.ul), b: num(E.TOQUE + 0.1 * (S.ul + 1)) });
  }
  function firmaHoja() {
    if (R.sheet === "construir") return ORDEN.concat(["tq", "ul"]).map((id) => nivelDe(S, id) + (disponible(S, id) ? "o" : "x") + (enObra(S, id) ? "w" : "") + (S.mon >= precio(S, id) ? "1" : "0")).join("|");
    if (R.sheet === "hitos") return catDe(S) + ":" + S.mp;
    return "";
  }
  let firmaAnt = "";
  function refrescaHoja(fuerza) { if (!R.sheet) return; const f = firmaHoja(); if (fuerza || f !== firmaAnt) { firmaAnt = f; if (R.sheet === "construir") hojaConstruir(); else hojaHitos(); } }
  function abreHoja(c) { R.sheet = c; el.hoja.hidden = false; firmaAnt = firmaHoja(); if (c === "construir") hojaConstruir(); else hojaHitos(); }
  function cierraHoja() { R.sheet = null; el.hoja.hidden = true; }
  function hojaConstruir() {
    el.ht.textContent = t("construir");
    let h = "";
    const GR = [["gradas", ["sur", "norte", "este", "oeste"]], ["serv", ["bar", "tienda", "parking"]], ["atr", ["cesped", "focos", "marcador", "pantallas", "marketing"]], ["ing", ["tq", "ul"]]];
    for (const [gk, ids] of GR) {
      h += '<h3 class="es-grupo">' + t("g_" + gk) + '</h3><ul class="cn-lista">';
      for (const id of ids) {
        const nv = nivelDe(S, id), mx = maxDe(id), fin = nv >= mx, ob = S.ob[id], libre = (id === "tq" || id === "ul") ? true : cumple(S, id), pr = precio(S, id), puede = !fin && !ob && libre && S.mon >= pr;
        const ico = id === "tq" ? "🎟️" : id === "ul" ? "📯" : ITEMS[id].ico;
        const dk = SUELO.indexOf(id) >= 0 ? "d_grada" : "d_" + id;
        let d = t(dk);
        if (!fin && !ob && libre) d += '<em class="cn-ahora">' + efecto(id) + "</em>";
        if (ob) d += '<em class="cn-bloq" data-es-t="' + id + '">' + t("obra", { t: fmtT(ob.fin - ahoraS()) }) + "</em>";
        else if (!libre && !fin) d += '<em class="cn-bloq">' + t("bloq", { n: REQ(id) }) + "</em>";
        h += '<li class="cn-item' + (puede ? " cn-item--ok" : "") + '"><span class="cn-item__ico" aria-hidden="true">' + ico + '</span><span class="cn-item__txt"><b>' + nombre(id) + ' <small>' + t("nivel", { n: nv }) + '</small></b><small class="cn-desc">' + d + '</small></span>' +
          '<button type="button" class="cn-comprar" data-es-up="' + id + '"' + (puede ? "" : " disabled") + '>' + (fin ? t("max") : ob ? "🏗️" : '<span class="cn-moneda cn-moneda--s"></span>' + fmt(pr)) + '</button></li>';
      }
      h += "</ul>";
    }
    el.hc.innerHTML = h;
  }
  function hojaHitos() {
    el.ht.textContent = t("hitosT");
    const k = catDe(S);
    let h = '<ul class="cn-lista">';
    CATS.forEach((m, i) => {
      const ok = i <= k, act = i === k;
      h += '<li class="cn-item' + (act ? " cn-item--ok" : "") + '"><span class="cn-item__ico" aria-hidden="true">' + (ok ? "✅" : "🔒") + '</span><span class="cn-item__txt"><b>' + catN(i) + (act ? ' <small>' + t("actual") + '</small>' : "") + '</b><small>' + t("aforoDe", { n: fmt(m) }) + (i >= 3 ? " · " + t("tiki") : "") + '</small></span></li>';
    });
    h += '</ul><h3 class="es-grupo">' + t("estad") + '</h3><ul class="cn-lista">';
    [["partN", "⚽", fmt(S.mp)], ["recN", "💰", fmt(S.rec)], ["toqN", "👆", fmt(S.st.toq)], ["dirN", "🎈", fmt(S.st.dir)]].forEach(([k2, ic, v]) => {
      h += '<li class="cn-item"><span class="cn-item__ico" aria-hidden="true">' + ic + '</span><span class="cn-item__txt"><b>' + t(k2) + '</b></span><b class="es-val">' + v + '</b></li>';
    });
    el.hc.innerHTML = h + "</ul>";
  }
  function actualizaTemporizadores() {
    if (!R.sheet) return;
    el.hc.querySelectorAll("[data-es-t]").forEach((e) => { const ob = S.ob[e.dataset.esT]; if (ob) e.textContent = t("obra", { t: fmtT(ob.fin - ahoraS()) }); });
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
    const b = e.target.closest("[data-es],[data-es-up]"); if (!b) { if (e.target === el.hoja) cierraHoja(); return; }
    au.despierta();
    if (b.dataset.esUp) { comprar(b.dataset.esUp); return; }
    const a = b.dataset.es;
    if (a === "salir") cerrar();
    else if (a === "construir") abreHoja("construir");
    else if (a === "hitos") abreHoja("hitos");
    else if (a === "hoja-x") cierraHoja();
    else if (a === "animar") animar();
    else if (a === "cobrar") { S.mon += R.offline || 0; S.rec += R.offline || 0; confeti(M.W / 2, M.H * 0.4, 40, 160); textoF(M.W / 2, M.H * 0.4, "+" + fmt(R.offline || 0), "#ffe066", 1.6); R.offline = 0; cerrarCapa(); au.mejora(); guarda(); }
    else if (a === "musica") { S.mus = !S.mus; au.musica(S.mus); pintaHud(); guarda(); }
  });
  function punto(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  cv.addEventListener("pointerdown", (e) => {
    au.despierta(); const p = punto(e);
    if (R.dir && Math.hypot(p.x - R.dir.x, p.y - R.dir.y) < 46) { cogeDirigible(); return; }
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
    R.chk += dt; if (R.chk > 0.25) { R.chk = 0; terminadas(avanza(S, ahoraS())); comprobarCat(); }
    R.cic += dt;
    if (R.cic >= E.CICLO) { R.cic -= E.CICLO; empiezaPartido(); }
    const enPartido = R.cic < E.PARTIDO;
    if (!R.partidoIni) { R.partidoIni = true; empiezaPartido(); }
    if (enPartido) {
      const v = porPartido(S) / E.PARTIDO * dt; S.mon += v; S.rec += v; R.acum += v;
      /* movimiento del partido: cada 1,4 s nuevos objetivos; la bola va hacia uno */
      R.mvT = (R.mvT || 0) - dt;
      if (R.mvT <= 0) {
        R.mvT = 1.1 + Math.random() * 0.8;
        const aw = M.px1 - M.px0, ah = M.py1 - M.py0, cx = (M.px0 + M.px1) / 2, cy = (M.py0 + M.py1) / 2;
        const foco = { x: cx + (Math.random() - 0.5) * aw * 0.8, y: cy + (Math.random() - 0.5) * ah * 0.8 };
        jug.forEach((q, i) => { q.tx = Math.max(M.px0 + 6, Math.min(M.px1 - 6, q.tx * 0.55 + foco.x * 0.45 + (Math.random() - 0.5) * aw * 0.5)); q.ty = Math.max(M.py0 + 6, Math.min(M.py1 - 6, q.ty * 0.6 + foco.y * 0.4 + (Math.random() - 0.5) * ah * 0.25)); });
        bola.tx = foco.x; bola.ty = foco.y;
      }
      R.golT -= dt; if (R.golT <= 0) { R.golT = 5 + Math.random() * 5; if (R.score[0] + R.score[1] < 6) gol(Math.random() < 0.5 ? 0 : 1); }
      /* monedas que salen de las puertas */
      coinT += dt; if (coinT > 0.4) { coinT = 0; const id = SUELO[Math.floor(Math.random() * 4)], q = standRect(id, Math.max(th(id, lv(S, id)), 8)); lanzaMoneda(q.gx, q.gy); }
    } else if (!R.fin) {
      R.fin = true; S.mp++; au.pita(); textoF(M.W / 2, M.H * 0.55, t("recau") + " +" + fmt(R.acum), "#ffe066", 1.2);
      if (R.acum > 0) { au.ovacion(0.8); guarda(); }
    }
    /* gente que llega (primeros 6 s) o se va (primeros 3 s del descanso) */
    const entra = enPartido && R.cic < 6, sale = !enPartido && R.cic - E.PARTIDO < 3;
    if ((entra || sale) && asistencia(S) > 0) {
      walkT += dt * Math.min(40, 6 + asistencia(S) / 6);
      while (walkT >= 1) {
        walkT -= 1; const id = SUELO[Math.floor(Math.random() * 4)], q = standRect(id, Math.max(th(id, lv(S, id)), 8)), ang = (Math.random() - 0.5) * 1.2;
        const lejos = 46 + Math.random() * 30, ox = q.gx + (q.dx * Math.cos(ang) - q.dy * Math.sin(ang)) * lejos + (q.dy ? (Math.random() - 0.5) * 50 : 0), oy = q.gy + (q.dy * Math.cos(ang) + q.dx * Math.sin(ang)) * lejos + (q.dx ? (Math.random() - 0.5) * 50 : 0);
        const col = PAL[Math.floor(Math.random() * 4)];
        gente.push(entra ? { x: ox, y: oy, tx: q.gx, ty: q.gy, t: 0, vida: 1.6 + Math.random() * 0.8, col } : { x: q.gx, y: q.gy, tx: ox, ty: oy, t: 0, vida: 1.6 + Math.random() * 0.8, col });
      }
    }
    for (let i = gente.length - 1; i >= 0; i--) { gente[i].t += dt; if (gente[i].t > gente[i].vida) gente.splice(i, 1); }
    if (gente.length > 160) gente.splice(0, gente.length - 160);
    /* dirigible dorado */
    if (!R.dir) { R.dirT -= dt; if (R.dirT <= 0) lanzaDirigible(); }
    else { const d = R.dir; d.t += dt; d.x += d.vx * dt; if (d.x < -90 || d.x > M.W + 90) { R.dir = null; R.dirT = 40 + Math.random() * 40; } }
    for (const id in R.bob) if (R.bob[id] > 0) R.bob[id] = Math.max(0, R.bob[id] - dt * 2.5);
    if (R.comboT > 0) { R.comboT -= dt; if (R.comboT <= 0) R.combo = 0; }
    if (R.flash > 0) R.flash = Math.max(0, R.flash - dt * 1.5);
    if (R.sh > 0) R.sh = Math.max(0, R.sh - dt);
    /* partículas, textos, monedas */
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
    el.dia.textContent = enP ? t("dia") + " " + (S.mp + 1) : t("desc");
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
  const ro = new ResizeObserver(() => { medir(); jug.forEach((q, i) => reposo(q, i)); }); ro.observe(zona);
  function cerrar() {
    if (!R.abierto) return;
    R.abierto = false; cancelAnimationFrame(R.raf); guarda(); au.musica(false); setTimeout(() => au.parar(), 400);
    document.removeEventListener("keydown", tecla); document.removeEventListener("visibilitychange", vis); ro.disconnect();
    X.salir();
  }

  medir(); jug.forEach((q, i) => reposo(q, i)); comprobarCat(); pintaHud(); offlineInicio();
  if (S.mus) { const enciende = () => { au.musica(true); cv.removeEventListener("pointerdown", enciende); w.removeEventListener("click", enciende); }; cv.addEventListener("pointerdown", enciende); w.addEventListener("click", enciende); }
  R.raf = requestAnimationFrame(bucle);

  return {
    S, R, E, ITEMS, ORDEN, cerrar, animar, comprar, porSeg: () => porSeg(S), cap: () => cap(S), demanda: () => demanda(S), asistencia: () => asistencia(S), porPartido: () => porPartido(S),
    precio: (id) => precio(S, id), disponible: (id) => disponible(S, id), catDe: () => catDe(S), lanzaDirigible, cogeDirigible, terminadas: () => { terminadas(avanza(S, ahoraS())); comprobarCat(); },
    paso: (dt) => paso(dt), medir, M, abreHoja, cierraHoja, guarda,
  };
}
