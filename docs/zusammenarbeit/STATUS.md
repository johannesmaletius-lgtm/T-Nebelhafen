# Status – 25.12.2026
| Paket | Zuständig | Stand |
| --- | --- | --- |
| R0: Vergleich Thimbleweed Park, Quellen, Mechanik, Retro-Qualität | James | Fertig (siehe Recherche); kein eigener Full Playthrough. |
| D0: Nebelhafen-Stil und Originalstory, Spielvertrag | James | Erster Hafenplatz-Entwurf visuell freigegeben. |
| P0-C: Engine-Spike und Entscheidung | Claude | Fertig: Phaser mit eigenem Regelkern, siehe [P0-CLAUDE](feedback/P0-CLAUDE.md). Safari und iPad offen. |
| P1-J: getrennte originale Szenen-/Figurenassets, Inventarobjekte | James | Räume, Figuren, Nebenfiguren, Inventarbilder und Uhren eingebaut. Offen: Laufbewegung. |
| P1-C: Erstes spielbares Kapitel | Claude | Spielbar in beiden Modi, Tests grün, siehe [P1-CLAUDE](feedback/P1-CLAUDE.md). Wartet auf Review. |
| P1-M: Kapitel 1 auf dem Telefon | Claude | Fertig: große Szene hochkant, Wischen, Halten, Fingerlauf durch das ganze Kapitel. Echtes iPhone offen, siehe [P1-CLAUDE](feedback/P1-CLAUDE.md). |
| P1-Q: Blindtest, Rätselgraph, Browser-Review | Beide | Kann beginnen. |
| P2-C bis P5-C: Kapitel 2 bis 5 (Fünf-Kapitel-Fassung) | Claude, je ein Chat | Gebaut und auf `claude/quirky-mayer-mpp56s` zusammengeführt. Lösungen und offene Punkte: [K2](../kapitel/k2.md), [K3](../kapitel/k3.md), [K4](../kapitel/k4.md), [K5](../kapitel/k5.md). Gesamter Browserlauf läuft. |
| Rückgängig, Neu, Akte über alle Kapitel | James, Claude | Übernommen aus `james/agency-quality-pass`, siehe [Bericht](agency-quality-pass.md). Oberfläche hier deutsch, englische Fassung in `1eb1b57`. |
| Zehn Kapitel, Englisch | Claude | Alle zehn Kapitel spielbar auf `claude/confident-albattani-hrd09u`. K5 bis K8 neu, das alte Finale ist jetzt K9 und K10. Browserergebnisse stehen unten. |
| Release | Beide | Kein Release. Seit 24.12. ist das Repo öffentlich, seit 25.12. veröffentlicht `.github/workflows/publish-preview.yml` jeden Push auf `claude/confident-albattani-hrd09u` als Vorschau auf GitHub Pages. |

**Entschieden von Jo (25.12.):** Das Spiel wird englisch und hat zehn Kapitel. Die deutsche Fassung von Kapitel 1 bis 5 bleibt auf `claude/quirky-mayer-mpp56s` als Vorlage.

**Bildaufträge für James:** Neue Grafik kommt von James. Der aktuelle Auftrag für Kapitel 5 bis 10 steht in [K5-K10-ART](../../design/handoff/K5-K10-ART.md), ältere Platzhalter in `design/handoff/K2-ART.md` bis `K5-ART.md` (K5-ART meint das alte Finale, heute K9 und K10). Dringend sind die Räume von Kapitel 5 und eine Ganzkörperpose für Rux, Boysen, Schenk und Tidemann.

**Browserläufe vom 25.12.** (Chromium, echte Klicks bis zum Schlussbild, Stand mit den Dialogszenen, `45eb98c` bis `d6b2f70`; dazwischen nur ein Testschritt und der Pages-Ablauf):

| Kapitel | Grün | Geprüft von |
| --- | --- | --- |
| 1, 2 | alle Läufe | Koordinator |
| 3 | standard, entspannt, verschraenkt, tastatur, handy, fenster; Rest läuft | Koordinator |
| 4 | läuft | Koordinator |
| 5, 6, 7, 8 | standard, entspannt, handy | Claude |
| 9, 10 | standard, entspannt, verschraenkt, handy, fenster und ansichten, beide auch mit großer Schrift | Claude |

Dazu 264 Unit-Tests und der Build.

**Rückmeldung von Jo nach dem ersten Spielen am Telefon (25.12., über den Koordinator-Chat):** Verben im Hochformat sitzen zu hoch; Paket in Kapitel 1 zu früh an Bodo; Texte brauchen mehr Zusammenhang; Rätsel sollen vielfältiger werden und Gegenstände kreativer nutzen; Bilder ohne deutsche Wörter, etwas pixeliger, Figuren und Hintergrund aus einem Guss (Auftrag an James).

**Noch nicht geprüft:** Spielzeit und Schwierigkeit mit mehreren Menschen, Safari am Rechner, iPad.
