> HISTORICAL DRAFT: See [canonical English ten-chapter outline](../en/TEN-CHAPTERS.md). Unified 1978 / 41/78 / pink-copy storyline; preliminary theft and early parcel opening are superseded.

# Kapitel 2 – Der falsche Dienstweg (Implementationsbrief V0.1)
Ziel 52 Minuten beim Blindtest (45–60). 12 Lösungsmomente, vier Orte, drei Personen mit eigenem Einsatz. Rätselziel: Bodos Originalakte finden, beweisen dass etwas nachträglich eingetragen wurde, die korrekte Route des Pakets identifizieren. Täter bleibt offen. Der Spieler erfährt **nicht** sofort, dass die Unterschrift aus einem anderen Formular kopiert wurde; der Nachweis folgt in K5.

## Einstieg (nach vollendetem E in K1)
Text über dem Rathausfoyer: „Freitag, 12. November 1993, kurz nach Mitternacht.“ Regen wird etwas schwächer; hölzerne Uhr im Foyer zeigt neutral 00:20. Die Uhr ist nicht als Störung markiert. Offizielle Datenlage weiterhin gestrichen. Die Gruppe spricht zuerst mit einem Nachtportier.
- Ada: „Zwanzig nach zwölf. Meine Uhr hat keinen Tag ausgelassen.“
- Mara: „Dann ist Freitag da. Nur nicht im Dienstplan.“
- Bodo: „Ich habe gestern eine Kopie meines Antrags eingesteckt. Wenn die Bearbeitung noch läuft, müsste man uns damit einlassen.“
- Mara: „Dann probieren wir das. Und wir fragen nach dem Paket.“
Bodo weist sichtbar auf den eigenen Brief (neues Anfangsitem `k2_klee_brief`, einmalig, kann übertragen werden). Inhalt: **Eingangsbescheinigung, 10.11.1993, Berichtigung meiner Personalakte. Referenz P-118. Bearbeitung offen.** Keine personenbezogenen Daten echter Personen.

## Räume / Besetzung
- **rathausfoyer** (Herr Gernot Pahl, Nachtportier hinter links liegender Scheibe, müde, hilft wenn die Vorschrift stimmt): Aushang, Uhr, Dienstglocke, alte Fachschubladen, Bank, Treppe Personalamt, Tür Registratur, Ausgang zum Innenhof über Tür/Verbindung.
- **personalamt** (Helene Jürgens, Sachbearbeiterin; arbeitet an der Vorbereitung der Bestandsprüfung): Personalakte, Einsichtsantrag, Telefon zu Tidemann, Stapel Zustellzettel, alter Abteilung-IV-Ordner. Sie will keine Behauptungen unterschreiben.
- **registratur** (Aktenkarussell, Register am Pult, zwei Ablagen, alte Stempelmuster, Durchschriften, Ausgang Innenhof/Foyer). Freigabe auf Anfrage, vorläufige Einsicht erst nach Bestehen K2A.
- **rathausinnenhof** (altes Lieferfach, Aushang Wegbezeichnungen, Tür zum Annex, Weg zurück, Hafenblick). Kein verstecktes Pixelrätsel, sichtbare Steckfächer und Kennzeichnung per Dokumentansicht.

Zwei Ketten ab K2A parallel: Bodo/Personalakte und Mara/Frachtweg. Ada kann die Zeitstempel unabhängiger Quellen vergleichen; Bodos Papier muss nicht durch Charakterwechsel künstlich hin und her getragen werden. Foyer-Pahl und Personalamt-Telefon bleiben verfügbar. Jedes erforderliche Gespräch erzeugt ein Journalfragment, auch wenn man Text überspringt.

## Lösungsmomente und Bedingungen (logische IDs, Claude mappt auf sein Schema)
| ID | Voraussetzungen | Aktion + exakt richtige Erkenntnis | Wirkung |
| --- | --- | --- | --- |
| A1 | Kapitelstart | Aushang „12.11. keine neuen Vorgänge, laufende Vorgänge werden bis zum Abschluss bearbeitet“ lesen; Klee-Brief ansehen | zwei Belege, keine Entscheidung per Uhrerraten |
| A2 | A1 | Pahl fragen „Darf ich einen laufenden Vorgang weiterführen?“; Brief 10.11/P-118 zeigen | Pahl öffnet Personalamt und Registratur; kein zusätzlicher Schlüssel |
| B1 | A2 | Jürgens fragen, welche Personalakte: „Die Referenz ist P-118; Personalakten der früheren Abt. IV stehen im Index.“ Alt-Abteilung aus K1 bestätigt | Indexlegende im Journal |
| B2 | B1 | Registraturkarussell: äußere Scheibe Abteilung IV, Mitte 1993, innen Pension; Resultat **P-118, Original**. Andere Kombination IV/93/Rücktritt erzeugt **R-118, Nachtrag**. Beide finden/ansichten, Widerspruch markieren. | beide Fassungen übernommen, andere Ringe resetten nur ihre Auswahl |
| B3 | B2 | Textvergleich: P-118 regulär pensioniert 30.06.1993; R-118 „Rücktritt 12.11. 00:15“, bereits ausgeführt; gleicher Name/Alt-Abteilung. Markiere Datum und Vorgangsart, nicht allein Name. | Schluss: Originalvorgang vs widersprüchlicher Nachtrag, kein Beweis wer schrieb |
| B4 | B3 | Jürgens sagt „Im neuen Blatt steht eine Unterschrift.“ Bodo belegt mit Original, dass es ein anderer Vorgang ist; Jürgens erlaubt **vorläufige Akteneinsicht**, nicht endgültige Berichtigung. | `k2_einsicht`, Jürgens will echten Beleg zur Zustellung sehen |
| C1 | A2 | Mara vergleicht Adresse auf Pauspapier (Alte Mole 4) + alte Zustellung 11.11/K1-Register. Jürgens: Zustellnachweis im Fach „alter Dienstweg“, Pahl hat Liefereingang gesehen. | Weg zur Hofanlage, Zwischenziel Lieferfach |
| C2 | C1 | Pahl nach Lieferfach fragen, nicht nach Bodos Privatakte. Er nennt alte Kennzeichen: D Dienstpost, R Rathaus, H Hafen; man muss den Beleg mit Raumkennzeichen vorlegen. Im Hof sichtbare Fachliste. | Zulässige Fächer H-40, H-41, R-41, D-41 |
| C3 | C2 | Liefereingang-Notiz am Karussell durchsuchen (K1-Stempel NZ4, Alter Zielname), rote Zeile „Route H-41, Lagerbeleg folgt“. Richtiges Fach **H-41** wählen. Falsche Fächer zeigen plausible leere/statt anderer privater Akte unzugänglich. | originaler Durchschlag des Lieferfachs, Job-ID und Kai |
| C4 | C3 | Ada vergleicht Zeitstempel „Eingang 23:20“ vs „Zustellung 00:15“ und unterschriebene Felder; Originaldurchschlag hat Empfängerfeld **leer**, Durchschriftkopf H-41, `Henriette, Kai 2`. Spieler markiert fehlende Quittung. | unabhängige Bestätigung, dass Papier nur behauptet zugestellt |
| D1 | B4,C4 | Jürgens beide Belege zeigen (Reihenfolge egal): P/R-118 und Originaldurchschlag H-41. Sie protokolliert Aktenwiderspruch und erlaubt Einsicht in Anlegerakte. | erforderliche Freigabe `k2_anleger_einsicht` |
| D2 | D1 | Pahl sagt, wo Kapitänin während der Nacht erreichbar ist. Spieler wählt Ziel „Henriette, Anlegerbüro/Kai 2“ aus H-41, nicht beliebigen Zielnamen. | Kapitel abgeschlossen, weiter K3 |

**Pacing:** In Kapitel 2 keine vier zwangsläufigen Laufwechsel, die dieselbe Sache erledigen. A 6, B 20, C 18, D 8 Min als Designschätzung. Entspannt markiert korrekte Ringsektoren nach B1 und hebt die zu vergleichenden vier Zeilen hervor. D1 bleibt echter Belegvergleich. Das Spiel darf eine richtige alternative Abfolge zulassen; nur Fakten noch nicht entdeckt dürfen nicht ausgewählt werden. 
### Belegansichten (genaue Texte)
Aushang: „Rathaus Nebelhafen / Für Freitag, 12. November: keine Aufnahme neuer Vorgänge. Bereits registrierte Vorgänge werden bis zu ihrer Unterbrechung bzw. bis zum Abschluss weiterbearbeitet. Der Nachtportier darf Einsicht ermöglichen; Schriftstücke verbleiben grundsätzlich im Haus.“
Klee-Brief: „10.11.1993 – Eingang / Referenz P-118 / Anliegen: Berichtigung meiner Personalakte / Status: offen.“
Indexlegende: „Altabteilung IV: Seezeichen; P: Pensionierung; R: Rücktritt; W: Wartung. Jahresring: 91 / 92 / 93. Für Einsicht gilt die vollständige Referenz.“
P-118: „Klee, Bodo. Abteilung IV (bis April). Regulärer Eintritt in den Ruhestand am 30.06.1993. Bestätigung: abgelegt. Vorgang P-118.“
R-118: „Klee, Bodo. Abteilung IV. Rücktritt auf eigenen Wunsch, wirksam 12.11.1993, 00:15. Genehmigung: B. Klee (Kopie). Vorgang R-118. Erledigt.“ **Wichtig:** nicht auf der Grundlage dieses Belegs bereits die Fälschungsmethode behaupten.
Hof-Fachlegende: „D Dienstpost / R Rathaus / H Hafen / Nummer gemäß Liefereingangsvermerk.“
Liefereingangsvermerk: „11.11.1993 23:20 / Alte Mole 4 / nachträglich erfasst NZ 4 / Route H-41 / zugeordnet: Henriette, Kai 2.“
Durchschlag aus H-41: „11.11.1993 / Route H-41 / Henriette, Kai 2 / Ankunft gemäß Streifen 22:35 / Ziel: Alte Mole 4 / Eingang in Fundbüro: 23:20 / Empfänger: [leer] / Unterschrift Empfang: [leer].“ Das Feld „Zugestellt 12.11. 00:15“ existiert nur im späteren Register, nicht hier.
Freigabe D1: „Einsicht Anlegerakte – H-41. Die ursprüngliche Zustellung ist nicht quittiert. Der Personalvorgang P-118/R-118 bleibt bis zur Prüfung offen.“

## Dialogvorlage (in natürlicher Reihenfolge, vollständige Texte)
Pahl: „Guten Abend. Wir nehmen heute keinen neuen Vorgang an.“
Mara: „Wir sind kein Vorgang. Wir sind drei Leute.“
Pahl: „Das macht es eher schwieriger.“
Bodo zeigt alten Brief: „Eingang vom Zehnten. Ich möchte nur wissen, warum meine Akte plötzlich anders aussieht.“
Pahl: „Oh. Der ist schon registriert. Dann darf ich Ihnen die Einsicht ermöglichen. Bitte nichts aus den Mappen nehmen.“
Jürgens: „Herr Klee. Ich dachte, Sie wollten sich nach Ihrer Pensionierung endlich einmal ausruhen.“
Bodo: „Das hatte ich auch vor. Bis ich die Mitteilung bekam, dass ich heute Nacht aus meinem eigenen Ruhestand zurückgetreten sein soll.“
Jürgens: „Es steht tatsächlich so in der Akte. Schauen wir uns lieber das Original an, bevor ich noch etwas bescheinige.“
Bei falschem Ring: Jürgens: „Das ist ein Wartungsvorgang, kein Personalvorgang. Nehmen Sie die Referenz auf Ihrer Eingangsbestätigung.“
Wenn R-118 zuerst gefunden: Bodo: „Hier steht Rücktritt. Genau dagegen richtet sich mein Antrag. Jetzt brauche ich die ursprüngliche Pensionierung.“ 
Wenn P-118 zuerst gefunden: „Hier ist meine Pensionierung. Ich brauche noch das Blatt, das diesen Vorgang widerspricht.“
Nach Vergleich: Bodo: „Das ist mein Ruhestand im Juni. Und das soll mein Rücktritt heute Nacht sein. Ich kann nicht aus derselben Stelle zweimal auf verschiedene Weise ausscheiden.“
Jürgens: „Nein. Aber ich kann noch nicht belegen, wer den neuen Vorgang eingetragen hat. Ich lasse die Akte bis zur Prüfung offen.“
Mara: „Und Sie haben nicht zufällig ein Paket aus dem Leuchtturm verloren?“
Jürgens: „Ich habe weder einen Leuchtturm noch ein Paket in der Personalakte. Fragen Sie Herrn Pahl nach den alten Lieferfächern.“
Pahl: „Ich habe drei Fächerarten. Die alte Seezeichenabteilung hängt noch an Hafen. Was für eine Route steht auf dem Liefereingang?“
Mara, bei korrektem Durchschlag: „Kai zwei, Henriette. Da steht sogar die Zeit, zu der sie angelegt hat. Aber die Zeile für den Empfänger ist leer.“
Ada: „Das sind zwei unterschiedliche Dinge. Die Fracht kann angekommen sein, ohne dass jemand das Paket angenommen hat.“
Bodo: „Und im späteren Register steht schon, es sei zugestellt. Das gehört in dieselbe Prüfung wie meine Akte.“
Jürgens: „Ich vermerke beides. Damit dürfen Sie in die Anlegerakte schauen. Was wirklich an Bord war, kann ich Ihnen hier nicht sagen.“
Pahl: „Die Kapitänin sitzt normalerweise im Anlegerbüro. Wenn sie noch da ist, erkennt man sie an den nassen Stiefeln.“
Mara: „Hier erkennt man daran alle.“
Abschluss: Blick Richtung Henriette. „Kapitel 3: Einundvierzig Namen“.

## Hinweise (je drei Stufen)
- A2: „Was darf trotz Aushang bearbeitet werden?“ / „Bodo hat einen Antrag mit früherem Eingangsdatum.“ / „Zeige Pahl den Brief vom 10.11. und nenne P-118.“
- B2: „Original und Nachtrag haben verschiedene Vorgangsarten.“ / „Altabteilung IV, Jahr 1993, P und R.“ / „Stelle die Scheiben auf IV/93/Pension und anschließend IV/93/Rücktritt.“
- B3: „Vergleiche, was behauptet wird, nicht nur den Namen.“ / „Wann und wie endet der Dienst in beiden Fassungen?“ / „Markiere Ruhestand am 30.06. und Rücktritt 12.11. 00:15 als Widerspruch.“
- C3: „Die Fächer sind nach Dienstweg und Nummer geordnet.“ / „Der Vermerk trägt H und eine Routennummer.“ / „Wähle H-41.“
- C4: „Was fehlt auf einem echten Zustellbeleg?“ / „Der Eingang ist bestätigt, der Empfang nicht.“ / „Markiere Empfänger- und Unterschriftfeld leer und vergleiche mit der späteren Zustellbehauptung.“
- D1: „Jürgens braucht einen belastbaren Zusammenhang.“ / „Personalwiderspruch und Frachtwiderspruch wurden unabhängig festgestellt.“ / „Lege den P/R-118-Vergleich und H-41-Durchschlag vor.“

### Akzeptanztests
A2 verweigert korrekt mit aktuellem Papier, akzeptiert altes; R vor P möglich; Rückkehr aus Höfen funktioniert; C vor B möglich, niemals Wissen über H-41 ohne Dokument; jedes Feld wiederholbar; nur gültige Referenzen aus Journal auswählbar; P1- und K2-Saves laden, K2-Ende öffnet K3 ohne Endlosdialog. Beim Wiederbesuch des Rathauses in K5/K9 bleiben ursprüngliche Belege lesbar. Keine Besitzübertragung verschluckt Maras Paket und Freigabe zum Öffnen erst in K3. 
