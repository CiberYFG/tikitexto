/* TIKITEXTO · Mundo Tycoon (motor común + menú de la luna)
   - abrir(api, raiz, clave): clave "hub" (menú de tycoon) o el id de un tycoon ("cantera").
   - Exporta utilidades comunes: idioma, tx, fmt (números grandes), crearAudio (efectos y música sintetizados),
     offline (ganancias mientras no se juega).
   Todo se dibuja con código: sin imágenes, escudos, fotos ni recursos externos. */

import { CAT_N } from "./estadio_eco.js";
export const LANGS = ["es", "en", "pt", "fr", "it", "de"];
export function idiomaDe(api) {
  const loc = String((api && api.locale) || "es").slice(0, 2).toLowerCase();
  return Math.max(0, LANGS.indexOf(loc));
}
/* tx(tabla, clave, L, vars): tabla[clave] = [es, en, pt, fr, it, de] con {n}, {x}… */
export function tx(T, k, L, v) {
  const e = T[k]; let s = e ? (e[L] || e[0]) : k;
  if (v) for (const q in v) s = s.split("{" + q + "}").join(v[q]);
  return s;
}

/* Números grandes: 999 · 1,2 K · 3,4 M · 5,6 B · 7,8 T · 9,1 aa … */
const SUF = ["", "K", "M", "B", "T"];
export function fmt(n, L) {
  if (!isFinite(n)) return "∞";
  n = Math.max(0, n);
  if (n < 1000) return String(Math.floor(n));
  let e = Math.floor(Math.log10(n) / 3), s;
  if (e < SUF.length) s = SUF[e];
  else { const k = e - SUF.length; s = String.fromCharCode(97 + Math.floor(k / 26) % 26) + String.fromCharCode(97 + k % 26); }
  let v = n / Math.pow(1000, e);
  if (v >= 999.5) { e++; v = n / Math.pow(1000, e); }
  if (e < SUF.length) s = SUF[e];
  else { const k = e - SUF.length; s = String.fromCharCode(97 + Math.floor(k / 26) % 26) + String.fromCharCode(97 + k % 26); }
  const dec = v < 10 ? 2 : v < 100 ? 1 : 0;
  let t = v.toFixed(dec);
  if (L !== 1) t = t.replace(".", ",");
  return t + " " + s;
}

/* Ganancias sin conexión: la mitad de lo que se habría producido, con un tope de horas. */
export function offline(porSeg, segundos, topeH) {
  const s = Math.max(0, Math.min(segundos, (topeH || 3) * 3600));
  return { seg: s, valor: porSeg * s * 0.5 };
}

/* ───────── Sonido: todo sintetizado (respeta api.sonido()) ───────── */
export function crearAudio(api) {
  let ctx = null, master = null, mus = null, musOn = false, musT = 0, paso = 0, prox = 0;
  const ok = () => { try { return api.sonido ? api.sonido() : true; } catch (e) { return true; } };
  function ini() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.55;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
      master.connect(comp); comp.connect(ctx.destination);
      mus = ctx.createGain(); mus.gain.value = 0.0; mus.connect(master);
    } catch (e) { ctx = null; }
    return ctx;
  }
  function despierta() { const c = ini(); if (c && c.state === "suspended") c.resume().catch(() => {}); return c; }
  function tono(f, dur, tipo, vol, f2, cuando, dest) {
    if (!ok()) return; const c = despierta(); if (!c) return;
    const t = c.currentTime + (cuando || 0), o = c.createOscillator(), g = c.createGain();
    o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.05);
  }
  let ruidoBuf = null;
  function ruido(dur, frec, q, vol, cuando, tipoF, dest) {
    if (!ok()) return; const c = despierta(); if (!c) return;
    if (!ruidoBuf) { ruidoBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = c.currentTime + (cuando || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = ruidoBuf; f.type = tipoF || "bandpass"; f.frequency.value = frec || 1200; f.Q.value = q || 1;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + Math.min(0.08, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  const A = {
    despierta,
    moneda(k) { const b = 1320 * Math.pow(1.06, (k || 0) % 12); tono(b, 0.09, "square", 0.05); tono(b * 1.5, 0.16, "square", 0.045, 0, 0.05); },
    toque() { tono(180, 0.08, "sine", 0.28, 70); ruido(0.05, 2600, 2, 0.08); },
    pop() { tono(520, 0.12, "sine", 0.22, 980); },
    coger() { tono(660, 0.06, "triangle", 0.12, 880); },
    soltar() { tono(440, 0.08, "triangle", 0.12, 300); },
    fusion(n) {
      const base = 392 * Math.pow(1.0595, Math.min(24, n || 0));
      [0, 4, 7, 12].forEach((s, i) => tono(base * Math.pow(1.0595, s), 0.22, "square", 0.07, 0, i * 0.055));
      tono(base * 2, 0.4, "sine", 0.12, base * 4, 0.2); ruido(0.25, 6000, 0.8, 0.05, 0.18, "highpass");
    },
    record() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => tono(f, 0.32, "sawtooth", 0.05, 0, i * 0.08));
      [523, 659, 784].forEach((f) => tono(f, 0.9, "triangle", 0.08, 0, 0.42));
      ruido(1.1, 900, 0.6, 0.12, 0.3); },
    compra() { tono(300, 0.12, "triangle", 0.15, 900); ruido(0.12, 3000, 1.5, 0.05); },
    mejora() { [660, 880, 1175].forEach((f, i) => tono(f, 0.16, "square", 0.06, 0, i * 0.06)); },
    error() { tono(160, 0.18, "square", 0.08, 110); },
    silbato() { tono(2350, 0.32, "sine", 0.12); tono(2480, 0.32, "sine", 0.06); ruido(0.32, 2400, 8, 0.05); },
    ovacion(v) { ruido(1.6, 700, 0.5, 0.16 * (v || 1)); ruido(1.4, 1500, 0.7, 0.08 * (v || 1), 0.1); },
    gol() { A.ovacion(1.4); tono(220, 0.9, "sawtooth", 0.05, 0, 0.05); tono(277, 0.9, "sawtooth", 0.04, 0, 0.05); },
    abucheo() { ruido(1.0, 400, 0.8, 0.09); tono(200, 0.6, "sine", 0.04, 140); },
    /* minijuego del partido: cada remate suena a una nota de la escala pentatónica que sube con la racha (siempre afinado) */
    remate(n, perfecto) {
      const PEN = [0, 2, 4, 7, 9], k = Math.max(0, n || 0), semi = PEN[k % 5] + 12 * Math.min(2, Math.floor(k / 5)), f = 523.25 * Math.pow(1.0595, semi);
      tono(160, 0.11, "sine", 0.32, 55); ruido(0.05, 1500, 1.4, 0.1);
      tono(f, 0.38, "triangle", 0.14, 0, 0.03); tono(f * 2, 0.26, "sine", perfecto ? 0.07 : 0.035, 0, 0.03);
      if (perfecto) { tono(f * 3, 0.14, "square", 0.025, 0, 0.05); ruido(0.18, 7000, 0.7, 0.04, 0.04, "highpass"); }
    },
    racha(n) { const b = 659 * Math.pow(1.0595, Math.min(12, n || 0)); [0, 4, 7, 12, 16].forEach((s, i) => tono(b * Math.pow(1.0595, s), 0.2, "square", 0.05, 0, i * 0.045)); tono(b, 0.5, "sine", 0.1, b * 2, 0.2); },
    falla() { tono(210, 0.2, "sawtooth", 0.06, 105); ruido(0.14, 500, 0.9, 0.06); },
    golazo() { A.gol(); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tono(f, 0.22, "square", 0.05, 0, 0.05 + i * 0.06)); ruido(0.5, 6500, 0.6, 0.05, 0.12, "highpass"); },
    pita() { tono(2350, 0.14, "sine", 0.12); tono(2350, 0.14, "sine", 0.12, 0, 0.2); tono(2350, 0.4, "sine", 0.12, 0, 0.4); ruido(0.6, 2400, 8, 0.05); },
    destello() { for (let i = 0; i < 6; i++) tono(1568 * Math.pow(1.122, i), 0.18, "sine", 0.06, 0, i * 0.05); },
    combo(n) { tono(700 + n * 90, 0.08, "square", 0.05); },
    ascenso() {
      const m = [523, 523, 659, 784, 659, 784, 1047];
      m.forEach((f, i) => { tono(f, 0.22, "square", 0.06, 0, i * 0.13); tono(f / 2, 0.22, "triangle", 0.08, 0, i * 0.13); });
      A.ovacion(1.6); },
    /* música de fondo: pequeña melodía alegre en bucle (programada por adelantado) */
    fuego() { ruido(0.6, 260, 0.6, 0.12); tono(90, 0.35, "sine", 0.16, 40); ruido(0.5, 5000, 0.5, 0.04, 0.1, "highpass"); },
    musica(on) {
      musOn = !!on;
      const c = musOn && ok() ? despierta() : ctx;
      if (!c || !mus) return;
      mus.gain.cancelScheduledValues(c.currentTime);
      mus.gain.setTargetAtTime(musOn && ok() ? 0.14 : 0, c.currentTime, 0.3);
      if (musOn && !musT) { prox = c.currentTime + 0.1; musT = setInterval(prog, 90); }
      if (!musOn && musT) { clearInterval(musT); musT = 0; }
    },
    parar() { if (musT) { clearInterval(musT); musT = 0; } if (ctx) { try { ctx.close(); } catch (e) {} } ctx = null; },
  };
  /* I–V–vi–IV en Do mayor, 112 bpm, 16 pasos por compás */
  const ACORDES = [[261.6, 329.6, 392], [196, 246.9, 293.7], [220, 261.6, 329.6], [174.6, 220, 261.6]];
  const MEL = [[0, 659], [3, 784], [6, 880], [8, 784], [10, 659], [12, 587], [14, 659], [16, 523], [19, 587], [22, 659], [24, 587], [28, 494],
    [32, 523], [35, 659], [38, 784], [40, 880], [42, 1047], [44, 988], [46, 880], [48, 784], [51, 698], [54, 659], [56, 587], [60, 523]];
  function prog() {
    if (!ctx || !musOn) return;
    if (!ok()) { mus.gain.setTargetAtTime(0, ctx.currentTime, 0.2); return; }
    const sp = 60 / 112 / 4;
    while (prox < ctx.currentTime + 0.25) {
      const s = paso % 64, ac = ACORDES[Math.floor(s / 16)];
      if (s % 16 === 0 || s % 16 === 8) tono(ac[0] / 2, sp * 7, "triangle", 0.5, 0, prox - ctx.currentTime, mus);
      if (s % 4 === 2) ac.forEach((f) => tono(f, sp * 1.6, "square", 0.06, 0, prox - ctx.currentTime, mus));
      if (s % 2 === 0) ruido(0.04, 9000, 1, s % 4 === 0 ? 0.07 : 0.035, prox - ctx.currentTime, "highpass", mus);
      if (s % 8 === 4) ruido(0.12, 1800, 0.8, 0.1, prox - ctx.currentTime, "bandpass", mus);
      if (s % 16 === 0) tono(110, 0.18, "sine", 0.5, 45, prox - ctx.currentTime, mus);
      MEL.forEach((m) => { if (m[0] === s) tono(m[1], sp * 2.6, "sine", 0.22, 0, prox - ctx.currentTime, mus); });
      prox += sp; paso++;
    }
  }
  return A;
}

/* ───────── Menú de la luna: lista de tycoon ───────── */
const TH = {
  titulo: ["Mundo Tycoon", "Tycoon World", "Mundo Tycoon", "Monde Tycoon", "Mondo Tycoon", "Tycoon-Welt"],
  sub: ["Construye, mejora y hazte de oro. Tu progreso se guarda en este dispositivo.", "Build, upgrade and get rich. Your progress is saved on this device.", "Construa, melhore e fique rico. Seu progresso fica salvo neste dispositivo.", "Construis, améliore et fais fortune. Ta progression est enregistrée sur cet appareil.", "Costruisci, migliora e diventa ricco. I tuoi progressi restano su questo dispositivo.", "Baue, verbessere und werde reich. Dein Fortschritt wird auf diesem Gerät gespeichert."],
  jugar: ["Jugar", "Play", "Jogar", "Jouer", "Gioca", "Spielen"],
  pronto: ["Próximamente", "Coming soon", "Em breve", "Bientôt", "Prossimamente", "Demnächst"],
  nuevo: ["NUEVO", "NEW", "NOVO", "NOUVEAU", "NUOVO", "NEU"],
  cerrar: ["Cerrar", "Close", "Fechar", "Fermer", "Chiudi", "Schließen"],
  div: ["División", "Division", "Divisão", "Division", "Divisione", "Liga"],
};
const LISTA = [
  { id: "cantera", ico: "⚽", col: ["#16c172", "#0a7cff"],
    n: ["Cantera Tycoon", "Academy Tycoon", "Base Tycoon", "Centre de formation Tycoon", "Vivaio Tycoon", "Nachwuchs-Tycoon"],
    d: ["Ficha chavales, fusiónalos para que suban de nivel y asciende de liga en liga hasta ser campeón de Primera.", "Sign youngsters, merge them to level up and climb division after division to legend status.", "Contrate garotos, funda-os para subir de nível e suba de divisão até virar lenda.", "Recrute des jeunes, fusionne-les pour monter de niveau et grimpe de division en division jusqu’à la légende.", "Ingaggia ragazzi, fondili per salire di livello e scala le divisioni fino alla leggenda.", "Hol Talente, verschmelze sie für höhere Stufen und steig Liga für Liga bis zur Legende auf."] },
  { id: "estadio", ico: "🏟️", col: ["#ff8a3d", "#c2187a"],
    n: ["Estadio Tycoon", "Stadium Tycoon", "Estádio Tycoon", "Stade Tycoon", "Stadio Tycoon", "Stadion-Tycoon"],
    d: ["Construye tu estadio grada a grada: gradas, bar, tienda, focos y pantallas. Llena el campo cada día de partido.", "Build your stadium stand by stand: stands, bar, shop, floodlights and screens. Pack the ground every match day.", "Construa seu estádio arquibancada por arquibancada: bar, loja, refletores e telões. Lote o estádio a cada jogo.", "Construis ton stade tribune par tribune : bar, boutique, projecteurs et écrans. Remplis-le à chaque match.", "Costruisci il tuo stadio tribuna dopo tribuna: bar, negozio, riflettori e maxischermi. Riempilo a ogni partita.", "Bau dein Stadion Tribüne für Tribüne: Imbiss, Fanshop, Flutlicht und Leinwände. Fülle es an jedem Spieltag."] },
  { id: "tienda", ico: "👕", col: ["#7a5cff", "#19b5ff"], pronto: true,
    n: ["Tienda de camisetas", "Shirt Shop", "Loja de camisas", "Boutique de maillots", "Negozio di maglie", "Trikot-Shop"],
    d: ["Diseña, fabrica y vende camisetas.", "Design, make and sell shirts.", "Desenhe, fabrique e venda camisas.", "Dessine, fabrique et vends des maillots.", "Disegna, produci e vendi maglie.", "Entwirf, fertige und verkaufe Trikots."] },
  { id: "lluvia", ico: "🥅", col: ["#ffcc00", "#ff2e63"], pronto: true,
    n: ["Lluvia de goles", "Goal Rush", "Chuva de gols", "Pluie de buts", "Pioggia di gol", "Torregen"],
    d: ["Toca, chuta y marca sin parar.", "Tap, shoot and score nonstop.", "Toque, chute e marque sem parar.", "Touche, tire et marque sans arrêt.", "Tocca, tira e segna senza sosta.", "Tippen, schießen, treffen – ohne Pause."] },
];

const LIGA_N = [["Liga Aficionado", "Sunday League", "Liga de Várzea", "Ligue du dimanche", "Lega di quartiere", "Freizeitliga"], ["Liga Amateur", "Amateur League", "Liga Amadora", "Ligue amateur", "Lega amatoriale", "Amateurliga"],
  ["Tercera División", "Third Division", "Terceira Divisão", "Troisième division", "Terza divisione", "Dritte Liga"], ["Segunda División", "Second Division", "Segunda Divisão", "Deuxième division", "Seconda divisione", "Zweite Liga"],
  ["Primera División", "First Division", "Primeira Divisão", "Première division", "Prima divisione", "Erste Liga"]];
const CAMPEON = ["🏆 Campeón de Primera", "🏆 First Division champions", "🏆 Campeão da Primeira", "🏆 Champion de Première", "🏆 Campione di Prima", "🏆 Meister der Ersten Liga"];
const NIVEL_N = ["Nivel", "Level", "Nível", "Niveau", "Livello", "Stufe"];
/* partidas v1: 10 etapas; desde la v2: 5 ligas × 6 niveles y la 30 = campeón */
function ligaTxt(dat, L) {
  const d = dat.d || 0;
  if (dat.v === 1) return d >= 9 ? CAMPEON[L] : LIGA_N[d <= 0 ? 0 : Math.min(4, Math.floor((d + 1) / 2))][L];
  return d >= 30 ? CAMPEON[L] : LIGA_N[Math.min(4, Math.floor(d / 6))][L] + " · " + NIVEL_N[L] + " " + ((d % 6) + 1);
}
export async function abrir(api, raiz, clave) {
  const L = idiomaDe(api);
  raiz.classList.add("ty-raiz"); raiz.setAttribute("data-no-t", "");
  let juego = null;
  const cerrarTodo = () => { if (juego && juego.cerrar) juego.cerrar(); document.removeEventListener("keydown", tecla); api.salir(); };
  function tecla(e) { if (e.key === "Escape" && !juego) { e.preventDefault(); cerrarTodo(); } }
  document.addEventListener("keydown", tecla);
  /* tocar muy rápido nunca debe ampliar la pantalla (doble toque y pellizco en iOS) */
  const sinZoom = (e) => { e.preventDefault(); };
  raiz.addEventListener("dblclick", sinZoom);
  ["gesturestart", "gesturechange", "gestureend"].forEach((n) => raiz.addEventListener(n, sinZoom));

  async function lanzar(id) {
    if (id !== "cantera" && id !== "estadio") return;
    raiz.innerHTML = '<div class="ty-carga"><span class="ty-carga__bola"></span></div>';
    let m;
    try { m = await import("./" + id + ".js"); } catch (err) {
      try { console.error("tycoon: no se pudo cargar " + id + ".js", err); } catch (e) { /* sin consola */ }
      raiz.innerHTML = '<div class="ty-carga"><p style="max-width:300px;text-align:center">⚠️ Error · <button type="button" class="ty-x" style="position:static;width:auto;padding:0 14px">' + TH.cerrar[L] + '</button></p></div>';
      raiz.querySelector("button").addEventListener("click", () => cerrarTodo()); return;
    }
    raiz.innerHTML = "";
    juego = m.crear(api, raiz, { L, fmt, tx, crearAudio, offline, salir: () => { juego = null; if (clave !== "hub") cerrarTodo(); else hub(); } });
  }
  function hub() {
    raiz.innerHTML = "";
    const w = document.createElement("div"); w.className = "ty-hub";
    let h = '<div class="ty-hub__fondo" aria-hidden="true"><i></i><i></i><i></i></div>' +
      '<header class="ty-hub__cab"><button type="button" class="ty-x" data-ty="cerrar" aria-label="' + TH.cerrar[L] + '">✕</button>' +
      '<div><p class="ty-hub__luna" aria-hidden="true">🌙</p><h1>' + TH.titulo[L] + '</h1><p>' + TH.sub[L] + '</p></div></header><div class="ty-hub__lista">';
    LISTA.forEach((t) => {
      const d = t.pronto ? null : (api.datos(t.id) || {});
      h += '<button type="button" class="ty-card' + (t.pronto ? " ty-card--pronto" : "") + '" data-ty-id="' + t.id + '"' + (t.pronto ? " disabled" : "") + ' style="--c1:' + t.col[0] + ';--c2:' + t.col[1] + '">' +
        '<span class="ty-card__ico" aria-hidden="true">' + t.ico + '</span><span class="ty-card__txt"><b>' + t.n[L] + '</b><small>' + t.d[L] + '</small>' +
        (d && d.v ? '<em>' + (t.id === "estadio" ? (CAT_N[Math.min(5, d.ct || 0)][L] + " · " + (d.af || 20).toLocaleString(api.locale || "es")) : ligaTxt(d, L)) + '</em>' : '') + '</span>' +
        (t.pronto ? '<span class="ty-card__tag">' + TH.pronto[L] + '</span>' : '<span class="ty-card__tag ty-card__tag--nuevo">' + TH.nuevo[L] + '</span><span class="ty-card__ir">' + TH.jugar[L] + ' ›</span>') + '</button>';
    });
    w.innerHTML = h + "</div>";
    raiz.appendChild(w);
    w.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ty],[data-ty-id]"); if (!b) return;
      if (b.dataset.ty === "cerrar") { cerrarTodo(); return; }
      if (b.dataset.tyId && !b.disabled) lanzar(b.dataset.tyId);
    });
    const f = w.querySelector(".ty-card:not([disabled])"); if (f) f.focus({ preventScroll: true });
  }
  if (clave === "cantera" || clave === "estadio") await lanzar(clave); else hub();
  return { hub, lanzar, cerrar: cerrarTodo, juego: () => juego };
}
