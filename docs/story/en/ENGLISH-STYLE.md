# Nebelhafen: Tomorrow Is Cancelled
**Canonical game language: English. Unified ten-chapter story uses Claude’s 1978 missing-lamp premise (see TEN-CHAPTERS.md).** Owner direction 24 December, 15:16 CET supersedes earlier German drafts. All player-facing strings, not just character dialogue. Nebelhafen is a fictional North German harbour town, 1993; its proper name remains. The story is in English, with a lightly British-inflected coastal register (harbour, parcel, mum if appropriate). Keep proper names and internally stable IDs. Avoid Americanising the setting or serving German grammar in English punctuation.

## Story voice
Write precise, human sentences. A joke should reveal something about its speaker, the town, or the logic of a procedure. Ordinary people treating an absurd situation as routine are funnier than everyone performing a joke. Allow silence and earnest lines. No stock dramatic fragments, no constant quips, no AI-style “not X but Y” peppered everywhere, no forced heroic metaphors.
- **Mara Fink:** practical, quick, direct. Courier's eye for deliveries, real addresses, actual signatures. Understatement.
- **Bodo Klee:** retired clerk; formal and precise yet genuinely kind. He notices logical exceptions, remembers the people behind paperwork. Not foolish.
- **Ada Voss:** radio technician; concise, specific. She separates measurement from inference, explains to ordinary people, admits when she doesn't know. Her rare jokes are dry.
- **Miss Tidemann** (the English UI can use Miss Tidemann, never "Fräulein" everywhere): deeply competent, institutionally constrained. Doesn't speak nonsense unless a rule forces it.
- **Schenk:** meticulous harbour watchman; describes what he saw rather than what he believes. Thermos and elderly tape player.
- **Alwin Rux:** night porter, reasonable once he has a rule he can follow. **Helene Jürgens:** personnel clerk who hates signing something before checking it. **Swantje Boysen:** ferry captain, calm, direct. **Hendrik Möller:** deckhand, concerned for his crew. Names stay unchanged.
- The mystery is strange because of real contradictory observations, not because the prose keeps claiming that everything is mysterious.

## Terminology (consistent everywhere)
| German draft | English runtime |
|---|---|
| Nebelhafen – Morgen fällt aus | Nebelhafen: Tomorrow Is Cancelled |
| Hafenplatz | Harbour Square |
| Fundbüro | Lost Property Office |
| Funkwerkstatt | Radio Workshop |
| Hafentor | Harbour Gate |
| Leuchtturm | Lighthouse |
| Rathausfoyer | Town Hall Lobby |
| Personalamt | Personnel Office |
| Registratur | Records Office |
| Rathausinnenhof | Town Hall Courtyard |
| Kai 2 | Pier 2 |
| Henriette Fahrgastraum | Henriette: Passenger Lounge |
| Henriette Brücke | Henriette: Wheelhouse |
| Anlegerbüro | Ferry Office |
| Schuppen 7 | Shed 7 |
| Alte Mole 4 | Old Pier 4 (historical address; use same in every real clue) |
| Abteilung IV, Seezeichen | Department IV, Navigation Aids |
| Wartungsnachweis 23-b | Maintenance Certificate 23-b |
| Zeitabweichung | Time discrepancy |
| Stempel NZ 4 | NZ 4 stamp (keep literal identifier on relevant UI and case records) |
| Fahrplan / Schichtbuch | Timetable / Shift Log |
| Senderkalender | Signal Codebook |
| Prüfmodul / Prüfstecker | Test module / Test plug |
| Beleg, Erkenntnis, Vermutung | Evidence, finding, hypothesis (never treat hypothesis as fact) |
| Ansehen / Nehmen / Benutzen / Reden / Öffnen / Geben | Look / Take / Use / Talk / Open / Give |
| Standard / Entspannt | Standard / Relaxed |
| Weiter / Schließen / Zurück / Beenden | Continue / Close / Back / Quit |
| Notizbuch / Wege / Zeigen / Menü | Journal / Map / Show hotspots / Menu |
| Neu / Fortsetzen / Speichern / Laden | New game / Continue / Save / Load |

24-hour times stay. Dates displayed as **Thu 11 Nov 1993**, **Fri 12 Nov 1993**. Short wheel labels THU / FRI, 11 / 12; don't use ambiguous 11/12 format in prose. Evidence and clues are English DOM text, not painted into assets. English dates and labels must match solution options, document contents and journal entries. Internal IDs (mara, bodo, ada, A1, b_ein, route H-41, NZ 4, P-118, R-118, E-7, old save slots) remain stable, even if German. Do not silently erase the existing pilot saves.
## Joke localisation
"Morning cancelled in triplicate" works because of the bureaucracy, not the German sentence structure. Replace untranslatable puns, don't explain them. An example in the Records Office:
Miss Tidemann: "The counter is closed."
Mara: "You're sitting behind it."
Miss Tidemann: "I'm reviewing our opening hours."
Mara: "When will the review be finished?"
Miss Tidemann: "During opening hours."
Bodo, quietly: "She's got us there."
The joke is complete, the scene can continue with a meaningful question.
## Completeness QA
- Include menu/title/tutorial/settings, six verbs, item names/descriptions, character labels, all 5/9/13 room names, hotspots and interaction feedback, transcript and journal, popup documents, panel inputs/options/feedback, hint stages, end screen, aria-labels and help; localized text in mobile layout must not get cut.
- Hardcoded pixel-art room plates may contain incidental German town signage (e.g. Fundbüro) because the story takes place in Germany; no German words required to solve puzzles. Overlay real English labels for any usable clue. For the entire game English presentation, also supply localised front-facing sign labels as separate readable layers where practical, not by regenerating a full room; original artwork stays intact. If visual signage is necessary for navigation, use explicit English overlay.
- Screenshot each puzzle, test English choices and the two difficulty modes (all IDs unchanged), reopen all documents, reload old saves, verify no German player-facing text remains. Internal data IDs, comments, and developer documentation may be German, but new authored content is English.
- Existing P1 German source patch contains useful visual and continuity fixes; translate its intended meaning instead of applying German prose verbatim. Source/graphics branch private; no publication without Jo.
