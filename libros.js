/* LIBROS · núcleo de /libros/ y de la página de cada libro (tools/libros.py): datos en /libros_datos.js (generado), carrusel 3D,
   catálogo con filtros, visor de 12 páginas reales y test «¿Cuál te conviene más?». Las pruebas jugables están en /libros_demos.js.
   Sin recursos externos (CSP 'self'), sin cookies ni datos guardados. window.TIKI_LIBROS solo para pruebas. */
(function () {
  "use strict";
  var DAT = window.TIKI_LIB, LIB = DAT.libros, ORDEN = DAT.orden;
  var NPAG = 12, IMG = "/img/libros/";
  var reducido = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function amz(id) { return "https://www.amazon.es/dp/" + LIB[id].asin; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function baraja(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function boton(id, extra) {
    return LIB[id].asin ? '<a class="lb-btn lb-btn--amz ' + (extra || "") + '" href="' + amz(id) + '" target="_blank" rel="noopener" data-amz="' + id + '">Ver en Amazon <span aria-hidden="true">↗</span></a>'
      : '<span class="lb-btn lb-btn--pronto ' + (extra || "") + '">⏳ Muy pronto en Amazon</span>';
  }
  function cta(id, texto) {
    return '<div class="lb-cta"><img src="' + IMG + LIB[id].slug + '/portada-s.webp" alt="" width="54" height="70" loading="lazy"><p>' + esc(texto) + "</p>" + boton(id) + "</div>";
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
      h.innerHTML = '<div class="vi__fin"><img src="' + IMG + LIB[id].slug + '/portada-m.webp" alt=""><p>' + (LIB[id].asin ? "¿Te ha gustado? El resto te espera en el libro." : "¿Te ha gustado? El libro sale muy pronto.") + '</p>' + boton(id) +
        (LIB[id].demo && !document.querySelector('[data-demo="' + LIB[id].demo + '"]') ? '<a class="lb-btn lb-btn--sec" href="/libros/' + LIB[id].slug + '/#prueba">🎮 Pruébalo</a>' : "") + "</div>";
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
  function abrir(id, desde, pag) {
    pag = pag || 0; V.id = id; V.i = pag; V.ocupado = false; V.foco = desde || document.activeElement;
    var minis = "";
    for (var k = 0; k <= NPAG + 1; k++) minis += '<button type="button" class="vi__mini" data-ir="' + k + '" aria-label="' + (k === 0 ? "Portada" : k > NPAG ? "Final" : "Página " + k) + '">' +
      (k > NPAG ? '<span style="display:grid;place-items:center;height:100%;color:#13233f;font-weight:900">★</span>' : '<img src="' + srcPag(id, k) + '" alt="" loading="lazy">') + "</button>";
    visor.innerHTML = '<div class="vi__cab"><p class="vi__tit">📖 ' + esc(LIB[id].t) + '</p><button type="button" class="vi__cerrar" data-cerrar aria-label="Cerrar">✕</button></div>' +
      '<div class="vi__escena"><button type="button" class="vi__nav vi__nav--prev" aria-label="Página anterior">‹</button><div class="vi__libro"></div><button type="button" class="vi__nav vi__nav--next" aria-label="Página siguiente">›</button></div>' +
      '<div class="vi__pie"><span class="vi__num"></span><div class="vi__miniaturas">' + minis + '</div>' + boton(id) + '</div>';
    $(".vi__libro", visor).appendChild(hoja(id, pag)); visor.style.setProperty("--ar", LIB[id].ar);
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
    var b = ev.target.closest("[data-hojear]"); if (b) { ev.preventDefault(); abrir(b.getAttribute("data-hojear"), b, +b.getAttribute("data-pag") || 0); }
  });

  /* ================= CARRUSEL 3D DE LA PORTADA ================= */
  var CF = { i: 0, el: $("[data-cf]"), its: [], auto: 0 };
  CF.pon = function (i, manual) {
    var n = CF.its.length; CF.i = (i + n) % n;
    CF.its.forEach(function (it, k) {
      var d = k - CF.i; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
      var a = Math.abs(d), s = d < 0 ? -1 : 1;
      it.style.setProperty("--x", d === 0 ? 0 : s * (0.62 + (a - 1) * 0.34)); it.style.setProperty("--r", d === 0 ? "-12deg" : -s * 52 + "deg");
      it.style.setProperty("--z", d === 0 ? "70px" : -90 - a * 46 + "px"); it.style.zIndex = 20 - a;
      it.style.opacity = a > 4 ? 0 : 1; it.style.pointerEvents = a > 4 ? "none" : "";
      it.classList.toggle("on", d === 0); it.tabIndex = d === 0 ? 0 : -1; it.setAttribute("aria-hidden", d === 0 ? "false" : "true");
      if (a < 5) { var im = $("img", it); if (im && im.getAttribute("data-src")) { im.src = im.getAttribute("data-src"); im.removeAttribute("data-src"); } }
    });
    var id = CF.its[CF.i].getAttribute("data-id"), L = LIB[id], p = $("[data-cf-pie]");
    p.style.setProperty("--c1", L.c);
    p.innerHTML = '<p class="cf__tit">' + esc(L.t) + '</p><p class="cf__gan">' + esc(L.g) + '</p><div class="cf__btns">' + boton(id) + '<a class="lb-btn lb-btn--luz" href="/libros/' + L.slug + '/">Conócelo</a></div>';
    $$("[data-cf-pt]").forEach(function (b, k) { b.setAttribute("aria-current", k === CF.i ? "true" : "false"); });
    if (manual) CF.para();
  };
  CF.para = function () { clearInterval(CF.auto); CF.auto = 0; };
  CF.init = function () {
    if (!CF.el) return;
    CF.its = $$(".cf__it", CF.el); CF.el.classList.add("cf--3d");
    var x0 = null, mov = 0, base = 0;
    CF.el.addEventListener("click", function (ev) {
      var it = ev.target.closest(".cf__it"); if (!it) return;
      if (Math.abs(mov) > 8) { ev.preventDefault(); return; }
      if (!it.classList.contains("on")) { ev.preventDefault(); CF.pon(CF.its.indexOf(it), true); }
    });
    CF.el.addEventListener("dragstart", function (ev) { ev.preventDefault(); });
    CF.el.addEventListener("pointerdown", function (ev) { x0 = ev.clientX; mov = 0; base = CF.i; CF.para(); });
    window.addEventListener("pointermove", function (ev) {
      if (x0 === null) return; mov = ev.clientX - x0;
      var n = Math.round(-mov / 90); if (n && base + n !== CF.i) CF.pon(base + n + CF.its.length * 2, true);
    });
    window.addEventListener("pointerup", function () { if (x0 !== null && Math.abs(mov) > 28 && CF.i === base) CF.pon(CF.i + (mov < 0 ? 1 : -1), true); x0 = null; });
    window.addEventListener("pointercancel", function () { if (x0 !== null && Math.abs(mov) > 28 && CF.i === base) CF.pon(CF.i + (mov < 0 ? 1 : -1), true); x0 = null; });
    $$("[data-cf-ir]").forEach(function (b) { b.addEventListener("click", function () { CF.pon(CF.i + (+b.getAttribute("data-cf-ir")), true); }); });
    $$("[data-cf-pt]").forEach(function (b, k) { b.addEventListener("click", function () { CF.pon(k, true); }); });
    CF.el.addEventListener("keydown", function (ev) {
      if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
      ev.preventDefault(); CF.pon(CF.i + (ev.key === "ArrowRight" ? 1 : -1), true); CF.its[CF.i].focus();
    });
    CF.el.addEventListener("focusin", CF.para); CF.el.addEventListener("pointerenter", CF.para);
    CF.pon(0);
    if (!reducido) CF.auto = setInterval(function () { if (!document.hidden) CF.pon(CF.i + 1); }, 3600);
  };

  /* ================= CATÁLOGO: FILTROS ================= */
  function filtra(c) {
    var n = 0;
    $$(".cat__f").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-cat") === c ? "true" : "false"); });
    $$(".ficha").forEach(function (f) { var ok = c === "todos" || (" " + f.getAttribute("data-cats") + " ").indexOf(" " + c + " ") >= 0; f.hidden = !ok; if (ok) n++; });
    var r = $("[data-cat-n]"); if (r) r.textContent = n + (n === 1 ? " libro" : " libros");
  }
  $$(".cat__f").forEach(function (b) { b.addEventListener("click", function () { filtra(b.getAttribute("data-cat")); }); });

  /* ================= ¿CUÁL TE CONVIENE MÁS? ================= */
  var TE = { i: 0, r: [], el: $("#appTest") };
  TE.calcula = function (r) {
    var p = {}, no = {}, max = 0;
    ORDEN.forEach(function (id) { p[id] = (DAT.base[id] || 0) + (LIB[id].asin ? 1 : 0); }); /* +1 si ya se puede comprar */
    r.forEach(function (k, q) {
      var o = DAT.test[q].o[k];
      for (var id in o[2]) p[id] += o[2][id];
      o[3].forEach(function (id) { no[id] = 1; });
    });
    var l = ORDEN.filter(function (id) { return !no[id]; }).sort(function (a, b) { return p[b] - p[a] || ORDEN.indexOf(a) - ORDEN.indexOf(b); });
    max = p[l[0]];
    return l.map(function (id, k) { return { id: id, p: p[id], pct: k === 0 ? 97 : Math.max(35, Math.min(94, Math.round(97 * Math.max(0, p[id]) / Math.max(1, max)))) }; });
  };
  TE.pinta = function () {
    var T = DAT.test, app = TE.el;
    if (TE.i >= T.length) return TE.fin();
    var q = T[TE.i];
    app.innerHTML = '<div class="te__cab"><img src="' + IMG + 'tiki.webp" alt="" width="62" height="62"><div><p class="te__paso">Pregunta ' + (TE.i + 1) + " de " + T.length + '</p><div class="te__barra"><i style="width:' + (TE.i / T.length * 100) + '%"></i></div></div>' +
      (TE.i ? '<button type="button" class="te__atras" data-te="atras">← Atrás</button>' : "") + '</div><p class="te__p">' + esc(q.p) + '</p><div class="te__ops">' +
      q.o.map(function (o, k) { return '<button type="button" class="te__op" data-op="' + k + '"><span aria-hidden="true">' + o[0] + "</span>" + esc(o[1]) + "</button>"; }).join("") + "</div>";
  };
  TE.fin = function () {
    var R = TE.calcula(TE.r), g = R[0].id, L = LIB[g], resto = R.slice(1), dos = [];
    var y = L.asin ? null : resto.filter(function (x) { return LIB[x.id].asin && x.pct >= 55; })[0]; /* si el elegido aún no está a la venta, uno que sí y que encaje de verdad */
    if (!L.asin) { if (y) { dos.push(y); resto = resto.filter(function (x) { return x !== y; }); } }
    while (dos.length < 2 && resto.length) dos.push(resto.shift());
    TE.R = R;
    TE.el.innerHTML = '<div class="te__res" style="--c1:' + L.c + '"><div class="te__tapa"><img src="' + IMG + L.slug + '/portada-m.webp" alt="Portada de ' + esc(L.t) + '" width="240" height="311"><span class="te__pct">' + R[0].pct + '%<small>para ti</small></span></div><div><p class="te__paso">Tiki lo tiene claro</p><h3 tabindex="-1">' + esc(L.t) + "</h3><p>" + esc(L.pq) + "</p>" +
      (L.asin ? "" : '<p class="te__nota">Sale muy pronto. Mientras tanto puedes probarlo aquí' + (y ? ", y justo debajo tienes otro que ya está en Amazon" : "") + '.</p>') +
      '<div class="lb-acciones">' + boton(g) + '<a class="lb-btn lb-btn--sec" href="/libros/' + L.slug + '/#prueba">🎮 Pruébalo</a><button type="button" class="lb-btn lb-btn--ter" data-hojear="' + g + '">📖 Ver páginas</button></div></div></div>' +
      '<p class="te__tb">También te encajan</p><div class="te__dos">' + dos.map(function (x) {
        var M = LIB[x.id];
        return '<div class="te__alt" style="--c1:' + M.c + '"><a href="/libros/' + M.slug + '/"><img src="' + IMG + M.slug + '/portada-s.webp" alt="" width="66" height="86" loading="lazy"><span><b>' + esc(M.k) + "</b><small>" + x.pct + "% · " + esc(M.g) + "</small></span></a>" + (M.asin ? '<a class="te__am" href="' + amz(x.id) + '" target="_blank" rel="noopener" data-amz="' + x.id + '">Amazon ↗</a>' : '<span class="te__am te__am--no">Muy pronto</span>') + "</div>";
      }).join("") + '</div><button type="button" class="lb-btn lb-btn--ter" data-te="otra">🔁 Repetir el test</button>';
    confeti(TE.el); $("h3", TE.el).focus({ preventScroll: true });
  };
  if (TE.el) {
    TE.el.addEventListener("click", function (ev) {
      var o = ev.target.closest("[data-op]"), b = ev.target.closest("[data-te]");
      if (o) { TE.r = TE.r.slice(0, TE.i); TE.r.push(+o.getAttribute("data-op")); TE.i++; TE.pinta(); }
      else if (b && b.getAttribute("data-te") === "atras") { TE.i--; TE.pinta(); }
      else if (b) { TE.i = 0; TE.r = []; TE.pinta(); }
    });
    TE.pinta();
  }

  /* ================= DETALLES ================= */
  CF.init();
  var ma = $(".menu a[aria-current]"); if (ma && ma.parentNode.scrollWidth > ma.parentNode.clientWidth) ma.parentNode.scrollLeft = ma.offsetLeft - 16;
  var tapa = $("[data-inclina]");
  if (tapa && !reducido && matchMedia("(hover: hover)").matches) {
    var caja = tapa.closest(".lp-hero");
    caja.addEventListener("pointermove", function (ev) {
      var r = caja.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
      $(".lb-3d__in", tapa).style.transform = "rotateY(" + (-20 + x * 34) + "deg) rotateX(" + (4 - y * 16) + "deg)";
    });
    caja.addEventListener("pointerleave", function () { $(".lb-3d__in", tapa).style.transform = ""; });
  }
  window.TIKI_LIBROS = { LIB: LIB, ORDEN: ORDEN, TE: TE, CF: CF, filtra: filtra, abrir: abrir, cerrar: cerrar, ir: ir, V: V, $: $, $$: $$, esc: esc, baraja: baraja, cta: cta, boton: boton, confeti: confeti, reducido: reducido, IMG: IMG, D: {} };
})();
