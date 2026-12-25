# Aufgabenteilung nach Jos erstem Probespiel (25.12.)

Jo hat die Vorschau auf dem Handy gespielt. Seine Punkte, sinngemäß:

1. Wörter in den Bildern sind noch deutsch.
2. Texte wirken zusammenhanglos: Sätze passen nicht zueinander, es entsteht kein Kontext. Am Anfang ist etwas Rätseln in Ordnung, auf Dauer nicht.
3. Am Handy im Hochformat liegt die Tippfläche der Verben etwa 1 cm zu hoch.
4. Gibt man Bodo in Kapitel 1 sofort das Paket, kommt man scheinbar nicht mehr ins Lost Property Office.
5. Die Bilder sind zu klar. Sie sollen etwas pixeliger sein, Hintergrund und Figuren sollen zusammenpassen.
6. Rätsel sollen von ganz verschiedener Art sein. Nicht immer offensichtlich: Manchmal braucht es einen kreativen Weg, Gegenstände zu benutzen und zu kombinieren.

## Wer macht was

| Wer | Aufgabe | Dateien |
| --- | --- | --- |
| **ChatGPT (James)** | Alle Bilder: Punkt 1 und 5, neue Gegenstände. Auftrag: [PLAYER-FEEDBACK-1-ART.md](../../design/handoff/PLAYER-FEEDBACK-1-ART.md) | eigener Branch `james/...`, nur Bilder und Notizen |
| **Claude, Koordination** (`claude/quirky-mayer-mpp56s`) | Punkt 3 und 4 (fertig), Kapitel 1 komplett, Oberfläche, Kern, Prüfung aller Kapitel | `src/ui`, `src/core`, `src/render`, `src/content`, `src/chapters/k1`, `tests/e2e/spiel.mjs`, `tests/e2e/run.mjs` |
| **Claude, Zehn-Kapitel-Chat** (`claude/confident-albattani-hrd09u`) | Punkt 2 und 6 für Kapitel 6 bis 10, Zusammenführen, Vorschauseite | `src/chapters/k6` bis `k10`, `src/puzzles` |
| **Claude, Kapitel-Chats 2, 3, 4, 5** (`claude/nebelhafen-k2` … `k5`) | Punkt 2 und 6 für je ein Kapitel | nur `src/chapters/kN`, `tests/unit/kN.test.ts`, `tests/e2e/kN.mjs`, `docs/kapitel` des eigenen Kapitels |
| **Jo** | Spielen und sagen, was hakt. Freigabe der ersten Pixel-Probe | – |

Niemand ändert Dateien eines anderen. Wer dort etwas braucht, schreibt dem Zuständigen.

## Regeln für Texte (alle Kapitel, Englisch)

Maßstab: Jemand, der nur dieses eine Fenster liest, versteht, worauf es sich bezieht.

1. **Jede Zeile antwortet auf die davor** oder zeigt auf etwas Sichtbares. Kein Themenwechsel ohne Überleitung.
2. **Erst die Sache, dann der Witz.** Wer etwas ansieht, erfährt zuerst, was es ist und ob es heute Nacht zählt. Höchstens ein Witz je Wortwechsel, und er kommt aus der Sache.
3. **Warum sind wir hier?** Beim ersten Betreten eines Raums zwei bis drei Zeilen: wo sind wir, was wollen wir hier, wen oder was sehen wir.
4. **Jeder Fund sagt, was er bedeutet:** Was wissen wir jetzt, was fehlt noch, wohin als Nächstes. Das Ziel nennen, die Lösung nicht.
5. **Kapitelanfang:** Wer sind die drei, was ist bisher geschehen, was wollen sie jetzt. Vier bis acht kurze Zeilen, auch verständlich, wenn man das Kapitel direkt auswählt.
6. **Namen und Begriffe beim ersten Auftauchen erklären:** NZ 4, 23-b, Department IV, 41/78, Transfer.
7. **Abweisungen helfen weiter:** Eine verschlossene Tür oder falsche Kombination sagt, was fehlt.
8. Kurz bleiben: höchstens zwei Sätze je Sprechblase, sonst passt es am Handy nicht.

Beispiel, Kapitel 1:

| Vorher | Nachher |
| --- | --- |
| "Nine-ten bus tomorrow. One way. My sister's made up the spare bed. Last round done." – "I'd read the notice before celebrating." | "That was my last delivery, Bodo. Tomorrow at ten past nine I'm on the bus to my sister's, and I'm not coming back." – "Then you should read this before you pack. It's on the door of the Lost Property Office." |
| Stove: "Good draught. Smells of paper." | "A stove, still warm. Somebody has been burning paper in it tonight." |

## Regeln für Rätsel

- Je Kapitel **höchstens zwei Rätsel derselben Art**. Aussagen sortieren, Papiere vergleichen und Zeilen berichtigen zählen als eine Art.
- Je Kapitel **mindestens zwei Rätsel mit Gegenständen**, davon eins, bei dem ein Ding anders benutzt wird als gedacht, und eins, bei dem zwei Dinge im Inventar kombiniert werden.
- Die Idee muss aus echten Eigenschaften folgen (Salz schmilzt Eis, nasser Kleber klebt). Ein Hinweis darauf steht vorher im Raum.
- Falsche, aber kluge Versuche bekommen eine eigene Antwort. Mindestens drei je neuem Gegenstand.
- **Ersetzen statt anhängen:** Die Kapitel werden nicht länger. Für ein neues Rätsel fällt ein ähnliches Papierrätsel weg oder wird zu einem Gespräch.
- Entspannt: gleicher Weg, weniger Zwischenschritte.
- Alte Spielstände bleiben ladbar, Kapitel-IDs und bestehende Flags bleiben.
- Neue Gegenstände bekommen bis zur Lieferung von ChatGPT eine Kopie eines vorhandenen Bildes unter dem neuen Dateinamen.

## Vorschläge je Kapitel

Grundlage ist, was in den Räumen schon liegt. Bessere Ideen sind willkommen, solange die Regeln oben eingehalten sind.

| Kapitel | Neu mit Gegenständen | Dafür kürzen oder ersetzen |
| --- | --- | --- |
| 1 | Abgebrochene Kontakte mit der **Grätenpinzette** vom Fischstand aus dem Prüfmodul ziehen. Kassette hat einen Löschschutz: den noch klebrigen **Papierstreifen vom Fahrplan** über die Lücke kleben, dann nimmt sie auf | – (Kapitel 1 hat bisher kaum Gegenstände) |
| 2 | Fernschreiber hat kein Papier: die schmale **Rolle aus dem Nummernspender** passt hinein. Dampf vom warmen **Tee** löst ein aufgeklebtes Blatt in der Akte 41/78 | `empfaenger` oder `unterschrift` vereinfachen |
| 3 | Der Lenzpumpe fehlt der Hebel: die **Deichsel des Handwagens** passt. Erst wenn das Wasser weg ist, sieht man die Abdrücke | `echolot` oder `streifen` |
| 4 | Der Frachtzettel steckt im **Eisblock**: warme Arbeitslampe oder Abluft des Kühlaggregats taut ihn frei. Sonst ist das Kapitel schon abwechslungsreich | `k4-zettel` kürzen |
| 5 | **Glasscheibe** aus dem Bilderrahmen im Personalamt plus Leselampe ergibt den Leuchttisch. Die Katze schläft auf dem Ausgangsregister: **Decke** am Ofen wärmen und auf den Sessel legen, dann zieht sie um | zwei von `p5_testimony`, `p5_order`, `p5_sign`, `p5_bundle` |
| 6 | Das Protokoll ist zerrissen: **Hälfte** aus dem Papierbündel und Hälfte aus der Mappe kombinieren. Thermoskanne taut die eingetrocknete Tinte des Schreibers an | zwei von `vergleich`, `folge`, `befund`, `vermerk` |
| 7 | **Salz** von der Fischtheke taut die Eisprobe schneller und gibt die **Messingmarke** frei. Der halb geschlossene Laden bei Nissen muss auf, damit Licht auf die Hafenakte fällt | zwei von `invoice`, `memory`, `archive`, `finding` |
| 8 | **Löschblatt** aus dem Papierkorb zeigt Spiegelschrift: vor das dunkle Fenster halten und lesen. Lochzange im Dock Café locht die Auftragskarte für die Presse | drei von `claims`, `quotes`, `receipt`, `evidence`, `agenda` |
| 9 | Das Stempelkissen ist trocken: **Tintenfischtinte** von Matthes plus NZ-4-Stempel | `etikett` oder `belege` |
| 10 | Der Stundenglocke fehlt der Klöppel: **Paketschnur** plus schwerer NZ-4-Stempel. Der Stempel, der den Freitag gestrichen hat, läutet ihn ein | `aussage1` bis `aussage3` sind dreimal dasselbe: eine bleibt, eine wird ein Vorführen vor Zeugen, eine fällt weg |

## Ablauf

1. Vom neuesten Stand von `claude/confident-albattani-hrd09u` ausgehen (dort sind Kapitel 1 bis 10 auf Englisch).
2. Erst Texte des Kapitels, dann Rätsel. Nach jedem Schritt pushen.
3. Fertig heißt: Unit-Tests, `tsc`, Build und alle Browserläufe des eigenen Kapitels grün, dazu der Lauf von Anfang bis Ende laut gelesen: Versteht man jede Zeile ohne Vorwissen?
4. Kurze Meldung an den Zehn-Kapitel-Chat (führt zusammen) und an die Koordination (prüft).
