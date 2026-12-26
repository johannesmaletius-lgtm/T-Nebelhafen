# Nebelhafen – Morgen fällt aus
Arbeitstitel: **T-Nebelhafen**. Ein eigenständiges, schwarzhumoriges Point-and-Click-Adventure, angesiedelt 1993 in einer fiktiven norddeutschen Küstenstadt.

> Morgen fällt aus. Steht so im Formular.

Das Rathaus hat den morgigen Tag gestrichen. Eine Nachtschicht-Kurierin, ein ehemaliger Verwaltungsangestellter und eine Radiotechnikerin untersuchen eine leere Fähre, ein fehlgeleitetes Paket und ein unmögliches Funksignal. Eine Geschichte mit echten Motiven und erklärbaren Zusammenhängen, nicht bloß eine Folge rätselhafter Räume.

![Erster freigegebener Stilentwurf](design/concepts/hafenplatz-konzept.webp)

## Start hier
- [Recherche und Spielanalyse](docs/recherche.md): Thimbleweed Park, Technik, Lob und Kritik, Lizenzprüfung.
- [Spielvertrag und Art Direction](docs/spielvertrag.md): eigene Welt, Figuren, Bedienung und Rätseldesign.
- [Kanonische Geschichte über zehn Kapitel](docs/story/en/TEN-CHAPTERS.md): Auflösung, Zeitleiste, Figuren, Übergaben.
- [Ein Kapitel bauen](docs/zusammenarbeit/KAPITEL.md): Dateien, Umfang, Tests.
- [Erstes Kapitel – spielbarer Vertical Slice](docs/vertical-slice.md): Räume, Abhängigkeiten, konkrete Hinweise und Dialoge.
- [Zusammenarbeit James ↔ Claude](docs/zusammenarbeit/LEITFADEN.md): Zuständigkeiten, Aufgaben, Abnahmekriterien.
- [Aktueller Stand](docs/zusammenarbeit/STATUS.md).

## Spielen und testen
Braucht Node.js ab Version 22.12.

```
npm ci
npm run dev      # Spiel starten, Adresse steht im Terminal
npm test         # Regeln, Rätselgraph, Spielstände
npm run build    # fertiger Stand in dist/, läuft in jedem Unterordner
npm run e2e      # Browserläufe am fertigen Stand (nur ein Kapitel: npm run e2e -- k1), einmalig vorher: npx playwright install chromium
```

Gespielt wird mit Maus oder Trackpad, alles geht auch mit der Tastatur. Rechtsklick sieht sich etwas an, Doppelklick auf einen Ausgang geht sofort, Esc überspringt.

## Status
Alle zehn englischen Kapitel sind in der [öffentlichen Spielvorschau](https://johannesmaletius-lgtm.github.io/T-Nebelhafen/) spielbar. Die Standard- und Relaxed-Pfade werden automatisiert getestet. Menschliche Blindtests für Spieldauer, Schwierigkeit und echte Geräte bleiben Voraussetzung für einen endgültigen Release.

Alle Figuren, Szenen, Texte und Rätsel sind eigenständig. Externe Projekte ausschließlich unter ihrer jeweiligen Lizenz verwenden; keine Originaldateien, Spielskripte oder Grafiken aus kommerziellen Adventures importieren.

Verwendete Bausteine und ihre Lizenzen: [public/lizenzen.txt](public/lizenzen.txt).
