> HISTORICAL DRAFT: See [canonical English ten-chapter outline](../en/TEN-CHAPTERS.md). Unified 1978 / 41/78 / pink-copy storyline; preliminary theft and early parcel opening are superseded.

# Kapitel 3 – Einundvierzig Namen (Implementationsbrief V0.1)
Ziel 51 Minuten Standard (45–60, Blindtest erforderlich). 12 Lösungsmomente, vier Orte. Rätselziel: die tatsächliche Besatzung/Fahrtart identifizieren, freigegebenen Original-Fahrtenstreifen aus dem Paket lesen, echten Lagerauftrag lokalisieren. Kein Massenverschwinden. Noch kein Schuldnachweis.

## Einstieg
„Freitag, 12. November, etwas nach eins.“ Die Frachtfahrt liegt gut zwei Stunden zurück, das Register behauptet weiterhin eine Personenfahrt und eine erst kommende Ankunft. Die Henriette ist fest am Kai. Schenk hatte Ankunft um 22:35 Uhr persönlich gesehen. Die Gruppe besitzt H-41-Durchschlag und Einsicht Anlegerakte aus K2.
- Mara: „Da ist sie. Wenn diese Fähre um halb eins ankommen sollte, hat sie sich seit gestern Abend keinen Meter gerührt.“
- Bodo: „Wir brauchen die Bescheinigung, wer an Bord war.“
- Ada: „Und was an Bord war. Das ist nicht unbedingt dasselbe.“
- Mara: „Vielleicht finde ich endlich jemanden, der mein Paket erkennt.“

## Orte und Menschen
- `kai2`: Gangway, kleines Anlegerbüro, Fahrplan, Pier, leere Handkarre, Laderampe, Schiffsfenster, Poller, Frachtkisten. Verbindung K2/K1 bleibt über Wege.
- `henriette-fahrgastraum`: leere Sitzbänke, alte Fahrkartenablage, Ticketlocher, ausliegende Passagierliste (behauptete 41 Namen), Tür Brücke, Gangway. Matrose **Hendrik Möller**, hat die Rampe beobachtet und Fracht quittiert. Trocken, etwas aufgeregt, möchte die Crew nicht beschuldigt sehen.
- `henriette-bruecke`: Kapitänin **Enna Kruse** (dunkelblaue Wolljacke, wettergegerbtes Gesicht, kurze silbrige Haare, bernsteinfarbener Schal). Brückenlog, Routen-/Schichtbrett, altes Notruf-/Dienstfunkgerät ohne realen Code, Frachtbuch. Ruhig, konkret, kennt das Schiff aus erster Hand.
- `anlegerbuero`: zweite Papierfassung Passagierliste, Ticketregister vom 4.11., Eingangsstempel, Schichtplan, Anlegerverzeichnis, Lieferscheine. Zugang mit K2-Freigabe, keine extra NPC-Türmechanik.

## Schritte
| ID | Bedingungen | Handlung | Fortschritt |
|---|---|---|---|
| A1 | K2 abgeschlossen | Kai 2 betreten. Ankunftszeit aus H-41 und K1-Register noch einmal vergleichen, am Kai prüfen dass Schiff vor Ort ist | `k3_kai` |
| A2 | A1 | Möller an Gangway/Fahrgastraum fragen: „Wer hat die Rampe bedient?“ – er selbst, nicht Schenk. Er hat zwei Crewmitglieder, keine Personenrampe für Kunden, eine Handkarre gesehen | `k3_witness_m` |
| A3 | A1 | Enna auf Brücke mit K2-Einsicht und realer Anlegezeit ansprechen. Sie kann nur die Frachtfahrt erklären; verweist auf altes Personenfahrtenregister im Anlegerbüro | `k3_witness_e` |
| B1 | A2 oder A3 | Angebliche Liste 11.11 ansehen und echte Liste 04.11 im Anlegerregister finden, freigegeben | `k3_list11`, `k3_list04` |
| B2 | beide Listen | Textvergleich: markiere die drei identischen Namens-/Ticketnummern inklusive ungewöhnlichem Zahlendreher und derselben handschriftlichen Bemerkung. Drei übereinstimmende Zeilen inklusive Fehler, nicht nur gleicher Name. | `k3_copied_list`; Bodo erklärt, dass die jüngere Liste eine Kopie ist. |
| B3 | B2,A2,A3 | Enna und Möller bei unabhängigen Aussagen festlegen („Kundenrampe aus / Frachtgang genutzt“), Listenbeleg vorlegen; beweisbar sind 2 Besatzung und keine beobachteten Kunden, nicht „41 Leute verschwunden“ | `k3_cargo_not_passenger` |
| C1 | A3 | Brückenlog 11.11 lesen: Anlegen 22:35, Route H-41, Schicht B, Frachtgang, Auftrag `E-7`. In der amtlichen Liste steht Personenfahrt und verschobener Tag | `k3_log` |
| C2 | C1 | Schichtbrett-Drehscheibe: äußerer Ring **DO 11.11.**, innerer Ring **B – Fracht**. Fester Indexanker „Kai 2, Henriette“. Falsche Kombination A-Personen zeigt altes 04.11-Protokoll; Fr12 erzeugt angebliche 00:35 und Bodo benennt die Abweichung. | korrekter Ladelauf `k3_route`, Schlüssel zum ursprünglichen Lieferschein E-7 |
| C3 | C2 | Im Anlegerverzeichnis anhand zwei Quellen zuordnen: E-7 = Ersatzteillager Schuppen 7, nicht E-1 Personenrampe / S-7 Schiffsversorgung. Richtige Zeile markieren. | `k3_shed` |
| D1 | A3,C2 | Mara zeigt Paketetikett (NZ4, Alte Mole 4) + H-41 an Enna. Enna bestätigt Absenderkennung und lässt die Öffnung in Anwesenheit zu | `k3_open_authorized` (Freigabe einmalig, schriftlich im Journal) |
| D2 | D1 | Paket öffnen, nicht vorher. Original-Fahrtenstreifen wird als neues Dokument entnommen; Paketbehälter bleibt im Inventar/bei Gruppe bis endgültiger Empfang. Streifen nennt E-7 und 22:35. Ada vergleicht mit Brückenlog und erkennt unabhängige Quelle | `k3_original` |
| D3 | B3,C3,D2 | Gesamtbeweis im Gespräch mit Enna: tatsächliche Frachtfahrt, falsche Personenliste und Originalroute; alle drei unabhängigen Belege vorlegen (Reihenfolge egal). Enna protokolliert eigene Aussage, hilft beim Zugang zum Lager | `K3_END`, nächste Station Schuppen 7 |

Zeitbudget: A 10, B 12, C 11, D1/D2 10, D3 plus Szenenende 8 min. Kein echtes Fährverfahren simulieren, nur fiktive historische Tabellen. Entspannt hebt die drei unterschiedlichen Spalten hervor und bietet die richtige Ringposition nach zwei gefundenen Quellen an. Gespräche und vollständige Auflösung unverändert.

## Dokumente (lesbare UI)
**Angebliche Liste 11.11.1993**: „Henriette / Linienfahrt / Ankunft 00:35, 12.11. / Passagiere 41 / Kopie für Hafenamt. Auszug: Ticket 1842 – Hella Bruns – Fenster frei; Ticket 1843 – Alwim Faber – Fahrrad (ursprünglich 1834, durchgestrichen); Ticket 1844 – Nils Ahrens – Gepäck. Randnotiz: letzter Platz nass.“
**Archivliste 04.11.1993**: „Henriette / Linienfahrt / Ankunft 22:35 / Passagiere 41. Auszug: Ticket 1842 – Hella Bruns – Fenster frei; Ticket 1843 – Alwim Faber – Fahrrad (ursprünglich 1834, durchgestrichen); Ticket 1844 – Nils Ahrens – Gepäck. Randnotiz: letzter Platz nass.“ Archivliste trägt legitimen älteren Dienststempel. Namen rein fiktiv.
**Brückenlog 11.11.1993**: „22:35 – fest am Kai 2. Schicht B. Crew: E. Kruse, H. Möller. Fahrtart Fracht. Route H-41. Frachtgang/Handkarre. Auftrag E-7. Keine Fahrgastfreigabe.“
**Schichtbrett**: Daten DO 04 / DO 11 / FR 12, Ring A-Personen / B-Fracht / C-Wartung. Fester Kai2-Index. Die tatsächliche Position ist DO11/B; Montag o.ä. keine Option wenn nicht im Kalender. 
**Anlegerverzeichnis**: E-1 Personenrampe, E-7 Schuppen 7 / kommunales Ersatzteillager; S-7 Schiffsversorgung. Routen-ID H-41 passt nur E-7. Nummern als sichtbare Zuordnung, kein PIN.
**Original-Streifen im Paket**: „Durchschlag für Prüfstation Alte Mole 4 / H-41 / E-7 / 11.11.1993 / Ankunft: 22:35 / Übernahme am Frachtgang: H. Möller / Empfänger: Prüfstation. Gegenzeichen bei Empfang ausstehend.“ 
**Öffnungserlaubnis**: „Ich bin Absenderin der Prüfstation-Sendung H-41. Öffnung in meiner Anwesenheit zur Abklärung der Zustellung gestattet. Enna Kruse.“ Finaler Empfänger ist die unabhängige Prüfperson im Schlusskapitel, die ursprüngliche Sendung legitim bestätigt; keine magisch neue Paketbelohnung.

## Dialog
Möller: „Wer hat Ihnen gesagt, hier wären Fahrgäste angekommen?“
Mara: „Der Aushang. Einundvierzig Stück.“
Möller: „Stück ist gut. Ich habe Kisten auf die Handkarre gestellt. Menschen hätten sich beschwert.“
Bodo: „Haben Sie die Rampe selbst bedient?“
Möller: „Die Kundenrampe war heute zu. Fragen Sie die Kapitänin. Ich hab nur den Frachtgang aufgemacht.“
Enna: „Wenn Sie meine Fahrten prüfen wollen, zeigen Sie mir bitte zuerst, an welchem Abend wir angeblich angelegt haben.“
Ada: „Unser Beleg sagt 22:35. Ihre Uhr auch?“
Enna: „22:35. Ich war dabei. Wir hatten keine Fahrgastfreigabe. Die Fahrgastliste liegt im Anlegerbüro. Schauen Sie sich beide Wochen an.“
[Nach Textvergleich]
Bodo: „Faber mit m statt n. Und dieselbe falsche Nummer, bis zum durchgestrichenen Strich. Die Liste ist nicht neu geschrieben worden.“
Mara: „Dann suchen wir keine einundvierzig Vermissten.“
Ada: „Wir suchen die Fracht, für die das Blatt benutzt wurde.“
[Schichtbrett falsch, heutiger Freitag gewählt]
Enna: „Das kann der amtliche Streifen behaupten. Ich will wissen, was ich selbst aufgeschrieben habe. Sehen Sie auf das Datum im Brückenlog.“
[Schicht B]
Enna: „So. Schicht B. Damals konnte man die Fahrtart übrigens noch ohne dreiseitiges Beiblatt ändern.“
Bodo: „Wer hat das veranlasst?“
Enna: „Ein Hafenauftrag. E-7. Mehr steht da nicht. Ich habe den Auftrag befördert, nicht beschlossen.“
[Paket]
Mara: „Ein Versand an die Alte Mole 4, ein Fahrtenstreifen H-41. Sind Sie die Absenderin?“
Enna: „Ja. Der Streifen sollte zur Prüfung in den Turm. Warum ist er noch da?“
Mara: „Weil jemand ihn auf morgen adressiert und vorzeitig als angekommen eingetragen hat.“
Enna: „Dann öffnen Sie ihn bitte hier. Ich unterschreibe Ihnen die Erlaubnis.“
[Originalstreifen]
Ada: „Die Empfangszeit, der Fahrtenstreifen und das Brückenlog stimmen. Der neue Eintrag im Rathaus stimmt nicht.“
Möller: „Meine Unterschrift steht da. Ich hab die Kisten am Frachtgang gesehen.“
Bodo: „E-7 gehört zum Ersatzteillager. Was wurde dort angeliefert?“
Möller: „Ich darf Ihnen genau sagen, was ich wie viele Meter bewegt habe. Was drin war, weiß ich nicht.“
Enna: „Dann gehen Sie zu Schuppen sieben. Ich bestätige, was wir tatsächlich befördert haben.“
Mara: „Immerhin mal eine Unterschrift von jemandem, den es gibt.“
[Schlussbild: dunkler Schuppen mit kleinem Licht auf der Karte. Nächstes Kapitel.]

## Hinweise
A: „Wer kann tatsächliches Anlegen bezeugen?“ / „Möller bediente den Frachtgang, Enna führte das Brückenbuch.“ / „Zeige Enna H-41/22:35 und frage Möller nach der Rampe.“
B: „Zwei Listen, verschiedene Daten.“ / „Ein gleiches Kürzel oder Name allein beweist nichts. Suche den Zahlendreher und Randvermerk.“ / „Markiere dieselben drei Tickets 1842–1844 und den wiederholten Fehler; frage beide nach der tatsächlichen Fahrtart.“
C: „Welche Quelle hat die Ankunft aufgeschrieben?“ / „Brückenlog enthält Tag, Schicht und Fahrtart.“ / „Drehscheibe DO11/B-Fracht einstellen; im Anlegerverzeichnis E-7 markieren.“
D: „Mara darf ungeöffnete Sendungen nicht einfach lesen.“ / „Die Kapitänin ist Absenderin; Route und alte Adresse stehen auf beiden Unterlagen.“ / „Etikett + H-41 vorlegen, Öffnung erlauben lassen, Streifen lesen, Lagerbeleg und Listenvergleich präsentieren.“

## QA
B und C in beliebiger Reihenfolge, C3 schon vor Listenvergleich möglich; D1 erst mit korrektem Absender/Route, kein Öffnen vor Freigabe. Fehlbeleg schließt Dialog nicht, wiederholte Freigaben erzeugen keinen zweiten Streifen. Transfer Paket an eine andere Figur darf geöffnet werden, sobald diese nahe Mara/Enna ist oder gezielt an Mara übergibt. Kein echter privater Kontakt im Inhalt; keine Verschwindensstory ohne Beweis. Alle entdeckten Belege bleiben im Journal. Speichern/Neuladen bei K3_START, B2, C2, D1, D2 und K3_END. E-7 ist nur bekannt, nachdem der entsprechende Beleg vorliegt.
