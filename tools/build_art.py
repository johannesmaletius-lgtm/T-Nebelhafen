#!/usr/bin/env python3
"""Baut aus den freigegebenen Quellen in design/ die Laufzeitgrafik in public/art/.

Aufruf: python3 tools/build_art.py   (Python 3, Pillow)

Alles Bewegte und alle Requisiten hier sind PLATZHALTER, bis James eigene Frames liefert:
- Laufzyklus: die Stillpose, an Mantelsaum bzw. Hüfte in Beine und Körper zerlegt.
- Paket und Kassette: Ausschnitte aus dem freigegebenen Hafenplatz-Konzept.
- Kater, Dutt, Schenks Silhouette, Zettel, übrige Gegenstände: hier gezeichnet.
"""
import json
import math
import shutil
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "design"
OUT = ROOT / "public" / "art"
CLEAR = (0, 0, 0, 0)

# Zuschnitt aus dem Manifest (BBox), Höhe in Laufzeitpixeln, Saum, Trennung und Drehpunkte in Quellpixeln.
CAST = {
    "mara": dict(box=(239, 35, 719, 1500), height=210, hem=[(0, 985), (480, 985)], split=250, hips=[(200, 900), (325, 900)], swing=15, close=46,
                 extra=[(0, 900, 110, 1010)], head=(20, 0, 400, 380)),
    "bodo": dict(box=(191, 137, 840, 1443), height=182, hem=[(0, 938), (322, 938), (322, 852), (470, 846), (470, 922), (649, 922)], split=293, hips=[(190, 800), (400, 800)], swing=10, close=44,
                 extra=[], head=(70, 0, 490, 420)),
    "ada": dict(box=(236, 37, 764, 1498), height=199, hem=[(0, 985), (238, 985), (238, 872), (528, 872)], split=274, hips=[(190, 780), (350, 780)], swing=12, close=48, bag=(0, 0, 245, 968),
                extra=[(440, 860, 528, 905)], head=(20, 0, 430, 410)),
}
IDLE, WALK = 4, 8


def hard(img: Image.Image, cut: int = 120) -> Image.Image:
    img.putalpha(img.getchannel("A").point(lambda v: 255 if v > cut else 0))
    return img


def tidy(img: Image.Image, least: int = 60) -> Image.Image:
    """Entfernt lose Krümel, die beim Zerlegen der Pose übrig bleiben."""
    w, h = img.size
    px = img.load()
    seen = set()
    for sy in range(h):
        for sx in range(w):
            if (sx, sy) in seen or not px[sx, sy][3]:
                continue
            seen.add((sx, sy))
            part = [(sx, sy)]
            for x, y in part:
                for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= n[0] < w and 0 <= n[1] < h and n not in seen and px[n][3]:
                        seen.add(n)
                        part.append(n)
            if len(part) < least:
                for q in part:
                    px[q] = CLEAR
    return img


def build_cast() -> dict:
    frames = {}
    for name, c in CAST.items():
        src = Image.open(SRC / "characters" / f"{name}-idle.webp").convert("RGBA").crop(c["box"])
        w, h = src.size
        pad, sole = 200, 40  # Platz für ausschwingende Stiefel
        upper = Image.new("L", src.size, 0)
        d = ImageDraw.Draw(upper)
        d.polygon([(0, 0), *c["hem"], (w, 0)], fill=255)
        for e in c["extra"]:
            d.rectangle(e, fill=255)
        body = Image.new("RGBA", src.size, CLEAR)
        body.paste(src, (0, 0), upper)
        legs = []
        top = min(y for _, y in c["hips"])
        for side in (0, 1):
            m = Image.new("L", src.size, 0)
            x0, x1 = (0, c["split"]) if side == 0 else (c["split"], w)
            ImageDraw.Draw(m).rectangle((x0, top + 60, x1, h), fill=255)
            for e in [*c["extra"], *([c["bag"]] if "bag" in c else [])]:
                ImageDraw.Draw(m).rectangle(e, fill=0)
            leg = Image.new("RGBA", src.size, CLEAR)
            leg.paste(src, (0, 0), m)
            legs.append(leg)

        scale = c["height"] / h
        cw, ch = w + 2 * pad, h + 60 + sole
        fw, fh = round(cw * scale), round(ch * scale)
        sheet = Image.new("RGBA", (fw * (IDLE + WALK), fh), CLEAR)

        def compose(index: int, angles, lifts, bob: float, close: int = 0):
            cv = Image.new("RGBA", (cw, ch), CLEAR)
            for leg, hip, a, lift, dx in zip(legs, c["hips"], angles, lifts, (close, -close)):
                # Auf der großen Fläche drehen, sonst kappt der Bildrand die Stiefel.
                wide = Image.new("RGBA", (cw, ch), CLEAR)
                wide.paste(leg, (pad + dx, 60 - round(lift)))
                cv.alpha_composite(wide.rotate(a, Image.NEAREST, center=(pad + dx + hip[0], 60 - round(lift) + hip[1])))
            cv.alpha_composite(body, (pad, 60 + round(bob)))
            sheet.paste(tidy(hard(cv.resize((fw, fh), Image.BOX))), (index * fw, 0))

        px = 1 / scale
        for i in range(IDLE):
            compose(i, (0, 0), (0, 0), [0, 0, px, px][i])
        for i in range(WALK):
            t = 2 * math.pi * i / WALK
            swing = c["swing"]
            angles = (swing * math.sin(t), -swing * math.sin(t))
            lifts = (max(0, math.cos(t)) * 46, max(0, -math.cos(t)) * 46)
            compose(IDLE + i, angles, lifts, -px * 2 * abs(math.cos(t)) + px, c["close"])
        sheet.save(OUT / "cast" / f"{name}.png", optimize=True)

        hx = c["head"]
        side = max(hx[2] - hx[0], hx[3] - hx[1])
        head = Image.new("RGBA", (side, side), CLEAR)
        head.paste(src.crop((hx[0], hx[1], hx[0] + side, hx[1] + side)), (0, 0))
        hard(head.resize((104, 104), Image.BOX)).save(OUT / "cast" / f"{name}-kopf.png", optimize=True)
        frames[name] = dict(
            frameWidth=fw, frameHeight=fh, height=c["height"],
            # Fußpunkt: Mitte der Figur, Unterkante der stehenden Stiefel.
            anchor=[round((pad + w / 2) / cw, 4), round((60 + h) / ch, 4)],
            idle=list(range(IDLE)), walk=list(range(IDLE, IDLE + WALK)), placeholder="walk",
        )
    return frames


def cut(src: Image.Image, poly, box) -> Image.Image:
    m = Image.new("L", src.size, 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    o = Image.new("RGBA", src.size, CLEAR)
    o.paste(src, (0, 0), m)
    return o.crop(box)


def grid(rows: list[str], colors: dict[str, str], cell: int) -> Image.Image:
    w = max(map(len, rows))
    im = Image.new("RGBA", (w, len(rows)), CLEAR)
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch in colors:
                v = colors[ch]
                im.putpixel((x, y), tuple(int(v[i:i + 2], 16) for i in (1, 3, 5)) + (255,))
    return im.resize((w * cell, len(rows) * cell), Image.NEAREST)


KATER = [
    "..........oo..........................",
    ".........obbo.....oo..................",
    ".........obBbo...obbo.................",
    "........obbBBboooobBbo................",
    "........obbbbbbbbbbbbo......oooooo....",
    ".......obbbbbbbbbbbbbbo..ooobbbbbbooo.",
    ".......obbdbbbbbbdbbbboooBBbbbbbbbbbbo",
    ".......obbbddbbbddbbbbobBBbbdbbbbdbbbb",
    ".......ollbbbbpbbbbbllbBBbbbdbbbbdbbbb",
    "........olllbbmbbblllobbbbbbdbbbbbdbbb",
    ".........olllllllllloobbbbbbbdbbbbbdbb",
    "..........ooollllooobbbbbbbbbdbbbbbbbb",
    ".........obbbboobbbbbbbbbbbbbbbbbbbbbb",
    "........obbbbbbbbbbbbbbbbbbbbbbbbbbbbo",
    "........olllbbbbolllbbbbbdddddbbbbbbo.",
    ".........ooooooooooooooooooooooooooo..",
]
DUTT = [
    "...........hhhhh..............",
    ".........hhHHHHhhh......yy....",
    "........hHHhhhHHHhh...yyo.....",
    "........hHhhHHhhHhh.yyo.......",
    "........hhHHhhHHhhyyo.........",
    "........dhhHHHHhyyoo..........",
    ".........ddhhhyyodd...........",
    "......hhhhddyyodddhhhh........",
    "....hhHHHHhpoddhhHHHHhhh......",
    "...hHHhhhhHHHHHHHHhhhhHHh.....",
    "..hHhhhHHHHHHHHHHHHHHhhhHh....",
    "..hhhHHHhhhhhhhhhhhhHHHhhh....",
    ".dhhHHhhdddddddddddhhHHhhd....",
    ".dhhhhdfffffffffffffdhhhhd....",
    ".dhhhdffFFFFFFFFFFfffdhhhd....",
    ".dhhdffFFFFFFFFFFFFfffdhhd....",
    ".dhhdfddddfFFFFFddddffdhhd....",
    ".dhdggggggggfFFggggggggdhd....",
    ".dhdgLLwwLLgggggLLwwLLgdhd....",
    ".dhdgLwkkwLgfFfgLwkkwLgdhd....",
    ".dhdgLwkkwLgfFfgLwkkwLgdhd....",
    ".ddfggLLLLggfFFggLLLLggfdd....",
    "...dfggggggfFFFfggggggfd......",
]


def silhouette() -> Image.Image:
    """Schenk im Gegenlicht: Dienstmütze, Schnurrbart, Schultern."""
    w, h = 30, 46
    im = Image.new("RGBA", (w, h), CLEAR)
    d = ImageDraw.Draw(im)
    k = (24, 16, 15, 255)
    d.polygon([(5, 5), (9, 1), (20, 1), (25, 5), (22, 8), (8, 8)], fill=k)
    d.rectangle((8, 7, 21, 10), fill=k)
    d.rectangle((6, 10, 24, 11), fill=k)
    d.rounded_rectangle((8, 9, 21, 24), 4, fill=k)
    d.rectangle((7, 14, 7, 17), fill=k)
    d.rectangle((22, 14, 22, 17), fill=k)
    d.polygon([(8, 18), (21, 18), (23, 20), (22, 21), (7, 21), (6, 20)], fill=k)
    d.rectangle((11, 22, 18, 28), fill=k)
    d.polygon([(11, 26), (18, 26), (26, 30), (29, 35), (29, 45), (0, 45), (0, 35), (3, 30)], fill=k)
    rim = im.copy()
    for y in range(h):
        for x in range(w):
            if im.getpixel((x, y))[3] and (x + 1 >= w or not im.getpixel((x + 1, y))[3]):
                rim.putpixel((x, y), (190, 112, 44, 255))
    for x, y in ((13, 6), (14, 6), (15, 6), (14, 7)):
        rim.putpixel((x, y), (150, 100, 50, 255))
    return rim.resize((w * 3, h * 3), Image.NEAREST)


def paper(w, h, lines, stamp=None, torn=False, tint=(226, 214, 184)):
    im = Image.new("RGBA", (w, h), CLEAR)
    d = ImageDraw.Draw(im)
    d.rectangle((1, 1, w - 2, h - 2), fill=(*tint, 255), outline=(58, 46, 36, 255))
    for y, x0, x1 in lines:
        d.line((x0, y, x1, y), fill=(110, 94, 76, 255))
    if stamp:
        d.ellipse(stamp, outline=(140, 40, 44, 255))
        d.ellipse((stamp[0] + 2, stamp[1] + 2, stamp[2] - 2, stamp[3] - 2), outline=(140, 40, 44, 255))
    if torn:
        for x in range(1, w - 1, 3):
            im.putpixel((x, h - 2), CLEAR)
    return im


def build_props() -> None:
    p = OUT / "props"
    concept = Image.open(SRC / "concepts" / "hafenplatz-konzept.webp").convert("RGBA")
    poly = [(215 + x / 4, 545 + y / 4) for x, y in
            [(76, 92), (222, 90), (224, 68), (255, 54), (310, 58), (320, 74), (394, 72), (398, 90), (549, 94), (552, 326), (420, 346), (255, 354), (76, 326)]]
    parcel = cut(concept, poly, (232, 557, 355, 635))
    parcel.save(p / "paket.png", optimize=True)

    grid(KATER, dict(o="#1c1412", b="#c98a43", B="#e0a65c", d="#94582c", l="#f0dcb8", p="#d98a86", m="#7a4030"), 3).save(p / "kater.png", optimize=True)
    grid(DUTT, dict(h="#8f8b8d", H="#b9b5b4", d="#4a4346", y="#e4a04c", o="#7a4a1e", p="#d98a86", f="#c98f72", F="#e2ab8c",
                    g="#3a2a22", L="#cfe0dc", w="#f4f1ea", k="#241a18"), 3).save(p / "dutt.png", optimize=True)
    silhouette().save(p / "schenk.png", optimize=True)
    note = paper(16, 20, [(5, 4, 11), (8, 3, 12), (11, 4, 9)])
    note.resize((32, 40), Image.NEAREST).rotate(4, Image.NEAREST, expand=True).save(p / "zettel.png", optimize=True)

    items = OUT / "items"

    def icon(im: Image.Image, name: str, size=80):
        k = min(size / im.width, size / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.NEAREST)
        o = Image.new("RGBA", (size, size), CLEAR)
        o.paste(im, ((size - im.width) // 2, (size - im.height) // 2), im)
        o.save(items / f"{name}.png", optimize=True)

    icon(parcel, "paket")
    tape = cut(concept, [(840 + x / 4, 810 + y / 4) for x, y in [(28, 92), (268, 34), (302, 34), (320, 214), (66, 296), (56, 280)]], (846, 817, 921, 886))
    icon(tape, "kassette")
    old = tape.copy()
    for y in range(old.height):
        for x in range(old.width):
            r, g, b, a = old.getpixel((x, y))
            if a and r > 110 and g < 90:
                old.putpixel((x, y), (round(g * 0.9), round(r * 0.55), round(r * 0.56), a))
    icon(old, "leerkassette")

    icon(paper(32, 38, [(8, 6, 20), (13, 6, 25), (17, 6, 25), (21, 6, 16), (30, 5, 14)], None, True), "lieferbeleg")
    icon(paper(32, 38, [(7, 6, 25), (12, 6, 25), (16, 6, 22), (20, 6, 25)], (15, 23, 28, 34), tint=(238, 230, 206)), "nachweis")
    m = paper(38, 30, [], tint=(196, 200, 176))
    d = ImageDraw.Draw(m)
    d.line([(4, 22), (12, 18), (18, 20), (24, 9), (30, 20), (34, 17)], fill=(52, 84, 88, 255), width=2)
    d.rectangle((26, 5, 28, 9), fill=(140, 40, 44, 255))
    d.line((5, 8, 14, 12), fill=(110, 94, 76, 255))
    icon(m, "adresskarte")
    s = Image.new("RGBA", (34, 34), CLEAR)
    d = ImageDraw.Draw(s)
    d.rounded_rectangle((7, 3, 26, 21), 2, fill=(52, 60, 70, 255), outline=(18, 18, 22, 255))
    d.rectangle((9, 5, 24, 8), fill=(82, 94, 106, 255))
    d.ellipse((12, 9, 21, 18), fill=(228, 160, 76, 255))
    d.ellipse((15, 8, 24, 17), fill=(52, 60, 70, 255))
    for x in (9, 15, 21):
        d.rectangle((x, 21, x + 3, 30), fill=(191, 161, 95, 255), outline=(70, 52, 28, 255))
    icon(s, "steckmodul")


def main() -> None:
    for sub in ("rooms", "cast", "props", "items"):
        (OUT / sub).mkdir(parents=True, exist_ok=True)
    for room in sorted((SRC / "rooms").glob("*.webp")):
        shutil.copyfile(room, OUT / "rooms" / room.name)
    frames = build_cast()
    (ROOT / "src" / "content" / "cast.gen.json").write_text(json.dumps(frames, indent=2) + "\n")
    build_props()
    # Originalmotive aus design/p1-polish ersetzen die gezeichneten Platzhalter.
    for folder in ("props", "items"):
        for asset in sorted((SRC / "p1-polish" / folder).glob("*")):
            shutil.copyfile(asset, OUT / folder / asset.name)
    print("public/art fertig:", sum(f.stat().st_size for f in OUT.rglob("*") if f.is_file()) // 1024, "KB")


if __name__ == "__main__":
    main()
