# Rätsel mit Gesprächen, Texten und Mechanik
Dieses System erweitert das bestehende deklarative Kapitel, ohne aus Nebelhafen ein Quiz oder eine Sammlung zufälliger Zahlenschlösser zu machen.

## 1. Gesprächsrätsel: Wissen ist der Gegenstand
Gespräch führt zu einer überprüfbaren Aussage, nicht zu einem zufälligen richtigen Satz. Beispiel aus Kapitel 2:
1. Portier: „Neue Vorgänge darf ich heute nicht annehmen. Alte darf ich fortführen.“
2. Bodos alter Brief zeigt Eingangsdatum 10.11. und dieselbe Vorgangsnummer.
3. Spieler: „Das ist kein neuer Antrag. Hier ist der Eingang von gestern.“ -> Portier prüft, erlaubt Einsicht.
Falsche Option „Wir müssen dringend da rein“: „Dann brauche ich erst einen neuen Vorgang, und genau den kann ich nicht anlegen.“ Der Hinweis ist verständlich.
Drei Gesprächsaktionen, die nicht einfach alle Optionen als Fortschritt abarbeiten: **Nachfragen, Aussage prüfen, Beleg vorlegen**. Nachfragen erzeugt ein Journal-Fragment; beim Vorlegen wählt man ein sichtbares Beweisstück oder bestätigte Erkenntnis. Ein falscher Beleg wird begründet abgelehnt, nicht verbraucht. Mehrere zulässige Wege ausdrücklich im Datenschema. Kein endloser „richtige Worte in richtiger Reihenfolge“-Dialog.

### Widerspruchsmatrix (Beispiel K3)
| Aussage | Belege | Schluss |
|---|---|---|
| „41 Passagiere stiegen ab.“ | Schenk beobachtete die leere Rampe; Enna bestätigte Frachtfahrt; alte Liste 4.11. enthält dieselben Namen/Tippfehler | Liste wiederverwendet, keine Aussage über vermisste Menschen |
| „Ankunft erst 00:35 Uhr.“ | abgeschriebener alter Fahrplan 22:35, Schenk sah Anlegen 22:35, Fahrtenstreifen | nachträglich überklebte Zeit |
| „Paket zugestellt.“ | unversehrtes Paket + Register mit zukünftigem Zeitstempel | Buchung behauptet Zustellung; sie ist nicht tatsächlich erfolgt |
Belege dürfen nur wählbar sein, wenn gefunden; mehrfach zeigen ist okay. Bei Auswahl einer Vermutung kommt eine präzise Antwort, was noch fehlt. Im Entspannt-Modus werden bereits widersprochene Aussagen markiert, aber der Spieler spricht weiterhin mit den Figuren.

## 2. Text- und Dokumenträtsel
- Jede Dokumentansicht ist lesbar, echte Schrift statt KI-Zeichen. Original-Grid/UI lässt sich am Laptop, mit Trackpad und auf schmaleren Browserfenstern bedienen. Schriftgrößenoption.
- Mindestens zwei Dokumente müssen sichtbar nebeneinander vergleichbar sein; eine markierte Zeile wird in das Journal übernommen. Keine bloßen Lesetests von langen Textblöcken. Wichtige Fakten sind verständlich im Text und nicht nur in Farbe oder einem Detailpixel versteckt.
- Typen: Vergleich von Datum/Version, echte vs. behauptete Unterschrift, Widerspruch in Perspektive, Reihenfolgen, geschwärzte/fehlende Passage aus unabhängiger Quelle, Zuordnung einer Tabelle. Keine allwissende Journal-Zusammenfassung: Interpretation erst nach gültigem Schluss.
- Beispiel K5: Originalauftrag, Kopie mit identischem Kaffeefleck. Spieler markiert **denselben** Fleck und dieselbe Lochung, nicht nur den Namen. Bodo erklärt: „Der alte Fleck ist mitkopiert. Das ist nicht neu unterschrieben.“ Menschliche Reaktion ist der Abschluss.

## 3. Drehscheiben und mechanische Panels
Ein Panel ist ein Gegenstand der Welt und zeigt, warum genau dieser Stellwert nötig ist. Keine willkürlichen Kombinationsschlösser. Jede Scheibe hat gut lesbare Sektoren, Zeiger/Markierung, Pfeile +/- UND Klick-Auswahl; Drücken, Ziehen und Tastatur optional. Zustand bleibt unterbrechbar; unvollständiges Panel niemals Save-Softlock. Korrekter Satz rastet ein, falsche Kombination bietet Beobachtung und lässt richtige Teilschritte stehen.
- K1 Datumsrolle: WOCHENTAG und TAG, 3 Quellen — alle Do 11. Bestehend.
- K2 Registraturindex: Abteilung (II/IV/VII), Jahr (91/92/93), Vorgangsart (Pension/Rücktritt/Wartung). Quelle alte Personalakte und Aktenlegende, nicht Kenntnis echter Verwaltungsregeln. Kombination IV/93/Pension führt zur Originalakte; IV/93/Rücktritt führt zur Fälschung, die verglichen werden muss.
- K3 Anlegerplan: Fahrt-Datum und Schicht-Sektor; Original-Fahrtenstreifen plus festes Rampensymbol. Beide Daten stimmen logisch.
- K4 Vergleichstafel: Kiste/Anzahl/Gewichtsgruppe, einfache tabellarische Addition und Differenz mit erreichbaren Zahlen. Fiktive mechanische Anzeige, keine echte Maschinensteuerung.
- K5 Registerkarussell: Vorgang/Sitzung/Jahr. Richtige Durchschrift plus alter Protokollrand; anderes Format als K2, optional Index in Entspannt.
- K6 Diagnose-Codewheel: außen Wochentag, innen Schichtzeichen, fester Referenzmarker. Vergleich zweier konkreter Testläufe, keine Realwelt-Funksteuerung.
- K7 Tide-/Ladefenster-Tafel: Sektoren mit Symbolen (Steg, Kran, Lager), Zeitfenster und Route. Einzigartige Lösung aus zwei Lieferlisten, keine reale Wasserstandsberechnung.
- K10 finale Kalenderrolle: echte amtliche Korrektur statt zufälliger Kombination. Zwei unabhängige Belege davor, realer Freitag danach; sichtbare Rückwirkung auf Aushänge und Uhranzeigen.

## 4. Inhaltsschema für Claude (additiv)
Bestehenden Regelkern nicht neu schreiben. Sinnvoller inkrementeller Anschluss an Content, Rules, panels, dialogue, doc.
- `Evidence`: stabile ID, Quellen-ID, genaue Aussage, Typ 'observed'/'recorded'/'claimed'/'conclusion', freischaltendes Flag; Datum ist Date/Label der Spielwelt, kein Rechnerdatum.
- `DialogueTopic`: Frage und Folgen; Bedingungen aus bekannten Evidenz-IDs; optional `present` (gültige Evidenzmengen + Reaktion, falsche Antwort und Hilfe); traditionelle Gespräche bleiben unverändert.
- `ComparePanel`: maximal zwei Unterlagen sichtbar, markierbare Zeilen/regionen, gültige relations (same/different/earlier/contradicts), textliche Alternative, Rückmeldung. Beispiele Stempel/Register und Fahrtenlisten.
- `WheelPanel`: konzentrische Ringe oder physische Walzen mit stabilen Sektoren, offsets, fixem Indexmarker und aus Quellen ableitbaren Zielen; visuelle Orientierung (nicht nur Farbcodierung), korrektes Teilfeedback. Aktuelle bestehende `rolle` kann Grundlage sein. Rendering getrennt von Lösung.
- Journal gruppiert offene Frage, Belege mit Quelle, Schlussfolgerung. Bereits gelesene Dokumente global wieder öffnen, kein langes Zurücklaufen für Text, kein Wissen aus unentdeckten Belegen.
- Kapitel: zentraler Speicher-Wrapper mit chapterId und dauerhaftem Evidenzjournal. Neue Kapitel sind data-driven; abgeschlossene Kapitelzustände behalten; Rückkehr nur über sinnvolle Orte. Vor Migration vorhandene Spielstände prüfen. Save erst atomar nach gültiger Aktion. Kapitel-Freischaltung nur mit Endflag.
- P1/P2-Tests: erlaubte falsche Aussagen zeigen, mehrere gültige Belegmengen, Reihenfolge A/B/C vertauschen, fehlende Evidenz nicht sichtbar, Reload nach jedem stabilen Flag, Abbruch/erneut öffnen, Duplikat-Beleg, Rotation Wrap-around, große Schrift/Trackpad, beendetes Kapitel erneut laden. Löser muss bei neuen Datenformen dieselben Sackgassenprüfungen bieten. 
- Telemetrie nur lokal im Test/Debug und ohne private Daten: Dauer je Rätselkette, Hinweisstufen, falsche Belege, Zeit ohne neue Erkenntnis. Keine versteckten Analytics im Release.

## 5. Wie Humor menschlich bleibt
Figuren wissen unterschiedlich viel, und reagieren deshalb unterschiedlich. Mara hat keine Geduld für Formularsprache, Bodo kennt die Regeln und eigentlich auch die Menschen, Ada erklärt nur so viel wie nötig. Bürokratische Pointe beim echten Konflikt, z.B.:
Tidemann: „Für die Änderung Ihrer Personalakte hätte ich gern eine Unterschrift.“
Bodo: „Das ist ja gerade der Grund, weshalb ich hier bin.“
[Lange Pause.]
Tidemann: „Stimmt. Dann unterschreiben Sie erst, nachdem wir festgestellt haben, dass Sie nicht unterschrieben haben.“
Die Pointe lässt sich auch als glaubwürdige Unterhaltung lesen. Nicht jede Zeile muss witzig sein. Lenz spricht wie jemand, der seine Arbeit schützen will; nicht wie eine Ansammlung dramatischer KI-Sätze. Ende mit Reaktion, nicht mit abstrakter Lehre.
