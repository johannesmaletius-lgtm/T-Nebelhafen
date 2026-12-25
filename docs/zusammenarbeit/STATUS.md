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
| Rückgängig, Neu, Akte über alle Kapitel | James, Claude | Übernommen aus `james/agency-quality-pass`, siehe [Bericht](agency-quality-pass.md). Oberfläche englisch, neue Optik siehe [NEBELHAFEN-UI-COHESION](../design/NEBELHAFEN-UI-COHESION.md). |
| Zehn Kapitel, Englisch | Claude | Alle zehn Kapitel spielbar auf `claude/confident-albattani-hrd09u`. K5 bis K8 neu, das alte Finale ist jetzt K9 und K10. Stand der zweiten Runde unten. |
| Release | Beide | Kein Release. Seit 24.12. ist das Repo öffentlich, seit 25.12. veröffentlicht `.github/workflows/publish-preview.yml` jeden Push auf `claude/confident-albattani-hrd09u` als Vorschau auf GitHub Pages. |

**Entschieden von Jo (25.12.):** Das Spiel wird englisch und hat zehn Kapitel. Die deutsche Fassung von Kapitel 1 bis 5 bleibt auf `claude/quirky-mayer-mpp56s` als Vorlage.

**Bildaufträge für James:** Neue Grafik kommt von James. Der aktuelle Auftrag für Kapitel 5 bis 10 steht in [K5-K10-ART](../../design/handoff/K5-K10-ART.md), ältere Platzhalter in `design/handoff/K2-ART.md` bis `K5-ART.md` (K5-ART meint das alte Finale, heute K9 und K10). Am 25.12. geliefert: englische Hafenschilder, Ratssaal, Uhrenboden und Laternenraum neu. Dringend sind jetzt die drei Reparaturen am Anfang von [PLAYER-FEEDBACK-1-ART](../../design/handoff/PLAYER-FEEDBACK-1-ART.md).

**Runde „Texte und Rätsel“ (ab 25.12.)** nach [AUFGABEN](AUFGABEN.md):

| Kapitel | Stand | Browserläufe |
| --- | --- | --- |
| 1 | Texte neu, Pinzette und Überspielschutz, Paket-Fehler und Verben im Hochformat behoben; zusammengeführt | alle grün auf dem Koordinator-Branch |
| 2 | Texte neu, Papierrolle auf Bleistift, Teedampf; zusammengeführt | alle grün auf dem Kapitel-Branch |
| 3 | Texte neu, Deichsel an der Pumpe, zwei Streifen übereinander; zusammengeführt | alle grün auf dem Kapitel-Branch |
| 4 | Texte neu, Zettel aus dem Eis tauen; zusammengeführt | alle grün auf dem Kapitel-Branch |
| 5 | Texte neu, Leuchttisch, Katze; zusammengeführt | alle grün auf dem Kapitel-Branch |
| 6 | Texte neu, zerrissenes Protokoll mit Tee lesbar machen und zusammensetzen; zusammengeführt | alle drei grün |
| 7 | Texte neu, Salz löst die Messingmarke aus dem Eis und putzt sie blank; zusammengeführt | alle drei grün |
| 8 | Texte neu, Bleistift im Band, Kohlepapier, Löschblatt im dunklen Fenster | alle drei grün |
| 9 | Texte neu, eingetrockneter Stempel mit Tintenfisch-Tinte, Regenschirm öffnet die Kassette; zusammengeführt | Standard grün, alle grün auf GitHub |
| 10 | Texte neu, Stempelabdruck vor Zeugen, Stempel an der Schnur als Glockenklöppel; zusammengeführt | Standard, entspannt und Handy grün |

Den zusammengeführten Stand prüft `.github/workflows/release-check.yml` bei jedem Push, ein Job je Kapitel. Das Ergebnis steht unter „Actions“. Alte Spielstände aus Kapitel 2 bis 4 hebt `src/core/save.ts` an (James).

**Rückmeldung von Jo nach dem ersten Spielen am Telefon (25.12., über den Koordinator-Chat):** Verben im Hochformat sitzen zu hoch; Paket in Kapitel 1 zu früh an Bodo; Texte brauchen mehr Zusammenhang; Rätsel sollen vielfältiger werden und Gegenstände kreativer nutzen; Bilder ohne deutsche Wörter, etwas pixeliger, Figuren und Hintergrund aus einem Guss (Auftrag an James).

Der Stand `821c638` (alle zehn Kapitel neu) ist auf GitHub in allen zehn Kapiteln grün.

**Noch nicht geprüft:** Spielzeit und Schwierigkeit mit mehreren Menschen, Safari am Rechner, iPad.
