#!/usr/bin/env python3
"""LIBROS DE TIKI (16-dic-2026, solo español): página libros/ para dar a conocer los libros de TIKITEXTO en papel.
Cada libro: portada en 3D, descripción propia, botón a su ficha de Amazon.es (ASIN de KDP) y «Hojear» (12 páginas reales).
Juegos con páginas de los libros (libros.js + libros.css): verdadero o falso (Fútbol mundial), colorear (Navidad y Mega libro),
laberintos (Mega libro) y «¿Qué libro es para ti?». Imágenes en img/libros/ (sacadas de los PDF de los libros; ver img/libros/LEEME.md).
Orden: va en tools/regenerar.sh (antes de seo.py, que la añade al sitemap; luego csp.py)."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import curiosidades as C
from curiosidades import e, DOM, CSP, RAIZ
import menu_sitio as M
import fecha_sitio as _FS

RUTA = "libros/"
AMZ = "https://www.amazon.es/dp/"

LIBROS = [
    dict(id="fm", slug="futbol-mundial", asin="B0HVKKFQ4T", color="#1f5fd6", color2="#ffd23a",
         titulo="TIKITEXTO: Fútbol mundial", sub="Curiosidades, récords y pasatiempos",
         kicker="De 8 a 99 años · 72 páginas a color", paginas=72,
         texto=["El fútbol de todo el mundo contado por Tiki en seis secciones: cómo nació el fútbol, los Mundiales, la Champions, las leyendas y el Balón de Oro, los récords increíbles y las grandes selecciones.",
                "Cada sección mezcla «¿Sabías que…?», verdadero o falso, sopas de letras, adivina en 6 pistas y test rápidos. Vas sumando puntos en un marcador y al final te espera un diploma de experto, con todas las soluciones."],
         chips=["+100 curiosidades y preguntas", "6 sopas de letras", "Con soluciones", "Diploma final"],
         juego="vf", juego_t="Juega al verdadero o falso"),
    dict(id="nav", slug="navidad-futbolera", asin="B0HVDV7D72", color="#c8102e", color2="#1e9e4a",
         titulo="La Navidad Futbolera de Tiki", sub="Cuento, retos, juegos en familia, manualidades y mucho más",
         kicker="Para toda la familia · 72 páginas a color", paginas=72,
         texto=["Un libro para regalar y disfrutar en casa: el cuento «La Nochebuena en que Tiki salvó el partido» en siete capítulos, un calendario de 14 días de retos con preguntas del día y historias reales de fútbol y Navidad.",
                "Trae un concurso de padres contra hijos, mímica futbolera, adornos, postales y vales regalo para recortar, dibujos para colorear, laberinto, diferencias, adivinanzas y chistes. Para futboleros de todas las edades."],
         chips=["Cuento en 7 capítulos", "14 días de retos", "Juegos en familia", "Recortables"],
         juego="colorear", juego_t="Colorea a Tiki en Navidad"),
    dict(id="mega", slug="mega-libro", asin="B0HVLZLMZ5", color="#0b1f5c", color2="#ffcf2e",
         titulo="Mega libro de actividades de fútbol", sub="Más de 100 actividades con soluciones",
         kicker="Desde 6 años · 110 páginas", paginas=110,
         texto=["Más de 100 actividades de fútbol para entrenar la lógica, la atención y la creatividad jugando: dibujos para colorear y colorear por números, une los puntos, 12 laberintos, sopas de letras, crucigramas, diferencias y sudokus.",
                "También tiene pixel art, sombras, completa la otra mitad y juegos de papel para dos, como tres en raya, puntos y cajas o penaltis secretos. La portada es a color y el interior en blanco y negro, listo para pintar. Incluye todas las soluciones."],
         chips=["+100 actividades", "12 laberintos", "Juegos para dos", "Con soluciones"],
         juego="laberinto", juego_t="Resuelve un laberinto"),
]

FAQ = [
    ("¿Dónde se compran los libros de Tiki?", "En Amazon. Cada botón «Ver en Amazon» lleva a la ficha del libro en Amazon.es, donde aparecen el precio, el envío y las opiniones. TIKITEXTO no vende los libros directamente."),
    ("¿Para qué edades son?", "«Fútbol mundial» está pensado para lectores de 8 a 99 años; «La Navidad Futbolera de Tiki», para toda la familia, y el «Mega libro de actividades de fútbol», a partir de 6 años."),
    ("¿Son a color?", "«Fútbol mundial» y «La Navidad Futbolera de Tiki» son a color por dentro. El «Mega libro» tiene la portada a color y el interior en blanco y negro, porque muchas de sus páginas son para colorear."),
    ("¿Traen las soluciones?", "Sí. Los tres libros incluyen al final las soluciones de sus sopas de letras, laberintos, preguntas y demás pasatiempos."),
    ("¿Qué tienen que ver con la web?", "Son TIKITEXTO en papel: los mismos juegos de la web (sopas de letras, verdadero o falso, adivina en 6 pistas…) con Tiki como guía, y al final invitan a seguir jugando en tikitexto.com."),
    ("¿Los juegos de esta página son del libro?", "Sí: el verdadero o falso usa preguntas de «Fútbol mundial», los dibujos para colorear salen de «La Navidad Futbolera de Tiki» y del «Mega libro», y los laberintos son del «Mega libro». En los libros hay muchos más."),
    ("¿Y si no vivo en España?", "Los libros también están en otras tiendas de Amazon, como Amazon.com. Basta con buscar «TIKITEXTO» en tu Amazon."),
]

TITLE = "Libros de fútbol de Tiki para niños y familias | TIKITEXTO"
DESC = "Los libros de TIKITEXTO en papel: curiosidades del fútbol, una Navidad futbolera y más de 100 actividades. Hojéalos, juega con sus páginas y cómpralos en Amazon."


def libro3d(L, cls=""):
    img = f"/img/libros/{L['slug']}/portada.webp"
    return (f'<div class="lb-3d {cls}" style="--c1:{L["color"]};--c2:{L["color2"]}" aria-hidden="true"><div class="lb-3d__in">'
            f'<img class="lb-3d__tapa" src="{img}" alt="" width="360" height="466" loading="lazy" decoding="async">'
            f'<span class="lb-3d__lomo"></span><span class="lb-3d__hojas"></span><span class="lb-3d__trasera"></span></div></div>')


def ficha(L, k):
    amz = AMZ + L["asin"]
    chips = "".join(f"<li>{e(c)}</li>" for c in L["chips"])
    parr = "".join(f"<p>{e(p)}</p>" for p in L["texto"])
    return f"""<article class="lb-ficha {'lb-ficha--inv' if k % 2 else ''}" id="libro-{L['id']}" style="--c1:{L['color']};--c2:{L['color2']}">
<div class="lb-ficha__vis"><button type="button" class="lb-ficha__tapa" data-hojear="{L['id']}" aria-label="Hojear {e(L['titulo'])}">{libro3d(L, 'lb-3d--grande')}<span class="lb-ficha__lupa">📖 Hojear</span></button></div>
<div class="lb-ficha__txt">
<p class="lb-kicker">{e(L['kicker'])}</p>
<h2>{e(L['titulo'])}</h2>
<p class="lb-sub">{e(L['sub'])}</p>
{parr}
<ul class="lb-chips">{chips}</ul>
<div class="lb-acciones">
<a class="lb-btn lb-btn--amz" href="{amz}" target="_blank" rel="noopener" data-amz="{L['id']}">Ver en Amazon <span aria-hidden="true">↗</span></a>
<button type="button" class="lb-btn lb-btn--sec" data-hojear="{L['id']}">📖 Hojear 12 páginas</button>
<a class="lb-btn lb-btn--ter" href="#jugar" data-ir-juego="{L['juego']}">🎮 {e(L['juego_t'])}</a>
</div>
</div>
</article>
"""


def pagina():
    Lg = C.Idioma("es")
    fichas = "".join(ficha(L, k) for k, L in enumerate(LIBROS))
    estante = "".join(f'<a class="lb-estante__libro" href="#libro-{L["id"]}" aria-label="{e(L["titulo"])}">{libro3d(L)}</a>' for L in LIBROS)
    faq = C.faq(Lg, [(p, p, r, r) for p, r in FAQ])
    ld = {"@context": "https://schema.org", "@type": "ItemList", "name": "Los libros de Tiki", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "item": {"@type": "Book", "name": L["titulo"] + ": " + L["sub"],
         "author": {"@type": "Organization", "name": "TIKITEXTO", "url": DOM}, "bookFormat": "https://schema.org/Paperback", "inLanguage": "es",
         "numberOfPages": L["paginas"], "image": DOM + "img/libros/" + L["slug"] + "/portada.webp", "url": AMZ + L["asin"]}} for i, L in enumerate(LIBROS)]}
    nav = M.nav("es", "/", "lib", "menu-pag")
    return f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
{CSP}<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="google-adsense-account" content="ca-pub-3562310629171137">
<meta name="theme-color" content="#0a2a7a">
<title>{e(TITLE)}</title>
<meta name="description" content="{e(DESC)}">
<link rel="canonical" href="{DOM}{RUTA}">
<link rel="alternate" hreflang="es" href="{DOM}{RUTA}">
<link rel="alternate" hreflang="x-default" href="{DOM}{RUTA}">
<meta property="og:title" content="{e(TITLE)}">
<meta property="og:description" content="{e(DESC)}">
<meta property="og:type" content="website">
<meta property="og:url" content="{DOM}{RUTA}">
<meta property="og:image" content="{DOM}img/og/libros-de-tiki.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="48x48" href="/icons/favicon-48.png">
<link rel="preload" as="image" href="/img/libros/futbol-mundial/portada.webp">
<style>{M.CSS}</style>
<link rel="stylesheet" href="/libros.css">
</head>
<body class="lb-page">
{M.saltar("es")}
<header class="lb-top"><a class="lb-marca" href="/">TIKI<i>TEXTO</i></a><a class="lb-top__jugar" href="/#juegos">⚽ Jugar</a></header>
{nav}
<main id="contenido">
<section class="lb-hero">
<div class="lb-rayos" aria-hidden="true"></div>
<div class="lb-hero__txt">
<p class="lb-hero__kick">📚 TIKITEXTO en papel</p>
<h1>Los libros de Tiki</h1>
<p class="lb-hero__sub">Curiosidades, retos y más de 100 actividades de fútbol para leer, jugar y regalar. Hojéalos aquí, prueba sus juegos y llévatelos en Amazon.</p>
<div class="lb-hero__btns"><a class="lb-btn lb-btn--amz" href="#libros">Ver los 3 libros</a><a class="lb-btn lb-btn--luz" href="#jugar">🎮 Jugar con sus páginas</a></div>
<ul class="lb-sellos"><li>📦 Envío de Amazon</li><li>📖 Tapa blanda</li><li>✅ Con soluciones</li></ul>
</div>
<div class="lb-estante">{estante}<div class="lb-tiki"><img src="/img/libros/tiki.webp" alt="Tiki, la mascota de TIKITEXTO" width="120" height="120"><span>¡Pruébalos antes de comprarlos!</span></div></div>
</section>

<section class="lb-libros" id="libros" aria-label="Los libros">
{fichas}</section>

<section class="lb-jugar" id="jugar" aria-labelledby="jugarTit">
<p class="lb-kicker">Páginas reales de los libros</p>
<h2 id="jugarTit">Juega con los libros</h2>
<p class="lb-intro">Tres muestras de lo que hay dentro. Aquí las puedes jugar en la pantalla; en el libro te esperan muchas más.</p>
<div class="lb-tabs" role="tablist" aria-label="Juegos de los libros">
<button type="button" role="tab" class="lb-tab" data-tab="vf" aria-selected="true">✅ Verdadero o falso</button>
<button type="button" role="tab" class="lb-tab" data-tab="colorear" aria-selected="false">🎨 Colorea</button>
<button type="button" role="tab" class="lb-tab" data-tab="laberinto" aria-selected="false">🌀 Laberintos</button>
</div>
<div class="lb-panel" data-panel="vf" role="tabpanel"><div class="lb-app" id="appVF"><p class="lb-carga">Cargando…</p></div></div>
<div class="lb-panel" data-panel="colorear" role="tabpanel" hidden><div class="lb-app" id="appColor"><p class="lb-carga">Cargando…</p></div></div>
<div class="lb-panel" data-panel="laberinto" role="tabpanel" hidden><div class="lb-app" id="appLab"><p class="lb-carga">Cargando…</p></div></div>
</section>

<section class="lb-test" id="test" aria-labelledby="testTit">
<h2 id="testTit">¿Qué libro es para ti?</h2>
<p class="lb-intro">Tres preguntas rápidas y Tiki te dice cuál te va mejor (o cuál regalar).</p>
<div class="lb-app" id="appTest"><p class="lb-carga">Cargando…</p></div>
</section>

<section class="lb-texto">
<h2>Por qué hicimos los libros</h2>
<p>TIKITEXTO empezó como una web de juegos y curiosidades de fútbol. Los libros llevan esa misma idea al papel: datos contrastados con fuentes oficiales, preguntas para retar a la familia y pasatiempos que se pueden hacer en el sofá, en un viaje o en Navidad. Tiki, la mascota de la web, acompaña cada página con pistas y chistes.</p>
<p>Los tres son de tapa blanda, se imprimen bajo pedido y los envía Amazon. En la ficha de cada libro puedes ver el precio actualizado, el plazo de entrega y las opiniones de otros lectores.</p>
{faq}
</section>
</main>
<footer class="lb-pie">
<p>Los libros se venden en Amazon. Los enlaces de esta página llevan a sus fichas en Amazon.es; TIKITEXTO no recibe datos de tu compra.</p>
<p>{e(_FS.texto("es"))}</p>
<p><a href="/sobre-tikitexto.html">Sobre TIKITEXTO</a> · <a href="/aviso-legal.html">Aviso legal</a> · <a href="/privacidad.html">Privacidad</a> · <a href="/cookies.html">Cookies</a> · <a href="/contacto.html">Contacto</a></p>
</footer>
<div class="lb-visor" id="visor" role="dialog" aria-modal="true" aria-label="Hojear el libro" hidden></div>
<script src="/libros.js" defer></script>
</body>
</html>
"""


def og():
    """Imagen para compartir (1200×630): las tres portadas sobre fondo azul con rayos."""
    try:
        from PIL import Image, ImageDraw
    except ImportError:
        return
    import math
    W, H = 1200, 630
    im = Image.new("RGB", (W, H), "#0a2a7a"); d = ImageDraw.Draw(im)
    cx, cy = W / 2, H * 0.55
    for i in range(24):
        a0 = i * 2 * math.pi / 24; a1 = a0 + math.pi / 24
        d.polygon([(cx, cy), (cx + 1600 * math.cos(a0), cy + 1600 * math.sin(a0)), (cx + 1600 * math.cos(a1), cy + 1600 * math.sin(a1))], fill="#123a9c")
    pos = [(120, 95, -6), (440, 60, 0), (760, 95, 6)]
    for L, (x, y, r) in zip(LIBROS, pos):
        p = Image.open(os.path.join(RAIZ, "img/libros", L["slug"], "portada.webp")).convert("RGB")
        p = p.resize((320, round(320 * p.size[1] / p.size[0])), Image.LANCZOS)
        sh = Image.new("RGBA", (p.size[0] + 40, p.size[1] + 40), (0, 0, 0, 0))
        ImageDraw.Draw(sh).rectangle((24, 24, p.size[0] + 24, p.size[1] + 24), fill=(0, 0, 0, 110))
        pr = p.convert("RGBA").rotate(r, expand=True, resample=Image.BICUBIC)
        shr = sh.rotate(r, expand=True, resample=Image.BICUBIC)
        im.paste(shr, (x - 10, y - 4), shr); im.paste(pr, (x, y), pr)
    os.makedirs(os.path.join(RAIZ, "img/og"), exist_ok=True)
    im.save(os.path.join(RAIZ, "img/og/libros-de-tiki.jpg"), quality=88)


if __name__ == "__main__":
    p = os.path.join(RAIZ, RUTA); os.makedirs(p, exist_ok=True)
    open(os.path.join(p, "index.html"), "w", encoding="utf-8").write(pagina())
    if not os.path.exists(os.path.join(RAIZ, "img/og/libros-de-tiki.jpg")): og()
    print("libros: libros/index.html (%d libros)" % len(LIBROS))
