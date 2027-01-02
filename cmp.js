/* TIKITEXTO · aviso de cookies y medición (compartido por todas las páginas).
 * - Almacenamiento necesario: siempre activo, no necesita consentimiento.
 * - Medición de visitas SIN cookies (Cloudflare Web Analytics): activa salvo que se rechace.
 * - Google Tag Manager / Google Analytics (CON cookies): el código está en el <head> (lo añade tools/csp.py) con el consentimiento DENEGADO por defecto (Consent Mode); aquí solo se concede si el visitante acepta.
 * - Publicidad (Adsterra, CON cookies): solo con aceptación expresa, solo en artículos/curiosidades/historias (nunca en peques ni juegos)
 *   y solo si window.TIKI_ANUNCIOS_OK() (nunca para tráfico propio o automático). Cada anuncio va en /anuncio.html dentro de un iframe con sandbox.
 * Elección guardada en localStorage: "tikitexto:consentimiento" (si/no, medición sin cookies), "tikitexto:analitica" (si/no, Google) y "tikitexto:publicidad" (si/no, anuncios).
 * Cualquier otra etiqueta que se añada dentro de Tag Manager también queda bajo este consentimiento. */
(function () {
  "use strict";
  var GTM_ID = "GTM-WN89TQCM";          // contenedor de Google Tag Manager (vacío = no se ofrece Google)
  var CF_TOKEN = "dab3fe665e7c48fb81d093154d9bd1ea"; // Cloudflare Web Analytics (token público)
  /* INTERRUPTOR DE LOS ANUNCIOS. false = apagados en toda la web (desde el 2-ene-2027, decisión del titular mientras busca colaboradores):
   * no se carga nada de Adsterra, no se pregunta por la publicidad y el aviso no la menciona. Para volver a encenderlos: true,
   * subir CMP_VER en tools/csp.py, ejecutar tools/csp.py y devolver los textos de cookies.html y privacidad.html. */
  var ANUNCIOS_ACTIVOS = false;
  var K = "tikitexto:consentimiento", KG = "tikitexto:analitica", KP = "tikitexto:publicidad";

  var D = {
    es: { t1: "⚽ TIKITEXTO es gratis gracias a la publicidad: si la aceptas, nos ayudas a seguir. Contamos las visitas de forma anónima y sin cookies.", t2: " Si lo aceptas, también usamos Google Analytics (mediante Google Tag Manager, con cookies) para saber qué contenidos te interesan y mejorar la web.", mas: "Más información sobre cookies", rech: "Rechazar todo", conf: "Configurar", acep: "Aceptar todo", h: "Configurar cookies", nec: "Almacenamiento necesario", necd: "Sesión, partida, tema e idioma. Siempre activo: sin él el juego no funciona.", med: "Medición de visitas sin cookies", medd: "Estadísticas anónimas y agregadas (Cloudflare Web Analytics). Activa por defecto; puedes desactivarla.", ga: "Google Analytics (con cookies)", gad: "Cookies de Google para entender qué contenidos interesan. Desactivada por defecto: solo se carga si la aceptas.", guard: "Guardar elección", t3: " Con tu permiso, Adsterra muestra anuncios (con cookies) en la web y en los juegos.", pub: "Publicidad (Adsterra, con cookies)", pubd: "Anuncios en la web y en los juegos para que TIKITEXTO siga siendo gratis (nunca en el rincón de los peques). La red Adsterra y sus anunciantes pueden usar cookies. Solo se cargan si los aceptas.", pubc: "Publicidad" },
    en: { t1: "⚽ TIKITEXTO is free thanks to advertising: if you accept it, you help us keep going. We count visits anonymously and without cookies.", t2: " If you accept, we also use Google Analytics (through Google Tag Manager, with cookies) to learn which content interests you and improve the site.", mas: "More about cookies", rech: "Reject all", conf: "Settings", acep: "Accept all", h: "Cookie settings", nec: "Necessary storage", necd: "Session, game, theme and language. Always on: the game does not work without it.", med: "Cookie-free visit measurement", medd: "Anonymous, aggregated statistics (Cloudflare Web Analytics). On by default; you can turn it off.", ga: "Google Analytics (with cookies)", gad: "Google cookies to understand which content is of interest. Off by default: it only loads if you accept.", guard: "Save choice", t3: " With your permission, Adsterra shows ads (with cookies) on the site and in the games.", pub: "Advertising (Adsterra, with cookies)", pubd: "Ads on the site and in the games so TIKITEXTO stays free (never in the kids' corner). The Adsterra network and its advertisers may use cookies. They only load if you accept.", pubc: "Advertisement" },
    pt: { t1: "⚽ O TIKITEXTO é gratuito graças à publicidade: se a aceitar, ajuda-nos a continuar. Contamos as visitas de forma anónima e sem cookies.", t2: " Se aceitar, também usamos o Google Analytics (através do Google Tag Manager, com cookies) para saber que conteúdos lhe interessam e melhorar o site.", mas: "Mais informações sobre cookies", rech: "Rejeitar tudo", conf: "Configurar", acep: "Aceitar tudo", h: "Configurar cookies", nec: "Armazenamento necessário", necd: "Sessão, partida, tema e idioma. Sempre ativo: sem ele o jogo não funciona.", med: "Medição de visitas sem cookies", medd: "Estatísticas anónimas e agregadas (Cloudflare Web Analytics). Ativa por defeito; pode desativá-la.", ga: "Google Analytics (com cookies)", gad: "Cookies da Google para perceber que conteúdos interessam. Desativada por defeito: só carrega se a aceitar.", guard: "Guardar escolha", t3: " Com a sua permissão, a Adsterra mostra anúncios (com cookies) no site e nos jogos.", pub: "Publicidade (Adsterra, com cookies)", pubd: "Anúncios no site e nos jogos para que o TIKITEXTO continue gratuito (nunca no cantinho dos pequenos). A rede Adsterra e os seus anunciantes podem usar cookies. Só carregam se os aceitar.", pubc: "Publicidade" },
    fr: { t1: "⚽ TIKITEXTO est gratuit grâce à la publicité : si vous l'acceptez, vous nous aidez à continuer. Nous comptons les visites de façon anonyme et sans cookies.", t2: " Si vous acceptez, nous utilisons aussi Google Analytics (via Google Tag Manager, avec cookies) pour savoir quels contenus vous intéressent et améliorer le site.", mas: "Plus d'informations sur les cookies", rech: "Tout refuser", conf: "Paramétrer", acep: "Tout accepter", h: "Paramétrer les cookies", nec: "Stockage nécessaire", necd: "Session, partie, thème et langue. Toujours actif : sans lui, le jeu ne fonctionne pas.", med: "Mesure des visites sans cookies", medd: "Statistiques anonymes et agrégées (Cloudflare Web Analytics). Activée par défaut ; vous pouvez la désactiver.", ga: "Google Analytics (avec cookies)", gad: "Cookies Google pour comprendre quels contenus intéressent. Désactivé par défaut : ne se charge que si vous acceptez.", guard: "Enregistrer le choix", t3: " Avec votre accord, Adsterra affiche des publicités (avec cookies) sur le site et dans les jeux.", pub: "Publicité (Adsterra, avec cookies)", pubd: "Publicités sur le site et dans les jeux pour que TIKITEXTO reste gratuit (jamais dans le coin des petits). La régie Adsterra et ses annonceurs peuvent utiliser des cookies. Elles ne se chargent que si vous acceptez.", pubc: "Publicité" },
    it: { t1: "⚽ TIKITEXTO è gratuito grazie alla pubblicità: se la accetti, ci aiuti ad andare avanti. Contiamo le visite in forma anonima e senza cookie.", t2: " Se accetti, usiamo anche Google Analytics (tramite Google Tag Manager, con cookie) per capire quali contenuti ti interessano e migliorare il sito.", mas: "Maggiori informazioni sui cookie", rech: "Rifiuta tutto", conf: "Configura", acep: "Accetta tutto", h: "Configura i cookie", nec: "Archiviazione necessaria", necd: "Sessione, partita, tema e lingua. Sempre attiva: senza di essa il gioco non funziona.", med: "Misurazione delle visite senza cookie", medd: "Statistiche anonime e aggregate (Cloudflare Web Analytics). Attiva per impostazione predefinita; puoi disattivarla.", ga: "Google Analytics (con cookie)", gad: "Cookie di Google per capire quali contenuti interessano. Disattivato per impostazione predefinita: si carica solo se accetti.", guard: "Salva la scelta", t3: " Con il tuo permesso, Adsterra mostra annunci (con cookie) sul sito e nei giochi.", pub: "Pubblicità (Adsterra, con cookie)", pubd: "Annunci sul sito e nei giochi perché TIKITEXTO resti gratuito (mai nell'angolo dei piccoli). La rete Adsterra e i suoi inserzionisti possono usare cookie. Si caricano solo se accetti.", pubc: "Pubblicità" },
    de: { t1: "⚽ TIKITEXTO ist dank Werbung kostenlos: Wenn du zustimmst, hilfst du uns weiterzumachen. Wir zählen Besuche anonym und ohne Cookies.", t2: " Wenn du zustimmst, nutzen wir außerdem Google Analytics (über den Google Tag Manager, mit Cookies), um zu erfahren, welche Inhalte dich interessieren, und die Seite zu verbessern.", mas: "Mehr über Cookies", rech: "Alle ablehnen", conf: "Einstellungen", acep: "Alle akzeptieren", h: "Cookie-Einstellungen", nec: "Notwendiger Speicher", necd: "Sitzung, Spiel, Design und Sprache. Immer aktiv: ohne ihn funktioniert das Spiel nicht.", med: "Besuchsmessung ohne Cookies", medd: "Anonyme, aggregierte Statistiken (Cloudflare Web Analytics). Standardmäßig aktiv; du kannst sie ausschalten.", ga: "Google Analytics (mit Cookies)", gad: "Google-Cookies, um zu verstehen, welche Inhalte interessieren. Standardmäßig aus: wird nur geladen, wenn du zustimmst.", guard: "Auswahl speichern", t3: " Mit deiner Erlaubnis zeigt Adsterra Werbung (mit Cookies) auf der Seite und in den Spielen.", pub: "Werbung (Adsterra, mit Cookies)", pubd: "Werbung auf der Seite und in den Spielen, damit TIKITEXTO kostenlos bleibt (nie in der Kinderecke). Das Netzwerk Adsterra und seine Werbekunden können Cookies verwenden. Sie wird nur geladen, wenn du zustimmst.", pubc: "Werbung" }
  };

  function lang() {
    var l = "";
    try { l = localStorage.getItem("tikitexto:idioma") || ""; } catch (e) { /* sin almacenamiento */ }
    if (!D[l]) l = (document.documentElement.lang || "es").slice(0, 2).toLowerCase();
    return D[l] ? l : "es";
  }
  function leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function poner(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
  /* ---- Anuncios: NUNCA para tráfico propio o automático (evita impresiones y clics falsos) ----
   * Se bloquean: cualquier dominio que no sea tikitexto.com (localhost, pruebas), los navegadores automatizados
   * (navigator.webdriver, Chrome sin pantalla, nuestra comprobación TikitextoCheck, Playwright, Puppeteer, Lighthouse,
   * robots), el navegador de la app de Claude, el modo admin y los dispositivos del titular: abrir una vez
   * https://tikitexto.com/?sin-anuncios=1 lo guarda en ese navegador («?sin-anuncios=0» lo quita).
   * Todo código de anuncios que se añada (Adsterra, AdSense…) tiene que preguntar antes a window.TIKI_ANUNCIOS_OK()
   * y no cargar nada si devuelve false. window.TIKI_ANUNCIOS_MOTIVO dice por qué ("" = se pueden mostrar). */
  var AUTO = /HeadlessChrome|TikitextoCheck|Playwright|Puppeteer|Lighthouse|PageSpeed|GTmetrix|Pingdom|UptimeRobot|PTST|Electron|Claude\/|bot\/|bot;|\bbot\b|crawler|spider|slurp/i;
  var anunciosMotivo = (function () {
    if (!ANUNCIOS_ACTIVOS) return "apagados";
    try {
      var q = new URLSearchParams(location.search).get("sin-anuncios");
      if (q === "1") poner("tikitexto:sin-anuncios", "1");
      else if (q === "0") localStorage.removeItem("tikitexto:sin-anuncios");
    } catch (e) { /* sin almacenamiento */ }
    var h = location.hostname;
    if (h !== "tikitexto.com" && h !== "www.tikitexto.com") return "dominio";
    if (navigator.webdriver) return "automatizado";
    if (AUTO.test(navigator.userAgent || "")) return "agente";
    if (leer("tikitexto:sin-anuncios") === "1") return "titular";
    if (leer("tikitexto:z9")) return "admin";
    return "";
  })();
  window.TIKI_ANUNCIOS_OK = function () { return !anunciosMotivo; };
  window.TIKI_ANUNCIOS_MOTIVO = anunciosMotivo;
  if (anunciosMotivo) document.documentElement.classList.add("sin-anuncios");

  function medicion() { // true = medición sin cookies permitida (elección anterior incluida)
    var v = leer(K);
    if (v === "si" || v === "no") return v === "si";
    return leer("tikitexto:sin-medicion") !== "1";
  }

  /* ---- Cargas ---- */
  var cfCargado = false, gtmActivo = false;
  function cargarCf() {
    if (cfCargado) return; cfCargado = true;
    if (/TikitextoCheck/.test(navigator.userAgent || "")) return; // comprobación automática propia: no cuenta como visita
    var s = document.createElement("script");
    s.defer = true; s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", '{"token": "' + CF_TOKEN + '"}');
    document.head.appendChild(s);
  }
  function consentir(v) { // modo de consentimiento de Google: el código de Tag Manager ya está en <head> con todo denegado
    if (!GTM_ID || typeof window.gtag !== "function") return;
    window.gtag("consent", "update", { analytics_storage: v ? "granted" : "denied" });
    // Evento propio para Tag Manager: las etiquetas con activador de inicialización se evalúan ANTES del permiso y no se repiten;
    // en GTM hay un activador «Evento personalizado» con este nombre que lanza GA4 cuando ya hay consentimiento.
    if (v) { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: "tikitexto_analitica_si" }); }
  }
  function borrarCookiesGoogle() {
    var partes = location.hostname.split("."), doms = ["", location.hostname, "." + location.hostname];
    if (partes.length > 2) doms.push("." + partes.slice(-2).join("."));
    else doms.push("." + location.hostname);
    document.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim();
      if (n === "_ga" || n.indexOf("_ga_") === 0 || n === "_gid" || n.indexOf("_gat") === 0 || n.indexOf("_gcl_") === 0) {
        doms.forEach(function (d) { document.cookie = n + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/" + (d ? ";domain=" + d : ""); });
      }
    });
  }
  function aplicar() {
    if (medicion()) cargarCf();
    if (leer(KG) === "si") { consentir(true); gtmActivo = true; }
    else {
      consentir(false);
      if (gtmActivo || /(^|;\s*)_ga/.test(document.cookie)) { borrarCookiesGoogle(); if (gtmActivo) location.reload(); }
    }
    if (leer(KP) === "si") cargarAnuncios(); else if (anunciosCargados) quitarAnuncios();
  }

  /* ---- Anuncios (Adsterra) ----
   * Páginas de lectura (/curiosidades/, /articulos/, /historias/, también con prefijo de idioma): nativo en el 1.er hueco
   * del texto, 300×250 más abajo, franja inferior (320×50 móvil / 728×90 PC) con ✕ y laterales 160×600 en pantallas anchas.
   * Portada y juegos (/ o /index.html): nativo al final de la lista de juegos, 300×250 al pie, franja inferior, laterales
   * y un 300×250 DENTRO de la ventana del tutorial y de la de fin de partida (nunca un pop-up aparte: Better Ads).
   * La franja y los laterales se ocultan mientras se juega (no tapan teclados ni botones del juego).
   * Nunca en /peques/ ni en páginas legales. Cada anuncio es un iframe a /anuncio.html con sandbox SIN
   * allow-top-navigation: ningún anuncio puede redirigir la página. */
  var LATERAL = true; // laterales 160×600 (unidad «k» de anuncio.html)
  var anunciosCargados = false, marcos = [];
  function esPortada() { return location.pathname === "/" || location.pathname === "/index.html"; }
  function paginaDeLectura() {
    return /^\/(?:(?:en|pt|fr|it|de)\/)?(?:curiosidades|articulos|historias)\//.test(location.pathname);
  }
  function paginaGuia() { // guías de los juegos (es: /juegos/…, en: /en/games/…): solo la franja inferior
    return /^\/(?:juegos|en\/games)\//.test(location.pathname);
  }
  function marco(hueco, u, w, h) {
    var f = document.createElement("iframe");
    f.src = "/anuncio.html?u=" + u;
    f.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox");
    f.setAttribute("scrolling", "no"); f.setAttribute("title", hueco.getAttribute("aria-label") || "Publicidad");
    if (hueco.getAttribute("data-hueco") !== "ancla") f.setAttribute("loading", "lazy");
    f.style.width = w ? w + "px" : "100%"; f.style.height = h + "px";
    f.setAttribute("data-t", String(Date.now()));
    hueco.classList.add("hueco--on"); hueco.appendChild(f); marcos.push(f);
    return f;
  }
  function jugando() { // portada: hay un juego abierto (pantalla de juego o juego en módulo a pantalla completa)
    var pi = document.getElementById("pantallaInicio");
    if (pi && pi.hidden) return true;
    var r = document.querySelectorAll('body > [id$="Raiz"]');
    for (var i = 0; i < r.length; i++) if (!r[i].hidden && r[i].getClientRects().length) return true;
    return false;
  }
  function bloqueAnuncio(cont, pequeno) { // 300×250 (o 320×50 si la pantalla es baja) al final de un contenedor
    var a = document.createElement("aside"); a.className = "hueco hueco--modal";
    a.setAttribute("aria-label", D[lang()].pubc); a.textContent = D[lang()].pubc;
    cont.appendChild(a);
    if (pequeno || window.innerHeight < 560) marco(a, "s", 320, 50); else marco(a, "m", 300, 250);
    return a;
  }
  var finVistos = 0;
  function vigilaJuegos() { // menús de los juegos (cada vez que se elige uno), fin de partida (una sí y otra no) y Ajustes
    var pend = false;
    function visible(el) { return !el.hidden && el.getClientRects().length > 0; } // offsetParent es null en capas position:fixed
    function revisa() {
      pend = false;
      var raices = document.querySelectorAll('body > [id$="Raiz"]');
      for (var i = 0; i < raices.length; i++) {
        var r = raices[i];
        r.querySelectorAll("[data-menu]").forEach(function (m) {
          if (!visible(m)) { delete m.dataset.adVisto; return; }
          if (m.dataset.adVisto) return;
          m.dataset.adVisto = "1";
          var viejo = m.querySelector(":scope > .hueco--modal"); if (viejo) viejo.remove();
          bloqueAnuncio(m);
        });
        r.querySelectorAll("[data-fin]").forEach(function (f) {
          if (!visible(f)) { delete f.dataset.adVisto; return; }
          if (f.dataset.adVisto) return;
          f.dataset.adVisto = "1";
          var viejo = f.querySelector(":scope > .hueco--modal"); if (viejo) viejo.remove();
          finVistos++;
          if (finVistos % 2 === 1) bloqueAnuncio(f); // anuncio, jugar de nuevo sin anuncio, anuncio…
        });
      }
      var aj = document.querySelector(".ajustes__caja");
      if (aj && !aj.dataset.adVisto) { aj.dataset.adVisto = "1"; bloqueAnuncio(aj); }
    }
    new MutationObserver(function () { if (!pend) { pend = true; requestAnimationFrame(revisa); } })
      .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
    revisa();
  }
  function anuncioEnVentana(id) { // 300×250 al final de una ventana (tutorial, fin de partida); se renueva si han pasado 45 s
    var m = document.getElementById(id), caja = m && m.querySelector(".modal__caja");
    if (!caja) return;
    function abrir() {
      if (m.hidden) return;
      var a = caja.querySelector(".hueco--modal"), f = a && a.querySelector("iframe");
      if (id === "modal") { // fin de partida del juego principal: una sí y otra no
        if (a) a.remove();
        finVistos++;
        if (finVistos % 2 === 1) bloqueAnuncio(caja);
        return;
      }
      if (!a) {
        a = document.createElement("aside"); a.className = "hueco hueco--modal";
        a.setAttribute("aria-label", D[lang()].pubc); a.textContent = D[lang()].pubc;
        caja.appendChild(a); marco(a, "m", 300, 250);
      } else if (f && Date.now() - (+f.getAttribute("data-t") || 0) > 45000) {
        f.setAttribute("data-t", String(Date.now())); f.src = "/anuncio.html?u=m&r=" + Date.now();
      }
    }
    new MutationObserver(abrir).observe(m, { attributes: true, attributeFilter: ["hidden"] });
    abrir();
  }
  function cargarAnuncios() {
    var lectura = paginaDeLectura(), portada = esPortada(), guia = paginaGuia();
    if (anunciosCargados || !window.TIKI_ANUNCIOS_OK() || !(lectura || portada || guia)) return;
    anunciosCargados = true;
    var st = document.createElement("style"); st.id = "anunciosEstilo";
    st.textContent = ".hueco.hueco--on{display:flex!important;position:static;flex-direction:column;align-items:center;gap:4px;width:auto;max-width:100%;min-height:0;margin:26px auto;padding:0;border:0;background:none;font-size:.66rem;letter-spacing:.08em;text-transform:uppercase;opacity:.9}" +
      ".hueco--on iframe{display:block;border:0;max-width:100%;background:transparent;overflow:hidden}" +
      ".hueco--ancla.hueco--on{position:fixed!important;left:0;right:0;bottom:0;z-index:40;margin:0;padding:4px 0 2px;font-size:0;background:var(--fondo,#fff);box-shadow:0 -2px 12px rgba(0,0,0,.18)}" +
      ".hueco--ancla.hueco--on button{position:absolute;right:6px;top:-36px;width:32px;height:32px;padding:0;border:2px solid #fff;border-radius:50%;cursor:pointer;font-size:0;color:transparent;background:#1b2436;box-shadow:0 2px 8px rgba(0,0,0,.35)}" +
      ".hueco--ancla.hueco--on button::before,.hueco--ancla.hueco--on button::after{content:'';position:absolute;left:50%;top:50%;width:14px;height:2.5px;margin:-1.25px 0 0 -7px;border-radius:2px;background:#fff;transform:rotate(45deg)}" +
      ".hueco--ancla.hueco--on button::after{transform:rotate(-45deg)}" +
      ".hueco.hueco--cerrado{display:none!important}" +
      ".hueco--modal.hueco--on{margin:28px auto 0}" +
      ".hueco--lat.hueco--on{position:fixed!important;top:90px;width:160px;margin:0;z-index:5}" +
      (portada ? ".hueco--izq.hueco--on{left:calc(50% - 480px - 190px)}.hueco--der.hueco--on{right:calc(50% - 480px - 190px)}"
               : ".hueco--izq.hueco--on{left:max(8px,calc(50% - 620px - 190px))}.hueco--der.hueco--on{right:max(8px,calc(50% - 620px - 190px))}") +
      "html.ad-jugando .hueco--ancla.hueco--on,html.ad-jugando .hueco--lat.hueco--on{display:none!important}html.ad-jugando.con-ancla body{padding-bottom:0}" +
      "html.con-ancla body{padding-bottom:" + (matchMedia("(min-width: 768px)").matches ? 100 : 60) + "px}";
    document.head.appendChild(st);
    var ancla = document.querySelector(".hueco--ancla");
    if (guia && !ancla && document.body) { // las guías no traen el hueco: se crea aquí (y se quita en quitarAnuncios)
      var en = /^en/.test(document.documentElement.lang || "");
      ancla = document.createElement("aside");
      ancla.className = "hueco hueco--ancla"; ancla.setAttribute("data-hueco", "ancla"); ancla.setAttribute("data-dinamico", "");
      ancla.setAttribute("aria-label", en ? "Advertisement" : "Publicidad");
      var bx = document.createElement("button"); bx.type = "button"; bx.setAttribute("data-cerrar-hueco", ""); bx.setAttribute("aria-label", "✕"); bx.textContent = "✕";
      ancla.appendChild(bx); document.body.appendChild(ancla);
    }
    if (guia) {
      // solo la franja inferior: nada dentro del texto de la guía
    } else if (lectura) {
      // nativo en el 1.er hueco del texto y 300×250 en huecos alternos (como mucho 4 en el texto: densidad segura de Better Ads)
      var medios = document.querySelectorAll('[data-hueco="medio"]');
      if (medios.length) marco(medios[0], "n", 0, 160);
      if (medios.length === 2) marco(medios[1], "m", 300, 250);
      for (var k = 2, n = 1; k < medios.length && n < 4; k += 2, n++) marco(medios[k], "m", 300, 250);
    } else {
      var hm = document.querySelector(".hueco--medio"), hp = document.querySelector(".hueco--pie");
      if (hm) marco(hm, "n", 0, 160);
      if (hp) marco(hp, "m", 300, 250);
      ["modalTutorial", "modalTutNv", "modal"].forEach(anuncioEnVentana);
      vigilaJuegos();
      var pj = function () { document.documentElement.classList.toggle("ad-jugando", jugando()); };
      pj(); setInterval(pj, 600);
    }
    if (LATERAL && matchMedia(portada ? "(min-width: 1300px)" : "(min-width: 1600px)").matches) {
      var li = document.querySelector(".hueco--izq"), ld = document.querySelector(".hueco--der");
      if (li) marco(li, "k", 160, 600);
      if (ld) marco(ld, "k", 160, 600);
    }
    if (ancla) {
      if (matchMedia("(min-width: 768px)").matches) marco(ancla, "l", 728, 90); else marco(ancla, "s", 320, 50);
      document.documentElement.classList.add("con-ancla");
    }
  }
  function quitarAnuncios() {
    marcos.forEach(function (f) { if (f.parentNode) { f.parentNode.classList.remove("hueco--on"); f.parentNode.removeChild(f); } });
    marcos = []; anunciosCargados = false;
    document.documentElement.classList.remove("con-ancla");
    var dn = document.querySelector(".hueco--ancla[data-dinamico]"); if (dn) dn.parentNode.removeChild(dn);
    var st = document.getElementById("anunciosEstilo"); if (st) st.parentNode.removeChild(st);
  }
  window.addEventListener("message", function (e) { // el banner nativo avisa de su altura
    if (e.origin !== location.origin || !e.data || e.data.tiki !== "anuncio") return;
    marcos.forEach(function (f) { if (f.contentWindow === e.source) f.style.height = Math.max(60, Math.min(900, e.data.h | 0)) + "px"; });
  });
  document.addEventListener("click", function (e) { // ✕ de la franja inferior: la cierra en esta página
    var b = e.target.closest && e.target.closest(".hueco--ancla [data-cerrar-hueco]");
    if (!b) return;
    var h = b.closest(".hueco--ancla"); h.classList.add("hueco--cerrado");
    var f = h.querySelector("iframe"); if (f) f.remove();
    document.documentElement.classList.remove("con-ancla");
  });

  /* ---- Interfaz ---- */
  function estilo() {
    if (document.getElementById("cmpEstilo")) return;
    var st = document.createElement("style"); st.id = "cmpEstilo";
    st.textContent = ".cmp{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;justify-content:center;padding:6px;pointer-events:none;font:14px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
      ".cmp[hidden]{display:none}" +
      ".cmp__caja{pointer-events:auto;width:min(620px,100%);max-height:90vh;overflow:auto;background:#10203a;color:#fff;border:1px solid #3a5380;border-radius:14px;padding:11px 14px;box-shadow:0 10px 34px rgba(0,0,0,.4)}" +
      ".cmp__caja h2{margin:0 0 6px;font-size:1rem}.cmp__caja p{margin:0 0 8px}.cmp__caja a{color:#8fd0ff;text-decoration:underline}" +
      ".cmp__fila{display:flex;flex-wrap:wrap;gap:6px}" +
      ".cmp__fila button{flex:1 1 140px;min-height:42px;padding:8px 12px;font:inherit;font-weight:700;color:#10203a;background:#fff;border:2px solid #fff;border-radius:10px;cursor:pointer}" +
      "#cmpPrincipal .cmp__fila button{flex:1 1 calc(50% - 3px)}#cmpPrincipal #cmpConfig{flex:1 1 100%;order:3;min-height:30px;padding:2px 12px;background:transparent;color:#c3d3ee;border-color:transparent;font-weight:600;text-decoration:underline;text-underline-offset:3px}" +
      ".cmp__fila button:hover{background:#dfeaff;border-color:#dfeaff;color:#10203a}.cmp__fila button:focus-visible{outline:3px solid #ffd54a;outline-offset:2px}" +
      "#cmpAceptar,#cmpTodo{background:linear-gradient(135deg,#2fd27a,#12a85a);border-color:#2fd27a;color:#fff;box-shadow:0 4px 14px rgba(47,210,122,.35)}#cmpAceptar:hover,#cmpTodo:hover{background:#12a85a;border-color:#12a85a;color:#fff}" +
      "#cmpRechazar{background:transparent;color:#fff;border-color:#c3d3ee}#cmpRechazar:hover{background:rgba(255,255,255,.12);color:#fff;border-color:#fff}" +
      ".cmp__opcion{display:flex;gap:10px;align-items:flex-start;margin:8px 0;padding:10px;background:#1a2f52;border:1px solid #3a5380;border-radius:10px}" +
      ".cmp__opcion input{margin-top:3px;width:18px;height:18px;accent-color:#4fc3f7}.cmp__opcion small{display:block;color:#c3d3ee;font-size:.82rem}";
    document.head.appendChild(st);
  }
  function construir() {
    var t = D[lang()], c = document.getElementById("cmp");
    if (c) c.parentNode.removeChild(c);
    c = document.createElement("div");
    c.className = "cmp"; c.id = "cmp"; c.hidden = true;
    c.setAttribute("role", "dialog"); c.setAttribute("aria-modal", "false"); c.setAttribute("aria-labelledby", "cmpTitulo"); c.setAttribute("data-no-t", "");
    c.setAttribute("translate", "no");
    c.innerHTML =
      '<div class="cmp__caja"><div id="cmpPrincipal"><p id="cmpTitulo"></p>' +
      '<div class="cmp__fila"><button type="button" id="cmpAceptar"></button><button type="button" id="cmpRechazar"></button><button type="button" id="cmpConfig"></button></div></div>' +
      '<div id="cmpAjustes" hidden><h2></h2>' +
      '<div class="cmp__opcion"><input type="checkbox" checked disabled id="cmpNec"><label for="cmpNec"><span></span><small></small></label></div>' +
      '<div class="cmp__opcion"><input type="checkbox" id="cmpMed"><label for="cmpMed"><span></span><small></small></label></div>' +
      (GTM_ID ? '<div class="cmp__opcion"><input type="checkbox" id="cmpGa"><label for="cmpGa"><span></span><small></small></label></div>' : "") +
      '<div class="cmp__opcion"' + (ANUNCIOS_ACTIVOS ? "" : ' style="display:none"') + '><input type="checkbox" id="cmpPub"><label for="cmpPub"><span></span><small></small></label></div>' +
      '<div class="cmp__fila"><button type="button" id="cmpGuardar"></button><button type="button" id="cmpTodo"></button></div></div></div>';
    document.body.appendChild(c);
    var $ = function (id) { return document.getElementById(id); };
    var txt = $("cmpTitulo");
    txt.appendChild(document.createTextNode((ANUNCIOS_ACTIVOS ? t.t1 : "⚽ " + t.t1.slice(t.t1.indexOf(". ") + 2)) + (GTM_ID ? t.t2 : "") + (ANUNCIOS_ACTIVOS ? t.t3 : "") + " "));
    var a = document.createElement("a"); a.href = "/cookies.html"; a.textContent = t.mas; txt.appendChild(a);
    $("cmpRechazar").textContent = t.rech; $("cmpConfig").textContent = t.conf; $("cmpAceptar").textContent = t.acep + " ⚽⚡";
    c.querySelector("h2").textContent = t.h;
    var ops = c.querySelectorAll(".cmp__opcion"), datos = [[t.nec, t.necd], [t.med, t.medd]].concat(GTM_ID ? [[t.ga, t.gad]] : []).concat([[t.pub, t.pubd]]);
    for (var i = 0; i < ops.length; i++) { ops[i].querySelector("span").textContent = datos[i][0]; ops[i].querySelector("small").textContent = datos[i][1]; }
    $("cmpGuardar").textContent = t.guard; $("cmpTodo").textContent = t.acep;
    return c;
  }

  function iniciar() {
    estilo();
    var c = construir();
    var $ = function (id) { return document.getElementById(id); };
    function mostrar(ajustes) {
      $("cmpMed").checked = medicion();
      if ($("cmpGa")) $("cmpGa").checked = leer(KG) === "si";
      $("cmpPub").checked = leer(KP) === "si";
      $("cmpPrincipal").hidden = !!ajustes; $("cmpAjustes").hidden = !ajustes; c.hidden = false;
      if (ajustes) $("cmpGuardar").focus();
    }
    function decidir(med, ga, pub) {
      poner(K, med ? "si" : "no");
      if (med) { try { localStorage.removeItem("tikitexto:sin-medicion"); } catch (e) { /* */ } } else poner("tikitexto:sin-medicion", "1");
      if (GTM_ID) poner(KG, ga ? "si" : "no");
      if (ANUNCIOS_ACTIVOS) poner(KP, pub ? "si" : "no"); // apagados: no se guarda ninguna elección sobre publicidad
      c.hidden = true;
      aplicar();
    }
    $("cmpAceptar").addEventListener("click", function () { decidir(true, true, true); });
    $("cmpTodo").addEventListener("click", function () { decidir(true, true, true); });
    $("cmpRechazar").addEventListener("click", function () { decidir(false, false, false); });
    $("cmpConfig").addEventListener("click", function () { mostrar(true); });
    $("cmpGuardar").addEventListener("click", function () { decidir($("cmpMed").checked, $("cmpGa") ? $("cmpGa").checked : false, $("cmpPub").checked); });
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("#abrirCookies, [data-abrir-cookies]");
      if (t) { e.preventDefault(); mostrar(true); }
    });
    window.TIKI_CMP = { limpiar: borrarCookiesGoogle, abrir: function () { mostrar(true); }, estado: function () { return { medicion: medicion(), google: leer(KG) === "si", publicidad: leer(KP) === "si", anuncios: marcos.length }; } };

    aplicar(); // la medición sin cookies funciona salvo rechazo; Google solo con aceptación expresa
    var sinElegir = leer(K) === null && leer("tikitexto:sin-medicion") !== "1";
    var preguntar = sinElegir || (GTM_ID && leer(KG) === null) || (ANUNCIOS_ACTIVOS && leer(KP) === null); // quien eligió antes de existir la publicidad vuelve a ver el aviso una vez
    if (preguntar && !/bot|crawl|spider|lighthouse/i.test(navigator.userAgent || "")) c.hidden = false;
    if (location.hash === "#configurar-cookies") mostrar(true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
