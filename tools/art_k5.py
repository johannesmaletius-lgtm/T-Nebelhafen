#!/usr/bin/env python3
"""Platzhaltergrafik für Kapitel 5.   Aufruf: python3 tools/art_k5.py   (Python 3, Pillow, NumPy)

Alles hier ist PLATZHALTER, bis James eigene Bilder liefert:
- Räume: Montage aus den freigegebenen Platten von Kapitel 1, dazu Gezeichnetes in Zellen von 4 Pixeln.
- Figuren: aus Formen gezeichnet und wie die Hauptfiguren hart heruntergerechnet.
Keine fremden Quellen, kein Bildgenerator. Fester Zufall: gleiche Eingabe, gleiches Bild.
"""
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "design" / "rooms"
OUT = ROOT / "public" / "art"
W, H = 1672, 941
CELL = 4
RNG = np.random.default_rng(1993)


# ------------------------------------------------------------------ Werkzeug
def load(name):
    return Image.open(SRC / f"{name}.webp").convert("RGB")


def arr(im):
    return np.asarray(im).astype(np.float32)


def img(a):
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def derain(im):
    """Regenfäden sind schmal und heller als ihre Nachbarn: waagerechter Median, nur wo es sich lohnt."""
    a = arr(im)
    n = 7
    pad = np.pad(a, ((0, 0), (n, n), (0, 0)), mode="edge")
    med = np.median(np.stack([pad[:, i:i + a.shape[1]] for i in range(0, 2 * n + 1, 2)]), axis=0)
    lum = a.mean(2) - med.mean(2)
    m = (lum > 7)[..., None]
    return img(np.where(m, med, a))


def grade(im, gain=(1, 1, 1), lift=(0, 0, 0), sat=1.0):
    a = arr(im)
    g = a.mean(2, keepdims=True)
    return img((g + (a - g) * sat) * np.array(gain) + np.array(lift))


def mask(poly, size=(W, H)):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    return m


def small(w=W, h=H):
    return Image.new("RGBA", (math.ceil(w / CELL), math.ceil(h / CELL)), (0, 0, 0, 0))


def up(im, w=W, h=H):
    return im.resize((im.width * CELL, im.height * CELL), Image.NEAREST).crop((0, 0, w, h))


def lay(base, im, at=(0, 0)):
    base.paste(im.convert("RGB"), at, im.getchannel("A") if im.mode == "RGBA" else None)


def mix(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def sky(w, h, stops, clouds=0.0, tint=(255, 190, 120)):
    """Gestufter Himmel mit Rasterübergang und flachen Wolkenbändern."""
    cw, ch = math.ceil(w / CELL), math.ceil(h / CELL)
    yy, xx = np.mgrid[0:ch, 0:cw].astype(np.float32)
    bayer = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - 0.5
    d = np.tile(bayer, (ch // 4 + 1, cw // 4 + 1))[:ch, :cw]
    t = yy / max(1, ch - 1)
    if clouds:
        n = sum(np.sin(xx / f + yy / (f * 0.23) + p) * k for f, p, k in ((31, 0.4, 1), (17, 2.1, 0.6), (9, 4.0, 0.35)))
        t = t + clouds * np.where(n > 0.55, 0.13, 0) * np.sin(np.pi * yy / ch)
    steps = 26
    t = np.clip(np.floor(t * steps + d * 0.9 + 0.5) / steps, 0, 1)
    out = np.zeros((ch, cw, 3), np.float32)
    ps = [s[0] for s in stops]
    for i in range(3):
        out[..., i] = np.interp(t, ps, [s[1][i] for s in stops])
    return img(out).resize((cw * CELL, ch * CELL), Image.NEAREST).crop((0, 0, w, h))


DAWN = [(0, (13, 25, 46)), (0.45, (28, 56, 82)), (0.75, (70, 92, 104)), (0.92, (150, 116, 92)), (1, (214, 148, 92))]
DAY = [(0, (122, 164, 178)), (0.4, (176, 200, 194)), (0.72, (238, 218, 172)), (1, (255, 206, 128))]


def plaster(w, h, base, spread=7):
    n = RNG.integers(-spread, spread + 1, (math.ceil(h / CELL), math.ceil(w / CELL), 1))
    n = n + (RNG.random(n.shape) > 0.985) * -14
    return img(np.array(base) + n * np.array([1, 1, 0.9])).resize((math.ceil(w / CELL) * CELL, math.ceil(h / CELL) * CELL), Image.NEAREST).crop((0, 0, w, h))


def bricks(w, h, base=(78, 48, 46), mortar=(38, 28, 32)):
    im = small(w, h)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, im.width, im.height), fill=mortar)
    for r, y in enumerate(range(0, im.height, 6)):
        for x in range(-6 if r % 2 else 0, im.width, 13):
            c = mix(base, (30, 26, 34), RNG.random() * 0.45)
            d.rectangle((x, y, x + 11, y + 4), fill=c)
            d.line((x, y, x + 11, y), fill=mix(c, (150, 104, 84), 0.22))
    return up(im, w, h).convert("RGB")


def boards(w, h, base=(66, 42, 34), step=15):
    im = small(w, h)
    d = ImageDraw.Draw(im)
    for x in range(0, im.width, step):
        c = mix(base, (24, 18, 20), RNG.random() * 0.25)
        d.rectangle((x, 0, x + step - 1, im.height), fill=c)
        for _ in range(8):
            gx, gy = x + int(RNG.integers(2, step - 1)), int(RNG.integers(0, im.height))
            d.line((gx, gy, gx, gy + int(RNG.integers(4, 18))), fill=mix(c, (16, 12, 14), 0.3))
        d.line((x, 0, x, im.height), fill=mix(c, (120, 80, 56), 0.35))
        d.line((x + step - 1, 0, x + step - 1, im.height), fill=(22, 15, 16))
    return up(im, w, h).convert("RGB")


def light(base, spots):
    """Warmes Licht als sanft gestufter Schein."""
    a = arr(base)
    yy, xx = np.mgrid[0:H:CELL, 0:W:CELL].astype(np.float32)
    f = np.zeros_like(xx)
    for x, y, rx, ry, k in spots:
        f += k * np.clip(1 - np.hypot((xx - x) / rx, (yy - y) / ry), 0, 1) ** 1.6
    f = np.floor(f * 14) / 14
    f = np.repeat(np.repeat(f, CELL, 0), CELL, 1)[:H, :W, None]
    return img(a * (1 + f * np.array([1.1, 0.72, 0.38])) + f * np.array([26, 13, 2]))


def shade(base, box, k):
    a = arr(base)
    x0, y0, x1, y1 = box
    a[y0:y1, x0:x1] *= k
    return img(a)


BRASS = ((92, 64, 34), (150, 110, 52), (196, 156, 82), (240, 208, 134))
IRON = ((20, 24, 32), (40, 48, 58), (66, 78, 90), (112, 126, 134))


def gear(d, cx, cy, r, teeth, pal=BRASS, spokes=5, turn=0.0):
    dark, mid, hi, glint = pal
    pts = []
    for i in range(teeth):
        a0 = 2 * math.pi * i / teeth + turn
        s = 2 * math.pi / teeth
        for f, rr in ((0.0, r - 2), (0.22, r + 1.5), (0.55, r + 1.5), (0.78, r - 2)):
            pts.append((cx + math.cos(a0 + s * f) * rr, cy + math.sin(a0 + s * f) * rr))
    d.polygon([(x + 1, y + 1) for x, y in pts], fill=(14, 12, 16))
    d.polygon(pts, fill=mid)
    d.ellipse((cx - r + 3, cy - r + 3, cx + r - 3, cy + r - 3), fill=dark)
    inner = r * 0.72
    d.ellipse((cx - r + 4, cy - r + 4, cx + r - 5, cy + r - 5), outline=hi)
    d.ellipse((cx - inner, cy - inner, cx + inner, cy + inner), fill=(18, 18, 24))
    for i in range(spokes):
        a = 2 * math.pi * i / spokes + turn
        d.line((cx, cy, cx + math.cos(a) * inner, cy + math.sin(a) * inner), fill=mid, width=max(2, round(r / 9)))
    d.ellipse((cx - inner, cy - inner, cx + inner, cy + inner), outline=mid)
    h = max(3, r * 0.2)
    d.ellipse((cx - h, cy - h, cx + h, cy + h), fill=hi, outline=dark)
    d.point((cx - 1, cy - 1), fill=glint)
    d.arc((cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2), 200, 280, fill=glint)


def clock(base, cx, cy, r, h, m, face=(222, 212, 186), ink=(18, 18, 24)):
    """Zeiger neu setzen: Blattmitte überdecken, dann zeichnen."""
    n = math.ceil(r / 2) * 2
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = n / 2
    d.ellipse((0, 0, n - 1, n - 1), fill=face)
    for deg, ln, w in (((h % 12) * 30 + m / 2, 0.55, 3), (m * 6, 0.92, 2)):
        a = math.radians(deg - 90)
        d.line((c - math.cos(a) * 3, c - math.sin(a) * 3, c + math.cos(a) * c * ln, c + math.sin(a) * c * ln), fill=ink, width=w)
    d.ellipse((c - 2, c - 2, c + 2, c + 2), fill=ink)
    im = im.resize((n * 2, n * 2), Image.NEAREST)
    lay(base, im, (round(cx - n), round(cy - n)))


def save(im, name):
    im.convert("RGB").save(OUT / "rooms" / f"{name}.webp", quality=88, method=6)


# ------------------------------------------------------------------ Hafenplatz, zweimal
HILL = [(820, 402), (925, 392), (962, 366), (1000, 322), (1032, 312), (1062, 292), (1130, 270), (1196, 226), (1236, 214), (1290, 210), (1332, 196), (1352, 180), (1384, 152), (1401, 118), (1416, 150), (1446, 168), (1450, 262), (1350, 300), (1300, 402)]
SKY = [(752, 46), (788, 34), (788, 0), (1512, 0), (1430, 90), (1446, 112), (1452, 196), (1350, 258), (1350, 306), (1284, 330), (1302, 344), (1302, 402), (827, 402), (827, 322), (816, 315), (752, 315), (738, 300), (738, 70)]
TOWER = [(1236, 126), (1244, 112), (1254, 108), (1264, 114), (1270, 128), (1270, 152), (1276, 212), (1230, 212), (1238, 152)]


def hafen(day):
    dry = derain(load("hafenplatz"))
    back = sky(W, 420, DAY if day else DAWN, 1.0)
    if day:
        im = small(W, 420)
        d = ImageDraw.Draw(im)
        for r, c in ((30, (255, 226, 160, 70)), (22, (255, 236, 184, 120)), (13, (255, 250, 226, 255))):
            d.ellipse((262 - r, 88 - r, 262 + r, 88 + r), fill=c)
        lay(back, up(im, W, 420))
    if day:
        body = grade(dry, (1.75, 1.7, 1.66), (26, 24, 20), 0.86)
        hill = grade(dry, (1.5, 1.6, 1.6), (72, 88, 90), 0.7)
    else:
        body = grade(dry, (1.1, 1.14, 1.2), (4, 7, 12), 0.96)
        hill = grade(dry, (1.0, 1.05, 1.1), (6, 12, 18), 0.9)
    out = body.copy()
    out.paste(back, (0, 0), Image.composite(Image.new("L", (W, 420), 255), Image.new("L", (W, 420), 0), mask(SKY).crop((0, 0, W, 420))))
    both = Image.new("L", (W, H), 0)
    both.paste(mask(HILL), (0, 0), mask(SKY))
    out.paste(hill, (0, 0), both)
    out.paste(body, (0, 0), mask(TOWER))
    # Schiff und Mole liegen vor dem Hügel.
    ship = arr(body).mean(2) > (190 if day else 78)
    box = np.zeros((H, W), bool)
    box[300:402, 1060:1302] = True
    out.paste(body, (0, 0), Image.fromarray(((ship & box) * 255).astype(np.uint8)))
    # Wasser nimmt den Himmel auf.
    a = arr(out)
    sea = np.zeros((H, W), bool)
    sea[404:585, 790:1290] = True
    blue = sea & (a[..., 2] > a[..., 0] + 4) & (a.mean(2) < (170 if day else 90))
    row = np.linspace(1, 0.15, 181)[:, None] * np.ones(500)
    f = np.zeros((H, W))
    f[404:585, 790:1290] = np.floor(row * 9) / 9
    tone = np.array((250, 214, 150) if day else (150, 112, 92))
    k = 0.42 if day else 0.26
    a = np.where(blue[..., None], a * (1 - k * f[..., None]) + tone * k * f[..., None], a)
    out = img(a)
    clock(out, 648, 121, 38, 8 if day else 5, 0 if day else 10)
    return out


# ------------------------------------------------------------------ Innenräume
def window(day=False):
    """Bogenfenster aus dem Fundbüro, trocken: vor Tag mit erstem Licht, am Morgen neu verglast."""
    w = derain(load("fundbuero")).crop((282, 86, 652, 512))
    a = arr(w)
    hh, ww = a.shape[:2]
    if not day:
        # Glas: bläulich, innerhalb des Rahmens, oberhalb des Wassers
        glass = np.zeros((hh, ww), bool)
        glass[44:226, 38:356] = True
        glass &= (a[..., 2] > a[..., 0] * 1.25) & (a[..., 2] > 34)
        s = arr(sky(ww, hh, DAWN, 0.6))
        return img(np.where(glass[..., None], a * 0.38 + s * 0.62, a))
    view = sky(ww, hh, DAY, 0.6).convert("RGBA")
    im = small(ww, hh)
    d = ImageDraw.Draw(im)
    d.polygon([(8, 78), (30, 72), (52, 62), (70, 52), (92, 48), (92, 80), (8, 80)], fill=(112, 140, 140))
    d.rectangle((72, 34, 76, 53), fill=(236, 226, 204), outline=(96, 104, 104))
    d.rectangle((71, 32, 77, 35), fill=(60, 70, 78))
    d.rectangle((8, 79, 92, 108), fill=(150, 168, 156))
    for y in range(81, 107, 3):
        for x in range(9 + y % 5, 90, 13):
            d.line((x, y, x + 4 + (x * y) % 5, y), fill=(232, 208, 160) if (x + y) % 3 else (112, 140, 140))
    d.rectangle((36, 72, 66, 79), fill=(232, 228, 214), outline=(84, 94, 100))
    d.rectangle((42, 67, 58, 72), fill=(232, 228, 214), outline=(84, 94, 100))
    d.line((50, 58, 50, 67), fill=(84, 94, 100))
    # Sprossen und Rahmen
    for x in (24, 38, 51, 64, 78):
        d.rectangle((x, 8, x + 1, 108), fill=(22, 24, 30))
    for y in (22, 45, 68, 91):
        d.rectangle((8, y, 90, y + 1), fill=(22, 24, 30))
    view.alpha_composite(up(im, ww, hh))
    # Bogen in Zellen, damit die Kante hart bleibt
    m = Image.new("L", (ww // CELL + 1, hh // CELL + 1), 0)
    md = ImageDraw.Draw(m)
    md.ellipse((8, 10, 89, 64), fill=255)
    md.rectangle((9, 36, 88, 103), fill=255)
    m = m.resize((m.width * CELL, m.height * CELL), Image.NEAREST).crop((0, 0, ww, hh))
    # Die Hortensien stehen davor.
    ImageDraw.Draw(m).ellipse((30, 326, 134, 392), fill=0)
    ImageDraw.Draw(m).polygon([(50, 380), (114, 380), (116, 408), (100, 430), (62, 430), (46, 408)], fill=0)
    keep = np.asarray(m) > 0
    blue = (a[..., 2] > a[..., 0] * 1.15) & (a.mean(2) < 78)
    blue[:326] = False
    blue[:, :38] = blue[:, 356:] = False
    w.paste(view.convert("RGB"), (0, 0), Image.fromarray(((keep | blue) * 255).astype(np.uint8)))
    return w


def ratssaal():
    fb, lt = load("fundbuero"), load("leuchtturm")
    base = Image.new("RGB", (W, H))
    base.paste(plaster(W, 560, (92, 84, 70)), (0, 0))
    # Holzverkleidung mit Leiste
    base.paste(boards(W, 260, (74, 44, 36)), (0, 500))
    im = small()
    d = ImageDraw.Draw(im)
    d.rectangle((0, 122, 418, 126), fill=(104, 66, 44))
    d.line((0, 122, 418, 122), fill=(168, 114, 70))
    d.line((0, 127, 418, 127), fill=(26, 18, 18))
    d.rectangle((0, 178, 418, 187), fill=(48, 30, 28))
    lay(base, up(im))
    base.paste(fb.crop((0, 0, W, 96)), (0, 0))
    base.paste(fb.crop((0, 806, W, 941)).resize((W, 200), Image.NEAREST), (0, 741))
    win = window()
    for x in (212, 1010):
        base.paste(win, (x, 92))
    # Aufgang zur Uhr: Wendeltreppe in einer Nische
    base.paste(lt.crop((112, 0, 442, 746)), (1342, 0))
    im = small()
    d = ImageDraw.Draw(im)
    for x in (330, 49):
        d.rectangle((x, 24, x + 7, 186), fill=(70, 44, 36))
        d.line((x, 24, x, 186), fill=(150, 98, 60))
        d.line((x + 7, 24, x + 7, 186), fill=(24, 16, 18))
        d.rectangle((x - 2, 24, x + 9, 29), fill=(130, 94, 52))
        d.rectangle((x - 2, 178, x + 9, 187), fill=(92, 60, 42))
    # Aushang und Wappen links und rechts der Uhr
    d.rectangle((150, 56, 183, 98), fill=(104, 66, 44), outline=(30, 20, 20))
    d.line((151, 57, 182, 57), fill=(180, 122, 78))
    d.rectangle((153, 59, 180, 95), fill=(132, 98, 62))
    for x, y, w, h, c in ((155, 61, 13, 18, (226, 214, 184)), (170, 62, 9, 12, (198, 200, 176)), (156, 82, 10, 11, (206, 196, 168)), (169, 77, 10, 15, (226, 214, 184))):
        d.rectangle((x, y, x + w, y + h), fill=c, outline=(82, 62, 44))
        for k in range(3, h - 2, 3):
            d.line((x + 2, y + k, x + w - 2 - k % 4, y + k), fill=mix(c, (60, 48, 44), 0.55))
        d.point((x + w // 2, y), fill=(190, 66, 52))
    d.polygon([(233, 58), (249, 58), (249, 76), (241, 86), (233, 76)], fill=(22, 36, 62), outline=(150, 110, 52))
    d.line((241, 62, 241, 79), fill=(222, 178, 104))
    d.line((237, 66, 245, 66), fill=(222, 178, 104))
    d.arc((236, 70, 246, 80), 10, 170, fill=(222, 178, 104))
    lay(base, up(im))
    base.paste(fb.crop((0, 168, 166, 792)), (0, 168))
    # Ratstisch: Tresen, umgefärbt zu Kirschholz und verlängert
    t = arr(fb.crop((600, 556, 1286, 744)))
    green = (t[..., 1] > t[..., 0] * 1.05)
    t = np.where(green[..., None], np.stack([t[..., 1] * 1.25, t[..., 1] * 0.62, t[..., 1] * 0.56], -1), t)
    table = img(t)
    mid = table.crop((210, 0, 476, 188))
    wide = Image.new("RGB", (836, 188))
    left, right = table.crop((0, 0, 285, 188)), table.crop((401, 0, 686, 188))
    wide.paste(left, (0, 0))
    wide.paste(mid, (285, 0))
    wide.paste(right, (551, 0))
    im = small(836, 30)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 209, 7), fill=(126, 76, 48))
    d.line((0, 0, 209, 0), fill=(206, 146, 88))
    d.line((0, 7, 209, 7), fill=(34, 20, 20))
    for x in range(3, 206, 9):
        d.line((x, 3 + x % 3, x + 5, 3 + x % 3), fill=(98, 56, 38))
    lay(wide, up(im, 836, 30))
    base.paste(wide, (418, 562))
    # Uhr mit Datumsfach
    c = lt.crop((790, 250, 926, 412))
    m = Image.new("L", c.size, 0)
    md = ImageDraw.Draw(m)
    md.ellipse((4, 26, 131, 158), fill=255)
    md.ellipse((54, 2, 80, 30), fill=255)
    base.paste(c.resize((172, 204), Image.NEAREST), (750, 116), m.resize((172, 204), Image.NEAREST))
    im = small()
    d = ImageDraw.Draw(im)
    d.rectangle((189, 82, 229, 99), fill=(40, 28, 26), outline=(150, 110, 52))
    d.rectangle((192, 84, 226, 97), fill=(18, 16, 20))
    lay(base, up(im))
    clock(base, 836, 232, 58, 5, 10)
    out = light(base, [(772, 190, 420, 330, 0.5), (1050, 190, 420, 330, 0.4), (90, 420, 260, 300, 0.35)])
    return out


def uhrenboden():
    lt = load("leuchtturm")
    base = bricks(W, H)
    base = shade(base, (0, 0, W, H), 0.78)
    # Dach
    top = lt.crop((430, 0, 1130, 170)).resize((W, 170), Image.NEAREST)
    base.paste(top, (0, 0))
    # Dielen
    im = small()
    d = ImageDraw.Draw(im)
    for i in range(-14, 34):
        x0, x1 = 209 + (i - 10) * 17, 209 + (i - 10) * 27
        c = mix((78, 52, 40), (34, 24, 26), RNG.random() * 0.55)
        d.polygon([(x0, 184), (x0 + 17, 184), (x1 + 27, 236), (x1, 236)], fill=c)
        d.line((x0, 184, x1, 236), fill=(24, 16, 18))
        d.line((x0 + 1, 184, x1 + 1, 236), fill=mix(c, (150, 100, 66), 0.3))
        q = 190 + int(RNG.integers(0, 44))
        k = (q - 184) / 52
        d.line((x0 + (x1 - x0) * k, q, x0 + 17 + (x1 - x0 + 10) * k, q), fill=(26, 18, 20))
    d.rectangle((0, 181, 418, 185), fill=(44, 30, 28))
    lay(base, up(im))
    im = small()
    d = ImageDraw.Draw(im)
    cx, cy, r = 209, 84, 66
    # Zifferblatt von hinten: Milchglas mit erstem Licht
    d.ellipse((cx - r - 5, cy - r - 5, cx + r + 5, cy + r + 5), fill=(24, 22, 28))
    d.ellipse((cx - r - 3, cy - r - 3, cx + r + 3, cy + r + 3), fill=(92, 64, 34))
    d.arc((cx - r - 3, cy - r - 3, cx + r + 3, cy + r + 3), 190, 300, fill=(222, 178, 104))
    glass = arr(sky(r * 2 * CELL, r * 2 * CELL, [(0, (40, 66, 88)), (0.55, (84, 108, 116)), (1, (186, 144, 102))], 0.4))
    gl = img(glass).resize((r * 2, r * 2), Image.NEAREST).convert("RGBA")
    gm = Image.new("L", (r * 2, r * 2), 0)
    ImageDraw.Draw(gm).ellipse((0, 0, r * 2 - 1, r * 2 - 1), fill=255)
    im.paste(gl, (cx - r, cy - r), gm)
    for i in range(60):
        a = 2 * math.pi * i / 60
        n = 12 if i % 5 == 0 else 3
        for o in ((0, 0), (1, 0)) if i % 5 == 0 else ((0, 0),):
            d.line((cx + math.cos(a) * (r - 3) + o[0], cy + math.sin(a) * (r - 3), cx + math.cos(a) * (r - 3 - n) + o[0], cy + math.sin(a) * (r - 3 - n)), fill=(30, 32, 40), width=2 if i % 5 == 0 else 1)
    for a in range(0, 360, 45):
        q = math.radians(a + 22.5)
        d.line((cx, cy, cx + math.cos(q) * r, cy + math.sin(q) * r), fill=(66, 76, 84))
    # Zeiger, von hinten gesehen also gespiegelt: zehn nach fünf
    for deg, ln, w in ((-155, 32, 5), (-60, 52, 3)):
        q = math.radians(deg - 90)
        d.line((cx, cy, cx + math.cos(q) * ln, cy + math.sin(q) * ln), fill=(16, 16, 22), width=w)
    d.ellipse((cx - 5, cy - 5, cx + 5, cy + 5), fill=(16, 16, 22))
    lay(base, up(im))
    # Uhrwerk: Gestell und Räder
    im = small()
    d = ImageDraw.Draw(im)
    d.line((209, 84, 209, 150), fill=(20, 24, 32), width=4)
    d.line((208, 84, 208, 150), fill=(98, 110, 118))
    d.rectangle((104, 184, 214, 190), fill=(40, 48, 58), outline=(20, 24, 32))
    for x in (106, 206):
        d.rectangle((x, 120, x + 6, 186), fill=(40, 48, 58), outline=(20, 24, 32))
        d.line((x + 1, 121, x + 1, 185), fill=(98, 110, 118))
    d.rectangle((102, 116, 216, 121), fill=(66, 78, 90), outline=(20, 24, 32))
    d.line((103, 117, 215, 117), fill=(128, 142, 148))
    gear(d, 146, 152, 29, 32, turn=0.05)
    gear(d, 186, 160, 13, 12, spokes=4, turn=0.1)
    gear(d, 190, 135, 12, 14, spokes=4, turn=0.3)
    gear(d, 122, 131, 9, 10, IRON, 3)
    # Gewichte
    for x, y in ((230, 150), (240, 134)):
        d.line((x, 60, x, y), fill=(98, 92, 80))
        d.rectangle((x - 4, y, x + 4, y + 26), fill=(150, 110, 52), outline=(40, 28, 20))
        d.line((x - 3, y + 1, x - 3, y + 25), fill=(240, 208, 134))
    # Tafel am Gestell
    d.rectangle((66, 118, 94, 140), fill=(196, 182, 148), outline=(60, 44, 30))
    for i, x1 in enumerate((88, 84, 90, 80)):
        d.line((70, 122 + i * 4, x1, 122 + i * 4), fill=(96, 80, 62))
    # Fallblattwerk
    d.rectangle((286, 98, 372, 132), fill=(52, 34, 30), outline=(20, 14, 16))
    d.line((287, 99, 371, 99), fill=(132, 88, 58))
    d.rectangle((291, 103, 367, 127), fill=(16, 16, 22))
    for i in range(7):
        x = 293 + i * 10 + i // 2
        if i == 4:
            d.line((x + 1, 105, x + 1, 107), fill=(196, 156, 82))
            d.line((x + 7, 105, x + 7, 107), fill=(196, 156, 82))
            continue
        d.rectangle((x, 106, x + 8, 124), fill=(206, 196, 168), outline=(70, 58, 44))
        d.line((x, 115, x + 8, 115), fill=(120, 104, 80))
        d.rectangle((x + 2, 109, x + 6, 112), fill=(64, 58, 60))
    d.line((329, 132, 329, 186), fill=(40, 48, 58), width=4)
    d.rectangle((312, 184, 346, 188), fill=(40, 48, 58))
    # Glockenstuhl
    d.rectangle((300, 32, 392, 37), fill=(70, 44, 36), outline=(24, 16, 18))
    d.line((301, 33, 391, 33), fill=(140, 92, 60))
    lay(base, up(im))
    bell = load("hafentor").crop((1236, 252, 1298, 344))
    b = arr(bell)
    bm = Image.new("L", bell.size, 0)
    ImageDraw.Draw(bm).polygon([(20, 34), (24, 30), (28, 18), (36, 18), (40, 30), (44, 34), (47, 66), (56, 79), (52, 86), (38, 89), (24, 89), (8, 85), (6, 79), (16, 66)], fill=255)
    base.paste(img(b).resize((186, 276), Image.NEAREST), (1290, 96), bm.resize((186, 276), Image.NEAREST))
    im = small()
    d = ImageDraw.Draw(im)
    # Hammer, Typenschild der Glocke, Seil
    d.line((300, 58, 322, 78), fill=(66, 78, 90), width=3)
    d.rectangle((318, 74, 327, 83), fill=(40, 48, 58), outline=(16, 18, 24))
    d.rectangle((378, 70, 398, 82), fill=(196, 156, 82), outline=(60, 44, 30))
    for y in (73, 76, 79):
        d.line((381, y, 394 - y % 3, y), fill=(92, 64, 34))
    d.line((388, 37, 388, 70), fill=(98, 92, 80))
    # Werkbank rechts
    d.rectangle((362, 150, 418, 155), fill=(110, 70, 46), outline=(30, 20, 20))
    d.line((363, 151, 418, 151), fill=(180, 122, 78))
    d.rectangle((368, 156, 373, 190), fill=(66, 42, 34))
    d.rectangle((412, 156, 417, 190), fill=(66, 42, 34))
    gear(d, 380, 142, 8, 10)
    gear(d, 397, 140, 10, 12, IRON)
    d.rectangle((405, 138, 412, 149), fill=(110, 46, 40), outline=(30, 16, 18))
    lay(base, up(im))
    base.paste(lt.crop((0, 262, 170, 800)), (0, 262))
    lamp = lt.crop((836, 0, 966, 166))
    base.paste(lamp, (420, 0))
    return light(base, [(485, 130, 520, 620, 0.85), (90, 400, 260, 300, 0.35), (836, 340, 420, 420, 0.25), (1500, 520, 380, 300, 0.4)])


def laterne():
    lt, fw = load("leuchtturm"), load("funkwerkstatt")
    horizon = 520
    base = Image.new("RGB", (W, H), (20, 24, 32))
    base.paste(sky(W, horizon, DAWN, 1.0), (0, 0))
    sea = arr(sky(W, 240, [(0, (190, 136, 92)), (0.08, (104, 104, 104)), (0.4, (40, 72, 88)), (1, (14, 32, 48))]))
    base.paste(img(sea), (0, horizon))
    im = small()
    d = ImageDraw.Draw(im)
    for _ in range(420):
        y = int(RNG.integers(131, 190))
        x = int(RNG.integers(0, 418))
        near = abs(x - 260) < 10 + (y - 130) * 0.9
        d.line((x, y, x + int(RNG.integers(2, 8)), y), fill=(232, 170, 108) if near and RNG.random() < 0.6 else (66, 98, 112) if RNG.random() < 0.6 else (24, 48, 64))
    # Stadt, tief unten: Giebel, Rathausturm, Lichter
    x = 0
    while x < 150:
        w, h = int(RNG.integers(8, 17)), int(RNG.integers(7, 17))
        y = 134 - h - round((150 - x) * 0.05)
        c = mix((24, 34, 48), (34, 44, 56), RNG.random())
        d.rectangle((x, y, x + w, 150), fill=c)
        d.polygon([(x - 1, y), (x + w / 2, y - 6), (x + w + 1, y)], fill=mix(c, (10, 14, 22), 0.4))
        for _ in range(int(RNG.integers(0, 3))):
            wx, wy = x + int(RNG.integers(2, max(3, w - 2))), y + int(RNG.integers(3, 9))
            d.rectangle((wx, wy, wx + 1, wy + 1), fill=(244, 178, 88))
        x += w
    d.rectangle((92, 84, 104, 150), fill=(28, 38, 52))
    d.polygon([(90, 84), (98, 64), (106, 84)], fill=(16, 24, 34))
    d.ellipse((94, 88, 102, 96), fill=(236, 206, 146))
    d.line((98, 92, 98, 90), fill=(20, 20, 26))
    d.line((98, 92, 100, 92), fill=(20, 20, 26))
    d.polygon([(0, 150), (150, 138), (176, 150)], fill=(18, 28, 38))
    lay(base, up(im))
    ferry = Image.new("RGBA", (246, 128), (0, 0, 0, 0))
    src = grade(derain(load("hafenplatz")), (1.1, 1.12, 1.2), (4, 7, 12)).crop((1058, 300, 1304, 428))
    fm = Image.new("L", src.size, 0)
    ImageDraw.Draw(fm).polygon([(2, 106), (4, 122), (242, 122), (242, 98), (208, 98), (206, 72), (150, 64), (146, 30), (134, 2), (128, 2), (120, 36), (118, 64), (52, 70), (50, 100)], fill=255)
    ferry.paste(src, (0, 0), fm)
    lay(base, ferry.resize((172, 90), Image.NEAREST), (968, 478))
    # Sockelwand, Boden
    im = small()
    d = ImageDraw.Draw(im)
    d.rectangle((0, 164, 418, 190), fill=(36, 46, 54))
    d.line((0, 164, 418, 164), fill=(128, 142, 148))
    d.line((0, 166, 418, 166), fill=(20, 24, 32))
    for x in range(6, 418, 16):
        d.point((x, 169), fill=(150, 160, 162))
        d.point((x, 184), fill=(90, 102, 110))
    # Geländer draußen
    d.line((0, 150, 418, 150), fill=(20, 26, 36))
    d.line((0, 157, 418, 157), fill=(20, 26, 36))
    for x in range(8, 418, 26):
        d.line((x, 150, x, 164), fill=(20, 26, 36))
    # Sprossen: schräge Rauten, wie in Leuchttürmen üblich
    for x in range(-120, 440, 80):
        d.line((x, 18, x + 80, 164), fill=(16, 20, 28), width=3)
        d.line((x + 80, 18, x, 164), fill=(16, 20, 28), width=3)
        d.line((x + 1, 18, x + 81, 164), fill=(84, 96, 104))
    d.rectangle((0, 0, 418, 19), fill=(30, 36, 44))
    d.line((0, 19, 418, 19), fill=(150, 110, 52))
    d.line((0, 20, 418, 20), fill=(12, 14, 20))
    for x in range(0, 418, 35):
        d.line((x, 0, x + (x - 209) // 12, 19), fill=(16, 20, 28), width=2)
    lay(base, up(im))
    base.paste(lt.crop((0, 806, W, 941)).resize((W, 200), Image.NEAREST), (0, 748))
    # Die Linse
    im = small()
    d = ImageDraw.Draw(im)
    cx = 196
    for y in range(34, 146):
        t = (y - 90) / 56
        w = 14 + 30 * math.sqrt(max(0, 1 - t * t))
        ring = (y - 34) % 7
        for x in range(round(cx - w), round(cx + w) + 1):
            u = abs(x - cx) / w
            core = max(0.0, 1 - math.hypot((x - cx) / 15, (y - 90) / 17))
            c = mix((255, 214, 130), (54, 92, 98), min(1, u * 1.1))
            if ring == 0:
                c = mix(c, (24, 40, 48), 0.6)
            elif ring < 3:
                c = mix(c, (255, 244, 206), 0.35 * (1 - u))
            if (x - cx) % 15 == 0:
                c = mix(c, (150, 110, 52), 0.7)
            c = mix(c, (255, 252, 232), min(1, core * 1.6))
            d.point((x, y), fill=c)
    for y in (32, 146):
        d.rectangle((cx - 24, y - 2, cx + 24, y + 2), fill=(150, 110, 52), outline=(60, 44, 30))
        d.line((cx - 23, y - 1, cx + 23, y - 1), fill=(240, 208, 134))
    for sx in (-1, 1):
        d.line((cx + sx * 24, 32, cx + sx * 46, 60), fill=(150, 110, 52), width=2)
        d.line((cx + sx * 46, 60, cx + sx * 46, 120), fill=(150, 110, 52), width=2)
        d.line((cx + sx * 46, 120, cx + sx * 24, 146), fill=(150, 110, 52), width=2)
    d.rectangle((cx - 9, 18, cx + 9, 31), fill=(40, 48, 58), outline=(16, 18, 24))
    d.polygon([(cx - 26, 149), (cx + 26, 149), (cx + 36, 193), (cx - 36, 193)], fill=(34, 62, 62), outline=(14, 22, 26))
    d.line((cx - 25, 150, cx - 35, 192), fill=(90, 132, 126))
    d.rectangle((cx - 40, 192, cx + 40, 197), fill=(40, 48, 58), outline=(16, 18, 24))
    d.rectangle((cx - 11, 160, cx + 11, 174), fill=(196, 156, 82), outline=(60, 44, 30))
    for y in (163, 167, 171):
        d.line((cx - 8, y, cx + 7 - y % 4, y), fill=(92, 64, 34))
    lay(base, up(im))
    # Tisch mit Sender und Auslösepult
    desk = fw.crop((612, 478, 1262, 696))
    dm = Image.new("L", desk.size, 0)
    dd = ImageDraw.Draw(dm)
    dd.rectangle((2, 4, 648, 30), fill=255)
    dd.rectangle((18, 30, 152, 212), fill=255)
    dd.rectangle((510, 30, 632, 212), fill=255)
    lay(base, Image.merge("RGBA", (*Image.composite(desk, desk, dm).split(), dm)).resize((560, 218), Image.NEAREST), (1064, 596))
    base.paste(fw.crop((750, 372, 946, 476)), (1092, 498))
    im = small()
    d = ImageDraw.Draw(im)
    d.rectangle((332, 128, 392, 150), fill=(34, 62, 62), outline=(14, 22, 26))
    d.line((333, 129, 391, 129), fill=(104, 148, 140))
    d.rectangle((335, 132, 389, 147), fill=(22, 34, 38))
    for i, c in enumerate(((244, 178, 88), (206, 74, 58), (122, 196, 150))):
        x = 343 + i * 18
        d.line((x, 144, x, 134), fill=(150, 160, 162), width=2)
        d.rectangle((x - 2, 131, x + 2, 135), fill=c)
        d.rectangle((x - 4, 144, x + 4, 146), fill=(110, 92, 60))
    # Schild am Sender
    d.rectangle((276, 112, 292, 121), fill=(196, 156, 82), outline=(60, 44, 30))
    d.line((279, 115, 289, 115), fill=(92, 64, 34))
    d.line((279, 118, 286, 118), fill=(92, 64, 34))
    # Luke mit Handlauf
    d.polygon([(4, 197), (52, 194), (62, 208), (6, 212)], fill=(10, 12, 18), outline=(92, 104, 110))
    for i in range(3):
        d.line((12 + i * 3, 200 + i * 4, 50 + i * 3, 198 + i * 4), fill=(66, 78, 90))
    d.line((8, 196, 8, 160), fill=(196, 156, 82), width=2)
    d.line((52, 193, 52, 158), fill=(196, 156, 82), width=2)
    d.line((8, 160, 52, 158), fill=(240, 208, 134), width=2)
    lay(base, up(im))
    return light(base, [(784, 360, 560, 620, 0.55), (1190, 560, 260, 220, 0.3)])


def schluss():
    """Schlussbild. Der Titel legt Raster und Schatten darüber, deshalb deutlich heller als der Platz selbst."""
    a = arr(hafen(True)) / 255
    return img((1 - (1 - np.clip(a * 1.12, 0, 1)) ** 1.7) * np.array([255, 246, 224]))


def fundbuero():
    fb = load("fundbuero").copy()
    fb.paste(window(), (282, 86))
    return fb



# ------------------------------------------------------------------ Figuren
K = 3  # Zeichenmaß je Zielpixel
INK = (20, 16, 20)


class Pen:
    """Zeichnet in Zielpixeln (200 hoch), rechnet dann hart herunter wie bei den Hauptfiguren."""

    def __init__(self, w=130, h=210):
        self.w, self.h = w, h
        self.im = Image.new("RGBA", (w * K, h * K), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def _s(self, pts):
        return [(x * K, y * K) for x, y in pts]

    def poly(self, pts, c, line=True):
        self.d.polygon(self._s(pts), fill=c)
        if line:
            q = self._s([*pts, pts[0]])
            self.d.line(q, fill=INK, width=round(1.5 * K), joint="curve")

    def oval(self, x0, y0, x1, y1, c, line=True):
        self.d.ellipse((x0 * K, y0 * K, x1 * K, y1 * K), fill=c, outline=INK if line else None, width=round(1.3 * K))

    def line(self, pts, c, w=1.4):
        self.d.line(self._s(pts), fill=c, width=max(1, round(w * K)), joint="curve")

    def tone(self, pts, c):
        self.d.polygon(self._s(pts), fill=c)

    def done(self):
        im = self.im.resize((self.w, self.h), Image.BOX)
        a = np.asarray(im).astype(np.float32).copy()
        al = a[..., 3] > 120
        # Außenlinie, leichtes Korn und Schatten nach rechts unten
        ed = al.copy()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ed |= np.roll(np.roll(al, dx, 1), dy, 0)
        yy, xx = np.mgrid[0:self.h, 0:self.w]
        g = 1.06 - 0.2 * (xx / self.w) - 0.08 * (yy / self.h) + ((xx + yy) % 2) * 0.03 + RNG.integers(-2, 3, xx.shape) * 0.012
        rgb = a[..., :3] * g[..., None]
        rgb = np.round(rgb / 7) * 7
        out = np.zeros_like(a)
        out[..., :3] = np.where(al[..., None], rgb, np.array(INK))
        out[..., 3] = np.where(ed, 255, 0)
        return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def dark(c, t=0.3):
    return mix(c, (16, 12, 24), t)


def bright(c, t=0.25):
    return mix(c, (255, 236, 200), t)


SKIN = (226, 168, 134)


def face(p, x, y, r, skin=SKIN, look=1, brow=(90, 84, 86), lid=0.0, nose=1.0, mouth=0.0, cheek=True):
    """Dreiviertelprofil nach rechts (look=1) oder links."""
    s = look
    p.oval(x - r * 0.86, y - r, x + r * 0.86, y + r * 0.95, skin)
    p.poly([(x - s * r * 0.62, y + r * 0.2), (x + s * r * 0.8, y + r * 0.2), (x + s * r * 0.66, y + r * 1.0), (x + s * r * 0.1, y + r * 1.22), (x - s * r * 0.5, y + r * 0.86)], skin, False)
    p.tone([(x - s * r * 0.8, y + r * 0.1), (x - s * r * 0.45, y + r * 0.2), (x - s * r * 0.3, y + r * 1.0), (x - s * r * 0.6, y + r * 0.8)], dark(skin, 0.18))
    p.oval(x - s * r * 0.86 - r * 0.16, y - r * 0.05, x - s * r * 0.86 + r * 0.16, y + r * 0.4, dark(skin, 0.08))
    for ex in (0.02, 0.6):
        q = x + s * r * ex
        p.oval(q - r * 0.17, y - r * 0.2, q + r * 0.17, y + r * 0.1, (244, 240, 230), False)
        p.oval(q - r * 0.02 + s * r * 0.02, y - r * 0.15, q + r * 0.14 + s * r * 0.02, y + r * 0.08, (28, 20, 24), False)
        if lid:
            p.d.rectangle(((q - r * 0.2) * K, (y - r * 0.24) * K, (q + r * 0.2) * K, (y - r * (0.2 - lid * 0.24)) * K), fill=dark(skin, 0.12))
        p.line([(q - r * 0.2, y - r * 0.36), (q + r * 0.2, y - r * 0.38)], brow, r * 0.11)
    p.oval(x + s * r * 0.34 - r * 0.2 * nose, y - r * 0.02, x + s * r * 0.34 + r * 0.24 * nose, y + r * 0.42 * nose, mix(skin, (214, 104, 92), 0.42), False)
    p.oval(x + s * r * 0.3 - r * 0.02, y + r * 0.04, x + s * r * 0.3 + r * 0.12, y + r * 0.16, bright(skin, 0.5), False)
    if cheek:
        p.oval(x - s * r * 0.3 - r * 0.16, y + r * 0.3, x - s * r * 0.3 + r * 0.16, y + r * 0.52, mix(skin, (214, 104, 92), 0.3), False)
    p.line([(x + s * r * 0.08, y + r * (0.66 - mouth * 0.06)), (x + s * r * 0.3, y + r * (0.68 + mouth * 0.05)), (x + s * r * 0.56, y + r * (0.64 - mouth * 0.1))], (124, 52, 50), r * 0.09)


def glasses(p, x, y, r, look=1, c=(60, 50, 46)):
    for ex in (0.04, 0.62):
        q = x + look * r * ex
        p.d.ellipse(((q - r * 0.27) * K, (y - r * 0.3) * K, (q + r * 0.27) * K, (y + r * 0.2) * K), outline=c, width=round(r * 0.09 * K))
    p.line([(x - look * r * 0.24, y - r * 0.06), (x - look * r * 0.8, y)], c, r * 0.08)


def moustache(p, x, y, r, c, look=1, w=1.0):
    q = x + look * r * 0.32
    p.poly([(q, y + r * 0.42), (q + r * 0.42 * w, y + r * 0.5), (q + r * 0.56 * w, y + r * 0.74), (q + r * 0.2, y + r * 0.7), (q, y + r * 0.62), (q - r * 0.2, y + r * 0.7), (q - r * 0.56 * w, y + r * 0.74), (q - r * 0.42 * w, y + r * 0.5)], c)


def legs(p, x, top, w, c, shoe=(58, 38, 32), y=206, skirt=False, sock=None):
    if skirt:
        p.poly([(x - w * 0.9, top), (x + w * 0.9, top), (x + w * 1.12, y - 40), (x - w * 1.12, y - 40)], c)
        p.line([(x + w * 0.3, top + 6), (x + w * 0.44, y - 42)], dark(c), 1.4)
        for s in (-1, 1):
            p.poly([(x + s * w * 0.42 - 5, y - 40), (x + s * w * 0.42 + 5, y - 40), (x + s * w * 0.42 + 4, y - 8), (x + s * w * 0.42 - 4, y - 8)], sock or (60, 52, 60))
    else:
        for s in (-1, 1):
            p.poly([(x + (0 if s > 0 else -w), top), (x + (w if s > 0 else 0), top), (x + s * w * 0.62 + w * 0.42, y - 8), (x + s * w * 0.62 - w * 0.42, y - 8)], c)
            p.line([(x + s * w * 0.6, top + 12), (x + s * w * 0.62, y - 12)], dark(c, 0.25), 1.3)
    for s in (-1, 1):
        q = x + s * w * (0.42 if skirt else 0.62)
        p.poly([(q - 7, y - 10), (q + 5, y - 10), (q + 13, y - 4), (q + 13, y), (q - 8, y)], shoe)
        p.line([(q - 7, y - 1), (q + 12, y - 1)], dark(shoe, 0.5), 2)


def coat(p, x, y, hem, sh, wa, c, open_=None, buttons=0, collar=None):
    """Oberkörper: Schulterhöhe y, Saum hem, halbe Schulterbreite sh, halbe Saumbreite wa."""
    p.poly([(x - sh * 0.42, y - 3), (x + sh * 0.42, y - 3), (x + sh, y + 7), (x + wa, hem), (x - wa, hem), (x - sh, y + 7)], c)
    p.tone([(x + sh * 0.5, y + 6), (x + sh * 0.92, y + 10), (x + wa * 0.93, hem - 2), (x + wa * 0.55, hem - 2)], dark(c, 0.2))
    p.tone([(x - sh * 0.86, y + 9), (x - sh * 0.62, y + 6), (x - wa * 0.72, hem - 3), (x - wa * 0.9, hem - 3)], bright(c, 0.12))
    if open_:
        p.poly([(x - sh * 0.24, y - 3), (x + sh * 0.34, y - 3), (x + sh * 0.2, hem - 2), (x - sh * 0.02, hem - 2)], open_)
    if collar:
        p.poly([(x - sh * 0.46, y - 4), (x - sh * 0.1, y - 5), (x + sh * 0.02, y + 16), (x - sh * 0.3, y + 10)], collar)
        p.poly([(x + sh * 0.46, y - 4), (x + sh * 0.12, y - 5), (x + sh * 0.02, y + 16), (x + sh * 0.36, y + 10)], collar)
    for i in range(buttons):
        q = y + 20 + i * (hem - y - 24) / max(1, buttons)
        p.oval(x + sh * 0.12 - 1.8, q - 1.8, x + sh * 0.12 + 1.8, q + 1.8, (222, 178, 104), False)


def arm(p, x, y, pts, c, w=13, hand=SKIN, cuff=None):
    """Ärmel als Linienzug vom Schultergelenk zur Hand."""
    q = [(x, y), *pts]
    p.line(q, INK, w + 3)
    p.oval(x - w / 2 - 1.5, y - w / 2 - 1.5, x + w / 2 + 1.5, y + w / 2 + 1.5, INK, False)
    p.line(q, c, w)
    p.oval(x - w / 2, y - w / 2, x + w / 2, y + w / 2, c, False)
    for a in pts[:-1]:
        p.oval(a[0] - w / 2, a[1] - w / 2, a[0] + w / 2, a[1] + w / 2, c, False)
    hx, hy = pts[-1]
    if cuff:
        p.oval(hx - w * 0.56, hy - w * 0.56, hx + w * 0.56, hy + w * 0.56, cuff)
    p.oval(hx - w * 0.42, hy - w * 0.36, hx + w * 0.5, hy + w * 0.5, hand)


def sheet(p, x, y, w, h, c=(236, 226, 204), a=0.0):
    ca, sa = math.cos(a), math.sin(a)
    q = [(x + ca * u - sa * v, y + sa * u + ca * v) for u, v in ((0, 0), (w, 0), (w, h), (0, h))]
    p.poly(q, c)
    for v in range(5, h - 3, 5):
        p.line([(x + ca * 3 - sa * v, y + sa * 3 + ca * v), (x + ca * (w - 4) - sa * v, y + sa * (w - 4) + ca * v)], mix(c, (90, 70, 60), 0.5), 0.9)


def quast():
    """Wie k4-quast: sandfarbenes Haar, hellblaue Krawatte, graue Weste, dunkle Jacke, Augenringe."""
    p = Pen()
    x, c = 64, (46, 46, 58)
    legs(p, x, 128, 22, (44, 46, 56), (30, 26, 30))
    coat(p, x, 62, 134, 32, 34, c, (112, 112, 122), 0, None)
    p.poly([(x - 9, 60), (x + 14, 60), (x + 5, 84)], (232, 230, 222))
    p.poly([(x, 62), (x + 8, 62), (x + 8, 88), (x + 4, 96), (x, 88)], (142, 186, 206))
    p.line([(x - 9, 60), (x + 2, 98)], dark(c), 3)
    p.line([(x + 14, 60), (x + 6, 98)], dark(c), 3)
    p.poly([(x - 7, 52), (x + 12, 52), (x + 12, 63), (x - 7, 63)], dark(SKIN, 0.1))
    skin = mix(SKIN, (206, 178, 160), 0.6)
    face(p, x + 3, 36, 20, skin, 1, (150, 128, 92), 0.75, 0.9, -0.9, False)
    for ex in (0.02, 0.6):
        p.line([(x + 3 + 20 * ex - 4, 40), (x + 3 + 20 * ex + 3, 40)], mix(skin, (110, 84, 120), 0.5), 1.3)
    hair = (190, 168, 118)
    p.poly([(x - 16, 34), (x - 17, 20), (x - 8, 11), (x + 8, 9), (x + 19, 15), (x + 21, 25), (x + 12, 18), (x - 4, 19), (x - 10, 34)], hair)
    p.line([(x - 6, 14), (x + 14, 14)], bright(hair, 0.4), 1.6)
    arm(p, x - 30, 74, [(x - 34, 104), (x - 10, 116)], c, 14, cuff=(232, 230, 222))
    arm(p, x + 31, 74, [(x + 36, 104), (x + 12, 117)], dark(c, 0.12), 14, cuff=(232, 230, 222))
    return p.done()


def rux():
    """Wie k2-rux: dunkelblaue Uniform, Schirmmütze mit Plakette, große Ohren, heller Schal."""
    p = Pen()
    x, c = 62, (40, 48, 96)
    legs(p, x, 126, 20, (40, 44, 66), (30, 26, 30))
    coat(p, x, 64, 132, 27, 29, c, None, 0, None)
    for yy in (84, 100, 116):
        for dx in (-5, 9):
            p.oval(x + dx - 1.8, yy - 1.8, x + dx + 1.8, yy + 1.8, (222, 178, 104), False)
    face(p, x + 3, 38, 18, SKIN, 1, (74, 56, 50), 0.45, 1.0, 0.1, False)
    for ex, sh in ((-15, 0.05), (20, 0.25)):
        p.oval(x + ex - 5, 31, x + ex + 5, 48, dark(SKIN, sh))
        p.oval(x + ex - 2, 36, x + ex + 2, 44, dark(SKIN, sh + 0.22), False)
    p.poly([(x - 13, 56), (x + 17, 56), (x + 20, 68), (x - 16, 68)], (228, 218, 188))
    for q in (60, 64):
        p.line([(x - 14, q), (x + 18, q)], (184, 170, 134), 1.2)
    p.poly([(x - 21, 19), (x - 15, 9), (x + 4, 4), (x + 22, 9), (x + 27, 19), (x + 4, 20)], c)
    p.poly([(x - 18, 19), (x + 24, 19), (x + 23, 27), (x - 17, 27)], (22, 22, 38))
    p.poly([(x - 15, 26), (x + 22, 26), (x + 28, 32), (x - 10, 31)], (18, 16, 24))
    p.poly([(x + 1, 10), (x + 8, 10), (x + 8, 18), (x + 1, 18)], (222, 178, 104))
    arm(p, x - 25, 76, [(x - 31, 104), (x - 22, 128)], c, 12)
    # Finger an den Lippen
    arm(p, x + 25, 76, [(x + 38, 90), (x + 23, 62)], dark(c, 0.1), 12)
    p.line([(x + 23, 60), (x + 17, 50)], INK, 5)
    p.line([(x + 23, 60), (x + 17, 50)], SKIN, 3)
    # Schlüsselbund
    p.d.ellipse(((x - 28) * K, 128 * K, (x - 14) * K, 142 * K), outline=(222, 178, 104), width=2 * K)
    for i, (dx, ln) in enumerate(((-26, 15), (-21, 19), (-16, 13))):
        p.line([(x + dx, 140), (x + dx - 1 + i, 140 + ln)], INK, 4)
        p.line([(x + dx, 140), (x + dx - 1 + i, 140 + ln)], (196, 156, 82), 2.2)
        p.line([(x + dx, 140 + ln - 2), (x + dx + 4, 140 + ln - 2)], (196, 156, 82), 2)
    return p.done()


def boysen():
    """Wie k3-boysen: weiße Mütze, blonder Zopf, Zopfpullover, rostrote Latzhose, Gummistiefel."""
    p = Pen(140)
    x, c, wool = 68, (182, 72, 48), (226, 214, 184)
    for s in (-1, 1):
        p.poly([(x + (0 if s > 0 else -27), 124), (x + (27 if s > 0 else 0), 124), (x + s * 16 + 12, 174), (x + s * 16 - 12, 174)], c)
        p.poly([(x + s * 16 - 11, 172), (x + s * 16 + 11, 172), (x + s * 16 + 12, 198), (x + s * 16 + 18, 206), (x + s * 16 - 12, 206)], (48, 62, 72))
        p.line([(x + s * 16 - 7, 176), (x + s * 16 - 7, 198)], (92, 112, 122), 2)
    coat(p, x, 66, 128, 35, 30, wool, None, 0, None)
    for dx in (-26, -20, 22, 28):
        for yy in range(78, 120, 7):
            p.line([(x + dx - 2, yy), (x + dx + 2, yy + 4)], (184, 170, 138), 1.2)
    p.poly([(x - 18, 84), (x + 22, 84), (x + 28, 134), (x - 28, 134)], c)
    p.poly([(x - 7, 92), (x + 11, 92), (x + 11, 106), (x - 7, 106)], dark(c, 0.14))
    p.line([(x - 16, 86), (x - 12, 66)], c, 6)
    p.line([(x + 20, 86), (x + 16, 66)], c, 6)
    for dx in (-15, 19):
        p.oval(x + dx - 2.6, 85, x + dx + 2.6, 90, (222, 178, 104))
    p.poly([(x - 14, 55), (x + 18, 55), (x + 21, 70), (x - 17, 70)], bright(wool, 0.3))
    for i in range(6):
        p.line([(x - 12 + i * 6, 57), (x - 14 + i * 6.4, 68)], (184, 170, 138), 1)
    hair = (206, 180, 122)
    p.poly([(x - 20, 46), (x - 22, 26), (x - 10, 16), (x + 12, 16), (x + 4, 30), (x - 8, 48)], hair)
    face(p, x + 3, 39, 21, mix(SKIN, (212, 116, 92), 0.28), 1, (166, 134, 84), 0, 1.0, 1.6)
    p.poly([(x + 6, 50), (x + 20, 49), (x + 15, 58), (x + 9, 57)], (96, 30, 34))
    p.poly([(x + 7, 50), (x + 19, 49), (x + 17, 53), (x + 9, 53)], (250, 246, 236), False)
    for i in range(6):
        p.oval(x - 25 + i * 0.6, 44 + i * 9, x - 13 + i * 0.6, 56 + i * 9, mix(hair, (150, 122, 74), 0.2 * (i % 2)))
    p.poly([(x - 21, 100), (x - 11, 100), (x - 13, 112), (x - 20, 112)], hair)
    p.line([(x - 21, 101), (x - 11, 101)], (170, 54, 44), 3)
    p.poly([(x - 20, 26), (x - 22, 14), (x - 8, 6), (x + 16, 5), (x + 28, 11), (x + 26, 23), (x + 4, 21)], (240, 234, 220))
    p.poly([(x - 20, 27), (x + 25, 22), (x + 26, 27), (x - 19, 32)], (24, 30, 48))
    p.poly([(x + 4, 27), (x + 26, 25), (x + 33, 31), (x + 12, 33)], (20, 20, 28))
    p.oval(x + 7, 14, x + 14, 21, (222, 178, 104))
    arm(p, x - 33, 80, [(x - 46, 106), (x - 29, 124)], wool, 15)
    # Winkender Arm
    arm(p, x + 33, 80, [(x + 53, 66), (x + 56, 40)], dark(wool, 0.1), 14)
    for i in range(4):
        p.line([(x + 53 + i * 3, 38), (x + 50 + i * 4, 30 + abs(i - 1.5))], INK, 4)
        p.line([(x + 53 + i * 3, 38), (x + 50 + i * 4, 30 + abs(i - 1.5))], SKIN, 2.6)
    return p.done()


def matthes():
    """Wie k4-matthes: grauer Bob, Bleistift hinterm Ohr, dunkelblaues Hemd, weiße Schürze, rosa Handschuhe."""
    p = Pen()
    x, c, glove = 62, (38, 50, 86), (236, 126, 110)
    legs(p, x, 126, 20, (52, 48, 52), (70, 84, 70))
    coat(p, x, 64, 132, 28, 29, c, None, 0, dark(c, 0.2))
    p.poly([(x - 15, 76), (x + 19, 76), (x + 26, 160), (x - 24, 160)], (226, 230, 224))
    p.line([(x - 13, 76), (x - 7, 60)], (226, 230, 224), 4)
    p.line([(x + 17, 76), (x + 11, 60)], (226, 230, 224), 4)
    p.poly([(x - 5, 54), (x + 9, 54), (x + 9, 65), (x - 5, 65)], dark(SKIN, 0.1))
    grey, hi = (142, 142, 146), (190, 190, 190)
    p.poly([(x - 17, 52), (x - 20, 28), (x - 10, 14), (x + 12, 13), (x + 24, 26), (x + 23, 50), (x + 14, 54), (x - 8, 56)], dark(grey, 0.2))
    face(p, x + 3, 38, 18, SKIN, 1, (84, 78, 80), 0.2, 0.85, -0.2)
    p.poly([(x - 17, 50), (x - 20, 27), (x - 9, 13), (x + 12, 12), (x + 24, 24), (x + 24, 34), (x + 10, 24), (x - 4, 27), (x - 9, 50)], grey)
    p.line([(x - 12, 22), (x + 10, 16)], hi, 2)
    p.line([(x + 12, 30), (x + 30, 21)], INK, 4)
    p.line([(x + 12, 30), (x + 29, 21.5)], (240, 214, 150), 2.4)
    arm(p, x - 27, 76, [(x - 38, 98), (x - 20, 110)], c, 13, hand=glove, cuff=glove)
    arm(p, x + 27, 76, [(x + 40, 96), (x + 34, 74)], dark(c, 0.1), 13, hand=glove, cuff=glove)
    p.poly([(x + 30, 72), (x + 36, 52), (x + 44, 44), (x + 47, 56), (x + 42, 72), (x + 47, 82), (x + 34, 80)], (156, 178, 182))
    p.line([(x + 37, 70), (x + 44, 50)], (218, 230, 226), 1.8)
    p.oval(x + 41, 49, x + 44, 52, INK, False)
    return p.done()


def sommer(sit=False):
    p = Pen()
    x, c = 62, (176, 92, 70)
    y = 0
    if sit:
        p.poly([(x - 16, 124), (x + 24, 124), (x + 42, 134), (x + 40, 148), (x - 16, 146)], (70, 62, 76))
        for s in (0, 1):
            p.poly([(x + 26 + s * 9, 140), (x + 36 + s * 9, 140), (x + 34 + s * 9, 188), (x + 26 + s * 9, 188)], (64, 54, 62) if s else (52, 44, 54))
            q = x + 30 + s * 9
            p.poly([(q - 6, 187), (q + 4, 187), (q + 13, 193), (q + 13, 197), (q - 6, 197)], (92, 46, 42))
    else:
        legs(p, x, 122, 18, (70, 62, 76), (92, 46, 42), skirt=True)
    coat(p, x, 66, 134 if not sit else 140, 25, 25, c, (236, 226, 204), 2, dark(c, 0.16))
    p.poly([(x - 4, 56), (x + 9, 56), (x + 9, 67), (x - 4, 67)], dark(SKIN, 0.1))
    p.poly([(x - 18, 56), (x - 21, 34), (x - 12, 16), (x + 6, 11), (x + 20, 18), (x + 24, 34), (x + 21, 54), (x + 12, 58), (x - 8, 60)], (112, 58, 40))
    face(p, x + 3, 39, 17.5, SKIN, 1, (96, 52, 38), 0, 0.75, 1.0)
    p.poly([(x - 16, 44), (x - 17, 26), (x - 4, 15), (x + 12, 15), (x + 21, 26), (x + 21, 34), (x + 10, 25), (x - 3, 28), (x - 9, 46)], (134, 72, 46))
    p.line([(x - 10, 22), (x + 8, 18)], (182, 108, 66), 1.8)
    glasses(p, x + 3, 39, 17.5, 1, (44, 38, 48))
    p.poly([(x - 14, 64), (x + 18, 64), (x + 16, 73), (x - 12, 73)], (244, 200, 96))
    p.poly([(x + 8, 70), (x + 17, 70), (x + 15, 92), (x + 9, 92)], (228, 178, 78))
    # Klemmbrett
    arm(p, x - 24, 78, [(x - 30, 104), (x - 4, 114)], c, 12)
    p.poly([(x + 0, 92), (x + 26, 88), (x + 30, 122), (x + 4, 126)], (104, 70, 48))
    sheet(p, x + 3, 95, 22, 25, a=-0.14)
    arm(p, x + 24, 78, [(x + 35, 98), (x + 25, 110)], dark(c, 0.1), 12)
    p.line([(x + 25, 108), (x + 16, 98)], (40, 60, 92), 2.4)
    return p.done()


def tidemann(step=False):
    """Zum ersten Mal ganz: kerzengerade, Strickjacke, Dutt mit Bleistift."""
    p = Pen()
    x, c = 62, (116, 44, 54)
    legs(p, x, 124, 18, (72, 74, 84), (40, 32, 36), skirt=True, sock=(120, 112, 112))
    coat(p, x, 66, 134, 24, 24, c, (238, 230, 212), 4, (238, 230, 212))
    p.poly([(x - 4, 55), (x + 8, 55), (x + 8, 67), (x - 4, 67)], dark(SKIN, 0.12))
    grey, hi = (150, 146, 148), (196, 192, 190)
    p.oval(x - 14, 1, x + 8, 20, grey)
    for q in range(3):
        p.d.arc(((x - 11 + q * 3) * K, (4 + q * 2) * K, (x + 5 - q * 2) * K, (17 - q) * K), 180, 400, fill=hi, width=K)
    p.line([(x - 18, 5), (x + 14, 15)], INK, 4.4)
    p.line([(x - 18, 5), (x + 12, 14.4)], (232, 178, 84), 2.6)
    p.oval(x - 21, 2, x - 16, 7, (216, 120, 112))
    p.poly([(x - 16, 48), (x - 19, 32), (x - 11, 18), (x + 6, 14), (x + 19, 22), (x + 21, 32), (x + 6, 26), (x - 6, 31), (x - 9, 48)], grey)
    face(p, x + 3, 40, 17, mix(SKIN, (226, 190, 170), 0.5), 1, (120, 114, 116), 0.3, 0.8, -0.3)
    p.poly([(x - 16, 42), (x - 18, 30), (x - 8, 19), (x + 8, 17), (x + 20, 25), (x + 19, 31), (x + 5, 26), (x - 7, 31), (x - 10, 42)], grey)
    p.line([(x - 12, 26), (x + 10, 20)], hi, 1.6)
    glasses(p, x + 3, 40, 17, 1, (70, 52, 44))
    p.oval(x + 2, 68, x + 8, 75, (222, 178, 104))
    if step:
        arm(p, x - 23, 78, [(x - 28, 106), (x - 12, 122)], c, 12)
        arm(p, x + 23, 78, [(x + 28, 106), (x + 12, 122)], dark(c, 0.1), 12)
        sheet(p, x - 14, 108, 28, 20, (232, 204, 204))
    else:
        arm(p, x - 23, 78, [(x - 29, 104), (x - 26, 128)], c, 12)
        arm(p, x + 23, 78, [(x + 30, 100), (x + 46, 112)], dark(c, 0.1), 12)
    return p.done()


def schenk():
    p = Pen()
    x, c = 62, (38, 46, 66)
    legs(p, x, 136, 21, (34, 38, 50), (32, 28, 32))
    coat(p, x, 64, 152, 30, 34, c, None, 0, dark(c, 0.2))
    for yy in (86, 104, 122, 138):
        p.oval(x + 1.4, yy - 2.2, x + 5.8, yy + 2.2, (222, 178, 104))
    p.poly([(x - 7, 54), (x + 12, 54), (x + 12, 67), (x - 7, 67)], (150, 146, 140))
    face(p, x + 3, 38, 19, mix(SKIN, (212, 116, 92), 0.15), 1, (120, 76, 44), 0.25, 1.15, 0)
    moustache(p, x + 3, 38, 19, (150, 92, 48), 1, 1.15)
    p.poly([(x - 16, 38), (x - 17, 26), (x - 8, 24), (x - 10, 38)], (128, 124, 122))
    p.poly([(x - 22, 20), (x - 14, 8), (x + 8, 5), (x + 26, 10), (x + 25, 20), (x + 4, 19)], c)
    p.poly([(x - 18, 20), (x + 22, 18), (x + 23, 26), (x - 17, 28)], dark(c, 0.3))
    p.poly([(x + 2, 26), (x + 23, 25), (x + 31, 31), (x + 10, 32)], (18, 18, 24))
    p.oval(x + 7, 9, x + 14, 16, (222, 178, 104))
    arm(p, x - 28, 78, [(x - 35, 108), (x - 26, 134)], c, 14)
    arm(p, x + 28, 78, [(x + 40, 100), (x + 24, 110)], dark(c, 0.1), 14)
    # Thermoskanne
    p.poly([(x + 16, 92), (x + 28, 92), (x + 28, 122), (x + 16, 122)], (150, 54, 46))
    p.poly([(x + 17, 85), (x + 27, 85), (x + 27, 93), (x + 17, 93)], (196, 200, 200))
    p.line([(x + 19, 96), (x + 19, 118)], (214, 120, 96), 1.8)
    p.oval(x + 20, 104, x + 31, 114, SKIN)
    return p.done()


def crop_to(im, y1=None):
    b = im.getbbox()
    return im.crop((b[0], b[1], b[2], y1 or b[3]))


def people():
    p = OUT / "props"
    crop_to(quast(), 122).save(p / "k5-quast.png", optimize=True)
    crop_to(rux()).save(p / "k5-rux.png", optimize=True)
    crop_to(boysen()).save(p / "k5-boysen.png", optimize=True)
    crop_to(matthes(), 96).save(p / "k5-matthes.png", optimize=True)
    crop_to(sommer(True)).save(p / "k5-sommer-bank.png", optimize=True)
    crop_to(sommer(), 122).save(p / "k5-sommer.png", optimize=True)
    crop_to(tidemann(), 128).save(p / "k5-tidemann.png", optimize=True)
    crop_to(tidemann(True)).save(p / "k5-tidemann-saal.png", optimize=True)
    crop_to(schenk()).save(p / "k5-schenk.png", optimize=True)


# ------------------------------------------------------------------ Requisiten und Gegenstände
LETTERS = {
    "D": ["110", "101", "101", "101", "110"], "O": ["111", "101", "101", "101", "111"],
    "F": ["111", "100", "110", "100", "100"], "R": ["110", "101", "110", "101", "101"],
    "1": ["010", "110", "010", "010", "111"], "2": ["111", "001", "111", "100", "111"],
}


def word(d, x, y, text, c):
    for ch in text:
        if ch != " ":
            for r, row in enumerate(LETTERS[ch]):
                for q, v in enumerate(row):
                    if v == "1":
                        d.point((x + q, y + r), fill=c)
        x += 4 if ch != " " else 2


def flap(text, hot):
    im = Image.new("RGBA", (33, 12), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for x0, x1 in ((0, 15), (17, 32)):
        d.rectangle((x0, 0, x1, 11), fill=(236, 226, 204) if hot else (206, 196, 168), outline=(70, 58, 44))
    word(d, 5, 3, text[:2], (151, 53, 46) if hot else (30, 28, 34))
    word(d, 21, 3, text[2:], (30, 28, 34))
    d.line((1, 6, 14, 6), fill=(160, 146, 118))
    d.line((18, 6, 31, 6), fill=(160, 146, 118))
    word(d, 5, 3, text[:2], (151, 53, 46) if hot else (30, 28, 34))
    word(d, 21, 3, text[2:], (30, 28, 34))
    return im


def paper(w, h, c, rows, stamp=False):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, w - 1, h - 1), fill=(*c, 255), outline=(58, 46, 36, 255))
    for y in rows:
        d.line((3, y, w - 5 - (y * 7) % 8, y), fill=mix(c, (60, 48, 44), 0.6))
    if stamp:
        d.ellipse((w - 15, h - 12, w - 3, h - 4), outline=(151, 53, 46, 255))
        d.ellipse((w - 13, h - 10, w - 5, h - 6), outline=(151, 53, 46, 255))
    return im


WHITE, YELLOW, PINK = (240, 234, 218), (236, 206, 112), (232, 168, 172)


def things():
    p = OUT / "props"
    big = lambda im, k: im.resize((im.width * k, im.height * k), Image.NEAREST)
    big(flap("DO11", False), CELL).save(p / "k5-do.png", optimize=True)
    big(flap("FR12", True), CELL).save(p / "k5-fr.png", optimize=True)
    # Freitagsblech im Fallblattwerk
    im = Image.new("RGBA", (9, 19), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 8, 18), fill=(236, 226, 204), outline=(70, 58, 44))
    d.line((0, 9, 8, 9), fill=(120, 104, 80))
    d.rectangle((2, 3, 6, 6), fill=(151, 53, 46))
    big(im, CELL).save(p / "k5-blech.png", optimize=True)
    # Eingangskorb, leer und mit Widerspruch
    for name, full in (("k5-korb", False), ("k5-korb-voll", True)):
        im = Image.new("RGBA", (34, 20), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        if full:
            for i, c in enumerate((PINK, YELLOW, WHITE)):
                d.rectangle((6, 7 - i * 2, 27, 11 - i * 2), fill=c, outline=(58, 46, 36))
        d.polygon([(0, 8), (33, 8), (30, 19), (3, 19)], fill=(74, 82, 90), outline=(20, 24, 32))
        for x in range(4, 31, 4):
            d.line((x, 9, x, 18), fill=(30, 36, 44))
        d.line((1, 8, 32, 8), fill=(150, 160, 162))
        big(im, 3).save(p / f"{name}.png", optimize=True)
    # Verlustanzeige auf dem Tisch
    big(paper(26, 9, WHITE, (3, 6)), 3).save(p / "k5-verlust.png", optimize=True)
    # Tagslicht im Ratssaal: dieselben Fenster am Morgen
    window(True).quantize(96, dither=Image.Dither.NONE).save(p / "k5-fenster-tag.png", optimize=True)
    # Hafenplatz am Morgen, wenn man nach dem Ende weiter umhergeht
    hafen(True).quantize(96, dither=Image.Dither.NONE).save(p / "k5-morgen.png", optimize=True)

    items = OUT / "items"

    def icon(im, name, size=80):
        k = min(size / im.width, size / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.NEAREST)
        o = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        o.paste(im, ((size - im.width) // 2, (size - im.height) // 2), im)
        o.save(items / f"{name}.png", optimize=True)

    def fan(colors, n=5):
        im = Image.new("RGBA", (38, 38), (0, 0, 0, 0))
        for i, c in enumerate(colors):
            q = paper(26, 32, c, (6, 10, 14, 18))
            im.alpha_composite(q, (12 - i * n, i * 3 if n > 3 else 5 - i))
        return im

    s = Image.new("RGBA", (34, 34), (0, 0, 0, 0))
    d = ImageDraw.Draw(s)
    d.ellipse((11, 2, 22, 13), fill=(134, 62, 44), outline=(32, 18, 20))
    d.line((14, 5, 16, 4), fill=(222, 150, 116))
    d.rectangle((14, 12, 19, 20), fill=(110, 48, 38), outline=(32, 18, 20))
    d.rectangle((6, 20, 27, 26), fill=(196, 156, 82), outline=(60, 44, 30))
    d.line((7, 21, 26, 21), fill=(240, 208, 134))
    d.ellipse((7, 27, 26, 32), outline=(151, 53, 46))
    icon(s, "k5-stempel")
    m = fan((PINK, (54, 54, 78), YELLOW, WHITE), 4)
    icon(m, "k5-vordruck")
    icon(paper(28, 34, WHITE, (6, 10, 14, 18, 26)), "k5-weiss")
    icon(paper(28, 34, YELLOW, (6, 10, 14, 18, 26)), "k5-gelb")
    icon(paper(28, 34, PINK, (6, 10, 14, 18, 26)), "k5-rosa")
    icon(fan((PINK, YELLOW, WHITE)), "k5-widerspruch")
    im = Image.new("RGBA", (38, 34), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i in range(6):
        d.rectangle((4 + i % 2, 22 - i * 3, 33 + i % 2, 31 - i * 3), fill=mix(PINK, (150, 84, 92), (5 - i) * 0.09), outline=(84, 44, 52))
    d.line((18, 6, 18, 31), fill=(196, 182, 148), width=2)
    d.line((4, 12, 34, 12), fill=(196, 182, 148), width=2)
    icon(im, "k5-durchschlaege")
    im = Image.new("RGBA", (30, 36), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle((2, 3, 27, 34), fill=(222, 212, 186), outline=(70, 58, 44))
    d.line((2, 18, 27, 18), fill=(120, 104, 80))
    for x in (6, 22):
        d.rectangle((x, 0, x + 2, 5), fill=(196, 156, 82), outline=(60, 44, 30))
    for i, ch in enumerate("FR"):
        for r, row in enumerate(LETTERS[ch]):
            for q, v in enumerate(row):
                if v == "1":
                    d.rectangle((5 + i * 11 + q * 3, 9 + r * 3, 7 + i * 11 + q * 3, 11 + r * 3), fill=(151, 53, 46))
    icon(im, "k5-freitag")
    im = Image.new("RGBA", (34, 34), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.arc((14, 14, 32, 34), 200, 380, fill=(24, 24, 30), width=2)
    d.rounded_rectangle((5, 10, 23, 30), 3, fill=(38, 66, 66), outline=(14, 22, 26))
    d.line((7, 12, 21, 12), fill=(104, 148, 140))
    d.ellipse((9, 13, 19, 23), fill=(190, 62, 48), outline=(50, 18, 20))
    d.point((12, 16), fill=(255, 196, 176))
    d.rectangle((12, 4, 16, 10), fill=(196, 156, 82), outline=(60, 44, 30))
    icon(im, "k5-taste")


ROOMS = {"k5-hafenplatz": lambda: hafen(False), "k5-schluss": schluss, "k5-fundbuero": fundbuero, "k5-ratssaal": ratssaal, "k5-uhrenboden": uhrenboden, "k5-laterne": laterne}


def main():
    for name, make in ROOMS.items():
        save(make(), name)
    people()
    things()
    print("Kapitel 5:", sum(f.stat().st_size for f in OUT.rglob("k5-*")) // 1024, "KB")


if __name__ == "__main__":
    main()
