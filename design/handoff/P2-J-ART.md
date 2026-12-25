> English update: player-facing night porter is Alwin Rux (art filename pahl.png remains). Follow docs/story/en/02-THE-WRONG-CHANNEL.md for canonical puzzle text and 41/78 storyline.

# P2-J – Vier neue Originalräume für Kapitel 2
**Sofort integrierbar:** `design/rooms/rathausfoyer.webp`, `personalamt.webp`, `registratur.webp`, `rathausinnenhof.webp`. Alle 1672×941, Original-Art im genehmigten handgesetzten Pixelstil. Keine Figuren/UI oder lösungsrelevante Beschriftung ins Bild eingebrannt. Aushänge, Belege und Karussellsektoren sind echte interaktive UI-Daten. `design/p2-props/uhr-rathaus.svg`: echte Uhr 00:20 (12h analog), sichtbarer Wechsel zum Freitag. Die leere gemalte Uhr in der Foyerplatte mit diesem SVG bei (936,269) zentrieren (82×82 Plattenpixel). 4 neue Platten + Manifest separat, keine Änderungen an Kapitel-1-Bildern.
**Konkrete Rätsel und Gesprächszeilen:** [Kapitel 2 Implementationsbrief](../../docs/story/kapitel/02-DER-FALSCHE-DIENSTWEG.md). Ziel 52 Minuten; 12 real unterscheidbare Lösungsschritte, zwei parallele Ketten. Kapitel 2 verwendet P/R-118 und H-41 (keine zufälligen Zahlencodes), Fiktion. Der Stempel NZ4 und P1-Tatsachen bleiben korrekt.
Die folgenden Koordinaten sind visuell anhand der tatsächlichen Platten bestimmt; Renderer-/Hitbox-Test steht aus. Normalisiert 0–1, rect [x,y,w,h], at als begehbarer Fußpunkt; Figurengröße wie tatsächlicher P1-Renderer, keine Änderung der Quellen. Die Figuren Pahl und Jürgens werden separat als transparente Busts gesetzt.

| Raum | Objekt | rect | at |
|---|---|---|---|
| rathausfoyer | Pahl im Schalterfenster | .077,.38,.081,.23 | .24,.85 |
| | Aushang links | .162,.445,.041,.093 | .24,.85 |
| | Uhr | .532,.235,.056,.097 | .55,.823 |
| | Fachschubladen | .278,.333,.139,.256 | .36,.81 |
| | Glocke | .166,.579,.032,.04 | .24,.85 |
| | Bank | .414,.643,.129,.105 | .48,.82 |
| | Treppe Personalamt | .633,.31,.23,.446 | .73,.83 |
| | Tür Registratur/Hof-Verbindung | .914,.353,.086,.467 | .94,.864 |
| personalamt | Jürgens hinter Schreibtisch | .48,.37,.14,.22 | .59,.84 |
| | zwei Akten/Briefe | .491,.566,.11,.053 | .55,.84 |
| | Telefon | .378,.523,.069,.074 | .437,.84 |
| | Kalender | .618,.514,.064,.083 | .65,.84 |
| | Loch-/Indexkarte | .688,.387,.076,.085 | .75,.84 |
| | Aktenschränke | .178,.30,.157,.438 | .28,.795 |
| | Notizwand | .495,.267,.109,.155 | .56,.84 |
| | linker Ausgang | .005,.145,.096,.703 | .10,.86 |
| | hintere Tür | .337,.199,.139,.394 | .42,.84 |
| registratur | Karussell | .21,.266,.202,.354 | .31,.824 |
| | Ablage links | .134,.50,.075,.105 | .17,.824 |
| | offenes Register | .589,.56,.11,.068 | .65,.847 |
| | zwei Durchschriften | .699,.568,.069,.052 | .73,.847 |
| | Stempel | .767,.528,.042,.086 | .79,.847 |
| | Schubladenwand | .431,.425,.099,.203 | .47,.845 |
| | linker Ausgang | .008,.209,.081,.649 | .09,.89 |
| | rechter Ausgang | .918,.273,.08,.54 | .95,.86 |
| rathausinnenhof | Lieferfächer | .529,.461,.097,.192 | .58,.75 |
| | Fachlegende | .81,.399,.076,.136 | .84,.754 |
| | Lieferkasten | .878,.506,.118,.254 | .93,.788 |
| | Ausgang zur Registratur/Foyer | .041,.327,.072,.406 | .12,.787 |
| | Anbau-Tür | .734,.349,.067,.351 | .77,.765 |
| | Gitter zum Kai | .304,.365,.18,.291 | .42,.742 |
| | Treppe | .116,.32,.151,.407 | .223,.79 |

**Vorschlag Walkflächen:** Foyer [[.01,.84],[.23,.81],[.42,.77],[.63,.786],[.85,.78],[.99,.84],[.99,.975],[.01,.975]]; Personalamt [[.01,.892],[.18,.79],[.35,.78],[.74,.83],[.88,.8],[.99,.86],[.99,.98],[.01,.98]]; Registratur [[.01,.885],[.13,.825],[.43,.822],[.53,.85],[.85,.85],[.96,.81],[.99,.88],[.99,.98],[.01,.98]]; Innenhof [[.01,.86],[.18,.80],[.31,.72],[.48,.70],[.64,.72],[.83,.75],[.99,.8],[.99,.98],[.01,.98]]. Feinschnitt wie bei P1. Die Protagonisten sollen vor den Möbeln stehen; Fußpunkt niemals in Schreibtisch, Regenwasserfass oder Treppe.
**Motion:** Foyer/Personalamt/Registratur wie P1 ruhige Lampen; Innenhof Regen/Wasserreflexe. Keine neue Musik/Töne. NPCs und Detailpanel folgen im nächsten kleinen Assetpaket.

## NPC Paket (fertig)
- `design/p2-props/pahl.png` (130×126, transparent): Original-Bust, Nachtportier im Foyer; Bildunterkante am Fenster (ca. x=210,y=455, Plattenpixel), nicht unten auf dem Boden. Klickfläche zunächst [.08,.32,.09,.18] und Fußziel [.24,.85]. Die Schalterglocke/der Aushang bleiben unabhängig erreichbar. Falls Fenster in der Engine leicht abweicht, Maßstab am echten Screen korrigieren.
- `design/p2-props/juergens.png` (177×170, transparent): Original-Bust, Personalamt am Stuhl hinter dem Schreibtisch; Bildunterkante x=945,y=535, Klickfläche [.51,.38,.115,.19] und [.59,.84] Fußziel. Schreibtisch-Akten davor getrennt anklickbar.
- Verlustlose transparente Quelle `rathaus-npcs.webp`, `export-npcs.py` reproduziert exakt die Runtime-PNGs. Props nach `public/art/props` kopieren. NPC-Sprechporträts können aus demselben Bust per CSS-Sprite-Crop gezeigt werden. Keine Bewegung implementiert, beide still.
