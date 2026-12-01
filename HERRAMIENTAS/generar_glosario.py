#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Genera PÁGINA/data/glosario.js, los datos de la sección Glosario.

Los términos y definiciones salen del artículo 2° del Título I de las Normas CNV («Términos definidos»), tal como
está en PÁGINA/data/normativa.js. Cada vez que se incorpora una resolución que toca ese artículo hay que regenerarlo
(ver DOCUMENTACION/ACTUALIZACION_NORMAS.md):

    python -X utf8 HERRAMIENTAS/generar_glosario.py

No instala nada: usa solo la biblioteca estándar. El archivo generado NO se edita a mano.
El verificador (verificar_sitio.py) compara la huella del artículo con la guardada y avisa si el glosario quedó viejo.
"""
import hashlib
import json
import os
import re
import sys
import unicodedata

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NORMATIVA = os.path.join(RAIZ, "PÁGINA", "data", "normativa.js")
SALIDA = os.path.join(RAIZ, "PÁGINA", "data", "glosario.js")

VERBOS = r"(?:significa(?:n)?|tiene(?:n)?|es|son|se\s+entiende(?:n)?|se\s+refiere|designa|comprende|incluye|refiere)"
# «Término» [o/u/y «Alias»]... [: ,] verbo
ENTRADA = re.compile(r"“([^“”]{1,90})”((?:\s*(?:o|u|y|,)\s*“[^“”]{1,90}”)*)\s*[,:]?\s*(" + VERBOS + r")\b")

# Errores de espaciado heredados del texto fuente (conversión del PDF) que se corrigen al generar. Lista explícita y chica:
CORRECCIONES = {
    " asu participación": " a su participación",
    " ocompra ": " o compra ",
}


def cargar_normativa():
    t = open(NORMATIVA, encoding="utf-8").read()
    meta = json.loads(re.search(r"window\.NORMATIVA_META=(\{.*?\});\s*\n", t, re.S).group(1))
    data = json.loads(re.search(r"window\.NORMATIVA=(\[.*\]);?\s*$", t, re.S).group(1))
    return meta, data


def articulo_definiciones(data):
    """Devuelve (texto, ruta, titulo, capitulo, seccion, articulo) del artículo «Términos definidos» del Título I."""
    for i, t in enumerate(data):
        if t.get("kind") == "title" and str(t.get("num")) == "I":
            for j, c in enumerate(t.get("children") or []):
                for k, s in enumerate(c.get("children") or []):
                    if "TÉRMINOS DEFINIDOS" in (s.get("name") or "").upper():
                        a = (s.get("children") or [None])[0]
                        if a and a.get("kind") == "article":
                            return a.get("text") or "", "%d.%d.%d.0" % (i, j, k), t, c, s, a
    raise SystemExit("No se encontró el artículo «Términos definidos» del Título I en normativa.js")


def huella(texto):
    return hashlib.sha1(texto.encode("utf-8")).hexdigest()[:16]


def quitar_acentos(s):
    return "".join(ch for ch in unicodedata.normalize("NFD", s) if unicodedata.category(ch) != "Mn")


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", quitar_acentos(s).lower()).strip("-") or "termino"


def mayus1(s):
    s = s.strip()
    return s[:1].upper() + s[1:] if s else s


def limpiar(d):
    for malo, bueno in CORRECCIONES.items():
        d = d.replace(malo, bueno)
    d = d.strip()
    # comilla de apertura sin cierre (error del texto fuente): se quita
    if d.startswith("“") and d.count("“") > d.count("”"):
        d = d[1:].lstrip()
    # comilla de cierre sobrante al final (error del texto fuente): se quita
    if d.endswith("”.") and d.count("”") > d.count("“"):
        d = d[:-2] + "."
    return d


def parsear(texto):
    lineas = [l for l in texto.split("\n") if l.strip()][1:]   # el primer renglón es el encabezado «A los fines de…»
    entradas = []
    for l in lineas:
        inicios = [m.start() for m in ENTRADA.finditer(l)
                   if m.start() == 0 or re.search(r"[\.;:]\s*$", l[:m.start()])]
        if not inicios:
            if entradas:
                entradas[-1]["cont"].append(l.strip())     # continuación: listas numeradas, etc.
            continue
        if inicios[0] > 0 and entradas:
            entradas[-1]["cont"].append(l[:inicios[0]].strip())
        inicios.append(len(l))
        for a, b in zip(inicios, inicios[1:]):
            seg = l[a:b].strip()
            m = ENTRADA.match(seg)
            verbo = m.group(3).lower()
            cuerpo = seg[m.end():].strip().lstrip(":,").strip()
            entradas.append({
                "t": m.group(1).strip(),
                "a": [x.strip() for x in re.findall(r"“([^“”]+)”", m.group(2))],
                "verbo": verbo,
                "cuerpo": cuerpo,
                "cont": [],
            })
    out, usados = [], {}
    for e in entradas:
        base = e["cuerpo"] if re.match(r"significan?$", e["verbo"]) else (e["verbo"] + " " + e["cuerpo"])
        partes = [limpiar(mayus1(base))] + [limpiar(c) for c in e["cont"] if c]
        letra = quitar_acentos(e["t"])[:1].upper()
        sid = slug(e["t"])
        if sid in usados:
            # el texto fuente define dos veces el mismo término (p. ej. IOSCO): se unen en una sola entrada
            previo = usados[sid]
            previo["d"] += "\n" + "\n".join(partes)
            previo["a"] += [x for x in e["a"] if x not in previo["a"]]
            continue
        nuevo = {"id": sid, "t": e["t"], "a": e["a"], "d": "\n".join(partes), "l": letra if letra.isalpha() else "#"}
        usados[sid] = nuevo
        out.append(nuevo)
    out.sort(key=lambda x: quitar_acentos(x["t"]).lower())
    return out


def main():
    meta, data = cargar_normativa()
    texto, ruta, t, c, s, a = articulo_definiciones(data)
    terminos = parsear(texto)
    glos_meta = {
        "fuente": "Normas CNV (N.T. 2013 y mod.), Título %s, Capítulo %s, Sección %s, art. %s°" % (t["num"], c["num"], s["num"], a.get("n", a.get("num"))),
        "ruta": ruta,
        "huella": huella(texto),
        "vigente": meta.get("fecha", ""),
        "total": len(terminos),
    }
    with open(SALIDA, "w", encoding="utf-8", newline="\n") as f:
        f.write("/* Generado por HERRAMIENTAS/generar_glosario.py a partir de data/normativa.js (art. 2° del Título I). No editar a mano. */\n")
        f.write("window.GLOSARIO_META=" + json.dumps(glos_meta, ensure_ascii=False, separators=(",", ":")) + ";\n")
        f.write("window.GLOSARIO=" + json.dumps(terminos, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("%d términos -> %s (%d KB) · huella %s" % (len(terminos), os.path.relpath(SALIDA, RAIZ), os.path.getsize(SALIDA) // 1024, glos_meta["huella"]))
    return terminos


if __name__ == "__main__":
    main()
