# Bildauftrag Kapitel 2: Der Dienstweg
Für James. Alles, was jetzt im Spiel zu sehen ist, ist **Platzhaltergrafik** aus `tools/art_k2.py`. Die Platzhalter geben Lage und Licht vor, nicht den Stil. Stil: die fünf Räume aus Kapitel 1.

**Für alle Räume:** 1672×941, WebP, 16:9, ohne Figuren, ohne lesbare Schrift, ohne Bedienelemente. Kamera gerade, leicht erhöht. Harte Pixelkanten, Cluster statt Verlauf. Nachtblau #0E1B30, Petrol #244B50, Laterne #E4A04C, Messing #BFA15F, Burgund #553534. Die Bodenkante liegt innen bei y 0,75, außen bei y 0,68. Darunter bleibt der Boden frei. Dinge dürfen anders aussehen, aber nicht wandern: Lage in Anteilen (x, y, Breite, Höhe).

## k2-rathausplatz
> Pixel art adventure game background, 1672x941, 1993 North German harbour town at night in heavy rain. A three-storey brick town hall seen straight on, with exactly five windows on each upper floor. All windows dark except one: middle upper floor, second window from the right, warm orange light with a curtain. Small gable with an illuminated clock showing twenty past twelve. Dark green double door in the centre of the ground floor, a small brass night hatch with warm light right beside it, a glass notice case further right, a standing white sign board on the left. Far right: harbour water, a white ferry with lit portholes, a lighthouse, a bronze statue of a man in a hat pointing out to sea with a seagull on his hat, one iron street lamp. Far left: an old bicycle against a wall. Wide wet cobblestone square in the lower third with long warm reflections. No people, no text, no letters. Hard pixel edges, deep navy, petrol, lantern orange, brass, burgundy brick.

| Stelle | Lage |
| --- | --- |
| **Helles Fenster, muss genau stimmen: mittlerer Oberstock, zweites von rechts** | 0,504 · 0,242 · 0,061 · 0,102 |
| Uhr, 24:20 | 0,371 · 0,016 · 0,061 · 0,115 |
| Portal | 0,348 · 0,456 · 0,108 · 0,230 |
| Nachtklappe (leer liefern, Rux ist eine Requisite) | 0,467 · 0,516 · 0,050 · 0,096 |
| Wegweiser | 0,206 · 0,481 · 0,111 · 0,159 |
| Glaskasten | 0,569 · 0,494 · 0,108 · 0,140 |
| Denkmal mit Möwe | 0,795 · 0,357 · 0,108 · 0,376 |
| Fähre | 0,865 · 0,446 · 0,129 · 0,134 |

## k2-foyer
> Pixel art adventure game background, 1672x941, night foyer of a provincial German town hall, 1993. Left to right: dark green entrance door, framed house rules on the wall, plaster bust of a gentleman with closed eyes on a pedestal, a warm wooden porter's lodge with a large open window (empty inside, a coat and a small lamp), a key board with five by four hooks and one empty hook, a wooden bench, a paternoster lift with two open shafts and moving wooden cabins, a round clock above it showing twenty past twelve, a framed floor plan, a red ticket dispenser on a stand, a wooden telephone switchboard with three rows of five brass jacks and three loose cords, a staircase closed with a red rope. Petrol green wainscot, cream plaster, checkered stone floor, three pendant lamps, hushed and slightly sleepy. No people, no text. Hard pixel edges.

| Stelle | Lage |
| --- | --- |
| Hausordnung | 0,113 · 0,328 · 0,057 · 0,140 |
| Logenfenster (Rux steht darin, Fensterbrett bei y 0,545) | 0,208 · 0,344 · 0,151 · 0,204 |
| Schlüsselbrett | 0,393 · 0,322 · 0,072 · 0,191 |
| Paternoster | 0,481 · 0,274 · 0,174 · 0,478 |
| Hausplan | 0,673 · 0,322 · 0,097 · 0,185 |
| Telefonzentrale (drei Reihen, fünf Buchsen) | 0,768 · 0,363 · 0,138 · 0,389 |
| Treppe | 0,919 · 0,293 · 0,081 · 0,465 |

## k2-zeitstelle
> Pixel art adventure game background, 1672x941, night office of a German municipal time department, 1993, just abandoned and meticulously tidy. Left to right: open paternoster shaft, five framed wall clocks (four at twenty past twelve, the last one at midnight), a petrol green safe with a round combination dial, a pinned leaflet, a mahogany desk with a glowing green desk lamp and a desk calendar, a window with burgundy curtains showing rain, ferry and lighthouse, an open door into a dark empty office, a coat stand with one empty hanger, a paler rectangle on the wallpaper where a picture used to hang, a grey teleprinter with a sheet of paper, a wastebasket, a closed brown door. Dark wood panelling, burgundy rug, warm lamp pool, deep shadows. No people, no text, no teacup. Hard pixel edges.

| Stelle | Lage |
| --- | --- |
| Uhrenwand | 0,104 · 0,143 · 0,240 · 0,147 |
| Panzerschrank | 0,109 · 0,532 · 0,097 · 0,223 |
| Merkblatt | 0,219 · 0,332 · 0,050 · 0,121 |
| Platz für die Teetasse (Requisite), Tischkante bei y 0,567 | 0,251 · 0,510 · 0,045 · 0,064 |
| Terminkalender | 0,380 · 0,497 · 0,059 · 0,073 |
| Leeres Dienstzimmer | 0,529 · 0,309 · 0,093 · 0,440 |
| Heller Fleck, vorher Bild (Schneefoto, taucht in Kapitel 4 auf) | 0,689 · 0,274 · 0,084 · 0,128 |
| Fernschreiber | 0,671 · 0,440 · 0,126 · 0,312 |
| Tür zu Abteilung IV | 0,840 · 0,281 · 0,111 · 0,472 |

## k2-abteilung4
> Pixel art adventure game background, 1672x941, sealed and dusty office of a small German navigation marks department at night, 1993. Cool blue moonlit walls, one warm desk lamp in the middle. Left to right: brown door, a list pinned to the wall, a wooden desk with an in-tray and a small lighthouse paperweight, a window with the lighthouse beam, a central desk with a glowing green lamp, two brass pneumatic tubes running down from the ceiling into a wall terminal, a desk covered with a pale sheet, a chart with three buoys, a card index cabinet with six rows of three drawers and one drawer missing, an old red and white buoy standing on the floor. Cobweb in the upper left corner. No people, no text. Hard pixel edges.

| Stelle | Lage |
| --- | --- |
| Kaffeeliste | 0,117 · 0,344 · 0,057 · 0,147 |
| Eingangskorb | 0,140 · 0,526 · 0,061 · 0,070 |
| Mittlerer Schreibtisch, frei zum Ausbreiten | 0,364 · 0,497 · 0,208 · 0,268 |
| Rohrpost, Fach für die Kapsel bei 0,615 · 0,46 | 0,583 · 0,293 · 0,070 · 0,287 |
| Karteischrank, eine Schublade fehlt | 0,786 · 0,395 · 0,118 · 0,363 |
| Boje | 0,910 · 0,440 · 0,084 · 0,319 |

## Alwin Rux, Nachtpförtner (auch in Kapitel 5)
**Verbindlich, damit er überall derselbe ist:**
- Mitte sechzig, sehr schmal, langes Gesicht, glatt rasiert. Lange Nase, kleiner Mund. Schwere, halb geschlossene Lider, blaugraue Augen.
- **Große, abstehende Ohren.** Sein wichtigstes Merkmal.
- Dunkelblaue Dienstmütze, **eine Nummer zu groß**, mit schwarzem Schirm und einem rechteckigen Messingabzeichen ohne Schrift.
- Dunkelblauer Uniformmantel, zwei Reihen kleiner Messingknöpfe, an den Schultern zu weit.
- **Cremeweißer, dick gestrickter Schal.** Sein Farbsignal. Kein anderer trägt Creme.
- Schlüsselbund in einer **weinroten Wollsocke mit zwei cremefarbenen Streifen**, damit nichts klirrt. Hängt links am Gürtel (vom Betrachter aus rechts).
- Graue Filzpantoffeln über den Schuhen, falls man die Füße sieht.
- Haltung: vorgebeugt, Schultern hoch, ein Zeigefinger oft vor den Lippen. Er flüstert immer. Nie erschrocken, nie albern.

Farben: Mantel #263054, Lichtkante #3A4874, Haut #CE9E7A, Schal #E2D6B8, Socke #963E3A, Messing #E4B45A.

> Pixel art character bust for an adventure game, transparent background, front view. Alwin Rux, night porter in his mid sixties: very thin, long clean-shaven face, long nose, small mouth, heavy half-closed eyelids, grey-blue eyes, large protruding ears. Dark navy uniform cap one size too big with black peak and a plain rectangular brass badge, dark navy double-breasted porter's coat too wide at the shoulders, thick cream knitted scarf, a bunch of keys wrapped in a burgundy woollen sock with two cream stripes at his belt. Leaning forward slightly, about to whisper. Warm lamp light from above. Hard pixel edges, no anti-aliasing, no text.

| Datei | Maß | Inhalt |
| --- | --- | --- |
| `props/k2-rux.png` | 168×180, Alpha, Unterkante gerade | Brustbild für die Loge, Unterkante Mitte bei 0,282 · 0,545 |
| `props/k2-klappe.png` | 54×42, Alpha | Nur Mützenschirm, Augen und Nasenrücken hinter der Nachtklappe |
| neu, für Kapitel 5 | wie Mara und Bodo, 1024×1536, Alpha | Ganzkörper in Ruhe, etwas kleiner als Ada |

## Requisiten und Gegenstände
| Datei | Maß | Inhalt |
| --- | --- | --- |
| `props/k2-tee.png` | 54×54 | Volle Tasse mit Untertasse und Teethermometer |
| `props/k2-siegel.png` | 102×48 | Papierstreifen mit rotem Wachssiegel über einem Türspalt |
| `props/k2-kapsel.png` | 66×33 | Messingkapsel der Rohrpost, liegend |
| `items/k2-laufzettel.png` | 81×81 | Formular mit drei leeren Kästchen |
| `items/k2-schluessel.png` | 81×81 | Messingschlüssel mit leerem Pappschild |
| `items/k2-akte.png` | 81×81 | Dicke braune Mappe mit rotem Band |
| `items/k2-fernschreiben.png` | 81×81 | Papierstreifen mit Druckzeichen |
| `items/k2-ruecktritt.png` | 81×81 | Brief mit blauer Unterschrift |
