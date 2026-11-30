/* CANTERA TYCOON · primer juego del Mundo Tycoon de TIKITEXTO
   Ficha chavales, fusiona dos iguales para subirlos de nivel, gana partidos y asciende de división.
   Todo se dibuja en <canvas> con código propio (jugadores inventados, sin escudos, fotos ni nombres reales).
   Economía ajustada por simulación: un jugador perfecto tarda ~4 h en llegar a la última división (una persona, bastante más). */

const C = {
  G: 2.3,          // ingreso ×G por nivel
  INC0: 0.6,       // monedas/s de un jugador de nivel 1
  PRICE0: 6, PGROW: 1.1,          // fichar: PRICE0 · G^(nivelFichaje−1) · PGROW^n
  DIVM: 1.5,                      // ×1,5 de ingresos por división
  OJ0: 500, OJG: 3.05,            // ojeador
  ENT0: 60, ENG: 2.4, ENT: 0.2,   // entrenador: +20 % por nivel
  FIS0: 150, FIG: 2.5, FIS: 0.25, FISMAX: 25,  // fisio: +25 % por toque
  CAM0: 3000, CAMG: 25,           // ampliar campo (9 → 12 huecos)
  ASI0: 20000, ASIG: 40, ASI: [0, 30, 20, 12, 6], // asistente: fusión automática cada n s
  PERIODO: 3,                     // cada jugador suelta una moneda cada 3 s
  TAP: 3,                         // un toque = 3 s de producción de ese jugador
  PARTIDO: 60,                    // un partido cada 60 s
  REGALO: 180,                    // regalo del ojeador cada 3 min
  ORO_P: 0.08,                    // probabilidad de jugador dorado al fusionar
  BANCO: 8, DIVS: 10,
};
const cap = (d) => 7 + 3 * d;                          // nivel máximo de jugador en la división d
const victorias = (d) => 3 + 2 * d;                    // victorias para ascender
const rival = (d) => 9 * Math.pow(2, cap(d) - 1);      // fuerza del rival
const ojeMax = (d) => Math.min(cap(d) - 3, 1 + 3 * (d + 1));

const DIV = [
  ["Barrio", "Neighbourhood", "Bairro", "Quartier", "Quartiere", "Kiez"],
  ["Regional", "Regional", "Regional", "Régional", "Regionale", "Regionalliga"],
  ["Preferente", "Premier Regional", "Estadual", "Excellence", "Eccellenza", "Oberliga"],
  ["Tercera", "Third Division", "Série D", "National 2", "Serie D", "Dritte Liga"],
  ["Segunda B", "Second Division B", "Série C", "National", "Serie C", "Zweite Liga B"],
  ["Segunda", "Second Division", "Série B", "Ligue 2", "Serie B", "2. Liga"],
  ["Primera", "First Division", "Série A", "Ligue 1", "Serie A", "1. Liga"],
  ["Europa", "Europe", "Europa", "Europe", "Europa", "Europa"],
  ["Champions", "Champions", "Champions", "Champions", "Champions", "Champions"],
  ["Leyenda", "Legend", "Lenda", "Légende", "Leggenda", "Legende"],
];
const RIVALES = ["Unión Barrio Sur", "CD Ribera", "Atlético Faro", "Sporting Valle", "Deportivo Cumbre", "CF Puerto Alto", "Olímpica Norte", "Racing Imperial", "Galaxia FC", "Leyendas XI"];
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
  desbloq: ["Nivel máximo de jugador: {n} · Ingresos ×1,5", "Max player level: {n} · Income ×1.5", "Nível máximo: {n} · Renda ×1,5", "Niveau max : {n} · Revenus ×1,5", "Livello massimo: {n} · Entrate ×1,5", "Höchststufe: {n} · Einnahmen ×1,5"],
  tiki: ["+1 tikitexto", "+1 tikitexto", "+1 tikitexto", "+1 tikitexto", "+1 tikitexto", "+1 Tikitexto"],
  completado: ["¡Cantera completada! Eres una leyenda", "Academy complete! You are a legend", "Base completa! Você é uma lenda", "Centre terminé ! Tu es une légende", "Vivaio completato! Sei una leggenda", "Akademie geschafft! Du bist eine Legende"],
  seguir: ["Seguir jugando", "Keep playing", "Continuar", "Continuer", "Continua", "Weiterspielen"],
  cerrar: ["Cerrar", "Close", "Fechar", "Fermer", "Chiudi", "Schließen"],
  reclamar: ["Reclamar", "Claim", "Resgatar", "Réclamer", "Riscatta", "Abholen"],
  max: ["Máx.", "Max", "Máx.", "Max", "Max", "Max"],
  nivel: ["Nivel {n}", "Level {n}", "Nível {n}", "Niveau {n}", "Livello {n}", "Stufe {n}"],
  bloq: ["Se desbloquea en la división {n}", "Unlocks in division {n}", "Libera na divisão {n}", "Débloqué en division {n}", "Si sblocca nella divisione {n}", "Ab Liga {n}"],
  ojeTope: ["Asciende para mejorar al ojeador", "Get promoted to upgrade the scout", "Suba de divisão para melhorar o olheiro", "Monte pour améliorer le recruteur", "Sali di divisione per migliorare l’osservatore", "Steig auf, um den Scout zu verbessern"],
  record: ["¡Nuevo récord: nivel {n}!", "New record: level {n}!", "Novo recorde: nível {n}!", "Nouveau record : niveau {n} !", "Nuovo record: livello {n}!", "Neuer Rekord: Stufe {n}!"],
  combo: ["COMBO", "COMBO", "COMBO", "COMBO", "COMBO", "COMBO"],
  musica: ["Música", "Music", "Música", "Musique", "Musica", "Musik"],
  h1: ["Toca FICHAR para fichar a tu primer jugador", "Tap SIGN to recruit your first player", "Toque CONTRATAR para seu primeiro jogador", "Touche RECRUTER pour ton premier joueur", "Tocca INGAGGIA per il primo giocatore", "Tippe HOLEN für deinen ersten Spieler"],
  h2: ["Arrastra un jugador encima de otro igual para fusionarlos", "Drag a player onto an identical one to merge them", "Arraste um jogador sobre outro igual para fundi-los", "Glisse un joueur sur un joueur identique pour les fusionner", "Trascina un giocatore su uno uguale per fonderli", "Zieh einen Spieler auf einen gleichen, um sie zu verschmelzen"],
  h3: ["Toca a tus jugadores para ganar monedas extra", "Tap your players for extra coins", "Toque nos jogadores para ganhar moedas extras", "Touche tes joueurs pour gagner des pièces en plus", "Tocca i giocatori per monete extra", "Tippe deine Spieler an für Extramünzen"],
  h4: ["Cuando el balón del partido esté listo, ¡juega para ascender!", "When the match is ready, play to get promoted!", "Quando a partida estiver pronta, jogue para subir!", "Quand le match est prêt, joue pour monter !", "Quando la partita è pronta, gioca per salire!", "Wenn das Spiel bereit ist, spiel für den Aufstieg!"],
  up_ent: ["Entrenador", "Coach", "Treinador", "Entraîneur", "Allenatore", "Trainer"],
  up_ent_d: ["+20 % de ingresos de todo el equipo", "+20% income for the whole team", "+20% de renda para todo o time", "+20 % de revenus pour toute l’équipe", "+20% di entrate per tutta la squadra", "+20 % Einnahmen fürs ganze Team"],
  up_oje: ["Ojeador", "Scout", "Olheiro", "Recruteur", "Osservatore", "Scout"],
  up_oje_d: ["Fichajes de nivel +1 (precio reiniciado)", "Signings at level +1 (price reset)", "Contratações de nível +1 (preço reinicia)", "Recrues de niveau +1 (prix réinitialisé)", "Ingaggi di livello +1 (prezzo azzerato)", "Neuzugänge Stufe +1 (Preis zurückgesetzt)"],
  up_fis: ["Fisio", "Physio", "Fisio", "Kiné", "Fisioterapista", "Physio"],
  up_fis_d: ["+25 % de monedas por cada toque", "+25% coins per tap", "+25% de moedas por toque", "+25 % de pièces par toucher", "+25% di monete per tocco", "+25 % Münzen pro Tipp"],
  up_cam: ["Ampliar campo", "Bigger pitch", "Ampliar campo", "Agrandir le terrain", "Allarga il campo", "Größeres Feld"],
  up_cam_d: ["+1 hueco en el campo (los del campo producen)", "+1 slot on the pitch (pitch players earn)", "+1 vaga no campo (os do campo produzem)", "+1 place sur le terrain (ceux du terrain rapportent)", "+1 posto in campo (chi è in campo produce)", "+1 Feldplatz (Feldspieler verdienen)"],
  up_asi: ["Asistente", "Assistant", "Assistente", "Assistant", "Assistente", "Assistent"],
  up_asi_d: ["Fusiona jugadores iguales él solo cada {n} s", "Merges identical players by itself every {n} s", "Funde jogadores iguais sozinho a cada {n} s", "Fusionne seul des joueurs identiques toutes les {n} s", "Fonde da solo giocatori uguali ogni {n} s", "Verschmilzt gleiche Spieler alle {n} s"],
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
  if (nuevo) Object.assign(S, { v: 1, mon: 12, fl: 1, n: 0, ent: 0, fis: 0, cam: 0, asi: 0, d: 0, dm: 0, w: 0, mus: true, sid: 1,
    p: new Array(12).fill(null), b: new Array(C.BANCO).fill(null), best: 1, regT: 0, ptT: 0, st: { fus: 0, fich: 0, tap: 0, par: 0, gan: 0, oro: 0, obj: 0 }, mis: null, hint: 0, t: Date.now() });
  S.p = S.p || new Array(12).fill(null); S.b = S.b || new Array(C.BANCO).fill(null); S.st = S.st || { fus: 0, fich: 0, tap: 0, par: 0, gan: 0, oro: 0, obj: 0 };

  /* ───── economía ───── */
  const huecos = () => 9 + S.cam;
  const inc = (q) => C.INC0 * Math.pow(C.G, q.L - 1) * (q.g ? 2 : 1);
  const mult = () => (1 + C.ENT * S.ent) * Math.pow(C.DIVM, S.d) * (R.boost > 0 ? 2 : 1);
  const porSeg = (sinBoost) => { let s = 0; for (let i = 0; i < huecos(); i++) if (S.p[i]) s += inc(S.p[i]); return s * (1 + C.ENT * S.ent) * Math.pow(C.DIVM, S.d) * (!sinBoost && R.boost > 0 ? 2 : 1); };
  const precioFichar = () => C.PRICE0 * Math.pow(C.G, S.fl - 1) * Math.pow(C.PGROW, S.n);
  const fuerza = () => { let f = 0; for (let i = 0; i < huecos(); i++) { const q = S.p[i]; if (q) f += Math.pow(2, q.L) * (q.g ? 1.5 : 1); } return f; };
  const probGanar = () => { const f = fuerza(), r = rival(S.d); return f * f / (f * f + r * r); };
  const MEJ = {
    ent: { precio: () => C.ENT0 * Math.pow(C.ENG, S.ent), lvl: () => S.ent, max: 200, ok: () => true },
    oje: { precio: () => C.OJ0 * Math.pow(C.OJG, S.fl), lvl: () => S.fl, max: 40, ok: () => S.fl < ojeMax(S.d) },
    fis: { precio: () => C.FIS0 * Math.pow(C.FIG, S.fis), lvl: () => S.fis, max: C.FISMAX, ok: () => true },
    cam: { precio: () => C.CAM0 * Math.pow(C.CAMG, S.cam), lvl: () => S.cam, max: 3, ok: () => S.d >= 1 + 2 * S.cam, req: () => 2 + 2 * S.cam },
    asi: { precio: () => C.ASI0 * Math.pow(C.ASIG, S.asi), lvl: () => S.asi, max: 4, ok: () => S.d >= 2, req: () => 3 },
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
    '<div class="cn-liga"><div class="cn-liga__info"><span class="cn-escudo" aria-hidden="true" data-cn-esc></span><div><b data-cn-div></b><span class="cn-prog"><i data-cn-prog></i></span><small data-cn-wins></small></div></div>' +
      '<button type="button" class="cn-partido" data-cn="partido"><span class="cn-partido__bola" aria-hidden="true">⚽</span><b>' + t("partido") + '</b><em data-cn-pt></em><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16" data-cn-ring></circle></svg></button></div>' +
    '<div class="cn-zona"><canvas class="cn-cv" aria-label="Cantera"></canvas>' +
      '<button type="button" class="cn-regalo" data-cn="regalo" aria-label="🎁"><span aria-hidden="true">🎁</span><em data-cn-reg></em></button>' +
      '<div class="cn-boost" data-cn-boost hidden></div><p class="cn-pista" data-cn-hint hidden></p></div>' +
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
  const el = { mon: $("[data-cn-mon]"), ps: $("[data-cn-ps]"), div: $("[data-cn-div]"), prog: $("[data-cn-prog]"), wins: $("[data-cn-wins]"), pt: $("[data-cn-pt]"), ring: $("[data-cn-ring]"), partido: $("[data-cn=partido]"),
    fichar: $("[data-cn=fichar]"), fl: $("[data-cn-fl]"), precio: $("[data-cn-precio]"), reg: $("[data-cn-reg]"), regalo: $("[data-cn=regalo]"), boost: $("[data-cn-boost]"), hint: $("[data-cn-hint]"),
    hoja: $("[data-cn-hoja]"), ht: $("[data-cn-ht]"), hc: $("[data-cn-hc]"), capa: $("[data-cn-capa]"), toast: $("[data-cn-toast]"), pm: $("[data-cn-pm]"), po: $("[data-cn-po]"), mus: $("[data-cn=musica]"), esc: $("[data-cn-esc]") };

  /* ───── medidas del lienzo ───── */
  const M = { W: 0, H: 0, dpr: 1, c: 80, bc: 60, px: 0, py: 0, bx: 0, by: 0, st: 50, rows: 3 };
  function medir() {
    const r = zona.getBoundingClientRect(); M.W = Math.max(200, r.width); M.H = Math.max(240, r.height);
    M.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.round(M.W * M.dpr); cv.height = Math.round(M.H * M.dpr);
    M.rows = Math.ceil(huecos() / 3);
    M.st = Math.max(34, Math.min(80, M.H * 0.09));
    const disp = M.H - M.st - 34, anch = Math.min(M.W - 20, 500);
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

  /* ───── acciones ───── */
  const nuevoJug = (L, gOro) => ({ L, g: gOro ? 1 : 0, id: S.sid++, sk: Math.floor(Math.random() * 1e6) });
  function fichar(gratis) {
    const k = libre();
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
    if (!auto && S.hint === 1) S.hint = 2;
    if (n.L > S.best) record(n.L);
    pintaHud(); guarda();
  }
  function soltar(a, b) {
    if (!b || a === b) return false;
    const A = get(a), B = get(b);
    if (!A) return false;
    if (!B) { put(b, A); put(a, null); au.soltar(); pintaHud(); guarda(); return true; }
    if (B.L === A.L) {
      if (A.L >= cap(S.d)) { toast(t("maxDiv")); au.error(); return false; }
      fusionar(a, b); return true;
    }
    put(a, B); put(b, A); au.soltar(); pintaHud(); guarda(); return true;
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
    if (S.hint === 2 && S.st.tap >= 5) S.hint = 3;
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
    S.ptT = C.PARTIDO;
    const p = probGanar(), gana = forzar === "gana" ? true : forzar === "pierde" ? false : Math.random() < p;
    let a = gana ? 1 + Math.floor(Math.random() * 3) : Math.floor(Math.random() * 2), b = gana ? Math.floor(Math.random() * a) : a + 1 + Math.floor(Math.random() * 2);
    const goles = []; for (let i = 0; i < a; i++) goles.push(0); for (let i = 0; i < b; i++) goles.push(1);
    goles.sort(() => Math.random() - 0.5);
    const ps = porSeg(true);
    R.partido = { gana, a, b, goles, i: 0, t0: performance.now(), premio: Math.max(20, ps * (gana ? 20 : 5)) };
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
    R.partido = null; guarda(); pintaHud();
    if (asc) ascender(); else cerrarCapa();
  }
  function ascender() {
    S.d++; S.w = 0;
    let tk = false;
    if (S.d > S.dm) { S.dm = S.d; tk = true; try { api.tiki(); } catch (e) { /* sin tikitexto */ } }
    medir(); guarda(); pintaHud();
    au.ascenso(); for (let i = 0; i < 4; i++) setTimeout(() => confeti(M.W * (0.2 + 0.2 * i), M.H * 0.3, 60, M.c), i * 220);
    const fin = S.d >= C.DIVS - 1;
    el.capa.innerHTML = '<div class="cn-modal cn-modal--asc"><p class="cn-modal__kick">' + t("ascenso") + '</p><div class="cn-copa" aria-hidden="true">🏆</div><h2>' + t("ahora", { x: DIV[S.d][L] }) + '</h2>' +
      '<p>' + t("desbloq", { n: cap(S.d) }) + '</p>' + (tk ? '<p class="cn-tiki">⚡ ' + t("tiki") + '</p>' : '') + (fin ? '<p class="cn-fin">' + t("completado") + '</p>' : '') +
      '<button type="button" class="cn-bt" data-cn="capa-x">' + t("seguir") + '</button></div>';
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
    if (!libre()) { toast(t("sinSitio")); au.error(); return false; }
    S.regT = C.REGALO; fichar(true); toast(t("regaloOk"), "ok"); return true;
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
  const CIELOS = [["#4fc3ff", "#b8ecff"], ["#3aa8ff", "#a8e4ff"], ["#2f8cff", "#ffd1a8"], ["#ff7a59", "#ffc38a"], ["#ff5f8f", "#ffb36b"], ["#6b3fd6", "#ff7aa8"], ["#2a1d6e", "#7a3fd6"], ["#141447", "#4b2a9e"], ["#0b0b2e", "#2c1a6b"], ["#08061e", "#3d1260"]];
  function fondo(ts) {
    const d = Math.min(9, S.d), cs = CIELOS[d];
    let gr = g.createLinearGradient(0, 0, 0, M.st + 20); gr.addColorStop(0, cs[0]); gr.addColorStop(1, cs[1]);
    g.fillStyle = gr; g.fillRect(0, 0, M.W, M.st + 20);
    if (d >= 6) { g.fillStyle = "#fff"; for (let i = 0; i < 26; i++) { const x = (i * 97.3) % M.W, y = (i * 37.7) % (M.st * 0.5); g.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(ts / 700 + i)); g.fillRect(x, y, 1.5, 1.5); } g.globalAlpha = 1; }
    /* grada: filas de público que salta */
    const filas = 3 + Math.min(3, Math.floor(d / 2)), fh = (M.st - 6) / filas;
    for (let f = 0; f < filas; f++) {
      const y = M.st * 0.35 + f * fh * 0.9;
      g.fillStyle = f % 2 ? "rgba(20,20,60,.55)" : "rgba(30,30,80,.55)"; g.fillRect(0, y, M.W, fh);
      const n = Math.floor(M.W / (8 - Math.min(3, d * 0.4))), dens = 0.35 + d * 0.065;
      for (let i = 0; i < n; i++) {
        if (((i * 7919 + f * 131) % 100) / 100 > dens) continue;
        const x = (i + 0.5) * (M.W / n), salta = Math.max(0, Math.sin(ts / 170 + i * 1.7 + f)) * (R.partido || R.boost > 0 ? 4 : 1.6);
        g.fillStyle = PALETA[(i * 3 + f * 5) % 10]; g.beginPath(); g.arc(x, y + fh * 0.55 - salta, Math.max(1.6, fh * 0.22), 0, 6.283); g.fill();
      }
    }
    /* focos */
    if (d >= 3) for (const fx of [0.08, 0.92]) {
      const x = M.W * fx, y = M.st * 0.18;
      gr = g.createRadialGradient(x, y, 0, x, y, M.st * 1.6); gr.addColorStop(0, "rgba(255,255,220,.55)"); gr.addColorStop(1, "rgba(255,255,220,0)");
      g.fillStyle = gr; g.fillRect(x - M.st * 1.6, 0, M.st * 3.2, M.st * 2);
      g.fillStyle = "#fffbe0"; rr(x - 9, y - 4, 18, 8, 3); g.fill();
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
  function jugador(q, cx, cy, s, ts, opts) {
    const f = fase[q.id] || {}, ph = (q.sk % 628) / 100, o = opts || {};
    const pop = f.pop ? 1 + Math.sin(Math.min(1, 1 - f.pop) * Math.PI) * 0.25 * (f.pop > 0 ? 1 : 0) : 1;
    const esc = s / 100 * pop * (o.arr ? 1.15 : 1), bob = reducido ? 0 : Math.sin(ts / 260 + ph) * 2.2 - (f.hop || 0) * 14 - (f.kick || 0) * 6;
    const col = colorNivel(q.L), patron = Math.floor((q.L - 1) / 12) % 3, piel = PIEL[q.sk % 5], pelo = PELO[(q.sk >> 3) % 7], estilo = (q.sk >> 6) % 6;
    g.save(); g.translate(cx, cy + 6 * esc); g.scale(esc, esc);
    /* aura de los niveles altos */
    if (q.L >= 16 || q.g) {
      const a = q.g ? "#ffd23a" : col, rad = 46 + Math.sin(ts / 300 + ph) * 3;
      const gr = g.createRadialGradient(0, 0, 10, 0, 0, rad); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.6, hexA(a, 0.0)); gr.addColorStop(0.85, hexA(a, 0.45)); gr.addColorStop(1, hexA(a, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rad, 0, 6.283); g.fill();
    }
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(0, 40, 22, 6, 0, 0, 6.283); g.fill();
    g.translate(0, bob);
    /* piernas y botas */
    const bota = q.L >= 12 ? "#ffd23a" : "#141414";
    for (const sx of [-1, 1]) {
      g.fillStyle = col; rr(sx * 9 - 4.5, 18, 9, 16, 3); g.fill();
      g.fillStyle = "#fff"; g.fillRect(sx * 9 - 4.5, 24, 9, 3);
      g.fillStyle = bota; rr(sx * 9 - 6 + (sx > 0 ? 1 : -1), 32, 12, 6, 3); g.fill();
    }
    /* pantalón */
    g.fillStyle = patron === 1 ? "#fff" : "#1c2340"; rr(-14, 8, 28, 13, 4); g.fill();
    /* camiseta */
    g.fillStyle = col; rr(-17, -14, 34, 26, 8); g.fill();
    if (patron === 1) { g.fillStyle = "rgba(255,255,255,.55)"; for (let i = -12; i <= 12; i += 8) g.fillRect(i - 2, -13, 4, 24); }
    if (patron === 2) { g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(-17, -4, 34, 6); }
    if (q.g) { g.strokeStyle = "#ffd23a"; g.lineWidth = 2.5; rr(-17, -14, 34, 26, 8); g.stroke(); }
    g.fillStyle = contraste(col); g.font = "900 13px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(q.L), 0, 0);
    /* brazos */
    g.fillStyle = col; g.beginPath(); g.arc(-19, -6, 5.5, 0, 6.283); g.arc(19, -6, 5.5, 0, 6.283); g.fill();
    g.fillStyle = piel; g.beginPath(); g.arc(-20, 3, 4, 0, 6.283); g.arc(20, 3, 4, 0, 6.283); g.fill();
    if (q.L >= 8) { g.fillStyle = "#fff"; g.fillRect(-23, -1, 6, 3); g.fillRect(17, -1, 6, 3); }
    /* cabeza */
    g.fillStyle = piel; g.beginPath(); g.arc(0, -27, 15, 0, 6.283); g.fill();
    g.fillStyle = pelo; g.beginPath();
    if (estilo === 0) { g.arc(0, -30, 15, Math.PI * 1.05, Math.PI * 1.95); g.fill(); }
    else if (estilo === 1) { for (let i = -2; i <= 2; i++) { g.moveTo(i * 6 - 4, -36); g.lineTo(i * 6, -47); g.lineTo(i * 6 + 4, -36); } g.fill(); g.beginPath(); g.arc(0, -31, 14, Math.PI, 0); g.fill(); }
    else if (estilo === 2) { g.arc(0, -33, 17, 0, 6.283); g.fill(); }
    else if (estilo === 3) { g.arc(0, -31, 15.5, Math.PI * 0.95, Math.PI * 2.05); g.fill(); g.fillRect(-15, -31, 4, 14); g.fillRect(11, -31, 4, 14); }
    else if (estilo === 4) { g.arc(0, -36, 6, 0, 6.283); g.fill(); g.beginPath(); g.arc(0, -29, 15, Math.PI * 1.15, Math.PI * 1.85); g.fill(); }
    else { g.arc(0, -30, 15, Math.PI * 1.1, Math.PI * 1.9); g.fill(); g.fillStyle = col; g.fillRect(-15, -36, 30, 4); }
    if (q.L >= 20) { g.fillStyle = "#fff"; g.fillRect(-15, -35, 30, 3.5); g.fillStyle = "#ffd23a"; star(0, -33.5, 3); }
    /* cara */
    g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(-5, -26, 1.9, 0, 6.283); g.arc(5, -26, 1.9, 0, 6.283); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(-4.4, -26.6, 0.7, 0, 6.283); g.arc(5.6, -26.6, 0.7, 0, 6.283); g.fill();
    g.strokeStyle = "#7a3a24"; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -21, 4.5, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = "rgba(255,90,90,.35)"; g.beginPath(); g.arc(-9, -21, 2.6, 0, 6.283); g.arc(9, -21, 2.6, 0, 6.283); g.fill();
    if (q.L >= 30) { g.fillStyle = "#ffd23a"; g.beginPath(); g.moveTo(-11, -44); g.lineTo(-11, -52); g.lineTo(-5.5, -47); g.lineTo(0, -54); g.lineTo(5.5, -47); g.lineTo(11, -52); g.lineTo(11, -44); g.closePath(); g.fill(); }
    /* balón con toques */
    if (!o.sinBalon) {
      const bh = reducido ? 0 : Math.abs(Math.sin(ts / 330 + ph)) * 16 + (f.kick || 0) * 30;
      balon(18, 34 - bh, 5.5);
    }
    g.restore();
    /* insignia de nivel */
    if (!o.sinChapa) {
      const r = s * 0.15, x = cx - s * 0.36, y = cy - s * 0.34;
      g.fillStyle = q.g ? "#ffd23a" : "#0c1238"; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
      g.lineWidth = 2; g.strokeStyle = col; g.stroke();
      g.fillStyle = q.g ? "#2b1b00" : "#fff"; g.font = "900 " + Math.round(r * 1.05) + "px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(q.L), x, y + 0.5);
    }
    if (q.g && !reducido) { g.fillStyle = "#fff"; for (let i = 0; i < 3; i++) { const a = ts / 500 + i * 2.1; g.globalAlpha = 0.5 + 0.5 * Math.sin(ts / 200 + i); star(cx + Math.cos(a) * s * 0.36, cy + Math.sin(a) * s * 0.3, 2.4); } g.globalAlpha = 1; }
  }
  function balon(x, y, r) {
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
    g.strokeStyle = "#222"; g.lineWidth = 0.8; g.stroke();
    g.fillStyle = "#222"; g.beginPath(); g.arc(x, y, r * 0.35, 0, 6.283); g.fill();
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
    if (D.mov) soltar(k, hueco(D.x, D.y)); else tocar(k);
  };
  cv.addEventListener("pointerup", fin); cv.addEventListener("pointercancel", (e) => { if (e.pointerId === D.id) D.k = null; });

  /* ───── interfaz ───── */
  function pintaHud() {
    el.ps.textContent = "+" + fmt(porSeg()) + "/s";
    el.div.textContent = t("division") + " " + (S.d + 1) + " · " + DIV[S.d][L];
    const need = victorias(S.d); el.prog.style.width = (S.d >= C.DIVS - 1 ? 100 : Math.min(100, S.w / need * 100)) + "%";
    el.wins.textContent = S.d >= C.DIVS - 1 ? "★ " + DIV[S.d][L] : S.w + "/" + need + " " + t("vic");
    el.esc.textContent = String(S.d + 1); el.esc.style.setProperty("--c", PALETA[S.d % PALETA.length]);
    el.fl.textContent = t("nv") + " " + S.fl; el.precio.textContent = fmt(precioFichar());
    el.fichar.classList.toggle("cn-off", S.mon < precioFichar() || !libre());
    let pm = false; for (const id in MEJ) { const m = MEJ[id]; if (m.lvl() < m.max && m.ok() && S.mon >= m.precio()) pm = true; } el.pm.hidden = !pm;
    el.po.hidden = !misiones().some((m) => progreso(m) >= m.n);
    el.mus.setAttribute("aria-pressed", S.mus ? "true" : "false"); el.mus.classList.toggle("cn-ic--off", !S.mus);
    medirSiCambia();
  }
  let ultHuecos = huecos(); function medirSiCambia() { if (ultHuecos !== huecos()) { ultHuecos = huecos(); medir(); } }
  function abreHoja(cual) { R.sheet = cual; el.hoja.hidden = false; if (cual === "mejoras") hojaMejoras(); else hojaObjetivos(); }
  function cierraHoja() { R.sheet = null; el.hoja.hidden = true; }
  function hojaMejoras() {
    el.ht.textContent = t("mejoras");
    const ico = { ent: "📋", oje: "🔭", fis: "💆", cam: "🏟️", asi: "🤝" };
    let h = '<ul class="cn-lista">';
    for (const id of ["ent", "oje", "fis", "cam", "asi"]) {
      const m = MEJ[id], lv = m.lvl(), max = lv >= m.max, ok = m.ok(), pr = m.precio(), puede = !max && ok && S.mon >= pr;
      let d = t("up_" + id + "_d", { n: C.ASI[Math.min(4, S.asi + 1)] });
      if (!ok && !max) d = id === "oje" ? t("ojeTope") : t("bloq", { n: m.req ? m.req() : 3 });
      h += '<li class="cn-item' + (puede ? " cn-item--ok" : "") + '"><span class="cn-item__ico" aria-hidden="true">' + ico[id] + '</span><span class="cn-item__txt"><b>' + t("up_" + id) +
        ' <small>' + (id === "oje" ? t("nv") + " " + lv : t("nivel", { n: lv })) + '</small></b><small>' + d + '</small></span>' +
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
  function capaPartido(p) {
    const r = RIVALES[S.d];
    el.capa.innerHTML = '<div class="cn-modal cn-modal--par"><div class="cn-marcador"><span class="cn-eq cn-eq--yo"><i style="--c:' + PALETA[S.d % PALETA.length] + '">' + (S.d + 1) + '</i>Cantera</span>' +
      '<b class="cn-goles"><span data-g0>0</span>–<span data-g1>0</span></b><span class="cn-eq"><i style="--c:#ff3b6b">R</i>' + r + '</span></div>' +
      '<div class="cn-campito" aria-hidden="true"><span class="cn-campito__bola"></span></div>' +
      '<p class="cn-prob">' + t("prob") + ': <b>' + Math.round(p * 100) + ' %</b> · ' + t("fuerza") + ' ' + fmt(fuerza()) + ' vs ' + fmt(rival(S.d)) + '</p>' +
      '<p class="cn-res" data-res></p><button type="button" class="cn-bt" data-cn="capa-x" hidden>' + t("seguir") + '</button></div>';
    el.capa.hidden = false;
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
    const b = e.target.closest("[data-cn],[data-cn-up],[data-cn-mis]"); if (!b) { if (e.target === el.hoja) cierraHoja(); return; }
    au.despierta();
    if (b.dataset.cnUp) { mejorar(b.dataset.cnUp); return; }
    if (b.dataset.cnMis) { reclamar(+b.dataset.cnMis); return; }
    const a = b.dataset.cn;
    if (a === "salir") cerrar();
    else if (a === "fichar") fichar();
    else if (a === "mejoras") abreHoja("mejoras");
    else if (a === "objetivos") abreHoja("objetivos");
    else if (a === "hoja-x") cierraHoja();
    else if (a === "partido") jugarPartido();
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
    if (!R.oroB) { R.oroT -= dt; if (R.oroT <= 0) { R.oroT = 45 + Math.random() * 45; lanzaOro(); } }
    else { const o = R.oroB; o.t += dt; o.x += o.vx * dt; o.y = o.y0 + Math.sin(o.t * 3 + o.ph) * M.c * 0.35; if (o.x < -60 || o.x > M.W + 60) R.oroB = null; }
    /* asistente */
    if (S.asi) { R.asiT += dt; if (R.asiT >= C.ASI[S.asi]) { R.asiT = 0; asistente(); } }
    /* partido en curso */
    const P = R.partido;
    if (P) {
      const tt = (ts - P.t0) / 1000, dur = 3.6, tg = P.goles.length;
      while (P.i < tg && tt > 0.5 + (P.i + 1) * dur / (tg + 1)) {
        const quien = P.goles[P.i++], s0 = el.capa.querySelector("[data-g" + quien + "]");
        if (s0) { s0.textContent = String(+s0.textContent + 1); s0.classList.remove("cn-pum"); void s0.offsetWidth; s0.classList.add("cn-pum"); }
        if (quien === 0) au.gol(); else au.abucheo();
      }
      if (tt > dur + 0.7 && !P.fin) {
        P.fin = true; const res = el.capa.querySelector("[data-res]"), bt = el.capa.querySelector("[data-cn=capa-x]");
        if (res) { res.innerHTML = (P.gana ? "<b class='cn-v'>" + t("gana") + "</b>" : "<b class='cn-d'>" + t("pierde") + "</b>") + "<span>" + t("premio") + ": <span class='cn-moneda cn-moneda--s'></span>" + fmt(P.premio) + "</span>"; }
        if (bt) { bt.hidden = false; bt.focus(); }
        if (P.gana) { au.ovacion(1.2); confeti(M.W / 2, M.H * 0.3, 50, M.c); }
      }
    }
    /* partículas */
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.vida) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.tipo === "c" ? 420 : 120) * dt; p.vx *= 0.99; if (p.rot !== undefined) p.rot += p.vr * dt; }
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
    const pr = S.ptT / C.PARTIDO; el.ring.style.strokeDashoffset = String(100.5 * pr);
    el.partido.classList.toggle("cn-listo", S.ptT <= 0); el.pt.textContent = S.ptT > 0 ? Math.ceil(S.ptT) + " s" : t("jugar");
    el.regalo.classList.toggle("cn-listo", S.regT <= 0); el.reg.textContent = S.regT > 0 ? Math.floor(S.regT / 60) + ":" + String(Math.floor(S.regT % 60)).padStart(2, "0") : "!";
    el.boost.hidden = !(R.boost > 0); if (R.boost > 0) el.boost.textContent = "×2 · " + Math.ceil(R.boost) + " s";
    const hs = ["h1", "h2", "h3", "h4"][S.hint]; el.hint.hidden = !hs || !!R.partido; if (hs) el.hint.textContent = hs ? t(hs) : "";
    if (S.hint === 3 && S.st.par > 0) S.hint = 4;
  }
  let hudT = 0;
  function bucle(ts) {
    if (!R.abierto) return;
    R.raf = requestAnimationFrame(bucle);
    const dt = Math.min(0.1, R.last ? (ts - R.last) / 1000 : 0.016); R.last = ts;
    paso(dt, ts); dibuja(ts);
    hudT += dt; hud(dt); if (hudT > 0.5) { hudT = 0; pintaHud(); }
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
    S, R, C, cerrar, fichar, soltar, tocar, mejorar, jugarPartido, finPartido, regalo, reclamar, misiones, progreso, porSeg, precioFichar, fuerza, probGanar,
    cap, victorias, rival, lanzaOro: () => { lanzaOro(); return R.oroB; }, cogeOro, paso: (dt) => paso(dt, performance.now()), medir, M, rect,
  };
}
