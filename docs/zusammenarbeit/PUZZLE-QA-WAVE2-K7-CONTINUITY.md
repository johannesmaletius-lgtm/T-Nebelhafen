# Cross-chapter continuity: the five crate numbers, Chapter 4 → Chapter 7

**Parent:** `a2570e8ad39b1b7a7382852548d085301db1901a` (latest K9 witness work and earlier Wave 2 puzzles). This narrow patch follows the K7 audit commit, which deliberately inherited the original K7 year order. It corrects a pre-existing story discrepancy, not an engine failure.

## What the actual earlier evidence establishes

Chapter 4 `src/chapters/k4/docs.ts` lists repair slips for consignment **41/78**, excluding the unrelated 17/83 slip. The three relevant bands are 1979–83, 1984–88 and 1989–92. In the original K7 panel's three direct strips, the five crates had the following years of manufacture:

| Crate | Original 1979 list | Old K7, 1987 | Old K7, 1993 | K4 repair band | Corrected K7 audit |
|---|---:|---:|---:|---|---|
| 4 | 1978 | 1983 | 1983 | 1984–88 | after 1987 (compatible year 1988) |
| 9 | 1979 | 1979 | 1991 | 1979–83 | by 1987, i.e. in the first band |
| 17 | 1978 | 1978 | 1978 | none for 41/78 | original |
| 23 | 1978 | 1987 | 1987 | 1989–92 | after 1987, i.e. in the third band |
| 33 | 1979 | 1979 | 1989 | 1979–83 | by 1987, i.e. in the first band |

Four old K7 replacement years disagree with the actual K4 file. The corrected audit gives credible intervals, rather than inventing unavailable individual manufacture dates. For 4 the intersection of 1984–88 and after 1987 establishes 1988. The first inventory's burned-in dates and the original crate 17 remain unchanged, as do the other 36 recorded replacements, later brass tag, objection and story flags. K9's separate witness commit also corrects the already-opened crate 8/17 dialogue; neither correction changes who is responsible or the mystery's resolution.

## Same reasoning, corrected chronology

The three overlapping **1993** inspection slips now each count exactly one replacement after 1987 among pairs 4/9, 4/17 and 4/33. There are exactly two later replacements overall. If 4 had not been replaced in that later period, all three partners would have been, contradicting the tally. So 4 was late, and 23 must be the other late replacement. The 1987 joiner’s receipt says two replacements among 4/9/33 before that inspection. Since 4 was late, the earlier pair must be 9/33. Therefore 17 is the only original. All clues remain in the panel, no added solution text outside opt-in hints, no new gate. Same movable tags/undo/reset and wrong-answer behavior.

The cross-chapter test reads K4's actual `ZETTEL` data; each corrected K7 replacement category must intersect the relevant earlier repair-date band, and the original crate must have no replacement entry for case 41/78. The existing exhaustive K7 test still requires precisely one full reconstruction among 243 combinations and preserves state on all 242 wrong ones. Cross-chapter K4/K7/K9 test group **78/78**; complete suite **418/418 across 22 files**; TypeScript/Vite production build passes. Actual stable Chromium 158 K7 completion: Standard 174s/156 lines, Entspannt 173s/39 skipped lines (reload each step plus keyboard audit), Handy 119s finger only with rotation and portrait audit, all PASS. The corrected desktop and phone boards were inspected visually. No collision/overflow reports. These scripted traversal durations do not establish blind play time or physical-device Safari compatibility.
