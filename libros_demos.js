/* LIBROS · las once pruebas jugables de /libros/ y de la página de cada libro (una por libro), con material real de los libros.
   Se registran en D[nombre](elemento). Datos en /libros_demos_datos.js; textos de «Fútbol mundial», dibujos y laberintos, aquí.
   Sin recursos externos (CSP 'self'), sin cookies ni datos guardados. */
(function () {
  "use strict";
  var T = window.TIKI_LIBROS, DD = window.TIKI_LIB_DEMOS, D = T.D, $ = T.$, $$ = T.$$, esc = T.esc, baraja = T.baraja, cta = T.cta, confeti = T.confeti, IMG = T.IMG;

  /* ================= VERDADERO O FALSO (preguntas de «Fútbol mundial») ================= */
  var VF_P = [
    ["Brasil ha ganado cinco Mundiales.", true, "Verdadero: 1958, 1962, 1970, 1994 y 2002. Nadie tiene más."],
    ["El primer Mundial se jugó en Brasil.", false, "Falso: fue en Uruguay, en 1930, y lo ganó la propia Uruguay."],
    ["La copa robada en 1966 la encontró un gato.", false, "Falso: la encontró un perro llamado Pickles, envuelta en papel bajo un seto de Londres."],
    ["El Real Madrid ganó las cinco primeras Copas de Europa.", true, "Verdadero: de 1956 a 1960, cinco seguidas."],
    ["España ha ganado cuatro Eurocopas.", true, "Verdadero: 1964, 2008, 2012 y 2024. Nadie tiene más."],
    ["La primera Eurocopa se jugó con 24 selecciones.", false, "Falso: en 1960 la fase final la jugaron solo cuatro."],
    ["México ha organizado tres Mundiales.", true, "Verdadero: 1970, 1986 y 2026. Fue el primer país en lograrlo."],
    ["Uruguay nunca ha ganado un Mundial.", false, "Falso: ganó dos, en 1930 y en 1950."],
    ["Alemania ganó 7-1 a Brasil en el Mundial de 2014.", true, "Verdadero: fue en la semifinal, en Belo Horizonte."],
    ["Con dos amarillas en un partido, el jugador es expulsado.", true, "Verdadero: dos amarillas suman una roja."],
    ["Un equipo puede tener 12 jugadores en el campo.", false, "Falso: son once por equipo, contando al portero."],
    ["Pelé ganó el Mundial de 1958 con 17 años.", true, "Verdadero: sigue siendo el campeón del mundo más joven."]
  ];
  var BIEN = ["¡Golazo!", "¡Eso es, crack!", "¡Bien visto!", "¡A la escuadra!"], MAL = ["¡Uy, al palo!", "¡Casi!", "¡Fuera de juego!", "¡Se te escapó!"];
  var VF = { s: null };
  VF.nueva = function () { VF.s = { q: baraja(VF_P).slice(0, 8), i: 0, ok: 0, res: [] }; VF.pinta(); };
  VF.pinta = function () {
    var s = VF.s, app = VF.el, q = s.q[s.i];
    var prog = s.q.map(function (_, k) { return '<i class="' + (k < s.res.length ? (s.res[k] ? "ok" : "mal") : k === s.i ? "act" : "") + '"></i>'; }).join("");
    if (s.i >= s.q.length) {
      var msg = s.ok === 8 ? "¡Pleno! Eres un experto en fútbol mundial." : s.ok >= 6 ? "¡Muy bien! Casi un pleno." : s.ok >= 4 ? "¡Nada mal! El libro te dejará en forma." : "¡A entrenar! En el libro aprenderás un montón.";
      app.innerHTML = '<div class="vf"><div class="vf__cab"><img class="vf__tiki si" src="' + IMG + 'tiki.webp" alt="Tiki" width="70" height="70"><p class="vf__bocadillo">' + esc(msg) + '</p></div>' +
        '<div class="vf__prog">' + prog + '</div><div class="vf__fin"><b>' + s.ok + '/8</b><button type="button" class="lb-btn lb-btn--sec" data-vf="otra">🔁 Jugar otra vez</button></div>' +
        cta("fm", "Estas preguntas son de «Fútbol mundial». En el libro hay más de 100 curiosidades y preguntas, 6 sopas de letras y un diploma.") + "</div>";
      if (s.ok >= 6) confeti(app);
      return;
    }
    app.innerHTML = '<div class="vf"><div class="vf__cab"><img class="vf__tiki" src="' + IMG + 'tiki.webp" alt="Tiki" width="70" height="70"><p class="vf__bocadillo">Pregunta ' + (s.i + 1) + ' de 8. ¿Verdadero o falso?</p></div>' +
      '<div class="vf__prog">' + prog + '</div><p class="vf__frase">' + esc(q[0]) + '</p><div class="vf__btns"><button type="button" class="vf__b vf__b--v" data-vf="v">Verdadero</button><button type="button" class="vf__b vf__b--f" data-vf="f">Falso</button></div>' +
      '<p class="vf__exp" hidden></p></div>';
  };
  VF.responde = function (v) {
    var s = VF.s, q = s.q[s.i], app = VF.el; if (!q || s.res.length > s.i) return;
    var bien = v === q[1]; s.res.push(bien); if (bien) s.ok++;
    $$(".vf__b", app).forEach(function (b) { b.disabled = true; });
    var t = $(".vf__tiki", app); t.classList.add(bien ? "si" : "no");
    $(".vf__bocadillo", app).textContent = (bien ? BIEN : MAL)[Math.floor(Math.random() * 4)];
    var ex = $(".vf__exp", app); ex.hidden = false; ex.className = "vf__exp " + (bien ? "ok" : "mal"); ex.textContent = q[2];
    var pr = $$(".vf__prog i", app); pr[s.i].className = bien ? "ok" : "mal";
    var sig = document.createElement("button"); sig.type = "button"; sig.className = "lb-btn lb-btn--amz"; sig.setAttribute("data-vf", "sig");
    sig.textContent = s.i < s.q.length - 1 ? "Siguiente →" : "Ver resultado"; ex.after(sig); sig.focus();
  };
  D.vf = function (el) {
    VF.el = el; VF.nueva();
    el.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-vf]"); if (!b) return;
      var a = b.getAttribute("data-vf");
      if (a === "v" || a === "f") VF.responde(a === "v");
      else if (a === "sig") { VF.s.i++; VF.pinta(); }
      else if (a === "otra") VF.nueva();
    });
  };

  /* ================= COLOREAR (dibujos de los libros) ================= */
  var DIB = [
    { id: "navidad-1", t: "Tiki, listo para Navidad", lib: "nav" }, { id: "navidad-2", t: "El portero más frío del mundo", lib: "nav" }, { id: "navidad-3", t: "El árbol de los balones", lib: "nav" },
    { id: "mega-1", t: "¡Tiki chuta a puerta!", lib: "mega" }, { id: "mega-2", t: "¡Campeones!", lib: "mega" }, { id: "mega-3", t: "La bota de oro", lib: "mega" }
  ];
  var COLORES = ["#e53935", "#ff7043", "#ffb300", "#fdd835", "#d4a017", "#7cb342", "#2e7d32", "#26c6da", "#1e88e5", "#283593", "#8e24aa", "#ec407a", "#f6c99b", "#8d6e63", "#bdbdbd", "#424242", "#ffffff"];
  var CO = { cv: null, cx: null, img: null, dib: null, col: "#e53935", pila: [], guard: {}, linea: null, listo: false };
  CO.init = function (app, lib) {
    CO.dib = null; CO.listo = false; CO.pila = [];
    var DD = DIB.filter(function (d) { return d.lib === lib; });
    var dibs = DD.map(function (d) { return '<button type="button" class="co__dib" data-dib="' + d.id + '" aria-pressed="false" aria-label="' + esc(d.t) + '"><img src="' + IMG + 'colorear/' + d.id + '.png" alt="" loading="lazy"></button>'; }).join("");
    var pal = COLORES.map(function (c, k) { return '<button type="button" class="co__col' + (c === "#ffffff" ? " co__col--goma" : "") + '" data-col="' + c + '" style="background:' + c + '" aria-pressed="' + (k === 0) + '" aria-label="' + (c === "#ffffff" ? "Goma (blanco)" : "Color " + c) + '">' + (c === "#ffffff" ? "🧽" : "") + '</button>'; }).join("");
    app.innerHTML = '<div class="co"><div class="co__w-lienzo"><div class="co__lienzo"><canvas width="900" height="900" aria-label="Dibujo para colorear: toca una zona para pintarla"></canvas></div><p class="lb-carga" style="margin-top:8px">Elige un color y toca una zona del dibujo para pintarla.</p></div>' +
      '<div class="co__lado"><div class="co__w-dib"><p class="co__h">Dibujos</p><div class="co__dibujos">' + dibs + '</div></div><div class="co__w-pal"><p class="co__h">Colores</p><div class="co__paleta">' + pal + '</div></div>' +
      '<div class="co__btns"><button type="button" data-co="deshacer">↶ Deshacer</button><button type="button" data-co="borrar">🗑 Empezar de nuevo</button><button type="button" class="prim" data-co="guardar">💾 Guardar mi dibujo</button></div></div></div><div data-co-cta></div>';
    CO.cv = $("canvas", app); CO.cx = CO.cv.getContext("2d", { willReadFrequently: true });
    app.addEventListener("click", function (ev) {
      var d = ev.target.closest("[data-dib]"); if (d) return CO.elige(d.getAttribute("data-dib"));
      var c = ev.target.closest("[data-col]"); if (c) { CO.col = c.getAttribute("data-col"); $$("[data-col]", app).forEach(function (b) { b.setAttribute("aria-pressed", b === c ? "true" : "false"); }); return; }
      var b = ev.target.closest("[data-co]"); if (!b) return;
      var a = b.getAttribute("data-co");
      if (a === "deshacer" && CO.pila.length) CO.cx.putImageData(CO.pila.pop(), 0, 0);
      else if (a === "borrar") { CO.pila = []; CO.base(); }
      else if (a === "guardar") CO.guardar();
    });
    CO.cv.addEventListener("pointerup", function (ev) {
      if (!CO.listo) return;
      var r = CO.cv.getBoundingClientRect();
      CO.pinta(Math.floor((ev.clientX - r.left) * CO.cv.width / r.width), Math.floor((ev.clientY - r.top) * CO.cv.height / r.height));
    });
    CO.elige(DD[0].id);
  };
  CO.elige = function (id) {
    if (CO.dib && CO.listo) CO.guard[CO.dib] = CO.cx.getImageData(0, 0, CO.cv.width, CO.cv.height);
    CO.dib = id; CO.pila = []; CO.listo = false;
    var d = DIB.filter(function (x) { return x.id === id; })[0];
    $$("[data-dib]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-dib") === id ? "true" : "false"); });
    $("[data-co-cta]").innerHTML = d.lib === "nav" ? cta("nav", "«" + d.t + "» es uno de los 6 dibujos de «La Navidad Futbolera de Tiki», que además trae un cuento, 14 días de retos y juegos en familia.")
      : cta("mega", "«" + d.t + "» sale del «Mega libro de actividades de fútbol»: más de 20 dibujos para colorear y más de 100 actividades.");
    var im = new Image();
    im.onload = function () {
      if (CO.dib !== id) return;
      CO.img = im; CO.cv.width = im.naturalWidth; CO.cv.height = im.naturalHeight;
      CO.cv.setAttribute("aria-label", "Dibujo para colorear: " + d.t);
      if (CO.guard[id]) { CO.cx.putImageData(CO.guard[id], 0, 0); CO.mascara(); } else CO.base();
      CO.listo = true;
    };
    im.src = IMG + "colorear/" + id + ".png";
  };
  CO.base = function () {
    CO.cx.fillStyle = "#fff"; CO.cx.fillRect(0, 0, CO.cv.width, CO.cv.height); CO.cx.drawImage(CO.img, 0, 0);
    var d = CO.cx.getImageData(0, 0, CO.cv.width, CO.cv.height), p = d.data;
    for (var i = 0; i < p.length; i += 4) { var v = p[i] < 128 ? 0 : 255; p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255; }
    CO.cx.putImageData(d, 0, 0); CO.mascara();
  };
  CO.mascara = function () {
    var d = CO.cx.getImageData(0, 0, CO.cv.width, CO.cv.height).data, n = CO.cv.width * CO.cv.height, m = new Uint8Array(n);
    var o = CO.img, t = document.createElement("canvas"); t.width = o.naturalWidth; t.height = o.naturalHeight;
    var tx = t.getContext("2d"); tx.fillStyle = "#fff"; tx.fillRect(0, 0, t.width, t.height); tx.drawImage(o, 0, 0);
    var b = tx.getImageData(0, 0, t.width, t.height).data;
    for (var i = 0; i < n; i++) m[i] = b[i * 4] < 128 ? 1 : 0;
    CO.linea = m;
  };
  CO.pinta = function (x, y) {
    var W = CO.cv.width, H = CO.cv.height; if (x < 0 || y < 0 || x >= W || y >= H) return;
    var L = CO.linea;
    if (L[y * W + x]) { /* tocó una línea: busca el blanco más cercano */
      var hall = false;
      for (var r = 1; r <= 6 && !hall; r++) for (var dy = -r; dy <= r && !hall; dy++) for (var dx = -r; dx <= r; dx++) {
        var xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && !L[yy * W + xx]) { x = xx; y = yy; hall = true; break; }
      }
      if (!hall) return;
    }
    var img = CO.cx.getImageData(0, 0, W, H), p = img.data, k0 = (y * W + x) * 4;
    var r0 = p[k0], g0 = p[k0 + 1], b0 = p[k0 + 2];
    var c = parseInt(CO.col.slice(1), 16), R = c >> 16 & 255, G = c >> 8 & 255, B = c & 255;
    if (r0 === R && g0 === G && b0 === B) return;
    CO.pila.push(new ImageData(new Uint8ClampedArray(p), W, H)); if (CO.pila.length > 8) CO.pila.shift();
    function igual(i) { var k = i * 4; return !L[i] && p[k] === r0 && p[k + 1] === g0 && p[k + 2] === b0; }
    var pila = [x, y];
    while (pila.length) {
      var py = pila.pop(), px = pila.pop(), i = py * W + px;
      while (px >= 0 && igual(i)) { px--; i--; }
      px++; i++;
      var arriba = false, abajo = false;
      while (px < W && igual(i)) {
        var k = i * 4; p[k] = R; p[k + 1] = G; p[k + 2] = B;
        if (py > 0) { if (igual(i - W)) { if (!arriba) { pila.push(px, py - 1); arriba = true; } } else arriba = false; }
        if (py < H - 1) { if (igual(i + W)) { if (!abajo) { pila.push(px, py + 1); abajo = true; } } else abajo = false; }
        px++; i++;
      }
    }
    CO.cx.putImageData(img, 0, 0);
  };
  CO.guardar = function () {
    var t = document.createElement("canvas"); t.width = CO.cv.width; t.height = CO.cv.height + 40;
    var x = t.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, t.width, t.height); x.drawImage(CO.cv, 0, 0);
    x.fillStyle = "#0a2a7a"; x.font = "bold 22px system-ui, sans-serif"; x.textAlign = "right"; x.fillText("Coloreado en tikitexto.com/libros", t.width - 14, t.height - 12);
    t.toBlob(function (b) {
      if (!b) return;
      var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "mi-dibujo-tikitexto.png";
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    }, "image/png");
  };

  /* ================= LABERINTOS (del «Mega libro») ================= */
  var LABS = {
    l1: { t: "Lleva el balón a la portería", n: "Fácil", w: 747, h: 851, L: [13, 104], R: [746, 836] },
    l2: { t: "Ayuda a Tiki a llegar al estadio", n: "Fácil", w: 736, h: 827, L: [11, 89], R: [736, 814] },
    l3: { t: "La bota busca el balón", n: "Medio", w: 744, h: 818, L: [10, 73], R: [744, 807] }
  };
  var MG = 70, RB = 13;
  var LA = { id: null, cv: null, cx: null, img: null, muro: null, x: 0, y: 0, obj: null, rastro: [], t0: 0, fin: false, raf: 0, dentro: false };
  LA.init = function (app) {
    var niv = Object.keys(LABS).map(function (k, i) { return '<button type="button" data-lab="' + k + '" aria-pressed="false">' + (i + 1) + ". " + LABS[k].n + "<small>" + esc(LABS[k].t) + "</small></button>"; }).join("");
    app.innerHTML = '<div class="la"><div class="la__lienzo"><canvas width="887" height="851" tabindex="0" aria-label="Laberinto: arrastra el dedo o usa las flechas para llevar el balón desde la entrada de la izquierda hasta la portería de la derecha"></canvas></div>' +
      '<div class="co__lado"><p class="la__msg" data-la-msg>Arrastra el dedo (o usa las flechas) para llevar el balón ⚽ de la izquierda a la portería de la derecha sin atravesar paredes.</p><div class="la__niv">' + niv + '</div>' +
      '<div class="co__btns"><button type="button" data-la="otra">🔁 Empezar otra vez</button></div></div></div>' + cta("mega", "Estos laberintos son del «Mega libro de actividades de fútbol», que trae 12 laberintos, del más fácil al más difícil, y más de 100 actividades.");
    LA.cv = $("canvas", app); LA.cx = LA.cv.getContext("2d");
    app.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-lab]"); if (b) return LA.elige(b.getAttribute("data-lab"));
      if (ev.target.closest('[data-la="otra"]')) LA.elige(LA.id);
    });
    function pos(ev) { var r = LA.cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * LA.cv.width / r.width, y: (ev.clientY - r.top) * LA.cv.height / r.height }; }
    LA.cv.addEventListener("pointerdown", function (ev) { if (LA.fin) return; LA.dentro = true; try { LA.cv.setPointerCapture(ev.pointerId); } catch (e) { } LA.obj = pos(ev); LA.arranca(); });
    LA.cv.addEventListener("pointermove", function (ev) { if (LA.dentro) LA.obj = pos(ev); });
    LA.cv.addEventListener("pointerup", function () { LA.dentro = false; });
    LA.cv.addEventListener("pointercancel", function () { LA.dentro = false; });
    LA.cv.addEventListener("keydown", function (ev) {
      var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (!d || LA.fin) return;
      ev.preventDefault(); LA.obj = { x: LA.x + d[0] * 26, y: LA.y + d[1] * 26 }; LA.arranca();
    });
    LA.elige("l1");
  };
  LA.elige = function (id) {
    LA.id = id; var L = LABS[id];
    $$("[data-lab]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lab") === id ? "true" : "false"); });
    var m = $("[data-la-msg]"); m.className = "la__msg"; m.textContent = "Nivel " + L.n.toLowerCase() + ": «" + L.t + "». Arrastra el dedo o usa las flechas.";
    LA.fin = false; LA.obj = null; LA.t0 = 0; LA.rastro = [];
    LA.cv.width = L.w + 2 * MG; LA.cv.height = L.h;
    LA.x = MG * 0.45; LA.y = (L.L[0] + L.L[1]) / 2; LA.rastro = [[LA.x, LA.y]];
    var im = new Image();
    im.onload = function () {
      if (LA.id !== id) return; LA.img = im;
      var t = document.createElement("canvas"); t.width = L.w; t.height = L.h; var x = t.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, L.w, L.h); x.drawImage(im, 0, 0);
      var d = x.getImageData(0, 0, L.w, L.h).data, mu = new Uint8Array(L.w * L.h);
      for (var i = 0; i < mu.length; i++) mu[i] = d[i * 4] < 128 ? 1 : 0;
      LA.muro = mu; LA.dibuja();
    };
    im.src = IMG + "laberintos/" + id + ".png";
  };
  LA.libre = function (x, y) {
    var L = LABS[LA.id], w = L.w, h = L.h;
    for (var k = 0; k <= 12; k++) {
      var a = k * Math.PI / 6, sx = k === 12 ? x : x + Math.cos(a) * RB, sy = k === 12 ? y : y + Math.sin(a) * RB;
      if (sy < 0 || sy >= h) return false;
      var ix = sx - MG;
      if (ix < 0) { if (sx < 2 || sy < L.L[0] || sy > L.L[1]) return false; continue; }
      if (ix >= w) { if (sx > w + 2 * MG - 2 || sy < L.R[0] || sy > L.R[1]) return false; continue; }
      if (LA.muro[(sy | 0) * w + (ix | 0)]) return false;
    }
    return true;
  };
  LA.arranca = function () { if (!LA.t0) LA.t0 = performance.now(); if (!LA.raf) LA.raf = requestAnimationFrame(LA.paso); };
  LA.paso = function () {
    LA.raf = 0; if (!LA.muro || !LA.obj || LA.fin) return;
    var dx = LA.obj.x - LA.x, dy = LA.obj.y - LA.y, d = Math.hypot(dx, dy);
    if (d < 1) { if (LA.dentro) LA.raf = requestAnimationFrame(LA.paso); return; }
    var paso = Math.min(d, 26), n = Math.ceil(paso / 2), ux = dx / d * paso / n, uy = dy / d * paso / n, movio = false;
    for (var i = 0; i < n; i++) {
      if (LA.libre(LA.x + ux, LA.y + uy)) { LA.x += ux; LA.y += uy; movio = true; }
      else if (Math.abs(ux) > .01 && LA.libre(LA.x + ux, LA.y)) { LA.x += ux; movio = true; }
      else if (Math.abs(uy) > .01 && LA.libre(LA.x, LA.y + uy)) { LA.y += uy; movio = true; }
      else break;
    }
    if (movio) { var u = LA.rastro[LA.rastro.length - 1]; if (Math.hypot(u[0] - LA.x, u[1] - LA.y) > 4) LA.rastro.push([LA.x, LA.y]); }
    LA.dibuja();
    var L = LABS[LA.id];
    if (LA.x > L.w + MG * 1.4) return LA.gol();
    if (movio || LA.dentro) LA.raf = requestAnimationFrame(LA.paso);
  };
  LA.dibuja = function () {
    var L = LABS[LA.id], c = LA.cx, W = LA.cv.width, H = LA.cv.height;
    c.fillStyle = "#fbfaf6"; c.fillRect(0, 0, W, H);
    if (LA.img) c.drawImage(LA.img, MG, 0);
    c.fillStyle = "#1f5fd6"; c.font = "bold 22px system-ui, sans-serif"; c.textAlign = "center";
    c.fillText("➜", MG * 0.45, L.L[0] - 8 < 20 ? L.L[1] + 26 : L.L[0] - 8);
    /* portería de salida */
    var gx = L.w + MG + 8, gy = (L.R[0] + L.R[1]) / 2, gh = Math.min(70, L.R[1] - L.R[0] - 6);
    c.strokeStyle = "#20b35a"; c.lineWidth = 5; c.beginPath(); c.moveTo(gx + 10, gy - gh / 2); c.lineTo(gx + 50, gy - gh / 2); c.lineTo(gx + 50, gy + gh / 2); c.lineTo(gx + 10, gy + gh / 2); c.stroke();
    c.lineWidth = 1; c.strokeStyle = "rgba(32,179,90,.55)"; for (var k = 1; k < 5; k++) { c.beginPath(); c.moveTo(gx + 10 + k * 8, gy - gh / 2); c.lineTo(gx + 10 + k * 8, gy + gh / 2); c.stroke(); }
    if (LA.rastro.length > 1) {
      c.strokeStyle = "rgba(255,159,26,.55)"; c.lineWidth = RB * 0.9; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath();
      LA.rastro.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.lineTo(LA.x, LA.y); c.stroke();
    }
    c.font = (RB * 2.3 | 0) + "px system-ui, 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif"; c.textBaseline = "middle"; c.fillText("⚽", LA.x, LA.y + 1); c.textBaseline = "alphabetic";
  };
  LA.gol = function () {
    LA.fin = true; var s = Math.max(1, Math.round((performance.now() - LA.t0) / 1000)), m = $("[data-la-msg]");
    m.className = "la__msg gol"; m.textContent = "¡GOOOL! Laberinto resuelto en " + s + " s." + (LA.id !== "l3" ? " Prueba el siguiente nivel." : " ¡Has hecho los tres!");
    confeti($(".la__lienzo"));
    var ks = Object.keys(LABS), i = ks.indexOf(LA.id); if (i < ks.length - 1) setTimeout(function () { if (LA.fin && LA.id === ks[i]) $('[data-lab="' + ks[i + 1] + '"]').focus(); }, 300);
  };
  D.colorear = function (el) { CO.init(el, "nav"); };
  D.laberinto = function (el) {
    el.innerHTML = '<div class="dm__sub" role="group" aria-label="Elige actividad"><button type="button" data-sub="lab" aria-pressed="true">🌀 Laberintos</button><button type="button" data-sub="col" aria-pressed="false">🎨 Colorear</button></div><div data-caja></div>';
    function ve(s) { var c = document.createElement("div"); c.setAttribute("data-caja", ""); $("[data-caja]", el).replaceWith(c); $$("[data-sub]", el).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-sub") === s ? "true" : "false"); }); if (s === "lab") LA.init(c); else CO.init(c, "mega"); }
    el.addEventListener("click", function (ev) { var b = ev.target.closest("[data-sub]"); if (b) ve(b.getAttribute("data-sub")); });
    ve("lab");
  };

  /* ================= UN DÍA DE REPASO («Cuaderno de repaso con los Tikis») ================= */
  var RE = [
    { a: "Lengua · Lectura", leer: ["¿Dónde están los balones?", "El lunes, cuando Carmen abre el cuarto del material, se queda con la boca abierta. ¡Faltan cinco balones! —¿Alguien los ha cogido? —pregunta. Nadie sabe nada. Nora saca su libreta y se pone una gorra de detective. —Vamos a investigar —dice muy seria—. Lo primero es buscar pistas."], p: "¿Cuántos balones faltan?", o: ["Tres", "Cinco", "Diez"], b: 1 },
    { a: "Lengua · Lectura", p: "¿Qué hace Nora cuando se entera?", o: ["Se va a casa enfadada", "Compra balones nuevos", "Saca su libreta y se pone a investigar"], b: 2 },
    { a: "Matemáticas · Problema", p: "En el cuarto había 23 balones y faltan 5. ¿Cuántos quedan?", num: 18 },
    { a: "Matemáticas · Cálculo", p: "7 × 8 =", num: 56 },
    { a: "Lengua · Orden alfabético", p: "Tócalas por orden alfabético. Fíjate en la segunda y la tercera letra.", orden: ["balón", "banquillo", "bota", "brazo"] },
    { a: "Lengua · Sílaba tónica", p: "¿Qué sílaba suena más fuerte en «portería»?", sil: ["por", "te", "rí", "a"], b: 2 }
  ];
  D.repaso = function (el) {
    var i = 0, ok = 0, hecho = false;
    function cab() { return '<div class="re__cab"><b>' + esc(RE[i].a) + '</b><span>' + (i + 1) + "/" + RE.length + '</span></div><div class="te__barra"><i style="width:' + i / RE.length * 100 + '%"></i></div>'; }
    function pinta() {
      hecho = false;
      if (i >= RE.length) {
        el.innerHTML = '<div class="re re--fin"><img src="' + IMG + 'tiki.webp" alt="" width="96" height="96"><h3>¡Día superado!</h3><p class="re__est" aria-label="' + ok + ' de 6">' + "★".repeat(Math.max(1, Math.round(ok / 2))) + '<i>' + "★".repeat(3 - Math.max(1, Math.round(ok / 2))) + "</i></p><p>Has acertado <b>" + ok + " de 6</b> a la primera. Y los balones… siguen sin aparecer. El misterio dura una semana entera.</p>" + '<button type="button" class="lb-btn lb-btn--sec" data-re="otra">🔁 Repetir</button></div>' + T.cta("rep", "En el cuaderno hay 40 días como este, con un capítulo nuevo cada día y un pasatiempo de premio cada semana.");
        if (ok >= 4) T.confeti(el); return;
      }
      var e = RE[i], h = cab();
      if (e.leer) h += '<div class="re__leer"><h3>' + esc(e.leer[0]) + "</h3><p>" + esc(e.leer[1]) + "</p></div>";
      h += '<p class="re__p">' + esc(e.p) + "</p>";
      if (e.o) h += '<div class="re__ops">' + e.o.map(function (x, k) { return '<button type="button" class="te__op" data-o="' + k + '">' + esc(x) + "</button>"; }).join("") + "</div>";
      if (e.sil) h += '<div class="re__sil">' + e.sil.map(function (x, k) { return '<button type="button" data-o="' + k + '">' + esc(x) + "</button>"; }).join("") + "</div>";
      if (e.orden) h += '<div class="re__sil">' + T.baraja(e.orden).map(function (x) { return '<button type="button" data-w="' + esc(x) + '">' + esc(x) + "</button>"; }).join("") + '</div><ol class="re__ord"></ol>';
      if (e.num !== undefined) h += '<form class="re__num"><input inputmode="numeric" autocomplete="off" maxlength="4" aria-label="Tu respuesta"><button type="submit" class="lb-btn lb-btn--sec">Comprobar</button></form>';
      el.innerHTML = '<div class="re">' + h + '<p class="dm__av" role="status"></p></div>';
    }
    function fin(bien, txt) {
      if (hecho) return; hecho = true; if (bien) ok++;
      var a = $(".dm__av", el); a.className = "dm__av " + (bien ? "ok" : "mal"); a.textContent = txt;
      var b = document.createElement("button"); b.type = "button"; b.className = "lb-btn lb-btn--ok"; b.setAttribute("data-re", "sig"); b.textContent = i < RE.length - 1 ? "Siguiente →" : "Ver mis estrellas"; a.after(b); b.focus({ preventScroll: true });
    }
    el.addEventListener("click", function (ev) {
      var r = ev.target.closest("[data-re]"); if (r) { if (r.getAttribute("data-re") === "sig") i++; else { i = 0; ok = 0; } pinta(); return; }
      if (hecho || i >= RE.length) return;
      var e = RE[i], o = ev.target.closest("[data-o]"), w = ev.target.closest("[data-w]");
      if (o) { var k = +o.getAttribute("data-o"), bs = $$("[data-o]", el); bs[e.b].classList.add("ok"); if (k !== e.b) o.classList.add("mal"); fin(k === e.b, k === e.b ? "¡Muy bien!" : "Casi. Era «" + (e.o || e.sil)[e.b] + "»."); }
      if (w && !w.disabled) {
        var ol = $(".re__ord", el), n = ol.children.length, pal = w.getAttribute("data-w");
        if (pal === e.orden[n]) { w.disabled = true; w.classList.add("ok"); ol.insertAdjacentHTML("beforeend", "<li>" + esc(pal) + "</li>"); if (n + 1 === e.orden.length) fin(!ol.getAttribute("data-f"), ol.getAttribute("data-f") ? "¡Ya está! Con algún tropiezo, pero ordenadas." : "¡Perfecto, ordenadas a la primera!"); }
        else { ol.setAttribute("data-f", 1); w.classList.remove("tiembla"); void w.offsetWidth; w.classList.add("tiembla"); $(".dm__av", el).textContent = "Esa todavía no. Mira bien las letras."; }
      }
    });
    el.addEventListener("submit", function (ev) { ev.preventDefault(); var v = $("input", el).value.trim(); if (!v || hecho) return; var b = +v === RE[i].num; fin(b, b ? "¡Correcto!" : "La respuesta es " + RE[i].num + "."); });
    pinta();
  };

  /* ================= CALCULADORA DE RITMO («Planificador de oposiciones») ================= */
  D.ritmo = function (el) {
    var c1 = function (x) { return x.toFixed(1).replace(".", ","); }, s = { k: 4, d: 0, p: 1 / 3 };
    function rng(id, t, min, max, v, st) { return '<label class="ri__c"><span>' + t + ' <output id="' + id + 'o">' + v + '</output></span><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + (st || 1) + '" value="' + v + '"></label>'; }
    function seg(n, t, l) { return '<div class="ri__seg" role="group" aria-label="' + t + '"><span>' + t + "</span><div>" + l.map(function (x) { return '<button type="button" data-seg="' + n + '" data-v="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div></div>"; }
    el.innerHTML = '<div class="ri"><div class="ri__a"><h3>1 · ¿Llego a tiempo?</h3>' + rng("riT", "Temas de la oposición", 10, 120, 60) + rng("riS", "Semanas para esta vuelta", 4, 52, 16) + rng("riD", "Días de estudio a la semana", 3, 7, 5) +
      '</div><div class="ri__r"><p class="ri__n"><b data-ri="s"></b><span>temas por semana</span></p><p class="ri__n ri__n--m"><b data-ri="d"></b><span>temas por día de estudio</span></p><p class="ri__x" data-ri="x" role="status"></p></div></div>' +
      '<div class="ri ri--2"><div class="ri__a"><h3>2 · En el test: ¿arriesgo o la dejo en blanco?</h3>' + seg("k", "Opciones por pregunta", [[3, "3"], [4, "4"]]) + seg("d", "Opciones que ya has descartado", [[0, "0"], [1, "1"], [2, "2"]]) + seg("p", "Cada fallo resta", [[0, "nada"], [0.25, "1/4"], [1 / 3, "1/3"], [0.5, "1/2"]]) +
      '</div><div class="ri__v" data-ri="v" role="status"></div></div>' + T.cta("plan", "En el cuaderno tienes la tabla ya calculada, el plan de vueltas, 52 semanas, tablas de nota neta y sitio para 100 simulacros.");
    function calc() {
      var t = +$("#riT", el).value, w = +$("#riS", el).value, d = +$("#riD", el).value, x = t / w, y = x / d;
      $("#riTo", el).textContent = t; $("#riSo", el).textContent = w; $("#riDo", el).textContent = d;
      $('[data-ri="s"]', el).textContent = c1(x); $('[data-ri="d"]', el).textContent = c1(y);
      $('[data-ri="x"]', el).textContent = y > 1.5 ? "Ritmo muy exigente. Alarga la vuelta unas semanas o añade un día: así no quedaría tiempo para repasar." : y > 1 ? "Más de un tema al día. Se puede, pero necesitas semanas sin imprevistos." : y > 0.6 ? "Un buen ritmo: casi un tema por día y algo de margen para repasar." : "Vas con tiempo. Aprovecha los huecos para repasar a 1, 7 y 30 días.";
      if (s.d > s.k - 2) s.d = s.k - 2;
      $$("[data-seg]", el).forEach(function (b) { var n = b.getAttribute("data-seg"), v = +b.getAttribute("data-v"); b.setAttribute("aria-pressed", Math.abs(v - s[n]) < 1e-9 ? "true" : "false"); b.disabled = n === "d" && v > s.k - 2; });
      var q = s.k - s.d, e = 1 / q - (1 - 1 / q) * s.p, V = $('[data-ri="v"]', el), z = Math.abs(e) < 1e-9;
      V.className = "ri__v " + (z ? "igual" : e > 0 ? "si" : "no");
      V.innerHTML = "<b>" + (z ? "Da igual" : e > 0 ? "Arriesga" : "En blanco") + "</b><p>Dudas entre " + q + ". De media, contestar " + (z ? "ni suma ni resta" : (e > 0 ? "suma " : "resta ") + Math.abs(e).toFixed(2).replace(".", ",") + " aciertos por pregunta") + ".</p>";
    }
    el.addEventListener("input", calc);
    el.addEventListener("click", function (ev) { var b = ev.target.closest("[data-seg]"); if (b) { s[b.getAttribute("data-seg")] = +b.getAttribute("data-v"); calc(); } });
    calc();
  };

  /* ================= COMPLETA EL REFRÁN («Refranes de toda la vida») ================= */
  D.refranes = function (el) {
    var P, i, ok;
    function nueva() { P = T.baraja(DD.refranes).slice(0, 8); i = 0; ok = 0; pinta(); }
    function pinta() {
      if (i >= P.length) {
        el.innerHTML = '<div class="rf rf--fin"><p class="rf__n">' + ok + "/8</p><p class=\"rf__a\">" + (ok === 8 ? "«Más sabe el diablo por viejo que por diablo». Y tú, un rato largo." : ok >= 5 ? "«Quien tuvo, retuvo». Se nota que has escuchado a tus abuelos." : "«Nunca es tarde para aprender». El libro te los explica todos.") + '</p><button type="button" class="lb-btn lb-btn--sec" data-rf="otra">🔁 Otros ocho</button></div>' + T.cta("ref", "En el libro están los 176 refranes con su significado, un ejemplo y sus variantes de América, en letra grande.");
        if (ok >= 6) T.confeti(el); return;
      }
      var r = P[i], mal = T.baraja(DD.refranes.filter(function (x) { return x !== r; })).slice(0, 2).map(function (x) { return x[1]; });
      el.innerHTML = '<div class="rf"><p class="te__paso">Refrán ' + (i + 1) + ' de 8</p><p class="rf__a">«' + esc(r[0]) + ' <span class="rf__h">…</span></p><div class="rf__ops">' + T.baraja([r[1]].concat(mal)).map(function (x) { return '<button type="button" class="te__op" data-r="' + esc(x) + '">… ' + esc(x) + "</button>"; }).join("") + '</div><div class="rf__exp" role="status" hidden></div></div>';
    }
    el.addEventListener("click", function (ev) {
      var a = ev.target.closest("[data-rf]"), b = ev.target.closest("[data-r]");
      if (a) { if (a.getAttribute("data-rf") === "sig") { i++; pinta(); } else nueva(); return; }
      if (!b || b.disabled) return;
      var r = P[i], bien = b.getAttribute("data-r") === r[1]; if (bien) ok++;
      $$("[data-r]", el).forEach(function (x) { x.disabled = true; if (x.getAttribute("data-r") === r[1]) x.classList.add("ok"); }); if (!bien) b.classList.add("mal");
      $(".rf__h", el).textContent = r[1] + "»"; $(".rf__h", el).classList.add("on");
      var e = $(".rf__exp", el); e.hidden = false;
      e.innerHTML = "<p><b>Significa:</b> " + esc(r[2]) + '</p><p class="rf__ej">' + esc(r[3]) + "</p>" + (r[4] ? '<p class="rf__am">🌎 ' + esc(r[4]) + "</p>" : "") + '<button type="button" class="lb-btn lb-btn--ok" data-rf="sig">' + (i < 7 ? "Siguiente →" : "Ver resultado") + "</button>";
      $("[data-rf]", e).focus({ preventScroll: true });
    });
    nueva();
  };

  /* ================= BINGO DE LA FIESTA («¡Hoy es su Primera Comunión!») ================= */
  var BI = [["🎂", "La tarta"], ["🎈", "Globos"], ["🎁", "Un regalo"], ["📸", "Alguien hace una foto"], ["🎶", "Suena música"], ["🥂", "Un brindis"], ["💃", "Alguien baila"], ["🌸", "Flores"], ["🎀", "Un lazo en el pelo"], ["🕯️", "Una vela"], ["🍨", "Un postre"], ["🚗", "Un coche adornado"], ["👵", "Los abuelos"], ["🕊️", "Una paloma"], ["🥹", "Alguien se emociona"], ["👔", "Una corbata"], ["🕶️", "Gafas de sol"], ["🍽️", "Alguien repite plato"], ["👒", "Un sombrero o tocado"]];
  var MI = ["Haz reír a tres personas distintas.", "Di «¡enhorabuena!» a cinco personas.", "Averigua quién ha venido desde más lejos.", "Enseña un baile inventado a otro niño.", "Descubre de qué se conocen dos invitados.", "Pregunta a un abuelo o abuela a qué jugaba de pequeño.", "Encuentra a alguien que cumpla años en tu mismo mes.", "Consigue que tres personas te digan su postre favorito."];
  D.bingo = function (el) {
    var C, m, mis = -1, lin, n = 0;
    function nuevo() {
      C = T.baraja(BI).slice(0, 9); m = {}; lin = 0; n++; mis = (mis + 1 + Math.floor(Math.random() * (MI.length - 1))) % MI.length;
      el.innerHTML = '<div class="bi"><div class="bi__carta"><div class="bi__cara"><div class="bi__cab"><b>Bingo de la fiesta</b><span>Cartón ' + ((n - 1) % 12 + 1) + '</span></div><div class="bi__tab">' + C.map(function (x, k) { return '<button type="button" data-b="' + k + '" aria-pressed="false"><span aria-hidden="true">' + x[0] + "</span>" + esc(x[1]) + "</button>"; }).join("") + '</div></div><div class="bi__cara bi__cara--d" aria-hidden="true"><p>¡Shhh! No se la enseñes a nadie</p><b>Misión secreta</b><p class="bi__mis">' + esc(MI[mis]) + "</p><span>☐ ¡Misión cumplida!</span></div></div>" +
        '<div class="bi__lado"><p class="dm__av" role="status">Toca lo que veas. En la fiesta de verdad se marca con un lápiz.</p><button type="button" class="lb-btn lb-btn--sec" data-bi="gira">🤫 Ver la misión secreta</button><button type="button" class="lb-btn lb-btn--ter" data-bi="otro">🎴 Otro cartón</button></div></div>' + T.cta("com", "En el libro hay 12 cartones distintos con su misión secreta, 48 fichas, juegos en grupo y 12 diplomas: una mesa entera de niños.");
    }
    var LI = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];
    el.addEventListener("click", function (ev) {
      var a = ev.target.closest("[data-bi]"), b = ev.target.closest("[data-b]");
      if (a && a.getAttribute("data-bi") === "otro") return nuevo();
      if (a) { var g = $(".bi__carta", el).classList.toggle("girada"); a.textContent = g ? "↩ Volver al cartón" : "🤫 Ver la misión secreta"; $(".bi__cara--d", el).setAttribute("aria-hidden", String(!g)); $$("[data-b]", el).forEach(function (x) { x.tabIndex = g ? -1 : 0; }); return; }
      if (!b) return;
      var k = +b.getAttribute("data-b"); m[k] = !m[k]; b.setAttribute("aria-pressed", String(m[k]));
      var tot = Object.keys(m).filter(function (x) { return m[x]; }).length, L = LI.filter(function (l) { return l.every(function (x) { return m[x]; }); });
      $$("[data-b]", el).forEach(function (x, q) { x.classList.toggle("lin", L.some(function (l) { return l.indexOf(q) >= 0; })); });
      var av = $(".dm__av", el);
      if (tot === 9) { av.className = "dm__av ok"; av.textContent = "¡BINGO! Has visto toda la fiesta."; T.confeti($(".bi__carta", el)); }
      else if (L.length > lin) { av.className = "dm__av ok"; av.textContent = "¡LÍNEA! Que se entere toda la mesa."; }
      else { av.className = "dm__av"; av.textContent = tot ? "Llevas " + tot + ". Tres seguidas hacen línea." : "Toca lo que veas."; }
      lin = L.length;
    });
    nuevo();
  };

  /* ================= CASOS («¿Quién se ha comido la última croqueta?») ================= */
  D.croqueta = function (el) {
    var i = 0, C, est, res = [], TX = { mentiras: "Verdades y mentiras", orden: "Uno detrás de otro", cuadro: "El cuadro" };
    function neg(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
    function cara(p, w) { return '<img src="' + IMG + "demo/cr-" + p + '.webp" alt="" width="' + w + '" height="' + w + '" loading="lazy">'; }
    function nom(p) { return DD.nombres[p].replace(/^(La|El) (abuela|abuelo|tío|tía|cuñado|prima|primo|pequeña) /, function (_, a, b) { return b.charAt(0).toUpperCase() + b.slice(1) + " "; }); }
    function pinta() {
      C = DD.casos[i]; est = { v: {}, f: [], g: {}, tach: {}, ayuda: false, fin: false, fallos: 0 };
      var h = '<div class="cr"><div class="cr__casos" role="group" aria-label="Elige un caso">' + DD.casos.map(function (c, k) { return '<button type="button" data-caso="' + k + '" aria-pressed="' + (k === i) + '">' + (res[k] ? "✓ " : "") + "Caso " + (k + 1) + ' <small aria-label="dificultad ' + c.niv + ' de 5">' + "●".repeat(c.niv) + "○".repeat(5 - c.niv) + "</small></button>"; }).join("") + "</div>" +
        '<div class="cr__cab"><span>' + TX[C.tipo] + "</span><h3>" + esc(C.t) + "</h3><p>" + neg(C.h) + "</p></div>";
      if (C.tipo === "mentiras") {
        h += '<p class="cr__regla">' + esc(C.regla) + '</p><div class="cr__dichos">' + C.dichos.map(function (d) { return '<div class="cr__dicho">' + cara(d[0], 64) + "<div><b>" + esc(nom(d[0])) + "</b><p>«" + esc(d[1]) + '»</p></div><button type="button" data-v="' + d[0] + '" aria-label="Marcar si ' + esc(nom(d[0])) + ' dice la verdad o miente">¿?</button></div>'; }).join("") + '</div><p class="cr__nota">Toca el «¿?» para apuntar si crees que dice la verdad o miente. Es tu borrador.</p>';
      } else {
        h += '<ol class="cr__pistas">' + C.pistas.map(function (p, k) { return '<li><button type="button" data-p="' + k + '" aria-pressed="false">' + esc(p) + "</button></li>"; }).join("") + "</ol>";
        if (C.tipo === "orden") h += '<p class="cr__nota">Toca a alguien y después una puerta para colocarlo. Es tu borrador.</p><div class="cr__fila">' + C.per.map(function (_, k) { return '<button type="button" data-h="' + k + '"' + (k === C.pos ? ' class="cl"' : "") + "><i></i><small>" + (k + 1) + ".º</small></button>"; }).join("") + '</div><div class="cr__ban">' + C.per.map(function (p) { return '<button type="button" data-q="' + p + '">' + cara(p, 54) + esc(nom(p)) + "</button>"; }).join("") + "</div>";
        else h += '<p class="cr__nota">Toca una casilla para tachar (✕) o confirmar (●). Al confirmar se tachan solas las que ya no pueden ser.</p><div class="cr__sc"><table class="cr__tab"><tr><th></th>' + C.cats.map(function (c, q) { return c[1].map(function (e) { return '<th class="' + (q ? "b" : "") + '"><span>' + esc(e) + "</span></th>"; }).join(""); }).join("") + "</tr>" + C.per.map(function (p, f) { return "<tr><th>" + cara(p, 34) + esc(nom(p)) + "</th>" + C.cats.map(function (c, q) { return c[1].map(function (e, k) { return '<td class="' + (q ? "b" : "") + '"><button type="button" data-g="' + f + "-" + q + "-" + k + '" aria-label="' + esc(nom(p) + ", " + e) + '"></button></td>'; }).join(""); }).join("") + "</tr>"; }).join("") + "</table></div>";
      }
      h += '<div class="cr__acusa"><b>¿Quién ha sido?</b><div>' + C.per.map(function (p) { return '<button type="button" data-ac="' + p + '">' + cara(p, 72) + "<span>" + esc(nom(p)) + '</span></button>'; }).join("") + '</div></div><div class="cr__fin" role="status"></div><button type="button" class="lb-btn lb-btn--ter" data-cr="ayuda">🔎 Dame una pista extra</button></div>' + T.cta("cro", "En el libro hay 60 casos, de una a cinco croquetas de dificultad, con pistas extra y el desenlace de cada historia.");
      el.innerHTML = h;
    }
    function auto() {
      var n = C.per.length;
      $$("[data-g]", el).forEach(function (b) {
        var a = b.getAttribute("data-g").split("-"), k = b.getAttribute("data-g"), v = est.g[k] || "", x = false;
        if (v !== "o") for (var j = 0; j < n; j++) if ((j !== +a[2] && est.g[a[0] + "-" + a[1] + "-" + j] === "o") || (j !== +a[0] && est.g[j + "-" + a[1] + "-" + a[2]] === "o")) x = true;
        b.textContent = v === "o" ? "●" : v === "x" || x ? "✕" : ""; b.className = v === "o" ? "o" : v === "x" ? "x" : x ? "x au" : "";
      });
    }
    el.addEventListener("click", function (ev) {
      var t = ev.target, b;
      if ((b = t.closest("[data-caso]"))) { i = +b.getAttribute("data-caso"); pinta(); return; }
      if ((b = t.closest("[data-cr]"))) {
        if (b.getAttribute("data-cr") === "ayuda") { b.insertAdjacentHTML("beforebegin", '<p class="cr__ay">🔎 ' + esc(C.ayuda) + "</p>"); b.remove(); }
        else { i = (i + 1) % DD.casos.length; pinta(); el.scrollIntoView({ block: "start", behavior: T.reducido ? "auto" : "smooth" }); }
        return;
      }
      if ((b = t.closest("[data-v]"))) { var o = { "¿?": "V", V: "M", M: "¿?" }; b.textContent = o[b.textContent] || "¿?"; b.className = b.textContent === "V" ? "v" : b.textContent === "M" ? "m" : ""; return; }
      if ((b = t.closest("[data-p]"))) { b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true"); return; }
      if ((b = t.closest("[data-g]"))) { var k = b.getAttribute("data-g"), v = est.g[k] || ""; est.g[k] = v === "" ? "x" : v === "x" ? "o" : ""; auto(); return; }
      if ((b = t.closest("[data-q]"))) { est.q = est.q === b.getAttribute("data-q") ? null : b.getAttribute("data-q"); $$("[data-q]", el).forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-q") === est.q); }); return; }
      if ((b = t.closest("[data-h]"))) {
        var h = +b.getAttribute("data-h");
        if (est.q) { est.f = est.f.map(function (x) { return x === est.q ? null : x; }); est.f[h] = est.q; est.q = null; } else est.f[h] = null;
        $$("[data-h]", el).forEach(function (x, q) { $("i", x).innerHTML = est.f[q] ? cara(est.f[q], 60) : ""; }); $$("[data-q]", el).forEach(function (x) { x.classList.remove("on"); x.classList.toggle("ya", est.f.indexOf(x.getAttribute("data-q")) >= 0); }); return;
      }
      if ((b = t.closest("[data-ac]")) && !est.fin && !b.disabled) {
        var F = $(".cr__fin", el), p = b.getAttribute("data-ac");
        if (p === C.cul) {
          est.fin = true; res[i] = true; b.classList.add("si"); $$("[data-ac]", el).forEach(function (x) { x.disabled = true; });
          var ex = C.tipo === "mentiras" ? "<p><b>Por qué:</b> " + C.per.map(function (q) { return esc(nom(q)) + (C.verdad[q] ? " dice la verdad" : " miente"); }).join(" · ") + ".</p>" : C.tipo === "orden" ? "<p><b>El orden era:</b> " + C.per.map(function (_, k) { return esc(nom(C.per[C.sol.indexOf(k)])); }).join(" → ") + ".</p>" : "<p><b>El cuadro era:</b> " + C.per.map(function (q, f) { return esc(nom(q)) + " (" + C.cats.map(function (c, z) { return esc(c[1][C.sol[z][f]]).toLowerCase(); }).join(", ") + ")"; }).join(" · ") + ".</p>";
          F.className = "cr__fin ok"; F.innerHTML = "<h4>¡Caso cerrado!</h4><p>" + esc(C.fin) + "</p>" + ex + '<button type="button" class="lb-btn lb-btn--ok" data-cr="sig">Siguiente caso →</button>'; T.confeti($(".cr", el));
        } else { est.fallos++; b.classList.add("no"); b.disabled = true; F.className = "cr__fin mal"; F.textContent = nom(p) + " se ha ofendido, y con razón. " + (est.fallos === 1 ? "Repasa las pistas." : "Prueba con la pista extra."); }
      }
    });
    pinta();
  };

  /* ================= CONTRA LEO Y NORA («¡A que te gano!») ================= */
  D.gano = function (el) {
    var j = "pali", riv = "leo", e = {}, tm = 0;
    var FR = { leo: { ini: "Esta vez te gano. Creo.", piensa: "Mmm… a ver…", gana: "¡Toma ya! ¿Lo has visto? ¿Alguien lo ha visto?", pierde: "Ha sido el boli. El boli pinta raro." }, nora: { ini: "Empieza tú. Te hará falta.", piensa: "Ya sé cómo acaba esto.", gana: "Otra vez será. O no.", pierde: "Hmm. Revancha. Ahora mismo." } };
    var N = { leo: "Leo", nora: "Nora" };
    function cara(q, fr) { $(".gn__cara", el).src = IMG + "demo/gn-" + riv + "-" + q + ".webp"; $(".gn__di", el).textContent = fr; }
    function monta() {
      clearTimeout(tm);
      el.innerHTML = '<div class="gn"><div class="gn__ops"><div role="group" aria-label="Juego"><button type="button" data-j="pali" aria-pressed="' + (j === "pali") + '">El último palito</button><button type="button" data-j="cuatro" aria-pressed="' + (j === "cuatro") + '">Cae y cuatro</button></div><div role="group" aria-label="Rival"><button type="button" data-r="leo" aria-pressed="' + (riv === "leo") + '">Leo · fácil</button><button type="button" data-r="nora" aria-pressed="' + (riv === "nora") + '">Nora · difícil</button></div></div>' +
        '<div class="gn__riv"><img class="gn__cara" alt="' + N[riv] + '" width="96" height="96" src="' + IMG + "demo/gn-" + riv + '-chulo.webp"><p class="gn__di" role="status"></p></div><p class="gn__reg">' + (j === "pali" ? "Por turnos, tacha los palitos que quieras, pero todos de la misma fila. <b>Quien tacha el último, pierde.</b>" : "Elige una columna: tu ficha cae hasta abajo. <b>Gana quien ponga cuatro seguidas</b>, también en diagonal.") + '</p><div class="gn__tab"></div><div class="gn__bt"></div></div>' + T.cta("gano", "Son dos de los 28 juegos del libro: con un boli y alguien enfrente tienes 200 partidas listas.");
      (j === "pali" ? pali : cuatro)();
    }
    function bt(h) { $(".gn__bt", el).innerHTML = h; }
    function fin(gano, emp) {
      e.fin = true; cara(emp ? "duda" : gano ? "rabia" : "risa", emp ? "Empate. No cuenta." : FR[riv][gano ? "pierde" : "gana"]);
      $(".gn__reg", el).innerHTML = "<b>" + (emp ? "Tablas." : gano ? "¡Has ganado a " + N[riv] + "!" : "Gana " + N[riv] + ".") + "</b>" + (j === "pali" && !gano && riv === "nora" ? " Un consejo de la página secreta: en este tablero, deja que empiece ella." : "");
      bt('<button type="button" class="lb-btn lb-btn--ok" data-gn="otra">🔁 ' + (gano ? "Otra" : "Revancha") + "</button>" + (j === "pali" ? '<button type="button" class="lb-btn lb-btn--sec" data-gn="ella">Que empiece ' + N[riv] + "</button>" : "")); if (gano) T.confeti($(".gn", el));
    }
    /* — palitos: 1, 3, 5 y 7 — */
    function pali(ella) {
      e = { f: [1, 3, 5, 7], g: [], sel: null, tu: !ella, fin: false }; e.g = e.f.map(function (n) { return Array(n).fill(0); });
      cara("chulo", FR[riv].ini); pintaP(); if (ella) tm = setTimeout(iaP, 900);
    }
    function pintaP() {
      $(".gn__tab", el).innerHTML = '<div class="pl">' + e.g.map(function (f, a) { return "<div>" + f.map(function (v, k) { return '<button type="button" data-pl="' + a + "-" + k + '" class="' + (v ? "x" : e.sel && e.sel[0] === a && e.sel[1].indexOf(k) >= 0 ? "s" : "") + '"' + (v || !e.tu ? " disabled" : "") + ' aria-label="Palito ' + (k + 1) + " de la fila " + (a + 1) + '"><i></i></button>'; }).join("") + "</div>"; }).join("") + "</div>";
      if (!e.fin) bt(e.tu ? '<button type="button" class="lb-btn lb-btn--ok" data-gn="tacha"' + (e.sel && e.sel[1].length ? "" : " disabled") + ">✏️ Tachar" + (e.sel && e.sel[1].length ? " " + e.sel[1].length : "") + "</button>" : '<span class="gn__es">' + N[riv] + " está pensando…</span>");
    }
    function quedan() { return e.g.map(function (f) { return f.filter(function (v) { return !v; }).length; }); }
    function mejorP(h) {
      var gr = h.filter(function (n) { return n > 1; }).length, un = h.filter(function (n) { return n === 1; }).length, x = h.reduce(function (a, b) { return a ^ b; }, 0), k;
      if (gr === 0) return [h.indexOf(1), 1];
      if (gr === 1) { k = h.findIndex(function (n) { return n > 1; }); return [k, h[k] - (un % 2 ? 0 : 1)]; }
      if (x) for (k = 0; k < h.length; k++) if ((h[k] ^ x) < h[k]) return [k, h[k] - (h[k] ^ x)];
      var c = []; h.forEach(function (n, q) { if (n) c.push(q); }); return [c[Math.floor(Math.random() * c.length)], 1];
    }
    function iaP() {
      var h = quedan(), m = mejorP(h);
      if (riv === "leo" && Math.random() < 0.65 && h.reduce(function (a, b) { return a + b; }) > 4) { var c = []; h.forEach(function (n, q) { if (n) c.push(q); }); var q = c[Math.floor(Math.random() * c.length)]; m = [q, 1 + Math.floor(Math.random() * Math.min(3, h[q]))]; }
      var n = m[1]; for (var k = e.g[m[0]].length - 1; k >= 0 && n; k--) if (!e.g[m[0]][k]) { e.g[m[0]][k] = 2; n--; }
      var r = quedan().reduce(function (a, b) { return a + b; }, 0); e.tu = true; e.sel = null;
      if (r === 0) { e.tu = false; pintaP(); return fin(true); }
      cara(r === 1 ? "risa" : "chulo", r === 1 ? "Queda uno. Y te toca a ti." : FR[riv].ini); if (r > 1) $(".gn__di", el).textContent = "He tachado " + m[1] + ". Te toca."; pintaP();
    }
    /* — cuatro en línea: 7 × 6 — */
    function cuatro() { e = { t: Array(42).fill(0), tu: true, fin: false, u: -1, l: [] }; cara("chulo", FR[riv].ini); pinta4(); }
    function pinta4() {
      $(".gn__tab", el).innerHTML = '<div class="c4">' + [0, 1, 2, 3, 4, 5, 6].map(function (c) { return '<button type="button" data-c4="' + c + '"' + (e.fin || !e.tu || e.t[c] ? " disabled" : "") + ' aria-label="Columna ' + (c + 1) + '">' + [0, 1, 2, 3, 4, 5].map(function (f) { var k = f * 7 + c, v = e.t[k]; return '<i class="' + (v ? (v === 1 ? "x" : "o") + (k === e.u ? " cae" : "") : "") + (e.l.indexOf(k) >= 0 ? " g" : "") + '" style="--f:' + f + '">' + (v === 1 ? "✕" : v === 2 ? "◯" : "") + "</i>"; }).join("") + "</button>"; }).join("") + "</div>";
      if (!e.fin) bt(e.tu ? '<span class="gn__es">Te toca: juegas con ✕</span>' : '<span class="gn__es">' + N[riv] + " está pensando…</span>");
    }
    var L4 = []; (function () { for (var f = 0; f < 6; f++) for (var c = 0; c < 7; c++) [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(function (d) { var l = [], k; for (k = 0; k < 4; k++) { var a = f + d[0] * k, b = c + d[1] * k; if (a < 0 || a > 5 || b < 0 || b > 6) return; l.push(a * 7 + b); } L4.push(l); }); })();
    function linea(t, v) { for (var k = 0; k < L4.length; k++) { var l = L4[k]; if (t[l[0]] === v && t[l[1]] === v && t[l[2]] === v && t[l[3]] === v) return l; } return null; }
    function cae(t, c) { for (var f = 5; f >= 0; f--) if (!t[f * 7 + c]) return f * 7 + c; return -1; }
    var OR = [3, 2, 4, 1, 5, 0, 6], VAL = [0, 1, 5, 30];
    function eva(t) { var s = 0; for (var k = 0; k < L4.length; k++) { var a = 0, b = 0, l = L4[k]; for (var q = 0; q < 4; q++) { if (t[l[q]] === 2) a++; else if (t[l[q]] === 1) b++; } if (a && !b) s += VAL[a] || 0; else if (b && !a) s -= VAL[b] || 0; } return s; }
    function mm(t, p, al, be, v) {
      if (linea(t, 3 - v)) return -(1e5 + p); if (p === 0) return v === 2 ? eva(t) : -eva(t);
      var m = -1e9, hay = false;
      for (var q = 0; q < 7; q++) { var k = cae(t, OR[q]); if (k < 0) continue; hay = true; t[k] = v; var x = -mm(t, p - 1, -be, -al, 3 - v); t[k] = 0; if (x > m) m = x; if (m > al) al = m; if (al >= be) break; }
      return hay ? m : 0;
    }
    function ia4() {
      var P = riv === "nora" ? 6 : 2, m = -1e9, bs = [];
      OR.forEach(function (c) { var k = cae(e.t, c); if (k < 0) return; e.t[k] = 2; var x = -mm(e.t, P, -1e9, 1e9, 1); e.t[k] = 0; if (riv === "leo") x += Math.random() * 26; if (x > m) { m = x; bs = [k]; } else if (x === m) bs.push(k); });
      pon4(bs[0], 2);
    }
    function pon4(k, v) {
      e.t[k] = v; e.u = k; var l = linea(e.t, v); if (l) { e.l = l; e.fin = true; }
      e.tu = v === 2 && !l; pinta4(); if (l) return fin(v === 1);
      if (e.t.indexOf(0) < 0) return fin(false, true);
      if (v === 1) { cara("duda", FR[riv].piensa); tm = setTimeout(ia4, 550); } else cara("chulo", "Tu turno.");
    }
    el.addEventListener("click", function (ev) {
      var t = ev.target, b;
      if ((b = t.closest("[data-j]"))) { j = b.getAttribute("data-j"); return monta(); }
      if ((b = t.closest("[data-r]"))) { riv = b.getAttribute("data-r"); return monta(); }
      if ((b = t.closest("[data-gn]"))) {
        var a = b.getAttribute("data-gn"); if (a === "otra") return monta(); if (a === "ella") { monta(); clearTimeout(tm); return pali(true); }
        e.sel[1].forEach(function (k) { e.g[e.sel[0]][k] = 1; }); e.sel = null; e.tu = false;
        if (!quedan().some(Boolean)) { pintaP(); return fin(false); }
        cara("duda", FR[riv].piensa); pintaP(); tm = setTimeout(iaP, 900); return;
      }
      if ((b = t.closest("[data-pl]")) && e.tu && !e.fin) { var p = b.getAttribute("data-pl").split("-").map(Number); if (!e.sel || e.sel[0] !== p[0]) e.sel = [p[0], []]; var z = e.sel[1].indexOf(p[1]); if (z >= 0) e.sel[1].splice(z, 1); else e.sel[1].push(p[1]); pintaP(); var f = $('[data-pl="' + p.join("-") + '"]', el); if (f) f.focus({ preventScroll: true }); return; }
      if ((b = t.closest("[data-c4]")) && e.tu && !e.fin) { var k = cae(e.t, +b.getAttribute("data-c4")); if (k >= 0) pon4(k, 1); }
    });
    D._gano = { mejorP: mejorP, L4: L4, ia: function () { return e; } };
    monta();
  };

  /* ================= LA OFICINA («Esto podía haber sido un email») ================= */
  var DEP = ["#ffd98a", "#a9dcff", "#c6f0c2", "#ffc2c9", "#dccbff", "#d8dce4", "#b9ece6"];
  D.email = function (el) {
    var v = "tra", P, sel, he, err, n = 0, S, g;
    function monta() {
      el.innerHTML = '<div class="dm__sub" role="group" aria-label="Elige pasatiempo"><button type="button" data-sub="tra" aria-pressed="' + (v === "tra") + '">✉️ Traductor</button><button type="button" data-sub="sil" aria-pressed="' + (v === "sil") + '">🪑 Las sillas</button></div><div data-caja></div>' + T.cta("email", v === "tra" ? "El traductor completo, sopas, sudokus, códigos y casos de oficina te esperan en el libro." : "En el libro, los tableros van creciendo hasta los de nueve sillas. Y hay muchos más pasatiempos.");
      (v === "tra" ? tra : function () { sil(n); })();
    }
    function tra() {
      P = T.baraja(DD.traductor).slice(0, 5); sel = null; he = 0; err = 0; var d = T.baraja(P);
      $("[data-caja]", el).innerHTML = '<div class="em"><div class="em__cab"><img src="' + IMG + 'demo/em-pilar.webp" alt="" width="64" height="64"><p class="dm__av" role="status">Toca una frase del correo y después lo que quiere decir de verdad.</p></div><div class="em__col"><div>' + P.map(function (x, k) { return '<button type="button" class="em__a" data-a="' + k + '">«' + esc(x[0]) + "»</button>"; }).join("") + "</div><div>" + d.map(function (x) { return '<button type="button" class="em__b" data-z="' + P.indexOf(x) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div></div></div>";
    }
    function sil(k) {
      S = DD.sillas[k]; g = Array(S.n * S.n).fill(0);
      $("[data-caja]", el).innerHTML = '<div class="si"><p class="si__r">Sienta a <b>una persona en cada fila, en cada columna y en cada departamento</b> (color). Nadie puede tocar a nadie, ni en diagonal.</p><div class="si__t" style="--n:' + S.n + '">' + g.map(function (_, q) { var f = Math.floor(q / S.n), c = q % S.n, z = S.z[f][c]; return '<button type="button" data-s="' + q + '" style="background:' + DEP[z] + ";border-width:" + [f && S.z[f - 1][c] === z ? 1 : 3, c < S.n - 1 && S.z[f][c + 1] === z ? 1 : 3, f < S.n - 1 && S.z[f + 1][c] === z ? 1 : 3, c && S.z[f][c - 1] === z ? 1 : 3].join("px ") + 'px" aria-label="Fila ' + (f + 1) + ", columna " + (c + 1) + '"></button>'; }).join("") + '</div><p class="dm__av" role="status">Un toque: ✕ (aquí no). Dos toques: 🧑‍💼 (aquí sí). Tres: borrar.</p><div class="si__b">' + DD.sillas.map(function (x, q) { return '<button type="button" data-n="' + q + '" aria-pressed="' + (q === k) + '">' + ["Para entenderlo", "Fácil", "En serio"][q] + " · " + x.n + "×" + x.n + "</button>"; }).join("") + "</div></div>";
    }
    function revisa() {
      var N = S.n, p = [], mal = {}; g.forEach(function (x, q) { if (x === 2) p.push(q); });
      p.forEach(function (a) { p.forEach(function (b) { if (a === b) return; var fa = Math.floor(a / N), ca = a % N, fb = Math.floor(b / N), cb = b % N; if (fa === fb || ca === cb || S.z[fa][ca] === S.z[fb][cb] || (Math.abs(fa - fb) < 2 && Math.abs(ca - cb) < 2)) mal[a] = 1; }); });
      $$("[data-s]", el).forEach(function (b, q) { b.textContent = g[q] === 1 ? "✕" : g[q] === 2 ? "🧑‍💼" : ""; b.className = mal[q] ? "mal" : g[q] === 1 ? "x" : ""; });
      var a = $(".dm__av", el), ok = p.length === N && !Object.keys(mal).length;
      a.className = "dm__av" + (ok ? " ok" : Object.keys(mal).length ? " mal" : ""); a.textContent = ok ? "¡Reunión montada! Nadie se toca y nadie se queja." : Object.keys(mal).length ? "Así no: las personas marcadas en rojo se estorban." : "Van " + p.length + " de " + N + " personas sentadas."; if (ok) T.confeti($(".si", el));
    }
    el.addEventListener("click", function (ev) {
      var t = ev.target, b;
      if ((b = t.closest("[data-sub]"))) { v = b.getAttribute("data-sub"); return monta(); }
      if (t.closest("[data-em]")) return tra();
      if ((b = t.closest("[data-n]"))) { n = +b.getAttribute("data-n"); return sil(n); }
      if ((b = t.closest("[data-s]"))) { var q = +b.getAttribute("data-s"); g[q] = (g[q] + 1) % 3; return revisa(); }
      if ((b = t.closest("[data-a]")) && !b.classList.contains("ok")) { sel = b.getAttribute("data-a"); $$("[data-a]", el).forEach(function (x) { x.classList.toggle("on", x === b); }); return; }
      if ((b = t.closest("[data-z]")) && !b.classList.contains("ok")) {
        var a = $(".dm__av", el); if (sel === null) { a.textContent = "Primero, toca una frase de la izquierda."; return; }
        var A = $('[data-a="' + sel + '"]', el);
        if (b.getAttribute("data-z") === sel) { he++; [A, b].forEach(function (x) { x.classList.remove("on"); x.classList.add("ok", "k" + he); }); sel = null; a.className = "dm__av ok"; a.textContent = he < 5 ? ["Traducción correcta.", "Se nota que has recibido muchos.", "Exacto. Duele, pero exacto."][he % 3] : "¡Traductor jurado! " + (err ? "Con " + err + (err === 1 ? " fallo." : " fallos.") : "Sin un solo fallo."); if (he === 5) { T.confeti($(".em", el)); $(".em", el).insertAdjacentHTML("beforeend", '<button type="button" class="lb-btn lb-btn--ok" data-em="otra">🔁 Otros cinco correos</button>'); } }
        else { err++; a.className = "dm__av mal"; a.textContent = "No, eso sería un correo sincero. Prueba otra vez."; b.classList.remove("tiembla"); void b.offsetWidth; b.classList.add("tiembla"); }
      }
    });
    monta();
  };

  /* ================= QUE DECIDA LA NEVERA («¿Qué cenamos hoy?») ================= */
  var RU = [["Huevos", 1], ["Pasta", 2], ["Pan", 8], ["Arroz", 3], ["Verdura", 5], ["Sorpresa", -1], ["Legumbre", 4], ["Pescado", 7], ["Cuchara", 9], ["Elige quien friega", -2], ["Pollo o carne", 6], ["Cinco minutos", 0]];
  var RUC = ["#ffd23a", "#ff8a4c", "#fff1c9", "#7cc96b", "#2f9e63", "#23202b", "#c98a4b", "#5bb8e8", "#ff6b57", "#23202b", "#ffb35c", "#f6e27a"];
  var NE = [["huevo", "🥚 Huevos"], ["tomate", "🍅 Tomate"], ["queso|mozzarella", "🧀 Queso"], ["cebolla", "🧅 Cebolla"], ["pan(?! rallado)", "🍞 Pan"], ["ajo(?!nes)", "🧄 Ajo"], ["calabac", "🥒 Calabacín"], ["at[uú]n", "🐟 Atún"], ["pasta|espagueti|fideo|tortellini", "🍝 Pasta"], ["arroz", "🍚 Arroz"], ["pollo", "🍗 Pollo"], ["jam[oó]n", "🥓 Jamón"], ["patata", "🥔 Patata"], ["zanahoria", "🥕 Zanahoria"], ["garbanzo|lenteja|alubia", "🫘 Legumbres"], ["lim[oó]n", "🍋 Limón"], ["pimiento", "🫑 Pimiento"], ["aguacate", "🥑 Aguacate"]];
  D.cenas = function (el) {
    var ang = 0, gir = false, el1 = {}, frR = ["Esto sí que lo tengo dentro. Creo.", "Decidido. No se admiten reclamaciones.", "A mí me parece bien. Y yo mando en la cocina.", "Ni se os ocurra pedir una pizza."];
    var sec = RU.map(function (r, k) { var a = (k * 30 - 15) * Math.PI / 180, b = (k * 30 + 15) * Math.PI / 180, p = function (z, q) { return (150 + q * Math.sin(z)).toFixed(1) + " " + (150 - q * Math.cos(z)).toFixed(1); }, os = r[1] < 0, w = r[0].split(" "), l = w.length < 3 ? w : [w[0], w[1] + " " + w[2]]; if (r[0] === "Pollo o carne") l = ["Pollo o", "carne"]; if (os && w.length === 3) l = w; return '<path d="M150 150L' + p(a, 146) + "A146 146 0 0 1 " + p(b, 146) + 'Z" fill="' + RUC[k] + '" stroke="#23202b" stroke-width="2.5"/><g transform="rotate(' + k * 30 + ' 150 150)">' + l.map(function (x, q) { return '<text x="150" y="' + (28 + q * 13) + '" text-anchor="middle" font-size="12" font-weight="800" fill="' + (os ? "#fff" : "#23202b") + '">' + esc(x) + "</text>"; }).join("") + "</g>"; }).join("");
    el.innerHTML = '<div class="ce"><div class="ce__a"><div class="ce__ru"><svg viewBox="0 0 300 300" role="img" aria-label="Ruleta de la cena">' + sec + '<circle cx="150" cy="150" r="17" fill="#fff" stroke="#23202b" stroke-width="3"/></svg><span class="ce__fl" aria-hidden="true"></span></div><button type="button" class="lb-btn lb-btn--ok" data-ce="gira">🎡 Girar la ruleta</button></div>' +
      '<div class="ce__b"><div class="ce__ni"><img src="' + IMG + 'demo/ni-normal.webp" alt="Nieves, la nevera" width="110" height="110"><p role="status">Soy Nieves. Gira la ruleta o dime qué tienes en casa.</p></div><div class="ce__card" hidden></div></div></div>' +
      '<div class="ce__ne"><p class="co__h">¿Qué hay en la nevera?</p><div class="ce__ch">' + NE.map(function (x, k) { return '<button type="button" data-ni="' + k + '" aria-pressed="false">' + x[1] + "</button>"; }).join("") + '</div><div class="ce__li"></div></div>' + T.cta("cena", "Aquí hay 50 cenas de muestra. En el libro están las 150, con dados, diagrama, índice por ingredientes y juegos para la mesa.");
    function ni(q, f) { $(".ce__ni img", el).src = IMG + "demo/ni-" + q + ".webp"; $(".ce__ni p", el).textContent = f; }
    function carta(c) {
      var d = $(".ce__card", el); d.hidden = false;
      d.innerHTML = '<p class="ce__g">' + DD.grupos[c.g][0] + " " + esc(DD.grupos[c.g][1]) + " · nº " + c.num + "</p><h3>" + esc(c.n) + '</h3><p class="ce__m">⏱ ' + c.m + " min" + (c.v ? " · 🌱 sin carne ni pescado" : "") + "</p><p><b>Necesitas:</b> " + esc(c.i) + ".</p><p>" + esc(c.p) + '</p><p class="ce__k">💡 ' + esc(c.k) + "</p>"; d.classList.remove("sale"); void d.offsetWidth; d.classList.add("sale");
    }
    function al(l) { return l[Math.floor(Math.random() * l.length)]; }
    function tira() {
      if (gir) return; gir = true; var k = Math.floor(Math.random() * 12), dest = 360 * 5 - k * 30 + (Math.random() * 20 - 10); ang = Math.ceil(ang / 360) * 360 + dest;
      var s = $("svg", el); s.style.transform = "rotate(" + ang + "deg)"; ni("piensa", "A ver, a ver…");
      setTimeout(function () {
        gir = false; var r = RU[k], c;
        if (r[1] === -2) { ni("risa", "Elige quien friega. Los demás, a callar. Volved a girar si nadie se atreve."); $(".ce__card", el).hidden = true; return; }
        c = al(r[1] === -1 ? DD.cenas : DD.cenas.filter(function (x) { return x.g === r[1]; })); carta(c); ni(r[1] === -1 ? "susto" : "risa", r[1] === -1 ? "¡Sorpresa! Toca «" + c.n + "»." : al(frR));
      }, T.reducido ? 30 : 3300);
    }
    function busca() {
      var on = Object.keys(el1).filter(function (k) { return el1[k]; }), L = $(".ce__li", el); if (!on.length) { L.innerHTML = ""; return; }
      var re = on.map(function (k) { return new RegExp("(^|[^a-záéíóú])(" + NE[k][0] + ")", "i"); });
      var r = DD.cenas.map(function (c, q) { var I = c.i.split(","), t = 0; re.forEach(function (x) { if (I.some(function (i) { return x.test(i.trim()); })) t++; }); return { q: q, t: t, f: I.length - t }; }).filter(function (x) { return x.t; }).sort(function (a, b) { return b.t - a.t || a.f - b.f; }).slice(0, 4);
      ni("normal", r.length ? "Con eso te apañas. Toca una y te la cuento." : "Con eso… agua. Marca algo más.");
      L.innerHTML = r.map(function (x) { var c = DD.cenas[x.q]; return '<button type="button" data-ci="' + x.q + '"><b>' + esc(c.n) + "</b><small>" + c.m + " min · tienes " + x.t + " de " + c.i.split(",").length + "</small></button>"; }).join("");
    }
    el.addEventListener("click", function (ev) {
      var b; if (ev.target.closest("[data-ce]") || ev.target.closest(".ce__ru")) return tira();
      if ((b = ev.target.closest("[data-ni]"))) { var k = b.getAttribute("data-ni"); el1[k] = !el1[k]; b.setAttribute("aria-pressed", String(!!el1[k])); return busca(); }
      if ((b = ev.target.closest("[data-ci]"))) { carta(DD.cenas[+b.getAttribute("data-ci")]); ni("risa", al(frR)); $(".ce__card", el).scrollIntoView({ block: "nearest", behavior: T.reducido ? "auto" : "smooth" }); }
    });
  };

  /* ================= MONTAJE ================= */
  function monta(el, d) { var n = document.createElement("div"); n.className = "lb-app dm__app"; n.setAttribute("data-demo", d); el.replaceWith(n); D[d](n); return n; }
  var hub = $("[data-demos]");
  if (hub) {
    var lista = false, ve = function (id, foco) {
      lista = true;
      $$("[data-dm]", hub).forEach(function (b) { var on = b.getAttribute("data-dm") === id; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; if (on) { var p = b.parentNode; p.scrollLeft = b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2; } });
      var L = T.LIB[id]; hub.style.setProperty("--c1", L.c); $("[data-dm-t]", hub).textContent = L.dt; $("[data-dm-x]", hub).textContent = L.dx; $("[data-dm-l]", hub).textContent = "De «" + L.k + "»"; $("[data-dm-l]", hub).href = "/libros/" + L.slug + "/";
      monta($("[data-demo]", hub), L.demo); if (foco) hub.scrollIntoView({ block: "start", behavior: T.reducido ? "auto" : "smooth" });
    };
    hub.addEventListener("click", function (ev) { var b = ev.target.closest("[data-dm]"); if (b) ve(b.getAttribute("data-dm")); });
    hub.addEventListener("keydown", function (ev) { var b = ev.target.closest("[data-dm]"); if (!b || (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft")) return; ev.preventDefault(); var l = $$("[data-dm]", hub), n = l[(l.indexOf(b) + (ev.key === "ArrowRight" ? 1 : l.length - 1)) % l.length]; ve(n.getAttribute("data-dm")); n.focus({ preventScroll: true }); });
    document.addEventListener("click", function (ev) { var a = ev.target.closest("[data-prueba]"); if (a) { ev.preventDefault(); ve(a.getAttribute("data-prueba"), true); } });
    var arr = function () { if (!lista) ve(hub.getAttribute("data-demos")); };
    if ("IntersectionObserver" in window && location.hash !== "#jugar") new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); arr(); } }, { rootMargin: "600px" }).observe(hub); else arr();
    T.demo = ve;
  } else { var u = $("[data-demo]"); if (u) monta(u, u.getAttribute("data-demo")); }
  T.VF = VF; T.CO = CO; T.LA = LA;
})();
