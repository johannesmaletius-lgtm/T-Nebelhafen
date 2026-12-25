# P1-C: Kapitel 1 ist spielbar

Von „Neues Spiel“ bis zum Schlussbild, in Standard und Entspannt. Start: siehe [README](../../../README.md).

## Aufbau
| Ordner | Inhalt |
| --- | --- |
| `src/core` | Regeln, Spielstand, Wegfindung, Bildausschnitt. Kennt weder Browser noch Phaser. |
| `src/content` | Kapitel 1 als Daten: Räume, Gespräche, Rätsel, Hinweise. |
| `src/render` | Szene mit Phaser: Bild, Figuren, Regen, Licht. Keine Spiellogik. |
| `src/ui` | Bedienung als HTML: Verben, Inventar, Gespräche, Rätselansichten, Menü. |
| `tools/build_art.py` | Erzeugt `public/art` aus den freigegebenen Vorlagen in `design/`. |

Jede Handlung prüft erst die Bedingungen, ändert dann den Zustand, speichert und spielt zuletzt den Text ab. Ein Abbruch mitten im Text kostet deshalb keinen Fortschritt.

## Geprüft
**`npm test`**: 54 Tests. Alle Reihenfolgen der drei Ketten, Übergaben, falsche Antworten, Hinweise, kaputte und alte Spielstände. Eine vollständige Suche (474 Zustände in Standard, 500 in Entspannt) findet von jedem Zustand aus das Ende. Gegenprobe: Eine absichtlich eingebaute Sackgasse ließ den Test fehlschlagen.

**`npm run e2e`**: Chromium mit echten Klicks am fertigen Build unter `/T-Nebelhafen/`.

| Lauf | Inhalt |
| --- | --- |
| `standard` | Alle acht Rätsel, jede Zeile gelesen, zu jeder Aufgabe zuerst eine falsche Antwort |
| `entspannt` | Umgekehrte Reihenfolge, nach jedem Schritt neu geladen |
| `verschraenkt` | Ketten abwechselnd, reduzierte Bewegung |
| `bedienung` | Abgebrochene Szenen, Tastatur, Speicherplätze, Moduswechsel, Hinweise, kaputter Spielstand |
| `handy` | Nur mit dem Finger bei 390×664: wischen, halten, knapp daneben tippen, alle acht Rätsel, zwischendurch ins Querformat gedreht |
| `fenster`, `fenster_gross` | Neun Fenstergrößen von 390×844 bis 2560×1440, normale und große Schrift |

Einzelne Läufe: `npm run e2e -- standard bedienung`. Jeder Lauf schlägt auch bei JavaScript-Fehlern, fehlenden Dateien, fremden Anfragen und abgeschnittenem Sprechtext fehl.

**Nicht geprüft:** Safari, echtes iPad, Screenreader im Betrieb, Spielzeit und Rätselgefühl mit Menschen, die das Kapitel nicht kennen.

## Telefon
- **Hochkant** füllt die Szene den freien Platz und zeigt dafür nur einen Teil des Raums. Die Kamera folgt der Figur und schwenkt zu allen, die sprechen. Pfeile am Rand zeigen, dass es weitergeht.
- **Wischen** sieht sich um, **langes Drücken** sieht etwas an. Beides steht nach dem Vorspann kurz im Bild.
- Tipps dürfen 12 Pixel danebenliegen. Neben einem kleinen Ding auf großer Fläche gilt das Ding.
- Auf Laptop und iPad ist die Szene unverändert.

## Bitte von James prüfen
1. **Figurengröße:** Mara, Bodo und Ada sind größer als die 45–60 Pixel im Spielvertrag. So passen sie zu Türen und Tresen der Räume.
2. **Platzhalter:** nur noch die Laufbewegung. Kater, Tidemann, Schenk, Zettel, Inventarbilder und die fünf Zifferblätter kommen jetzt aus `design/p1-polish`. Ein Test liest die Zeiger ab und vergleicht sie mit den Uhrzeiten der Geschichte.
3. **Ergänzungen zur Geschichte:** Datum 11. November 1993, Stempel NZ 4, aufgelöste Abteilung IV, Schlussgespräch und die meisten Nebentexte stammen von mir.
4. **Weggelassen:** ein Kontextmenü als Ersatz für die Verbleiste. Rechtsklick sieht sich etwas an.
5. **Ton** fehlt wie abgesprochen.
6. **Texte aus `d2c292b-polish.patch`** sind noch nicht übernommen. Erst muss geklärt sein, ob das Spiel deutsch bleibt oder englisch wird.
7. **Ausschnitt hochkant:** Je nach Bildschirm sind nur 45 bis 70 % der Raumbreite zu sehen. Neue Räume sollten auch so funktionieren.

## Lösung zum Nachspielen
1. **Hafenplatz:** Mara nimmt das Paket, sieht den Fahrplan an und geht ans Telefon.
2. **Paket:** Mara öffnet das Paket und benutzt die Adresskarte mit dem Hafenplan im Fundbüro. Bodo vergleicht am Stempelregister den ovalen Stempel mit doppeltem Rand (NZ 4) und fragt Fräulein Tidemann danach.
3. **Signal:** Ada sieht Prüfmodul und Geräteblatt an, nimmt im Materialfach den Stecker mit drei Zähnen und Halbmond und setzt ihn ein. Nach dem Senderkalender stellt sie Hafenamt, Freitag, Übernahme ein. Zuletzt benutzt sie die Kassette mit dem Rekorder.
4. **Nachweis:** Bodo liest am Hafentor das Schild und fragt Schenk nach dem Tor. Mara gibt Fräulein Tidemann den alten Lieferbeleg. Bodo füllt das Formular aus: Abteilung IV, Zeitabweichung. In Entspannt genügt das Gespräch.
5. **Tor:** Ada gibt Schenk die Kassette, Bodo den Nachweis.
6. **Leuchtturm:** Reihenfolge Band, Fahrplan, Register. Datumsrolle auf DO 11. Im Schichtbuch den Eintrag vom 12.11., 00:15 Uhr markieren.

Die Schritte 2 bis 4 gehen in beliebiger Reihenfolge; nur für das Formular muss NZ 4 geklärt sein.
