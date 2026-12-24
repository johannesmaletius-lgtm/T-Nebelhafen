#!/usr/bin/env python3
"""Zeichnet die PLATZHALTERGRAFIK für Kapitel 3: vier Räume, Kapitänin Boysen, Requisiten, Gegenstände.

Aufruf: python3 tools/art_k3.py [raum …]   (Python 3, Pillow, NumPy)

Alles hier ist gerechnet und bleibt Platzhalter, bis die Bilder aus design/handoff/K3-ART.md da sind.
Die Räume entstehen in 558×314 Bildpunkten und werden dreifach vergrößert (1672×941).
Ablauf je Raum: Farben malen, Licht rechnen, nassen Boden spiegeln, auf wenige Stufen rastern.
"""
import math
import random
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "public" / "art"
W, H = 558, 314
CLEAR = (0, 0, 0, 0)
NACHT, PETROL, ORANGE, MESSING, BURGUND = (14, 27, 48), (36, 75, 80), (228, 160, 76), (191, 161, 95), (85, 53, 52)
WARM, KALT = (1.0, 0.68, 0.34), (0.42, 0.62, 1.0)


def mix(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def dark(c, t=0.35):
    return mix(c, (6, 9, 16), t)


def hell(c, t=0.3):
    return mix(c, (255, 236, 200), t)


class Raum:
    def __init__(self, seed, ambient):
        self.im = Image.new("RGB", (W, H), (20, 26, 38))
        self.d = ImageDraw.Draw(self.im)
        self.glow = Image.new("RGB", (W, H), (0, 0, 0))
        self.e = ImageDraw.Draw(self.glow)
        self.back = Image.new("RGB", (W, H), (0, 0, 0))
        self.snap = None
        self.lights = []
        self.ambient = ambient
        self.r = random.Random(seed)
        self.np = np.random.default_rng(seed)

    # ---- Formen
    def box(self, x0, y0, x1, y1, c, bevel=True):
        self.d.rectangle((x0, y0, x1, y1), fill=c, outline=dark(c, 0.62))
        if bevel and x1 - x0 > 3 and y1 - y0 > 3:
            self.d.line((x0 + 1, y0 + 1, x1 - 1, y0 + 1), fill=hell(c, 0.22))
            self.d.line((x0 + 1, y0 + 1, x0 + 1, y1 - 1), fill=hell(c, 0.1))
            self.d.line((x0 + 1, y1 - 1, x1 - 1, y1 - 1), fill=dark(c, 0.3))

    def poly(self, pts, c, line=True):
        self.d.polygon(pts, fill=c, outline=dark(c, 0.62) if line else None)

    def planks(self, x0, y0, x1, y1, c, step=9, across=False):
        """Bretter: senkrecht, mit across waagerecht."""
        a, b = (y0, y1) if across else (x0, x1)
        for p in range(a, b + 1, step):
            t = mix(c, dark(c, 0.3), self.r.random() * 0.7)
            q = min(p + step - 1, b)
            self.d.rectangle((x0, p, x1, q) if across else (p, y0, q, y1), fill=t)
            self.d.line((x0, p, x1, p) if across else (p, y0, p, y1), fill=dark(c, 0.55))
            for _ in range(3):
                if across:
                    s = self.r.randint(x0, x1)
                    self.d.line((s, p + step // 2, min(x1, s + self.r.randint(6, 26)), p + step // 2), fill=dark(t, 0.16))
                else:
                    s = self.r.randint(y0, y1)
                    self.d.line((p + step // 2, s, p + step // 2, min(y1, s + self.r.randint(6, 26))), fill=dark(t, 0.16))

    def rivets(self, pts, c):
        for x, y in pts:
            self.d.point((x, y), fill=hell(c, 0.4))
            self.d.point((x + 1, y + 1), fill=dark(c, 0.5))

    def stains(self, x0, y0, x1, y1, n, c):
        for _ in range(n):
            x, y = self.r.randint(x0, x1), self.r.randint(y0, y1)
            for k in range(self.r.randint(3, 16)):
                if y + k <= y1:
                    self.im.putpixel((min(W - 1, x), min(H - 1, y + k)), mix(self.im.getpixel((min(W - 1, x), min(H - 1, y + k))), c, 0.4 - k * 0.02))

    def shine(self, box, c, shape="rectangle"):
        """Selbst leuchtende Fläche."""
        getattr(self.d, shape)(box, fill=c)
        getattr(self.e, shape)(box, fill=c)

    def lamp(self, x, y, r, k=1.0, color=WARM):
        self.lights.append((x, y, r, k, color))

    def pendant(self, x, y, top=0):
        self.d.line((x, top, x, y - 6), fill=(18, 20, 24))
        self.d.polygon([(x - 9, y), (x - 4, y - 6), (x + 4, y - 6), (x + 9, y)], fill=(58, 82, 70), outline=(14, 18, 20))
        self.shine((x - 5, y + 1, x + 5, y + 3), (255, 226, 150))
        self.lamp(x, y + 6, 88, 1.0)

    def sconce(self, x, y, r=60, k=0.9):
        self.d.line((x, y - 9, x, y - 5), fill=(30, 26, 22), width=2)
        self.d.rectangle((x - 4, y - 5, x + 4, y + 5), fill=(30, 26, 22))
        self.shine((x - 3, y - 3, x + 3, y + 3), (255, 206, 120))
        self.lamp(x, y, r, k)

    def night(self, x0, y0, x1, y1, horizon):
        """Nachthimmel, Hafenlichter, Wasser. Leuchtet nur, wo nichts davor steht."""
        b = ImageDraw.Draw(self.back)
        for y in range(y0, y1 + 1):
            if y < horizon:
                c = mix((8, 16, 34), (30, 54, 84), (y - y0) / max(1, horizon - y0))
            else:
                c = mix((22, 48, 66), (10, 24, 40), (y - horizon) / max(1, y1 - horizon))
            self.d.line((x0, y, x1, y), fill=c)
            b.line((x0, y, x1, y), fill=mix(c, (0, 0, 0), 0.25))
        hill = [(x, horizon - 5 - round(7 * math.sin(x / 47) ** 2 + 4 * math.sin(x / 13) ** 2)) for x in range(x0, x1 + 1, 3)]
        for d in (self.d, b):
            d.polygon([(x0, horizon), *hill, (x1, horizon)], fill=(10, 20, 34))
        for _ in range((x1 - x0) // 13):
            x = self.r.randint(x0 + 1, x1 - 1)
            y = horizon - self.r.randint(1, 6)
            self.shine((x, y, x + 1, y), (240, 180, 90))
            for k in range(3, 26, 3):
                if horizon + k < y1 and self.r.random() < 0.7:
                    self.shine((x - 1, horizon + k, x + self.r.randint(0, 2), horizon + k), mix((228, 160, 76), (22, 48, 66), k / 30))
        old = self.snap or Image.new("RGB", (W, H), (255, 0, 255))
        old.paste(self.im.crop((x0, y0, x1 + 1, y1 + 1)), (x0, y0))
        self.snap = old

    def window_rain(self, x0, y0, x1, y1, n):
        for _ in range(n):
            x, y = self.r.randint(x0, x1), self.r.randint(y0, max(y0, y1 - 6))
            for k in range(self.r.randint(3, 7)):
                self.e.point((x - k // 4, min(y1, y + k)), fill=(78, 104, 132))
                self.d.point((x - k // 4, min(y1, y + k)), fill=(78, 104, 132))

    def tiles(self, y0, c, vx=279, n=26, wood=False):
        """Boden in Fluchtperspektive."""
        for y in range(y0, H):
            t = (y - y0) / (H - y0)
            self.d.line((0, y, W, y), fill=mix(dark(c, 0.25), c, 0.3 + 0.7 * t))
        y, s, rows = float(y0), 3.0, []
        while y < H:
            rows.append(round(y))
            y += s
            s *= 1.33 if not wood else 1.18
        for i in range(-n, n + 1):
            self.d.line((vx + i * 17, y0, vx + i * 17 + i * 27, H), fill=dark(c, 0.42))
        for y in rows if not wood else []:
            self.d.line((0, y, W, y), fill=dark(c, 0.42))
        a = np.asarray(self.im).astype(float)
        a[y0:] *= 1 + self.np.normal(0, 0.05, (H - y0, W, 1))
        self.put(a)

    def cobbles(self, y0, c):
        self.d.rectangle((0, y0, W, H), fill=dark(c, 0.5))
        y, s, k = float(y0), 3.4, 0
        while y < H:
            w = s * 2.3
            x = -(k % 2) * w / 2 - self.r.random() * 3
            while x < W:
                ww = w * (0.8 + self.r.random() * 0.4)
                t = mix(c, dark(c, 0.4), self.r.random())
                self.d.rounded_rectangle((x + 0.6, y + 0.6, x + ww - 0.8, y + s - 0.7), max(1, s / 4), fill=t)
                if s > 5:
                    self.d.line((x + 2, y + 1, x + ww - 3, y + 1), fill=hell(t, 0.13))
                x += ww
            y += s
            s *= 1.115
            k += 1

    def put(self, a):
        self.im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        self.d = ImageDraw.Draw(self.im)

    # ---- Licht, Spiegelung, Raster
    def finish(self, name, floor, wet=0.5, shade=None, levels=26):
        a = np.asarray(self.im).astype(float) / 255
        g = np.asarray(self.glow).astype(float) / 255
        if self.snap:
            free = (np.asarray(self.snap) == np.asarray(self.im)).all(2, keepdims=True)
            g = np.where(free, np.maximum(g, np.asarray(self.back).astype(float) / 255), g * (np.abs(np.asarray(self.glow).astype(int) - np.asarray(self.im)).sum(2, keepdims=True) < 90))
        yy, xx = np.mgrid[0:H, 0:W].astype(float)
        light = np.ones((H, W, 3)) * np.array(self.ambient)
        for x, y, r, k, c in self.lights:
            q = np.hypot(xx - x, (yy - y) * 1.08) / r
            light += (k * np.clip(1 - q / 1.75, 0, 1) ** 2.1)[..., None] * np.array(c)
        if shade is not None:
            light *= shade[..., None]
        lit = a * light * 1.45
        lit = np.where(g.sum(2, keepdims=True) > 0.02, np.maximum(g, lit * 0.6), lit)
        halo = np.asarray(self.glow.filter(ImageFilter.GaussianBlur(7))).astype(float) / 255
        lit += halo * 0.42 * np.array((1, 0.8, 0.6))
        # nasser Boden: gestauchtes, waagerecht gebrochenes Spiegelbild
        n = H - floor
        src = np.clip(floor - 1 - (np.arange(n) * 1.55).astype(int), 0, floor - 1)
        ref = lit[src]
        soft = np.asarray(Image.fromarray((np.clip(ref, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(2))).astype(float) / 255
        rows = self.np.random((n, 1, 1)) * 0.55 + 0.45
        cells = np.kron(self.np.random((n // 2 + 1, W // 9 + 1)), np.ones((2, 9)))[:n, :W, None] * 0.6 + 0.35
        cells = np.asarray(Image.fromarray((cells[..., 0] * 255).clip(0, 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(2))).astype(float)[..., None] / 255
        fade = np.linspace(1, 0.5, n)[:, None, None]
        lit[floor:] = lit[floor:] * (1 - wet * 0.35) + np.clip(soft - 0.1, 0, 1) * 1.25 * wet * rows * cells * fade
        v = 1 - 0.34 * np.clip(np.hypot((xx - W / 2) / (W * 0.62), (yy - H / 2) / (H * 0.66)) - 0.55, 0, 1)[..., None]
        lit = np.clip(lit * v, 0, 1) ** 0.92
        bayer = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - 0.47
        th = np.tile(bayer, (H // 4 + 1, W // 4 + 1))[:H, :W, None]
        q = np.clip(np.round(lit * levels + th * 0.85) / levels, 0, 1)
        im = Image.fromarray((q * 255).astype(np.uint8)).resize((W * 3, H * 3), Image.NEAREST).crop((0, 0, 1672, 941))
        im.save(OUT / "rooms" / f"{name}.webp", quality=86, method=6)


# ---------------------------------------------------------------- Räume
def bulleye(r, x, y, rad, lit=True):
    r.d.ellipse((x - rad - 2, y - rad - 2, x + rad + 2, y + rad + 2), fill=MESSING, outline=(40, 32, 20))
    if lit:
        r.shine((x - rad, y - rad, x + rad, y + rad), (246, 184, 96), "ellipse")
        r.d.line((x - rad, y, x + rad, y), fill=(200, 130, 60))
    else:
        r.shine((x - rad, y - rad, x + rad, y + rad), (20, 40, 62), "ellipse")


def anleger():
    r = Raum(31, (0.30, 0.38, 0.56))
    r.night(0, 0, W, 214, 138)
    # Leuchtturm fern
    r.d.rectangle((60, 108, 64, 128), fill=(120, 124, 130))
    r.shine((59, 104, 65, 107), (255, 220, 140))
    for k in range(60):
        r.e.point((58 - k, 105 - k // 14), fill=mix((120, 104, 70), (12, 22, 40), k / 60))
    # Kran: Turm, Ausleger, Rahmen mit acht Haken
    k = (104, 104, 100)
    for x in (8, 34):
        r.d.line((x, 214, x + (4 if x == 8 else -4), 84), fill=k, width=4)
    for y in range(92, 214, 17):
        r.d.line((11, y, 31, y + 15), fill=k)
        r.d.line((31, y, 11, y + 15), fill=k)
    r.box(6, 66, 40, 88, (92, 66, 44))
    r.shine((26, 71, 36, 80), (60, 80, 96))
    r.d.line((34, 70, 238, 14), fill=k, width=4)
    r.d.line((34, 80, 238, 20), fill=k, width=2)
    for i in range(12):
        x = 40 + i * 17
        r.d.line((x, 70 - (x - 34) * 0.274, x + 9, 79 - (x - 26) * 0.29), fill=k)
    r.d.line((222, 20, 222, 58), fill=(120, 124, 128))
    r.d.line((222, 48, 204, 60), fill=(120, 124, 128))
    r.d.line((222, 48, 240, 60), fill=(120, 124, 128))
    r.box(202, 60, 242, 65, (150, 112, 50))
    for x in range(205, 243, 10):
        r.d.line((x, 66, x, 70), fill=(150, 154, 158))
        r.d.arc((x - 2, 69, x + 2, 74), 0, 200, fill=(190, 194, 196))
    # Fähre
    hull = (186, 192, 194)
    r.poly([(238, 124), (W, 112), (W, 224), (262, 224)], hull)
    r.poly([(249, 168), (W, 162), (W, 170), (251, 176)], (150, 62, 48))
    r.poly([(253, 190), (W, 188), (W, 224), (262, 224)], (40, 66, 84))
    r.d.line((240, 126, W, 114), fill=(110, 118, 124))
    r.d.line((238, 118, W, 104), fill=(210, 214, 214))
    for x in range(244, W, 12):
        r.d.line((x, 118 - (x - 238) * 0.044, x, 125 - (x - 238) * 0.037), fill=(200, 204, 204))
    r.poly([(322, 72), (W, 60), (W, 112), (322, 120)], (214, 214, 206))
    r.poly([(372, 32), (W, 22), (W, 61), (372, 69)], (204, 206, 200))
    r.poly([(364, 28), (W, 16), (W, 23), (364, 34)], (72, 86, 94))
    for i, x in enumerate(range(380, 548, 24)):
        y = 38 - i * 1.4
        r.d.rectangle((x - 1, y - 1, x + 19, y + 16), fill=(44, 48, 52))
        r.shine((x, y, x + 18, y + 15), (244, 188, 104) if i != 3 else (250, 206, 130))
    # Boysens Umriss im Brückenfenster
    for d in (r.d, r.e):
        d.ellipse((457, 37, 463, 43), fill=(40, 28, 24))
        d.rectangle((455, 35, 465, 37), fill=(226, 220, 204))
        d.rectangle((453, 43, 467, 49), fill=(40, 28, 24))
    for i, x in enumerate(range(336, 548, 23)):
        r.d.rectangle((x - 1, 83 - i, x + 15, 97 - i), fill=(90, 84, 70))
        r.shine((x, 84 - i, x + 14, 96 - i), (236, 168, 84))
    for x in range(392, 548, 38):
        bulleye(r, x, 143, 6)
    r.stains(262, 128, W - 2, 164, 60, (120, 84, 56))
    r.lamp(440, 60, 110, 0.36)
    r.lamp(440, 130, 100, 0.3)
    # Tür in der Bordwand und Gangway
    r.box(322, 122, 350, 170, (60, 40, 30))
    r.shine((325, 125, 347, 169), (250, 190, 104))
    r.d.rectangle((325, 150, 347, 169), fill=(200, 130, 64))
    r.lamp(334, 150, 90, 1.0)
    r.poly([(322, 166), (350, 168), (306, 232), (268, 228)], (96, 78, 58))
    for t in range(1, 11):
        a, b = t / 11, 1 - t / 11
        r.d.line((322 * b + 268 * a, 166 * b + 228 * a, 350 * b + 306 * a, 168 * b + 232 * a), fill=(150, 124, 88))
    for (x0, y0), (x1, y1) in (((322, 148), (268, 208)), ((350, 150), (306, 212))):
        r.d.line((x0, y0, x1, y1), fill=(214, 210, 196), width=2)
        for t in range(0, 5):
            x, y = x0 + (x1 - x0) * t / 4, y0 + (y1 - y0) * t / 4
            r.d.line((x, y, x, y + 19), fill=(190, 188, 176))
    # Kai
    r.cobbles(214, (74, 84, 100))
    r.d.rectangle((0, 212, W, 217), fill=(112, 112, 108))
    for x in range(0, W, 23):
        r.d.line((x, 212, x, 217), fill=(58, 60, 62))
    r.poly([(268, 228), (306, 232), (302, 238), (262, 234)], (96, 78, 58))
    # Dalben mit Scheuerstelle
    for x, w in ((252, 7), (244, 8)):
        r.box(x - w // 2, 112, x + w - w // 2, 222, (92, 70, 50))
        for y in range(118, 220, 7):
            r.d.line((x - 2, y, x - 2, y + 4), fill=(66, 48, 34))
    r.d.rectangle((239, 176, 256, 180), fill=(54, 44, 36))
    r.d.rectangle((241, 143, 250, 148), fill=(232, 230, 220))
    r.d.rectangle((242, 149, 249, 150), fill=(178, 78, 58))
    r.poly([(239, 113), (244, 106), (257, 107), (257, 113)], (70, 54, 40))
    # Wartehäuschen: drei Tafeln und Fallblattanzeige
    r.planks(58, 104, 176, 214, (74, 62, 52), 8)
    r.poly([(48, 104), (58, 88), (178, 88), (188, 104)], (58, 78, 76))
    for x in range(60, 180, 12):
        r.d.line((x, 88, x - 5, 104), fill=(40, 56, 56))
    r.box(56, 104, 61, 222, (52, 44, 38))
    r.box(173, 104, 178, 222, (52, 44, 38))
    r.box(88, 108, 148, 124, (24, 26, 30))
    for x in (93, 105, 121, 133):
        r.box(x, 111, x + 10, 121, (44, 46, 48))
        r.d.line((x + 1, 116, x + 9, 116), fill=(14, 14, 16))
    for x, c in ((66, (214, 204, 176)), (102, (222, 214, 190)), (138, (208, 200, 170))):
        r.box(x, 130, x + 30, 178, (110, 84, 52))
        r.d.rectangle((x + 3, 133, x + 27, 175), fill=c)
        for y in range(139, 172, 5):
            r.d.line((x + 6, y, x + self_rand(r, 18, 24), y), fill=(120, 108, 88))
        r.d.rectangle((x + 6, 135, x + 22, 136), fill=(70, 60, 52))
    r.d.rectangle((108, 152, 130, 157), fill=(248, 244, 230))
    r.shine((112, 126, 124, 128), (255, 222, 150))
    r.lamp(118, 136, 74, 1.25)
    r.box(66, 194, 168, 199, (116, 76, 48))
    for x in (74, 118, 158):
        r.box(x, 199, x + 4, 219, (62, 48, 38))
    r.lamp(24, 96, 80, 0.5, KALT)
    # Lautsprechermast mit Kasten
    r.box(204, 78, 208, 222, (76, 86, 88))
    r.poly([(207, 80), (228, 71), (228, 97), (207, 90)], (116, 124, 122))
    r.poly([(205, 80), (190, 73), (190, 95), (205, 90)], (98, 106, 106))
    r.box(194, 146, 220, 180, (58, 88, 84))
    for y in range(152, 172, 6):
        for x in range(199, 216, 6):
            r.d.rectangle((x, y, x + 3, y + 3), fill=(220, 212, 186))
    r.shine((199, 174, 202, 176), (240, 90, 60))
    r.sconce(214, 136, 40, 0.8)
    # Poller, Tau, Fässer
    for x in (398, 500):
        r.box(x, 220, x + 14, 240, (54, 58, 62))
        r.d.ellipse((x - 3, 214, x + 17, 224), fill=(74, 78, 82), outline=(16, 18, 20))
    r.d.line((405, 219, 432, 196, 470, 186), fill=(156, 132, 92), width=2)
    r.d.line((507, 219, 530, 190), fill=(156, 132, 92), width=2)
    # Kranschatten quer über Bordwand und Kai
    s = Image.new("L", (W, H), 255)
    sd = ImageDraw.Draw(s)
    sd.line((300, 104, 520, 228, 470, 300), fill=120, width=9)
    sd.rectangle((446, 262, 516, 270), fill=110)
    for x in range(448, 520, 9):
        sd.line((x, 270, x - 2, 279), fill=110, width=2)
    shade = np.asarray(s.filter(ImageFilter.GaussianBlur(1.2))).astype(float) / 255
    r.finish("k3-anleger", 218, 0.62, shade)


def self_rand(r, a, b):
    return r.r.randint(a, b)


def table(r, x0, x1, y, depth):
    """Lange Tafel mit weißem Tuch und sauberen Gedecken."""
    r.poly([(x0 + 8, y), (x1 - 8, y), (x1, y + depth), (x0, y + depth)], (204, 200, 188))
    r.d.rectangle((x0, y + depth, x1, y + depth + 13), fill=(166, 162, 154))
    for x in range(x0 + 5, x1, 9):
        r.d.line((x, y + depth + 1, x, y + depth + 12), fill=(136, 132, 128))
    # 20 hinten, 20 vorn, eins allein am Kopfende: 41.
    n = 20
    for row, (yy, s) in enumerate(((y + 3, 0.62), (y + depth - 5, 0.72))):
        for i in range(n):
            x = x0 + 13 + i * (x1 - x0 - 34) / (n - 1)
            plate(r, x, yy, s)
    plate(r, x1 - 9, y + depth / 2, 0.72)


def plate(r, x, yy, s):
    r.d.ellipse((x - 6 * s, yy - 2 * s, x + 6 * s, yy + 3 * s), fill=(250, 248, 240), outline=(120, 120, 124))
    r.d.polygon([(x - 2, yy), (x, yy - 5), (x + 2, yy)], fill=(255, 252, 240))


def chair(r, x, y, c=(112, 44, 46)):
    r.d.rounded_rectangle((x - 7, y - 20, x + 7, y), 3, fill=c, outline=dark(c, 0.6))
    r.d.line((x - 4, y - 17, x + 4, y - 17), fill=hell(c, 0.25))
    r.box(x - 8, y, x + 8, y + 4, dark(c, 0.15))
    for q in (-7, 6):
        r.d.line((x + q, y + 4, x + q, y + 17), fill=(44, 30, 24), width=2)


def salon():
    r = Raum(32, (0.33, 0.31, 0.36))
    wood = (122, 78, 50)
    r.planks(0, 0, W, 214, wood, 11)
    r.d.rectangle((0, 0, W, 22), fill=(188, 180, 160))
    for x in range(0, W, 46):
        r.box(x, 0, x + 7, 24, (150, 140, 122))
    r.box(0, 22, W, 27, (92, 58, 38))
    r.box(0, 140, W, 145, (92, 58, 38))
    r.planks(0, 146, W, 214, dark(wood, 0.22), 22)
    # Fenster zum Hafen
    for x in (112, 164, 348):
        r.box(x - 3, 47, x + 41, 95, MESSING)
        r.night(x, 50, x + 38, 92, 76)
        r.window_rain(x, 50, x + 38, 92, 34)
        r.d.line((x + 19, 50, x + 19, 92), fill=(120, 96, 56))
        r.d.rectangle((x - 5, 45, x + 2, 99), fill=(112, 44, 46))
        r.d.rectangle((x + 36, 45, x + 43, 99), fill=(112, 44, 46))
        for q in (x - 3, x, x + 38, x + 41):
            r.d.line((q, 46, q, 98), fill=(78, 28, 32))
        r.d.rectangle((x - 7, 43, x + 45, 45), fill=MESSING)
    # Seekarte
    r.box(222, 40, 330, 118, (84, 54, 34))
    r.d.rectangle((226, 44, 326, 114), fill=(206, 198, 168))
    r.poly([(226, 44), (258, 44), (252, 60), (262, 72), (246, 86), (240, 104), (226, 114)], (168, 152, 108), False)
    r.poly([(326, 114), (326, 88), (306, 96), (296, 114)], (168, 152, 108), False)
    for i in range(3):
        r.d.arc((236 - i * 6, 44 - i * 6, 290 + i * 9, 116 + i * 8), 300, 70, fill=(120, 146, 150))
    for x, y, c in ((274, 58, (60, 120, 80)), (292, 66, (170, 60, 50)), (270, 78, (60, 54, 48)), (304, 78, (60, 54, 48)), (284, 92, (170, 60, 50)), (312, 58, (200, 150, 50))):
        r.d.ellipse((x - 2, y - 2, x + 2, y + 2), fill=c)
    r.d.line((290, 46, 290, 112), fill=(176, 166, 136))
    r.d.line((228, 80, 324, 80), fill=(176, 166, 136))
    # Eingang links
    r.box(8, 54, 52, 216, (54, 76, 70))
    r.box(14, 62, 46, 104, (36, 52, 50))
    r.night(16, 64, 44, 102, 90)
    r.window_rain(16, 64, 44, 102, 26)
    r.d.ellipse((44, 132, 48, 136), fill=MESSING)
    r.d.rectangle((10, 206, 50, 214), fill=(150, 132, 84))
    # Illustriertenständer mit Tidenkalender
    r.box(64, 156, 96, 212, (84, 56, 38))
    for i, y in enumerate((162, 178, 194)):
        for j, x in enumerate((67, 77, 87)):
            c = [(150, 70, 56), (70, 100, 110), (190, 160, 90), (120, 90, 110), (60, 90, 70)][(i * 3 + j) % 5]
            r.d.rectangle((x, y, x + 8, y + 12), fill=c, outline=dark(c, 0.5))
        r.d.rectangle((64, y + 8, 96, y + 13), fill=(104, 70, 46))
    r.box(64, 172, 96, 177, (104, 70, 46))
    # Buffet
    r.box(336, 122, 396, 146, (96, 62, 42))
    r.d.ellipse((344, 108, 366, 124), fill=(196, 196, 190), outline=(60, 60, 62))
    r.d.ellipse((346, 105, 364, 114), fill=(170, 172, 170), outline=(60, 60, 62))
    r.d.rectangle((353, 102, 357, 105), fill=MESSING)
    for i in range(6):
        r.d.ellipse((372, 118 - i * 2, 390, 122 - i * 2), fill=(240, 238, 230), outline=(140, 140, 140))
    # Lukenschaltkasten
    r.box(408, 70, 446, 134, (104, 114, 116))
    r.box(412, 75, 442, 98, (76, 84, 88))
    r.d.rectangle((415, 78, 439, 95), fill=(222, 214, 188))
    r.d.line((416, 90, 422, 90, 425, 82, 432, 82, 435, 90, 438, 90), fill=(150, 50, 44))
    for x, c in ((417, (230, 80, 60)), (427, (70, 80, 80)), (437, (90, 200, 120))):
        r.shine((x - 2, 104, x + 1, 107), c)
    r.box(422, 112, 432, 128, (150, 52, 44))
    r.d.line((410, 134, 410, 214), fill=(60, 66, 70), width=3)
    # Treppe zur Brücke
    r.box(462, 28, 506, 214, (40, 34, 34))
    for i in range(12):
        y = 208 - i * 15
        r.d.rectangle((465, y, 503, y + 4), fill=(140, 104, 66))
        r.d.rectangle((465, y + 5, 503, y + 8), fill=(60, 42, 32))
    for x in (464, 504):
        r.d.line((x, 30, x, 212), fill=MESSING, width=2)
    r.shine((468, 28, 500, 34), (240, 190, 110))
    r.lamp(484, 40, 50, 0.7)
    # Schott zum Laderaum
    r.box(516, 72, 556, 216, (92, 104, 106))
    r.d.rounded_rectangle((521, 80, 552, 208), 8, fill=(74, 86, 90), outline=(30, 36, 40), width=2)
    r.d.ellipse((528, 132, 546, 150), outline=(170, 176, 172), width=2)
    for a in range(0, 360, 60):
        r.d.line((537, 141, 537 + 8 * math.cos(math.radians(a)), 141 + 8 * math.sin(math.radians(a))), fill=(170, 176, 172))
    r.rivets([(519, y) for y in range(80, 210, 12)] + [(554, y) for y in range(80, 210, 12)], (92, 104, 106))
    # Boden, Teppich, Tafeln
    r.tiles(214, (112, 70, 48), wood=True)
    r.poly([(20, 214), (538, 214), (W, 236), (0, 236)], (104, 38, 44), False)
    r.d.line((20, 215, 538, 215), fill=(170, 130, 70))
    for x in range(126, 320, 21):
        chair(r, x, 170)
    table(r, 108, 330, 168, 18)
    for x in range(120, 330, 21):
        chair(r, x, 200, (124, 50, 50))
    # Zahlmeisterpult mit Kasse und Liste
    r.box(338, 164, 400, 222, (106, 66, 42))
    r.box(334, 158, 404, 165, (140, 92, 58))
    r.box(344, 172, 394, 214, (88, 54, 36))
    r.poly([(342, 158), (344, 138), (366, 138), (370, 158)], (150, 154, 146))
    r.d.rectangle((345, 131, 365, 138), fill=(44, 48, 50))
    r.shine((347, 133, 363, 136), (240, 196, 110))
    for y in (143, 148, 153):
        for x in range(346, 367, 5):
            r.d.rectangle((x, y, x + 2, y + 2), fill=(236, 230, 210))
    r.d.line((370, 142, 375, 136), fill=(60, 60, 62), width=2)
    r.d.ellipse((373, 132, 378, 137), fill=(140, 46, 42))
    for x in (90, 212, 338, 454):
        r.pendant(x, 42, 22)
    r.finish("k3-salon", 214, 0.32)


def bruecke():
    r = Raum(33, (0.34, 0.38, 0.48))
    wall = (92, 104, 104)
    r.d.rectangle((0, 0, W, 214), fill=wall)
    r.d.rectangle((0, 0, W, 20), fill=(70, 80, 82))
    for x in range(0, W, 40):
        r.box(x, 0, x + 6, 22, (58, 68, 70))
    r.night(0, 30, W, 118, 88)
    # Hafenkran und Turm vor dem Fenster
    for d in (r.d, r.e):
        d.line((388, 100, 392, 52), fill=(14, 20, 30), width=4)
        d.line((388, 60, 470, 38), fill=(14, 20, 30), width=2)
        d.line((462, 40, 462, 62), fill=(14, 20, 30))
        d.rectangle((452, 62, 474, 64), fill=(14, 20, 30))
    r.shine((198, 66, 201, 68), (255, 226, 150))
    for d in (r.d, r.e):
        d.rectangle((198, 69, 201, 82), fill=(70, 80, 92))
    r.window_rain(0, 30, W, 118, 420)
    for x in range(0, W + 1, 93):
        r.d.polygon([(x - 5, 28), (x + 5, 28), (x + 5, 120), (x - 5, 120)], fill=(60, 70, 72), outline=(20, 24, 28))
        r.e.rectangle((x - 5, 28, x + 5, 120), fill=(0, 0, 0))
        r.d.line((x - 4, 30, x - 4, 118), fill=(130, 142, 140))
    r.box(0, 22, W, 30, (78, 90, 90))
    r.box(0, 118, W, 126, (112, 122, 118))
    r.planks(0, 127, W, 214, (100, 68, 46), 14)
    # Pultreihe
    r.box(64, 146, 444, 214, (86, 58, 40))
    r.poly([(64, 146), (76, 130), (432, 130), (444, 146)], (62, 86, 82))
    for x in range(72, 440, 53):
        r.box(x, 154, x + 45, 208, (74, 48, 34))
        r.d.ellipse((x + 20, 160, x + 24, 163), fill=MESSING)
    # Echolot
    r.box(82, 92, 136, 142, (70, 84, 86))
    r.box(87, 97, 131, 124, (24, 30, 34))
    r.shine((90, 100, 128, 121), (16, 60, 50))
    for x in range(90, 128):
        y = 110 + round(1.5 * math.sin(x / 5))
        r.shine((x, y, x, y + 1), (110, 236, 170))
        if r.r.random() < 0.4:
            r.shine((x, r.r.randint(101, 120), x, r.r.randint(101, 120)) if False else (x, 103 + (x * 7) % 15, x, 103 + (x * 7) % 15), (50, 130, 100))
    for x in (94, 108, 122):
        r.d.ellipse((x - 4, 128, x + 4, 136), fill=(30, 34, 38), outline=(150, 156, 152))
        r.d.line((x, 132, x + 2, 129), fill=(230, 226, 210))
    r.lamp(109, 112, 46, 0.6, (0.3, 1.0, 0.7))
    # Maschinentelegraf
    r.box(168, 116, 180, 146, (150, 118, 62))
    r.d.ellipse((158, 84, 190, 118), fill=MESSING, outline=(50, 38, 20))
    r.d.ellipse((162, 88, 186, 114), fill=(228, 220, 196), outline=(110, 84, 44))
    for a in range(-150, -20, 26):
        r.d.line((174, 101, 174 + 11 * math.cos(math.radians(a)), 101 + 11 * math.sin(math.radians(a))), fill=(150, 130, 100))
    r.d.line((174, 101, 174, 82), fill=(140, 46, 42), width=2)
    # Steuerrad
    cx, cy = 262, 134
    r.d.rectangle((258, 134, 266, 196), fill=(80, 54, 36), outline=(30, 20, 16))
    for a in range(0, 360, 45):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        r.d.line((cx, cy, cx + 33 * c, cy + 33 * s), fill=(150, 98, 58), width=3)
        r.d.ellipse((cx + 32 * c - 2, cy + 32 * s - 2, cx + 32 * c + 2, cy + 32 * s + 2), fill=(170, 114, 68))
    r.d.ellipse((cx - 24, cy - 24, cx + 24, cy + 24), outline=(56, 34, 24), width=6)
    r.d.ellipse((cx - 23, cy - 23, cx + 23, cy + 23), outline=(164, 108, 64), width=4)
    r.d.ellipse((cx - 6, cy - 6, cx + 6, cy + 6), fill=MESSING, outline=(60, 44, 24))
    # Funkgerät mit Hörer, Geranie
    r.box(346, 98, 400, 140, (62, 72, 74))
    r.shine((352, 104, 370, 112), (246, 190, 96))
    for x in range(374, 397, 4):
        r.d.line((x, 104, x, 122), fill=(28, 34, 36))
    for x in (356, 367):
        r.d.ellipse((x - 4, 119, x + 4, 127), fill=(30, 34, 36), outline=(150, 150, 140))
    r.lamp(361, 108, 34, 0.7)
    r.poly([(412, 130), (415, 142), (427, 142), (430, 130)], (166, 92, 58))
    for i in range(26):
        x, y = 421 + r.r.randint(-13, 13), 118 + r.r.randint(-13, 11)
        r.d.ellipse((x - 3, y - 2, x + 3, y + 2), fill=mix((50, 92, 58), (84, 130, 74), r.r.random()))
    for x, y in ((415, 108), (424, 103), (430, 112)):
        r.d.ellipse((x - 3, y - 3, x + 3, y + 3), fill=(196, 62, 60))
    # Kartentisch mit Logbuch
    r.box(452, 172, 548, 222, (104, 68, 44))
    r.poly([(446, 172), (460, 152), (546, 152), (554, 172)], (142, 98, 62))
    r.poly([(470, 169), (478, 155), (536, 155), (540, 169)], (212, 204, 176), False)
    r.d.arc((480, 150, 530, 176), 190, 320, fill=(110, 140, 146))
    r.poly([(452, 170), (459, 156), (484, 157), (482, 171)], (44, 62, 92))
    r.poly([(456, 168), (461, 158), (472, 158), (470, 168)], (240, 234, 214), False)
    r.poly([(471, 168), (473, 158), (482, 159), (480, 169)], (232, 224, 200), False)
    r.d.line((536, 152, 536, 132), fill=(140, 110, 60), width=2)
    r.d.polygon([(526, 134), (531, 124), (544, 124), (548, 134)], fill=(58, 82, 70), outline=(14, 18, 20))
    r.shine((530, 134, 544, 136), (255, 224, 150))
    r.lamp(524, 146, 72, 1.15)
    # Kaffeekanne, Becher
    r.box(438, 118, 449, 131, (130, 60, 48))
    r.d.arc((446, 120, 454, 130), 270, 90, fill=(130, 60, 48), width=2)
    # Schapp und Niedergang links
    r.box(8, 100, 52, 218, (52, 44, 42))
    for i in range(8):
        r.d.rectangle((12, 208 - i * 13, 48, 212 - i * 13), fill=(140, 104, 66))
    for x in (9, 51):
        r.d.line((x, 96, x, 216), fill=MESSING, width=2)
    r.shine((14, 100, 46, 103), (220, 160, 86))
    r.lamp(30, 120, 40, 0.5)
    r.tiles(214, (104, 72, 52), wood=True)
    r.pendant(262, 46, 22)
    r.pendant(410, 46, 22)
    r.finish("k3-bruecke", 214, 0.35)


# 41 Abdrücke. Dasselbe Raster wie in der Rätselansicht (src/chapters/k3/logik.ts, LAGE).
LAGE = ["########", "########", ".######.", ".######.", "#######.", "####.##."]


def laderaum():
    r = Raum(34, (0.26, 0.33, 0.42))
    st = (88, 92, 92)
    r.d.rectangle((0, 0, W, 196), fill=st)
    for y in range(0, 196, 28):
        r.d.line((0, y, W, y), fill=(60, 64, 66))
    for x in range(-6, W, 56):
        r.box(x, 0, x + 11, 200, (104, 76, 60))
        r.rivets([(x + 3, y) for y in range(6, 196, 9)] + [(x + 8, y) for y in range(10, 196, 9)], (104, 76, 60))
    r.stains(0, 10, W - 1, 190, 260, (126, 66, 38))
    r.d.rectangle((0, 0, W, 16), fill=(50, 54, 58))
    # Offene Luke
    r.poly([(170, 0), (400, 0), (380, 24), (190, 24)], (30, 34, 40))
    for d in (r.d, r.e):
        d.polygon([(180, 0), (390, 0), (373, 18), (197, 18)], fill=(26, 46, 74))
    r.window_rain(190, 0, 380, 16, 60)
    for x in range(176, 398, 12):
        r.d.polygon([(x, 20), (x + 6, 20), (x + 2, 25), (x - 4, 25)], fill=(200, 160, 60))
    r.d.line((284, 0, 284, 30), fill=(130, 134, 138), width=2)
    r.d.line((284, 24, 250, 40), fill=(130, 134, 138))
    r.d.line((284, 24, 318, 40), fill=(130, 134, 138))
    r.box(246, 40, 322, 46, (160, 120, 52))
    for x in range(251, 322, 9):
        r.d.line((x, 46, x, 52), fill=(160, 164, 168))
        r.d.arc((x - 3, 50, x + 3, 57), 0, 200, fill=(200, 204, 206))
    # Leiter hinauf links
    r.box(14, 40, 62, 206, (44, 48, 52))
    for i in range(12):
        r.d.rectangle((18, 198 - i * 13, 58, 202 - i * 13), fill=(134, 126, 108))
    for x in (15, 61):
        r.d.line((x, 40, x, 206), fill=(180, 150, 80), width=2)
    # Ketten, Haken, Plane, Bilgenpumpe
    for x, n in ((92, 13), (100, 10), (108, 15)):
        for i in range(n):
            r.d.ellipse((x - 2, 66 + i * 6, x + 2, 71 + i * 6), outline=(150, 150, 146))
    r.d.line((86, 65, 114, 65), fill=(60, 60, 62), width=3)
    r.poly([(116, 200), (122, 168), (140, 160), (162, 166), (172, 200)], (74, 96, 84))
    for x in (130, 144, 156):
        r.d.line((x, 166, x - 4, 198), fill=(50, 68, 62))
    r.box(196, 158, 226, 200, (126, 62, 46))
    r.d.ellipse((200, 146, 222, 164), fill=(146, 76, 54), outline=(40, 22, 20))
    r.d.line((211, 146, 240, 128), fill=(150, 150, 146), width=3)
    r.d.line((226, 184, 262, 184, 262, 200), fill=(70, 74, 76), width=4)
    # Handkarre: brachte die einzelne Kiste
    r.d.line((330, 200, 344, 138), fill=(150, 60, 48), width=3)
    r.d.line((344, 200, 356, 140), fill=(150, 60, 48), width=3)
    r.d.line((344, 138, 356, 140), fill=(150, 60, 48), width=2)
    r.d.line((334, 184, 348, 184), fill=(150, 60, 48), width=2)
    r.poly([(318, 199), (346, 199), (346, 202), (318, 202)], (110, 112, 112))
    r.d.ellipse((338, 190, 354, 206), fill=(34, 34, 36), outline=(110, 110, 108))
    # Lademeisterpult mit Schreibblock
    r.box(430, 158, 500, 208, (104, 76, 52))
    r.poly([(424, 158), (434, 142), (496, 142), (506, 158)], (138, 100, 66))
    r.poly([(446, 156), (451, 144), (478, 144), (478, 156)], (234, 226, 202))
    r.d.rectangle((450, 142, 479, 145), fill=(60, 48, 40))
    r.d.line((484, 154, 492, 147), fill=(220, 170, 60), width=2)
    r.d.line((500, 142, 500, 112), fill=(110, 110, 104), width=2)
    r.d.polygon([(478, 116), (484, 106), (500, 106), (504, 116)], fill=(58, 82, 70), outline=(14, 18, 20))
    r.shine((482, 116, 500, 118), (255, 224, 150))
    r.lamp(486, 136, 84, 1.35)
    r.sconce(76, 60, 74, 1.0)
    r.sconce(400, 62, 60, 0.8)
    r.lamp(284, 60, 120, 0.62, KALT)
    # Boden mit Abdrücken: hinten schmal, vorn breit
    c = (92, 98, 100)
    r.tiles(200, c, 279, 20)
    def at(u, v):
        t = v ** 1.25
        y = 208 + 92 * t
        half = 150 + 92 * t
        return 272 + (u - 0.5) * 2 * half, y
    for y, row in enumerate(LAGE):
        for x, ch in enumerate(row):
            if ch != "#":
                continue
            g = 0.1
            q = [at((x + a) / 8, (y + b) / 6) for a, b in ((g, g), (1 - g, g), (1 - g, 1 - g), (g, 1 - g))]
            r.d.polygon(q, fill=(40, 52, 62), outline=(142, 156, 164))
            i = [at((x + a) / 8, (y + b) / 6) for a, b in ((0.24, 0.26), (0.7, 0.26), (0.62, 0.5), (0.3, 0.5))]
            r.d.polygon(i, fill=(58, 76, 88))
    a, b = at(4.35 / 8, 4.7 / 6), at(5.1 / 8, 0)
    for s in (0, 9):
        r.d.line((a[0] + s, a[1], b[0] + s * 0.6, b[1]), fill=(34, 40, 48))
    r.finish("k3-laderaum", 202, 0.6)


# ---------------------------------------------------------------- Boysen und Requisiten
class Teile:
    """Zeichnet Körperteile vierfach groß, jedes mit Schatten rechts und eigener Außenlinie."""

    def __init__(self, w, h, k=4):
        self.k, self.im = k, Image.new("RGBA", (w * k, h * k), CLEAR)

    def teil(self, c, malen, details=None, schatten=0.34, linie=True):
        k = self.k
        m = Image.new("L", self.im.size, 0)
        malen(Stift(ImageDraw.Draw(m), k), 255)
        a = np.asarray(m) > 0
        if not a.any():
            return
        xs = np.where(a.any(0))[0]
        yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
        t = np.clip((xx - xs[0]) / max(1, xs[-1] - xs[0]), 0, 1)
        stufe = np.where(t > 0.8, schatten, np.where(t > 0.62, schatten * 0.5, np.where(t < 0.13, -0.16, 0)))[..., None]
        base = np.array(c, float) * (1 - np.clip(stufe, 0, 1)) + np.array((14, 10, 30)) * np.clip(stufe, 0, 1) + (255 - np.array(c, float)) * np.clip(-stufe, 0, 1)
        lay = np.dstack([base, a * 255]).clip(0, 255).astype(np.uint8)
        part = Image.fromarray(lay)
        if details:
            top = Image.new("RGBA", self.im.size, CLEAR)
            details(Stift(ImageDraw.Draw(top), k))
            top.putalpha(Image.fromarray(np.minimum(np.asarray(top.getchannel("A")), a * 255).astype(np.uint8)))
            part.alpha_composite(top)
        if linie:
            rand = np.asarray(m.filter(ImageFilter.MaxFilter(2 * (k // 2) + 3))) > 0
            out = np.zeros((*a.shape, 4), np.uint8)
            out[rand & ~a] = (26, 16, 20, 255)
            self.im.alpha_composite(Image.fromarray(out))
        self.im.alpha_composite(part)

    def fertig(self):
        im = self.im.resize((self.im.width // self.k, self.im.height // self.k), Image.BOX)
        im.putalpha(im.getchannel("A").point(lambda v: 255 if v > 120 else 0))
        return im


class Stift:
    def __init__(self, d, k):
        self.d, self.k = d, k

    def __getattr__(self, name):
        def f(p, *a, **kw):
            if "width" in kw:
                kw["width"] = round(kw["width"] * self.k)
            flat = [tuple(v * self.k for v in q) for q in p] if isinstance(p[0], (tuple, list)) else [v * self.k for v in p]
            if name in ("arc", "chord"):
                return getattr(self.d, name)(flat, *a, **kw)
            if name == "rounded_rectangle":
                a = (a[0] * self.k,)
            return getattr(self.d, name)(flat, *a, **kw)
        return f


def boysen(greets: bool) -> Image.Image:
    """Swantje Boysen: groß, breit, weiße Mütze, graublonder Zopf, Cremepullover, ziegelrote Ölhose."""
    t = Teile(156, 246)
    skin, wool, red, hair, boot = (216, 150, 116), (226, 214, 186), (180, 72, 48), (200, 180, 134), (46, 60, 70)
    dk, ink = (134, 46, 36), (26, 16, 20)
    poly = lambda pts: (lambda d, f: d.polygon(pts, fill=f))
    # Zopf hinten und Stiefel
    for x in (42, 82):
        t.teil(boot, lambda d, f, x=x: (d.rounded_rectangle((x, 196, x + 27, 232), 5, fill=f), d.rounded_rectangle((x - 3, 222, x + 33, 243), 8, fill=f)),
               lambda d, x=x: (d.line((x - 4, 239, x + 34, 239), fill=(20, 26, 32), width=4), d.line((x + 6, 202, x + 6, 220), fill=(92, 112, 122), width=2)))
    # Ölhose
    t.teil(red, poly([(40, 122), (113, 122), (117, 160), (112, 206), (81, 206), (77, 160), (72, 206), (38, 206), (34, 160)]),
           lambda d: (d.line((77, 146, 77, 206), fill=dk, width=2), d.line((38, 198, 72, 198), fill=dk, width=1.5), d.line((81, 198, 113, 198), fill=dk, width=1.5),
                      d.line((48, 150, 54, 190), fill=dk, width=1), d.line((96, 144, 92, 176), fill=dk, width=1), d.line((44, 132, 44, 192), fill=(212, 104, 70), width=1.5)))
    # Hinterer Arm
    if greets:
        t.teil(wool, poly([(104, 74), (116, 82), (142, 50), (132, 40), (108, 60)]), lambda d: [d.line((112 + i * 5, 74 - i * 6, 118 + i * 5, 80 - i * 6), fill=(188, 172, 142), width=1) for i in range(5)])
        t.teil(wool, poly([(130, 42), (142, 52), (146, 46), (134, 36)]))
        t.teil(skin, lambda d, f: (d.ellipse((130, 16, 150, 42), fill=f), [d.line((x, y, x + dx, 26), fill=f, width=4.4) for x, y, dx in ((133, 8, 2), (139, 5, 1), (145, 7, -1), (150, 13, -4))], d.line((126, 26, 134, 34), fill=f, width=5)),
               lambda d: (d.line((136, 32, 144, 30), fill=(176, 108, 84), width=1), d.line((136, 12, 137, 20), fill=(176, 108, 84), width=0.8), d.line((142, 10, 142, 20), fill=(176, 108, 84), width=0.8)))
    # Pullover mit Zopfmuster
    t.teil(wool, poly([(38, 72), (56, 60), (100, 60), (114, 72), (118, 100), (115, 128), (38, 128), (34, 100)]),
           lambda d: ([d.line((x, 66, x - 1, 128), fill=(196, 180, 150), width=1.2) for x in range(44, 116, 8)], [d.line((x, y, x + 3, y + 3), fill=(244, 236, 214), width=1) for x in range(47, 114, 8) for y in range(70, 126, 7)]))
    # Latz, Träger, Messingschnallen
    t.teil(red, poly([(54, 90), (100, 90), (108, 130), (46, 130)]), lambda d: (d.rounded_rectangle((65, 100, 89, 117), 2, outline=dk, width=1.5), d.line((65, 105, 89, 105), fill=dk, width=1), d.line((55, 92, 100, 92), fill=(212, 104, 70), width=1.5)))
    t.teil(red, poly([(53, 92), (60, 92), (64, 62), (58, 62)]))
    t.teil(red, poly([(94, 92), (101, 92), (97, 62), (91, 62)]))
    for x in (53, 94):
        t.teil((214, 180, 96), lambda d, f, x=x: d.rounded_rectangle((x, 90, x + 8, 97), 2, fill=f), schatten=0.2)
    # Vorderer Arm in die Hüfte
    t.teil(skin, lambda d, f: d.ellipse((38, 124, 56, 140), fill=f), lambda d: [d.line((44 + i * 4, 130, 46 + i * 4, 139), fill=(176, 108, 84), width=1) for i in range(3)])
    t.teil(wool, poly([(38, 71), (50, 74), (32, 106), (47, 122), (39, 135), (13, 110), (15, 102)]), lambda d: ([d.line((19 + i * 5, 98 - i * 7, 30 + i * 5, 103 - i * 7), fill=(196, 180, 150), width=1.2) for i in range(4)], d.line((40, 121, 46, 126), fill=(190, 172, 142), width=2.5)))
    if not greets:
        t.teil((58, 102, 112), lambda d, f: d.rounded_rectangle((82, 92, 101, 114), 2, fill=f), lambda d: d.line((82, 94, 101, 94), fill=(70, 38, 24), width=3))
        t.teil(wool, poly([(106, 70), (116, 76), (134, 106), (112, 122), (102, 112), (116, 102), (104, 88)]), lambda d: [d.line((110 + i * 5, 84 + i * 7, 120 + i * 4, 80 + i * 7), fill=(190, 172, 142), width=1.2) for i in range(4)])
        t.teil(skin, lambda d, f: d.ellipse((96, 99, 113, 116), fill=f), lambda d: [d.line((97, 103 + i * 4, 104, 104 + i * 4), fill=(176, 108, 84), width=1) for i in range(3)])
        for x, y in ((88, 84), (93, 80), (90, 75)):
            t.teil((206, 214, 216), lambda d, f, x=x, y=y: d.ellipse((x, y, x + 4, y + 4), fill=f), linie=False)
    # Kopf: Dreiviertelansicht nach rechts, wie bei den drei anderen
    t.teil(hair, poly([(54, 16), (66, 14), (66, 48), (58, 54), (52, 40)]))
    t.teil(skin, lambda d, f: (d.rounded_rectangle((68, 44, 90, 66), 3, fill=f)))
    t.teil(skin, poly([(60, 18), (99, 18), (101, 30), (104, 37), (101, 40), (100, 50), (92, 58), (78, 59), (66, 53), (60, 42)]),
           lambda d: (d.ellipse((69, 38, 81, 47), fill=(222, 128, 102)), d.ellipse((93, 38, 101, 46), fill=(206, 112, 90)),
                      d.chord((78, 40, 98, 54), 8, 172, fill=(112, 34, 38)), d.line((81, 47.5, 95, 47.5), fill=(250, 244, 230), width=2),
                      d.line((74, 26, 84, 25), fill=(150, 128, 92), width=2.4), d.line((91, 25, 99, 26), fill=(150, 128, 92), width=2.4),
                      d.ellipse((76, 29, 84, 35), fill=(250, 246, 236)), d.ellipse((91, 29, 98, 35), fill=(250, 246, 236)),
                      d.ellipse((79.5, 29.5, 83.5, 34.5), fill=(38, 74, 92)), d.ellipse((93.5, 29.5, 97.5, 34.5), fill=(38, 74, 92)),
                      d.line((75, 29, 84, 28.5), fill=ink, width=1.4), d.line((91, 28.5, 99, 29), fill=ink, width=1.4),
                      d.line((72, 36, 75, 38), fill=(176, 108, 84), width=1), d.arc((84, 30, 95, 42), 20, 150, fill=(170, 98, 78), width=1.8), d.line((78, 56, 90, 56), fill=(176, 108, 84), width=1)))
    t.teil(skin, lambda d, f: d.ellipse((57, 29, 67, 43), fill=f), lambda d: d.arc((59, 32, 66, 41), 60, 280, fill=(170, 98, 78), width=1.4))
    t.teil((214, 180, 96), lambda d, f: d.ellipse((60, 42, 64, 46), fill=f), schatten=0.1)
    # Rollkragen
    t.teil((238, 228, 204), lambda d, f: d.rounded_rectangle((60, 55, 96, 69), 5, fill=f), lambda d: [d.line((x, 56, x, 69), fill=(196, 180, 150), width=1) for x in range(64, 96, 5)])
    # Zopf über der linken Schulter
    for i in range(6):
        y = 50 + i * 11
        t.teil(hair, lambda d, f, i=i, y=y: d.polygon([(46 + i % 2 * 2, y), (56 + i % 2 * 2, y - 2), (59 + i % 2, y + 9), (52, y + 14), (45 + i % 2, y + 8)], fill=f), lambda d, i=i, y=y: (d.line((49, y + 1, 53, y + 12), fill=(160, 138, 98), width=1.3), d.line((54, y, 55, y + 10), fill=(228, 210, 166), width=1.2)))
    t.teil((160, 50, 44), lambda d, f: d.rounded_rectangle((47, 116, 58, 121), 1, fill=f))
    t.teil(hair, poly([(48, 121), (57, 121), (56, 131), (52, 136), (49, 130)]), lambda d: d.line((52, 122, 52, 134), fill=(160, 138, 98), width=1))
    # Mütze, leicht schief
    t.teil((238, 234, 222), poly([(52, 12), (56, 4), (72, 0), (94, 1), (107, 7), (106, 15), (56, 17)]), lambda d: (d.line((60, 12, 74, 6), fill=(206, 202, 192), width=1.2), d.line((86, 4, 100, 9), fill=(206, 202, 192), width=1.2)))
    t.teil((32, 44, 64), poly([(55, 13), (105, 13), (104, 21), (57, 22)]), lambda d: d.line((57, 20, 104, 19.5), fill=(214, 180, 96), width=1.4))
    t.teil((214, 180, 96), lambda d, f: d.ellipse((80, 8, 90, 18), fill=f), lambda d: d.line((85, 10, 85, 16), fill=(130, 96, 40), width=1.4), schatten=0.3)
    t.teil((22, 26, 34), poly([(66, 21), (103, 20), (112, 25), (107, 27), (70, 25)]), lambda d: d.line((74, 22, 104, 22), fill=(90, 100, 116), width=1.2))
    im = t.fertig()
    return im


def rim(im: Image.Image, line=(18, 14, 18, 255)) -> Image.Image:
    """Dunkle Außenlinie wie bei den drei Hauptfiguren."""
    a = np.asarray(im.getchannel("A")) > 0
    p = np.pad(a, 1)
    near = p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    o = np.asarray(im).copy()
    o[near & ~a] = line
    return Image.fromarray(o)


def save(im, sub, name, k=3):
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(OUT / sub / f"{name}.png", optimize=True)


def props():
    save(boysen(False), "props", "k3-boysen", 1)
    save(boysen(True), "props", "k3-boysen-gruss", 1)
    # Klemmbrett und Tidenkalender: eigene Ebenen, weil sie mitgenommen werden.
    b = Image.new("RGBA", (22, 17), CLEAR)
    d = ImageDraw.Draw(b)
    d.polygon([(1, 15), (4, 1), (19, 1), (20, 15)], fill=(112, 74, 46))
    d.polygon([(3, 14), (6, 4), (18, 4), (18, 14)], fill=(250, 226, 176))
    d.rectangle((9, 1, 14, 3), fill=(170, 174, 172))
    for y in range(6, 13, 2):
        d.line((7, y, 16, y), fill=(130, 104, 76))
    save(rim(b), "props", "k3-klemmbrett")
    b = Image.new("RGBA", (13, 15), CLEAR)
    d = ImageDraw.Draw(b)
    d.rectangle((1, 1, 11, 14), fill=(58, 108, 128))
    d.arc((3, 4, 9, 11), 180, 360, fill=(238, 222, 184))
    d.line((2, 11, 10, 11), fill=(238, 222, 184))
    save(rim(b), "props", "k3-kalender")
    m = Image.new("RGBA", (22, 20), CLEAR)
    d = ImageDraw.Draw(m)
    d.ellipse((5, 5, 16, 15), fill=(232, 232, 228))
    d.polygon([(6, 11), (0, 13), (8, 15)], fill=(120, 126, 132))
    d.ellipse((13, 1, 20, 8), fill=(240, 240, 236))
    d.polygon([(19, 4), (22, 5), (19, 6)], fill=(228, 160, 60))
    d.point((17, 3), fill=(20, 20, 20))
    d.line((9, 15, 9, 18), fill=(216, 130, 60))
    d.line((12, 15, 12, 18), fill=(216, 130, 60))
    save(rim(m), "props", "k3-moewe")


def icons():
    def blank():
        im = Image.new("RGBA", (27, 27), CLEAR)
        return im, ImageDraw.Draw(im)
    im, d = blank()  # Tidenkalender
    d.rectangle((5, 3, 21, 23), fill=(40, 92, 120), outline=(16, 26, 40))
    d.rectangle((5, 3, 7, 23), fill=(24, 58, 80))
    d.ellipse((15, 5, 19, 9), fill=(240, 230, 196))
    for i, y in enumerate((14, 18)):
        for x in range(9, 21):
            d.point((x, y + round(1.4 * math.sin(x * 0.9 + i))), fill=(226, 222, 204))
    save(im, "items", "k3-tidenkalender")
    im, d = blank()  # Passagierliste
    d.rectangle((4, 3, 22, 24), fill=(104, 70, 44), outline=(40, 26, 18))
    d.rectangle((6, 6, 20, 22), fill=(236, 226, 200))
    d.rectangle((10, 2, 16, 6), fill=(170, 174, 172), outline=(50, 52, 54))
    for y in range(9, 21, 2):
        d.line((8, y, 13, y), fill=(110, 94, 76))
        d.line((15, y, 18, y), fill=(150, 60, 50))
    save(im, "items", "k3-liste")
    for name, col, pts in (("k3-echostreifen", (30, 96, 84), [(3, 11), (10, 12), (15, 14), (15, 10), (19, 10), (19, 8), (24, 9)]), ("k3-lukenstreifen", (150, 50, 44), [(3, 17), (9, 17), (10, 9), (13, 9), (14, 17), (18, 17), (19, 10), (21, 10), (22, 17), (24, 17)])):
        im, d = blank()
        d.polygon([(1, 7), (4, 5), (25, 5), (25, 20), (22, 22), (1, 22)], fill=(228, 220, 196), outline=(58, 46, 36))
        for x in range(5, 25, 4):
            d.line((x, 7, x, 20), fill=(204, 194, 166))
        d.line(pts, fill=(*col, 255), width=1)
        save(im, "items", name)


ROOMS = dict(anleger=anleger, salon=salon, bruecke=bruecke, laderaum=laderaum)
if __name__ == "__main__":
    want = sys.argv[1:] or [*ROOMS, "props"]
    for n in want:
        if n in ROOMS:
            ROOMS[n]()
        else:
            props()
            icons()
