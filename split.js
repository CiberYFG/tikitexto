/* TIKITEXTO · pantalla «mundo» al entrar en «Juegos» (Letras · Videojuegos · Mapas).
   Un globo terráqueo visto desde el polo norte y dividido en tres reinos (tres cuñas de colores que se juntan en el logo).
   Todo se dibuja aquí: el globo (canvas 2D, píxel a píxel, con una máscara de tierra propia en mapas/tierra.png), las estrellas,
   las etiquetas (botones reales que viajan con el globo), el giro lento, el arrastre con inercia y la inmersión al elegir.
   Detrás del globo hay una luna tocable (Mundo Tycoon, con un alien verde encima) con su propia etiqueta; no es un reino del globo.
   Al elegir un reino o la luna se ve una cinemática corta (≈2 s) propia de cada uno; por el fondo cruzan de vez en cuando ovnis y satélites.
   Sin dependencias ni recursos externos. Respeta prefers-reduced-motion. Atajos: 1 = letras, 2 = videojuegos, 3 = mapas, 4 = luna (Mundo Tycoon);
   ← → giran el globo. Esc lo gestiona index.html. Si no hay canvas, queda el respaldo de franjas del CSS. */
(function () {
  "use strict";
  var sp = document.getElementById("vistaSplit");
  if (!sp) return;
  var h = document.documentElement, TAU = Math.PI * 2;
  var reducido = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  var mundo = sp.querySelector(".vs__mundo"), cv = sp.querySelector(".vs__globo"), est = sp.querySelector(".vs__estrellas");
  var hub = sp.querySelector(".vs__hub"), velo = sp.querySelector(".vs__velo");
  var luna = sp.querySelector(".vs__luna"), chip = sp.querySelector(".vs__chip"), aviso = sp.querySelector(".vs__aviso");
  var ctx = null, ectx = null;
  try { ctx = cv && cv.getContext("2d"); ectx = est && est.getContext("2d"); } catch (e) { ctx = null; }
  if (!ctx || !mundo) return; /* sin canvas: franjas del CSS y manejadores de index.html */

  /* Reinos: la longitud se reparte en tres cuñas de 120°, con las fronteras en −20°, 100° y 220° (cortan el Atlántico y el Pacífico):
     0 = Letras (Europa, África, Oriente Medio, India), 1 = Mapas (Asia oriental y Pacífico), 2 = Videojuegos (América). */
  var NOM = ["letras", "mapas", "dinamicos"], REINO = { letras: 0, mapas: 1, dinamicos: 2 };
  var ORDEN_TECLAS = ["letras", "dinamicos", "mapas"];
  var COL0 = 455.11; /* columna de la textura (1024 = 360°) donde empieza la cuña 0 */
  var CC = [COL0 + 170.667, COL0 + 512, COL0 + 853.333]; /* columna central de cada cuña */
  var OFF0 = CC[0] - 426.667; /* con el giro a 0, Letras arriba a la izquierda, Videojuegos arriba a la derecha y Mapas abajo */
  var PAL = [
    { o: [4, 46, 54], t: [40, 218, 152], c: [170, 255, 224] },
    { o: [8, 40, 88], t: [255, 206, 58], c: [255, 244, 176] },
    { o: [46, 12, 74], t: [255, 84, 156], c: [255, 200, 230] }
  ];

  var lados = {};
  Array.prototype.forEach.call(sp.querySelectorAll(".vs__lado"), function (el) {
    lados[el.getAttribute("data-vs")] = el; el.style.left = "0"; el.style.top = "0";
  });
  if (hub) { hub.style.left = "0"; hub.style.top = "0"; }

  var E = {
    abierto: false, W: 0, H: 0, D: 0, R: 0, k: 1, rho: 0.6, base: { x: 0, y: 0 }, cx: 0, cy: 0,
    spin: 0, vel: 0, auto: 0.052, hover: null, foco: null, drag: null, ptr: { x: 0, y: 0, on: false },
    p: 1, t0: 0, sel: null, selT0: 0, fin: false, raf: 0, last: 0, timers: [], bri: [1, 1, 1], briT: [1, 1, 1],
    pos: {}, anclas: {}, luna: null, avisoT: 0, tierra: false, tierraCargando: false, coste: 0, lentos: 0, nMax: 760, estT: 0, fuga: null
  };
  var TEX = new Uint8Array(1024 * 512);
  var LR = new Uint8Array(48), LG = new Uint8Array(48), LB = new Uint8Array(48);
  var G = { N: 0, cnt: 0, P: null, BC: null, RW: null, SH: null, RR: null, RIM: null, GR: null, img: null, u32: null };

  function ease(p) { return 1 - Math.pow(1 - p, 3); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mod1024(v) { v = v % 1024; return v < 0 ? v + 1024 : v; }

  /* ---------- tabla de colores (cuña × nivel de tierra) ---------- */
  function tabla() {
    var r, l, c, f, cst, j, v, p, b, t;
    for (r = 0; r < 3; r++) {
      p = PAL[r]; b = E.bri[r];
      for (l = 0; l < 16; l++) {
        f = l / 15; cst = (1 - Math.abs(2 * f - 1)) * 0.5; j = r * 16 + l;
        for (c = 0; c < 3; c++) {
          v = p.o[c] + (p.t[c] - p.o[c]) * f; v += (p.c[c] - v) * cst; v *= b; v = v > 255 ? 255 : v;
          t = c === 0 ? LR : c === 1 ? LG : LB; t[j] = v;
        }
      }
    }
  }

  /* ---------- precálculo por píxel (se rehace solo si cambia el tamaño) ---------- */
  function prepara(N) {
    var half = N / 2, tot = N * N, P = new Int32Array(tot), BC = new Float32Array(tot), RW = new Int32Array(tot), SH = new Uint16Array(tot);
    var RF = new Float32Array(tot), RR = new Float32Array(tot), RIM = new Uint8Array(tot), GR = new Uint8Array(tot), n = 0, iy, ix, x, y, r2, r, z, ang, phi, row, d, sh, dpx, q, anillos = [], lx, ly, lz, ln;
    for (q = 15; q < 90; q += 15) anillos.push(Math.cos(q * Math.PI / 180));
    lx = -0.42; ly = -0.5; lz = 0.76; ln = Math.sqrt(lx * lx + ly * ly + lz * lz); lx /= ln; ly /= ln; lz /= ln;
    for (iy = 0; iy < N; iy++) for (ix = 0; ix < N; ix++) {
      x = (ix + 0.5 - half) / half; y = (iy + 0.5 - half) / half; r2 = x * x + y * y;
      if (r2 > 1) continue;
      r = Math.sqrt(r2); z = Math.sqrt(1 - r2); ang = Math.atan2(y, x); phi = Math.asin(z);
      row = Math.max(0, Math.min(254.999, (1 - phi / (Math.PI / 2)) * 256 - 0.5));
      d = x * lx + y * ly + z * lz; if (d < 0) d = 0;
      sh = (0.4 + 0.72 * d) * (0.62 + 0.38 * Math.pow(z, 0.45));
      P[n] = iy * N + ix; BC[n] = -ang / TAU * 1024; RW[n] = (row | 0) * 1024; RF[n] = row - (row | 0); SH[n] = Math.min(330, (sh * 256) | 0);
      RIM[n] = (Math.pow(1 - z, 3) * 110) | 0; RR[n] = r * half;
      dpx = 9; for (q = 0; q < anillos.length; q++) dpx = Math.min(dpx, Math.abs(r - anillos[q]) * half);
      GR[n] = dpx < 0.75 ? 1 : 0;
      n++;
    }
    cv.width = N; cv.height = N;
    G.N = N; G.cnt = n; G.P = P; G.BC = BC; G.RW = RW; G.SH = SH; G.RR = RR; G.RF = RF; G.RIM = RIM; G.GR = GR;
    G.img = ctx.createImageData(N, N); G.u32 = new Uint32Array(G.img.data.buffer);
  }

  /* ---------- dibujo del globo ---------- */
  function renderGlobo(spin) {
    if (!G.N) return;
    var cnt = G.cnt, P = G.P, BC = G.BC, RW = G.RW, RF = G.RF, SH = G.SH, RR = G.RR, RIM = G.RIM, GR = G.GR, u = G.u32;
    var off = mod1024(OFF0 - spin * 1024 / TAU), sw = Math.max(1.4, G.N / 150), sw5 = sw * 5;
    var k, lc, rc, f, ri, fr, d, px, L, j, s, r, g, b, a, q, i0, i1, fx, fy, w0, t0, t1;
    for (k = 0; k < cnt; k++) {
      lc = BC[k] + off; if (lc < 0) lc += 1024; else if (lc >= 1024) lc -= 1024;
      rc = lc - COL0; if (rc < 0) rc += 1024;
      f = rc * 0.0029296875; ri = f | 0; fr = f - ri; d = fr < 0.5 ? fr : 1 - fr; px = d * 2.0944 * RR[k];
      i0 = lc | 0; fx = lc - i0; i1 = (i0 + 1) & 1023; w0 = RW[k]; fy = RF[k];
      t0 = TEX[w0 + i0] + (TEX[w0 + i1] - TEX[w0 + i0]) * fx; t1 = TEX[w0 + 1024 + i0] + (TEX[w0 + 1024 + i1] - TEX[w0 + 1024 + i0]) * fx;
      L = ((t0 + (t1 - t0) * fy) | 0) >> 4; j = (ri << 4) + L; s = SH[k];
      r = (LR[j] * s) >> 8; g = (LG[j] * s) >> 8; b = (LB[j] * s) >> 8;
      a = RIM[k] + (GR[k] ? 24 : 0);
      if (px < sw5) { q = 1 - px / sw5; a += (q * q * 150) | 0; if (px < sw) a += 105; }
      r += a; g += a; b += a;
      u[P[k]] = 0xff000000 | ((b > 255 ? 255 : b) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r);
    }
    ctx.putImageData(G.img, 0, 0);
  }

  /* ---------- estrellas ---------- */
  var estrellas = [], COLE = ["#ffffff", "#ffffff", "#ffffff", "#cfe0ff", "#ffe9c4", "#d9ccff", "#bff6ff"];
  function creaEstrellas() {
    var n = clamp(Math.round(E.W * E.H / 5200), 110, 420), i, s = 7, z;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    estrellas = [];
    for (i = 0; i < n; i++) {
      z = rnd(); /* tres capas: lejos (pequeñas y lentas), medio, cerca (grandes y algo más rápidas) */
      estrellas.push({ x: rnd() * E.W, y: rnd() * E.H, r: z < 0.7 ? 0.55 : z < 0.93 ? 0.9 : 1.35, cap: z < 0.7 ? 0 : z < 0.93 ? 1 : 2,
        a: 0.35 + rnd() * 0.6, v: 0.6 + rnd() * 2.4, f: rnd() * TAU, c: COLE[(rnd() * COLE.length) | 0] });
    }
  }
  var DERIVA = [3, 7, 13]; /* px por segundo según la capa */
  function pintaEstrellas(t, dt) {
    if (!ectx) return;
    var i, s, a, d = E.edpr || 1, w = E.W, h = E.H, px = E.ptr && E.ptr.on ? (E.ptr.x / w - 0.5) : 0, py = E.ptr && E.ptr.on ? (E.ptr.y / h - 0.5) : 0, x, y, m;
    ectx.setTransform(d, 0, 0, d, 0, 0);
    ectx.clearRect(0, 0, w, h);
    for (i = 0; i < estrellas.length; i++) {
      s = estrellas[i];
      if (!reducido) { s.x -= DERIVA[s.cap] * (dt || 0); if (s.x < -4) s.x += w + 8; }
      m = (s.cap + 1) * 4; x = s.x - px * m; y = s.y - py * m;
      a = s.a * (reducido ? 0.8 : 0.55 + 0.45 * Math.sin(t * 0.001 * s.v + s.f));
      ectx.globalAlpha = a; ectx.fillStyle = s.c;
      ectx.beginPath(); ectx.arc(x, y, s.r, 0, TAU); ectx.fill();
      if (s.cap === 2 && a > 0.75) { ectx.globalAlpha = (a - 0.75) * 1.6; ectx.fillRect(x - 3.5, y - 0.3, 7, 0.6); ectx.fillRect(x - 0.3, y - 3.5, 0.6, 7); }
    }
    if (!reducido) { pintaOvni(t); pintaLucesLuna(t); }
    var fg = E.fuga;
    if (fg && !reducido) {
      var q = (t - fg.t0) / 900;
      if (q >= 1) E.fuga = null;
      else {
        var hx = fg.x + fg.dx * q * fg.l * 2.4, hy = fg.y + fg.dy * q * fg.l * 2.4, gr = ectx.createLinearGradient(hx, hy, hx - fg.dx * fg.l, hy - fg.dy * fg.l);
        gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(0.3, "rgba(190,215,255,.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
        ectx.globalAlpha = 1 - q * q; ectx.strokeStyle = gr; ectx.lineWidth = 1.8; ectx.lineCap = "round"; ectx.beginPath(); ectx.moveTo(hx, hy); ectx.lineTo(hx - fg.dx * fg.l, hy - fg.dy * fg.l); ectx.stroke();
        ectx.globalAlpha = (1 - q) * 0.9; ectx.fillStyle = "#fff"; ectx.beginPath(); ectx.arc(hx, hy, 1.6, 0, TAU); ectx.fill();
      }
    } else if (!fg && !reducido && t - E.estT > 2600 + Math.random() * 2600) {
      var an = 0.35 + Math.random() * 0.5, izq = Math.random() < 0.5;
      E.estT = t; E.fuga = { t0: t, x: E.W * (izq ? 0.05 + Math.random() * 0.45 : 0.5 + Math.random() * 0.45), y: E.H * Math.random() * 0.45, dx: (izq ? 1 : -1) * Math.cos(an), dy: Math.sin(an), l: 100 + Math.random() * 90 };
    }
    ectx.globalAlpha = 1;
  }


  /* ---------- la luna (tycoon, de momento «próximamente») ----------
     Horizontal: detrás de la esquina superior derecha del globo, con la etiqueta a su derecha.
     Vertical: en una banda propia entre el título y el globo, arriba a la derecha, con la etiqueta a su izquierda (así no la tapan ni el aviso de cookies ni la barra del navegador). */
  function colocaLuna() {
    if (!luna || !chip) return;
    var ancho = E.W / E.H >= 1.05, R = E.R, mr, mx, my, cw, ch, cxp, cyp;
    chip.classList.remove("vs--mini"); cw = chip.offsetWidth; ch = chip.offsetHeight;
    if (!cw) return;
    if (ancho) {
      mr = clamp(R * 0.24, 26, 90); mx = E.base.x + R * 0.86; my = Math.max(mr + 8, E.base.y - R * 0.78);
      cxp = mx + mr + 10 + cw / 2; cyp = my;
      if (cxp + cw / 2 > E.W - 6) {
        chip.classList.add("vs--mini"); cw = chip.offsetWidth; ch = chip.offsetHeight; cxp = mx + mr + 8 + cw / 2;
        if (cxp + cw / 2 > E.W - 6) { cxp = E.W - 6 - cw / 2; cyp = my + mr + 8 + ch / 2; }
      }
    } else {
      mr = E.mr || clamp(R * 0.25, 24, 60); mx = E.W - 14 - mr; my = E.top + 4 + mr;
      if (ch > 2 * mr + 10) { chip.classList.add("vs--mini"); cw = chip.offsetWidth; ch = chip.offsetHeight; }
      cxp = Math.max(6 + cw / 2, mx - mr - 10 - cw / 2); cyp = my;
    }
    luna.style.width = luna.style.height = (2 * mr).toFixed(1) + "px";
    luna.style.transform = "translate3d(" + (mx - mr).toFixed(1) + "px," + (my - mr).toFixed(1) + "px,0)";
    chip.style.transform = "translate3d(" + cxp.toFixed(1) + "px," + cyp.toFixed(1) + "px,0) translate(-50%,-50%)";
    pintaLuna(2 * mr * Math.min(window.devicePixelRatio || 1, 2.5));
    E.luna = { x: mx, y: my, r: mr, cx: cxp, cy: cyp, w: cw, h: ch, mini: chip.classList.contains("vs--mini") };
    /* el alien: de pie sobre el borde de la luna (arriba a la izquierda en horizontal, arriba a la derecha en vertical) */
    if (alienCv && alienG) {
      var S = Math.round(mr * (ancho ? 0.86 : 0.74)), an = (ancho ? -125 : -62) * Math.PI / 180, ad = Math.min(window.devicePixelRatio || 1, 2), fx = mr + Math.cos(an) * mr * 0.94, fy = mr + Math.sin(an) * mr * 0.94;
      alienCv.style.width = alienCv.style.height = S + "px";
      alienCv.style.left = (fx - S / 2).toFixed(1) + "px"; alienCv.style.top = (fy - S * 0.93).toFixed(1) + "px";
      alienCv.style.transform = "rotate(" + (an * 180 / Math.PI + 90).toFixed(1) + "deg)";
      if (alienCv.width !== Math.round(S * ad)) alienCv.width = alienCv.height = Math.round(S * ad);
      alienS = S; pintaAlien(reducido ? 0 : performance.now());
    }
  }

  /* ---------- luna: textura procedural (mares oscuros, cráteres con borde, luz desde arriba a la izquierda y tenue luz de la Tierra en la sombra) ---------- */
  var lunaN = 0;
  function pintaLuna(px) {
    var c = luna && luna.querySelector("canvas"), N = clamp(Math.round(px), 64, 480);
    if (!c || N === lunaN) return;
    var g = null; try { g = c.getContext("2d"); } catch (e) {}
    if (!g) return;
    lunaN = N; c.width = N; c.height = N;
    var img = g.createImageData(N, N), d = img.data, half = N / 2, i, j, x, y, r2, nx, ny, nz, k, t, m, a, dep, rim, dd, lit, I, al, cr, cg, cb, f, p;
    function h3(x, y, z) { var n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); }
    function vn(x, y, z) {
      var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
      xf = xf * xf * (3 - 2 * xf); yf = yf * yf * (3 - 2 * yf); zf = zf * zf * (3 - 2 * zf);
      var a0 = h3(xi, yi, zi), a1 = h3(xi + 1, yi, zi), b0 = h3(xi, yi + 1, zi), b1 = h3(xi + 1, yi + 1, zi),
          c0 = h3(xi, yi, zi + 1), c1 = h3(xi + 1, yi, zi + 1), e0 = h3(xi, yi + 1, zi + 1), e1 = h3(xi + 1, yi + 1, zi + 1);
      return (a0 + (a1 - a0) * xf) * (1 - yf) * (1 - zf) + (b0 + (b1 - b0) * xf) * yf * (1 - zf) + (c0 + (c1 - c0) * xf) * (1 - yf) * zf + (e0 + (e1 - e0) * xf) * yf * zf;
    }
    function fbm(x, y, z) { var s = 0, am = 0.5, fr = 1, q; for (q = 0; q < 4; q++) { s += am * vn(x * fr, y * fr, z * fr); fr *= 2; am *= 0.5; } return s; }
    function ss(a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
    var sd = 11;
    function rnd() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
    var cra = [], nc = 150, zz, ph, rr;
    for (i = 0; i < nc; i++) {
      zz = rnd() * 2 - 1; ph = rnd() * TAU; rr = Math.sqrt(1 - zz * zz);
      f = i < 26 ? 0.05 + 0.16 * Math.pow(rnd(), 1.8) : 0.014 + 0.04 * rnd();
      cra.push({ x: rr * Math.cos(ph), y: rr * Math.sin(ph), z: zz, r: f, c: Math.cos(f * 1.35) });
    }
    var lx = -0.55, ly = -0.6, lz = 0.58, ln = Math.sqrt(lx * lx + ly * ly + lz * lz); lx /= ln; ly /= ln; lz /= ln;
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
      x = (i + 0.5 - half) / half; y = (j + 0.5 - half) / half; r2 = x * x + y * y;
      al = clamp((1 - Math.sqrt(r2)) * half, 0, 1);
      p = (j * N + i) * 4;
      if (al <= 0) { d[p + 3] = 0; continue; }
      nz = Math.sqrt(Math.max(0, 1 - r2)); nx = x; ny = y;
      m = ss(0.5, 0.6, fbm(nx * 1.3 + 3.1, ny * 1.3 + 1.7, nz * 1.3 + 5.2));
      a = 0.97 - 0.27 * m + 0.2 * (fbm(nx * 7 + 9, ny * 7 + 2, nz * 7 + 4) - 0.5);
      dep = 0; rim = 0;
      for (k = 0; k < nc; k++) {
        f = nx * cra[k].x + ny * cra[k].y + nz * cra[k].z;
        if (f < cra[k].c) continue;
        t = Math.acos(f > 1 ? 1 : f) / cra[k].r;
        if (t < 1) dep += (1 - t * t) * (k < 26 ? 0.2 : 0.12);
        if (t > 0.78 && t < 1.3) rim += Math.exp(-Math.pow((t - 1.02) / 0.14, 2)) * (k < 26 ? 0.2 : 0.1);
      }
      a = clamp(a - dep + rim, 0.18, 1.1);
      dd = nx * lx + ny * ly + nz * lz; lit = ss(-0.14, 0.55, dd);
      I = (0.13 + 1.12 * Math.pow(lit, 0.78)) * (0.84 + 0.16 * Math.pow(nz, 0.4));
      cr = 246 * a * I + 34 * (1 - lit); cg = 242 * a * I + 42 * (1 - lit); cb = 232 * a * I + 92 * (1 - lit);
      d[p] = cr > 255 ? 255 : cr; d[p + 1] = cg > 255 ? 255 : cg; d[p + 2] = cb > 255 ? 255 : cb; d[p + 3] = (al * 255) | 0;
    }
    g.putImageData(img, 0, 0);
  }

  function avisoLuna() {
    if (E.sel) return;
    if (typeof window.TIKI_TYCOON === "function") {
      if (reducido || !E.abierto || !cg) { terminar(); window.TIKI_TYCOON("hub"); return; }
      empiezaCine("luna"); return;
    }
    if (!aviso) return;
    aviso.hidden = false; clearTimeout(E.avisoT);
    E.avisoT = setTimeout(function () { aviso.hidden = true; }, 2600);
  }

  /* ---------- utilidades de animación ---------- */
  function c01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return c01((t - a) / (b - a)); }
  function eio(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function eob(p) { var q = p - 1; return 1 + 2.70158 * q * q * q + 1.70158 * q * q; }
  function rr(g, x, y, w, hh, r) { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + hh - r); g.quadraticCurveTo(x + w, y + hh, x + w - r, y + hh); g.lineTo(x + r, y + hh); g.quadraticCurveTo(x, y + hh, x, y + hh - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); }
  function elip(g, x, y, a, b, rot) { g.beginPath(); g.ellipse(x, y, Math.max(0.01, a), Math.max(0.01, b), rot || 0, 0, TAU); }
  function linea(g, x0, y0, x1, y1) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }

  /* ---------- el alien verde (vive sobre la luna y protagoniza la cinemática del tycoon) ----------
     Se dibuja en una caja de S×S con los pies abajo en el centro (50, 93 en unidades de 0 a 100). */
  function alien(g, x, y, S, t, ola, salto) {
    var u = S / 100, bob = Math.sin(t * 2.2) * 1.2 - salto * 9, parp = (t % 3.7) < 0.13 ? 0.12 : 1, br, gr, an;
    var V = "#7dff6a", VO = "#2bb94a", TI = "#0b3518";
    g.save(); g.translate(x, y); g.scale(u, u); g.translate(0, bob);
    g.lineJoin = "round"; g.lineCap = "round";
    /* piernas y pies */
    g.fillStyle = VO; g.strokeStyle = TI; g.lineWidth = 2.6;
    rr(g, 38, 76, 8, 15, 4); g.fill(); g.stroke(); rr(g, 54, 76, 8, 15, 4); g.fill(); g.stroke();
    elip(g, 41, 92, 7, 3.6); g.fill(); g.stroke(); elip(g, 59, 92, 7, 3.6); g.fill(); g.stroke();
    /* brazos: el izquierdo cuelga, el derecho saluda */
    an = -1.05 + ola * Math.sin(t * 12) * 0.62 - (1 - ola) * 1.25;
    g.strokeStyle = TI; g.lineWidth = 10; linea(g, 37, 66, 28, 79); linea(g, 63, 66, 63 + Math.cos(an) * 17, 66 + Math.sin(an) * 17);
    g.strokeStyle = V; g.lineWidth = 5.6; linea(g, 37, 66, 28, 79); linea(g, 63, 66, 63 + Math.cos(an) * 17, 66 + Math.sin(an) * 17);
    g.fillStyle = V; g.strokeStyle = TI; g.lineWidth = 2.4;
    elip(g, 27, 80, 4.4, 4.4); g.fill(); g.stroke(); elip(g, 63 + Math.cos(an) * 19, 66 + Math.sin(an) * 19, 4.6, 4.6); g.fill(); g.stroke();
    /* cuerpo */
    gr = g.createLinearGradient(0, 58, 0, 86); gr.addColorStop(0, V); gr.addColorStop(1, VO);
    g.fillStyle = gr; elip(g, 50, 71, 14.5, 13); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,.28)"; elip(g, 50, 74, 7, 6); g.fill();
    /* antenas */
    br = 0.6 + 0.4 * Math.sin(t * 5);
    g.strokeStyle = TI; g.lineWidth = 2.6; linea(g, 43, 24, 37 + Math.sin(t * 3) * 2, 9); linea(g, 57, 24, 63 - Math.sin(t * 3 + 1) * 2, 9);
    g.shadowColor = "#fff36b"; g.shadowBlur = 8 * br; g.fillStyle = "#fff36b";
    elip(g, 37 + Math.sin(t * 3) * 2, 8, 4.6, 4.6); g.fill(); elip(g, 63 - Math.sin(t * 3 + 1) * 2, 8, 4.6, 4.6); g.fill();
    g.shadowBlur = 0;
    /* cabeza */
    gr = g.createRadialGradient(42, 30, 2, 50, 40, 28); gr.addColorStop(0, "#c8ffb4"); gr.addColorStop(0.45, V); gr.addColorStop(1, VO);
    g.shadowColor = "rgba(125,255,106,.75)"; g.shadowBlur = 10;
    g.fillStyle = gr; elip(g, 50, 40, 25, 21); g.fill(); g.shadowBlur = 0; g.strokeStyle = TI; g.lineWidth = 2.8; g.stroke();
    /* ojos, mejillas y sonrisa */
    g.fillStyle = "#08140c"; elip(g, 40.5, 42, 7.4, 9.6 * parp, 0.38); g.fill(); elip(g, 59.5, 42, 7.4, 9.6 * parp, -0.38); g.fill();
    if (parp > 0.5) { g.fillStyle = "#fff"; elip(g, 38, 38, 2.3, 2.3); g.fill(); elip(g, 57, 38, 2.3, 2.3); g.fill(); }
    g.fillStyle = "rgba(255,120,170,.45)"; elip(g, 32, 51, 3.6, 2.4); g.fill(); elip(g, 68, 51, 3.6, 2.4); g.fill();
    g.strokeStyle = TI; g.lineWidth = 2.2; g.beginPath(); g.arc(50, 50, 5, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke();
    g.restore();
  }
  var alienCv = luna && luna.querySelector(".vs__alien"), alienG = null, alienS = 0;
  try { alienG = alienCv && alienCv.getContext("2d"); } catch (e) { alienG = null; }
  function pintaAlien(ts) {
    if (!alienG || !alienS) return;
    var t = ts / 1000, fase = t % 5.2, ola = fase < 1.7 ? Math.sin(fase / 1.7 * Math.PI) : 0, salto = 0;
    if (luna && luna.classList.contains("vs--resalta")) { ola = 1; salto = Math.abs(Math.sin(t * 6)); }
    if (reducido) { t = 0.6; ola = 0.6; salto = 0; }
    var d = alienCv.width / alienS;
    alienG.setTransform(1, 0, 0, 1, 0, 0); alienG.clearRect(0, 0, alienCv.width, alienCv.height);
    alien(alienG, 0, 0, alienS * d, t, ola, salto);
  }

  /* ---------- ovnis y satélites que cruzan despacio el fondo (de vez en cuando, uno a la vez, detrás del globo) ---------- */
  function pintaOvni(t) {
    var L = E.ovnis || (E.ovnis = []), j, ov, q, x, y, a, k, i, g = ectx;
    if (!E.ovniT) E.ovniT = t + 1500 + Math.random() * 2000;
    if (t >= E.ovniT && L.length < 2) {
      var dir = Math.random() < 0.5 ? 1 : -1, tipo = Math.random() < 0.5 ? "sat" : "ovni", arriba = L.length ? L[0].y0 > E.H * 0.5 : Math.random() < 0.5;
      var y0 = arriba ? E.H * (0.06 + Math.random() * 0.22) : E.H * (0.7 + Math.random() * 0.22);
      L.push({ tipo: tipo, t0: t, dur: (tipo === "sat" ? 21000 : 16000) + Math.random() * 7000, x0: dir > 0 ? -70 : E.W + 70, x1: dir > 0 ? E.W + 70 : -70, y0: y0, y1: y0 + (Math.random() - 0.5) * E.H * 0.2, ph: Math.random() * TAU, dir: dir });
      E.ovniT = t + 3500 + Math.random() * 4500;
    }
    for (j = L.length - 1; j >= 0; j--) {
      ov = L[j]; q = (t - ov.t0) / ov.dur;
      if (q >= 1 || q < 0) { L.splice(j, 1); continue; }
      x = ov.x0 + (ov.x1 - ov.x0) * q; y = ov.y0 + (ov.y1 - ov.y0) * q;
      a = 0.9 * Math.min(1, q * 10, (1 - q) * 10); k = clamp(E.k, 0.8, 1.25) * 1.9;
      g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(k, k);
      if (ov.tipo === "sat") {
        g.rotate(ov.ph + t * 0.00025 * ov.dir);
        g.fillStyle = "#9aa3b8"; g.fillRect(-7, -0.6, 14, 1.2);
        var br = 0.5 + 0.5 * Math.sin(t * 0.004 + ov.ph);
        g.fillStyle = "#2c5bd0"; g.fillRect(-16, -3.2, 9, 6.4); g.fillRect(7, -3.2, 9, 6.4);
        g.fillStyle = "rgba(190,225,255," + (0.35 * br).toFixed(3) + ")"; g.fillRect(-16, -3.2, 9, 6.4); g.fillRect(7, -3.2, 9, 6.4);
        g.strokeStyle = "rgba(170,205,255,.75)"; g.lineWidth = 0.6;
        for (i = 0; i < 2; i++) { linea(g, -13 + i * 3, -3.2, -13 + i * 3, 3.2); linea(g, 10 + i * 3, -3.2, 10 + i * 3, 3.2); }
        g.fillStyle = "#e3e6ef"; g.fillRect(-3.5, -4, 7, 8); g.fillStyle = "#e0b84a"; g.fillRect(-3.5, 1.2, 7, 2.8);
        g.strokeStyle = "#c9cfdd"; g.lineWidth = 0.8; linea(g, 0, -4, 0, -8);
        if (((t / 850) | 0) % 2) { g.shadowColor = "#ff4d4d"; g.shadowBlur = 6; g.fillStyle = "#ff4d4d"; elip(g, 0, -8.6, 1.5, 1.5); g.fill(); g.shadowBlur = 0; }
      } else {
        g.translate(0, Math.sin(t * 0.0017 + ov.ph) * 7); g.rotate(Math.sin(t * 0.0021 + ov.ph) * 0.13);
        /* de vez en cuando enciende el rayo tractor */
        var rb = Math.max(0, Math.sin(t * 0.0011 + ov.ph * 3)), rh = rb > 0.55 ? (rb - 0.55) / 0.45 : 0;
        if (rh > 0) {
          var cr = g.createLinearGradient(0, 3, 0, 34); cr.addColorStop(0, "rgba(140,255,210," + (0.45 * rh).toFixed(3) + ")"); cr.addColorStop(1, "rgba(140,255,210,0)");
          g.fillStyle = cr; g.beginPath(); g.moveTo(-5, 3); g.lineTo(5, 3); g.lineTo(13, 34); g.lineTo(-13, 34); g.closePath(); g.fill();
        }
        g.fillStyle = "rgba(120,255,200,.4)"; elip(g, 0, 3.6, 7.5, 2); g.fill();
        g.fillStyle = "rgba(150,255,240,.65)"; g.beginPath(); g.ellipse(0, -2, 6.2, 5.6, 0, Math.PI, TAU); g.fill();
        g.strokeStyle = "rgba(215,255,250,.85)"; g.lineWidth = 0.7; g.stroke();
        var gr = g.createLinearGradient(0, -4, 0, 4); gr.addColorStop(0, "#eef0f8"); gr.addColorStop(1, "#717a98");
        g.fillStyle = gr; elip(g, 0, 0, 14.5, 4.2); g.fill();
        var CL = ["#ff5fa2", "#ffd23a", "#5dff9a", "#19d3ff"];
        g.shadowBlur = 5;
        for (i = 0; i < 5; i++) { g.fillStyle = g.shadowColor = CL[(i + ((t / 170) | 0)) % 4]; elip(g, -10 + i * 5, 0.8, 1.2, 1.2); g.fill(); }
        g.shadowBlur = 0;
      }
      g.restore();
    }
  }

  /* luces que giran alrededor de la luna y parpadean (en la capa de estrellas, detrás de ella) */
  function pintaLucesLuna(t) {
    var Lu = E.luna, g = ectx, i, an, r, x, y, s, b;
    if (!Lu || !Lu.r) return;
    for (i = 0; i < 9; i++) {
      an = t * 0.00022 * (i % 2 ? -1 : 1) + i * TAU / 9; r = Lu.r * (1.32 + 0.22 * Math.sin(i * 1.7 + t * 0.0007));
      x = Lu.x + Math.cos(an) * r; y = Lu.y + Math.sin(an) * r * 0.92;
      b = 0.5 + 0.5 * Math.sin(t * 0.0035 + i * 2.1); s = (1.6 + 2.6 * b) * clamp(E.k, 0.8, 1.3);
      g.globalAlpha = 0.35 + 0.6 * b; g.fillStyle = i % 3 ? "#fff6d8" : "#d9ccff";
      g.beginPath(); g.moveTo(x, y - s * 2.2); g.quadraticCurveTo(x, y, x + s * 2.2, y); g.quadraticCurveTo(x, y, x, y + s * 2.2); g.quadraticCurveTo(x, y, x - s * 2.2, y); g.quadraticCurveTo(x, y, x, y - s * 2.2); g.fill();
    }
    g.globalAlpha = 1;
  }

  /* ---------- cinemáticas al entrar en un reino (≈2 s): giro muy rápido del planeta, zambullida en el color del reino y una escena propia.
     La luna no gira: se acerca y entra en su escena. Un toque, Intro, Espacio o Esc la saltan. ---------- */
  var cine = sp.querySelector(".vs__cine"), cg = null;
  try { cg = cine && cine.getContext("2d"); } catch (e) { cg = null; }
  var SPIN_D = 700, ZOOM0 = 520, ZOOM_D = 480, CD = 1250;
  function particulas() {
    var P = { f: [], x: [], s: [], c: [] }, i, L = "ABCDEFGHIJKLMNOPRSTUVZ";
    for (i = 0; i < 56; i++) P.f.push({ a: Math.random() * TAU, z: Math.random(), l: L.charAt((Math.random() * L.length) | 0), r: (Math.random() - 0.5) * 1.4, w: (Math.random() - 0.5) * 5 });
    for (i = 0; i < 46; i++) { var an = Math.random() * TAU, v = 0.35 + Math.random() * 0.8; P.x.push({ vx: Math.cos(an) * v, vy: Math.sin(an) * v - 0.35, s: 4 + Math.random() * 9, c: ["#ff2e9a", "#19d3ff", "#ffe14d", "#7cff6b", "#ffffff"][i % 5] }); }
    for (i = 0; i < 90; i++) P.s.push({ a: Math.random() * TAU, d: Math.random() });
    for (i = 0; i < 30; i++) P.c.push({ vx: (Math.random() - 0.5) * 2.4, vy: 1.25 + Math.random() * 0.9, ph: Math.random() * TAU, d: i * 0.011, r: 0.75 + Math.random() * 0.5 });
    return P;
  }
  function fondoRadial(g, W, H, cx, cy, a, b, c) {
    var gr = g.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(W, H) * 0.6);
    gr.addColorStop(0, a); gr.addColorStop(0.5, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  function destello(g, W, H, a, col) { if (a <= 0) return; g.globalAlpha = c01(a); g.fillStyle = col; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }

  /* Letras: túnel de fichas y las cuatro fichas T·I·K·I que caen con onda expansiva */
  function ficha(g, x, y, s, letra, rot, a, brillo, pts) {
    g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot);
    var r = s * 0.16;
    g.fillStyle = "#b9a776"; rr(g, -s / 2, -s / 2 + s * 0.09, s, s, r); g.fill();
    if (s > 26) { var gr = g.createLinearGradient(0, -s / 2, 0, s / 2); gr.addColorStop(0, "#fffbf0"); gr.addColorStop(1, "#efdfb3"); g.fillStyle = gr; } else g.fillStyle = "#f6ebc9";
    if (brillo) { g.shadowColor = "#5dffc0"; g.shadowBlur = brillo; }
    rr(g, -s / 2, -s / 2, s, s, r); g.fill(); g.shadowBlur = 0;
    g.fillStyle = "#0c3f2f"; g.font = "900 " + (s * 0.62).toFixed(1) + "px system-ui, -apple-system, 'Segoe UI', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(letra, 0, s * 0.04);
    if (pts) { g.font = "800 " + (s * 0.2).toFixed(1) + "px system-ui, sans-serif"; g.fillText(pts, s * 0.32, s * 0.31); }
    g.restore();
  }
  function chispa(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); }
  function cineLetras(g, W, H, t, P) {
    var cx = W / 2, cy = H / 2, m = Math.min(W, H), i, p, d, k, x, y, s, q, L, sc, zt = seg(t, 0.8, 1);
    fondoRadial(g, W, H, cx, cy, "#16805f", "#063a2d", "#021210");
    for (i = 0; i < P.f.length; i++) {
      p = P.f[i]; d = (p.z + t * 1.25) % 1; k = d * d * d;
      x = cx + Math.cos(p.a) * (m * 0.05 + k * m * 1.15); y = cy + Math.sin(p.a) * (m * 0.05 + k * m * 1.15); s = 4 + k * m * 0.17;
      ficha(g, x, y, s, p.l, p.r + d * p.w, c01(d * 4) * (0.9 - 0.35 * seg(t, 0.2, 0.5)), 0, 0);
    }
    var sz = Math.min(m * 0.21, W * 0.19), gap = sz * 1.13, x0 = cx - gap * 1.5, PT = [1, 1, 5, 1];
    g.save(); g.translate(cx, cy); g.scale(1 + zt * zt * 4, 1 + zt * zt * 4); g.translate(-cx, -cy);
    for (i = 0; i < 4; i++) {
      var ti = 0.14 + i * 0.1; q = seg(t, ti, ti + 0.13);
      if (q <= 0) continue;
      sc = 2.7 - 1.7 * eob(q); x = x0 + i * gap;
      y = cy - Math.sin(seg(t, 0.64 + i * 0.035, 0.76 + i * 0.035) * Math.PI) * sz * 0.28;
      L = seg(t, ti + 0.13, ti + 0.33);
      if (L > 0 && L < 1) {
        g.strokeStyle = "rgba(170,255,221," + ((1 - L) * 0.85).toFixed(3) + ")"; g.lineWidth = 1 + 4 * (1 - L);
        g.beginPath(); g.arc(x, cy, sz * (0.55 + L * 1.5), 0, TAU); g.stroke();
        g.fillStyle = "rgba(255,255,220," + (1 - L).toFixed(3) + ")";
        for (k = 0; k < 6; k++) { var an = k * TAU / 6 + i; chispa(g, x + Math.cos(an) * sz * (0.5 + L * 1.1), cy + Math.sin(an) * sz * (0.5 + L * 1.1), sz * 0.09 * (1 - L)); }
      }
      ficha(g, x, y, sz * sc, "TIKI".charAt(i), (1 - q) * (i % 2 ? 0.55 : -0.55), Math.min(1, q * 3), t > 0.62 ? 22 : 0, PT[i]);
    }
    g.restore();
    destello(g, W, H, zt * zt * 1.1, "#dcfff0");
  }

  /* Videojuegos: atardecer neón, cuadrícula que corre, un balón que bota y explota en píxeles, botón de «play» y apagado de tele antigua */
  function balon(g, x, y, r, rot) {
    var k, a, j;
    g.save(); g.translate(x, y); g.rotate(rot);
    var gr = g.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#c9cbe0");
    g.fillStyle = gr; elip(g, 0, 0, r, r); g.fill(); g.save(); g.clip();
    g.fillStyle = "#16122b";
    function pent(cx, cy, pr, ro) { g.beginPath(); for (j = 0; j < 5; j++) { a = ro + j * TAU / 5 - Math.PI / 2; g[j ? "lineTo" : "moveTo"](cx + Math.cos(a) * pr, cy + Math.sin(a) * pr); } g.closePath(); g.fill(); }
    pent(0, 0, r * 0.36, 0);
    for (k = 0; k < 5; k++) { a = k * TAU / 5 - Math.PI / 2 + Math.PI / 5; pent(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98, r * 0.34, Math.PI / 5); }
    g.strokeStyle = "#16122b"; g.lineWidth = r * 0.06;
    for (k = 0; k < 5; k++) { a = k * TAU / 5 - Math.PI / 2; linea(g, Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66); }
    g.restore(); g.strokeStyle = "rgba(20,10,40,.6)"; g.lineWidth = r * 0.05; elip(g, 0, 0, r, r); g.stroke();
    g.restore();
  }
  var rejilla = null;
  function cineVideo(g, W, H, t, P) {
    var cx = W / 2, m = Math.min(W, H), hz = H * 0.6, ct = seg(t, 0.84, 0.97), i, j, p, y, q, x, r = m * 0.08, fy = hz + (H - hz) * 0.42;
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    g.save();
    if (t >= 0.5 && t < 0.64) { var am = (1 - seg(t, 0.5, 0.64)) * m * 0.025; g.translate((Math.random() - 0.5) * am, (Math.random() - 0.5) * am); }
    if (ct > 0) { g.translate(W / 2, H / 2); g.scale(1 + ct * 0.25, Math.max(0.004, 1 - eio(ct))); g.translate(-W / 2, -H / 2); }
    var cielo = g.createLinearGradient(0, 0, 0, hz); cielo.addColorStop(0, "#0b0024"); cielo.addColorStop(0.55, "#3a0b63"); cielo.addColorStop(1, "#ff2e8a");
    g.fillStyle = cielo; g.fillRect(0, 0, W, hz);
    var R = m * 0.27, sy = hz - R * 0.32 + R * 1.2 * (1 - eio(seg(t, 0, 0.34)));
    g.save(); g.beginPath(); g.rect(0, 0, W, hz); g.clip();
    var sol = g.createLinearGradient(0, sy - R, 0, sy + R); sol.addColorStop(0, "#ffe85a"); sol.addColorStop(0.55, "#ff8a3d"); sol.addColorStop(1, "#ff2e8a");
    g.shadowColor = "#ff5fa2"; g.shadowBlur = 40; g.fillStyle = sol; elip(g, cx, sy, R, R); g.fill(); g.shadowBlur = 0;
    g.fillStyle = cielo;
    for (i = 0; i < 7; i++) g.fillRect(cx - R - 2, sy + R * (0.04 + i * 0.135), 2 * R + 4, R * (0.022 + i * 0.013));
    g.restore();
    g.fillStyle = "#0a0016"; g.fillRect(0, hz, W, H - hz);
    var ph = (t * 5) % 1;
    for (var pasada = 0; pasada < 2; pasada++) {
      g.strokeStyle = pasada ? "#ff4fb0" : "rgba(255,46,154,.28)"; g.lineWidth = pasada ? 1.5 : 6;
      for (i = 0; i < 15; i++) { p = (i + ph) / 15; y = hz + (H - hz) * p * p; g.globalAlpha = c01(p * 1.6); linea(g, 0, y, W, y); }
      g.globalAlpha = 1;
      for (j = -12; j <= 12; j++) linea(g, cx + j * m * 0.02, hz, cx + j * W * 0.17, H);
    }
    g.strokeStyle = "#ffb3e2"; g.lineWidth = 2; linea(g, 0, hz, W, hz);
    function pb(qq) { return { x: -r * 2 + (cx + r * 2) * qq, y: fy - r - Math.abs(Math.sin(qq * Math.PI * 2.5)) * H * 0.3 * (1 - qq * 0.65) }; }
    if (t < 0.5) {
      q = seg(t, 0.05, 0.5);
      for (i = 10; i >= 1; i--) { var b = pb(Math.max(0, q - i * 0.012)); g.globalAlpha = (1 - i / 11) * 0.55; g.fillStyle = i % 2 ? "#19d3ff" : "#ff2e9a"; elip(g, b.x, b.y, r * (1 - i * 0.05), r * (1 - i * 0.05)); g.fill(); }
      g.globalAlpha = 1; var bb = pb(q); balon(g, bb.x, bb.y, r * (1 + seg(t, 0.42, 0.5) * 0.5), q * 14);
    } else {
      var e = seg(t, 0.5, 0.86), y0 = pb(1).y;
      for (i = 0; i < P.x.length; i++) { p = P.x[i]; g.globalAlpha = 1 - e; g.fillStyle = p.c; var ss = p.s * (1 - e * 0.5) * (m / 500); g.fillRect(cx + p.vx * e * m * 0.75 - ss / 2, y0 + p.vy * e * m * 0.75 + e * e * m * 0.45 - ss / 2, ss, ss); }
      g.globalAlpha = 1;
      q = seg(t, 0.56, 0.7);
      if (q > 0) {
        var s = m * 0.15 * eob(q) * (1 + 0.05 * Math.sin(t * 60)), py = H * 0.4;
        for (i = 0; i < 2; i++) { var L = (seg(t, 0.58 + i * 0.08, 0.84 + i * 0.08)); if (L > 0 && L < 1) { g.strokeStyle = "rgba(111,243,255," + (1 - L).toFixed(3) + ")"; g.lineWidth = 3; elip(g, cx, py, s * (0.9 + L * 1.8), s * (0.9 + L * 1.8)); g.stroke(); } }
        g.beginPath(); g.moveTo(cx - s * 0.42, py - s * 0.55); g.lineTo(cx + s * 0.62, py); g.lineTo(cx - s * 0.42, py + s * 0.55); g.closePath();
        g.fillStyle = "rgba(255,46,154,.4)"; g.fill(); g.shadowColor = "#19d3ff"; g.shadowBlur = 22; g.strokeStyle = "#7ff6ff"; g.lineWidth = Math.max(3, s * 0.07); g.lineJoin = "round"; g.stroke(); g.shadowBlur = 0;
      }
    }
    g.restore();
    if (!rejilla) { var rc = document.createElement("canvas"); rc.width = 2; rc.height = 4; var rx = rc.getContext("2d"); rx.fillStyle = "rgba(0,0,0,.22)"; rx.fillRect(0, 0, 2, 1); rejilla = g.createPattern(rc, "repeat"); }
    if (rejilla) { g.fillStyle = rejilla; g.fillRect(0, 0, W, H); }
    destello(g, W, H, t >= 0.5 ? (1 - seg(t, 0.5, 0.58)) * 0.85 : 0, "#ffffff");
    if (ct > 0.55) { var lw = W * (1 - seg(t, 0.95, 1)); g.fillStyle = "rgba(255,255,255," + (0.5 + 0.5 * seg(ct, 0.55, 1)).toFixed(3) + ")"; g.fillRect(cx - lw / 2, H / 2 - 1.5, lw, 3); }
  }

  /* Mapas: carta náutica que se dibuja sola, brújula que gira y se asienta, ruta de avión y una chincheta que cae con ondas */
  function rosa(g, R, rot, a) {
    var k, an, len, w, tx, ty, lx, ly;
    g.save(); g.globalAlpha = a; g.rotate(rot);
    g.strokeStyle = "rgba(255,210,58,.9)"; g.lineWidth = R * 0.03; elip(g, 0, 0, R, R); g.stroke();
    g.strokeStyle = "rgba(255,210,58,.45)"; g.lineWidth = R * 0.015; elip(g, 0, 0, R * 0.86, R * 0.86); g.stroke();
    g.lineWidth = R * 0.018; g.strokeStyle = "rgba(255,226,140,.8)";
    for (k = 0; k < 32; k++) { an = k * TAU / 32; linea(g, Math.cos(an) * R * 0.88, Math.sin(an) * R * 0.88, Math.cos(an) * R * (k % 4 ? 0.94 : 0.99), Math.sin(an) * R * (k % 4 ? 0.94 : 0.99)); }
    for (var pas = 1; pas >= 0; pas--) for (k = pas; k < 8; k += 2) {
      an = k * Math.PI / 4 - Math.PI / 2; len = pas ? R * 0.52 : R * 0.82; w = pas ? R * 0.08 : R * 0.13;
      tx = Math.cos(an) * len; ty = Math.sin(an) * len; lx = Math.cos(an + Math.PI / 2) * w; ly = Math.sin(an + Math.PI / 2) * w;
      g.fillStyle = pas ? "#e9c56a" : "#ffe58a"; g.beginPath(); g.moveTo(0, 0); g.lineTo(tx, ty); g.lineTo(lx, ly); g.closePath(); g.fill();
      g.fillStyle = pas ? "#8f6a12" : "#b8860b"; g.beginPath(); g.moveTo(0, 0); g.lineTo(tx, ty); g.lineTo(-lx, -ly); g.closePath(); g.fill();
    }
    g.fillStyle = "#fff3c4"; elip(g, 0, 0, R * 0.08, R * 0.08); g.fill();
    g.fillStyle = "#ffd23a"; g.font = "900 " + (R * 0.22).toFixed(1) + "px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("N", 0, -R * 1.16);
    g.restore();
  }
  function chincheta(g, x, y, hh, sx, sy) {
    var r = hh * 0.3;
    g.save(); g.translate(x, y); g.scale(sx, sy);
    var gr = g.createLinearGradient(-r, -hh, r, 0); gr.addColorStop(0, "#ff7a5c"); gr.addColorStop(1, "#c4153a");
    g.fillStyle = gr; g.beginPath(); g.arc(0, -hh * 0.64, r, Math.PI / 2 + 0.72, Math.PI / 2 - 0.72 + TAU); g.lineTo(0, 0); g.closePath(); g.fill();
    g.strokeStyle = "#ffd23a"; g.lineWidth = hh * 0.045; g.stroke();
    g.fillStyle = "#fff6d6"; elip(g, 0, -hh * 0.64, r * 0.42, r * 0.42); g.fill();
    g.restore();
  }
  function cineMapas(g, W, H, t, P) {
    var cx = W / 2, cy = H * 0.52, m = Math.min(W, H), i, n, lp = eio(seg(t, 0, 0.32)), zt = seg(t, 0.82, 1), st = m * 0.12, ext = Math.hypot(W, H);
    fondoRadial(g, W, H, cx, cy, "#14406a", "#08203b", "#030c18");
    g.save(); g.translate(cx, cy); g.scale(1 + zt * zt * 6, 1 + zt * zt * 6); g.translate(-cx, -cy);
    g.save(); g.translate(cx, cy); g.rotate(-0.12 + t * 0.06); g.scale(1 + t * 0.15, 1 + t * 0.15);
    n = Math.ceil(ext / st);
    for (i = -n; i <= n; i++) {
      g.strokeStyle = i % 3 ? "rgba(255,210,58,.22)" : "rgba(255,210,58,.5)"; g.lineWidth = i % 3 ? 1 : 1.6;
      var l = ext * lp; linea(g, i * st, -ext, i * st, -ext + 2 * l); linea(g, -ext, i * st, -ext + 2 * l, i * st);
    }
    g.restore();
    var ca = seg(t, 0.03, 0.2), rot = TAU * 2.4 * (1 - eio(seg(t, 0.03, 0.5))) + 0.18 * Math.sin(t * 40) * (1 - seg(t, 0.38, 0.6));
    if (ca > 0) { g.save(); g.translate(cx, cy); rosa(g, m * 0.27 * (0.55 + 0.45 * eob(ca)), rot, ca * (1 - 0.65 * seg(t, 0.5, 0.66))); g.restore(); }
    var fp = eio(seg(t, 0.16, 0.5)), ax = W * 0.06, ay = H * 0.94, bx = W * 0.16, by = H * 0.12, px0, py0, px1, py1, k;
    if (fp > 0) {
      g.strokeStyle = "rgba(255,240,200,.9)"; g.lineWidth = 2.4; g.lineCap = "round";
      for (k = 0; k < 40 * fp; k++) {
        var u0 = k / 40, u1 = Math.min(fp, (k + 0.55) / 40);
        px0 = (1 - u0) * (1 - u0) * ax + 2 * u0 * (1 - u0) * bx + u0 * u0 * cx; py0 = (1 - u0) * (1 - u0) * ay + 2 * u0 * (1 - u0) * by + u0 * u0 * cy;
        px1 = (1 - u1) * (1 - u1) * ax + 2 * u1 * (1 - u1) * bx + u1 * u1 * cx; py1 = (1 - u1) * (1 - u1) * ay + 2 * u1 * (1 - u1) * by + u1 * u1 * cy;
        linea(g, px0, py0, px1, py1);
      }
      if (fp < 1) {
        var hx = (1 - fp) * (1 - fp) * ax + 2 * fp * (1 - fp) * bx + fp * fp * cx, hy = (1 - fp) * (1 - fp) * ay + 2 * fp * (1 - fp) * by + fp * fp * cy;
        var dx = 2 * (1 - fp) * (bx - ax) + 2 * fp * (cx - bx), dy = 2 * (1 - fp) * (by - ay) + 2 * fp * (cy - by), pa = Math.atan2(dy, dx), ps = m * 0.035;
        g.save(); g.translate(hx, hy); g.rotate(pa); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(ps, 0); g.lineTo(-ps * 0.7, -ps * 0.75); g.lineTo(-ps * 0.35, 0); g.lineTo(-ps * 0.7, ps * 0.75); g.closePath(); g.fill(); g.restore();
      }
    }
    var pd = seg(t, 0.46, 0.6), hp = m * 0.2;
    for (i = 0; i < 3; i++) {
      var L = seg(t, 0.6 + i * 0.06, 0.9 + i * 0.06);
      if (L > 0 && L < 1) { g.strokeStyle = "rgba(255,210,58," + ((1 - L) * 0.9).toFixed(3) + ")"; g.lineWidth = 3; elip(g, cx, cy, m * (0.03 + L * 0.38), m * (0.03 + L * 0.38) * 0.42); g.stroke(); }
    }
    if (pd > 0) {
      g.fillStyle = "rgba(0,0,0," + (0.35 * pd).toFixed(3) + ")"; elip(g, cx, cy, hp * 0.16 * (0.4 + pd * 0.6), hp * 0.05); g.fill();
      var sq = Math.sin(seg(t, 0.6, 0.72) * Math.PI) * 0.2;
      chincheta(g, cx, cy - (1 - pd * pd) * H * 0.75, hp, 1 + sq, 1 - sq);
    }
    g.restore();
    destello(g, W, H, zt * zt * 1.1, "#fff1c2");
  }

  /* Luna · tycoon: viaje entre estrellas, el alien saluda sobre el horizonte lunar y sale una fuente de monedas */
  function moneda(g, x, y, r, w) {
    var a = Math.max(0.1, Math.abs(w));
    g.save(); g.translate(x, y); g.scale(a, 1);
    var gr = g.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, "#fff3a6"); gr.addColorStop(0.5, "#ffc21a"); gr.addColorStop(1, "#c98a00");
    g.fillStyle = gr; elip(g, 0, 0, r, r); g.fill(); g.strokeStyle = "#8a5a00"; g.lineWidth = r * 0.12; g.stroke();
    if (a > 0.4) { g.fillStyle = "#8a5a00"; g.font = "900 " + (r * 1.15).toFixed(1) + "px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("T", 0, r * 0.06); }
    g.restore();
  }
  function cineLuna(g, W, H, t, P) {
    var cx = W / 2, m = Math.min(W, H), i, p, d, r, zt = seg(t, 0.82, 1);
    fondoRadial(g, W, H, cx, H * 0.35, "#5226a0", "#1a0a3d", "#06020f");
    g.lineCap = "round";
    for (i = 0; i < P.s.length; i++) {
      p = P.s[i]; d = (p.d + t * 0.9) % 1; r = m * 0.03 + d * d * m * 0.95;
      g.strokeStyle = "rgba(255,255,255," + (d * 0.9).toFixed(3) + ")"; g.lineWidth = 0.6 + d * 1.6;
      linea(g, cx + Math.cos(p.a) * r, H * 0.35 + Math.sin(p.a) * r, cx + Math.cos(p.a) * (r + d * d * m * 0.09), H * 0.35 + Math.sin(p.a) * (r + d * d * m * 0.09));
    }
    var S = m * 0.44, hy = H * 0.8 + (1 - eio(seg(t, 0, 0.25))) * m * 0.4, ay = hy - S * 0.9 + (1 - eob(seg(t, 0.1, 0.32))) * S * 1.2;
    for (i = 0; i < P.c.length; i++) {
      p = P.c[i]; var e = (t - 0.3 - p.d) * 1.3;
      if (e <= 0) continue;
      moneda(g, cx + p.vx * e * m * 0.8, hy - S * 0.45 - p.vy * e * m + 1.55 * e * e * m, m * 0.032 * p.r, Math.cos(e * 14 + p.ph));
    }
    alien(g, cx - S / 2, ay, S, t * 3, 1, t > 0.5 ? Math.abs(Math.sin((t - 0.5) * 22)) * 0.8 : 0);
    var gr = g.createRadialGradient(cx - m * 0.3, hy, 0, cx, hy + m * 1.1, m * 1.4); gr.addColorStop(0, "#f4f2ff"); gr.addColorStop(0.5, "#b9b4d4"); gr.addColorStop(1, "#6f6a8c");
    g.fillStyle = gr; elip(g, cx, hy + m * 1.15, Math.max(W, m * 1.6) * 0.95, m * 1.15); g.fill();
    g.fillStyle = "rgba(90,84,120,.35)";
    elip(g, cx - W * 0.22, hy + m * 0.06, m * 0.07, m * 0.018); g.fill(); elip(g, cx + W * 0.25, hy + m * 0.1, m * 0.1, m * 0.025); g.fill(); elip(g, cx + W * 0.05, hy + m * 0.16, m * 0.05, m * 0.014); g.fill();
    g.fillStyle = "rgba(255,240,170,.9)";
    for (i = 0; i < 8; i++) { var sp2 = seg(t, 0.35 + i * 0.05, 0.55 + i * 0.05); if (sp2 > 0 && sp2 < 1) chispa(g, cx + Math.cos(i * 2.4) * m * 0.32, H * 0.3 + Math.sin(i * 1.7) * m * 0.18, m * 0.025 * Math.sin(sp2 * Math.PI)); }
    destello(g, W, H, zt * zt * 1.1, "#efe6ff");
  }

  /* estela de velocidad alrededor del globo mientras gira muy rápido */
  function estelaGiro(g, p, col) {
    var i, a0, a = Math.sin(p * Math.PI);
    if (a <= 0) return;
    g.lineCap = "round";
    for (i = 0; i < 7; i++) {
      a0 = E.spin * 1.0 + i * 0.9;
      g.strokeStyle = "rgba(" + col + "," + (a * (0.55 - i * 0.05)).toFixed(3) + ")"; g.lineWidth = 3 + (i % 3) * 2;
      g.beginPath(); g.arc(E.cx, E.cy, E.R * (1.05 + i * 0.045), a0, a0 + 0.7 + a * 0.6); g.stroke();
    }
  }

  function pintaCine(ts) {
    if (!cg || !E.cin) return;
    var C = E.cin, lt = ts - C.t0, d = E.cdpr || 1, W = E.W, H = E.H, t;
    cg.setTransform(d, 0, 0, d, 0, 0); cg.clearRect(0, 0, W, H); cg.globalAlpha = 1;
    if (lt < C.c0) {
      if (C.tipo !== "luna" && lt < SPIN_D + 60) estelaGiro(cg, c01(lt / SPIN_D), PAL[REINO[C.tipo]].c.join(","));
      return;
    }
    t = c01((lt - C.c0) / CD);
    cg.save(); cg.globalAlpha = 1;
    if (C.tipo === "letras") cineLetras(cg, W, H, t, C.P);
    else if (C.tipo === "dinamicos") cineVideo(cg, W, H, t, C.P);
    else if (C.tipo === "mapas") cineMapas(cg, W, H, t, C.P);
    else cineLuna(cg, W, H, t, C.P);
    cg.restore();
    cine.style.opacity = c01((lt - C.c0) / 110).toFixed(3);
  }

  /* sonido sintetizado (respeta el ajuste de sonido de la web) */
  var AC = null;
  function audio() {
    try {
      if (!(window.TIKI && TIKI.ajustes && TIKI.ajustes.sonido && TIKI.ajustes.sonido())) return null;
      if (!AC) { var K = window.AudioContext || window.webkitAudioContext; if (!K) return null; AC = new K(); }
      if (AC.state === "suspended") AC.resume();
      return AC;
    } catch (e) { return null; }
  }
  function tono(a, t0, f, dur, tipo, vol, f2) {
    var o = a.createOscillator(), g = a.createGain();
    o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function ruido(a, t0, dur, f1, f2, vol) {
    var n = Math.round(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0), i;
    for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; f.type = "bandpass"; f.Q.value = 1.1; f.frequency.setValueAtTime(f1, t0); f.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t0); s.stop(t0 + dur + 0.02);
  }
  function sonidoCine(tipo, c0) {
    var a = audio(); if (!a) return;
    try {
      var n = a.currentTime + 0.02, b = n + c0 / 1000, D = CD / 1000, i;
      if (tipo !== "luna") ruido(a, n, 0.8, 260, 2800, 0.12); else ruido(a, n, 0.5, 600, 180, 0.07);
      if (tipo === "letras") {
        [784, 988, 1175, 1568].forEach(function (f, k) { tono(a, b + (0.27 + k * 0.1) * D, f, 0.22, "triangle", 0.09); });
        tono(a, b + 0.68 * D, 1568, 0.45, "sine", 0.06); tono(a, b + 0.68 * D, 2093, 0.45, "sine", 0.04);
      } else if (tipo === "dinamicos") {
        [523, 659, 784, 1047].forEach(function (f, k) { tono(a, b + (0.04 + k * 0.045) * D, f, 0.09, "square", 0.035); });
        for (i = 0; i < 3; i++) tono(a, b + (0.16 + i * 0.12) * D, 330, 0.08, "square", 0.03, 660);
        ruido(a, b + 0.5 * D, 0.35, 1800, 180, 0.15); tono(a, b + 0.5 * D, 140, 0.35, "sine", 0.16, 40);
        tono(a, b + 0.58 * D, 880, 0.16, "square", 0.035, 1760);
      } else if (tipo === "mapas") {
        for (i = 0; i < 5; i++) tono(a, b + (0.06 + i * 0.07) * D, 2300, 0.03, "triangle", 0.03);
        ruido(a, b + 0.18 * D, 0.4, 600, 1600, 0.05);
        tono(a, b + 0.6 * D, 1046, 0.9, "sine", 0.1); tono(a, b + 0.6 * D, 2093, 0.6, "sine", 0.035);
      } else {
        tono(a, b + 0.16 * D, 660, 0.12, "sine", 0.07, 990); tono(a, b + 0.27 * D, 990, 0.14, "sine", 0.07, 620);
        for (i = 0; i < 7; i++) { tono(a, b + (0.33 + i * 0.055) * D, 1318, 0.06, "square", 0.025); tono(a, b + (0.33 + i * 0.055) * D + 0.05, 1760, 0.12, "square", 0.025); }
      }
    } catch (e) { /* sin sonido */ }
  }

  function empiezaCine(tipo) {
    var now = performance.now(), lu = tipo === "luna";
    E.sel = tipo; E.drag = null; E.fin = false;
    E.cin = { tipo: tipo, t0: now, s0: E.spin, c0: lu ? 420 : 900, P: particulas() }; E.cin.fin = E.cin.c0 + CD;
    E.selT0 = lu ? now : now + ZOOM0;
    if (velo) {
      var p = lu ? null : PAL[REINO[tipo]];
      velo.style.background = lu ? "radial-gradient(circle at 50% 40%, #5226a0 0, #1a0a3d 60%, #06020f 100%)" : "radial-gradient(circle at 50% 50%, rgb(" + p.t.join(",") + ") 0, rgb(" + p.o.join(",") + ") 62%, #05060f 100%)";
    }
    sp.classList.add("vs--elige"); if (lu) sp.classList.add("vs--eligeL");
    if (cine) cine.style.opacity = "1";
    sonidoCine(tipo, E.cin.c0);
    if (!E.raf) E.raf = requestAnimationFrame(bucle);
  }
  function acaba() {
    if (!E.cin || E.fin) return;
    E.fin = true;
    if (E.cin.tipo === "luna" && typeof window.TIKI_TYCOON === "function") window.TIKI_TYCOON("hub");
    terminar();
  }

  /* ---------- medidas ---------- */
  function medir() {
    E.W = sp.clientWidth || window.innerWidth; E.H = sp.clientHeight || window.innerHeight;
    var ancho = E.W / E.H >= 1.05, top = ancho ? 56 : 108, bot = 12, cm = document.getElementById("cmp"), rb = cm && cm.getBoundingClientRect(), b2, libre;
    /* si el aviso de cookies ocupa la parte baja, el globo cabe entero por encima (solo si queda sitio suficiente) */
    if (rb && rb.height > 0 && rb.top > E.H * 0.4 && rb.top < E.H) { b2 = E.H - rb.top + 8; if (E.H - top - b2 >= 0.58 * E.H) bot = Math.max(bot, b2); }
    libre = E.H - top - bot;
    /* en vertical la luna ocupa una banda propia entre el título y el globo (arriba a la derecha, siempre visible) */
    var banda = 0, R0;
    if (!ancho) { R0 = Math.min(E.W * 0.98, libre - 100) / 2; E.mr = clamp(R0 * 0.25, 24, 60); banda = 2 * E.mr + 14; }
    E.top = top;
    E.D = Math.max(180, Math.min(E.W * (ancho ? 0.96 : 0.98), libre - banda)); E.R = E.D / 2;
    E.base = { x: E.W / 2, y: top + (ancho ? libre / 2 : banda + Math.max(0, libre - banda - E.D) * 0.3 + E.D / 2) };
    E.k = clamp(E.D / 520, 0.6, 1.12); E.rho = 0.6;
    sp.style.setProperty("--vs-k", E.k.toFixed(3));
    sp.classList.toggle("vs--compacto", ancho && E.H < 480);
    mundo.style.width = E.D + "px"; mundo.style.height = E.D + "px";
    var dpr = Math.min(window.devicePixelRatio || 1, 2), N = clamp(Math.round(E.D * dpr), 200, E.nMax);
    if (N !== G.N) prepara(N);
    if (cine) { E.cdpr = Math.min(window.devicePixelRatio || 1, 1.5); cine.width = Math.round(E.W * E.cdpr); cine.height = Math.round(E.H * E.cdpr); }
    if (est) { E.edpr = Math.min(window.devicePixelRatio || 1, 2); est.width = Math.round(E.W * E.edpr); est.height = Math.round(E.H * E.edpr); creaEstrellas(); }
    colocaLuna();
  }

  /* ---------- reparto de reinos y posiciones ---------- */
  function offActual() { return mod1024(OFF0 - E.spin * 1024 / TAU); }
  function reinoEn(x, y) {
    var dx = x - E.cx, dy = y - E.cy, r = Math.hypot(dx, dy), hubR = hub ? hub.offsetWidth * 0.6 : 0;
    if (r > E.R || r < hubR) return null;
    var lc = mod1024(-Math.atan2(dy, dx) / TAU * 1024 + offActual()), rc = mod1024(lc - COL0);
    return NOM[Math.min(2, (rc * 0.0029296875) | 0)];
  }
  function angDe(e) { return Math.atan2(e.clientY - E.cy, e.clientX - E.cx); }

  function pinta(ts, dt) {
    var e = ease(E.p), sv = E.spin + (1 - e) * 2.2, offc = OFF0 - sv * 1024 / TAU, rho = E.rho * E.R * (0.35 + 0.65 * e), i, n, ang, x, y;
    var s = 0.55 + 0.45 * e, tx = 0, ty = 0, cx = E.cx, cy = E.cy, q = 0, z = 0;
    for (i = 0; i < 3; i++) {
      n = NOM[i]; ang = -(CC[i] - offc) * TAU / 1024; x = cx + Math.cos(ang) * rho; y = cy + Math.sin(ang) * rho;
      E.pos[n] = { x: x, y: y }; E.anclas[n] = { x: Math.round(x), y: Math.round(y) };
      lados[n].style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) translate(-50%,-50%)";
    }
    var mop = 1;
    if (E.sel === "luna") {
      q = c01((ts - E.selT0) / 520); z = eio(q); s = 1 - 0.3 * z; mop = 1 - z;
      var Lu = E.luna;
      if (Lu && luna) {
        var LS = Math.hypot(E.W, E.H) / (2 * Lu.r) * 1.15, lsc = 1 + (LS - 1) * z * z;
        luna.style.transform = "translate3d(" + (Lu.x - Lu.r + (E.W / 2 - Lu.x) * z).toFixed(1) + "px," + (Lu.y - Lu.r + (E.H / 2 - Lu.y) * z).toFixed(1) + "px,0) scale(" + lsc.toFixed(3) + ")";
      }
      if (velo) velo.style.opacity = Math.max(0, (q - 0.55) / 0.45).toFixed(3);
    } else if (E.sel) {
      q = c01((ts - E.selT0) / ZOOM_D); z = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
      var P0 = E.pos[E.sel], p0x = P0.x - cx, p0y = P0.y - cy; s = 1 + 3.6 * z;
      tx = P0.x * (1 - z) + (E.W / 2) * z - cx - s * p0x; ty = P0.y * (1 - z) + (E.H / 2) * z - cy - s * p0y;
      if (velo) velo.style.opacity = Math.max(0, (q - 0.5) / 0.5).toFixed(3);
    }
    mundo.style.transform = "translate3d(" + (cx - E.D / 2 + tx).toFixed(1) + "px," + (cy - E.D / 2 + ty).toFixed(1) + "px,0) scale(" + s.toFixed(4) + ")";
    mundo.style.opacity = (Math.min(1, e * 1.8) * mop).toFixed(3);
    if (hub) hub.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
    /* brillo del reino apuntado */
    var hv = E.hover || E.foco, cambio = false, r, k = reducido ? 1 : 1 - Math.exp(-(dt || 0.016) * 10);
    for (r = 0; r < 3; r++) {
      E.briT[r] = hv && REINO[hv] === r ? 1.3 : 1;
      if (Math.abs(E.briT[r] - E.bri[r]) > 0.004) { E.bri[r] += (E.briT[r] - E.bri[r]) * k; cambio = true; }
    }
    if (cambio || !E.tablaOk) { tabla(); E.tablaOk = true; }
    var t0 = performance.now();
    renderGlobo(sv);
    return { q: q, coste: performance.now() - t0 };
  }

  function bucle(ts) {
    E.raf = 0;
    if (!E.abierto) return;
    var dt = Math.min(0.05, (ts - (E.last || ts)) / 1000), seguir = true, k, o, r;
    E.last = ts;
    if (E.p < 1) E.p = Math.min(1, (ts - E.t0) / 750);
    var C = E.cin, lt = C ? ts - C.t0 : 0;
    if (C && C.tipo !== "luna" && lt <= SPIN_D + 30) { E.spin = C.s0 + 2 * TAU * eio(c01(lt / SPIN_D)); E.vel = 0; }
    else if (!E.drag && !C) {
      var tg = (E.hover || E.foco) && !E.sel ? E.auto * 0.1 : E.auto;
      E.vel += (tg - E.vel) * (1 - Math.exp(-dt * 1.8)); E.spin += E.vel * dt;
    }
    o = { x: E.base.x, y: E.base.y };
    if (E.ptr.on && !E.sel) { o.x += (E.ptr.x / E.W - 0.5) * E.W * 0.02; o.y += (E.ptr.y / E.H - 0.5) * E.H * 0.02; }
    k = 1 - Math.exp(-dt * 7); E.cx += (o.x - E.cx) * k; E.cy += (o.y - E.cy) * k;
    r = C && lt > (C.tipo === "luna" ? 600 : ZOOM0 + ZOOM_D + 40) ? { q: 1, coste: 0 } : pinta(ts, dt);
    if (!C) E.coste = E.coste * 0.9 + r.coste * 0.1;
    if (!C && E.coste > 14 && E.nMax > 260 && ++E.lentos > 25) { E.lentos = 0; E.nMax = Math.max(260, Math.round(G.N * 0.85)); medir(); } else if (E.coste <= 13) E.lentos = 0;
    if (!E.estUlt || ts - E.estUlt > 33) { var edt = E.estUlt ? Math.min(0.1, (ts - E.estUlt) / 1000) : 0; E.estUlt = ts; if (!C) pintaEstrellas(ts, edt); if (!C || C.tipo === "luna") pintaAlien(ts); }
    if (C) { pintaCine(ts); if (lt >= C.fin) acaba(); }
    if (seguir && E.abierto) E.raf = requestAnimationFrame(bucle);
  }
  function pide() {
    if (!E.abierto) return;
    if (reducido) { if (!E.sel) { E.cx = E.base.x; E.cy = E.base.y; pinta(0, 1); } }
    else if (!E.raf) E.raf = requestAnimationFrame(bucle);
  }

  /* ---------- textura de tierra (solo al abrir por primera vez) ---------- */
  function cargaTierra() {
    if (E.tierra || E.tierraCargando) return;
    E.tierraCargando = true;
    var im = new Image();
    im.onload = function () {
      try {
        var c = document.createElement("canvas"), x, d, i;
        c.width = 1024; c.height = 512; x = c.getContext("2d"); x.drawImage(im, 0, 0, 1024, 512);
        d = x.getImageData(0, 0, 1024, 512).data;
        for (i = 0; i < 1024 * 512; i++) TEX[i] = d[i * 4];
        E.tierra = true; pide();
      } catch (e) {}
    };
    im.onerror = function () { E.tierraCargando = false; };
    im.src = "mapas/tierra.png";
  }

  /* ---------- abrir, cerrar, elegir ---------- */
  function libera() { E.timers.forEach(clearTimeout); E.timers = []; if (E.raf) { cancelAnimationFrame(E.raf); E.raf = 0; } }
  function abrir() {
    libera(); medir(); cargaTierra();
    E.abierto = true; E.sel = null; E.cin = null; E.fin = false; E.hover = null; E.foco = null; E.drag = null; E.last = 0; E.estUlt = 0; E.coste = 0; E.lentos = 0;
    E.spin = 0; E.vel = E.auto; E.cx = E.base.x; E.cy = E.base.y; E.bri = [1, 1, 1]; E.tablaOk = false;
    E.t0 = performance.now(); E.p = reducido ? 1 : 0;
    if (velo) { velo.style.opacity = "0"; velo.style.background = ""; }
    if (aviso) aviso.hidden = true;
    sp.classList.remove("vs--elige", "vs--eligeL", "vs--fuera"); sp.classList.add("vs--abre");
    if (cine) cine.style.opacity = "0";
    if (reducido) pintaAlien(0);
    Object.keys(lados).forEach(function (n) { lados[n].classList.remove("vs--resalta"); });
    pinta(E.t0, 0.016); pintaEstrellas(E.t0);
    E.timers.push(setTimeout(function () { sp.classList.remove("vs--abre"); }, 1000));
    if (!reducido) E.raf = requestAnimationFrame(bucle);
  }
  function cerrar() {
    E.abierto = false; libera();
    sp.hidden = true; sp.classList.remove("vs--elige", "vs--eligeL", "vs--fuera", "vs--abre"); h.classList.remove("vs-abierto");
    if (velo) velo.style.opacity = "0";
    E.cin = null; if (cine) cine.style.opacity = "0"; if (cg) { cg.setTransform(1, 0, 0, 1, 0, 0); cg.clearRect(0, 0, cine.width, cine.height); }
  }
  function terminar() {
    sp.classList.add("vs--fuera");
    E.timers.push(setTimeout(cerrar, reducido ? 0 : 190));
  }
  function elegir(n) {
    if (E.sel || !E.abierto || !lados[n]) return;
    var tab = document.querySelector('[data-grupo-btn="' + n + '"]'), p = PAL[REINO[n]];
    if (tab) tab.click();
    window.scrollTo(0, 0); h.classList.remove("vs-abierto");
    E.p = 1;
    if (reducido || !cg) {
      E.sel = n; E.drag = null; terminar(); return;
    }
    empiezaCine(n);
  }
  function resalta(n) {
    E.hover = n;
    Object.keys(lados).forEach(function (m) { lados[m].classList.toggle("vs--resalta", m === n); });
    pide();
  }

  /* ---------- eventos ---------- */
  Object.keys(lados).forEach(function (n) {
    var el = lados[n];
    el.addEventListener("click", function () { elegir(n); });
    el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !E.drag) resalta(n); });
    el.addEventListener("pointerleave", function () { if (E.hover === n) resalta(null); });
    el.addEventListener("focus", function () { var v = false; try { v = el.matches(":focus-visible"); } catch (e) {} if (v) { E.foco = n; pide(); } });
    el.addEventListener("blur", function () { if (E.foco === n) { E.foco = null; pide(); } });
  });
  [luna, chip].forEach(function (el) {
    if (!el) return;
    el.addEventListener("click", function () { avisoLuna(); });
    el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { luna.classList.add("vs--resalta"); chip.classList.add("vs--resalta"); } });
    el.addEventListener("pointerleave", function () { luna.classList.remove("vs--resalta"); chip.classList.remove("vs--resalta"); });
  });
  mundo.addEventListener("pointerdown", function (e) {
    if (E.sel || !E.abierto || (e.button !== undefined && e.button > 0)) return;
    E.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), a: angDe(e), mov: 0, lt: performance.now() };
    try { mundo.setPointerCapture(e.pointerId); } catch (x) {}
    mundo.classList.add("vs--arrastra");
  });
  mundo.addEventListener("pointermove", function (e) {
    var d = E.drag, a, da, now, dtt;
    if (d && e.pointerId === d.id) {
      d.mov = Math.max(d.mov, Math.hypot(e.clientX - d.x0, e.clientY - d.y0));
      a = angDe(e);
      if (d.mov > 6) {
        da = d.a - a; if (da > Math.PI) da -= TAU; else if (da < -Math.PI) da += TAU;
        E.spin += da; now = performance.now(); dtt = Math.max(0.008, (now - d.lt) / 1000); d.lt = now;
        E.vel += (clamp(da / dtt, -7, 7) - E.vel) * 0.35;
        pide();
      }
      d.a = a;
    } else if (e.pointerType === "mouse") {
      var n = reinoEn(e.clientX, e.clientY);
      if (n !== E.hover) resalta(n);
    }
  });
  function suelta(e, cancela) {
    var d = E.drag;
    if (!d || e.pointerId !== d.id) return;
    E.drag = null; mundo.classList.remove("vs--arrastra");
    if (!cancela && d.mov <= 8 && performance.now() - d.t0 < 700) { var n = reinoEn(e.clientX, e.clientY); if (n) elegir(n); }
    pide();
  }
  mundo.addEventListener("pointerup", function (e) { suelta(e, false); });
  mundo.addEventListener("pointercancel", function (e) { suelta(e, true); });
  mundo.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !E.drag && E.hover && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".vs__lado"))) resalta(null); });
  sp.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    E.ptr.x = e.clientX; E.ptr.y = e.clientY; E.ptr.on = true;
  });
  sp.addEventListener("pointerleave", function () { E.ptr.on = false; });
  sp.addEventListener("pointerdown", function () { if (E.cin && performance.now() - E.cin.t0 > 400) acaba(); });
  document.addEventListener("keydown", function (e) {
    if (!E.abierto || sp.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (E.cin) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && performance.now() - E.cin.t0 > 250) acaba(); }
      return;
    }
    var i = "123".indexOf(e.key);
    if (e.key === "4") { e.preventDefault(); avisoLuna(); return; }
    if (e.key.length === 1 && i >= 0) { e.preventDefault(); elegir(ORDEN_TECLAS[i]); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); E.spin += (e.key === "ArrowLeft" ? -1 : 1) * 0.26; pide(); }
  });
  document.addEventListener("click", function () { /* al aceptar o rechazar las cookies el aviso desaparece: el globo recupera el sitio */
    if (!E.abierto) return;
    setTimeout(function () { if (E.abierto && !E.sel) { medir(); pide(); } }, 140);
  });
  window.addEventListener("resize", function () { if (!E.abierto) return; medir(); if (!E.sel) { E.cx = E.base.x; E.cy = E.base.y; } pide(); });

  sp.classList.add("vs--globo");

  /* Solo para pruebas */
  window.TIKI_SPLIT = {
    abrir: abrir, cerrar: cerrar, elegir: elegir,
    info: function () {
      return {
        abierto: E.abierto, o: E.W / E.H >= 1.05 ? "h" : "v", W: E.W, H: E.H, nombres: ORDEN_TECLAS.slice(), centro: { x: E.cx, y: E.cy }, base: { x: E.base.x, y: E.base.y },
        R: E.R, D: E.D, anclas: JSON.parse(JSON.stringify(E.anclas)), sel: E.sel, luna: E.luna ? JSON.parse(JSON.stringify(E.luna)) : null, reducido: reducido, spin: E.spin, tierra: E.tierra, N: G.N, coste: E.coste, cin: E.cin ? E.cin.tipo : null, ovni: E.ovnis && E.ovnis.length ? E.ovnis[0].tipo : null, ovnis: E.ovnis ? E.ovnis.length : 0, alien: alienS
      };
    },
    reino: function (x, y) { return reinoEn(x, y); },
    /* dibuja un fotograma fijo de una cinemática (t de 0 a 1) para capturas y pruebas */
    foto: function (tipo, t) {
      if (!cg) return false;
      var P = particulas(), d = E.cdpr || 1, fn = { letras: cineLetras, dinamicos: cineVideo, mapas: cineMapas, luna: cineLuna }[tipo];
      if (!fn) return false;
      cg.setTransform(d, 0, 0, d, 0, 0); cg.clearRect(0, 0, E.W, E.H); cg.save(); fn(cg, E.W, E.H, t, P); cg.restore(); cine.style.opacity = "1"; return true;
    }
  };
})();
