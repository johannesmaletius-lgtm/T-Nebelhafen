#!/usr/bin/env python3
"""Kleinteile für Kapitel 2.

Aufruf: python3 tools/art_k2.py   (Python 3, Pillow)

Die vier Räume und Alwin Rux sind Originale von James (Branch james/p1-art, design/rooms/k2-*.webp und design/p2-props/pahl.png).
Hier entstehen nur Zifferblätter, Ausschnitte und, als PLATZHALTER, Siegel, Kapsel, Hausordnung und Gegenstände.
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "art"
CLEAR = (0, 0, 0, 0)
INK = (13, 12, 18)


def save(im, sub, name, k=1):
    if k > 1:
        im = im.resize((im.width * k, im.height * k), Image.NEAREST)
    im.save(OUT / sub / f"{name}.png", optimize=True)


def uhr(size, name):
    """Zifferblatt für die leeren Uhren: 24:20 Uhr."""
    c = Image.new("RGBA", (size, size), CLEAR)
    d = ImageDraw.Draw(c)
    m, u = (size - 1) / 2, size / 82
    d.ellipse((1, 1, size - 2, size - 2), fill=(226, 203, 164), outline=(76, 56, 36), width=2)
    for i in range(60):
        a, n = i * math.pi / 30, (6 if i % 5 == 0 else 2) * u
        d.line([(m + math.sin(a) * r, m - math.cos(a) * r) for r in (m - 3, m - 3 - n)], fill=(52, 39, 24), width=2 if i % 5 == 0 else 1)
    for a, n, w in ((math.pi * 2 * (20 / 60) / 12, 20, 5), (math.pi * 2 * 20 / 60, 31, 3)):
        d.line((m, m, m + math.sin(a) * n * u, m - math.cos(a) * n * u), fill=(38, 28, 20), width=round(w * u))
    d.ellipse((m - 4, m - 4, m + 4, m + 4), fill=(150, 112, 56), outline=(38, 28, 20))
    save(c, "props", name)


def rux():
    im = Image.open(ROOT / "design" / "p2-props" / "pahl.png").convert("RGBA")
    save(im, "props", "k2-rux")
    # Offene Nachtklappe: warmes Licht, dahinter sein halbes Gesicht. Gleiche Öffnung wie der gemalte Laden.
    w, h = 64, 84
    k = Image.new("RGBA", (w, h), CLEAR)
    d = ImageDraw.Draw(k)
    for y in range(h):
        t = y // 6 / (h / 6)
        d.line((0, y, w, y), fill=(round(236 - 90 * t), round(168 - 80 * t), round(78 - 36 * t), 255))
    d.rectangle((0, 0, w - 1, 6), fill=(60, 38, 28, 255))
    face = im.crop((34, 2, 124, 92)).resize((84, 84), Image.NEAREST)
    k.alpha_composite(face, (0, 16), (6, 0, 6 + 64, 68))
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rectangle((0, 10, w - 1, h - 1), fill=255)
    ImageDraw.Draw(mask).ellipse((0, 0, w - 1, 22), fill=255)
    k.putalpha(mask)
    d = ImageDraw.Draw(k)
    d.line((0, 10, 0, h - 1), fill=(30, 20, 18, 255))
    d.line((w - 1, 10, w - 1, h - 1), fill=(30, 20, 18, 255))
    save(k, "props", "k2-klappe")


def kleinteile():
    im = Image.new("RGBA", (19, 27), CLEAR)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 18, 26), fill=(96, 60, 34), outline=(26, 18, 16))
    d.rectangle((2, 2, 16, 24), fill=(222, 206, 166), outline=(150, 108, 54))
    for y in range(5, 23, 2):
        d.line((4, y, 14 - (y * 5) % 5, y), fill=(120, 98, 70))
    save(im, "props", "k2-hausordnung", 3)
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
    for sub in ("props", "items"):
        (OUT / sub).mkdir(parents=True, exist_ok=True)
    uhr(88, "k2-uhr")
    uhr(112, "k2-uhr-gross")
    rux()
    kleinteile()
    items()
    print("Kapitel 2 gezeichnet")


if __name__ == "__main__":
    main()
