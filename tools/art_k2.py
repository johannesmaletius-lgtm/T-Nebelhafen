#!/usr/bin/env python3
"""Zeichnet die PLATZHALTERGRAFIK für Kapitel 2 (Räume, Requisiten, Gegenstände).

Aufruf: python3 tools/art_k2.py   (Python 3, Pillow, numpy)

Alles hier ist gezeichneter Ersatz, bis James nach design/handoff/K2-ART.md liefert.
Arbeitsraster 558×314, dreifach vergrößert auf 1672×941. Dieselben Zahlen stehen in src/chapters/k2/rooms.ts.
"""
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "public" / "art"
W, H, K = 558, 314, 3
CLEAR = (0, 0, 0, 0)
WARM, COLD, GREEN = (1.0, 0.68, 0.34), (0.36, 0.52, 0.78), (0.45, 0.9, 0.6)
INK = (13, 12, 18)


def shade(c, k):
    return tuple(max(0, min(255, round(v * k))) for v in c)


class Plate:
    """Farbe, Eigenleuchten und Lampen getrennt. Erst render() macht daraus Licht."""

    def __init__(self, seed, ambient):
        self.im = Image.new("RGB", (W, H))
        self.d = ImageDraw.Draw(self.im)
        self.glow = Image.new("RGB", (W, H))
        self.g = ImageDraw.Draw(self.glow)
        self.rng = np.random.default_rng(seed)
        self.ambient, self.lights, self.floor, self.wet = ambient, [], H, 0.0

    def rect(self, x, y, w, h, c, o=INK):
        self.d.rectangle((x, y, x + w - 1, y + h - 1), fill=c, outline=o)

    def box(self, x, y, w, h, c, o=INK):
        """Körper mit Lichtkante oben links und Schattenkante unten rechts."""
        self.rect(x, y, w, h, c, o)
        if w > 4 and h > 4:
            self.d.line((x + 1, y + 1, x + w - 2, y + 1), fill=shade(c, 1.45))
            self.d.line((x + 1, y + 1, x + 1, y + h - 2), fill=shade(c, 1.2))
            self.d.line((x + 1, y + h - 2, x + w - 2, y + h - 2), fill=shade(c, 0.6))
            self.d.line((x + w - 2, y + 2, x + w - 2, y + h - 2), fill=shade(c, 0.7))

    def grain(self, x, y, w, h, amount=0.12, streak=False):
        """Unruhe in Flächen, bei Holz als Maserung."""
        a = np.asarray(self.im).astype(float)
        n = self.rng.random((h, 1 if streak else w, 1)) if streak else self.rng.random((h, w, 1))
        if streak:
            n = np.repeat(n, w, 1) * 0.6 + self.rng.random((h, w, 1)) * 0.4
        a[y:y + h, x:x + w] *= 1 + (n - 0.5) * 2 * amount
        self.im.paste(Image.fromarray(a.clip(0, 255).astype("uint8")))

    def wood(self, x, y, w, h, c, plank=0, o=INK):
        self.box(x, y, w, h, c, o)
        for i in range(y + 2, y + h - 2, 2):
            for _ in range(max(1, w // 26)):
                s = x + 2 + int(self.rng.integers(0, max(1, w - 6)))
                e = min(x + w - 3, s + int(self.rng.integers(3, 16)))
                self.d.line((s, i, e, i), fill=shade(c, float(self.rng.choice([0.8, 0.88, 1.12]))))
        if plank:
            for i in range(x + plank, x + w - 2, plank):
                self.d.line((i, y + 1, i, y + h - 2), fill=shade(c, 0.5))
                self.d.line((i + 1, y + 1, i + 1, y + h - 2), fill=shade(c, 1.2))

    def bricks(self, x, y, w, h, c, bw=9, bh=4):
        self.d.rectangle((x, y, x + w - 1, y + h - 1), fill=shade(c, 0.5))
        for r, yy in enumerate(range(y, y + h, bh)):
            for xx in range(x - (bw // 2 if r % 2 else 0), x + w, bw):
                k = float(self.rng.uniform(0.78, 1.18))
                a, b = max(x, xx), min(x + w - 1, xx + bw - 2)
                if b >= a:
                    self.d.rectangle((a, yy, b, min(y + h - 1, yy + bh - 2)), fill=shade(c, k))
                    self.d.line((a, yy, b, yy), fill=shade(c, k * 1.18))

    def plaster(self, x, y, w, h, c):
        self.d.rectangle((x, y, x + w - 1, y + h - 1), fill=c)
        for _ in range(w * h // 70):
            a, b = x + int(self.rng.integers(0, w)), y + int(self.rng.integers(0, h))
            self.d.line((a, b, min(x + w - 1, a + int(self.rng.integers(1, 6))), b), fill=shade(c, float(self.rng.uniform(0.88, 1.1))))

    def tiles(self, y0, a, b, rows=9, vx=W / 2, cols=26, cobble=False):
        """Boden in Fluchtperspektive."""
        self.floor = y0
        ys = [y0 + (H - y0) * (i / rows) ** 1.45 for i in range(rows + 1)]
        spread = 2.1
        for r in range(rows):
            t0, t1 = (ys[r] - y0) / (H - y0), (ys[r + 1] - y0) / (H - y0)
            s0, s1 = 1 + t0 * (spread - 1), 1 + t1 * (spread - 1)
            cw = W / cols * 1.25
            for c in range(-cols, cols + 1):
                off = 0.5 if cobble and r % 2 else 0
                xs = [vx + (c + off) * cw * s0, vx + (c + 1 + off) * cw * s0, vx + (c + 1 + off) * cw * s1, vx + (c + off) * cw * s1]
                if max(xs) < 0 or min(xs) > W:
                    continue
                k = float(self.rng.uniform(0.82, 1.14))
                col = shade(a if cobble or (r + c) % 2 else b, k)
                self.d.polygon([(xs[0], ys[r]), (xs[1], ys[r]), (xs[2], ys[r + 1]), (xs[3], ys[r + 1])], fill=col, outline=shade(col, 0.55))
                self.d.line((xs[0] + 1, ys[r] + 1, xs[1] - 1, ys[r] + 1), fill=shade(col, 1.25))

    def lamp(self, x, y, r, c=WARM, power=1.0):
        self.lights.append((x, y, r, c, power))

    def lit(self, box, c):
        self.d.rectangle(box, fill=c)
        self.g.rectangle(box, fill=c)

    def pendant(self, x, y, c=(38, 74, 66), power=1.0):
        self.d.line((x, 0, x, y - 9), fill=(120, 92, 46))
        self.d.polygon([(x - 4, y - 9), (x + 4, y - 9), (x + 15, y), (x - 15, y)], fill=c, outline=INK)
        self.d.line((x - 8, y - 5, x - 3, y - 8), fill=shade(c, 1.9))
        self.lit((x - 11, y, x + 11, y + 2), (255, 226, 150))
        self.lamp(x, y + 8, 120, power=power)

    def clock(self, x, y, r, hh, mm, face=(222, 210, 178), rim=(120, 92, 46)):
        self.d.ellipse((x - r, y - r, x + r, y + r), fill=face, outline=INK)
        self.d.ellipse((x - r + 1, y - r + 1, x + r - 1, y + r - 1), outline=rim)
        for i in range(12):
            a = i * math.pi / 6
            self.d.point((x + math.sin(a) * (r - 3), y - math.cos(a) * (r - 3)), fill=INK)
        for a, n in ((math.pi * 2 * ((hh % 12) + mm / 60) / 12, r * 0.45), (math.pi * 2 * mm / 60, r * 0.7)):
            self.d.line((x, y, x + math.sin(a) * n, y - math.cos(a) * n), fill=INK, width=1)

    def paper(self, x, y, w, h, c=(214, 202, 170)):
        self.rect(x, y, w, h, c, (70, 58, 42))
        for i in range(y + 3, y + h - 2, 3):
            self.d.line((x + 2, i, x + w - 3 - int(self.rng.integers(0, max(1, w // 3))), i), fill=shade(c, 0.62))

    def frame(self, x, y, w, h, c=(108, 74, 38)):
        self.box(x - 2, y - 2, w + 4, h + 4, c)

    def sky(self, x, y, w, h, horizon=None):
        a = np.asarray(self.im).copy()
        t = np.linspace(0, 1, h)[:, None, None]
        n = self.rng.random((h, w, 1))
        base = np.array([12, 22, 42]) * (1 - t) + np.array([30, 50, 74]) * t
        a[y:y + h, x:x + w] = (base * (0.9 + 0.2 * (n > 0.5))).clip(0, 255)
        self.im.paste(Image.fromarray(a.astype("uint8")))
        for _ in range(w * h // 170):
            rx, ry = x + int(self.rng.integers(0, w)), y + int(self.rng.integers(0, max(1, h - 5)))
            self.d.line((rx, ry, rx, ry + 3), fill=(74, 98, 126))

    def ferry(self, x, y, k=1.0):
        s = lambda v: round(v * k)
        self.d.polygon([(x, y - s(9)), (x + s(62), y - s(9)), (x + s(58), y), (x + s(5), y)], fill=(34, 42, 58), outline=INK)
        self.d.rectangle((x + s(10), y - s(17), x + s(52), y - s(9)), fill=(124, 134, 142), outline=INK)
        self.d.rectangle((x + s(18), y - s(23), x + s(42), y - s(17)), fill=(148, 156, 160), outline=INK)
        self.d.line((x + s(30), y - s(34), x + s(30), y - s(23)), fill=(120, 126, 132))
        for i in range(x + s(13), x + s(50), max(3, s(6))):
            self.lit((i, y - s(14), i + 1, y - s(13)), (255, 200, 110))

    def desk(self, x, y, w, h, c=(92, 56, 34)):
        self.d.rectangle((x + 3, y + h - 2, x + w - 3, y + h + 1), fill=(10, 10, 14))
        self.wood(x + 3, y + 5, w - 6, h - 5, shade(c, 0.8))
        for dx in (6, w - 30):
            for i in range(2):
                self.box(x + dx, y + 11 + i * 17, 24, 15, c)
                self.d.rectangle((x + dx + 9, y + 17 + i * 17, x + dx + 14, y + 18 + i * 17), fill=(190, 150, 80))
        self.d.rectangle((x + 34, y + 12, x + w - 35, y + h - 2), fill=(16, 13, 16))
        self.wood(x, y, w, 6, shade(c, 1.25))

    def render(self, name):
        a = np.asarray(self.im).astype(float) / 255
        yy, xx = np.mgrid[0:H, 0:W].astype(float)
        light = np.ones((H, W, 3)) * np.array(self.ambient)
        for x, y, r, c, p in self.lights:
            d = np.hypot(xx - x, (yy - y) * 1.05)
            f = np.clip(1 - d / r, 0, 1) ** 1.6
            # Stufen statt Verlauf: Licht wie von Hand gesetzt.
            f = np.floor(f * 11 + (np.indices((H, W)).sum(0) % 2) * 0.5) / 11
            light += f[..., None] * np.array(c) * 1.9 * p
        out = a * light
        fl = self.floor
        if fl < H:
            # Spiegelung: heller Bereich über der Bodenkante, senkrecht verschmiert.
            em = np.asarray(self.glow).astype(float) / 255
            col = em[:fl].max(0)
            for x, y, r, c, p in self.lights:
                if y < fl:
                    col += np.exp(-((np.arange(W) - x) / 9) ** 2)[:, None] * np.array(c) * 0.55 * p
            depth = np.linspace(1, 0.25, H - fl)[:, None, None]
            # Waagerechte Striche von vier Pixeln statt Rauschen.
            wob = np.repeat(self.rng.random((H - fl, W // 4 + 1)), 4, 1)[:, :W, None]
            wob = (0.35 + 0.65 * (wob > 0.45)) * (np.sin(np.arange(H - fl) * 1.7)[:, None, None] * 0.25 + 0.75)
            out[fl:] += col[None] * depth * wob * self.wet
        em = np.asarray(self.glow).astype(float) / 255
        out = np.maximum(out, em)
        vig = 1 - 0.42 * np.clip(np.hypot((xx - W / 2) / (W / 2), (yy - H * 0.52) / (H / 2)) - 0.55, 0, 1)
        out = (out * vig[..., None]).clip(0, 1) ** 0.94
        im = Image.fromarray((out * 255).astype("uint8")).quantize(112, Image.MEDIANCUT, dither=Image.NONE).convert("RGB")
        im.resize((W * K, H * K), Image.NEAREST).crop((0, 0, 1672, 941)).save(OUT / "rooms" / f"{name}.webp", lossless=True, method=6)


# ------------------------------------------------------------------ Rathausplatz
def rathausplatz():
    p = Plate(2, (0.40, 0.48, 0.66))
    d = p.d
    p.sky(0, 0, W, 174)
    d.polygon([(408, 174), (430, 150), (470, 158), (500, 120), (540, 112), (558, 118), (558, 174)], fill=(16, 27, 38))
    d.rectangle((523, 84, 530, 114), fill=(150, 150, 146), outline=INK)
    d.rectangle((523, 94, 530, 100), fill=(110, 48, 44))
    p.lit((524, 78, 529, 83), (255, 214, 120))
    d.polygon([(523, 80), (430, 64), (430, 74)], fill=(52, 66, 82))
    d.rectangle((400, 172, W, 214), fill=(18, 36, 54))
    for _ in range(150):
        x, y = int(p.rng.integers(404, W)), int(p.rng.integers(174, 213))
        d.line((x, y, x + int(p.rng.integers(3, 10)), y), fill=(36, 62, 84))
    p.ferry(484, 178, 1.05)
    d.polygon([(0, 128), (18, 116), (40, 128), (40, 216), (0, 216)], fill=(40, 40, 50), outline=INK)
    p.bricks(0, 150, 40, 66, (66, 48, 50))
    for x in range(414, W, 26):
        d.rectangle((x, 196, x + 5, 216), fill=(44, 34, 30), outline=INK)
        d.arc((x + 3, 192, x + 28, 208), 20, 160, fill=(80, 84, 92))
    # Rathaus
    d.polygon([(30, 42), (56, 12), (392, 12), (418, 42)], fill=(38, 46, 58), outline=INK)
    for y in range(15, 42, 4):
        k = (y - 12) / 30
        for x in range(round(56 - 26 * k), round(392 + 26 * k), 8):
            d.arc((x, y - 3, x + 8, y + 3), 0, 180, fill=(58, 70, 84))
    p.bricks(40, 42, 368, 172, (116, 58, 50))
    d.rectangle((36, 39, 412, 43), fill=(142, 128, 104), outline=INK)
    d.rectangle((40, 139, 408, 143), fill=(142, 128, 104), outline=INK)
    d.rectangle((40, 204, 408, 214), fill=(84, 82, 82), outline=INK)
    for x in (40, 402):
        for y in range(44, 204, 10):
            p.box(x - 2 if x == 40 else x, y, 9, 8, (134, 122, 102))
    # Uhrengiebel
    d.polygon([(184, 42), (184, 16), (224, -10), (264, 16), (264, 42)], fill=(116, 58, 50), outline=INK)
    p.bricks(186, 16, 76, 26, (116, 58, 50))
    d.line((182, 16, 224, -11), fill=(150, 136, 110), width=3)
    d.line((224, -11, 266, 16), fill=(150, 136, 110), width=3)
    p.clock(224, 23, 16, 12, 20)
    p.lamp(224, 22, 40, WARM, 0.55)
    # Fenster: Zimmer 22 ist das zweite von rechts im mittleren Stock.
    for y in (48, 80, 112):
        for x in (77, 150, 224, 298, 371):
            on = y == 80 and x == 298
            d.rectangle((x - 16, y - 3, x + 15, y + 25), fill=(134, 122, 102), outline=INK)
            if on:
                p.lit((x - 12, y, x + 11, y + 21), (250, 192, 96))
                p.lit((x - 12, y, x + 11, y + 4), (255, 222, 150))
                for a in ((x - 9, y + 12, x - 5, y + 21), (x + 5, y + 9, x + 8, y + 21)):
                    p.lit(a, (176, 110, 48))
                p.lamp(x, y + 11, 74, WARM, 0.9)
            else:
                d.rectangle((x - 12, y, x + 11, y + 21), fill=(26, 38, 54))
                d.line((x - 10, y + 12, x - 2, y + 2), fill=(48, 68, 90))
                if p.rng.random() > 0.5:
                    d.rectangle((x - 12, y, x + 11, y + 6), fill=(62, 64, 70))
            for t in (p.g, d):
                t.line((x, y, x, y + 21), fill=(30, 26, 26))
                t.line((x - 12, y + 8, x + 11, y + 8), fill=(30, 26, 26))
            d.rectangle((x - 18, y + 23, x + 17, y + 26), fill=(150, 138, 114), outline=INK)
    # Erdgeschoss
    d.rectangle((52, 156, 102, 200), fill=(134, 122, 102), outline=INK)
    d.rectangle((56, 160, 98, 196), fill=(24, 34, 48))
    for x in (66, 77, 88):
        d.line((x, 160, x, 196), fill=(20, 18, 22))
    d.rectangle((194, 144, 254, 212), fill=(142, 128, 104), outline=INK)
    d.pieslice((200, 142, 248, 178), 180, 360, fill=(58, 46, 40), outline=INK)
    d.rectangle((202, 158, 246, 211), fill=(30, 58, 54), outline=INK)
    for x in (204, 225):
        p.box(x, 160, 20, 50, (34, 70, 64))
        p.box(x + 3, 164, 14, 18, (24, 44, 46))
        p.box(x + 3, 186, 14, 20, (30, 60, 56))
    d.rectangle((221, 184, 223, 190), fill=(208, 166, 84))
    p.box(190, 211, 68, 5, (128, 122, 112))
    p.box(184, 215, 80, 6, (112, 108, 102))
    # Nachtklappe
    p.box(262, 164, 24, 24, (120, 92, 46))
    p.lit((265, 168, 282, 181), (248, 186, 88))
    d.rectangle((260, 187, 288, 190), fill=(150, 116, 60), outline=INK)
    d.ellipse((290, 172, 295, 177), fill=(220, 180, 96), outline=INK)
    p.lamp(274, 178, 62, WARM, 0.85)
    # Glaskasten
    p.box(318, 156, 58, 42, (52, 66, 62))
    d.rectangle((322, 160, 371, 193), fill=(70, 78, 72))
    for a in ((325, 163, 13, 17), (341, 162, 14, 21), (358, 165, 11, 14), (326, 183, 12, 9)):
        p.paper(*a)
    d.line((326, 190, 342, 162), fill=(150, 168, 170))
    p.lit((322, 158, 371, 159), (246, 210, 140))
    p.lamp(346, 164, 50, WARM, 0.55)
    # Wegweiser
    d.rectangle((124, 160, 127, 222), fill=(74, 82, 90), outline=INK)
    d.rectangle((165, 160, 168, 222), fill=(74, 82, 90), outline=INK)
    p.box(116, 152, 60, 48, (196, 184, 152))
    for y in range(158, 196, 5):
        d.line((121, y, 126, y), fill=(120, 50, 46))
        d.line((130, y, 130 + int(p.rng.integers(22, 40)), y), fill=(84, 76, 64))
    # Laterne links am Portal, Laternenmast rechts
    for x in (188,):
        p.lit((x - 3, 152, x + 2, 160), (255, 206, 120))
        d.rectangle((x - 5, 149, x + 4, 151), fill=INK)
        p.lamp(x, 158, 80, WARM, 0.9)
    d.rectangle((428, 104, 431, 222), fill=(34, 42, 50), outline=INK)
    d.polygon([(421, 104), (438, 104), (434, 94), (425, 94)], fill=(34, 42, 50), outline=INK)
    p.lit((424, 105, 435, 114), (255, 206, 120))
    p.lamp(430, 112, 96, WARM, 1.0)
    # Boden
    p.tiles(214, (62, 70, 86), (54, 62, 78), rows=13, cols=34, cobble=True)
    p.wet = 0.85
    # Denkmal
    p.box(448, 186, 44, 40, (104, 106, 108))
    p.box(444, 222, 52, 8, (92, 94, 98))
    d.polygon([(460, 186), (480, 186), (478, 156), (480, 138), (462, 138), (463, 156)], fill=(70, 96, 88), outline=INK)
    d.ellipse((464, 124, 476, 138), fill=(78, 106, 96), outline=INK)
    d.polygon([(460, 127), (480, 127), (476, 121), (464, 121)], fill=(60, 84, 78), outline=INK)
    d.polygon([(478, 140), (500, 134), (501, 138), (479, 147)], fill=(70, 96, 88), outline=INK)
    d.line((465, 142, 465, 180), fill=(104, 134, 120))
    d.ellipse((466, 114, 475, 120), fill=(140, 144, 148), outline=INK)
    d.point((475, 116), fill=(228, 160, 76))
    # Dienstfahrrad
    for x in (12, 34):
        d.ellipse((x - 9, 206, x + 9, 224), outline=(26, 28, 32), width=2)
        d.ellipse((x - 6, 209, x + 6, 221), outline=(96, 104, 110))
    d.line([(12, 215), (20, 203), (31, 203), (22, 215), (12, 215)], fill=(150, 60, 48))
    d.line([(20, 203), (22, 215)], fill=(150, 60, 48))
    d.line([(34, 215), (30, 198), (26, 197)], fill=(130, 134, 138))
    d.rectangle((16, 200, 23, 202), fill=(48, 32, 26))
    # Pfütze
    d.ellipse((120, 258, 196, 276), fill=(34, 48, 70), outline=(28, 34, 46))
    d.ellipse((130, 261, 184, 272), outline=(66, 88, 116))
    for x in (150, 160):
        d.line((x, 262, x + 4, 270), fill=(240, 180, 90))
    p.render("k2-rathausplatz")


def wainscot(p, wall, panel, floor, top=172):
    p.plaster(0, 0, W, floor, wall)
    p.d.rectangle((0, 0, W, 26), fill=shade(wall, 0.55))
    p.d.rectangle((0, 24, W, 28), fill=shade(panel, 1.2), outline=INK)
    p.wood(0, top, W, floor - top, panel, plank=19)
    p.wood(0, top - 4, W, 5, shade(panel, 1.35))
    p.wood(0, floor - 7, W, 7, shade(panel, 0.8))


def paternoster(p, x, y, w, floor, n):
    """Offene Schächte mit wandernden Kabinen."""
    d = p.d
    p.wood(x - 6, y - 12, w * n + (n - 1) * 5 + 12, floor - y + 12, (82, 46, 32))
    d.rectangle((x - 2, y - 9, x + w * n + (n - 1) * 5 + 1, y - 4), fill=(190, 150, 80), outline=INK)
    for i in range(n):
        sx = x + i * (w + 5)
        d.rectangle((sx, y, sx + w - 1, floor - 1), fill=(9, 9, 13))
        off = 0 if i == 0 else 52
        for cy in (y + 22 - off, y + 22 - off + 118):
            t, b = max(y, cy), min(floor - 1, cy + 104)
            if b - t < 6:
                continue
            d.rectangle((sx + 2, t, sx + w - 3, b), fill=(112, 72, 44))
            for k in range(sx + 7, sx + w - 4, 6):
                d.line((k, t, k, b), fill=(86, 52, 32))
            d.rectangle((sx + 2, b - 5, sx + w - 3, b), fill=(64, 42, 30))
            if t == cy:
                p.lit((sx + w // 2 - 4, t + 1, sx + w // 2 + 3, t + 2), (255, 216, 140))
                p.lamp(sx + w // 2, t + 14, 42, WARM, 0.7)
        d.rectangle((sx + w - 4, floor - 74, sx + w - 3, floor - 30), fill=(208, 166, 84))


def panel_door(p, x, y, w, h, c, glass=None):
    p.wood(x - 5, y - 6, w + 10, h + 6, shade(c, 0.72))
    p.box(x, y, w, h, c)
    if glass:
        p.d.rectangle((x + 6, y + 6, x + w - 7, y + h // 2 - 4), fill=glass, outline=INK)
        p.d.line((x + 9, y + h // 2 - 12, x + w - 14, y + 10), fill=shade(glass, 1.6))
    else:
        p.box(x + 6, y + 6, w - 12, h // 2 - 12, shade(c, 0.86))
    p.box(x + 6, y + h // 2 + 6, w - 12, h // 2 - 14, shade(c, 0.86))
    p.d.rectangle((x + w - 6, y + h // 2 - 2, x + w - 3, y + h // 2 + 4), fill=(214, 172, 88), outline=INK)


# ------------------------------------------------------------------ Foyer
def foyer():
    p = Plate(3, (0.50, 0.52, 0.62))
    d = p.d
    wainscot(p, (128, 122, 100), (52, 84, 74), 236)
    for x in (98, 262, 370, 510):
        p.box(x - 5, 26, 11, 210, (142, 128, 100))
        p.box(x - 8, 26, 17, 8, (160, 144, 110))
        p.box(x - 8, 226, 17, 10, (110, 100, 82))
    # Ausgang
    panel_door(p, 10, 98, 46, 140, (36, 66, 60), (38, 58, 82))
    d.line((33, 104, 33, 160), fill=INK)
    # Hausordnung
    p.frame(66, 106, 26, 38)
    p.paper(66, 106, 26, 38)
    # Büste
    p.box(68, 190, 24, 46, (124, 118, 108))
    p.box(65, 186, 30, 6, (150, 142, 128))
    d.polygon([(68, 186), (92, 186), (88, 176), (72, 176)], fill=(176, 170, 156), outline=INK)
    d.ellipse((72, 158, 88, 178), fill=(188, 182, 166), outline=INK)
    d.line((76, 167, 78, 167), fill=INK)
    d.line((83, 167, 85, 167), fill=INK)
    d.polygon([(76, 171), (84, 171), (80, 178)], fill=(150, 144, 130))
    # Loge
    p.wood(108, 84, 106, 152, (96, 58, 36))
    p.wood(104, 78, 114, 9, (122, 78, 46))
    p.lit((116, 108, 199, 171), (150, 100, 50))
    for x0, y0, x1, y1, c in ((120, 112, 142, 168, (112, 70, 36)), (176, 112, 196, 150, (112, 70, 36)), (180, 116, 192, 128, (196, 170, 120))):
        p.lit((x0, y0, x1, y1), c)
    p.lit((150, 108, 166, 111), (255, 230, 160))
    p.lamp(158, 128, 92, WARM, 1.0)
    for t in (d, p.g):
        t.rectangle((116, 108, 199, 171), outline=(40, 26, 20))
    p.wood(106, 170, 110, 7, (142, 94, 54))
    for x in (112, 146, 180):
        p.box(x, 184, 28, 44, (84, 50, 32))
    d.ellipse((204, 162, 212, 170), fill=(214, 172, 88), outline=INK)
    # Schlüsselbrett
    p.wood(220, 102, 38, 58, (88, 54, 34))
    for r in range(5):
        for c in range(4):
            x, y = 225 + c * 9, 107 + r * 11
            d.point((x, y), fill=(230, 200, 130))
            if (r, c) != (1, 0):
                d.line((x, y + 1, x, y + 6), fill=(196, 160, 84))
                d.rectangle((x - 1, y + 5, x + 1, y + 7), fill=(150, 116, 60))
    # Wartebank
    p.wood(218, 196, 42, 5, (112, 66, 38))
    p.wood(218, 182, 42, 5, (112, 66, 38))
    p.wood(218, 208, 42, 5, (130, 78, 44))
    for x in (220, 254):
        d.rectangle((x, 180, x + 3, 236), fill=(38, 44, 46), outline=INK)
    # Paternoster mit Uhr
    paternoster(p, 274, 98, 40, 236, 2)
    p.clock(316, 66, 14, 12, 20)
    p.lamp(316, 66, 44, WARM, 0.4)
    # Hausplan
    p.frame(378, 104, 48, 52)
    p.paper(378, 104, 48, 52, (188, 196, 178))
    d.rectangle((380, 106, 423, 153), fill=(188, 196, 178))
    for a in ((384, 110, 396, 120), (402, 110, 418, 120), (384, 126, 396, 136), (402, 126, 418, 136), (384, 142, 396, 150), (402, 142, 418, 150)):
        d.rectangle(a, outline=(52, 78, 84))
    for a in ((396, 115, 402, 115), (390, 120, 390, 126), (410, 120, 410, 126), (396, 131, 402, 131), (410, 136, 410, 142), (396, 146, 402, 146)):
        d.line(a, fill=(150, 56, 50))
    # Nummernspender
    d.rectangle((393, 196, 396, 234), fill=(60, 66, 72), outline=INK)
    p.box(386, 176, 18, 22, (150, 52, 46))
    d.rectangle((390, 192, 399, 201), fill=(226, 216, 186), outline=INK)
    d.ellipse((384, 231, 405, 237), fill=(52, 58, 64), outline=INK)
    # Telefonzentrale
    p.wood(432, 116, 68, 120, (90, 54, 36))
    d.rectangle((438, 122, 493, 172), fill=(28, 30, 34), outline=INK)
    for r in range(3):
        for c in range(5):
            x, y = 443 + c * 10, 128 + r * 14
            d.ellipse((x, y, x + 5, y + 5), fill=(190, 150, 80), outline=INK)
            d.point((x + 2, y + 2), fill=INK)
            d.point((x + 2, y - 2), fill=(150, 56, 40))
    p.wood(428, 176, 76, 8, (130, 82, 48))
    for x, c in ((446, (160, 56, 48)), (462, (206, 186, 140)), (478, (70, 128, 118))):
        d.line([(x, 177), (x + 2, 168), (x + 7, 164)], fill=c, width=2)
        d.rectangle((x - 1, 172, x + 1, 178), fill=(214, 172, 88))
    d.arc((484, 158, 504, 184), 270, 80, fill=(24, 24, 28), width=2)
    d.rectangle((441, 184, 443, 232), fill=(56, 34, 26))
    p.lit((465, 119, 468, 120), (255, 120, 80))
    # Treppe mit Kordel
    d.rectangle((516, 100, W, 236), fill=(26, 26, 32))
    for i in range(11):
        y = 226 - i * 12
        p.box(520 + i * 3, y, 60, 12, shade((118, 82, 54), 1 - i * 0.06))
    d.line((516, 176, 558, 92), fill=(150, 104, 60), width=3)
    d.rectangle((516, 178, 520, 238), fill=(208, 166, 84), outline=INK)
    d.ellipse((514, 172, 522, 180), fill=(220, 180, 96), outline=INK)
    d.arc((518, 170, 580, 214), 20, 175, fill=(150, 44, 48), width=3)
    p.tiles(236, (92, 88, 82), (44, 50, 56), rows=8, cols=20)
    p.wet = 0.5
    p.pendant(62, 62, power=0.75)
    p.pendant(238, 58, power=0.85)
    p.pendant(462, 62, power=0.95)
    p.render("k2-foyer")


# ------------------------------------------------------------------ Zeitstelle
def zeitstelle():
    p = Plate(4, (0.52, 0.51, 0.62))
    d = p.d
    wainscot(p, (112, 94, 78), (88, 54, 38), 234, 160)
    paternoster(p, 8, 100, 40, 234, 1)
    # Uhrenwand
    for i, (x, y, r, hh, mm) in enumerate(((72, 60, 11, 12, 20), (98, 74, 12, 12, 20), (124, 58, 10, 12, 20), (150, 74, 12, 12, 20), (176, 60, 11, 12, 0))):
        p.box(x - r - 3, y - r - 3, 2 * r + 7, 2 * r + 7, ((96, 58, 34), (60, 66, 72), (108, 78, 40), (84, 48, 34), (150, 116, 60))[i])
        p.clock(x, y, r, hh, mm)
    # Panzerschrank
    d.rectangle((66, 234, 112, 238), fill=(10, 10, 14))
    p.box(62, 168, 52, 68, (58, 74, 72))
    p.box(67, 173, 42, 56, (66, 86, 82))
    d.ellipse((80, 188, 98, 206), fill=(190, 184, 168), outline=INK)
    d.ellipse((85, 193, 93, 201), fill=(70, 74, 78), outline=INK)
    d.line((89, 189, 89, 192), fill=(150, 44, 40))
    d.line((76, 214, 92, 214), fill=(214, 172, 88), width=2)
    d.line((84, 209, 84, 219), fill=(214, 172, 88), width=2)
    for y in (180, 218):
        d.rectangle((108, y, 111, y + 6), fill=(150, 116, 60), outline=INK)
    # Merkblatt
    p.paper(124, 108, 24, 32)
    d.ellipse((134, 105, 137, 108), fill=(170, 50, 46))
    # Fenster
    d.rectangle((202, 46, 288, 146), fill=(74, 46, 34), outline=INK)
    p.sky(207, 51, 76, 88)
    d.polygon([(207, 122), (230, 112), (262, 116), (283, 104), (283, 128), (207, 128)], fill=(18, 28, 40))
    d.rectangle((207, 126, 283, 139), fill=(22, 40, 58))
    p.ferry(212, 132, 0.72)
    d.rectangle((268, 88, 271, 106), fill=(150, 150, 146))
    p.lit((268, 85, 271, 87), (255, 214, 120))
    for x in (232, 258):
        d.rectangle((x, 51, x + 1, 139), fill=(60, 38, 28))
    d.rectangle((207, 82, 283, 83), fill=(60, 38, 28))
    p.wood(198, 144, 94, 5, (118, 74, 46))
    d.polygon([(196, 42), (212, 42), (206, 90), (198, 140)], fill=(108, 44, 44), outline=INK)
    d.polygon([(294, 42), (278, 42), (284, 90), (292, 140)], fill=(108, 44, 44), outline=INK)
    d.rectangle((192, 40, 298, 42), fill=(208, 166, 84), outline=INK)
    # Dienstzimmer: offen, leer
    p.wood(296, 98, 50, 136, (74, 44, 32))
    d.rectangle((301, 104, 340, 233), fill=(15, 17, 26))
    d.rectangle((306, 124, 324, 158), fill=(28, 42, 62), outline=(10, 10, 14))
    d.line((315, 124, 315, 158), fill=(10, 10, 14))
    d.rectangle((304, 184, 328, 233), fill=(30, 24, 26))
    d.rectangle((309, 166, 321, 186), fill=(38, 28, 28))
    p.box(328, 104, 13, 130, (104, 64, 42))
    d.rectangle((331, 110, 337, 160), fill=(70, 90, 96), outline=INK)
    # Garderobe mit einem Bügel
    d.rectangle((356, 116, 358, 234), fill=(116, 74, 44), outline=INK)
    d.line((348, 126, 357, 118), fill=(140, 92, 54), width=2)
    d.line((357, 118, 367, 126), fill=(140, 92, 54), width=2)
    d.line([(362, 128), (355, 136), (370, 136), (362, 128)], fill=(196, 160, 84))
    d.polygon([(349, 234), (366, 234), (358, 226)], fill=(90, 56, 34), outline=INK)
    # Heller Fleck, wo ein Bild hing
    d.rectangle((386, 92, 428, 124), fill=(146, 126, 104))
    d.rectangle((386, 92, 428, 124), outline=(78, 64, 54))
    d.point((407, 88), fill=(220, 220, 210))
    # Fernschreiber
    p.wood(378, 194, 62, 42, (78, 48, 34))
    d.rectangle((384, 202, 434, 234), fill=(18, 15, 18))
    p.box(376, 166, 66, 30, (112, 116, 108))
    p.box(384, 154, 48, 14, (128, 132, 122))
    d.rectangle((390, 140, 425, 158), fill=(222, 212, 184), outline=(80, 70, 54))
    for y in (144, 148, 152):
        d.line((394, y, 418, y), fill=(120, 104, 84))
    for r in range(3):
        for x in range(384 + r * 2, 432, 5):
            d.rectangle((x, 176 + r * 5, x + 2, 178 + r * 5), fill=(220, 210, 180))
    p.lit((434, 171, 436, 172), (255, 90, 60))
    # Papierkorb
    d.polygon([(446, 212), (464, 212), (461, 236), (449, 236)], fill=(74, 80, 84), outline=INK)
    for a in ((448, 206, 456, 214), (454, 204, 463, 213)):
        d.ellipse(a, fill=(214, 204, 176), outline=(90, 80, 62))
    # Tür zu Abteilung IV
    panel_door(p, 474, 102, 50, 134, (78, 62, 46))
    p.box(484, 90, 30, 8, (190, 178, 146))
    # Schreibtisch
    d.rectangle((186, 150, 212, 180), fill=(84, 40, 36), outline=INK)
    d.rectangle((189, 153, 209, 176), fill=(112, 52, 46))
    p.desk(128, 178, 138, 58, (104, 62, 38))
    # Lampe, Kalender (die Tasse ist eine Requisite)
    d.rectangle((184, 160, 186, 176), fill=(208, 166, 84), outline=INK)
    d.rectangle((179, 175, 191, 177), fill=(160, 124, 64), outline=INK)
    d.polygon([(174, 161), (197, 161), (192, 148), (179, 148)], fill=(38, 92, 74), outline=INK)
    p.lit((176, 161, 195, 162), (255, 232, 160))
    p.lamp(186, 168, 104, WARM, 1.25)
    d.polygon([(214, 177), (242, 177), (238, 160), (218, 160)], fill=(222, 212, 184), outline=INK)
    d.rectangle((219, 158, 237, 161), fill=(140, 44, 42), outline=INK)
    for y in (165, 169, 173):
        d.line((220, y, 236, y), fill=(130, 114, 92))
    p.tiles(234, (86, 60, 44), (74, 50, 38), rows=8, cols=18)
    d.polygon([(120, 250), (384, 250), (420, 296), (84, 296)], fill=(92, 40, 42), outline=(48, 22, 26))
    d.polygon([(130, 254), (374, 254), (404, 291), (100, 291)], outline=(176, 132, 76))
    p.grain(84, 250, 336, 46, 0.14)
    p.wet = 0.32
    p.pendant(410, 58, (92, 70, 40), 0.8)
    p.lamp(500, 90, 70, WARM, 0.45)
    p.lamp(28, 90, 60, WARM, 0.5)
    p.render("k2-zeitstelle")


# ------------------------------------------------------------------ Abteilung IV
def abteilung4():
    p = Plate(5, (0.44, 0.52, 0.68))
    d = p.d
    wainscot(p, (96, 112, 108), (48, 72, 72), 236, 168)
    panel_door(p, 10, 100, 46, 138, (78, 62, 46))
    # Kaffeeliste
    p.paper(68, 112, 26, 40)
    d.ellipse((79, 109, 82, 112), fill=(170, 50, 46))
    # Fenster mit Turm
    d.rectangle((172, 42, 262, 144), fill=(48, 58, 58), outline=INK)
    p.sky(177, 47, 80, 90)
    d.polygon([(177, 126), (200, 112), (226, 106), (257, 118), (257, 137), (177, 137)], fill=(16, 26, 38))
    d.rectangle((216, 76, 222, 108), fill=(168, 168, 160), outline=INK)
    d.rectangle((216, 86, 222, 92), fill=(120, 52, 46))
    p.lit((216, 70, 222, 75), (255, 222, 140))
    d.polygon([(216, 71), (178, 60), (178, 74)], fill=(66, 80, 92))
    p.lamp(219, 74, 70, WARM, 0.5)
    for x in (204, 230):
        d.rectangle((x, 47, x + 1, 137), fill=(38, 46, 46))
    d.rectangle((177, 84, 257, 85), fill=(38, 46, 46))
    p.wood(168, 142, 98, 5, (70, 88, 84))
    # Rohrpost
    for x, c in ((334, (150, 112, 58)), (346, (138, 102, 54))):
        d.rectangle((x, 0, x + 7, 128), fill=c, outline=INK)
        d.line((x + 2, 1, x + 2, 127), fill=shade(c, 1.5))
        for y in (30, 74, 112):
            d.rectangle((x - 1, y, x + 8, y + 4), fill=shade(c, 1.25), outline=INK)
    p.box(326, 126, 36, 54, (128, 94, 50))
    d.rectangle((332, 134, 355, 156), fill=(24, 20, 20), outline=INK)
    p.box(332, 160, 24, 14, (96, 70, 40))
    d.ellipse((341, 164, 347, 170), fill=(220, 180, 96), outline=INK)
    # Tafel mit Seezeichen
    p.frame(384, 70, 48, 44, (92, 62, 38))
    d.rectangle((384, 70, 431, 113), fill=(196, 194, 168))
    for x, c in ((394, (160, 50, 46)), (408, (52, 116, 82)), (422, (206, 160, 60))):
        d.polygon([(x - 4, 96), (x + 4, 96), (x + 2, 80), (x - 2, 80)], fill=c, outline=INK)
        d.line((x, 80, x, 75), fill=INK)
        d.line((x - 5, 98, x + 5, 98), fill=(70, 100, 120))
        d.line((x - 4, 104, x + 4, 104), fill=(100, 92, 78))
    # Karteischrank
    d.rectangle((444, 236, 500, 240), fill=(10, 10, 14))
    p.wood(440, 126, 62, 112, (96, 66, 42))
    for r in range(6):
        for c in range(3):
            p.box(444 + c * 18, 131 + r * 17, 17, 15, (116, 80, 50))
            d.rectangle((448 + c * 18, 134 + r * 17, 456 + c * 18, 137 + r * 17), fill=(216, 204, 172))
            d.rectangle((450 + c * 18, 141 + r * 17, 454 + c * 18, 142 + r * 17), fill=(208, 166, 84))
    d.rectangle((462, 165, 478, 179), fill=(14, 12, 14), outline=INK)
    # Ausgemusterte Boje
    d.polygon([(512, 214), (548, 214), (538, 160), (522, 160)], fill=(150, 54, 46), outline=INK)
    d.polygon([(516, 192), (544, 192), (541, 176), (519, 176)], fill=(190, 178, 150))
    d.ellipse((508, 208, 552, 238), fill=(128, 46, 42), outline=INK)
    d.arc((511, 210, 549, 226), 200, 340, fill=(200, 96, 76))
    d.rectangle((525, 146, 535, 160), fill=(60, 66, 70), outline=INK)
    d.rectangle((527, 149, 533, 156), fill=(116, 150, 132))
    d.arc((522, 138, 538, 150), 180, 360, fill=(90, 96, 100))
    # Bodos Schreibtisch
    p.desk(68, 186, 96, 52, (84, 58, 40))
    p.wood(80, 172, 30, 4, (120, 80, 48))
    p.wood(80, 181, 30, 5, (120, 80, 48))
    d.rectangle((84, 174, 107, 181), fill=(26, 20, 20))
    p.rect(85, 177, 21, 3, (222, 212, 184), (90, 80, 62))
    p.rect(83, 168, 23, 4, (222, 212, 184), (90, 80, 62))
    d.polygon([(136, 186), (148, 186), (145, 162), (139, 162)], fill=(196, 190, 176), outline=INK)
    d.rectangle((138, 170, 146, 174), fill=(150, 54, 46))
    d.rectangle((139, 156, 145, 161), fill=(208, 180, 110), outline=INK)
    # Mittlerer Schreibtisch mit Lampe
    d.rectangle((246, 162, 274, 188), fill=(52, 62, 62), outline=INK)
    p.desk(204, 188, 114, 52, (96, 66, 44))
    d.rectangle((292, 170, 294, 186), fill=(208, 166, 84), outline=INK)
    d.rectangle((287, 185, 299, 187), fill=(160, 124, 64), outline=INK)
    d.polygon([(282, 171), (305, 171), (300, 158), (287, 158)], fill=(38, 92, 74), outline=INK)
    p.lit((284, 171, 303, 172), (255, 232, 160))
    p.lamp(293, 178, 110, WARM, 1.2)
    d.polygon([(226, 188), (262, 188), (258, 182), (230, 182)], fill=(210, 200, 172), outline=INK)
    # Dritter Schreibtisch unter dem Tuch
    d.polygon([(364, 238), (366, 190), (376, 182), (394, 178), (412, 182), (428, 190), (434, 238), (424, 232), (412, 239), (398, 232), (384, 239), (374, 233)], fill=(150, 152, 146), outline=INK)
    for a in ((378, 186, 374, 230), (394, 182, 397, 228), (412, 186, 414, 234), (424, 192, 426, 228)):
        d.line(a, fill=(112, 116, 114))
    # Spinnweben
    for a in ((0, 28, 26, 28), (0, 28, 0, 56), (0, 28, 18, 44)):
        d.line(a, fill=(140, 146, 146))
    d.arc((-14, 14, 14, 42), 0, 90, fill=(140, 146, 146))
    d.arc((-22, 6, 22, 50), 0, 90, fill=(120, 126, 128))
    p.tiles(236, (72, 78, 80), (62, 68, 72), rows=8, cols=18)
    p.grain(0, 236, W, H - 236, 0.1)
    p.wet = 0.24
    p.lamp(33, 96, 70, WARM, 0.55)
    p.lamp(484, 60, 120, COLD, 0.35)
    p.lamp(110, 130, 90, COLD, 0.45)
    p.render("k2-abteilung4")


# ------------------------------------------------------------------ Requisiten
def save(im, sub, name, k=1):
    if k > 1:
        im = im.resize((im.width * k, im.height * k), Image.NEAREST)
    im.save(OUT / sub / f"{name}.png", optimize=True)


def rux():
    """Alwin Rux, Brustbild: schmal, lange Ohren, zu große Dienstmütze, cremeweißer Schal, Schlüsselbund in einer Wollsocke."""
    im = Image.new("RGBA", (56, 60), CLEAR)
    d = ImageDraw.Draw(im)
    o = (20, 15, 18)
    coat, coat2 = (38, 48, 84), (58, 72, 116)
    skin, light, dark = (206, 158, 122), (232, 190, 150), (158, 108, 84)
    d.polygon([(5, 59), (7, 46), (16, 40), (38, 40), (48, 46), (51, 59)], fill=coat, outline=o)
    d.line((9, 48, 8, 58), fill=coat2)
    d.line((17, 42, 10, 46), fill=coat2)
    for y in (50, 55):
        d.point((31, y), fill=(228, 180, 90))
        d.point((24, y), fill=(228, 180, 90))
    # Schal
    d.polygon([(17, 37), (37, 37), (40, 43), (35, 47), (19, 47), (14, 43)], fill=(226, 214, 184), outline=o)
    d.line((18, 41, 36, 41), fill=(180, 166, 136))
    d.line((17, 44, 37, 44), fill=(180, 166, 136))
    # Kopf: lang und schmal
    d.polygon([(19, 15), (35, 15), (36, 28), (33, 36), (30, 40), (24, 40), (21, 36), (18, 28)], fill=skin, outline=o)
    d.rectangle((20, 18, 24, 34), fill=light)
    d.ellipse((13, 20, 19, 31), fill=skin, outline=o)
    d.ellipse((35, 20, 41, 31), fill=dark, outline=o)
    d.point((16, 25), fill=dark)
    # schwere Lider, lange Nase, kleiner Mund
    for x in (21, 29):
        d.rectangle((x, 22, x + 4, 23), fill=dark)
        d.line((x, 24, x + 4, 24), fill=o)
        d.point((x + 2, 25), fill=(70, 92, 110))
        d.line((x + 1, 27, x + 4, 27), fill=(176, 128, 104))
    d.polygon([(26, 23), (28, 23), (30, 32), (25, 32)], fill=light, outline=dark)
    d.line((25, 36, 29, 36), fill=(118, 62, 58))
    d.line((20, 30, 21, 34), fill=dark)
    # Mütze, eine Nummer zu groß
    d.polygon([(12, 12), (15, 3), (24, 0), (34, 1), (42, 6), (43, 12), (40, 15), (15, 15)], fill=coat, outline=o)
    d.line((17, 5, 32, 3), fill=coat2)
    d.rectangle((14, 13, 41, 16), fill=(24, 28, 48), outline=o)
    d.rectangle((26, 7, 29, 11), fill=(228, 180, 90), outline=(110, 78, 34))
    d.polygon([(15, 16), (40, 16), (36, 19), (19, 19)], fill=(16, 16, 22), outline=o)
    # Schlüsselbund in der Socke
    d.polygon([(40, 45), (47, 45), (48, 55), (53, 57), (52, 59), (41, 59)], fill=(150, 62, 58), outline=o)
    d.line((41, 48, 47, 48), fill=(222, 210, 180))
    d.line((41, 51, 47, 51), fill=(222, 210, 180))
    d.arc((41, 40, 47, 47), 160, 20, fill=(220, 180, 96))
    save(im, "props", "k2-rux", 3)


def props():
    rux()
    # Augen hinter der Nachtklappe
    im = Image.new("RGBA", (18, 14), CLEAR)
    d = ImageDraw.Draw(im)
    d.rectangle((3, 3, 14, 13), fill=(196, 146, 112))
    d.rectangle((1, 0, 16, 3), fill=(38, 48, 84))
    d.line((2, 4, 15, 4), fill=(16, 16, 22))
    for x in (5, 10):
        d.line((x, 7, x + 2, 7), fill=(24, 16, 18))
        d.point((x + 1, 8), fill=(70, 92, 110))
    d.line((8, 8, 8, 13), fill=(232, 190, 150))
    save(im, "props", "k2-klappe", 3)
    # Teetasse mit Thermometer
    im = Image.new("RGBA", (18, 18), CLEAR)
    d = ImageDraw.Draw(im)
    d.ellipse((1, 13, 16, 17), fill=(196, 188, 166), outline=INK)
    d.polygon([(4, 7), (13, 7), (11, 15), (6, 15)], fill=(224, 216, 194), outline=INK)
    d.arc((11, 8, 16, 13), 270, 90, fill=(224, 216, 194))
    d.line((5, 7, 12, 7), fill=(150, 78, 36))
    d.line((11, 0, 9, 7), fill=(206, 214, 220))
    d.point((11, 0), fill=(190, 50, 44))
    save(im, "props", "k2-tee", 3)
    # Amtssiegel mit Papierstreifen
    im = Image.new("RGBA", (34, 16), CLEAR)
    d = ImageDraw.Draw(im)
    d.polygon([(0, 5), (33, 3), (33, 10), (0, 12)], fill=(220, 210, 180), outline=(80, 70, 54))
    d.ellipse((10, 0, 24, 14), fill=(150, 40, 42), outline=(70, 18, 24))
    d.ellipse((13, 3, 21, 11), outline=(196, 84, 74))
    d.line((17, 4, 17, 10), fill=(196, 84, 74))
    save(im, "props", "k2-siegel", 3)
    # Rohrpostkapsel
    im = Image.new("RGBA", (22, 11), CLEAR)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((1, 1, 20, 9), 3, fill=(156, 118, 60), outline=INK)
    d.rectangle((5, 2, 6, 8), fill=(60, 40, 30))
    d.rectangle((15, 2, 16, 8), fill=(60, 40, 30))
    d.line((8, 3, 13, 3), fill=(236, 206, 140))
    save(im, "props", "k2-kapsel", 3)


def items():
    def sheet(tint=(224, 212, 182)):
        im = Image.new("RGBA", (27, 27), CLEAR)
        d = ImageDraw.Draw(im)
        d.rectangle((4, 1, 23, 25), fill=tint, outline=(58, 46, 36))
        return im, d

    def lines(d, ys, x1=20):
        for i, y in enumerate(ys):
            d.line((7, y, x1 - (i * 3) % 6, y), fill=(110, 94, 76))

    im, d = sheet((206, 212, 190))
    lines(d, (4, 7))
    for y in (11, 15, 19):
        d.rectangle((7, y, 10, y + 2), outline=(58, 46, 36))
        d.line((13, y + 1, 20, y + 1), fill=(110, 94, 76))
    save(im, "items", "k2-laufzettel", 3)
    im, d = sheet((184, 150, 100))
    d.rectangle((1, 3, 20, 26), fill=(196, 160, 104), outline=(58, 46, 36))
    d.rectangle((5, 7, 16, 12), fill=(228, 218, 190), outline=(110, 94, 76))
    d.line((1, 19, 20, 19), fill=(150, 44, 46))
    d.line((10, 3, 10, 26), fill=(150, 44, 46))
    save(im, "items", "k2-akte", 3)
    im, d = sheet((232, 224, 200))
    lines(d, (5, 8, 11))
    d.line([(8, 20), (10, 16), (11, 21), (13, 18), (14, 20), (17, 18), (18, 20)], fill=(34, 48, 110))
    save(im, "items", "k2-ruecktritt", 3)
    im = Image.new("RGBA", (27, 27), CLEAR)
    d = ImageDraw.Draw(im)
    d.polygon([(1, 8), (25, 5), (25, 15), (1, 19)], fill=(228, 218, 176), outline=(58, 46, 36))
    for x in range(3, 24, 2):
        d.point((x, 9 + (x * 7) % 3), fill=INK)
        d.point((x, 14 + (x * 5) % 2), fill=INK)
    d.line((3, 12, 22, 10), fill=(150, 44, 46))
    save(im, "items", "k2-fernschreiben", 3)
    im = Image.new("RGBA", (27, 27), CLEAR)
    d = ImageDraw.Draw(im)
    g = (214, 172, 88)
    d.ellipse((2, 3, 12, 13), outline=INK, width=4)
    d.ellipse((3, 4, 11, 12), outline=g, width=2)
    d.line((10, 11, 22, 23), fill=INK, width=4)
    d.line((10, 11, 22, 23), fill=g, width=2)
    d.line((18, 19, 22, 15), fill=g, width=2)
    d.line((21, 22, 25, 18), fill=g, width=2)
    d.rectangle((13, 2, 23, 9), fill=(226, 214, 184), outline=INK)
    save(im, "items", "k2-schluessel", 3)


def main():
    for sub in ("rooms", "props", "items"):
        (OUT / sub).mkdir(parents=True, exist_ok=True)
    rathausplatz()
    foyer()
    zeitstelle()
    abteilung4()
    props()
    items()
    print("Kapitel 2 gezeichnet")


if __name__ == "__main__":
    main()
