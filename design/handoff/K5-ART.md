# K5 – Bildauftrag an James: Morgen findet statt
Alle Bilder mit `k5-` im Namen sind **Platzhalter** aus `tools/art_k5.py`: Montagen aus den Platten von Kapitel 1 und gezeichnete Formen. Das Spiel läuft damit vollständig. Fertige Bilder einfach unter demselben Namen ablegen.

**Achtung:** `tools/art_k5.py` überschreibt sie wieder. Nach dem Austausch die betreffende Zeile dort entfernen.

## Gemeinsamer Zusatz für jeden Raumprompt
> Detailed hand-crafted pixel art background for a 2D point-and-click adventure, hard pixel clusters, no soft photo look, no blur. German North Sea harbour town, 1993. Palette: night blue #0E1B30, cold petrol #244B50, warm lantern orange #E4A04C, brass #BFA15F, burgundy brick #553534, slate grey. Slightly raised side view, straight horizon, empty walkable floor in the lower 18 percent. No people, no readable text, no UI, no rain. 1672×941.

## Räume (`public/art/rooms/`, 1672×941, WebP)
Lage in Prozent von links und oben. Diese Stellen sind anklickbar und müssen bleiben.

### `k5-hafenplatz`
> The same harbour square as in the approved plate "hafenplatz", identical camera and layout, one hour before sunrise. The rain has just stopped, cobbles still wet with warm lamp reflections. Clear sky from deep blue to a thin copper line on the horizon behind the lighthouse hill. The round station clock shows ten past five. Lamps still on.

Aufbau wie `hafenplatz`. Uhr 33–43 / 3–21. Bank 2–27 / 55–80, links bleibt ein Sitzplatz frei. Fischstand 77–90 / 25–56, die Verkäuferin steht hinter der Auslage bei 84 / 50.

### `k5-schluss`
> The same harbour square, identical camera, Friday morning, eight o'clock in November. Low golden sun beside the lighthouse hill, pale blue-green sky, long soft light on damp cobbles, windows only faintly lit, calm sea with bright reflections. The clock shows eight. Quiet, clean, hopeful. This is the final image of the whole game.

Zweimal gebraucht: `rooms/k5-schluss.webp` für das Schlussbild (etwas heller, weil Raster und Schatten darüberliegen) und `props/k5-morgen.png`, 1672×941, für den Hafenplatz nach dem Ende.

### `k5-fundbuero`
> The approved plate "fundbuero", identical, but dry windows with the first light of dawn and an empty office chair just visible behind the counter.

Aufbau wie `fundbuero`.

### `k5-ratssaal`
> Council chamber of a small harbour town, night before a hearing. Dark wood panelling below, plain warm plaster above, two tall arched windows left and right with the harbour before dawn. A long cherrywood council table across the middle with a brass anchor plate, empty table top. Above it a large brass wall clock at ten past five with an empty dark date box beneath, a cork notice board to its left, a small coat of arms with an anchor to its right. Green front door on the far left, iron spiral staircase up to the clock loft in a stone alcove on the far right.

Tür 1–10 / 24–84. Fenster 13–35 und 60–83 / 10–55. Aushang 36–44 / 23–42. Uhr mit Mittelpunkt 50 / 24,7, Radius 4 % der Breite. **Datumsfach leer lassen**, 46–54 / 35–41, die Blätter DO 11 und FR 12 liegen darüber. Tisch 25–75 / 60–80, Oberkante bei 60. Treppe 81–99 / 3–79.

Dazu `props/k5-fenster-tag.png`, 370×426: dasselbe Fenster bei hellem Morgen, deckungsgleich mit beiden Fenstern.

### `k5-uhrenboden`
> Clock loft inside a town hall tower. A huge translucent clock dial seen from behind fills the upper middle, mirrored hands, faint dawn light through the milk glass. In front of it an iron frame with a large brass gear and a small one, hanging brass weights to the right. On the right a wooden split-flap weekday display with seven slots, the fifth slot empty with two bare hooks, above it a bronze bell with hammer. Workbench with sorted gears at the far right, small stone doorway on the far left. Old brick, dusty wide floorboards.

Tür 1–10 / 29–85. Tafel 16–23 / 50–60. Uhrwerk 25–52 / 49–81. Fallblätter 68–89 / 42–56, **fünftes Fach leer** bei 81 / 53 (darüber liegt `k5-blech`). Glocke 77–88 / 10–40. Typenschild 90–96 / 29–35. Werkbank 87–100 / 57–81.

### `k5-laterne`
> Lantern room at the top of a lighthouse just before sunrise. A tall glowing Fresnel lens on a dark green cast-iron pedestal left of centre, diagonal glazing bars all around. Behind the glass the sleeping town with its town hall tower on the left, the sea and a copper horizon on the right. On the right a wooden desk with an old valve radio transmitter and a small green control box with three levers in amber, red and green. A floor hatch with a brass handrail on the far left. Wet dark floor tiles.

Luke 1–15 / 66–91. Platz für Schenk bei 25 / 85. Linse 36–58 / 7–65. Schild am Sockel 44–50 / 68–75. Sender 65–77 / 53–64, Schild darüber 66–70 / 47–52. Pult 79–94 / 54–64.

## Figuren (`public/art/props/`, transparentes PNG, harte Kanten)
Stil und Pixelgröße wie Mara, Bodo und Ada. Gezeichnet auf etwa 200 Pixel Körperhöhe, Unterkante ist der Standpunkt.

| Datei | Haltung | Prompt |
| --- | --- | --- |
| `k5-tidemann` | bis zur Hüfte, steht hinter dem Tresen | > Tall upright woman around sixty, first time ever standing: grey hair in a high bun with a yellow pencil through it, round glasses, burgundy cardigan, white collar, small brass brooch. One hand offers her chair to someone. Dry, composed, secretly pleased. |
| `k5-tidemann-saal` | ganz, stehend | > Same woman, full figure, dark grey skirt, sensible shoes, holding a sheet of pink paper in front of her. |
| `k5-sommer-bank` | ganz, sitzend, Blick nach rechts | > State auditor, friendly woman around forty-five, auburn bob, dark glasses, brick-red coat, mustard scarf, sitting very straight on a bench with a clipboard and pen, wide awake at five in the morning. |
| `k5-sommer` | bis zur Taille | > Same woman, seated behind a table, writing. |
| `k5-quast` | bis zur Taille, sitzend | > Head of the harbour office, man around forty-five who looks older, thinning sandy hair, dark circles under the eyes, light blue tie, grey waistcoat, dark jacket, hands folded. Tired, polite, not a villain. Must match k4-quast. |
| `k5-rux` | ganz, stehend | > Night porter, thin man around fifty, navy uniform coat, peaked cap with brass badge, large ears, cream scarf, big ring of keys held perfectly still, one finger raised to his lips. Must match k2-rux. |
| `k5-boysen` | ganz, stehend | > Ferry captain, broad cheerful woman around fifty, white cap, long blonde braid, cream cable-knit sweater, rust-red dungarees, rubber boots, waving one arm high. Must match k3-boysen. |
| `k5-matthes` | Brustbild hinter der Auslage | > Fishmonger, brisk woman around fifty, grey bob, pencil behind her ear, navy shirt, white apron, pink rubber gloves, holding up a herring, calculating. Must match k4-matthes. |
| `k5-schenk` | ganz, stehend | > Harbour guard, stoic man around sixty, long navy coat with brass buttons, peaked cap, big brown moustache, red thermos flask. |

Rux, Boysen, Matthes und Quast kommen auch in Kapitel 2 bis 4 vor. Die Platzhalter hier sind denen aus `k2-rux`, `k3-boysen`, `k4-matthes` und `k4-quast` nachgezeichnet. **Je Figur sollte es am Ende nur ein Aussehen geben.** Tidemann und Schenk orientieren sich an den Brustbildern auf `james/p1-art`.

## Gegenstände (`public/art/items/`, 80×80, transparent)
`k5-stempel`, `k5-vordruck`, `k5-weiss`, `k5-gelb`, `k5-rosa`, `k5-widerspruch`, `k5-durchschlaege`, `k5-freitag`, `k5-taste`. Weiß, Gelb und Rosa müssen sich auch ohne Farbe unterscheiden lassen, etwa durch die Ecke.
