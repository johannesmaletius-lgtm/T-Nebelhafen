# Wave 2 — Chapter 7: an independent stock audit

**Historical handoff:** the original K7 commit’s mechanics and tests are described below. A later continuity correction aligns the repair intervals with Chapter 4; see [K7 continuity correction](PUZZLE-QA-WAVE2-K7-CONTINUITY.md) for the updated solution and exact dates.

**Parent:** `af6a7cc0cd8d58c5ba3fab27a644c033f04ffc50` (the K3 chart, K4 scales and K9 evidence changes based on Claude's `7a438ed8099b5e7f89f593fb7bd0a5bea7b5cb8a`). Only the K7 crate panel, its context and tests change in this commit. No release or merge to main.

## Why this puzzle should stay

The old board asked the player to pull three lists to `17 · 1978`. Chapter 4 has already established that crate 17 is the only original, so the third matching board adds little. This time Bodo needs **independent evidence from Matthes' books**, rather than simply trusting the department's earlier replacement slips. Her records for the other 36 have already been checked; the five remaining tags are reconstructed from two annual totals and four partial records. No new historical outcome is introduced.

The 1987 stock total says two replacements, and the 1993 total says two more with no number replaced twice. Three separate 1987 inspections cover pairs 4/9, 4/17 and 4/33; each reports precisely one replacement since 1979. The 1993 joiner's receipt covers 4/9/33 and reports two replacements since 1987. The first notes overlap because each is a different inspection, not a separate repair order. The paper explicitly says so. The 1979 corner stamps remain the canonical original manufacture years.

If crate 4 were untouched by the first inspection period, crates 9, 17 and 33 would ALL have been replaced before 1987. That would be three early replacements, impossible under the total of two. Therefore crate 4 was early; neither 9 nor 17 nor 33 was early. The second early replacement must be 23. The last receipt forces 9 and 33 to be the later replacements, leaving precisely 17 on its original 1978 wood. The known number alone cannot solve the panel: the full sequence is the evidence. This logical elimination is a different skill from the K3 map provenance, K4 numeric balance and K9 evidence comparison.

The player moves five physical-style numbered stock tags between three trays (before 1987, after 1987 and original) or the loose-tag shelf. Select any tag, assign it to another tray or lift it back. The buttons use text, not colour alone, indicate selection and count and keep keyboard/finger hit targets. Wrong answers preserve all five positions and progress flags; no per-tag confirmation or auto-removal reveals the solution. Undo, Reset and reopening retain game evidence. `a_crate`, the existing 1978/87/93 dates, original numbering, brass tag narrative, ice purchase and the later finding are unchanged. The English dialogue has a short reason for revisiting familiar evidence and no new accusation.

## Verification

- Exhaustive source test enumerates 243 full placements. Exactly one satisfies all records; 242 incorrect full reconstructions and the old three-strip answer leave serialized progress unchanged. The successful reconstruction sets `a_crate`; a restored save reaches the end. Chapter’s 30 source tests and full suite **416/416** across 22 files pass. Production TypeScript/Vite build passes.
- Browser tests at the actual entry point set a plausible but false complete arrangement, verify feedback and all five retained tags, undo a move, lift a tag back, reset and solve again through normal UI controls. The complete chapter suite covers the remaining independent investigation chains, the final finding and chapter ending. Final stable production Chromium 158: Standard **176s / 156 lines**, Entspannt **179s / 39 skipped lines** (reload after each step; native keyboard focus/Enter for audit), Handy **123s** (finger only / rotation, audit in tall portrait). Previous complete run also passed with the audit in landscape: Standard 249s, Entspannt 273s, Handy 130s. A visual contrast review prompted darker paper captions and tighter spacing; the final desktop and handset screenshots show readable captions, tags and reachable controls. No page overflow or collision reports.

## Pending independent checks

Blind first-play timing/engagement and physical-device Safari remain unverified. Only review/merge this cumulative branch against current Claude work, not the public main or an old entire branch. K7 index wheel and copy matching remain other potentially shallow puzzles. Do not equate scripted known-answer traversal times with actual player duration.
