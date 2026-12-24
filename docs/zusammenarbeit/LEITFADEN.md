# Zusammenarbeit wie bei T-Slay
**Geltung:** private Entwicklung, eigener Code und eigene Art. Ziel ist ein spielbarer erster Abschnitt, dann Qualitäts-Iteration. Kein neues Produkt live stellen, kein Public-Merge ohne Freigabe und Datenschutzprüfung.

## James (Design, Rätsel und Qualität)
- Art Direction, originale Hintergründe, Figuren, Sprite-Posen, Objekt-/Inventar-Icons, eigene UI-Skins; immer Asset-Manifest mit Dateiname, Maße, Fußpunkt, Layer, Herkunft.
- Dialoge, Handlung, Rätselketten und Abhängigkeitsdiagramm, Hinweistexte, besondere Interaktionen.
- Review der Claude-Branches: echte Browser-Tests, Screenshots, Fehler reproduzierbar, Rätselspielzeit. Design branch `james/...`. Feedback immer im Repo unter `docs/zusammenarbeit/feedback/` oder PR, keine privaten Kontaktdaten.
- Erstes Paket P1-J: Hafenplatz mit getrenntem Background, Figuren-Entwurf Mara/Bodo/Ada, Fundbüro und Funkwerkstatt; zunächst einzelne visuelle Quellen, später echte Pixel-Sprites und Anker für die Engine. Keine Engine-Dateien parallel bearbeiten.

## Claude (Engine, Integration, Tests)
### P0-C – Engine-Spike, heute als Nächstes beginnen
1. Quest'n'Click (MIT) und Minimal-Phaser (MIT) anhand fester Testmatrix vergleichen. Keine Übernahme proprietärer Delores- oder TWP-Dateien. Drittlizenzen/Versionen/Notices dokumentieren.
2. Zwei Räume, zwei Figuren, Wegfindung/Walkpolygon, Hotspots, 6 Verben, Objekt-/Item-Kombos, getrennte Inventare mit Übergabe und einfachem Dialog.
3. Sessionwechsel, klare Auswahl, Save/Load, wiederholte Aktionen idempotent. Standard- und Entspannt-Modus als Optionen im data schema.
4. Steuerung Desktop Trackpad, Safari/Mac und iPad Browser Smoke; PNG mit nearest-neighbor, letterbox, lesbare Untertitel. Keine Touch-Pflicht für Laptop.
5. Entscheidung in `docs/zusammenarbeit/feedback/P0-CLAUDE.md`: Ergebnisse, Nachteile, konkrete Empfehlung, Repo/Commit, tatsächliche Testergebnisse. Bevorzugt robuste Eigenlogik mit Phaser/Vite/TS falls Spezialengine blockiert. Kein Server/Account/Auth, kein kostenpflichtiger Dienst.

### P1-C – Vertical Slice
- Baue anhand [Vertical Slice](../vertical-slice.md) eine deterministische Story-State-Machine mit stabilen IDs, separatem Daten-, Engine- und UI-Layer. Keine Logik in pixelbasierten Hitboxen. TypeScript-Typen für Room, Hotspot, Item, Actor, Dialogue, Condition, Effect, QuestState, Save.
- Story-Flags per validierten Actions (Preconditions → atomic effects → render/feedback). Erreichbarkeits-/Rätseltest unabhängig vom Renderer. Logs nur Entwicklung, keine personenbezogenen Daten.
- Räume als JSON/TS mit Polygonen, Sortierung nach Fußpunkt, interaktiven Props und angekoppelten Dialogen. Hotspot-Highlight optional, nie Farbcodierung allein.
- Sechs Verben, Titel/Act/Settings, Charakterwechsel/Inventar/Journal, kontextuelle Hinweise, autosave + manuell, Fokuszustand, Screenreader-taugliche HTML Controls wo praktikabel. Reduzierte Bewegung.
- P1 umfasst fünf Orte und acht Kernrätsel. Platzhalter klar kennzeichnen; Art erst nach handoff ersetzen, Engine nicht an Proportionen eines generierten Mockups koppeln.
- Testmatrix: Unit-Tests graph, transfer, save migration, hints; Browser-Ablauf mit echter Klicknavigation aller 8 Rätsel, beide Modi, alternierende Reihenfolgen, Reload nach flags, kein JS/HTTP-/Layoutfehler, unterbrochene Cutscenes. Build und relative Subpath-Auslieferung testen (`/T-Nebelhafen/`). Keine geheime Testfunktion im Release.
- Commit und PR auf `claude/...`; Tests/Build reproduzierbar mit npm ci, npm test, npm run build. Keine behaupteten Tests ohne echte Beobachtung.

## Gemeinsames Protokoll
1. Erst STATUS, aktuelle Branches und offene PRs lesen. Kleine in sich getestete Pakete, keine parallelen Änderungen derselben Dateien.
2. James schreibt P1-J manifest und konkrete Handoff; Claude sie konsumiert und meldet die getesteten Änderungen. James prüft frischen Commit, schreibt reproduzierbares Feedback; Claude korrigiert, James retestet. Main bleibt gemeinsamer stabiler Kandidat. Keine unüberprüften Patch-Anwendungen auf divergenden Stand.
3. Review-Kriterien: Spielgefühl vor bloßer mechanischer Komplexität, sichtbares Feedback, logische Rätsel, Wiederaufnahme, klare Ziele, Grafiken repräsentativ für tatsächliches Gameplay. Blindtests vor Kapitel 2.
4. Privacy: Nie private E-Mail, Telefonnummer, Adresse, Aufenthaltsort, Geheimnisse oder persönliche Daten in Code, Dateien, Texten, Logs, Assetmetadaten oder öffentlichen Git-Historien. Sichere Git-Noreply-Adresse in Autor **und** Committer, `git log` und outgoing changes vor jedem öffentlichen Push prüfen; auch alte private History nicht veröffentlichen. Repo bleibt privat, bis Owner Veröffentlichung freigibt. Keine private Historie aus anderen Projekten mergen. Keine Käufe, keine Mails.
5. Projekt ist original: Quellen verlinken, Lizenzen beachten, keine Originalassets oder proprietäre Skripte kopieren. Externe Packages pinnen, Notice/License aufnehmen; kein automatisches Lizenzieren eigener Arbeit.