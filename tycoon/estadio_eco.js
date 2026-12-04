/* ESTADIO TYCOON · economía pura (sin DOM): capacidad, demanda, ingresos y precios.
   La usan estadio.js (el juego) y los tests / la simulación con bot. Todo son fórmulas: nada que traducir ni dibujar aquí. */

export const E = {
  CICLO: 20,            // un día de partido cada 20 s…
  PARTIDO: 16,          // …de los que 16 s son de partido (entra la gente y se factura) y 4 s de descanso
  CAP0: 20,             // campo de barrio: 20 personas de pie sin construir nada
  DEM0: 30,             // aficionados que quieren venir con el atractivo base
  SEAT: [0, 40, 120, 400, 1500, 6000, 25000],   // aforo de cada grada según su nivel (0-6)
  PRIMA: 2.2,           // tope del sobreprecio cuando hay más demanda que aforo (entradas agotadas)
  ENT0: 2,              // euros de entrada por aficionado al empezar
  TOQUE: 0.4,           // un toque a la grada = 0,4 s de ingresos (más con las peñas ultra)
  ENTT: 10, ULTT: 14,   // la taquilla y las peñas cuestan ≈ 10-14 s de ingresos (suelo: c0·1,12^nivel)
};

/* g = grupo en la hoja de construir; max = nivel máximo; c0·cg^(n-1) = precio del nivel n; req = niveles que hay que tener antes */
export const ITEMS = {
  sur:       { g: "gradas", ico: "🟥", max: 6, c0: 25,    cg: 3.3, req: {}, t: [10, 40, 120, 360, 900, 1500] },
  norte:     { g: "gradas", ico: "🟦", max: 6, c0: 70,    cg: 3.3, req: { sur: 1 }, t: [10, 40, 120, 360, 900, 1500] },
  este:      { g: "gradas", ico: "🟩", max: 6, c0: 190,   cg: 3.3, req: { sur: 2 }, t: [10, 40, 120, 360, 900, 1500] },
  oeste:     { g: "gradas", ico: "🟨", max: 6, c0: 520,   cg: 3.3, req: { norte: 2, este: 1 }, t: [10, 40, 120, 360, 900, 1500] },
  bar:       { g: "serv",   ico: "🍺", max: 6, c0: 90,    cg: 3.2, req: { sur: 1 }, fan: [0, 1.2, 2.6, 5.5, 12, 26, 56], t: [8, 30, 100, 300, 700, 1200] },
  tienda:    { g: "serv",   ico: "🧣", max: 6, c0: 420,   cg: 3.2, req: { bar: 1, norte: 1 }, fan: [0, 2.2, 4.8, 10, 22, 48, 104], t: [8, 30, 100, 300, 700, 1200] },
  parking:   { g: "serv",   ico: "🅿️", max: 6, c0: 1600,  cg: 3.2, req: { sur: 3 }, fan: [0, 3.5, 7.5, 16, 34, 74, 160], t: [8, 30, 100, 300, 700, 1200] },
  cesped:    { g: "atr",    ico: "🌱", max: 8, c0: 45,    cg: 2.5, req: {}, mult: 1.16, t: [3, 6, 12, 25, 50, 100, 200, 400] },
  focos:     { g: "atr",    ico: "💡", max: 5, c0: 650,   cg: 3.5, req: { norte: 1 }, mult: 1.3, t: [20, 70, 200, 450, 900] },
  marcador:  { g: "atr",    ico: "📟", max: 5, c0: 2800,  cg: 3.5, req: { focos: 1, este: 1 }, mult: 1.35, t: [30, 110, 320, 700, 1200] },
  pantallas: { g: "atr",    ico: "📺", max: 5, c0: 13000, cg: 3.7, req: { marcador: 1, oeste: 1 }, mult: 1.4, t: [40, 150, 420, 900, 1500] },
  marketing: { g: "atr",    ico: "📣", max: 60, c0: 160,  cg: 1.38, req: { sur: 1 }, mult: 1.12 },   // sin obra: efecto inmediato
};
export const ORDEN = ["sur", "norte", "este", "oeste", "bar", "tienda", "parking", "cesped", "focos", "marcador", "pantallas", "marketing"];

export const lv = (S, id) => (S.n && S.n[id]) || 0;
export const cap = (S) => { let c = E.CAP0; for (const id of ["sur", "norte", "este", "oeste"]) c += E.SEAT[lv(S, id)]; return c; };
export const atractivo = (S) => { let a = 1; for (const id of ORDEN) { const it = ITEMS[id]; if (it.mult) a *= Math.pow(it.mult, lv(S, id)); } return a; };
export const demanda = (S) => E.DEM0 * atractivo(S);
export const asistencia = (S) => Math.min(cap(S), demanda(S));
/* sobreprecio cuando la demanda supera el aforo: «entradas agotadas» */
export const prima = (S) => Math.max(1, Math.min(E.PRIMA, Math.sqrt(demanda(S) / cap(S))));
export const entrada = (S) => E.ENT0 * Math.pow(1.07, S.tq || 0);
export const porFan = (S) => { let p = entrada(S); for (const id of ["bar", "tienda", "parking"]) p += ITEMS[id].fan[lv(S, id)]; return p * prima(S); };
export const porPartido = (S) => partido(S).total;          // partido de liga normal y sin lluvia (la media que se usa en todo)
export const porSeg = (S) => porPartido(S) / E.CICLO;                 // media, contando el descanso
export const valorToque = (S) => porSeg(S) * (E.TOQUE + 0.1 * (S.ul || 0));

/* ───── decisiones y variedad (4-dic-2026) ─────
   Precios del estadio (−2…+2: entrada, bar, tienda y aparcamiento): más caros = más dinero por aficionado pero quiere venir menos gente. */
export const PRECIOS = [{ p: 0.6, d: 1.8 }, { p: 0.8, d: 1.32 }, { p: 1, d: 1 }, { p: 1.3, d: 0.7 }, { p: 1.65, d: 0.5 }];   // p·d: 1,08 · 1,06 · 1 · 0,91 · 0,83 → con asientos libres bajar compensa; con lleno, subir
export const pol = (S) => PRECIOS[2 + Math.max(-2, Math.min(2, S.pp || 0))];
/* tipos de partido: cuánta gente quiere venir respecto a uno de liga, y lo a menudo que tocan */
export const TIPOS = { amis: { d: 0.75, w: 0.16, ico: "🤝" }, liga: { d: 1, w: 0.58, ico: "⚽" }, derbi: { d: 1.6, w: 0.18, ico: "🔥" }, copa: { d: 2.3, w: 0.08, ico: "🏆" } };
export const LLUVIA = 0.55;       // con lluvia, del público sin techo solo viene el 55 %
export const TECHO = 4;           // las gradas tienen techo desde el nivel 4
export const cubierto = (S) => { const c = cap(S); let s = 0; for (const id of ["sur", "norte", "este", "oeste"]) if (lv(S, id) >= TECHO) s += E.SEAT[lv(S, id)]; return c ? s / c : 0; };
/* estrellas de los estadios anteriores: +25 % de ingresos cada una, para siempre */
export const ESTRELLA = 0.25;
export const multEstrellas = (S) => 1 + ESTRELLA * (S.es || 0);
/* desglose completo de un partido: ctx = { tipo, lluvia } */
export function partido(S, ctx) {
  ctx = ctx || {};
  const P = pol(S), tp = TIPOS[ctx.tipo] || TIPOS.liga, c = cap(S), dem = demanda(S) * P.d * tp.d;
  let asis = Math.min(c, dem);
  const llueve = !!ctx.lluvia, cu = cubierto(S);
  if (llueve) asis *= cu + (1 - cu) * LLUVIA;
  const pr = Math.max(1, Math.min(E.PRIMA, Math.sqrt(dem / c))), k = asis * pr * multEstrellas(S) * P.p;   // los precios valen para entrada, bar, tienda y aparcamiento
  const r = { asis, cap: c, dem, lleno: asis >= c * 0.98, fuera: Math.max(0, dem - c), prima: pr, cub: cu, lluvia: llueve, tipo: ctx.tipo || "liga",
    ent: entrada(S) * k, bar: ITEMS.bar.fan[lv(S, "bar")] * k, tienda: ITEMS.tienda.fan[lv(S, "tienda")] * k, parking: ITEMS.parking.fan[lv(S, "parking")] * k };
  r.total = r.ent + r.bar + r.tienda + r.parking;
  return r;
}
/* estadio nuevo: con 20.000 de aforo se puede empezar de cero a cambio de estrellas (2, o 3 con 50.000) */
export const NUEVO_MIN = 20000;
export const estrellasGana = (S) => (cap(S) >= 50000 ? 3 : cap(S) >= NUEVO_MIN ? 2 : 0);

/* niveles «recomendados» de taquilla y peñas según lo construido: pasados esos, cada nivel sale un 10 % más caro */
export const construido = (S) => ORDEN.reduce((a, id) => a + lv(S, id), 0);
export const tqMax = (S) => 4 + 2 * construido(S);
export const ulMax = (S) => 4 + construido(S);
const pasado = (n, max) => Math.pow(1.16, Math.max(0, n - max));

export const cumple = (S, id) => Object.keys(ITEMS[id].req).every((k) => lv(S, k) >= ITEMS[id].req[k]);
export const precio = (S, id) => {
  if (id === "tq") return Math.max(30 * Math.pow(1.12, S.tq || 0), porSeg(S) * E.ENTT * (1 + (S.tq || 0) / 100)) * pasado(S.tq || 0, tqMax(S));
  if (id === "ul") return Math.max(80 * Math.pow(1.12, S.ul || 0), porSeg(S) * E.ULTT * (1 + (S.ul || 0) / 100)) * pasado(S.ul || 0, ulMax(S));
  const it = ITEMS[id]; return it.c0 * Math.pow(it.cg, lv(S, id));
};
export const nivelDe = (S, id) => (id === "tq" ? S.tq || 0 : id === "ul" ? S.ul || 0 : lv(S, id));
export const TQ_MAX = 80, UL_MAX = 50;
export const maxDe = (id) => (id === "tq" ? TQ_MAX : id === "ul" ? UL_MAX : ITEMS[id].max);
/* obras: lo que se paga empieza una obra de t[nivel] segundos (también sin conexión); el nivel sube al terminar. Marketing, taquilla y peñas son inmediatos. */
export const enObra = (S, id) => !!(S.ob && S.ob[id]);
export const duracion = (id, nivelNuevo) => { const it = ITEMS[id]; return it.t ? it.t[nivelNuevo - 1] : 0; };
export const disponible = (S, id) => (id === "tq" ? (S.tq || 0) < TQ_MAX : id === "ul" ? (S.ul || 0) < UL_MAX : lv(S, id) < ITEMS[id].max && cumple(S, id) && !enObra(S, id));
/* ahora = segundos (Date.now()/1000); devuelve la lista de ids cuya obra acaba de terminar */
export function avanza(S, ahora) {
  const h = [];
  if (S.ob) for (const id of Object.keys(S.ob)) if (ahora >= S.ob[id].fin) { S.n = S.n || {}; S.n[id] = lv(S, id) + 1; delete S.ob[id]; h.push(id); }
  return h;
}
export function compra(S, id, ahora) {
  const p = precio(S, id);
  if (!disponible(S, id) || S.mon < p) return false;
  S.mon -= p;
  if (id === "tq") S.tq = (S.tq || 0) + 1; else if (id === "ul") S.ul = (S.ul || 0) + 1;
  else {
    const d = duracion(id, lv(S, id) + 1);
    if (d > 0) { S.ob = S.ob || {}; S.ob[id] = { fin: (ahora || 0) + d, dur: d }; } else { S.n = S.n || {}; S.n[id] = lv(S, id) + 1; }
  }
  return true;
}

/* categoría del estadio por aforo: de ahí salen el nombre y los tikitextos de los hitos */
export const CATS = [0, 100, 1000, 5000, 20000, 50000];
export const catDe = (S) => { const c = cap(S); let k = 0; CATS.forEach((m, i) => { if (c >= m) k = i; }); return k; };

/* nombres de las categorías (aforo) en los 6 idiomas; el menú de la luna los lee para mostrar tu estadio */
export const CAT_N = [
  ["Campo de barrio", "Neighbourhood pitch", "Campinho de bairro", "Terrain de quartier", "Campetto di quartiere", "Bolzplatz"],
  ["Estadio municipal", "Municipal stadium", "Estádio municipal", "Stade municipal", "Stadio comunale", "Stadtstadion"],
  ["Estadio regional", "Regional stadium", "Estádio regional", "Stade régional", "Stadio regionale", "Regionalstadion"],
  ["Estadio de primera", "Top-flight stadium", "Estádio de primeira", "Stade de première division", "Stadio di Serie A", "Erstliga-Stadion"],
  ["Gran estadio", "Grand stadium", "Grande estádio", "Grand stade", "Grande stadio", "Großstadion"],
  ["Templo del fútbol", "Temple of football", "Templo do futebol", "Temple du football", "Tempio del calcio", "Tempel des Fußballs"],
];
