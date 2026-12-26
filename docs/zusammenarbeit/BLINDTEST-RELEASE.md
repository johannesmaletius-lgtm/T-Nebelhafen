# Nebelhafen: release acceptance and first-time playtest

The game is a browser adventure with ten complete chapters. Automated walkthroughs can prove solvability and regression coverage, but **cannot prove that a new player understands the clues, cares about the characters, enjoys the puzzles, or takes 45–60 minutes per chapter**.

## Human test (no spoilers)

- Play on Standard, choose New game, keep the same save between chapters. Do not read the solutions or repository. A second tester can use Relaxed. Test on a laptop and at least one real iPhone/iPad with Safari.
- Note start and finish time for each chapter, excluding breaks. Record which puzzle caused the longest pause and what you thought the clue meant. Use an optional hint if genuinely stuck; record only which level (small, clearer, solution). Don't force a 45-minute chapter by refusing a hint for an arbitrary period.
- After each chapter: what did you learn? What question do you want answered next? What did each playable character want? Which puzzle or joke felt good? Which object or action looked possible but didn't work?
- On mobile, rotate once mid-chapter; check the verb bar, inventory, dialogue and overlays, close/reopen the browser, then continue. Turn sound off and on and respect your device's motion preference.
- After the ending: explain in your own words why Friday was cancelled and how the evidence resolves the case. Which scene do you remember? Was the ending worth the journey?

| Chapter | Active minutes | Longest stall | Hint level | Favourite | Confusion/bug |
| --- | ---: | --- | --- | --- | --- |
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |
| 6 | | | | | |
| 7 | | | | | |
| 8 | | | | | |
| 9 | | | | | |
| 10 | | | | | |

## Gate

1. Unit tests and build pass; no private data in public files or commit metadata.
2. All ten chapter walkthroughs in both modes and available browser layouts pass, particularly normal 844×390 and rotated tall portrait in chapters 2 and 7.
3. Actual artwork: every room hotspot still corresponds to its depicted object; no duplicate misleading inventory icons, no inherited background from a different location. Readable English labels. Sound can be disabled and never blocks input.
4. First-time human playtest completed. Fix confusing clues and pacing, not by padding or artificial delays. Report measured playtime honestly; 45–60 minutes is a target, not a result.

No tracking service is needed. The tester can fill this table locally. Keep any feedback anonymous in public GitHub.
