# Ein Kapitel bauen

Für alle, die parallel an Kapitel 2 bis 5 arbeiten. Zuerst lesen: [Geschichte](../geschichte.md), [Spielvertrag](../spielvertrag.md), dann Kapitel 1 als Vorlage (`src/content/`, `src/chapters/k1/`).

## Wo was liegt
Kapitel N lebt in eigenen Dateien. Ein Ordner mit `index.ts` wird automatisch gefunden, es gibt keine Liste zum Eintragen.

| Pfad | Inhalt |
| --- | --- |
| `src/chapters/kN/index.ts` | `export const chapter: Chapter`, siehe `src/chapters/types.ts` |
| `src/chapters/kN/*.ts` | Räume, Gespräche, Panels, Regeln, Rätselansichten, Schriftstücke, Requisiten |
| `src/chapters/kN/style.css` | Nur für neue Rätselansichten, Klassen mit `kN-` vorn. In `index.ts` importieren |
| `public/art/{rooms,props,items}/` | Neue Dateien mit `kN-` vorn. Vorhandenes aus Kapitel 1 darf mitbenutzt werden |
| `tools/art_kN.py` | Erzeugt die Platzhaltergrafik |
| `tests/unit/kN.test.ts` | Ketten, Reihenfolgen, Zufallstest mit Übergaben |
| `tests/e2e/kN.mjs` | `export const plan` und `export const szenarien`, Vorlage `k1.mjs` |
| `docs/kapitel/kN.md` | Rätselgraph, Lösung zum Nachspielen, offene Punkte |
| `design/handoff/KN-ART.md` | Bildauftrag an James: je Raum und Figur ein fertiger Prompt, Maße, Lage der wichtigen Stellen |

**Nicht anfassen:** `src/core`, `src/ui`, `src/render`, `src/content`, `src/chapters/types.ts`, `src/chapters/index.ts`, `tests/e2e/spiel.mjs`, `tests/e2e/run.mjs`, `docs/geschichte.md`, `STATUS.md` und alles aus anderen Kapiteln. Fehlt dort etwas, erst eine Lösung im eigenen Ordner suchen. Geht es nicht, im Kapitelbericht festhalten und der Koordination schreiben.

## Umfang
- Vier Räume, drei Ketten (je eine pro Figur, in beliebiger Reihenfolge), ein gemeinsamer Schluss, 7 bis 9 Rätsel, 25 bis 40 Minuten.
- Mindestens fünf Rätselansichten, die sich verschieden anfühlen. Keine bloßen Auswahllisten, keine Wiederholung aus Kapitel 1.
- Standard und Entspannt mit derselben Geschichte. Je offener Kette ein Hinweis mit drei Stufen.
- Jede Lösung ist aus sichtbaren Hinweisen ableitbar. Keine Sackgasse, kein Zeitdruck, kein Raten.
- IDs von Räumen, Gegenständen und Flags gelten nur im eigenen Kapitel. `content.id` ist `nebelhafen-kN`.

## Ton
Ernste Menschen in absurden Lagen. Kurze Sätze, trockene Pointen, keine Meta-Witze. Jede Figur kommentiert anders. Texte aus Kapitel 1 laut lesen, dann im selben Ton schreiben.

## Grafik
Raumplatten sind 1672×941 WebP, Palette und Regeln im Spielvertrag. Platzhalter werden mit Pillow gezeichnet: erkennbar, stimmig beleuchtet, ohne Schrift. In Bericht und Bildauftrag als Platzhalter benennen. Keine kostenpflichtigen Dienste, keine fremden Bilder.

## Fertig heißt
`npm test`, `npm run build` und `npm run e2e -- kN` laufen durch. Das E2E spielt das Kapitel in beiden Modi und in zwei Reihenfolgen komplett durch und prüft die Fenstergrößen aus `k1.mjs`. Dazu ein Lauf nur mit dem Finger auf dem Telefon, Vorlage `handy` in `k1.mjs` mit `TELEFON` und `finger(g)`. Bei jeder Rätselansicht prüft `spiel.mjs` jetzt von selbst, ob alles ins Fenster passt und die Antwort sichtbar ist. Screenshots jedes Raums und jeder Rätselansicht selbst ansehen, bei 1440×900 und 390×844. Nur berichten, was wirklich gelaufen ist.
