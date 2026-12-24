#!/usr/bin/env python3
"""Grafik für Kapitel 4: Räume und Figuren von James, dazu gezeichnete Requisiten und Gegenstände.

Aufruf: python3 tools/art_k4.py   (Python 3, Pillow, numpy)

Von James (design/rooms/k4-*, design/p4-props): die vier Räume, Hilke Matthes, Dr. Quast, Kiste 17.
PLATZHALTER, hier gezeichnet: alles, was in den Räumen für die Rätsel fehlt (Dachluke, Kisten auf dem Band,
Lücke im Regal, Hebel, Kartenkasten, Schreibmaschine, Schneefoto …) und die Inventarbilder.
"""
import math
import shutil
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


TOR = src("hafentor")
JAMES = ROOT / "design" / "p4-props"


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


# ------------------------------------------------------------------------------- Requisiten
def aged(im):
    """Kiste 17 ist fünfzehn Jahre älter als alle anderen: grauer, dunkler, Muscheln am Rand."""
    o = tint(im, (0.84, 0.88, 0.9), 0.62)
    d = ImageDraw.Draw(o)
    w, h = o.size
    for i in range(60):
        x, y = int(rng.uniform(6, w - 8)) // 3 * 3, int(h - abs(rng.normal(0, 22)) - 14) // 3 * 3
        if o.getpixel((x, y))[3]:
            d.rectangle((x, y, x + 2, y + 2), fill=(196, 198, 186, 255) if i % 3 else (78, 98, 84, 255))
    return o


def props():
    p = OUT / "props"

    def keep(im, name):
        im.save(p / f"k4-{name}.png", optimize=True)

    load = lambda n: Image.open(JAMES / f"{n}.png").convert("RGBA")
    keep(load("matthes"), "matthes")
    keep(load("quast"), "quast")
    closed, opened = aged(load("crate17-closed")), load("crate17-open")
    keep(closed, "kiste17")
    # Eis bleibt blau, nur das Holz altert.
    a, b = np.asarray(opened).astype(int), np.asarray(aged(opened)).copy()
    ice = (a[..., 2] > a[..., 0] + 6) & (a[..., 3] > 0)
    b[ice] = a[ice]
    keep(Image.fromarray(b.astype("uint8")), "kiste17-offen")

    # Dachluke: zwei Stahlklappen unter dem Dach, offen mit Regenhimmel
    for name in ("luke", "luke-offen"):
        q = Pix(252, 118)
        q.box(0, 0, 249, 114, (58, 48, 40), (14, 12, 14), (150, 112, 66), (34, 26, 24))
        q.box(10, 10, 239, 104, (20, 34, 56), (12, 14, 20))
        if name == "luke":
            for x in (13, 126):
                q.box(x, 12, x + 111, 102, (84, 96, 100), (18, 22, 28), (136, 146, 146), (52, 62, 68))
                q.line([(x + 6, 18), (x + 102, 94)], (66, 76, 82))
                q.line([(x + 102, 18), (x + 6, 94)], (66, 76, 82))
            for x in (100, 132):
                q.box(x, 50, x + 18, 64, (196, 158, 84), (52, 36, 18), (238, 206, 132))
        else:
            for i in range(40):
                x, y = rng.uniform(16, 230), rng.uniform(14, 84)
                q.line([(x, y), (x, y + 12)], (96, 128, 164))
            q.poly([(10, 10), (30, 26), (30, 104), (10, 104)], (84, 96, 100))
            q.poly([(239, 10), (219, 26), (219, 104), (239, 104)], (84, 96, 100))
        keep(q.out(0.05), name)

    # Drei Kisten auf dem Förderband, nach hinten kleiner
    for name, opened8 in (("band", False), ("band-offen", True)):
        o = Image.new("RGBA", (200, 140), CLEAR)
        for x, y, w in ((132, 4, 52), (72, 36, 64), (4, 76, 78)):
            c = crate(w, round(w * 0.74), (128, 84, 50))
            put(o, c, (x, y))
        if opened8:
            q = Pix(84, 24)
            q.poly([(3, 21), (12, 6), (72, 6), (78, 21)], (150, 206, 222), (52, 96, 116))
            q.line([(18, 12), (45, 12)], (240, 250, 252))
            put(o, q.out(0.03), (3, 62))
        keep(o, name)

    # Wasserspur vor der Kühlraumtür: halb durchsichtig, damit der Boden zu sehen bleibt
    w, h = 240, 84
    yy, xx = np.mgrid[0:h, 0:w]
    m = np.hypot((xx - 120) / 112, (yy - 48) / 32) + noise(w, h, 6, 0.1) < 1
    a = np.zeros((h, w, 4), "uint8")
    a[m] = (120, 176, 194, 62)
    a[m & (noise(w, h, 3, 1) > 1.7)] = (210, 236, 240, 110)
    keep(Image.fromarray(a), "pfuetze")

    # Regalplatz 17: dunkle Lücke, Reif am Rand, in der Mitte nass
    q = Pix(90, 69)
    q.box(0, 0, 87, 66, (14, 24, 30), (14, 24, 30))
    q.box(12, 57, 75, 66, (62, 124, 144), (120, 178, 192))
    for i in range(46):
        x = rng.uniform(0, 84)
        q.d.point(q.s([(x, 64 - abs(rng.normal(0, 4)))]), fill=(206, 230, 236))
    keep(q.out(0.05), "luecke")
    q = Pix(48, 129)
    q.box(0, 0, 45, 126, (176, 188, 186), (26, 36, 42), (226, 234, 230))
    q.box(18, 9, 27, 99, (236, 236, 226), (70, 80, 86))
    q.box(21, 54, 27, 99, (190, 58, 48), (190, 58, 48))
    q.oval(14, 93, 31, 112, (190, 58, 48), (90, 28, 24))
    keep(q.out(), "thermometer")
    keep(tint(cut(TOR, (944, 758, 1132, 794), [(980, 760), (1104, 760), (1131, 786), (1126, 793), (970, 793), (945, 768)]), (0.8, 1.0, 1.1)), "abfluss")

    # Drei Hebel auf dem Tisch im Kranhaus
    q = Pix(186, 114)
    q.poly([(9, 72), (24, 54), (159, 54), (174, 72)], (112, 126, 112), (16, 22, 24))
    q.box(6, 69, 180, 111, (74, 88, 78), (16, 22, 24), (128, 144, 124), (44, 54, 50))
    for x, t in ((42, -12), (93, 3), (141, 15)):
        q.box(x - 12, 60, x + 15, 69, (20, 24, 26), (12, 14, 18))
        q.line([(x, 63), (x + t, 12)], (176, 180, 170), 6)
        q.oval(x + t - 10, 0, x + t + 10, 20, (190, 62, 50), (52, 18, 18))
        q.d.point(q.s([(x + t - 3, 6)]), fill=(244, 150, 130))
        q.box(x - 12, 81, x + 15, 93, (148, 146, 126), (34, 40, 38))
    keep(q.out(), "hebel")
    q = Pix(90, 129)
    q.box(0, 0, 87, 126, (226, 216, 190), (40, 34, 30), (246, 240, 222))
    q.box(6, 6, 81, 57, (94, 158, 178), (40, 60, 70))
    q.box(6, 42, 81, 57, (226, 190, 118), (40, 60, 70))
    q.oval(57, 12, 72, 27, (250, 220, 120), (230, 170, 80))
    for y in range(69, 120, 12):
        for x in range(12, 78, 12):
            q.d.point(q.s([(x, y)]), fill=(98, 88, 78))
    keep(tint(q.out(), (0.8, 0.7, 0.56)), "kalender")
    # Kiste 17 klein am Kranseil, draußen im Regen
    q = Pix(57, 90)
    q.line([(27, 0), (6, 36)], (124, 132, 140))
    q.line([(27, 0), (48, 36)], (124, 132, 140))
    q.box(0, 36, 54, 84, (92, 94, 92), (14, 18, 24), (146, 148, 140), (52, 56, 60))
    for y in (51, 66):
        q.line([(3, y), (51, y)], (58, 62, 66))
    keep(q.out(), "haken")

    # Kontor: Schneefoto (liegt im gemalten Rahmen), Kartenkasten, Schreibmaschine, Tee
    q = Pix(189, 129)
    q.box(0, 0, 186, 126, (150, 146, 134), (60, 52, 44))
    q.box(3, 54, 183, 123, (212, 208, 194), (212, 208, 194))
    q.poly([(3, 54), (3, 42), (45, 33), (90, 45), (141, 33), (183, 42), (183, 54)], (112, 110, 104), (112, 110, 104))
    q.line([(153, 60), (153, 12)], (52, 48, 46), 6)
    q.line([(153, 15), (105, 9), (105, 30)], (52, 48, 46))
    for i in range(15):
        x, y = 72 + (i % 5) * 18, 60 + (i // 5) * 15
        q.box(x, y, x + 18, y + 15, (108, 100, 88), (58, 52, 48))
    q.box(24, 72, 48, 120, (56, 52, 50), (34, 30, 30))
    q.oval(26, 52, 46, 74, (200, 190, 174), (60, 54, 50))
    q.box(20, 48, 52, 58, (46, 42, 42), (30, 26, 26))
    for x in (9, 60):
        q.box(x, 96, x + 9, 120, (66, 62, 58), (40, 36, 36))
    for i in range(70):
        q.d.point(q.s([(rng.uniform(4, 180), rng.uniform(4, 120))]), fill=(238, 236, 226))
    keep(q.out(0.05), "foto")
    q = Pix(84, 135)
    q.box(0, 0, 81, 132, (92, 58, 38), (26, 16, 14), (158, 106, 64), (54, 34, 26))
    q.box(9, 9, 72, 123, (40, 52, 46), (26, 16, 14))
    for i, y in enumerate((18, 54, 90)):
        q.box(33, y, 45, y + 6, (222, 180, 100), (60, 42, 20))
        if i:
            q.box(21, y + 6, 60, y + 30, (166, 172, 164), (30, 38, 42), (216, 220, 208))
    keep(q.out(), "kartenkasten")
    q = Pix(141, 99)
    q.box(27, 3, 105, 33, (232, 222, 196), (50, 44, 38), (250, 244, 224))
    q.box(6, 27, 126, 45, (44, 46, 46), (12, 14, 18), (104, 100, 88))
    q.poly([(15, 45), (117, 45), (129, 90), (3, 90)], (58, 70, 62), (12, 16, 16))
    for y in range(3):
        for x in range(9):
            q.box(19 + x * 11 - y * 3, 54 + y * 11, 26 + x * 11 - y * 3, 61 + y * 11, (214, 200, 168), (24, 26, 26))
    keep(q.out(), "schreibmaschine")
    q = Pix(72, 48)
    q.oval(3, 30, 63, 45, (222, 214, 194), (40, 34, 32))
    q.box(15, 9, 51, 39, (236, 228, 206), (40, 34, 32), (255, 250, 232))
    q.oval(48, 15, 60, 30, None, (40, 34, 32))
    q.box(18, 9, 48, 15, (178, 114, 48), (90, 56, 28))
    keep(q.out(0.04), "tee")
    q = Pix(81, 54)
    q.box(0, 0, 78, 51, (244, 236, 214), (60, 50, 42), (255, 250, 234))
    for y in (12, 24, 36):
        q.line([(9, y), (66 - y % 9, y)], (70, 64, 66))
    keep(q.out(0.03), "vermerk")


def rooms():
    for f in sorted(SRC.glob("k4-*.webp")):
        shutil.copyfile(f, OUT / "rooms" / f.name)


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
    for f in (rooms, props, items):
        f()
    print("Kapitel 4:", ", ".join(f"{f.name} {f.stat().st_size // 1024} KB" for f in sorted(OUT.rglob("k4-*"))))


if __name__ == "__main__":
    main()
