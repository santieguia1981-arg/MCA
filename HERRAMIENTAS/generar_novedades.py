#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Genera PÁGINA/data/novedades.js, la lista de resoluciones generales (RG) de la CNV que alimenta el panel
«Novedades normativas» de la página Normas CNV T.O.

Lee la cabecera (entre los dos «---») de cada archivo de FUENTES/resoluciones-cnv/RGCRGN####-26.md.
Se ejecuta cada vez que se incorpora una RG nueva (ver DOCUMENTACION/ACTUALIZACION_NORMAS.md):

    python -X utf8 HERRAMIENTAS/generar_novedades.py

No instala nada: usa solo la biblioteca estándar. El archivo generado NO se edita a mano.
"""
import glob
import json
import os
import re
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENTRADA = os.path.join(RAIZ, "FUENTES", "resoluciones-cnv", "RGCRGN*.md")
SALIDA = os.path.join(RAIZ, "PÁGINA", "data", "novedades.js")

# Siglas que deben conservarse en mayúsculas al pasar los títulos de MAYÚSCULAS a oración
SIGLAS = {
    "CNV": "CNV", "FCI": "FCI", "FCIA": "FCIA", "FCICC": "FCICC", "ETF": "ETF", "PIC": "PIC", "FAL": "FAL",
    "UIF": "UIF", "ON": "ON", "RG": "RG", "PYME": "PyME", "PYMES": "PyMEs", "IVA": "IVA", "CVSA": "CVSA",
    "MAE": "MAE", "BYMA": "BYMA", "ALYC": "ALyC", "ALYCS": "ALyCs", "ROS": "ROS", "PEP": "PEP", "PEPS": "PEPs",
    "PLAFT": "PLAFT", "OPA": "OPA", "CER": "CER", "UVA": "UVA", "DUVA": "DUVA", "BCRA": "BCRA", "AIF": "AIF",
    "SGR": "SGR", "CPD": "CPD", "NIIF": "NIIF", "PSAV": "PSAV", "ESG": "ESG", "ASG": "ASG", "OIC": "OIC",
    "FF": "FF", "GPLD": "GPLD", "CEDEAR": "CEDEAR", "CEVA": "CEVA", "UADE": "UADE",
}
# Nombres propios que no deben quedar en minúscula
PROPIOS = ["Ministerio de Economía", "Comisión Nacional de Valores", "Caja de Valores", "Banco Central",
           "Argentina", "Boletín Oficial", "Universidad Argentina de la Empresa"]
RANGOS = {"título", "titulo", "títulos", "titulos", "capítulo", "capitulo", "capítulos", "capitulos",
          "sección", "seccion", "secciones", "anexo", "anexos", "cap", "tit"}


def a_oracion(texto):
    """«MODIFICACIÓN DEL CAPÍTULO III DEL TÍTULO XIV» -> «Modificación del capítulo III del título XIV»."""
    texto = " ".join(texto.split())
    if not texto:
        return texto
    partes = re.split(r"(\W+)", texto)
    salida, en_rango = [], False   # en_rango: venimos de «título», «capítulo»…, donde los números romanos van en mayúscula
    for p in partes:
        if not p or re.fullmatch(r"\W+", p):
            salida.append(p)
            continue
        bajo = p.lower()
        if bajo.upper() in SIGLAS:
            nuevo, en_rango = SIGLAS[bajo.upper()], False
        elif en_rango and re.fullmatch(r"[ivxlc]+", bajo):
            nuevo = bajo.upper()                    # «capítulos III y IV»: se mantiene la enumeración
        elif en_rango and bajo in ("y", "e", "o"):
            nuevo = bajo
        else:
            nuevo, en_rango = bajo, bajo in RANGOS
        salida.append(nuevo)
    r = "".join(salida)
    r = re.sub(r"\bn°", "N°", r)
    r = re.sub(r"\bn\.t\.", "N.T.", r)
    r = re.sub(r"\bt\.o\.", "T.O.", r)
    for propio in PROPIOS:
        r = re.sub(re.escape(propio), propio, r, flags=re.I)
    return r[0].upper() + r[1:]


def cabecera(ruta):
    t = open(ruta, encoding="utf-8-sig").read()  # utf-8-sig: algunos archivos empiezan con una marca BOM
    m = re.match(r"---\s*\n(.*?)\n---", t, re.S)
    if not m:
        raise ValueError("sin cabecera: " + ruta)
    campos = {}
    for linea in m.group(1).splitlines():
        k, _, v = linea.partition(":")
        campos[k.strip()] = v.strip()
    return campos


def main():
    items = []
    for ruta in sorted(glob.glob(ENTRADA)):
        c = cabecera(ruta)
        m = re.match(r"(RGCRGN(\d+)-(\d\d))", c.get("numero", ""))
        if not m:
            print("AVISO: sin número válido en", os.path.basename(ruta), file=sys.stderr)
            continue
        modifica = re.sub(r"^Normas CNV \(N\.T\. 2013 y mod\.\)\s*[–-]\s*", "", c.get("modifica", ""))
        items.append({
            "id": m.group(1),
            "numero": int(m.group(2)),
            "anio": 2000 + int(m.group(3)),
            "fecha": c.get("fecha", ""),
            "tema": c.get("seccion", ""),
            "resumen": a_oracion(c.get("descripcion", "")),
            "modifica": modifica,
            "pdf": c.get("fuente_pdf", ""),
            "infoleg": c.get("fuente_infoleg", ""),
        })
    items.sort(key=lambda x: (x["fecha"], x["numero"]), reverse=True)
    cuerpo = json.dumps(items, ensure_ascii=False, separators=(",", ":"))
    with open(SALIDA, "w", encoding="utf-8", newline="\n") as f:
        f.write("/* Generado por HERRAMIENTAS/generar_novedades.py a partir de FUENTES/resoluciones-cnv/. No editar a mano. */\n")
        f.write("window.NORMATIVA_NOVEDADES=" + cuerpo + ";\n")
    print("%d resoluciones -> %s (%d KB)" % (len(items), os.path.relpath(SALIDA, RAIZ), os.path.getsize(SALIDA) // 1024))
    return items


if __name__ == "__main__":
    main()
