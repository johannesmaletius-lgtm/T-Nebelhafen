# P0-C: Engine-Entscheidung

**Empfehlung: Phaser 4.3.0 mit eigenem Regelkern, Vite und TypeScript.** Quest'n'Click funktioniert und wäre schneller startklar gewesen. Unsere 16:9-Bilder und die dreistufigen Hinweise pro Rätselkette passen aber nicht ohne Umbau der Engine hinein.

## Was verglichen wurde
- **Quest'n'Click 4.8.0** (MIT), Commit `dc240ad2bebe7a0a9048ee16c3a4928472c34358`. Kleines Testspiel aus zwei Räumen und zwei Figuren, im Browser mit echten Klicks bedient. Nichts daraus liegt in diesem Repo.
- **Phaser 4.3.0** (MIT). Dafür gab es kein eigenes Wegwerfprojekt: Die Phaser-Seite ist das echte Kapitel 1. Der Vergleich ist deshalb nicht ganz symmetrisch.

## Testmatrix
| Anforderung | Quest'n'Click | Phaser + eigener Kern |
| --- | --- | --- |
| Zwei Räume, Laufpolygon, Wegfindung | ja, eingebaut | ja, selbst geschrieben (`src/core/nav.ts`) |
| Zwei Figuren, getrennte Inventare, Übergabe | ja, eingebaut | ja, mit Zufallstest geprüft |
| Hotspots, sechs Verben, Kombinationen, Dialog | ja | ja |
| Speichern, Neuladen, Fortsetzen | ja, geprüft | ja, geprüft |
| Standard und Entspannt im Datenschema | nicht vorgesehen, nur über eigene Flags | ja |
| Hinweise: drei Stufen je offener Kette | nein, eine Liste je Raum | ja |
| Bildformat | fest 640×400 (16:10) | frei, passend zu 1672×941 |
| Nachweis ohne Sackgassen | ja, mitgelieferter Löser | ja, eigene vollständige Suche |

## Messwerte
| | Quest'n'Click | Phaser-Projekt |
| --- | --- | --- |
| Installation | 431 Pakete, 9,4 s, 207 MB | 39 Pakete, 6,9 s, 208 MB |
| JavaScript beim ersten Besuch (gzip) | 110 KB | 452 KB |
| Szenenbreite bei 1280×720 | 859 px | 1280 px |

Umfang der Engine Quest'n'Click: 58.557 Zeilen TypeScript.

## Nachteile der Empfehlung
- Mehr eigener Code: Regelkern, Wegfindung, Spielstände und Bedienung pflegen wir selbst.
- Die Startdatei ist rund viermal so groß.
- Für Quest'n'Click spricht außerdem der gute Löser. Die Idee steckt jetzt in unseren Tests.

## Weitere Gründe gegen Quest'n'Click
- Szene und Leiste sind fest im Format 16:10 aufgebaut.
- Rund 25 Versionen zwischen 11. Oktober und 4. Dezember 2026, gepflegt wird nur die jeweils letzte Nebenversion.

## Nicht geprüft
Safari auf dem Mac und ein echtes iPad. In dieser Umgebung gibt es nur Chromium; die iPad-Größen sind dort als Fenster getestet.
