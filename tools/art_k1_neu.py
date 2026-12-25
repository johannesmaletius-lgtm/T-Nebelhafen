"""Platzhalter für die neuen Gegenstände in Kapitel 1, bis ChatGPT die echten liefert (design/handoff/PLAYER-FEEDBACK-1-ART.md)."""
from pathlib import Path
from PIL import Image, ImageDraw

ITEMS = Path(__file__).resolve().parents[1] / "public/art/items"
DARK, STEEL, LIGHT, PAPER, SHADE, INK = (34, 26, 28), (142, 156, 170), (214, 224, 230), (236, 226, 200), (196, 180, 146), (58, 48, 52)


def save(im, name):
    im.resize((80, 80), Image.NEAREST).save(ITEMS / f"{name}.png", optimize=True)


def tweezers():
    im = Image.new("RGBA", (40, 40))
    d = ImageDraw.Draw(im)
    for w, col in ((5, DARK), (3, STEEL)):  # zwei Schenkel, oben verbunden
        d.line([(32, 5), (22, 12), (5, 32)], fill=col, width=w)
        d.line([(34, 7), (28, 18), (8, 35)], fill=col, width=w)
    d.line([(31, 5), (22, 11), (6, 30)], fill=LIGHT)
    d.rectangle([30, 4, 35, 9], fill=STEEL, outline=DARK)
    save(im, "pinzette")


FONT = {"0": "111101101101111", "3": "111001111001111", "5": "111100111001111", ":": "000010000010000"}


def strip_on(d, x, y):
    d.rectangle([x, y, x + 25, y + 10], fill=PAPER, outline=DARK)
    d.line([(x + 1, y + 9), (x + 24, y + 9)], fill=SHADE)
    cx = x + 3
    for ch in "00:35":
        for i, bit in enumerate(FONT[ch]):
            if bit == "1":
                d.point((cx + i % 3, y + 3 + i // 3), fill=INK)
        cx += 4


def strip():
    im = Image.new("RGBA", (40, 40))
    d = ImageDraw.Draw(im)
    strip_on(d, 5, 15)
    d.polygon([(30, 15), (36, 10), (36, 19), (30, 25)], fill=SHADE, outline=DARK)  # welliges Ende
    save(im, "streifen")


def cassette():
    im = Image.open(ITEMS / "leerkassette.png").convert("RGBA").resize((80, 80))
    patch = Image.new("RGBA", (40, 40))
    strip_on(ImageDraw.Draw(patch), 3, 3)
    patch = patch.resize((80, 80), Image.NEAREST).rotate(-4, Image.NEAREST)
    im.alpha_composite(patch)
    im.save(ITEMS / "leerkassette-zu.png", optimize=True)


tweezers()
strip()
cassette()
