#!/usr/bin/env python3
"""Platzhaltergrafik für Kapitel 4: vier Räume, Requisiten, Gegenstände.

Aufruf: python3 tools/art_k4.py   (Python 3, Pillow, numpy)

ALLES HIER IST PLATZHALTER, bis James eigene Bilder liefert (design/handoff/K4-ART.md).
Wände, Geräte und Figuren sind gezeichnet. Einzelne Stücke (Böden, Tür, Hafenblick, Fischauslage, Lampen)
sind Ausschnitte aus den freigegebenen Räumen in design/rooms, damit Farbe und Körnung passen.
"""
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "design" / "rooms", ROOT / "public" / "art"
W, H = 1672, 941
C = 3  # Kantenlänge eines Bildpunkts
CLEAR = (0, 0, 0, 0)
rng = np.random.default_rng(1978)


def src(name: str) -> Image.Image:
    return Image.open(SRC / f"{name}.webp").convert("RGB")


FUND, FUNK, TOR, TURM, PLATZ = (src(n) for n in ("fundbuero", "funkwerkstatt", "hafentor", "leuchtturm", "hafenplatz"))


def cut(img, box, poly=None):
    """Ausschnitt; poly in Quellkoordinaten macht den Rest durchsichtig."""
    o = img.crop(box).convert("RGBA")
    if poly:
        m = Image.new("L", o.size, 0)
        ImageDraw.Draw(m).polygon([(x - box[0], y - box[1]) for x, y in poly], fill=255)
        o.putalpha(m)
    return o


def put(im, piece, xy):
    im.paste(piece, xy, piece if piece.mode == "RGBA" else None)


def noise(w, h, cell, amount):
    n = rng.normal(0, amount, (h // cell + 1, w // cell + 1))
    return np.kron(n, np.ones((cell, cell)))[:h, :w]


def wall(w, h, base, tile=None, grout=0.72, amount=0.05, brick=False):
    """Fläche mit Pixelkorn und Fugen."""
    a = np.ones((h, w)) + noise(w, h, C, amount) + noise(w, h, C * 5, amount * 0.7) + noise(w, h, C * 24, amount * 0.6)
    if tile:
        tw, th = tile
        yy, xx = np.mgrid[0:h, 0:w]
        row = yy // th
        shift = (row % 2) * (tw // 2) if brick else 0
        per = np.kron(rng.normal(0, 0.05, (h // th + 1, w // tw + 2)), np.ones((th, tw)))[:h, :w]
        a += per
        gx, gy = (xx + shift) % tw, yy % th
        a[(gx < C) | (gy < C)] *= grout
        a[((gx >= C) & (gx < 2 * C)) | ((gy >= C) & (gy < 2 * C))] *= 1.1
    rgb = np.clip(a[..., None] * np.array(base, float), 0, 255)
    return Image.fromarray(rgb.astype("uint8"))


def light(im, lamps, ambient=0.5, box=None, cold=(0.92, 1.0, 1.12), warm=(1.5, 1.12, 0.66)):
    """Warme Lichtkegel auf kalter Fläche, in Stufen statt weich."""
    a = np.asarray(im.convert("RGB")).astype(float)
    x0, y0, x1, y1 = box or (0, 0, im.width, im.height)
    yy, xx = np.mgrid[y0:y1, x0:x1]
    g = np.zeros(xx.shape)
    for x, y, r, s in lamps:
        g = np.maximum(g, s * np.clip(1 - np.hypot(xx - x, (yy - y) * 0.9) / r, 0, 1) ** 1.4)
    g += noise(g.shape[1], g.shape[0], C, 0.022)
    g = np.clip(np.round(g * 12) / 12, 0, 1)[..., None]
    f = ambient * np.array(cold) * (1 - g) + (ambient + 0.75 * g) * np.array(warm) * g
    a[y0:y1, x0:x1] = np.clip(a[y0:y1, x0:x1] * f, 0, 255)
    return Image.fromarray(a.astype("uint8"))


def tint(im, mul, gray=0.0):
    a = np.asarray(im.convert("RGB")).astype(float)
    lum = a.mean(axis=2, keepdims=True)
    a = (a * (1 - gray) + lum * gray) * np.array(mul)
    o = Image.fromarray(np.clip(a, 0, 255).astype("uint8"))
    if im.mode == "RGBA":
        o = o.convert("RGBA")
        o.putalpha(im.getchannel("A"))
    return o


class Pix:
    """Zeichnet in Bildpunkten zu je C Plattenpixeln, mit dunkler Kontur und Korn."""

    def __init__(self, w, h, cell=C):
        self.c = cell
        self.im = Image.new("RGBA", (math.ceil(w / cell), math.ceil(h / cell)), CLEAR)
        self.d = ImageDraw.Draw(self.im)

    def s(self, pts):
        return [tuple(round(v / self.c) for v in p) for p in pts]

    def box(self, x0, y0, x1, y1, fill, line=(16, 18, 24), hi=None, lo=None):
        (a, b), (c, d) = self.s([(x0, y0), (x1, y1)])
        self.d.rectangle((a, b, c - 1, d - 1), fill=fill, outline=line)
        if hi and c - a > 3 and d - b > 3:
            self.d.line((a + 1, b + 1, c - 2, b + 1), fill=hi)
            self.d.line((a + 1, b + 1, a + 1, d - 2), fill=hi)
        if lo and c - a > 3 and d - b > 3:
            self.d.line((a + 1, d - 2, c - 2, d - 2), fill=lo)
            self.d.line((c - 2, b + 1, c - 2, d - 2), fill=lo)

    def poly(self, pts, fill, line=(16, 18, 24)):
        self.d.polygon(self.s(pts), fill=fill, outline=line)

    def line(self, pts, fill, w=C):
        self.d.line(self.s(pts), fill=fill, width=max(1, round(w / self.c)))

    def oval(self, x0, y0, x1, y1, fill, line=(16, 18, 24)):
        (a, b), (c, d) = self.s([(x0, y0), (x1, y1)])
        self.d.ellipse((a, b, c, d), fill=fill, outline=line)

    def out(self, grain=0.07):
        a = np.asarray(self.im).astype(float).copy()
        a[..., :3] = np.clip(a[..., :3] * (1 + rng.normal(0, grain, a.shape[:2]))[..., None], 0, 255)
        i = Image.fromarray(a.astype("uint8"))
        return i.resize((i.width * self.c, i.height * self.c), Image.NEAREST)


def crate(w, h, hue=(122, 84, 52), frost=0.0, seal=(150, 52, 44), old=False):
    """Kiste von vorn: Rahmen, Bretter, Diagonale, Siegel."""
    p = Pix(w, h)
    r, g, b = hue
    m = lambda k: (int(r * k), int(g * k), int(b * k))
    p.box(0, 0, w, h, m(0.78), m(0.2))
    for i in range(1, 4):
        p.line([(4, h * i / 4), (w - 6, h * i / 4)], m(0.42))
    t = max(9, w // 9)
    p.poly([(t, h - t - 6), (w - t - 6, t), (w - t, t + 6), (t + 6, h - t)], m(1.05), m(0.3))
    for box in ((0, 0, w, t), (0, h - t, w, h), (0, 0, t, h), (w - t, 0, w, h)):
        p.box(*box, m(1.12), m(0.28), m(1.42), m(0.7))
    for x in (t // 2, w - t // 2):
        for y in (t // 2, h - t // 2):
            p.d.point(p.s([(x, y)]), fill=(214, 190, 130))
    if seal:
        p.oval(w * 0.44, h * 0.42, w * 0.56, h * 0.42 + w * 0.12, seal, m(0.2))
    if old:
        for i in range(24):
            x, y = rng.uniform(4, w - 8), rng.uniform(h * 0.62, h - 6)
            p.d.point(p.s([(x, y)]), fill=(206, 208, 196) if i % 2 else (70, 88, 74))
    o = p.out()
    if frost:
        a = np.asarray(o).astype(float).copy()
        yy = np.linspace(1, 0, a.shape[0])[:, None]
        f = np.clip(frost * (0.35 + yy * 0.8) + noise(a.shape[1], a.shape[0], C, 0.05), 0, 0.85)[..., None]
        a[..., :3] = a[..., :3] * (1 - f) + np.array((176, 212, 226)) * f
        o = Image.fromarray(a.astype("uint8"))
    return o


def floor(im, source, y0, mul=(1, 1, 1), gray=0.0, flip=False):
    if source is TURM:  # rechts steht dort ein Glaskasten
        f = TURM.crop((44, 752, 1412, 941)).resize((W, 941 - y0), Image.NEAREST)
    else:
        f = FUND.crop((0, 752, W, 941)).resize((W, 941 - y0), Image.NEAREST)
        f = f.transpose(Image.FLIP_LEFT_RIGHT) if flip else f
    im.paste(tint(f, mul, gray), (0, y0))


def shade_edges(im, strength=0.35):
    a = np.asarray(im).astype(float)
    yy, xx = np.mgrid[0:H, 0:W]
    v = 1 - strength * np.clip(np.hypot((xx / W - 0.5) * 1.5, (yy / H - 0.52) * 1.3) - 0.45, 0, 1) / 0.55
    v = np.round((v + noise(W, H, C, 0.012)) * 24) / 24
    return Image.fromarray(np.clip(a * v[..., None], 0, 255).astype("uint8"))


def girders(im, y, colors=((52, 62, 72), (74, 88, 100), (28, 34, 42))):
    """Stahlträger unter der Decke."""
    p = Pix(W, y + 60)
    base, hi, lo = colors
    p.box(0, 0, W, y, (22, 27, 35), (12, 14, 18))
    for x in range(-60, W, 210):
        p.poly([(x, 0), (x + 34, 0), (x + 150, y), (x + 116, y)], base, lo)
    p.box(0, y - 6, W, y + 24, base, lo, hi, lo)
    for x in range(12, W, 42):
        p.d.point(p.s([(x, y + 9)]), fill=(120, 134, 144))
    put(im, p.out(), (0, 0))


PENDANT = cut(FUNK, (1190, 0, 1332, 158), [(1250, 0), (1268, 0), (1270, 58), (1286, 78), (1312, 96), (1330, 130), (1300, 142), (1284, 146), (1274, 156), (1246, 156), (1236, 146), (1192, 136), (1206, 100), (1236, 82), (1248, 58)])
GREEN = cut(FUND, (712, 0, 832, 190), [(766, 0), (777, 0), (780, 108), (792, 132), (820, 156), (831, 180), (800, 190), (742, 190), (713, 180), (724, 156), (752, 132), (764, 108)])


def cold_door():
    """Dicke Kühlraumtür mit Hebelgriff."""
    p = Pix(180, 570)
    p.box(0, 0, 180, 570, (64, 78, 88), (14, 18, 24), (98, 116, 126), (36, 46, 54))
    p.box(15, 18, 165, 562, (128, 146, 152), (24, 32, 40), (178, 194, 196), (76, 92, 100))
    for y in (44, 300):
        p.box(33, y, 147, y + 226, (112, 130, 138), (70, 86, 94), (84, 100, 108), (160, 176, 180))
    for y in (74, 442):
        p.box(6, y, 48, y + 24, (70, 76, 82), (18, 20, 26), (120, 128, 130))
    p.box(112, 252, 160, 276, (60, 62, 66), (14, 16, 20), (126, 130, 130))
    p.box(98, 256, 118, 336, (186, 148, 74), (52, 36, 18), (236, 204, 128))
    p.box(60, 84, 120, 138, (32, 66, 84), (20, 28, 34), (90, 150, 170))
    for i in range(60):
        x, y = rng.uniform(16, 160), 556 - abs(rng.normal(0, 40))
        p.d.point(p.s([(x, y)]), fill=(206, 226, 232))
    return p.out()


# ------------------------------------------------------------------------------- Räume
def fischhalle():
    im = Image.new("RGB", (W, H))
    base = 742
    im.paste(wall(W, base, (150, 176, 172), (48, 30), 0.68, 0.045, True), (0, 0))
    im.paste(wall(W, 330, (118, 66, 60), (54, 24), 0.55, 0.07, True), (0, 0))
    p = Pix(W, 24)
    p.box(0, 0, W, 18, (38, 74, 80), (14, 24, 30), (76, 122, 124))
    put(im, p.out(), (0, 324))
    im = light(im, [(453, 395, 330, 1.0), (1235, 190, 420, 1.0), (790, 190, 320, 0.75), (90, 330, 200, 0.55)], 0.42)
    floor(im, TURM, base - 4, (0.9, 1.02, 1.06))
    girders(im, 74)
    # Dachluke mit Rahmen
    p = Pix(260, 130)
    p.box(0, 6, 254, 118, (56, 66, 74), (12, 14, 18), (112, 126, 134), (30, 36, 42))
    p.box(12, 20, 126, 104, (92, 104, 110), (18, 22, 28), (142, 154, 156), (58, 68, 74))
    p.box(128, 20, 242, 104, (92, 104, 110), (18, 22, 28), (142, 154, 156), (58, 68, 74))
    for x in (58, 178):
        p.box(x, 52, x + 26, 66, (186, 148, 74), (52, 36, 18))
    put(im, p.out(), (662, 10))
    put(im, PENDANT, (1164, 74 - 40))
    put(im, PENDANT, (722 + 200, 74 - 60))
    # Tür zum Kontor
    put(im, cut(FUND, (0, 168, 166, 800)), (0, 160))
    # Leiter
    p = Pix(110, 700)
    p.box(4, 0, 96, 30, (18, 24, 32), (10, 12, 16))
    for x in (10, 80):
        p.box(x, 0, x + 12, 690, (104, 112, 116), (18, 22, 28), (160, 168, 166))
    for y in range(26, 690, 30):
        p.box(18, y, 84, y + 9, (128, 134, 134), (24, 28, 34), (186, 190, 184))
    put(im, p.out(), (204, 52))
    # Packtisch mit blanker Lampe
    p = Pix(250, 420)
    p.box(116, 40, 125, 218, (78, 84, 88), (16, 18, 22), (130, 136, 134))
    p.box(92, 206, 150, 220, (62, 68, 74), (16, 18, 22), (112, 118, 118))
    p.oval(98, 0, 144, 46, (255, 236, 176), (170, 110, 48))
    p.oval(108, 8, 132, 34, (255, 250, 226), (255, 236, 176))
    p.box(108, 42, 134, 60, (150, 118, 62), (40, 28, 16))
    p.box(4, 218, 240, 240, (158, 110, 66), (40, 26, 18), (208, 156, 98), (96, 64, 40))
    for x in (16, 206):
        p.box(x, 240, x + 24, 416, (102, 70, 46), (30, 20, 16), (142, 100, 64))
    p.box(34, 340, 210, 354, (84, 58, 40), (28, 20, 16))
    p.box(48, 282, 120, 340, (66, 88, 92), (18, 26, 30), (104, 130, 130))
    p.box(128, 300, 196, 340, (150, 122, 80), (40, 28, 20), (196, 166, 114))
    p.box(20, 200, 78, 218, (214, 186, 96), (76, 58, 24), (240, 218, 140))
    p.box(164, 208, 226, 218, (222, 212, 184), (70, 60, 46))
    put(im, p.out(), (336, 322))
    # Förderband mit drei Kisten
    p = Pix(360, 200)
    for x in (22, 168, 312):
        p.box(x, 60, x + 20, 190, (70, 78, 84), (16, 20, 26), (112, 122, 124))
    p.box(4, 32, 350, 66, (40, 44, 50), (12, 14, 18), (76, 82, 86))
    for x in range(14, 348, 24):
        p.oval(x, 40, x + 17, 58, (122, 130, 130), (22, 26, 30))
    p.box(0, 22, 354, 36, (58, 62, 64), (14, 16, 20), (104, 108, 104))
    put(im, p.out(), (598, 552))
    for x, h in ((612, 92), (726, 98), (842, 90)):
        put(im, crate(102, h, frost=0.14), (x, 575 - h))
    # Balkenwaage
    p = Pix(200, 350)
    p.box(66, 306, 128, 344, (52, 62, 70), (14, 18, 24), (92, 106, 112))
    p.box(40, 326, 154, 344, (44, 52, 60), (14, 18, 24), (82, 94, 100))
    p.box(88, 34, 106, 308, (70, 82, 90), (14, 18, 24), (120, 134, 138))
    p.box(8, 42, 186, 56, (194, 158, 84), (60, 42, 20), (240, 208, 134))
    p.poly([(97, 8), (108, 42), (86, 42)], (222, 186, 108), (60, 42, 20))
    p.oval(84, 38, 110, 64, (160, 122, 62), (50, 36, 18))
    for cx in (24, 170):
        p.line([(cx, 56), (cx - 26, 170)], (150, 146, 130))
        p.line([(cx, 56), (cx + 24, 170)], (150, 146, 130))
        p.poly([(cx - 34, 170), (cx + 32, 170), (cx + 20, 188), (cx - 22, 188)], (194, 158, 84), (60, 42, 20))
    for x, w, h in ((150, 26, 30), (178, 15, 20)):
        p.box(x, 170 - h, x + w, 170, (84, 94, 102), (18, 22, 28), (140, 150, 154))
    put(im, p.out(), (962, 400))
    # Theke mit Auslage
    p = Pix(292, 236)
    p.box(0, 26, 286, 220, (76, 108, 112), (14, 26, 32), (118, 152, 152), (44, 70, 76))
    for x in range(20, 280, 48):
        p.line([(x, 44), (x, 206)], (54, 82, 88))
    p.box(0, 14, 286, 40, (176, 184, 178), (34, 44, 48), (226, 230, 218), (112, 124, 124))
    p.box(0, 204, 286, 226, (40, 52, 58), (12, 18, 22))
    p.box(70, 84, 216, 150, (30, 40, 44), (120, 86, 52))
    p.line([(100, 118), (118, 104), (150, 104), (170, 118), (150, 132), (118, 132), (100, 118)], (222, 214, 190))
    p.line([(170, 118), (186, 104), (186, 132), (170, 118)], (222, 214, 190))
    put(im, p.out(), (1170, 516))
    tray = cut(PLATZ, (1308, 458, 1446, 526), [(1334, 459), (1445, 459), (1424, 508), (1422, 526), (1310, 526), (1308, 508)])
    put(im, tray, (1172, 476))
    p = Pix(80, 70)
    p.box(4, 20, 70, 58, (90, 98, 104), (18, 22, 28), (142, 150, 152))
    p.box(12, 6, 62, 24, (198, 204, 196), (40, 48, 52))
    p.oval(22, 28, 52, 54, (232, 226, 206), (40, 40, 40))
    put(im, p.out(), (1376, 474))
    fish = cut(PLATZ, (1440, 292, 1500, 462), [(1456, 292), (1466, 292), (1470, 340), (1486, 300), (1494, 300), (1498, 392), (1484, 460), (1470, 440), (1452, 452), (1443, 396), (1446, 352), (1457, 340)])
    put(im, fish, (1396, 254))
    put(im, cold_door(), (1484, 214))
    # Wasserspur vom Kühlraum
    a = np.asarray(im).astype(float).copy()
    yy, xx = np.mgrid[0:H, 0:W]
    m = np.hypot((xx - 1476) / 150, (yy - 846) / 26) + noise(W, H, 6, 0.1) < 1
    m |= (np.abs(xx - 1560 - (yy - 800) * -0.5) < 26 + noise(W, H, 6, 7)) & (yy > 784) & (yy < 850)
    a[m] = a[m] * 0.55 + np.array((92, 142, 156)) * 0.55
    im = Image.fromarray(np.clip(a, 0, 255).astype("uint8"))
    save(shade_edges(im), "k4-fischhalle")


def kuehlraum():
    im = Image.new("RGB", (W, H))
    base = 742
    im.paste(wall(W, base, (128, 156, 172), (156, 186), 0.62, 0.035), (0, 0))
    im = light(im, [(1140, 420, 260, 0.5)], 0.52, cold=(0.74, 0.98, 1.22), warm=(1.25, 1.08, 0.84))
    floor(im, TURM, base - 4, (0.62, 0.92, 1.2), 0.72)
    girders(im, 62, ((70, 90, 104), (128, 154, 166), (30, 42, 52)))
    put(im, tint(cold_door().transpose(Image.FLIP_LEFT_RIGHT), (0.72, 0.86, 1.0)), (6, 214))
    # Entnahmezettel
    p = Pix(76, 120)
    p.box(4, 8, 66, 108, (214, 210, 190), (40, 50, 58), (240, 238, 222))
    for y in range(26, 96, 12):
        p.line([(14, y), (54 - (y % 24), y)], (92, 100, 108))
    p.box(28, 2, 42, 14, (150, 60, 52), (40, 20, 20))
    put(im, p.out(), (188, 338))
    # Regal mit Kisten, eine Lücke
    p = Pix(740, 570)
    p.box(0, 0, 732, 556, (28, 42, 54), (12, 18, 24))
    put(im, p.out(0.05), (292, 190))
    k = 0
    for r in range(4):
        for c in range(7):
            if (r, c) == (2, 3):
                continue
            k += 1
            hue = (112 + (k * 37) % 26 - 12, 84 + (k * 23) % 16 - 8, 62)
            put(im, tint(crate(92, 98, hue, 0.2 + (k % 4) * 0.05), (0.8, 0.9, 1.0)), (308 + c * 101, 202 + r * 136 + 18))
    p = Pix(740, 570)
    for y in range(4):
        p.box(0, 117 + y * 136, 732, 131 + y * 136, (96, 116, 128), (16, 24, 32), (164, 188, 198), (54, 70, 82))
    for x in (0, 209, 512, 716):
        p.box(x, 0, x + 15, 556, (104, 126, 138), (16, 24, 32), (170, 194, 202))
    # nasser Fleck im leeren Fach, Reif am Rand
    p.box(322, 374, 408, 391, (54, 104, 124), (164, 188, 198))
    for i in range(420):
        x, y = rng.uniform(0, 730), (rng.integers(0, 4) * 136 + 117 - abs(rng.normal(0, 7)))
        p.d.point(p.s([(x, y)]), fill=(214, 234, 240))
    put(im, p.out(), (292, 190))
    # Temperaturschreiber
    p = Pix(160, 180)
    p.box(4, 4, 150, 176, (58, 74, 84), (12, 18, 24), (112, 134, 144), (34, 46, 54))
    p.oval(16, 14, 138, 136, (222, 212, 186), (28, 36, 44))
    for q in (18, 34):
        p.oval(16 + q, 14 + q, 138 - q, 136 - q, None, (170, 160, 136))
    pts = []
    for i in range(0, 300, 6):
        r = 32 + (16 if 150 < i < 172 else 9 if 214 < i < 226 else 0) + (max(0, i - 262) * 0.5) + (4 if i % 48 < 6 else 0)
        a = math.radians(i - 90)
        pts.append((77 + r * math.cos(a), 75 + r * math.sin(a)))
    p.line(pts, (160, 52, 44))
    p.line([(77, 75), (120, 34)], (30, 36, 42))
    p.oval(70, 68, 84, 82, (186, 148, 74), (40, 28, 16))
    p.box(56, 146, 98, 164, (186, 148, 74), (40, 28, 16), (232, 200, 126))
    put(im, p.out(), (1064, 316))
    p = Pix(60, 140)
    p.box(8, 4, 50, 130, (188, 198, 196), (30, 42, 50), (228, 236, 232))
    p.box(24, 14, 33, 104, (240, 240, 230), (70, 80, 86))
    p.box(27, 58, 33, 104, (190, 58, 48), (190, 58, 48))
    p.oval(20, 98, 38, 118, (190, 58, 48), (90, 28, 24))
    put(im, p.out(), (1098, 524))
    # Aggregat
    p = Pix(350, 230)
    p.box(4, 4, 340, 214, (104, 126, 138), (14, 22, 30), (170, 192, 200), (60, 78, 90))
    for cx in (92, 214):
        p.oval(cx - 66, 34, cx + 66, 166, (30, 44, 56), (150, 172, 180))
        for i in range(5):
            a = i * math.tau / 5 + cx
            p.poly([(cx, 100), (cx + 56 * math.cos(a), 100 + 56 * math.sin(a)), (cx + 56 * math.cos(a + 0.6), 100 + 56 * math.sin(a + 0.6))], (92, 114, 126), (22, 32, 42))
        p.oval(cx - 11, 89, cx + 11, 111, (186, 148, 74), (40, 28, 16))
    p.box(290, 40, 330, 90, (214, 206, 180), (36, 44, 50))
    p.oval(294, 106, 326, 138, (170, 56, 48), (40, 18, 18))
    p.box(306, 98, 314, 124, (232, 226, 206), (40, 40, 40))
    for x in range(12, 336, 15):
        hh = 8 + (x * 7) % 26
        p.poly([(x, 210), (x + 10, 210), (x + 5, 210 + hh)], (206, 230, 238), (120, 160, 176))
    put(im, p.out(), (1256, 86))
    # Eiszapfen am Träger
    p = Pix(360, 120)
    for x in range(0, 352, 13):
        hh = 18 + (x * 11) % 62
        p.poly([(x, 0), (x + 12, 0), (x + 6, hh)], (178, 212, 226), (96, 140, 160))
        p.line([(x + 4, 3), (x + 5, hh * 0.6)], (236, 248, 250))
    put(im, p.out(), (696, 84))
    # Fischkisten
    p = Pix(340, 270)
    for x, y, w in ((8, 128, 156), (170, 128, 156), (84, 14, 162)):
        p.box(x, y + 24, x + w, y + 122, (74, 128, 142), (14, 30, 38), (124, 176, 184), (44, 84, 98))
        for q in (56, 88):
            p.line([(x + 6, y + q), (x + w - 8, y + q)], (48, 90, 104))
        p.box(x + w // 2 - 22, y + 48, x + w // 2 + 20, y + 62, (22, 46, 56), (14, 30, 38))
    put(im, p.out(), (1270, 494))
    ice = tint(cut(PLATZ, (1334, 460, 1420, 506), [(1354, 461), (1418, 461), (1420, 504), (1334, 504)]), (0.86, 0.98, 1.08))
    for x, y in ((1294, 612), (1366, 612), (1452, 612), (1512, 612), (1368, 498), (1440, 498)):
        put(im, ice, (x - 4, y - 0))
    # Abfluss und Wasser
    a = np.asarray(im).astype(float).copy()
    yy, xx = np.mgrid[0:H, 0:W]
    m = np.hypot((xx - 960) / 300, (yy - 832) / 42) + noise(W, H, 6, 0.12) < 1
    a[m] = a[m] * 0.6 + np.array((96, 150, 172)) * 0.42
    im = Image.fromarray(np.clip(a, 0, 255).astype("uint8"))
    put(im, tint(cut(TOR, (944, 758, 1132, 794), [(980, 760), (1104, 760), (1131, 786), (1126, 793), (970, 793), (945, 768)]), (0.8, 1.0, 1.2)), (934, 814))
    save(shade_edges(im, 0.3), "k4-kuehlraum")


def kranhaus():
    im = Image.new("RGB", (W, H))
    base = 742
    im.paste(wall(W, base, (104, 122, 116), (120, 372), 0.58, 0.05), (0, 0))
    im = light(im, [(1375, 200, 430, 0.95), (820, 520, 330, 0.55)], 0.42)
    floor(im, FUND, base - 4, (0.82, 0.86, 0.94), 0.35)
    girders(im, 50, ((60, 70, 72), (104, 118, 116), (26, 32, 36)))
    # Hafenblick
    a = PLATZ.crop((826, 64, 1300, 452))
    b = a.crop((0, 0, 224, 388))
    view = Image.new("RGB", (922, 388))
    view.paste(b, (0, 0))
    view.paste(b.transpose(Image.FLIP_LEFT_RIGHT), (224, 0))
    view.paste(a, (448, 0))
    # Hallendach und Lichtmast
    p = Pix(922, 388)
    p.poly([(0, 388), (0, 300), (150, 262), (330, 330), (330, 388)], (58, 44, 48), (24, 20, 26))
    for i in range(6):
        p.line([(i * 54, 300 - min(i * 14, 38) + max(0, i - 3) * 22), (i * 54 + 12, 388)], (42, 32, 38))
    p.box(104, 296, 176, 330, (36, 44, 52), (150, 118, 62))
    p.box(414, 118, 423, 388, (92, 100, 104), (18, 22, 28), (140, 148, 148))
    p.box(384, 104, 454, 122, (72, 80, 84), (16, 20, 26))
    p.oval(388, 106, 416, 126, (255, 224, 150), (180, 116, 48))
    p.oval(422, 106, 450, 126, (255, 224, 150), (180, 116, 48))
    put(view, p.out(), (0, 0))
    im.paste(view, (366, 76))
    p = Pix(960, 440)
    f, hi, lo = (52, 64, 66), (108, 124, 120), (20, 26, 30)
    for box in ((0, 0, 948, 18), (0, 398, 948, 424), (0, 0, 20, 420), (928, 0, 948, 420), (300, 0, 314, 404), (622, 0, 636, 404), (0, 122, 948, 132)):
        p.box(*box, f, lo, hi, lo)
    put(im, p.out(), (357, 66))
    put(im, cut(TURM, (0, 268, 166, 800)), (0, 262))
    put(im, cut(TOR, (520, 368, 642, 552)), (192, 256))
    # Pult mit drei Hebeln
    p = Pix(560, 260)
    p.box(24, 62, 530, 236, (70, 84, 82), (16, 22, 24), (116, 134, 128), (42, 52, 52))
    p.poly([(0, 66), (40, 26), (514, 26), (554, 66)], (102, 118, 112), (16, 22, 24))
    p.box(0, 62, 554, 82, (58, 70, 70), (16, 22, 24), (124, 142, 136))
    for x in (60, 226, 392):
        p.box(x, 108, x + 106, 212, (60, 72, 72), (28, 36, 38), (86, 100, 98))
        p.oval(x + 42, 146, x + 64, 168, (186, 148, 74), (40, 28, 16))
    for x, t in ((128, -26), (277, 6), (426, 30)):
        p.box(x - 26, 40, x + 28, 54, (24, 30, 32), (12, 14, 18))
        p.line([(x, 48), (x + t, -2 + 6)], (164, 168, 160), 9)
        p.oval(x + t - 15, 0, x + t + 15, 26, (190, 62, 50), (52, 18, 18))
        p.d.point(p.s([(x + t - 5, 8)]), fill=(244, 150, 130))
    put(im, p.out(), (534, 502))
    put(im, cut(FUNK, (958, 398, 1070, 476)), (862, 452))
    # Sitz
    p = Pix(130, 210)
    p.box(26, 0, 104, 96, (112, 54, 48), (32, 16, 18), (158, 86, 74), (70, 32, 32))
    p.box(10, 92, 118, 122, (126, 62, 54), (32, 16, 18), (176, 98, 82), (70, 32, 32))
    p.box(56, 122, 74, 178, (92, 100, 104), (18, 22, 28), (146, 154, 154))
    p.box(24, 176, 106, 192, (70, 78, 84), (18, 22, 28), (120, 128, 128))
    put(im, p.out(), (1118, 546))
    # Kranschreiber
    p = Pix(144, 210)
    p.box(4, 4, 132, 196, (98, 108, 112), (16, 20, 26), (152, 162, 162), (58, 68, 74))
    p.box(18, 20, 118, 104, (226, 216, 188), (28, 34, 40), (246, 240, 220))
    p.line([(26, 88), (34, 88), (34, 44), (42, 44), (42, 88), (50, 88), (50, 44), (58, 44), (58, 88), (66, 88), (66, 44), (74, 44), (74, 88), (90, 88), (90, 44), (112, 44)], (160, 52, 44))
    p.box(24, 124, 86, 138, (18, 22, 26), (186, 148, 74))
    p.oval(96, 120, 116, 142, (190, 62, 50), (52, 18, 18))
    p.box(18, 156, 118, 180, (72, 82, 88), (28, 34, 40))
    put(im, p.out(), (1328, 338))
    put(im, PENDANT, (1306, 20))
    # Kalender
    p = Pix(110, 160)
    p.box(4, 4, 96, 146, (226, 216, 190), (40, 34, 30), (246, 240, 222))
    p.box(10, 12, 90, 70, (94, 158, 178), (40, 60, 70))
    p.box(10, 50, 90, 70, (226, 190, 118), (40, 60, 70))
    p.oval(64, 18, 80, 34, (250, 220, 120), (230, 170, 80))
    for y in range(82, 138, 12):
        for x in range(16, 88, 12):
            p.d.point(p.s([(x, y)]), fill=(98, 88, 78))
    put(im, p.out(), (1504, 252))
    save(shade_edges(im), "k4-kranhaus")


def kontor():
    im = Image.new("RGB", (W, H))
    base = 742
    im.paste(wall(W, base, (150, 148, 136), None, 0.7, 0.045), (0, 0))
    a = np.asarray(im).astype(float).copy()
    a[:, (np.arange(W) // 24) % 2 == 0] *= 0.95
    im = Image.fromarray(a.astype("uint8"))
    im.paste(wall(W, base - 520, (88, 92, 86), (62, 400), 0.6, 0.05), (0, 520))
    p = Pix(W, 24)
    p.box(0, 0, W, 18, (74, 78, 72), (22, 24, 24), (126, 130, 118))
    put(im, p.out(), (0, 510))
    im = light(im, [(925, 210, 470, 1.0), (1000, 470, 260, 0.7), (1590, 330, 200, 0.5)], 0.46)
    floor(im, FUND, base - 4, (0.94, 0.98, 1.02), 0.12, True)
    p = Pix(W, 70)
    p.box(0, 0, W, 42, (44, 46, 46), (14, 16, 18), None, (24, 26, 28))
    p.box(0, 42, W, 58, (96, 98, 88), (22, 24, 24), (148, 148, 130))
    put(im, p.out(), (0, 0))
    # Fenster mit Hafen, davor der Kranhaken
    win = cut(FUND, (286, 92, 664, 520), [(290, 520), (290, 190), (330, 140), (400, 104), (476, 94), (556, 104), (622, 142), (650, 190), (650, 520)])
    win = win.crop((0, 0, 366, 428)).resize((300, 428), Image.NEAREST)
    put(im, win, (46, 104))
    p = Pix(330, 30)
    p.box(0, 0, 322, 24, (126, 122, 108), (28, 28, 26), (178, 174, 154), (82, 80, 72))
    put(im, p.out(), (34, 520))
    put(im, cut(FUNK, (356, 520, 556, 712), [(358, 540), (386, 520), (550, 522), (554, 684), (550, 690), (548, 708), (358, 710)]), (96, 544))
    # Aktenregal, streng sortiert
    p = Pix(270, 600)
    p.box(0, 0, 264, 590, (40, 56, 52), (12, 18, 18), (82, 104, 96), (24, 34, 32))
    p.box(12, 14, 252, 576, (20, 28, 28), (12, 18, 18))
    for r in range(5):
        y = 24 + r * 112
        for i in range(12):
            if r == 0 and i == 4:
                continue
            x = 14 + i * 19.6
            p.box(x, y, x + 19, y + 94, (122, 126, 112), (28, 32, 32), (166, 168, 148), (82, 88, 80))
            p.box(x + 5, y + 20, x + 14, y + 44, (222, 214, 188), (82, 88, 80))
        p.box(6, y + 94, 258, y + 106, (58, 78, 72), (12, 18, 18), (106, 130, 120))
    put(im, p.out(), (366, 150))
    # Schneefoto
    p = Pix(170, 166)
    p.box(2, 2, 154, 150, (46, 36, 30), (14, 12, 12), (104, 82, 58))
    p.box(14, 14, 142, 138, (226, 226, 216), (30, 26, 24))
    p.box(22, 22, 134, 76, (148, 154, 158), (92, 98, 102))
    p.box(22, 74, 134, 128, (236, 240, 238), (92, 98, 102))
    p.line([(112, 80), (112, 34), (70, 28)], (60, 66, 72), 6)
    for i in range(12):
        x, y = 62 + (i % 6) * 11, 82 + (i // 6) * 12
        p.box(x, y, x + 10, y + 10, (112, 114, 112), (70, 74, 76))
    p.box(34, 88, 48, 122, (50, 56, 62), (30, 34, 38))
    p.oval(34, 74, 48, 90, (208, 204, 196), (60, 60, 60))
    p.box(30, 70, 52, 78, (50, 56, 62), (30, 34, 38))
    put(im, p.out(), (670, 206))
    # Kartenkasten
    p = Pix(112, 180)
    p.box(2, 2, 102, 170, (92, 64, 42), (26, 18, 14), (142, 102, 66), (58, 40, 28))
    p.box(14, 14, 90, 158, (46, 58, 54), (26, 18, 14))
    for i, y in enumerate((28, 72, 116)):
        p.box(46, y, 58, y + 8, (214, 176, 98), (60, 42, 20))
        if i:
            p.box(32, y + 8, 72, y + 36, (166, 176, 178), (30, 38, 42), (216, 224, 222))
    put(im, p.out(), (1280, 282))
    put(im, tint(cut(FUNK, (190, 200, 342, 572), [(194, 234), (232, 200), (306, 208), (334, 250), (341, 290), (334, 322), (316, 330), (318, 486), (300, 500), (298, 556), (268, 566), (224, 552), (212, 462), (214, 380), (244, 290), (244, 276), (196, 274)]), (0.92, 0.94, 1.0), 0.6), (1384, 244))
    put(im, cut(FUND, (0, 168, 166, 800)).transpose(Image.FLIP_LEFT_RIGHT), (1506, 160))
    put(im, GREEN, (866, 0))
    # Stuhllehne
    p = Pix(130, 230)
    p.box(4, 0, 118, 120, (70, 48, 40), (22, 14, 14), (112, 78, 60), (44, 30, 28))
    put(im, p.out(), (896, 440))
    save(shade_edges(im), "k4-kontor-hinten")  # nur Zwischenschritt
    im = shade_edges(im)
    save(im, "k4-kontor")
    (OUT / "rooms" / "k4-kontor-hinten.webp").unlink()


def desk():
    """Schreibtisch samt Tischlampe, Schreibmaschine und Tee: liegt als Requisite vor Quast."""
    o = Image.new("RGBA", (640, 340), CLEAR)
    body = cut(TURM, (556, 594, 1214, 738)).resize((570, 144), Image.NEAREST)
    put(o, body, (4, 186))
    p = Pix(600, 50)
    p.poly([(26, 0), (550, 0), (578, 34), (0, 34)], (132, 86, 54), (34, 20, 14))
    p.poly([(52, 5), (524, 5), (540, 26), (36, 26)], (52, 82, 72), (92, 62, 40))
    p.box(0, 32, 579, 46, (150, 98, 60), (34, 20, 14), (206, 146, 92), (92, 58, 38))
    put(o, p.out(), (0, 146))
    lamp = cut(TURM, (820, 410, 968, 556), [(826, 540), (846, 532), (846, 474), (854, 456), (880, 446), (902, 416), (928, 416), (934, 440), (958, 460), (965, 474), (930, 484), (874, 478), (862, 480), (864, 530), (878, 546), (874, 555), (822, 555)])
    # Tee mit Untertasse und drei sauberen Tassen
    p = Pix(150, 70)
    p.oval(20, 46, 84, 62, (222, 222, 212), (40, 44, 48))
    p.box(32, 22, 70, 54, (236, 234, 222), (40, 44, 48), (255, 252, 240))
    p.box(68, 28, 82, 44, None, (40, 44, 48))
    p.box(37, 24, 65, 30, (178, 124, 54), (90, 60, 30))
    put(o, p.out(), (74, 106))
    # Schreibmaschine
    p = Pix(140, 100)
    p.box(26, 4, 104, 34, (232, 226, 206), (50, 48, 44), (250, 246, 232))
    p.box(6, 28, 124, 46, (40, 46, 52), (12, 14, 18), (92, 102, 108))
    p.poly([(14, 44), (116, 44), (128, 86), (2, 86)], (56, 74, 76), (12, 18, 20))
    for y in range(3):
        for x in range(9):
            p.box(18 + x * 11 - y * 3, 54 + y * 10, 25 + x * 11 - y * 3, 60 + y * 10, (214, 208, 188), (24, 30, 32))
    put(o, p.out(), (372, 84))
    p = Pix(100, 30)
    for i in range(3):
        p.line([(10, 4 + i * 8), (74, 4 + i * 8)], (216, 178, 80))
    put(o, p.out(), (176, 142))
    return o


def save(im, name):
    im.convert("RGB").save(OUT / "rooms" / f"{name}.webp", quality=88, method=6)


# ------------------------------------------------------------------------------- Figuren
def figure(draw, w=48, h=88, cell=2, k=11):
    """Zeichnet auf einer Fläche von 66×121 Einheiten und rechnet auf harte Bildpunkte herunter."""
    big = Image.new("RGBA", (w * k, h * k), CLEAR)
    draw(ImageDraw.Draw(big), 8)
    sm = big.resize((w, h), Image.BOX)
    a = np.asarray(sm).astype(float).copy()
    al = a[..., 3] > 128
    big_a = np.asarray(big).astype(float)
    # Farbe nur aus deckenden Punkten mitteln, sonst graut der Rand aus.
    blocks = big_a.reshape(h, k, w, k, 4)
    wgt = (blocks[..., 3] > 0).astype(float)
    col = (blocks[..., :3] * wgt[..., None]).sum((1, 3)) / np.maximum(wgt.sum((1, 3)), 1)[..., None]
    a[..., :3] = np.clip(np.round(col / 9) * 9 * (1 + rng.normal(0, 0.02, (h, w)))[..., None], 0, 255)
    a[..., 3] = al * 255
    pad = np.pad(al, 1)
    edge = al & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
    a[edge, :3] = a[edge, :3] * 0.3
    # Warmes Randlicht von rechts oben
    rim = al & ~pad[1:-1, 2:]
    a[rim, :3] = a[rim, :3] * 0.6 + np.array((210, 130, 56)) * 0.55
    a[..., :3] = np.clip(a[..., :3], 0, 255)
    return Image.fromarray(a.astype("uint8")).resize((w * cell, h * cell), Image.NEAREST)


def matthes():
    def draw(d, k):
        P = lambda pts, f: d.polygon([(x * k, y * k) for x, y in pts], fill=f)
        E = lambda x0, y0, x1, y1, f: d.ellipse((x0 * k, y0 * k, x1 * k, y1 * k), fill=f)
        R = lambda x0, y0, x1, y1, f: d.rectangle((x0 * k, y0 * k, x1 * k, y1 * k), fill=f)
        L = lambda pts, f, w=1: d.line([(x * k, y * k) for x, y in pts], fill=f, width=round(w * k), joint="curve")
        skin, sk2, sk3 = (222, 160, 124), (192, 126, 96), (238, 184, 146)
        # Fischerhemd, dunkelblau mit hellen Streifen
        P([(14, 62), (22, 53), (44, 53), (54, 62), (58, 122), (8, 122)], (40, 58, 88))
        for y in range(58, 122, 7):
            L([(9, y + 2), (57, y + 2)], (206, 206, 196), 1.6)
        # Schürze, weißer Gummi
        P([(22, 66), (46, 66), (52, 122), (15, 122)], (226, 230, 224))
        P([(22, 66), (28, 66), (24, 122), (15, 122)], (178, 192, 194))
        L([(23, 67), (27, 53)], (206, 212, 208), 2.4)
        L([(45, 67), (41, 53)], (240, 242, 234), 2.4)
        # Arme mit lachsroten Handschuhen bis zum Ellenbogen, verschränkt auf der Theke
        P([(12, 62), (20, 62), (20, 92), (10, 96), (6, 84)], (34, 50, 78))
        P([(50, 62), (56, 64), (62, 86), (57, 96), (48, 92)], (48, 68, 100))
        P([(6, 90), (20, 86), (40, 98), (40, 108), (30, 110), (10, 104)], (226, 112, 88))
        P([(60, 90), (48, 86), (28, 98), (26, 108), (36, 112), (57, 104)], (240, 134, 104))
        P([(6, 90), (20, 86), (22, 89), (8, 94)], (250, 166, 138))
        P([(60, 90), (48, 86), (46, 89), (58, 94)], (255, 178, 148))
        E(24, 97, 38, 111, (246, 144, 114))
        L([(29, 100), (34, 107)], (186, 84, 66), 0.9)
        # Hals und Kopf
        R(27, 44, 39, 56, sk2)
        P([(18, 22), (22, 14), (44, 14), (48, 24), (47, 38), (41, 49), (33, 52), (25, 49), (19, 38)], skin)
        P([(18, 22), (22, 16), (24, 40), (30, 51), (25, 49), (19, 38)], sk2)
        P([(40, 20), (47, 24), (46, 36), (41, 44)], sk3)
        # Kurzer grauer Bob
        P([(14, 40), (13, 22), (19, 9), (32, 5), (46, 9), (53, 22), (52, 38), (47, 42), (47, 24), (40, 17), (28, 20), (20, 25), (19, 42)], (150, 152, 154))
        P([(19, 9), (32, 5), (44, 8), (34, 11), (22, 18)], (196, 198, 196))
        P([(14, 40), (13, 22), (17, 14), (18, 40)], (104, 106, 112))
        L([(24, 12), (22, 24)], (112, 114, 118), 1)
        # Gesicht: kräftige Brauen, wache Augen, schiefer Mund
        L([(23, 27), (30, 26)], (92, 88, 88), 1.8)
        L([(36, 25), (43, 27)], (92, 88, 88), 1.8)
        for x in (24, 37):
            R(x, 30, x + 5.4, 33.4, (244, 240, 230))
            R(x + 2.4, 30, x + 4.6, 33.4, (34, 58, 72))
        P([(32, 30), (36, 39), (30, 39.5)], sk2)
        E(21, 36, 27, 41, (216, 130, 102))
        E(39, 36, 45, 41, (228, 142, 112))
        L([(28, 44.5), (34, 45), (40, 43)], (134, 62, 54), 1.5)
        # Kreide hinter dem Ohr, Kurbel am Gürtel
        L([(46, 20), (55, 13)], (246, 246, 238), 2.4)
        L([(44, 112), (52, 112), (52, 119)], (186, 148, 74), 2.2)
    return figure(draw)


def quast():
    def draw(d, k):
        P = lambda pts, f: d.polygon([(x * k, y * k) for x, y in pts], fill=f)
        E = lambda x0, y0, x1, y1, f: d.ellipse((x0 * k, y0 * k, x1 * k, y1 * k), fill=f)
        R = lambda x0, y0, x1, y1, f: d.rectangle((x0 * k, y0 * k, x1 * k, y1 * k), fill=f)
        L = lambda pts, f, w=1: d.line([(x * k, y * k) for x, y in pts], fill=f, width=round(w * k), joint="curve")
        skin, sk2, sk3 = (206, 172, 150), (170, 134, 118), (226, 194, 170)
        suit, s2, s3 = (104, 110, 118), (72, 78, 88), (134, 140, 146)
        P([(10, 66), (24, 57), (42, 57), (56, 66), (60, 122), (6, 122)], suit)
        P([(10, 66), (17, 62), (17, 122), (6, 122)], s2)
        P([(50, 63), (56, 66), (60, 122), (54, 122)], s3)
        # Hemd, Weste, eisblaue Krawatte
        P([(26, 57), (40, 57), (36, 88), (30, 88)], (232, 232, 224))
        P([(25, 74), (33, 92), (41, 74), (42, 122), (24, 122)], (84, 90, 98))
        P([(31, 58), (35, 58), (37, 80), (33, 88), (29, 80)], (138, 182, 200))
        P([(33, 58), (35, 58), (37, 80), (33, 88)], (172, 210, 222))
        L([(24, 57), (30, 90)], s2, 2.4)
        L([(42, 57), (36, 90)], s3, 2.4)
        # Unterarme mit schwarzen Ärmelschonern, Hände gefaltet
        P([(6, 96), (16, 90), (32, 102), (30, 113), (8, 113)], (34, 36, 42))
        P([(60, 96), (50, 90), (35, 102), (36, 113), (58, 113)], (44, 46, 52))
        P([(26, 102), (33, 98), (40, 102), (41, 110), (33, 113), (25, 110)], skin)
        L([(28, 104), (37, 109)], sk2, 0.9)
        L([(31, 101), (39, 106)], sk2, 0.9)
        # schmaler Hals und Kopf
        R(28, 46, 38, 58, sk2)
        P([(27, 56), (33, 62), (39, 56), (40, 60), (33, 66), (26, 60)], (242, 242, 234))
        P([(21, 22), (24, 12), (42, 12), (46, 22), (45, 38), (40, 49), (33, 53), (26, 49), (21, 38)], skin)
        P([(21, 22), (24, 14), (26, 40), (30, 51), (26, 49), (21, 38)], sk2)
        P([(40, 18), (45, 23), (44, 36), (40, 42)], sk3)
        # aschblondes Haar, streng gescheitelt, hohe Stirn
        P([(19, 30), (19, 16), (25, 7), (38, 5), (46, 11), (48, 28), (45, 30), (44, 18), (38, 12), (28, 13), (23, 19), (22, 30)], (172, 158, 128))
        P([(28, 8), (38, 5), (46, 11), (40, 11), (30, 12)], (206, 192, 158))
        L([(28, 7), (27, 14)], (116, 104, 84), 1)
        # müde Augen: schwere Lider, Schatten
        L([(24, 27), (30, 28)], (120, 104, 84), 1.3)
        L([(36, 28), (42, 27)], (120, 104, 84), 1.3)
        for x in (25, 36.4):
            R(x, 31, x + 5.2, 33.6, (232, 230, 222))
            R(x + 1.8, 31.6, x + 3.8, 33.6, (58, 74, 84))
            R(x - 0.4, 30, x + 5.6, 31.6, sk2)
            L([(x, 36), (x + 5, 36.4)], (134, 104, 108), 1.6)
        P([(33, 30), (36, 41), (31, 41.5)], sk2)
        L([(29, 46), (37, 46)], (138, 88, 80), 1.2)
        L([(26, 41), (27, 46)], sk2, 0.9)
        # Lesebrille an der Schnur
        L([(23, 58), (28, 72)], (196, 160, 84), 0.8)
        E(26, 71, 32, 76, (206, 222, 226))
        E(33, 72, 39, 77, (206, 222, 226))
    return figure(draw)


def props():
    p = OUT / "props"
    matthes().save(p / "k4-matthes.png", optimize=True)
    # Quast sitzt hinter dem Tisch: beide in einem Bild, damit die Reihenfolge immer stimmt.
    q = quast()
    d = desk()
    o = Image.new("RGBA", (640, 349), CLEAR)
    put(o, q, (254, 0))
    put(o, d, (30, 19))
    o.save(p / "k4-quast.png", optimize=True)
    old = crate(144, 105, (118, 110, 96), 0.05, (150, 160, 166), old=True)
    old.save(p / "k4-kiste17.png", optimize=True)
    # offene Kiste mit leuchtendem Eis
    q = Pix(144, 140)
    q.poly([(8, 38), (22, 18), (122, 18), (136, 38)], (150, 206, 222), (52, 96, 116))
    for a, b in (((28, 36), (46, 20)), ((58, 36), (92, 20)), ((104, 34), (116, 22))):
        q.line([a, b], (240, 250, 252))
    q.poly([(58, 34), (62, 24), (90, 24), (92, 34)], (226, 218, 188), (120, 150, 156))
    q.line([(66, 29), (84, 29)], (84, 72, 140))
    o = q.out()
    put(o, old, (0, 35))
    lid = crate(112, 24, (112, 104, 90), 0, None)
    big = Image.new("RGBA", (240, 141), CLEAR)
    put(big, lid.rotate(-62, Image.NEAREST, expand=True), (166, 26))
    put(big, o, (48, 0))
    big.save(p / "k4-kiste17-offen.png", optimize=True)
    # Kiste am Haken, vor dem Fenster
    q = Pix(108, 312)
    q.line([(54, 0), (54, 178)], (150, 150, 142), 4)
    q.box(42, 172, 66, 192, (196, 158, 84), (40, 28, 16), (238, 206, 132))
    q.line([(54, 190), (12, 232)], (150, 150, 142))
    q.line([(54, 190), (96, 232)], (150, 150, 142))
    o = q.out()
    put(o, tint(crate(90, 72, (110, 102, 92), 0.05, (150, 160, 166), old=True), (0.72, 0.82, 0.98)), (9, 230))
    o.save(p / "k4-haken.png", optimize=True)
    q = Pix(80, 54)
    q.box(2, 2, 72, 48, (242, 238, 222), (60, 56, 50), (255, 252, 240))
    for y in (12, 21, 30):
        q.line([(10, y), (62 - y % 9, y)], (70, 70, 78))
    q.out().save(p / "k4-vermerk.png", optimize=True)


# ------------------------------------------------------------------------------- Inventar
def icon(im, name, size=80):
    k = min(size / im.width, size / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.NEAREST)
    o = Image.new("RGBA", (size, size), CLEAR)
    o.paste(im, ((size - im.width) // 2, (size - im.height) // 2), im)
    o.save(OUT / "items" / f"{name}.png", optimize=True)


def items():
    def paper(w, h, tint_, rows, extra=None):
        p = Pix(w, h, 1)
        p.box(1, 1, w - 1, h - 1, tint_, (50, 42, 34))
        for y, x1 in rows:
            p.line([(5, y), (x1, y)], (104, 92, 78), 1)
        if extra:
            extra(p)
        return p.im
    icon(paper(32, 38, (232, 226, 206), [(y, 17) for y in range(7, 34, 4)], lambda p: [p.line([(21, y), (26, y)], (150, 56, 46), 1) for y in range(7, 34, 4)]), "k4-frachtliste")

    def scale(p):
        p.line([(7, 12), (25, 12)], (60, 66, 72), 1)
        p.line([(16, 9), (16, 20)], (60, 66, 72), 1)
        p.poly([(4, 18), (10, 18), (7, 21)], (190, 150, 70), (60, 44, 20))
        p.poly([(22, 18), (28, 18), (25, 21)], (190, 150, 70), (60, 44, 20))
    icon(paper(32, 38, (238, 230, 206), [(26, 26), (30, 26), (34, 18)], scale), "k4-protokoll")
    p = Pix(36, 26, 1)
    p.box(1, 1, 35, 25, (160, 172, 176), (28, 34, 40), (218, 226, 224), (110, 122, 128))
    p.oval(4, 10, 9, 15, (28, 34, 40))
    p.d.text((17, 7), "2", fill=(150, 48, 42))
    p.box(27, 5, 32, 8, (196, 158, 84), (60, 44, 20))
    icon(p.im, "k4-karte")
    p = Pix(40, 26, 1)
    p.poly([(1, 5), (34, 1), (39, 20), (5, 25)], (230, 220, 192), (50, 42, 34))
    p.line([(5, 19), (8, 19), (8, 9), (11, 9), (11, 19), (14, 18), (14, 8), (17, 8), (17, 18), (23, 17), (23, 7), (33, 6)], (160, 48, 42), 1)
    icon(p.im, "k4-kranstreifen")
    p = Pix(40, 28, 1)
    p.oval(3, 3, 37, 20, (214, 158, 88), (70, 42, 22))
    p.oval(8, 5, 30, 12, (238, 194, 126), (214, 158, 88))
    p.box(3, 13, 37, 17, (190, 204, 206), (70, 84, 90))
    p.line([(4, 18), (36, 18)], (104, 150, 78), 1)
    p.poly([(1, 15), (39, 15), (33, 27), (7, 27)], (236, 234, 222), (90, 88, 80))
    icon(p.im, "k4-brot")
    icon(paper(34, 24, (236, 230, 212), [(6, 24), (10, 19)], lambda p: p.line([(8, 19), (12, 14), (14, 19), (10, 20), (18, 18), (21, 16), (23, 19), (29, 17)], (46, 62, 128), 1)), "k4-quittung")
    p = Pix(38, 34, 1)
    p.poly([(5, 2), (32, 4), (31, 28), (4, 26)], (240, 214, 128), (90, 70, 28))
    p.poly([(8, 1), (35, 6), (33, 28), (6, 24)], (228, 194, 92), (90, 70, 28))
    p.poly([(1, 8), (14, 8), (17, 11), (36, 11), (36, 33), (1, 33)], (92, 116, 112), (22, 30, 32))
    p.box(8, 18, 28, 25, (226, 216, 190), (40, 44, 44))
    icon(p.im, "k4-mappe")
    p = Pix(36, 34, 1)
    p.poly([(3, 9), (13, 2), (34, 5), (32, 26), (21, 32), (2, 28)], (142, 200, 218), (44, 92, 112))
    p.poly([(3, 9), (13, 2), (34, 5), (23, 12)], (214, 240, 246), (96, 156, 176))
    p.line([(23, 12), (21, 31)], (96, 156, 176), 1)
    p.poly([(6, 14), (18, 16), (17, 26), (5, 23)], (228, 220, 192), (128, 164, 170))
    p.line([(8, 18), (15, 19)], (84, 72, 140), 1)
    p.line([(8, 21), (13, 22)], (84, 72, 140), 1)
    p.oval(28, 29, 31, 33, (166, 214, 228), (70, 120, 140))
    icon(p.im, "k4-eisblock")
    p = Pix(30, 36, 1)
    p.oval(9, 1, 20, 12, (150, 82, 48), (44, 22, 14))
    p.box(12, 9, 18, 22, (128, 66, 40), (44, 22, 14), (178, 104, 64))
    p.box(4, 21, 26, 27, (196, 158, 84), (54, 38, 18), (238, 206, 132))
    p.box(3, 27, 27, 31, (150, 44, 42), (52, 16, 18))
    p.oval(4, 31, 26, 35, None, (150, 44, 42))
    icon(p.im, "k4-stempel")


def main():
    for f in (fischhalle, kuehlraum, kranhaus, kontor, props, items):
        f()
    print("Kapitel 4:", ", ".join(f"{f.name} {f.stat().st_size // 1024} KB" for f in sorted(OUT.rglob("k4-*"))))


if __name__ == "__main__":
    main()
