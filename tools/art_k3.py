#!/usr/bin/env python3
"""Kleine Zusatzbilder für Kapitel 3: Tafeln, Kästen, Dalben, Platzkarten, Gegenstände.

Aufruf: python3 tools/art_k3.py   (Python 3, Pillow, NumPy)

Die vier Räume (public/art/rooms/k3-*.webp) und Boysen (props/k3-boysen.png, Quelle design/p3-props/enna.png)
sind Originale von James. Was hier entsteht, sind PLATZHALTER: Dinge, die die Rätsel brauchen
und die auf den Raumbildern nicht vorkommen. Siehe design/handoff/K3-ART.md.
"""
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "public" / "art"
CLEAR = (0, 0, 0, 0)
INK = (18, 14, 18, 255)
MESSING, MESSING2, PETROL, PETROL2 = (191, 150, 82), (118, 84, 42), (40, 78, 76), (26, 52, 54)
PAPIER, HOLZ, HOLZ2 = (240, 206, 146), (104, 66, 40), (66, 42, 30)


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


def neu(w, h):
    im = Image.new("RGBA", (w, h), CLEAR)
    return im, ImageDraw.Draw(im)


def zeilen(d, x0, x1, ys, c=(120, 92, 62)):
    for i, y in enumerate(ys):
        d.line((x0, y, x1 - (i * 7) % 9, y), fill=c)


def tafel():
    """Hafenordnung: Aushang im Messingrahmen auf einem Pfosten."""
    im, d = neu(58, 122)
    d.rectangle((26, 60, 31, 119), fill=PETROL)
    d.line((26, 60, 26, 119), fill=(78, 124, 116))
    d.rectangle((20, 114, 37, 120), fill=PETROL2)
    d.rectangle((2, 2, 55, 68), fill=MESSING2)
    d.rectangle((3, 3, 54, 67), fill=MESSING)
    d.rectangle((6, 6, 51, 64), fill=PAPIER)
    d.rectangle((40, 6, 51, 64), fill=(222, 184, 122))
    d.rectangle((14, 10, 42, 12), fill=(84, 54, 44))
    for k in range(4):
        d.rectangle((10, 19 + k * 11, 12, 21 + k * 11), fill=(150, 52, 44))
        zeilen(d, 16, 46, (19 + k * 11, 22 + k * 11, 25 + k * 11))
    for x, y in ((4, 4), (53, 4), (4, 66), (53, 66)):
        d.point((x, y), fill=(255, 226, 160))
    save(rim(im), "props", "k3-hafenordnung", 2)


def ansage():
    """Lautsprecher und Tastenkasten am Laternenmast."""
    im, d = neu(62, 104)
    for s in (-1, 1):
        x = 31 + s * 7
        d.polygon([(x, 12), (x + s * 20, 3), (x + s * 20, 31), (x, 22)], fill=(122, 126, 118) if s < 0 else (92, 98, 94))
        d.line((x + s * 20, 3, x + s * 20, 31), fill=(190, 180, 150), width=2)
        d.line((x, 13, x + s * 18, 5), fill=(176, 172, 150))
    d.rectangle((25, 9, 37, 25), fill=PETROL)
    d.line((26, 10, 36, 10), fill=(96, 140, 130))
    d.rectangle((13, 46, 49, 101), fill=PETROL2)
    d.rectangle((14, 47, 47, 99), fill=PETROL)
    d.line((14, 47, 47, 47), fill=(104, 150, 140))
    d.rectangle((18, 51, 43, 58), fill=(24, 26, 28))
    for y in (52, 54, 56):
        d.line((20, y, 41, y), fill=(86, 80, 66))
    for r in range(4):
        for c in range(3):
            d.rectangle((18 + c * 9, 62 + r * 8, 24 + c * 9, 67 + r * 8), fill=PAPIER)
            d.line((18 + c * 9, 67 + r * 8, 24 + c * 9, 67 + r * 8), fill=(160, 122, 78))
    d.rectangle((41, 95, 44, 97), fill=(120, 44, 34))
    save(rim(im), "props", "k3-ansage", 2)


def dalben():
    """Zwei Pfähle neben dem Bug, frische Farbe auf ungewöhnlicher Höhe."""
    im, d = neu(34, 104)
    for x, w in ((17, 14), (3, 15)):
        for i in range(w):
            t = i / w
            c = tuple(round(v * (1.15 - 0.75 * t)) for v in (112, 76, 48))
            d.line((x + i, 6, x + i, 103), fill=c)
        for y in range(12, 100, 9):
            d.line((x + 4, y, x + 4, y + 5), fill=(58, 38, 28))
            d.line((x + 9, y + 4, x + 9, y + 8), fill=(50, 34, 26))
        d.ellipse((x, 2, x + w - 1, 9), fill=(150, 108, 70))
    d.rectangle((1, 78, 32, 83), fill=(150, 120, 76))
    d.line((1, 80, 32, 80), fill=(96, 72, 44))
    d.rectangle((3, 38, 17, 44), fill=(244, 232, 206))
    d.rectangle((4, 45, 16, 47), fill=(188, 70, 48))
    for x, y in ((5, 37), (9, 48), (14, 36), (12, 49)):
        d.point((x, y), fill=(244, 232, 206))
    save(rim(im), "props", "k3-dalben", 2)


def tiefe():
    im, d = neu(30, 36)
    d.rectangle((13, 20, 16, 34), fill=(70, 74, 74))
    d.rounded_rectangle((2, 2, 27, 20), 2, fill=(222, 214, 192))
    d.rounded_rectangle((3, 3, 26, 19), 2, outline=(40, 70, 110))
    for y in (8, 12):
        d.line([(7 + i * 2, y + (i % 2)) for i in range(9)], fill=(40, 70, 110))
    d.line((15, 14, 15, 17), fill=(150, 52, 44))
    save(rim(im), "props", "k3-wassertiefe", 2)


def schaltkasten():
    im, d = neu(52, 58)
    d.rectangle((2, 2, 49, 55), fill=(104, 108, 98))
    d.line((2, 2, 49, 2), fill=(176, 170, 142))
    d.rectangle((40, 3, 49, 55), fill=(78, 82, 76))
    d.rectangle((6, 6, 37, 27), fill=MESSING2)
    d.rectangle((8, 8, 35, 25), fill=PAPIER)
    d.line([(9, 22), (13, 22), (14, 12), (18, 12), (19, 22), (26, 22), (27, 12), (31, 12), (32, 22), (34, 22)], fill=(150, 44, 38))
    for x, c in ((9, (232, 90, 60)), (17, (56, 60, 56)), (25, (110, 200, 120))):
        d.rectangle((x, 32, x + 3, 35), fill=c)
    d.rectangle((16, 40, 26, 52), fill=(40, 42, 42))
    d.rectangle((18, 38, 24, 47), fill=(172, 56, 42))
    d.line((18, 38, 24, 38), fill=(230, 120, 90))
    for x, y in ((4, 4), (47, 4), (4, 53), (47, 53)):
        d.point((x, y), fill=(210, 196, 150))
    save(rim(im), "props", "k3-schaltkasten", 2)


def platzkarten():
    """41 kleine Karten auf drei Rückenlehnen: 14, 14, 13."""
    im, d = neu(432, 10)
    for x0, n in ((9, 14), (152, 14), (302, 13)):
        for i in range(n):
            x = x0 + round(i * 122 / (n - 1))
            d.rectangle((x, 1, x + 5, 8), fill=(250, 226, 176), outline=(120, 80, 50))
            d.line((x + 2, 4, x + 3, 4), fill=(120, 80, 50))
    save(im, "props", "k3-platzkarten", 2)


def umriss():
    """Boysen als Schatten hinter dem Fenster des Steuerhauses."""
    b = Image.open(OUT / "props" / "k3-boysen.png").convert("RGBA")
    b = b.resize((44, 40), Image.BOX).crop((0, 0, 44, 36))
    a = b.getchannel("A").point(lambda v: 235 if v > 110 else 0)
    o = Image.new("RGBA", b.size, (70, 40, 24, 255))
    o.putalpha(a)
    o.save(OUT / "props" / "k3-umriss.png", optimize=True)


def liste_weg():
    """Die Wand hinter dem Klemmbrett, sobald Mara es mitnimmt."""
    x0, y0, x1, y1 = 285, 300, 355, 421
    a = np.asarray(Image.open(OUT / "rooms" / "k3-salon.webp").convert("RGB")).astype(float)
    r = np.random.default_rng(3)
    l, m = a[y0:y1, x0 - 5:x0 - 1].mean(1), a[y0:y1, x1 + 1:x1 + 5].mean(1)
    ker = np.ones(9) / 9
    l, m = (np.stack([np.convolve(np.pad(v[:, c], 4, mode="edge"), ker, "valid") for c in range(3)], 1) for v in (l, m))
    t = np.linspace(0, 1, x1 - x0)[None, :, None]
    p = l[:, None] * (1 - t) + m[:, None] * t
    n = np.kron(r.normal(0, 5, (62, 36)), np.ones((2, 2)))[: y1 - y0, : x1 - x0, None]
    im = Image.fromarray(np.clip(p + n, 0, 255).astype(np.uint8)).convert("RGBA")
    d = ImageDraw.Draw(im)
    d.rectangle((31, 8, 37, 14), fill=MESSING, outline=INK)
    im.save(OUT / "props" / "k3-liste-weg.png", optimize=True)


def moewe():
    m, d = neu(22, 20)
    d.ellipse((5, 5, 16, 15), fill=(232, 232, 228))
    d.polygon([(6, 11), (0, 13), (8, 15)], fill=(120, 126, 132))
    d.ellipse((13, 1, 20, 8), fill=(240, 240, 236))
    d.polygon([(19, 4), (22, 5), (19, 6)], fill=(228, 160, 60))
    d.point((17, 3), fill=(20, 20, 20))
    d.line((9, 15, 9, 18), fill=(216, 130, 60))
    d.line((12, 15, 12, 18), fill=(216, 130, 60))
    save(rim(m), "props", "k3-moewe", 2)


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

    # A hollow iron drawbar, visibly different from the wooden pencil.
    im, d = blank()
    d.polygon([(3, 21), (19, 3), (24, 6), (7, 24)], fill=(108, 118, 122), outline=(24, 28, 33))
    d.line([(5, 20), (20, 4)], fill=(186, 194, 191), width=1)
    d.line([(8, 22), (22, 7)], fill=(70, 76, 80), width=1)
    d.ellipse((18, 2, 25, 8), fill=(154, 164, 164), outline=(38, 42, 44))
    d.ellipse((20, 4, 23, 6), fill=(31, 39, 43))
    d.ellipse((2, 20, 8, 25), fill=(123, 128, 128), outline=(32, 38, 42))
    d.point((4, 22), fill=(28, 33, 38))
    save(im, "items", "k3-deichsel")

    # Two sheets laid on each other: two traces, one common time scale.
    im, d = blank()
    d.polygon([(2, 5), (24, 3), (26, 19), (4, 21)], fill=(184, 176, 150), outline=(60, 46, 34))
    d.polygon([(1, 7), (24, 7), (24, 23), (1, 24)], fill=(232, 222, 198), outline=(58, 46, 36))
    for x in range(4, 24, 4):
        d.line((x, 8, x, 22), fill=(205, 194, 167))
    d.line([(2, 13), (8, 14), (12, 14), (12, 11), (16, 11), (16, 9), (23, 9)], fill=(30, 96, 84))
    d.line([(2, 20), (10, 20), (11, 16), (15, 16), (16, 20), (23, 20)], fill=(150, 50, 44))
    save(im, "items", "k3-doppelstreifen")


if __name__ == "__main__":
    for f in (tafel, ansage, dalben, tiefe, schaltkasten, platzkarten, umriss, liste_weg, moewe, icons):
        f()
