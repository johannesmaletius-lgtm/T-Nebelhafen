# Bildauftrag Kapitel 4: Frische Ware

Alles unter `public/art/**/k4-*` ist **Platzhalter** aus `tools/art_k4.py`: selbst gezeichnet, einzelne Stücke aus den freigegebenen Räumen von Kapitel 1. Gleicher Dateiname, gleiche Maße, dann läuft das Spiel ohne weitere Änderung. Verschieben sich Dinge, bitte die neue Lage nennen; sie steht in `src/chapters/k4/rooms.ts`.

## Gilt für jeden Raum
1672×941, WebP. Ohne Menschen, Schrift, Zahlen, Bedienleiste. Zusatz zu jedem Prompt:

> Original 2D point-and-click adventure background, hand-placed hard pixel clusters, no blur, 1672×941, three-quarter side view, eye level, no camera tilt. North German harbour town 1993, rainy night. Palette: night blue #0E1B30, cold petrol #244B50, lantern orange #E4A04C, brass #BFA15F, muted brick #553534, slate grey. Warm lamp light against cold shadow, wet reflective tiled floor. Free walkable floor across the full width from y=0.80 to the lower edge. No people, no text, no numbers, no letters, no UI.

Lage als Anteil der Platte: x, y, Breite, Höhe.

### `rooms/k4-fischhalle.webp`
> Interior of a small working fish hall at night, brick above, sea-green wall tiles below, riveted steel girders. Left: dark green wooden office door with lit window; next to it a steel ladder up through the ceiling. A wooden packing table with one bare bright bulb on a stand. Centre: a roller conveyor with three identical wooden crates, each with a small red wax seal, above it a closed double steel hatch in the ceiling. Right of it a tall brass balance scale with two pans. Right: tiled fish counter with a tray of fish on ice, small shop scale, two dried fish hanging. Far right: a heavy insulated steel cold-room door with lever handle, a trail of clear meltwater creeping out from under it.

| Stelle | Lage |
| --- | --- |
| Tür zum Kontor | 0.012, 0.23, 0.083, 0.60 |
| Leiter | 0.122, 0.05, 0.062, 0.74 |
| Packtisch, Lampe | 0.205, 0.555, 0.135, 0.235 · 0.257, 0.34, 0.036, 0.23 |
| Band mit drei Kisten | 0.362, 0.51, 0.20, 0.27 |
| Dachluke (geschlossen; offen zeichnet das Spiel in 682–894 × 100–177 px). Nicht höher legen: Bei breiten Fenstern schneidet die Kamera oben bis zu 167 px ab | 0.398, 0.09, 0.15, 0.122 |
| Waage | 0.585, 0.43, 0.105, 0.36 |
| Theke, Oberkante bei y 0.566; dahinter steht Matthes bei x 0.80 | 0.702, 0.565, 0.165, 0.225 |
| Kühlraumtür | 0.888, 0.23, 0.107, 0.60 |
| Frei bleiben muss der Boden für Kiste 17 | 0.425, 0.772, 0.086, 0.113 |

### `rooms/k4-kuehlraum.webp`
> Cold storage room lined with blue steel panels, breath-cold light, almost no warm colour. Left: insulated door from inside, a paper slip pinned beside it. Centre: a large steel rack, four shelves of seven identical frosted wooden crates with red seals; exactly one empty place in the third shelf, fourth position, with a wet rectangle and frost around it. Right: a round paper chart recorder with a red ink line, a thermometer below it, a large two-fan cooling unit high on the wall with a red rotary switch, blue plastic fish boxes with fish on ice. Icicles dripping from the ceiling girder, meltwater running to a floor drain.

Regal 0.175, 0.20, 0.435, 0.585 · Lücke bei 0.40, 0.52 · Schreiber 0.638, 0.33, 0.092, 0.20 · Thermometer 0.655, 0.56, 0.05, 0.14 · Aggregat 0.752, 0.09, 0.20, 0.23 · Zettel 0.112, 0.36, 0.045, 0.12 · Abfluss 0.56, 0.865, 0.11, 0.05. Dieses Bild ist auch das Schlussbild des Kapitels.

### `rooms/k4-kranhaus.webp`
> Cabin of an old harbour crane, green-grey sheet steel, one pendant lamp at the right. A very wide window with three panes: rainy harbour at night, the brick roof of the fish hall lower left with a roof hatch, a tall twin light mast in the middle, a white ferry and a lighthouse on a hill at the right. Below the window a steel console with three long levers with red knobs, labels worn blank, one brass-rimmed gauge. A worn red operator's seat. On the right wall a grey trip recorder with a paper strip and a card slot, further right a wall calendar with a beach picture. On the left a pictogram sign and an iron-bound hatch door.

Fenster 0.215, 0.08, 0.562, 0.43 · Pult 0.32, 0.535, 0.33, 0.25 · Schreiber 0.795, 0.36, 0.08, 0.205 · Sitz 0.67, 0.58, 0.075, 0.21 · Kalender 0.90, 0.27, 0.06, 0.16 · Schild 0.114, 0.27, 0.074, 0.198. Der Himmel bei 0.51–0.57 × 0.09–0.43 bleibt frei: Dort hängt die Kiste (`props/k4-haken.png`).

### `rooms/k4-kontor.webp`
> A painfully tidy harbour office at night. Grey-beige wallpaper, dark wainscot, one green enamel pendant lamp over the desk. Left: arched window with harbour view, radiator below. A tall shelf of identical grey-green binders, all the same width, one single gap in the top row. On the wall one framed black-and-white photo: a young man in a cap too large for him, stacks of crates, deep snow, a crane. A dark wooden desk with green leather top seen from the front, an empty high-backed chair behind it, a steaming cup with saucer, three pencils laid perfectly parallel, a 1960s typewriter. Right: a small open wooden key box with three hooks, the first one empty; a wet grey raincoat on a hanger; a green door.

Schreibtisch 0.41, 0.60, 0.342, 0.185, hintere Tischkante bei y 0.593; dahinter sitzt Quast bei x 0.571 · Foto 0.40, 0.22, 0.092, 0.16 · Kartenkasten 0.765, 0.30, 0.06, 0.18 · Regal 0.219, 0.16, 0.158, 0.62 · Tee 0.465, 0.553, 0.044, 0.05 · Schreibmaschine 0.63, 0.522, 0.079, 0.10 · Tür 0.902, 0.23, 0.088, 0.60.

## Figuren, verbindlich für Kapitel 4 und 5
Beide stehen hinter Möbeln, deshalb hier nur Brustbilder. **Kapitel 5 braucht sie ganz:** bitte gleich als stehende Ganzfigur anlegen, im Maßstab der drei Hauptfiguren.

### Hilke Matthes, Fischhändlerin, 58 (`props/k4-matthes.png`, 96×176, transparent)
| Merkmal | Festlegung |
| --- | --- |
| Statur | Klein, breite Schultern, kräftige Unterarme. Etwa Bodos Höhe, nicht rundlich |
| Haar | Kinnlanger, gerader Bob, stahlgrau. Ein Stück weiße Kreide hinter dem linken Ohr (im Bild rechts) |
| Gesicht | Wettergebräunt, rote Wangen, kräftige dunkelgraue Brauen, helle graublaue Augen, ein schiefer Mundwinkel. Keine Brille |
| Kleidung | Dunkelblaues Fischerhemd mit schmalen hellen Streifen, weiße Gummischürze bis zum Schienbein, dunkle Gummistiefel |
| Farbsignal | **Lachsrote Gummihandschuhe bis zum Ellenbogen.** Niemand sonst trägt diese Farbe |
| Immer dabei | Messingkurbel der Dachluke am Gürtel |
| Haltung | Arme verschränkt oder in Arbeit. Steht nie einfach da |

> Hilke Matthes, 58, fishmonger, compact and broad-shouldered, straight chin-length steel-grey bob, white chalk behind her ear, tanned face, strong dark-grey brows, pale blue-grey eyes, one raised corner of the mouth, navy fisherman shirt with thin cream stripes, long white rubber apron, salmon-red rubber gloves up to the elbows, dark rubber boots, brass crank on her belt, arms crossed. Unsentimental, quick, awake. Pixel art character matching Mara, Bodo and Ada, transparent background, warm rim light from upper right.

### Dr. Harm Quast, Leiter des Hafen- und Ordnungsamts, 42, wirkt älter (`props/k4-quast.png`, 96×166, transparent)
| Merkmal | Festlegung |
| --- | --- |
| Statur | Groß und schmal, größer als Mara, leicht hängende Schultern, langer Hals |
| Haar | Aschblond, streng links gescheitelt, hohe Stirn. Kein Bart |
| Gesicht | Blass, schmal. Schwere Lider, violette Schatten unter graublauen Augen. Mund gerade und höflich |
| Kleidung | Mittelgrauer Dreiteiler, dunklere Weste, weißes Hemd, schwarze Ärmelschoner |
| Farbsignal | **Eisblaue Krawatte.** Sonst keine Farbe |
| Immer dabei | Lesebrille an dünner Messingschnur auf der Brust, nie auf der Nase |
| Haltung | Aufrecht, Hände gefaltet. Außen: grauer Regenmantel |
| Nicht | Kein Grinsen, keine spitzen Züge, kein Schurkenlicht. Man soll ihm einen Stuhl anbieten wollen |

> Dr. Harm Quast, 42 but looks older, tall slim municipal officer, ash-blond hair with a strict side parting, high forehead, pale narrow face, heavy eyelids, violet shadows under grey-blue eyes, straight polite mouth, mid-grey three-piece suit, white shirt, ice-blue tie as the only colour, black sleeve protectors, reading glasses hanging on a thin brass cord, hands folded. Exhausted, courteous, never sinister. Pixel art character matching Mara, Bodo and Ada, transparent background, warm rim light from upper right.

Auf dem Schneefoto von 1978 ist er 27, mit zu großer Dienstmütze, und lacht.

## Requisiten und Gegenstände
| Datei | Maß | Inhalt |
| --- | --- | --- |
| `props/k4-kiste17.png` | 144×105 | Alte Kiste, graues Holz, Muscheln am unteren Rand, Bleiplombe statt rotem Siegel |
| `props/k4-kiste17-offen.png` | 240×141 | Dieselbe offen, klares blaues Eis bis zum Rand, darin ein Zettel, Deckel lehnt rechts |
| `props/k4-haken.png` | 108×312 | Kiste 17 klein am Kranseil, nachts im Regen |
| `props/k4-vermerk.png` | 80×54 | Papier in der Schreibmaschine |
| `items/k4-*.png` | je 80×80 | Frachtliste, Wiegeprotokoll, Blechkarte „2“, Kranstreifen, Matjesbrötchen, Quittung, Mappe mit gelben Zetteln, Eisblock mit Zettel, Stempel |

Der Stempel NZ 4 (oval, doppelter Rand) kommt in Kapitel 5 wieder vor: Holzgriff, Messingfassung, rotes Kissen.
