# Bildauftrag Kapitel 2: Der Dienstweg
Für James. **Schon im Spiel, danke:** `rathausfoyer`, `personalamt` (als Zeitstelle), `registratur` (als Abteilung IV) und `pahl.png` als Alwin Rux. Der `rathausinnenhof` ist nicht benutzt, weil das erste Rätsel die Vorderfassade mit genau einem hellen Fenster braucht.

**Noch Platzhalter** aus `tools/art_k2.py`: der Rathausplatz, die Einbauten unten und alle Gegenstände. Stil wie deine Räume. Ohne Schrift, harte Pixelkanten.

**Rathausplatz:** 1672×941, WebP, ohne Figuren. Lage in Anteilen (x, y, Breite, Höhe).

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

## Alwin Rux, Nachtpförtner (auch in Kapitel 5)
Verbindlich ist `design/p2-props/pahl.png`. Damit er überall derselbe ist:
- Mitte fünfzig, schmal, langes Gesicht, glatt rasiert. Zerzaustes dunkelbraunes Haar, hohe Stirn.
- **Sehr lange Nase, kleine runde Brille weit unten darauf.** Müde Augen, eine Braue hochgezogen.
- **Dunkelgrüne Weste** mit Messingknöpfen über cremeweißem Hemd mit hochgekrempelten Ärmeln, offener Kragen.
- **Schlüsselbund in der linken Westentasche**, damit nichts klirrt. Zwei goldene Schlüssel schauen heraus.
- Er stützt sich vorgebeugt auf und flüstert immer. Nie erschrocken, nie albern.

Für Kapitel 5 fehlt eine Ganzkörperpose:
> Pixel art adventure game character, full body, transparent background, standing, three-quarter view. Same man as the reference bust pahl.png: Alwin Rux, night porter in his mid fifties, narrow long clean-shaven face, tousled dark brown hair with high forehead, very long nose with small round glasses low on it, tired eyes, one raised eyebrow. Dark green waistcoat with brass buttons, cream shirt with rolled-up sleeves and open collar, golden keys sticking out of his left waistcoat pocket, dark brown trousers, grey felt slippers. Slightly stooped, one finger near his lips as if whispering. Warm lantern rim light. Hard pixel edges, no text.

Maß wie Mara, Bodo und Ada: 1024×1536, Alpha, etwas kleiner als Ada.

## Einbauten (PNG mit Alpha, Unterkante Mitte in Plattenpixeln)
| Datei | Maß | Steht bei | Inhalt |
| --- | --- | --- | --- |
| `props/k2-zentrale.png` | 228×360 | Foyer 800, 703 | Hölzerne Telefonzentrale, drei Reihen mit fünf Messingbuchsen, drei lose Kabel (rot, creme, petrol) |
| `props/k2-hausplan.png` | 97×104 | Foyer 1493, 497 | Gerahmter Grundriss ohne Schrift |
| `props/k2-uhr.png` | 82×82 | Foyer 936, 310 | Zifferblatt, 24:20 Uhr |
| `props/k2-tresor.png` | 194×245 | Zeitstelle 1498, 780 | Petrolgrüner Panzerschrank mit Drehknopf |
| `props/k2-telex.png` | 147×124 | Zeitstelle 1180, 460 | Grauer Fernschreiber mit Papier, verdeckt den Kurbelapparat |
| `props/k2-siegel.png` | 102×48 | Zeitstelle 140, 470 | Papierstreifen mit rotem Wachssiegel über dem Türspalt |
| `props/k2-rohrpost.png` | 108×309 | Abteilung IV 806, 560 | Zwei Messingrohre von oben, Wandkasten mit offenem Fach |
| `props/k2-kapsel.png` | 66×33 | Abteilung IV 806, 483 | Messingkapsel, liegt im Fach |
| `props/k2-klappe.png` | 53×42 | Rathausplatz 822, 546 | Augen und Brille von Rux hinter der Nachtklappe |

## Gegenstände, je 81×81 mit Alpha
`items/k2-laufzettel` Formular mit drei leeren Kästchen · `items/k2-schluessel` Messingschlüssel mit leerem Pappschild · `items/k2-akte` dicke braune Mappe mit rotem Band · `items/k2-fernschreiben` Papierstreifen mit Druckzeichen · `items/k2-ruecktritt` Brief mit blauer Unterschrift
