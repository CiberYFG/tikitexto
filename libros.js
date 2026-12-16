/* LIBROS DE TIKI · juegos de la página libros/ (tools/libros.py).
   Hojear (12 páginas reales de cada libro), verdadero o falso de «Fútbol mundial», colorear dibujos de «La Navidad Futbolera»
   y del «Mega libro», laberintos del «Mega libro» y «¿Qué libro es para ti?». Sin recursos externos (CSP 'self'), sin cookies
   ni datos guardados. Las imágenes están en /img/libros/. window.TIKI_LIBROS solo para pruebas. */
(function () {
  "use strict";
  var LIB = {
    fm: { t: "TIKITEXTO: Fútbol mundial", slug: "futbol-mundial", asin: "B0HVKKFQ4T", c: "#1f5fd6" },
    nav: { t: "La Navidad Futbolera de Tiki", slug: "navidad-futbolera", asin: "B0HVDV7D72", c: "#c8102e" },
    mega: { t: "Mega libro de actividades de fútbol", slug: "mega-libro", asin: "B0HVLZLMZ5", c: "#0b1f5c" }
  };
  var NPAG = 12, IMG = "/img/libros/";
  var reducido = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function amz(id) { return "https://www.amazon.es/dp/" + LIB[id].asin; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function baraja(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function cta(id, texto) {
    return '<div class="lb-cta"><img src="' + IMG + LIB[id].slug + '/portada-s.webp" alt="" width="54" height="70" loading="lazy"><p>' + esc(texto) +
      '</p><a class="lb-btn lb-btn--amz" href="' + amz(id) + '" target="_blank" rel="noopener" data-amz="' + id + '">Ver en Amazon <span aria-hidden="true">↗</span></a></div>';
  }
  function confeti(cont) {
    if (reducido) return;
    var c = document.createElement("div"); c.className = "confeti";
    var col = ["#ffcf2e", "#1f5fd6", "#e5484d", "#20b35a", "#ff7ac8", "#ff9f1a"];
    for (var i = 0; i < 46; i++) {
      var p = document.createElement("i");
      p.style.left = Math.random() * 100 + "%"; p.style.background = col[i % col.length];
      p.style.animationDelay = Math.random() * .5 + "s"; p.style.animationDuration = 1.2 + Math.random() + "s";
      c.appendChild(p);
    }
    cont.appendChild(c); setTimeout(function () { c.remove(); }, 2600);
  }

  /* ================= HOJEAR ================= */
  var V = { id: null, i: 0, ocupado: false, foco: null };
  var visor = $("#visor");
  function srcPag(id, i) { return i === 0 ? IMG + LIB[id].slug + "/portada.webp" : IMG + LIB[id].slug + "/p" + (i < 10 ? "0" : "") + i + ".webp"; }
  function hoja(id, i) {
    var h = document.createElement("div"); h.className = "vi__hoja";
    if (i > NPAG) {
      h.innerHTML = '<div class="vi__fin"><img src="' + IMG + LIB[id].slug + '/portada-s.webp" alt=""><p>¿Te ha gustado? El libro completo te espera en Amazon.</p>' +
        '<a class="lb-btn lb-btn--amz" href="' + amz(id) + '" target="_blank" rel="noopener" data-amz="' + id + '">Ver en Amazon <span aria-hidden="true">↗</span></a></div>';
    } else {
      h.innerHTML = '<img src="' + srcPag(id, i) + '" alt="' + (i === 0 ? "Portada de " : "Página de muestra de ") + esc(LIB[id].t) + '" decoding="async">';
    }
    return h;
  }
  function precarga(id, i) { [i + 1, i + 2, i - 1].forEach(function (k) { if (k >= 0 && k <= NPAG) { var im = new Image(); im.src = srcPag(id, k); } }); }
  function pintaPie() {
    $(".vi__num", visor).textContent = V.i === 0 ? "Portada" : V.i > NPAG ? "Fin de la muestra" : "Página " + V.i + " de " + NPAG + " (muestra)";
    $(".vi__nav--prev", visor).disabled = V.i === 0; $(".vi__nav--next", visor).disabled = V.i > NPAG;
    $$(".vi__mini", visor).forEach(function (b, k) { b.setAttribute("aria-current", k === V.i ? "true" : "false"); if (k === V.i && b.scrollIntoView) b.scrollIntoView({ block: "nearest", inline: "center" }); });
    precarga(V.id, V.i);
  }
  function ir(n) {
    if (V.ocupado || n === V.i || n < 0 || n > NPAG + 1) return;
    var libro = $(".vi__libro", visor), act = $(".vi__hoja", libro), nueva = hoja(V.id, n);
    if (reducido || !act) { libro.innerHTML = ""; libro.appendChild(nueva); V.i = n; pintaPie(); return; }
    V.ocupado = true;
    if (n > V.i) {
      libro.insertBefore(nueva, act); act.style.zIndex = 2;
      requestAnimationFrame(function () { act.classList.add("pasa", "ida"); });
      setTimeout(function () { act.remove(); V.ocupado = false; }, 560);
    } else {
      nueva.classList.add("vuelve"); nueva.style.zIndex = 2; libro.appendChild(nueva);
      nueva.getBoundingClientRect();
      requestAnimationFrame(function () { nueva.classList.add("pasa"); });
      setTimeout(function () { act.remove(); nueva.classList.remove("vuelve", "pasa"); nueva.style.zIndex = ""; V.ocupado = false; }, 560);
    }
    V.i = n; pintaPie();
  }
  function abrir(id, desde) {
    V.id = id; V.i = 0; V.ocupado = false; V.foco = desde || document.activeElement;
    var minis = "";
    for (var k = 0; k <= NPAG + 1; k++) minis += '<button type="button" class="vi__mini" data-ir="' + k + '" aria-label="' + (k === 0 ? "Portada" : k > NPAG ? "Final" : "Página " + k) + '">' +
      (k > NPAG ? '<span style="display:grid;place-items:center;height:100%;color:#0a2a7a;font-weight:900">★</span>' : '<img src="' + srcPag(id, k) + '" alt="" loading="lazy">') + "</button>";
    visor.innerHTML = '<div class="vi__cab"><p class="vi__tit">📖 ' + esc(LIB[id].t) + '</p><button type="button" class="vi__cerrar" data-cerrar aria-label="Cerrar">✕</button></div>' +
      '<div class="vi__escena"><button type="button" class="vi__nav vi__nav--prev" aria-label="Página anterior">‹</button><div class="vi__libro"></div><button type="button" class="vi__nav vi__nav--next" aria-label="Página siguiente">›</button></div>' +
      '<div class="vi__pie"><span class="vi__num"></span><div class="vi__miniaturas">' + minis + '</div><a class="lb-btn lb-btn--amz" href="' + amz(id) + '" target="_blank" rel="noopener" data-amz="' + id + '">Ver en Amazon <span aria-hidden="true">↗</span></a></div>';
    $(".vi__libro", visor).appendChild(hoja(id, 0));
    visor.hidden = false; document.documentElement.style.overflow = "hidden";
    pintaPie(); $(".vi__cerrar", visor).focus();
  }
  function cerrar() {
    visor.hidden = true; visor.innerHTML = ""; document.documentElement.style.overflow = "";
    if (V.foco && V.foco.focus) V.foco.focus();
  }
  visor.addEventListener("click", function (ev) {
    var t = ev.target;
    if (t.closest("[data-cerrar]") || t === visor) return cerrar();
    if (t.closest(".vi__nav--prev")) return ir(V.i - 1);
    if (t.closest(".vi__nav--next")) return ir(V.i + 1);
    var m = t.closest("[data-ir]"); if (m) return ir(+m.getAttribute("data-ir"));
    if (t.closest(".vi__hoja") && !t.closest("a")) {
      var r = t.closest(".vi__hoja").getBoundingClientRect();
      ir(ev.clientX < r.left + r.width * 0.3 ? V.i - 1 : V.i + 1);
    }
  });
  var tx = null;
  visor.addEventListener("pointerdown", function (ev) { tx = ev.clientX; });
  visor.addEventListener("pointerup", function (ev) { if (tx === null) return; var dx = ev.clientX - tx; tx = null; if (Math.abs(dx) > 50 && ev.pointerType !== "mouse") ir(dx < 0 ? V.i + 1 : V.i - 1); });
  document.addEventListener("keydown", function (ev) {
    if (visor.hidden) return;
    if (ev.key === "Escape") cerrar();
    else if (ev.key === "ArrowRight") ir(V.i + 1);
    else if (ev.key === "ArrowLeft") ir(V.i - 1);
    else if (ev.key === "Tab") { /* foco dentro del visor */
      var f = $$("button, a[href]", visor).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (ev.shiftKey && document.activeElement === f[0]) { ev.preventDefault(); f[f.length - 1].focus(); }
      else if (!ev.shiftKey && document.activeElement === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); }
    }
  });
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-hojear]"); if (b) { ev.preventDefault(); abrir(b.getAttribute("data-hojear"), b); }
  });

  /* ================= PESTAÑAS ================= */
  var iniciado = {};
  function tab(n) {
    $$(".lb-tab").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-tab") === n ? "true" : "false"); });
    $$(".lb-panel").forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== n; });
    if (!iniciado[n]) { iniciado[n] = true; ({ vf: VF.init, colorear: CO.init, laberinto: LA.init })[n](); }
  }
  $$(".lb-tab").forEach(function (b) { b.addEventListener("click", function () { tab(b.getAttribute("data-tab")); }); });
  $(".lb-tabs").addEventListener("keydown", function (ev) {
    if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
    var t = $$(".lb-tab"), i = t.indexOf(document.activeElement); if (i < 0) return;
    var n = t[(i + (ev.key === "ArrowRight" ? 1 : t.length - 1)) % t.length]; n.focus(); n.click();
  });
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest("[data-ir-juego]"); if (!a) return;
    var j = a.getAttribute("data-ir-juego"); tab(j);
    if (j === "colorear") CO.elige("navidad-1");
  });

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
  VF.init = function () { VF.nueva(); };
  VF.nueva = function () { VF.s = { q: baraja(VF_P).slice(0, 8), i: 0, ok: 0, res: [] }; VF.pinta(); };
  VF.pinta = function () {
    var s = VF.s, app = $("#appVF"), q = s.q[s.i];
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
      '<div class="vf__prog">' + prog + '</div><p class="vf__frase">' + esc(q[0]) + '</p><div class="vf__btns"><button type="button" class="vf__b vf__b--v" data-vf="v">V · Verdadero</button><button type="button" class="vf__b vf__b--f" data-vf="f">F · Falso</button></div>' +
      '<p class="vf__exp" hidden></p></div>';
  };
  VF.responde = function (v) {
    var s = VF.s, q = s.q[s.i], app = $("#appVF"); if (!q || s.res.length > s.i) return;
    var bien = v === q[1]; s.res.push(bien); if (bien) s.ok++;
    $$(".vf__b", app).forEach(function (b) { b.disabled = true; });
    var t = $(".vf__tiki", app); t.classList.add(bien ? "si" : "no");
    $(".vf__bocadillo", app).textContent = (bien ? BIEN : MAL)[Math.floor(Math.random() * 4)];
    var ex = $(".vf__exp", app); ex.hidden = false; ex.className = "vf__exp " + (bien ? "ok" : "mal"); ex.textContent = q[2];
    var pr = $$(".vf__prog i", app); pr[s.i].className = bien ? "ok" : "mal";
    var sig = document.createElement("button"); sig.type = "button"; sig.className = "lb-btn lb-btn--amz"; sig.setAttribute("data-vf", "sig");
    sig.textContent = s.i < s.q.length - 1 ? "Siguiente →" : "Ver resultado"; ex.after(sig); sig.focus();
  };
  $("#appVF").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-vf]"); if (!b) return;
    var a = b.getAttribute("data-vf");
    if (a === "v" || a === "f") VF.responde(a === "v");
    else if (a === "sig") { VF.s.i++; VF.pinta(); }
    else if (a === "otra") VF.nueva();
  });

  /* ================= COLOREAR (dibujos de los libros) ================= */
  var DIB = [
    { id: "navidad-1", t: "Tiki, listo para Navidad", lib: "nav" }, { id: "navidad-2", t: "El portero más frío del mundo", lib: "nav" }, { id: "navidad-3", t: "El árbol de los balones", lib: "nav" },
    { id: "mega-1", t: "¡Tiki chuta a puerta!", lib: "mega" }, { id: "mega-2", t: "¡Campeones!", lib: "mega" }, { id: "mega-3", t: "La bota de oro", lib: "mega" }
  ];
  var COLORES = ["#e53935", "#ff7043", "#ffb300", "#fdd835", "#d4a017", "#7cb342", "#2e7d32", "#26c6da", "#1e88e5", "#283593", "#8e24aa", "#ec407a", "#f6c99b", "#8d6e63", "#bdbdbd", "#424242", "#ffffff"];
  var CO = { cv: null, cx: null, img: null, dib: null, col: "#e53935", pila: [], guard: {}, linea: null, listo: false };
  CO.init = function () {
    var app = $("#appColor");
    var dibs = DIB.map(function (d) { return '<button type="button" class="co__dib" data-dib="' + d.id + '" aria-pressed="false" aria-label="' + esc(d.t) + '"><small class="' + (d.lib === "mega" ? "m" : "") + '">' + (d.lib === "mega" ? "MEGA" : "NAVIDAD") + '</small><img src="' + IMG + 'colorear/' + d.id + '.png" alt="" loading="lazy"></button>'; }).join("");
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
    if (!CO.dib) CO.elige("navidad-1");
  };
  CO.elige = function (id) {
    if (!CO.cv) { CO.dib = id; return; }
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
  LA.init = function () {
    var app = $("#appLab");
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

  /* ================= ¿QUÉ LIBRO ES PARA TI? ================= */
  var TE_P = [
    ["¿Para quién es el libro?", [["Para mí: me encanta el fútbol", { fm: 2 }], ["Para un niño o una niña de 6 a 10 años", { mega: 2, nav: 1 }], ["Para regalar a la familia en Navidad", { nav: 2 }]]],
    ["¿Qué le gusta más?", [["Datos, récords y curiosidades", { fm: 2 }], ["Colorear, laberintos y pasatiempos", { mega: 2 }], ["Cuentos y juegos con más gente", { nav: 2 }]]],
    ["¿Cuándo lo va a usar?", [["En casa o en el cole, en cualquier momento", { mega: 1, fm: 1 }], ["En las fiestas de Navidad", { nav: 2 }], ["En viajes y ratos libres", { fm: 1, mega: 1 }]]]
  ];
  var TE_R = {
    fm: "Para quien sabe (o quiere saber) de todo: Mundiales, Champions, Balón de Oro y récords, con preguntas para sumar puntos y un diploma de experto.",
    nav: "El regalo perfecto para estas fiestas: un cuento por capítulos, 14 días de retos y juegos para hacer en familia.",
    mega: "Más de 100 actividades para jugar sin parar: colorear, laberintos, sopas de letras, sudokus y juegos para dos."
  };
  var TE = { i: 0, p: {} };
  TE.pinta = function () {
    var app = $("#appTest");
    if (TE.i >= TE_P.length) {
      var g = ["fm", "nav", "mega"].sort(function (a, b) { return (TE.p[b] || 0) - (TE.p[a] || 0); })[0];
      app.innerHTML = '<div class="te__res"><img src="' + IMG + LIB[g].slug + '/portada.webp" alt="Portada de ' + esc(LIB[g].t) + '"><div><p class="te__paso">Tiki te recomienda</p><h3>' + esc(LIB[g].t) + '</h3><p>' + esc(TE_R[g]) + '</p>' +
        '<div class="lb-acciones"><a class="lb-btn lb-btn--amz" href="' + amz(g) + '" target="_blank" rel="noopener" data-amz="' + g + '">Ver en Amazon <span aria-hidden="true">↗</span></a><button type="button" class="lb-btn lb-btn--sec" data-hojear="' + g + '">📖 Hojear</button><button type="button" class="lb-btn lb-btn--ter" data-te="otra">Repetir</button></div></div></div>';
      return;
    }
    var q = TE_P[TE.i];
    app.innerHTML = '<p class="te__paso">Pregunta ' + (TE.i + 1) + ' de 3</p><p class="te__p">' + esc(q[0]) + '</p><div class="te__ops">' +
      q[1].map(function (o, k) { return '<button type="button" class="te__op" data-op="' + k + '">' + esc(o[0]) + "</button>"; }).join("") + "</div>";
  };
  $("#appTest").addEventListener("click", function (ev) {
    var o = ev.target.closest("[data-op]");
    if (o) { var pts = TE_P[TE.i][1][+o.getAttribute("data-op")][1]; for (var k in pts) TE.p[k] = (TE.p[k] || 0) + pts[k]; TE.i++; TE.pinta(); return; }
    if (ev.target.closest('[data-te="otra"]')) { TE.i = 0; TE.p = {}; TE.pinta(); }
  });

  tab("vf"); TE.pinta();
  var ma = $(".menu a[aria-current]"); if (ma && ma.parentNode.scrollWidth > ma.parentNode.clientWidth) ma.parentNode.scrollLeft = ma.offsetLeft - 16;
  window.TIKI_LIBROS = { LIB: LIB, VF: VF, CO: CO, LA: LA, TE: TE, tab: tab, abrir: abrir, cerrar: cerrar, ir: ir, V: V };
})();
