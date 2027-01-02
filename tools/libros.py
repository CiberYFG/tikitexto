#!/usr/bin/env python3
"""LIBROS (solo español): índice /libros/ con los once libros y una página por libro /libros/<slug>/ (23-dic-2026; antes solo había una
página con los tres de fútbol). Datos y textos en tools/libros_datos.py. Genera también /libros_datos.js, lo que leen libros.js
(carrusel, catálogo, visor y test «¿Cuál te conviene más?») y libros_demos.js (una prueba jugable por libro).
Imágenes en img/libros/<slug>/ (ver img/libros/LEEME.md). Un libro sin `asin` sale como «Muy pronto»: noindex y fuera del sitemap.
Orden: va en tools/regenerar.sh (antes de seo.py, que pregunta aquí qué URL van al sitemap con `rutas()`; luego csp.py)."""
import os, sys, json, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import curiosidades as C
from curiosidades import e, DOM, CSP, RAIZ
import menu_sitio as M
import fecha_sitio as _FS
import libros_datos as D
from libros_datos import LIBROS, POR_ID

RUTA = "libros/"
AMZ = "https://www.amazon.es/dp/"
TITLE = "Libros para jugar, leer y regalar | TIKITEXTO"
DESC = "Once libros para jugar, leer y regalar: fútbol, misterios, juegos para dos, refranes, cenas y más. Mira sus páginas, pruébalos y descubre cuál te conviene."


def rutas():
    """URL de la sección que van al sitemap: el índice y los libros que ya están a la venta."""
    return [RUTA] + [f"{RUTA}{L['slug']}/" for L in LIBROS if L["asin"]]


def medida(L, f="portada.webp"):
    from PIL import Image
    with Image.open(os.path.join(RAIZ, "img/libros", L["slug"], f)) as im:
        return im.size


def v(f):
    """Versión por contenido: los navegadores guardan los .js y .css varias horas."""
    return "/" + f + "?v=" + hashlib.md5(open(os.path.join(RAIZ, f), "rb").read()).hexdigest()[:8]


def libro3d(L, cls="", lazy=True, tam="m", diferida=False):
    w, h = medida(L)
    src = f"/img/libros/{L['slug']}/portada-{tam}.webp"
    s = f'data-src="{src}" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="' if diferida else f'src="{src}"' + (' loading="lazy"' if lazy else ' fetchpriority="high"')
    return (f'<span class="lb-3d {cls}" style="--c1:{L["c"]};--c2:{L["c2"]};--ar:{w}/{h}" aria-hidden="true"><span class="lb-3d__in">'
            f'<img class="lb-3d__tapa" {s} alt="" width="480" height="{round(480*h/w)}" decoding="async">'
            f'<span class="lb-3d__lomo"></span><span class="lb-3d__hojas"></span><span class="lb-3d__trasera"></span></span></span>')


def boton(L, cls=""):
    if L["asin"]:
        return f'<a class="lb-btn lb-btn--amz {cls}" href="{AMZ}{L["asin"]}" target="_blank" rel="noopener" data-amz="{L["id"]}">Ver en Amazon <span aria-hidden="true">↗</span></a>'
    return f'<span class="lb-btn lb-btn--pronto {cls}">⏳ Muy pronto en Amazon</span>'


def ld_libro(L):
    d = {"@type": "Book", "name": L["titulo"] + (": " + L["sub"] if len(L["sub"]) < 70 else ""), "author": {"@type": "Organization", "name": L["firma"]},
         "bookFormat": "https://schema.org/Paperback", "inLanguage": "es", "image": f"{DOM}img/libros/{L['slug']}/portada.webp", "url": f"{DOM}{RUTA}{L['slug']}/"}
    if L["firma"] == "TIKITEXTO": d["author"]["url"] = DOM
    if L["paginas"]: d["numberOfPages"] = L["paginas"]
    if L["asin"]: d["sameAs"] = AMZ + L["asin"]
    return d


def cabeza(title, desc, ruta, img, ld, precarga, robots=""):
    return f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
{CSP}<meta name="viewport" content="width=device-width, initial-scale=1">
{robots}<meta name="google-adsense-account" content="ca-pub-3562310629171137">
<meta name="theme-color" content="#13233f">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{DOM}{ruta}">
<link rel="alternate" hreflang="es" href="{DOM}{ruta}">
<link rel="alternate" hreflang="x-default" href="{DOM}{ruta}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:type" content="{'website' if ruta == RUTA else 'book'}">
<meta property="og:url" content="{DOM}{ruta}">
<meta property="og:image" content="{DOM}{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="48x48" href="/icons/favicon-48.png">
<link rel="preload" as="font" type="font/woff2" href="/lib/fuentes/bricolage.woff2" crossorigin>
<link rel="preload" as="image" href="{precarga}">
<style>{M.CSS}</style>
<link rel="stylesheet" href="{v('libros.css')}">
</head>
"""


def arriba():
    return f"""{M.saltar("es")}
<header class="lb-top"><a class="lb-marca" href="/">TIKI<i>TEXTO</i></a><a class="lb-top__jugar" href="/#juegos">⚽ Jugar</a></header>
{M.nav("es", "/", "lib", "menu-pag")}
"""


def abajo():
    return f"""<footer class="lb-pie">
<p>Los libros se venden en Amazon. Los enlaces de esta página llevan a sus fichas en Amazon.es; TIKITEXTO no recibe datos de tu compra.</p>
<p>{e(_FS.texto("es"))}</p>
<p><a href="/sobre-tikitexto.html">Sobre TIKITEXTO</a> · <a href="/aviso-legal.html">Aviso legal</a> · <a href="/privacidad.html">Privacidad</a> · <a href="/cookies.html">Cookies</a> · <a href="/contacto.html">Contacto</a> · <a href="/colabora.html">Colabora</a> · <a href="https://www.instagram.com/tikitexto.app/" target="_blank" rel="noopener">Instagram</a> · <a href="https://www.youtube.com/channel/UCrOVqO6o0bFym6hmsabiRZA" target="_blank" rel="noopener">YouTube</a></p>
</footer>
<div class="lb-visor" id="visor" role="dialog" aria-modal="true" aria-label="Páginas de muestra del libro" hidden></div>
<script src="{v('libros_datos.js')}" defer></script>
<script src="{v('libros.js')}" defer></script>
<script src="{v('libros_demos_datos.js')}" defer></script>
<script src="{v('libros_demos.js')}" defer></script>
</body>
</html>
"""


def sello(L):
    return '<span class="sello sello--si">En Amazon</span>' if L["asin"] else '<span class="sello">Muy pronto</span>'


def ficha(L):
    """Tarjeta del catálogo."""
    chips = "".join(f"<li>{e(c)}</li>" for c in L["chips"][:3])
    return f"""<article class="ficha" id="libro-{L['id']}" data-cats="{' '.join(L['cats'])}" style="--c1:{L['c']};--c2:{L['c2']}">
<a class="ficha__vis" href="/libros/{L['slug']}/" tabindex="-1" aria-hidden="true">{libro3d(L)}{sello(L)}</a>
<div class="ficha__t">
<p class="lb-kicker">{e(L['kicker'])}</p>
<h3><a href="/libros/{L['slug']}/">{e(L['titulo'])}</a></h3>
<p class="ficha__g">{e(L['gancho'])}</p>
<ul class="lb-chips">{chips}</ul>
<div class="ficha__b">{boton(L, 'lb-btn--p') if L['asin'] else ''}<a class="lb-btn lb-btn--sec lb-btn--p" href="/libros/{L['slug']}/#prueba" data-prueba="{L['id']}"><span class="ico" aria-hidden="true">🎮</span> Pruébalo</a><button type="button" class="lb-btn lb-btn--sec lb-btn--p" data-hojear="{L['id']}"><span class="ico" aria-hidden="true">📖</span> Páginas</button></div>
</div>
</article>
"""


def pagina_indice():
    Lg = C.Idioma("es")
    n = len(LIBROS)
    cf = "".join(f'<a class="cf__it" href="/libros/{L["slug"]}/" data-id="{L["id"]}" aria-label="{e(L["titulo"])}">{libro3d(L, lazy=False, diferida=k not in (0, 1, 2, n - 1, n - 2))}</a>' for k, L in enumerate(LIBROS))
    pts = "".join(f'<button type="button" data-cf-pt aria-label="{e(L["corto"])}"></button>' for L in LIBROS)
    filtros = "".join(f'<button type="button" class="cat__f" data-cat="{c}" aria-pressed="{"true" if c == "todos" else "false"}"><span aria-hidden="true">{ic}</span> {e(t)}</button>' for c, t, ic in D.CATS)
    tabs = "".join(f'<button type="button" role="tab" data-dm="{L["id"]}" aria-selected="{"true" if k == 0 else "false"}" style="--c1:{L["c"]}"><img src="/img/libros/{L["slug"]}/portada-s.webp" alt="" width="52" height="68" loading="lazy" decoding="async"><span>{e(L["demo_t"])}</span></button>' for k, L in enumerate(LIBROS))
    ld = {"@context": "https://schema.org", "@type": "ItemList", "name": "Libros de TIKITEXTO", "numberOfItems": n,
          "itemListElement": [{"@type": "ListItem", "position": i + 1, "item": ld_libro(L)} for i, L in enumerate(LIBROS)]}
    return cabeza(TITLE, DESC, RUTA, "img/og/libros.jpg", ld, f"/img/libros/{LIBROS[0]['slug']}/portada-m.webp") + f"""<body class="lb-page">
{arriba()}<main id="contenido">
<section class="lb-hero">
<div class="lb-rayos" aria-hidden="true"></div>
<div class="lb-hero__txt">
<h1>LIBROS</h1>
<p class="lb-hero__sub">Once libros en papel para jugar, leer y regalar. Unos van de fútbol y otros no tienen nada que ver. Aquí puedes ver sus páginas y probarlos todos antes de elegir.</p>
</div>
<div class="cf" data-cf aria-roledescription="carrusel" aria-label="Los libros">{cf}</div>
<div class="cf__ctl"><button type="button" class="cf__fl" data-cf-ir="-1" aria-label="Libro anterior">‹</button><div class="cf__pts">{pts}</div><button type="button" class="cf__fl" data-cf-ir="1" aria-label="Libro siguiente">›</button></div>
<div class="cf__pie" data-cf-pie></div>
</section>

<section class="lb-sec lb-test" id="test" aria-labelledby="testTit">
<div class="lb-test__i"><h2 id="testTit">¿Cuál te conviene más?</h2>
<p class="lb-intro">Cinco preguntas rápidas y Tiki te dice qué libro va contigo, o con la persona a la que se lo vas a regalar.</p></div>
<div class="lb-app te" id="appTest"><p class="lb-carga">Cargando…</p></div>
</section>

<section class="lb-sec" id="libros" aria-labelledby="catTit">
<div class="cat__cab"><h2 id="catTit">Todos los libros</h2><p class="cat__n" data-cat-n aria-live="polite">{n} libros</p></div>
<div class="cat__fs" role="group" aria-label="Filtrar libros">{filtros}</div>
<div class="cat">
{"".join(ficha(L) for L in LIBROS)}</div>
</section>

<section class="lb-sec dm" id="jugar" data-demos="{LIBROS[0]['id']}" aria-labelledby="jugarTit" style="--c1:{LIBROS[0]['c']}">
<h2 id="jugarTit">Pruébalos aquí mismo</h2>
<p class="lb-intro">Una prueba de cada libro, con material de sus páginas. Elige portada y a jugar.</p>
<div class="dm__tabs" role="tablist" aria-label="Pruebas de los libros">{tabs}</div>
<div class="dm__caja"><div class="dm__cab"><h3 data-dm-t>{e(LIBROS[0]['demo_t'])}</h3><p><span data-dm-x>{e(LIBROS[0]['demo_x'])}</span> <a data-dm-l href="/libros/{LIBROS[0]['slug']}/">De «{e(LIBROS[0]['corto'])}»</a></p></div>
<div class="lb-app" data-demo="{LIBROS[0]['demo']}"><p class="lb-carga">Cargando…</p></div></div>
</section>

<section class="lb-sec lb-texto">
<h2>Por qué hay libros en una web de fútbol</h2>
<p>TIKITEXTO empezó siendo una web de juegos y curiosidades. El primer libro fue la consecuencia natural: llevar al papel los récords, las preguntas y las sopas de letras que ya se jugaban en la pantalla. Después vinieron una Navidad entera, un cuaderno de actividades y otro para repasar Mates y Lengua.</p>
<p>Y luego llegaron ideas que no cabían en un campo: una familia que sospecha de sí misma por una croqueta, dos personas que se pican con un boli, los refranes de los abuelos, una nevera que opina. Las hemos juntado en esta estantería porque comparten lo mismo: se abren por cualquier página, se entienden a la primera y se disfrutan sin enchufar nada.</p>
<p>Todos son de tapa blanda, se imprimen bajo pedido y los envía Amazon.</p>
{C.faq(Lg, [(p, p, r, r) for p, r in D.FAQ])}
</section>
</main>
{abajo()}"""


def pagina_libro(L):
    Lg = C.Idioma("es")
    w, h = medida(L)
    ruta = f"{RUTA}{L['slug']}/"
    title = f"{L['corto']}: páginas de muestra y prueba gratis | TIKITEXTO"
    if len(title) > 68: title = f"{L['corto']}: míralo y pruébalo | TIKITEXTO"
    desc = (L["gancho"].rstrip(".") + ". " + L["sub"] + ". Mira doce páginas y prueba el libro antes de comprarlo.")
    if len(desc) > 158: desc = L["gancho"].rstrip(".") + ". " + L["sub"] + ". Míralo por dentro y pruébalo."
    datos = [("Para quién", L["edad"]), ("Páginas", str(L["paginas"]) if L["paginas"] else "Más de cien"), ("Interior", L["interior"]), ("Tamaño", L["tam"]), ("Formato", "Tapa blanda"), ("Firma", L["firma"])]
    tabla = "".join(f"<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a, b in datos)
    tiras = "".join(f'<button type="button" data-hojear="{L["id"]}" data-pag="{k}" aria-label="Ver la página de muestra {k}"><img src="/img/libros/{L["slug"]}/p{k:02d}.webp" alt="" width="340" height="{round(340*medida(L, f"p{k:02d}.webp")[1]/680)}" loading="lazy" decoding="async"></button>' for k in range(1, 13))
    rel = "".join(f'<a class="rel" href="/libros/{R["slug"]}/" style="--c1:{R["c"]};--c2:{R["c2"]}">{libro3d(R, tam="s")}<span><b>{e(R["titulo"])}</b>{e(R["gancho"])}</span></a>' for R in (POR_ID[i] for i in L["rel"]))
    ld = {"@context": "https://schema.org", "@graph": [ld_libro(L), {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Inicio", "item": DOM}, {"@type": "ListItem", "position": 2, "name": "Libros", "item": DOM + RUTA}, {"@type": "ListItem", "position": 3, "name": L["corto"], "item": DOM + ruta}]}]}
    robots = "" if L["asin"] else '<meta name="robots" content="noindex,follow">\n'
    og = f"img/og/libro-{L['slug']}.jpg"
    return cabeza(title, desc, ruta, og, ld, f"/img/libros/{L['slug']}/portada.webp", robots) + f"""<body class="lb-page lp" style="--c1:{L['c']};--c2:{L['c2']}">
{arriba()}<main id="contenido">
<section class="lp-hero">
<div class="lb-rayos" aria-hidden="true"></div>
<nav class="lp-miga" aria-label="Migas de pan"><a href="/libros/">← Todos los libros</a></nav>
<button type="button" class="lp-tapa" data-hojear="{L['id']}" data-inclina aria-label="Ver páginas de {e(L['titulo'])}">{libro3d(L, 'lb-3d--xl', lazy=False).replace('portada-m.webp', 'portada.webp')}<span class="lp-tapa__l">📖 Ábrelo</span></button>
<div class="lp-hero__t">
<p class="lp-kick">{e(L['kicker'])}</p>
<h1>{e(L['titulo'])}</h1>
<p class="lp-gan">{e(L['gancho'])}</p>
<ul class="lp-chips">{"".join(f"<li>{e(c)}</li>" for c in L['chips'])}</ul>
<div class="lb-acciones">{boton(L)}<a class="lb-btn lb-btn--luz" href="#prueba">🎮 Pruébalo gratis</a></div>
</div>
</section>

<section class="lb-sec lp-de">
<div class="lb-texto"><h2>De qué va</h2>
<p class="lb-sub">{e(L['sub'])}</p>
{"".join(f"<p>{e(p)}</p>" for p in L['texto'])}</div>
<dl class="lp-datos">{tabla}</dl>
</section>

<section class="lb-sec" aria-labelledby="dentroTit">
<h2 id="dentroTit">Mira algunas páginas</h2>
<p class="lb-intro">Son páginas del libro, tal como se imprimen. Toca cualquiera para verla grande.</p>
<div class="lp-tira">{tiras}</div>
</section>

<section class="lb-sec dm" id="prueba" aria-labelledby="pruebaTit">
<div class="dm__caja"><div class="dm__cab"><h2 id="pruebaTit">{e(L['demo_t'])}</h2><p>{e(L['demo_x'])}</p></div>
<div class="lb-app" data-demo="{L['demo']}"><p class="lb-carga">Cargando…</p></div></div>
</section>

<section class="lb-sec lp-si">
<div><h2>Es para ti si…</h2><ul>{"".join(f"<li>{e(x)}</li>" for x in L['si'])}</ul><p class="lp-no">{e(L['no'])}</p></div>
<div class="lp-duda"><img src="/img/libros/tiki.webp" alt="" width="84" height="84" loading="lazy"><p><b>¿Dudas entre varios?</b> Contesta cinco preguntas y Tiki te dice cuál te conviene más.</p><a class="lb-btn lb-btn--sec" href="/libros/#test">Hacer el test</a></div>
</section>

<section class="lb-sec lb-texto">
{C.faq(Lg, [(p, p, r, r) for p, r in L['faq']])}
</section>

<section class="lb-sec" aria-labelledby="relTit"><h2 id="relTit">También te puede gustar</h2><div class="rels">{rel}</div></section>
</main>
<div class="lp-fija"><img src="/img/libros/{L['slug']}/portada-s.webp" alt="" width="36" height="47" loading="lazy"><b>{e(L['corto'])}</b>{boton(L, 'lb-btn--p')}</div>
{abajo()}"""


def datos_js():
    libros = {}
    for L in LIBROS:
        w, h = medida(L, "p01.webp")
        libros[L["id"]] = dict(t=L["titulo"], k=L["corto"], g=L["gancho"], slug=L["slug"], asin=L["asin"], c=L["c"], demo=L["demo"], dt=L["demo_t"], dx=L["demo_x"], pq=D.PORQUE[L["id"]], ar=f"{w}/{h}")
    d = dict(orden=[L["id"] for L in LIBROS], libros=libros, base=D.BASE, test=[dict(p=q["p"], o=[list(o) for o in q["o"]]) for q in D.TEST])
    return "/* Generado por tools/libros.py a partir de tools/libros_datos.py: no editar a mano. */\nwindow.TIKI_LIB = " + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ";\n"


def og(todo=False):
    """Imágenes para compartir (1200×630): la estantería y una por libro."""
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    import math
    W, H = 1200, 630
    def fuente(t):
        f = ImageFont.truetype(os.path.join(RAIZ, "lib/fuentes/bricolage.woff2"), t)
        try: f.set_variation_by_axes([800])
        except Exception: pass
        return f
    def oscuro(c, k): c = c.lstrip("#"); return tuple(round(int(c[i:i + 2], 16) * k) for i in (0, 2, 4))
    def fondo(c):
        im = Image.new("RGB", (W * 2, H * 2), oscuro(c, .62)); d = ImageDraw.Draw(im); cx, cy = W, H * 1.1
        for i in range(24):
            a = i * 2 * math.pi / 24; b = a + math.pi / 24
            d.polygon([(cx, cy), (cx + 3200 * math.cos(a), cy + 3200 * math.sin(a)), (cx + 3200 * math.cos(b), cy + 3200 * math.sin(b))], fill=oscuro(c, .72))
        return im.resize((W, H), Image.LANCZOS)
    def pega(im, L, x, y, w, r):
        p = Image.open(os.path.join(RAIZ, "img/libros", L["slug"], "portada.webp")).convert("RGBA"); p = p.resize((w, round(w * p.height / p.width)), Image.LANCZOS)
        s = Image.new("RGBA", (p.width + 80, p.height + 80), (0, 0, 0, 0)); s.paste((0, 0, 0, 150), (48, 52, p.width + 48, p.height + 52)); s = s.filter(ImageFilter.GaussianBlur(12)); s.paste(p, (40, 40))
        s = s.rotate(r, expand=True, resample=Image.BICUBIC); im.paste(s, (round(x - s.width / 2), round(y - s.height / 2)), s)
    os.makedirs(os.path.join(RAIZ, "img/og"), exist_ok=True)
    f = os.path.join(RAIZ, "img/og/libros.jpg")
    if todo or not os.path.exists(f):
        im = fondo("#1f5fd6"); d = ImageDraw.Draw(im)
        d.text((W / 2, 92), "LIBROS", font=fuente(130), fill="#fff", anchor="mm"); d.text((W / 2, 180), "para jugar, leer y regalar · tikitexto.com", font=fuente(34), fill="#ffd23a", anchor="mm")
        sel = [POR_ID[i] for i in ("gano", "mega", "cro", "fm", "cena", "ref", "nav")]
        for k in (0, 6, 1, 5, 2, 4, 3): pega(im, sel[k], W / 2 + (k - 3) * 158, 430 + abs(k - 3) * 9, 252 - abs(k - 3) * 14, -(k - 3) * 4)
        im.save(f, quality=86)
    for L in LIBROS:
        f = os.path.join(RAIZ, f"img/og/libro-{L['slug']}.jpg")
        if not todo and os.path.exists(f): continue
        im = fondo(L["c"]); d = ImageDraw.Draw(im); pega(im, L, 268, 315, 372, 4)
        t = 74
        def parte(txt, F, an):
            out, l = [], ""
            for p in txt.split():
                if d.textlength((l + " " + p).strip(), font=F) > an: out.append(l); l = p
                else: l = (l + " " + p).strip()
            return out + [l]
        while len(parte(L["titulo"], fuente(t), 600)) > 3: t -= 4
        ls = parte(L["titulo"], fuente(t), 600); gs = parte(L["gancho"], fuente(36), 600); y = 315 - (len(ls) * t * 1.05 + 26 + len(gs) * 44) / 2
        for x in ls: d.text((540, y), x, font=fuente(t), fill="#fff"); y += t * 1.05
        y += 26
        for x in gs: d.text((540, y), x, font=fuente(36), fill="#ffe08a"); y += 44
        im.save(f, quality=86)


if __name__ == "__main__":
    open(os.path.join(RAIZ, "libros_datos.js"), "w", encoding="utf-8").write(datos_js())
    try: og("--og" in sys.argv)
    except ImportError: pass
    for r, h in [(RUTA, pagina_indice())] + [(f"{RUTA}{L['slug']}/", pagina_libro(L)) for L in LIBROS]:
        p = os.path.join(RAIZ, r); os.makedirs(p, exist_ok=True)
        open(os.path.join(p, "index.html"), "w", encoding="utf-8").write(h)
    print("libros: índice y %d páginas (%d a la venta)" % (len(LIBROS), sum(bool(L["asin"]) for L in LIBROS)))
