"""Genera, sin instalar nada (solo biblioteca estandar), las imagenes derivadas del logo de MCA.
Uso:  python -X utf8 HERRAMIENTAS/generar_imagenes.py   (lee PÁGINA/img/logo-mca.png)

 - img/logo-mca-sm.png       logo liviano para el menu y el pie (2x de 52 px de alto)
 - img/icon-192.png, icon-512.png, apple-touch-icon.png   iconos para el celular / pestana
 - img/og-mca.png            imagen de vista previa para WhatsApp y redes (1200x630)
"""
import math, os, struct, zlib

RAIZ = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "PÁGINA", "img") + os.sep
BG = (6, 10, 18)          # --bg del sitio
ACC = (16, 185, 129)      # --acc
ACC3 = (45, 212, 191)     # --acc-3


# ---------------------------------------------------------------- PNG: leer
def leer_png(ruta):
    b = open(ruta, "rb").read()
    assert b[:8] == b"\x89PNG\r\n\x1a\n"
    w, h, depth, ctype, _, _, inter = struct.unpack(">IIBBBBB", b[16:29])
    assert (depth, ctype, inter) == (8, 6, 0), "solo RGBA de 8 bits sin entrelazado"
    datos, i = b"", 8
    while i < len(b):
        n, = struct.unpack(">I", b[i:i + 4])
        if b[i + 4:i + 8] == b"IDAT":
            datos += b[i + 8:i + 8 + n]
        i += 12 + n
    raw = zlib.decompress(datos)
    bpp, stride = 4, w * 4
    filas, prev, pos = [], bytearray(stride), 0
    for _ in range(h):
        ft = raw[pos]
        pos += 1
        cur = bytearray(raw[pos:pos + stride])
        pos += stride
        if ft == 1:
            for i in range(bpp, stride):
                cur[i] = (cur[i] + cur[i - bpp]) & 255
        elif ft == 2:
            for i in range(stride):
                cur[i] = (cur[i] + prev[i]) & 255
        elif ft == 3:
            for i in range(stride):
                a = cur[i - bpp] if i >= bpp else 0
                cur[i] = (cur[i] + ((a + prev[i]) >> 1)) & 255
        elif ft == 4:
            for i in range(stride):
                a = cur[i - bpp] if i >= bpp else 0
                c = prev[i - bpp] if i >= bpp else 0
                p = a + prev[i] - c
                pa, pb, pc = abs(p - a), abs(p - prev[i]), abs(p - c)
                pr = a if (pa <= pb and pa <= pc) else (prev[i] if pb <= pc else c)
                cur[i] = (cur[i] + pr) & 255
        filas.append(cur)
        prev = cur
    return w, h, filas


# ---------------------------------------------------------------- PNG: escribir
def _filtrar(filas, bpp):
    """Elige por fila el filtro (ninguno / izquierda / arriba / Paeth) de menor suma absoluta."""
    out, prev = bytearray(), bytearray(len(filas[0]))
    n = len(filas[0])
    for fila in filas:
        cand = {0: fila}
        sub = bytearray(n)
        up = bytearray(n)
        for i in range(n):
            a = fila[i - bpp] if i >= bpp else 0
            sub[i] = (fila[i] - a) & 255
            up[i] = (fila[i] - prev[i]) & 255
        cand[1], cand[2] = sub, up
        mejor = min(cand, key=lambda k: sum(v if v < 128 else 256 - v for v in cand[k]))
        out.append(mejor)
        out.extend(cand[mejor])
        prev = fila
    return bytes(out)


def escribir_png(ruta, w, h, filas, rgba):
    bpp = 4 if rgba else 3
    def trozo(tipo, datos):
        c = struct.pack(">I", len(datos)) + tipo + datos
        return c + struct.pack(">I", zlib.crc32(tipo + datos) & 0xFFFFFFFF)
    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6 if rgba else 2, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + trozo(b"IHDR", ihdr) + trozo(b"IDAT", zlib.compress(_filtrar(filas, bpp), 9)) + trozo(b"IEND", b"")
    open(ruta, "wb").write(png)
    return len(png)


# ---------------------------------------------------------------- redimensionar (bilineal, alfa premultiplicado)
def _pesos(origen, destino):
    escala = origen / destino
    soporte = max(1.0, escala)
    tabla = []
    for d in range(destino):
        centro = (d + 0.5) * escala
        pesos = []
        for s in range(max(0, int(centro - soporte)), min(origen, int(centro + soporte) + 1)):
            w = max(0.0, 1 - abs((s + 0.5) - centro) / soporte)
            if w > 0:
                pesos.append((s, w))
        total = sum(w for _, w in pesos)
        tabla.append([(s, w / total) for s, w in pesos])
    return tabla


def redimensionar(w, h, filas, ow, oh):
    """Devuelve filas de listas de 4 floats por pixel (R,G,B premultiplicados por A, y A), en 0..255."""
    src = []
    for f in filas:
        px = []
        for x in range(w):
            r, g, b, a = f[x * 4], f[x * 4 + 1], f[x * 4 + 2], f[x * 4 + 3]
            k = a / 255.0
            px.append((r * k, g * k, b * k, float(a)))
        src.append(px)
    tx, ty = _pesos(w, ow), _pesos(h, oh)
    horiz = []
    for fila in src:
        nueva = []
        for pesos in tx:
            acc = [0.0, 0.0, 0.0, 0.0]
            for s, wt in pesos:
                p = fila[s]
                acc[0] += p[0] * wt; acc[1] += p[1] * wt; acc[2] += p[2] * wt; acc[3] += p[3] * wt
            nueva.append(acc)
        horiz.append(nueva)
    res = []
    for pesos in ty:
        fila = []
        for x in range(ow):
            acc = [0.0, 0.0, 0.0, 0.0]
            for s, wt in pesos:
                p = horiz[s][x]
                acc[0] += p[0] * wt; acc[1] += p[1] * wt; acc[2] += p[2] * wt; acc[3] += p[3] * wt
            fila.append(acc)
        res.append(fila)
    return res


def a_rgba(res):
    filas = []
    for fila in res:
        b = bytearray()
        for r, g, bl, a in fila:
            if a <= 0.5:
                b += b"\x00\x00\x00\x00"
            else:
                k = 255.0 / a
                b += bytes((min(255, round(r * k)), min(255, round(g * k)), min(255, round(bl * k)), min(255, round(a))))
        filas.append(b)
    return filas


# ---------------------------------------------------------------- composicion sobre fondo
def lienzo(w, h, brillo=0.0, cx=0.5, cy=0.5, radio=0.5, niveles=110):
    """Fondo oscuro con un resplandor esmeralda radial muy tenue (posterizado para que comprima bien)."""
    filas = []
    for y in range(h):
        f = []
        for x in range(w):
            d = math.hypot((x / w - cx) * (w / h), (y / h - cy)) / radio
            g = max(0.0, 1 - d) ** 2 * brillo
            g = round(g * niveles) / niveles
            f.append([BG[0] + (ACC[0] - BG[0]) * g, BG[1] + (ACC[1] - BG[1]) * g, BG[2] + (ACC[2] - BG[2]) * g])
        filas.append(f)
    return filas


def pegar(fondo, res, x0, y0):
    for j, fila in enumerate(res):
        for i, (r, g, b, a) in enumerate(fila):
            yy, xx = y0 + j, x0 + i
            if 0 <= yy < len(fondo) and 0 <= xx < len(fondo[0]) and a > 0:
                inv = 1 - a / 255.0
                p = fondo[yy][xx]
                p[0] = r + p[0] * inv; p[1] = g + p[1] * inv; p[2] = b + p[2] * inv


def a_rgb(fondo):
    return [bytearray(v for p in f for v in (min(255, round(p[0])), min(255, round(p[1])), min(255, round(p[2])))) for f in fondo]


def barra_marca(fondo, alto):
    """Linea de degradado esmeralda -> turquesa en la base (identidad visual del sitio)."""
    w, h = len(fondo[0]), len(fondo)
    for y in range(h - alto, h):
        for x in range(w):
            t = x / (w - 1)
            fondo[y][x] = [ACC[i] + (ACC3[i] - ACC[i]) * t for i in range(3)]


def icono(lado, ancho_logo_pct, logo):
    w, h, filas = logo
    ow = round(lado * ancho_logo_pct)
    oh = round(ow * h / w)
    res = redimensionar(w, h, filas, ow, oh)
    fondo = lienzo(lado, lado, brillo=0.22, cy=0.5, radio=0.62)
    pegar(fondo, res, (lado - ow) // 2, (lado - oh) // 2)
    return a_rgb(fondo)


# ---------------------------------------------------------------- principal
if __name__ == "__main__":
    logo = leer_png(RAIZ + "logo-mca.png")
    w, h, filas = logo
    print("logo original:", w, "x", h)

    # 1) logo liviano para menu y pie (alto 104 px = 2x de los 52 px maximos de CSS)
    oh = 104
    ow = round(w * oh / h)
    n = escribir_png(RAIZ + "logo-mca-sm.png", ow, oh, a_rgba(redimensionar(w, h, filas, ow, oh)), True)
    print("logo-mca-sm.png", ow, "x", oh, round(n / 1024, 1), "KB")

    # 2) iconos cuadrados (fondo opaco; el logo ocupa ~78 % del ancho, dentro de la zona segura)
    for nombre, lado in (("icon-192.png", 192), ("icon-512.png", 512), ("apple-touch-icon.png", 180)):
        n = escribir_png(RAIZ + nombre, lado, lado, icono(lado, 0.78, logo), False)
        print(nombre, lado, "x", lado, round(n / 1024, 1), "KB")

    # 3) imagen para compartir (1200x630): logo ampliado 1,5x sobre el fondo del sitio + barra de marca
    OW, OH = 1200, 630
    lw, lh = round(w * 1.5), round(h * 1.5)
    res = redimensionar(w, h, filas, lw, lh)
    fondo = lienzo(OW, OH, brillo=0.30, cx=0.5, cy=0.47, radio=0.62)
    pegar(fondo, res, (OW - lw) // 2, (OH - lh) // 2 - 6)
    barra_marca(fondo, 10)
    n = escribir_png(RAIZ + "og-mca.png", OW, OH, a_rgb(fondo), False)
    print("og-mca.png", OW, "x", OH, round(n / 1024, 1), "KB")
