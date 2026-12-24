# Kapitel 1: Ein Tag fehlt (Vertical Slice)
**Ziel:** 25–40 Minuten bei Erstspielern prüfen, nicht garantieren. Einstieg 3–5 Minuten, drei parallele Ketten je 5–9 Minuten, Konvergenz 3–6. Jede Lösung verändert den Weltzustand und liefert eine Erkenntnis.

## Orte
1. Hafenplatz / Fundbüro-Fassade (Mara und Bodo erstmals sichtbar, Regen, Uhr, Fahrplan, Telefonzelle, Paketbank, Treppe); Tür Archiv und Radio.
2. Fundbüro / Archiv (Theke, amtlicher Schalter, Stempelregister, alter Hafenplan, Sitzbank mit schlafendem Kater; Bodo kennt Angestellte).
3. Funkwerkstatt (Ada, Radio, Prüfmodul, Kabelplan, Senderkalender, Kassette; Fenster reflektiert Leuchtturm).
4. Hafentor / Wartungstor (Wächter Schenk, zwei Schiebeschilder, stillstehende Uhr, Zugangsschild mit Wartungsprotokoll; keine unsichtbare Blockade).
5. Leuchtturm-Steuerraum (Wind, Bedienpult, versiegeltes Schichtbuch, Datumsrolle). Ein einmaliger Schlussmoment: drei unabhängige Hinweise passen zusammen.

Begehbare Flächen und Fenster-Interaktionen getrennt. Nur relevante Räume begehbar. Schnellreise nach Entdeckung.

## Prolog
Mara findet das verschlossene Paket mit zwei Adressfeldern (eines ausgestrichen). Bodo wartet vor dem geschlossenen Amt, an dessen Tür auf einem handgeschriebenen Zettel steht: 'Morgen fällt aus.' Bodo: „Das müsste eigentlich in dreifacher Ausfertigung vorliegen.“ Mara: „Dann ist morgen wohl dreimal abgesagt.“ Schwenk zur Hafenanzeige; eine leere Fähre kommt an. Mara untersucht den Fahrplan: alte und neue Uhrzeit unterscheiden sich. Autorin/Technikerin Ada hören als zweite Perspektive beim Radio das ungewohnte Signal. Alle drei haben einen handfesten Grund zu helfen, nicht nur Neugier. Kein langes Intro.

## Dependency-Graph (Standard)
```mermaid
flowchart TD
   P[Prolog: Morgen fällt aus] --> A1[1 Paketetikett + Hafenplan]
   P --> B1[3 Defekt im Prüfmodul identifizieren]
   P --> C1[5 Zugangsschild lesen]
   A1 --> A2[2 Stempelregister + Gespräch richtig zuordnen]
   B1 --> B2[4 Prüfmodul reparieren und Signal abgleichen]
   C1 --> C2[6 Autorisierung im Archiv beantragen]
   A2 --> C2
   B2 --> D[7 Widerspruch aus Registern und Signalschedule zeigen]
   C2 --> D
   D --> E[8 Leuchtturm betreten und Datumsrolle korrekt abgleichen]
   E --> F[Enthüllung: Schichtbuch wurde verändert]
```
Zwei von drei Teilketten sind grundsätzlich parallel offen. Auf C1 bekommt man die genaue Aufgabe, erst danach ist C2 kennzeichnungsabhängig. Kein NPC verlangt einen Gegenstand ohne Grund. Kein Gegenstand wird vor gültiger Verwendung gelöscht. Gültige Handlungen idempotent.

### Acht konkrete Rätsel (V0.1, Text zur Abnahme)
| ID | Beobachtung / Ziel | Handlung / Logik | Weltzustand, erzählerische Erkenntnis |
| --- | --- | --- | --- |
| A1 | Adressfeld „Alte Mole 4“ gestrichen, daneben dunkelrotes Kürzel. Hafenkarte zeigt dasselbe frühere Straßensymbol. | Mara schaut Etikett an, prüft Hafenplan, kombiniert Notiz/Etikett mit markierter Karte. | Journal: altes Ziel war Leuchtturm, neues Ziel unbekannt. Etikett bleibt. |
| A2 | Büroregister hat drei Stempelmuster, aber nur eines passt zum Etikett. | Bodo ordnet auffällige Form, Rand und eindeutiges Kürzel zu. Passende Gesprächsoption erfragen, ohne Kombi-Raten. | Archivnotiz: Sendung nachträglich als 'morgen zugestellt' eingetragen. A2 Flag. |
| B1 | Adas Prüfmodul bleibt dunkel; Anzeige 'Testkreis offen', sichtbares abgebrochenes Klemmsymbol. | Ansehen und Geräteblatt prüfen, im offenen Materialfach passendes **fiktives Prüfsteckmodul** finden. Kein realer Elektro-Reparaturleitfaden. | Ada erkennt, welcher Testmodus erforderlich ist, Modul im Inventar. |
| B2 | Radio zeigt Zeitcode blinkend; Muster mit drei eindeutigen Phrasen, visuell und optional akustisch. | Prüfmodul einsetzen und Signal anhand Schema auswählen. Anschließend Kassette im vorgesehenen Aufnahmefach benutzen. | Zeitbeleg: Sendung war schon empfangen, bevor Paket offiziell registriert. Keine Audio-Pflicht. |
| C1 | Wartungstor nennt zwei klare Bedingungen: gültigen Wartungsnachweis und nachvollziehbare Zeitabweichung. | Bodo liest Schild; Wächter erklärt Reihenfolge. | Notizbuch zeigt explizit die 2 Anforderungen, keine unklare Tür. |
| C2 | Büro ist geschlossen wegen „Prüfung der Öffnungszeiten“. Registerbeleg erklärt Wartungskürzel. | Bodo wählt richtige Zuständigkeit; Mara kann gültigen alten Lieferbeleg übergeben. Schalter gibt Nachweis mit ID, ohne falsche Formulare zu verbrauchen. | Autorisierung, Schalterstatus offen für Wartung; Running gag. |
| D | Wächter glaubt nur überprüfbare Hinweise. | Dialog mit zwei in beliebiger Reihenfolge präsentierbaren Erkenntnissen (Zeitbeleg und Autorisierung). Falls falsch, spezifischer Denkimpuls, keine Strafe. | Zutritt freigeschaltet, Figurwechsel frei. |
| E | Im Steuerraum stimmen Schichtbuch-/Fahrplan-/Kassetten-Zeit nicht überein. | Drei physisch plausible Infos im Pult auswählen; validierte Kombination statt zufälligem Zahlencode. | Datumsrolle markiert systematisch „morgen“, ein Amtsstempel wurde missbraucht. Schichtbuch wird freigegeben, neuer Kapitelauftrag. |

**Entspannt:** A2 Bodo erkennt Stempel nach einmaligem Gespräch; B2 eindeutig passende Prüfsignatur vorgeschlagen; C2 Formular direkt verfügbar sobald A2 und C1 erledigt. D und E behalten Enthüllung/Story; Standard und Entspannt haben keine unterschiedlichen Enden.

### Dialogstil & falsche Handlungen
Bodo betrachtet den Kater: „Der hat schon im dritten Ausschuss geschlafen.“ Mara: „Der Kater?“ Bodo: „Nein, der Ausschuss.“
Ada sieht das Fass: „Kann sein, dass es leer ist. In Nebelhafen nennt man das einen Lagerbestand.“
Mara benutzt die Kassette am Fahrplan: „Wenn der Fahrplan sprechen könnte, hätte er schon längst Einspruch eingelegt.“ Diese Antwort wird nicht wiederholt, wenn dasselbe Paar erneut versucht wird.
Bodo öffnet die völlig normale Kiste: „Oh. Die war nicht mal verschlossen. Ich muss mich erst daran gewöhnen.“
Wächter, sobald der Zeitbeleg gezeigt wird: „Falsches Datum, richtige Unterschrift. Das ist bei uns normalerweise andersrum.“ Jede Hauptfigur kommentiert anders. Kein Witz spoilert eine unentdeckte Lösung.

### Hinweise, nicht spoilern
Pro ungelöster Kette exakt drei Stufen: A2 „Die beiden Stempel wirken ähnlich“ / „Der Rand und das Kürzel sind verschieden“ / „Vergleiche das Etikett mit dem rot gerahmten Registereintrag.“ B2 „Ein Signal allein reicht nicht“ / „Prüfe, welcher Code laut Senderkalender für den Hafen gilt“ / „Wähle die Signal-ID aus dem Kalender und benutze die Kassette im Prüfmodul.“ C2 „Welche Bescheinigung verlangt Schenk?“ / „Bodo kennt die alte Amtsbezeichnung“ / „Zeige A2 dem Schalter und wähle Wartungsnachweis.“ Daten-getrieben, im Entspannt-Modus optional kürzere Schritte. Journal erinnert an Ziele, nicht an Lösungen.

## QA (vor Ausbau)
- Alle erreichbaren Reihenfolgen inklusive A zuerst/B zuerst/C1 zuerst, Figurwechsel mitten in jeder Kette, wiederholte Interaktionen, mehrfaches Anklicken, falsche Kombination, zweimal Abgabe, Save und Reload nach jedem stabilen Flag. Keine Sackgassen, keine doppelten Items, kein verlorener Besitzer.
- Wenn Figur nicht am Ort: sichtbare Erklärung und Weg, niemals stummes Scheitern. NPC-Satzfolgen und Cutscene-Status werden nicht halbfertig gespeichert. Autosave an stabilen State-Grenzen, Versionierung, manuelle Speicheroption und Reset nur bestätigt.
- 3 Blindtester: Zeit, an welcher Stelle >3 Minuten ohne Fortschritt, ob Hinweise gebraucht wurden, welche Witze/Charaktere verstanden wurden, ob Schlussfolgerung erklärt werden kann; nicht gezielt Lösungen verraten. Erst dann auf ~4–6 Stunden ausbauen.