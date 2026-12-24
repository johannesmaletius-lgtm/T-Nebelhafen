# K3-ART: Bildauftrag für Kapitel 3 „Einundvierzig Passagiere“

Für James. Alle Bilder in `public/art/**/k3-*` sind **gerechnete Platzhalter** aus `tools/art_k3.py`. Die neuen Bilder dürfen schöner und reicher sein, aber die wichtigen Stellen müssen dort bleiben, wo sie sind. Dann passt der Code ohne Änderung.

**Maße Räume:** 1672×941, WebP, gleicher Dateiname. **Nicht im Bild:** Figuren, lesbare Schrift, Logos, Oberfläche. Lage unten in Prozent der Bildbreite und Bildhöhe (links, oben, rechts, unten).

## Gemeinsamer Vorspann für jeden Raumprompt
> Handgesetztes Pixel-Art-Adventure-Hintergrundbild, 16:9, harte Pixelkanten, keine Weichzeichnung, passend zum bestehenden Hafenplatz von „Nebelhafen“. Norddeutscher Hafen 1993, Regennacht. Kamera frontal mit leichter Dreiviertelsicht, unteres Viertel freie begehbare Bodenfläche. Palette: Nachtblau #0E1B30, Petrol #244B50, Laternenorange #E4A04C, Messing #BFA15F, Burgund #553534, Schiefergrau. Warmes Lampenlicht gegen kaltes Nachtblau. Keine Menschen, keine Schrift, keine Buchstaben, keine Ziffern, kein Logo.

## 1. `rooms/k3-anleger.webp`
> [Vorspann] Nasser Kopfsteinkai bei Nacht. Rechts liegt groß und nah eine weiße Fähre der 1960er mit ziegelroter Scheuerleiste und blauem Unterwasserschiff, Rostnasen, alle Fenster warm erleuchtet, niemand an Deck. Aus einer hellen Tür in der Bordwand führt eine Holzgangway mit weißem Geländer nach links unten auf den Kai. Links ein offenes Wartehäuschen aus Holz mit drei beleuchteten Aushangtafeln nebeneinander, darüber eine dunkle leere Fallblattanzeige, darunter eine Bank. Daneben ein Mast mit zwei Lautsprechertrichtern und einem petrolfarbenen Tastenkasten in Brusthöhe. Zwischen Mast und Gangway ein Dalben aus dicken Holzpfählen mit einer frischen, waagerechten weiß-roten Farbspur, deutlich höher als die Scheuerleiste des Schiffs. Ganz links ein Hafenkran, sein Ausleger ragt über das Bild, daran hängt ein gelber Rahmen mit acht Haken. Der Schatten des Auslegers fällt schräg über Bordwand und Kai. Zwei Poller mit straffen Leinen.

| Stelle | Lage % |
| --- | --- |
| Gangway und helle Tür | 48, 38, 63, 74 |
| Fahrplan, Hafenordnung, Tariftafel | 11,5 / 18 / 24,5 bis 17,5 / 24 / 30,5, Höhe 41 bis 58 |
| Fallblattanzeige, leer und dunkel | 16, 34, 27, 39,5. Der Code zeichnet 25:10 hinein |
| Ansagekasten | 34, 46, 40, 58 |
| Dalben, Farbspur bei Höhe 46 | 42, 34, 46,5, 71 |
| Kranrahmen mit acht Haken | 35,5, 13, 44, 23,5 |
| Umriss im Brückenfenster (Mütze, Schultern) | 80, 10, 85, 16,5 |
| Boden begehbar | ab Höhe 75 |

## 2. `rooms/k3-salon.webp`
> [Vorspann] Speisesalon einer alten Fähre, innen, warmes Licht, Wandvertäfelung aus rötlichem Holz, vier grüne Hängelampen, burgundroter Teppichstreifen auf Dielen. In der Mitte eine lange, makellos weiß gedeckte Tafel mit burgundroten Stühlen: 41 identische Gedecke, 20 vorn, 20 hinten, eines allein am Kopfende. Teller unbenutzt, Servietten alle im selben Winkel. Kein Mantel, kein Koffer, kein Krümel. Die Ordnung soll leicht unheimlich wirken. Links Außentür mit Regenfenster und ein Illustriertenständer (oben Mitte eine Lücke). An der Rückwand kleine Fenster mit Vorhängen und eine große gerahmte Seekarte. Rechts der Mitte ein Pult mit mechanischer Registrierkasse, daneben eine freie Stelle, dahinter Suppenterrine und Tellerstapel. Rechts ein grauer Schaltkasten mit rotem Hebel und Papierschreiber, eine steile Treppe nach oben mit Messinggeländer, ganz rechts eine Stahltür mit Handrad.

| Stelle | Lage % |
| --- | --- |
| Außentür | 1,5, 17, 9, 69 |
| Illustriertenständer | 11, 49, 17,5, 68 |
| Tafel | 19, 46, 58, 68 |
| Seekarte | 39,5, 12, 59,5, 38 |
| Registrierkasse, daneben Platz für das Klemmbrett (eigene Ebene) | 60,5, 41, 68, 50,5 und 68, 45, 72, 50,5 |
| Schaltkasten | 73, 22, 80, 43 |
| Treppe | 82,5, 9, 91, 68 |
| Stahltür, Handrad bei 96, 45 | 92, 22, 100, 69 |
| Boden begehbar | ab Höhe 72 |

## 3. `rooms/k3-bruecke.webp`
> [Vorspann] Kommandobrücke einer kleinen Fähre, innen. Über die ganze Breite eine Fensterreihe mit Regen, dahinter der nächtliche Hafen, ein kleiner Leuchtturm und der dunkle Umriss eines Krans. Davor ein langes Pult aus Holz mit petrolfarbener Platte. Von links: Niedergang mit Messinggeländer, grün leuchtendes Echolot mit drei Drehknöpfen, Maschinentelegraf aus Messing, großes hölzernes Steuerrad, freier Platz für eine große Figur, Funkgerät mit warm leuchtender Skala, rote Geranie im Tontopf mit Seil festgebunden, rote Kaffeekanne. Ganz rechts ein Kartentisch mit grüner Lampe, aufgeschlagenem blauem Logbuch und leerer Karte. Bewohnt, gemütlich, seefest.

| Stelle | Lage % |
| --- | --- |
| Niedergang | 1,5, 31, 9,5, 70 |
| Echolot | 14, 28,5, 25, 45,5 |
| Steuerrad | 40,5, 31, 49, 62 |
| Freier Platz für Boysen, Füße bei Höhe 72 | 49, 32, 60, 72 |
| Funkgerät | 62, 30,5, 72, 45 |
| Logbuch | 80,5, 49, 87, 55 |
| Kartentisch | 80, 48, 99,5, 71 |
| Boden begehbar | ab Höhe 73 |

## 4. `rooms/k3-laderaum.webp`
> [Vorspann] Leerer Laderaum einer Fähre, innen, hoch und hallend. Genietete Stahlspanten mit Rost, zwei Käfiglampen, oben in der Mitte eine Ladeluke mit gelb-schwarzer Kante und Nachthimmel, darunter hängt ein gelber Kranrahmen mit acht Haken. Der Boden ist nass. Darauf zeichnen sich 41 rechteckige Abdrücke von Kisten ab, in ordentlichem Raster, dunkler als der Boden mit hellem Rand. Von einem einzelnen Abdruck in der fünften Reihe führt eine schmale Karrenspur weg. Links eine Leiter, Ketten, eine Plane und eine rostrote Handpumpe, rechts der Mitte eine rote Sackkarre, daneben freier Platz für eine große Figur, rechts ein Pult mit grüner Lampe, Schreibblock und angebundenem Bleistift. Rätselhaft, aber nicht bedrohlich. Kein Eis, kein Frost.

**Raster der Abdrücke** (sechs Reihen von hinten nach vorn, `#` ist ein Abdruck, `K` der mit der Karrenspur, `.` ist frei). Es muss mit der Rätselansicht übereinstimmen:
```
########
########
.######.
.######.
####K##.
####.##.
```

| Stelle | Lage % |
| --- | --- |
| Leiter | 2, 13, 11,5, 66 |
| Abdrücke | 25, 66, 79, 97 |
| Kranrahmen | 43, 11,5, 58,5, 19 |
| Freier Platz für Boysen, Füße bei Höhe 70 | 62, 29, 76, 70 |
| Schreibblock | 79,5, 44,5, 88,5, 50 |
| Boden begehbar | ab Höhe 71 |

## 5. Kapitänin Swantje Boysen: verbindlich für Kapitel 3 und 5
Laut, herzlich, wetterfest. Der Gegenpol zum stillen Schiff. Sie soll schon als Umriss erkennbar sein: breit, Mütze, Zopf, Hand in der Hüfte.

| Merkmal | Genau so |
| --- | --- |
| Alter, Statur | Ende fünfzig, groß und breit, fast einen Kopf größer als Bodo, etwas größer als Mara. Steht breitbeinig |
| Gesicht | Wettergerötete Wangen, blaue Augen, kräftige Nase, offenes Lachen mit sichtbaren Zähnen. Kein Make-up, kein Bart |
| Haar | Graublond, **ein dicker Zopf über der rechten Schulter** (im Bild links), bis zur Taille, unten ein dunkelrotes Band |
| Mütze | Weiße Kapitänsmütze, etwas zerknautscht, dunkelblaues Band #202C40, runder Messingknopf ohne Zeichen, schwarzer Schirm |
| Oberteil | Dicker Rollkragenpullover, Creme #E2D6BA, grober Zopfstrick, Bündchen |
| Hose | **Ölzeug-Latzhose, Ziegelrot #B44830**, breite Träger, Messingschnallen, eine Brusttasche. Das ist ihre Signalfarbe |
| Schuhe | Dunkle Gummistiefel #2E3C46 |
| Kleinkram | Kleiner goldener Ohrring, Emaillebecher in Petrol #3A6670 mit dampfendem Kaffee |
| Nicht | Kein Mantel, keine Orden, kein Anker, keine Pfeife, keine Seeräuberanleihen |

> Einzelne Figur, Pixel Art im selben Stil und derselben Pixelgröße wie Mara, Bodo und Ada aus „Nebelhafen“, dunkle Außenlinie, Licht von links, ganzer Körper, Dreiviertelansicht nach rechts, transparenter Hintergrund. Swantje Boysen, Fährkapitänin, Ende fünfzig, groß und breit gebaut, wettergerötete Wangen, blaue Augen, breites offenes Lachen. Graublonder dicker Zopf über ihrer rechten Schulter bis zur Taille mit dunkelrotem Band. Zerknautschte weiße Kapitänsmütze mit dunkelblauem Band und schlichtem Messingknopf. Cremefarbener grober Rollkragenpullover, ziegelrote Ölzeug-Latzhose mit Messingschnallen, dunkle Gummistiefel, kleiner goldener Ohrring.

**Zwei Posen:** `props/k3-boysen.png` rechte Hand in der Hüfte, links ein petrolfarbener Kaffeebecher. `props/k3-boysen-gruss.png` rechte Hand in der Hüfte, linke Hand hoch zum Gruß. Je **156×246**, transparent, Füße an der Unterkante, waagerecht mittig. Der Code zeigt sie 1,5-fach.
**Wünschenswert:** je zwei Bilder für Atmen und Sprechen, dazu ein Porträt 104×104 für Kapitel 5.

## 6. Kleine Bilder
| Datei | Maß | Inhalt |
| --- | --- | --- |
| `props/k3-moewe.png` | 66×60 | Die Möwe vom Hafenplatz, sitzt auf dem rechten Poller |
| `props/k3-klemmbrett.png` | 66×51 | Klemmbrett auf dem Pult, verschwindet beim Nehmen |
| `props/k3-kalender.png` | 39×45 | Blaues Heft im Illustriertenständer, Lage 13,5, 50, 16, 55 |
| `items/k3-tidenkalender.png` | 81×81 | Schmales blaues Heft mit Wellenlinie und Mond, ohne Schrift |
| `items/k3-liste.png` | 81×81 | Klemmbrett mit Namensliste, Zeilen nur angedeutet |
| `items/k3-echostreifen.png` | 81×81 | Papierstreifen, grüne Linie mit Stufen nach oben |
| `items/k3-lukenstreifen.png` | 81×81 | Papierstreifen, rote Linie mit zwei eckigen Hügeln |

Paket, Wartungsnachweis und Kassette kommen aus Kapitel 1.
