#!/usr/bin/env python3
"""Exporta las fichas de datos (tools/fichas_datos.py) a /fichas_datos.js (window.TK_FICHAS), que leen los juegos
«Duelo de datos» (duelo.js) y «Trivia» (trivia.js). Ejecutar tras cambiar fichas_datos.py (ya está en regenerar.sh)."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fichas_datos as FD

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

if __name__ == "__main__":
    d = FD.construir(); d["fecha"] = list(FD.FECHA)
    open(os.path.join(RAIZ, "fichas_datos.js"), "w", encoding="utf-8").write("window.TK_FICHAS=" + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("fichas_datos.js:", {m: len(v["items"]) for m, v in d.items() if isinstance(v, dict)})
