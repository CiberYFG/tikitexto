#!/usr/bin/env python3
"""Sustituye 'unsafe-inline' de script-src por huellas sha256 de los scripts en línea de cada página.
Ejecutar SIEMPRE al final (tras seo.py) y después de editar cualquier <script> de una página:
    python3 tools/csp.py          # reescribe las metas CSP
    python3 tools/csp.py --check  # solo comprueba (código de salida 1 si algo no coincide)
Los scripts JSON-LD (type=application/ld+json) no se ejecutan y no necesitan huella."""
import base64, hashlib, os, re, sys
from html.parser import HTMLParser

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSP_RE = re.compile(r'(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(")')
SCRIPT_SRC_RE = re.compile(r"script-src [^;]*")
EXTRA = "https://static.cloudflareinsights.com https://www.googletagmanager.com"
# Google Tag Manager / Analytics (solo se cargan tras el consentimiento, ver cmp.js)
CONNECT_EXTRA = ["https://cloudflareinsights.com", "https://*.google-analytics.com", "https://*.analytics.google.com", "https://*.googletagmanager.com"]
IMG_EXTRA = ["https://*.google-analytics.com", "https://*.googletagmanager.com"]
CMP_VER = "202612150133"  # súbelo al cambiar cmp.js: Cloudflare hace que los navegadores guarden los .js 4 horas
CMP_TAG = '<script src="/cmp.js?v=' + CMP_VER + '" defer></script>'
CMP_RE = re.compile(r'<script src="/cmp\.js(?:\?v=[0-9]+)?" defer></script>')
GTM_ID = "GTM-WN89TQCM"
# Código de Google Tag Manager con Consent Mode: todo DENEGADO hasta que cmp.js reciba el consentimiento
GTM_TAG = ("<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}"
           "gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});"
           "dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});</script>\n"
           '<script async src="https://www.googletagmanager.com/gtm.js?id=' + GTM_ID + '"></script>')

def completar(csp):
    """Asegura que connect-src e img-src permiten los dominios de medición (añade la directiva si falta)."""
    for nombre, extra, base in (("connect-src", CONNECT_EXTRA, "'self'"), ("img-src", IMG_EXTRA, "'self' data:")):
        m = re.search(nombre + r" ([^;]*)", csp)
        if m:
            vals = m.group(1).split()
            for e in extra:
                if e not in vals: vals.append(e)
            csp = csp[:m.start()] + nombre + " " + " ".join(vals) + csp[m.end():]
        else:
            csp = csp.rstrip().rstrip(";") + "; " + nombre + " " + base + " " + " ".join(extra)
    return csp

class _P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.cur = None; self.buf = []; self.scripts = []
    def handle_starttag(self, tag, attrs):
        if tag == "script":
            a = dict(attrs)
            ejecutable = "src" not in a and (a.get("type") or "text/javascript").lower() in ("text/javascript", "module", "application/javascript")
            self.cur = ejecutable; self.buf = []
    def handle_data(self, d):
        if self.cur: self.buf.append(d)
    def handle_endtag(self, tag):
        if tag == "script":
            if self.cur: self.scripts.append("".join(self.buf))
            self.cur = None

def huellas(html):
    p = _P(); p.feed(html); p.close()
    return ["'sha256-" + base64.b64encode(hashlib.sha256(s.encode("utf-8")).digest()).decode() + "'" for s in p.scripts]

def directiva(html):
    return "script-src 'self' " + " ".join(sorted(set(huellas(html)))) + (" " if huellas(html) else "") + EXTRA

# Páginas finas (traducciones cortas): fuera del índice de buscadores hasta que tengan contenido propio
NOINDEX = {"pt/index.html", "fr/index.html", "it/index.html", "de/index.html",
           "pt/curiosidades/index.html", "fr/curiosidades/index.html", "it/curiosidades/index.html", "de/curiosidades/index.html",
           "de/fussballer-raten/index.html", "de/fussballverein-raten/index.html", "de/nationalmannschaft-raten/index.html",
           "de/trainer-raten/index.html", "de/stadion-raten/index.html"}

def procesar(ruta, solo_comprobar=False):
    s = open(ruta, encoding="utf-8").read()
    m = CSP_RE.search(s)
    if not m: return None
    fin = s.index(">", m.start()) + 1
    s1 = s
    if "gtm.js?id=" not in s1:                    # código de Google (consentimiento denegado por defecto)
        s1 = s1[:fin] + "\n" + GTM_TAG + s1[fin:]
    m = CSP_RE.search(s1)
    nuevo = completar(SCRIPT_SRC_RE.sub(directiva(s1), m.group(2), count=1))
    res = s1[:m.start(2)] + nuevo + s1[m.end(2):]
    if CMP_RE.search(res): res = CMP_RE.sub(CMP_TAG, res)   # versión nueva del aviso (salta la caché del navegador)
    elif "</body>" in res:                                   # aviso de cookies/medición en todas las páginas
        res = res.replace("</body>", CMP_TAG + "\n</body>", 1)
    if os.path.relpath(ruta, RAIZ).replace(os.sep, "/") in NOINDEX:
        res = re.sub(r'(<meta name="robots" content=")[^"]*(")', r'\1noindex, follow\2', res, count=1)
    if res == s: return True
    if solo_comprobar: return False
    open(ruta, "w", encoding="utf-8").write(res)
    return True

def paginas():
    for d, ds, fs in os.walk(RAIZ):
        ds[:] = [x for x in ds if x not in (".git", "node_modules", "tests")]
        for f in fs:
            if f.endswith(".html"): yield os.path.join(d, f)

if __name__ == "__main__":
    chk = "--check" in sys.argv
    mal = [p for p in paginas() if procesar(p, chk) is False]
    if chk:
        print(("FALLAN: " + ", ".join(mal)) if mal else "CSP al día"); sys.exit(1 if mal else 0)
    sm = os.path.join(RAIZ, "sitemap.xml")
    if os.path.exists(sm):
        x = open(sm, encoding="utf-8").read()
        for r in NOINDEX:
            u = "https://tikitexto.com/" + r.replace("index.html", "")
            x = re.sub(r"  <url><loc>" + re.escape(u) + r"</loc>.*?</url>\n", "", x)
        open(sm, "w", encoding="utf-8").write(x)
    print("CSP actualizada en", sum(1 for _ in paginas()), "páginas")
