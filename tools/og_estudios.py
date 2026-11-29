#!/usr/bin/env python3
"""Imágenes para compartir (og:image 1200x630) de los estudios de ligas y la Copa del Rey, dibujadas con datos calculados
(sin escudos ni fotos). Requiere Playwright (Chromium). Salida: img/og/<slug>.png (es y en). Ejecutar tras curiosidades_ligas.py
cuando cambien los datos; curiosidades_ligas.py usa la imagen si existe."""
import os, sys, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import curiosidades_ligas as G, ligas_palmares as P
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(RAIZ, "img", "og"); os.makedirs(OUT, exist_ok=True)
from curiosidades import Idioma

def tarjeta(titulo, sub, filas, col):
    mx = max(v for _, v in filas)
    barras = "".join(f'<div class="f"><span class="n">{html.escape(n)}</span><span class="b" style="width:{560 * v / mx:.0f}px;background:{col}"></span><b>{v}</b></div>' for n, v in filas)
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
body{{margin:0;width:1200px;height:630px;background:#0b1430;color:#fff;font-family:Inter,Arial,sans-serif;position:relative;overflow:hidden}}
.g{{position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.04) 0 1px,transparent 1px 60px),repeating-linear-gradient(0deg,rgba(255,255,255,.04) 0 1px,transparent 1px 60px)}}
.c{{position:absolute;left:64px;top:56px;right:64px}}
.k{{font:700 22px monospace;letter-spacing:.18em;color:{col};text-transform:uppercase}}
h1{{font:800 54px/1.08 Inter,Arial,sans-serif;margin:14px 0 10px;max-width:1060px}}
p{{font:500 26px/1.3 Inter,Arial,sans-serif;color:#c9d4f5;margin:0 0 26px;max-width:1060px}}
.f{{display:flex;align-items:center;gap:16px;margin:9px 0;font:600 24px Inter,Arial,sans-serif}}
.n{{width:300px;text-align:right;color:#e6ebff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.b{{height:30px;border-radius:6px;display:inline-block}}
.m{{position:absolute;right:64px;bottom:40px;font:800 30px Inter,Arial,sans-serif;letter-spacing:.04em}}.m i{{font-style:normal;color:{col}}}
</style></head><body><div class="g"></div><div class="c"><div class="k">{'Estudio propio · datos verificados' if 'Estadísticas' in titulo or '¿' in titulo else 'Our own study · verified data'}</div>
<h1>{html.escape(titulo)}</h1><p>{html.escape(sub)}</p>{barras}</div><div class="m">TIKI<i>TEXTO</i></div></body></html>"""

def trabajos():
    for lg in ("es", "en"):
        L = Idioma(lg); i = 0 if lg == "es" else 1
        for k in G.ORDEN:
            p = G.LIGAS[k]; r = G.calc(k); top = r["tit"][:5]
            sub = (f"{r['n']} temporadas · {r['distintos']} campeones distintos · racha récord: {len(r['racha_max'])} seguidos" if lg == "es" else
                   f"{r['n']} seasons · {r['distintos']} different champions · record run: {len(r['racha_max'])} in a row")
            yield p[lg], tarjeta(p["t"][i].split(":")[0], sub, [(G.cl(L, c), v) for c, v in top], p["col"])
        c = G.COPA; t = G.cuenta(P.CDR)[:5]
        yield c[lg], tarjeta(c["t"][i].split(":")[0], ("122 ediciones · 16 campeones distintos · la competición más antigua de España" if lg == "es" else "122 editions · 16 different winners · Spain's oldest competition"), [(G.cl(L, x), v) for x, v in t], c["col"])
        R = G.calc_comp(); cp = G.COMP
        filas = [({"ENG": "Premier", "ESP": "LaLiga", "ITA": "Serie A", "ALE": "Bundesliga", "FRA": "Ligue 1"}[k], R[k]["dist93"]) for k in sorted(G.ORDEN, key=lambda k: -R[k]["dist93"])]
        yield cp[lg], tarjeta(cp["t"][i].split("?")[0] + "?", ("Campeones distintos desde 1992-93 en cada liga" if lg == "es" else "Different champions since 1992–93 in each league"), filas, "#22c55e")

if __name__ == "__main__":
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        br = pw.chromium.launch(); pg = br.new_page(viewport={"width": 1200, "height": 630})
        n = 0
        for slug, doc in trabajos():
            pg.set_content(doc); pg.wait_for_timeout(50)
            pg.screenshot(path=os.path.join(OUT, slug + ".png")); n += 1
        br.close()
    print(n, "imágenes en img/og/")
