# Wave 2: Chapter 9 — a receipt is not a freight record

Base: `7a438ed8099b5e7f89f593fb7bd0a5bea7b5cb8a` (Claude's `claude/bold-fermat-k1s74u`, after the first redesign wave). This package owns only the `blaetter` panel in K9, its hints, styles, and tests. Do not copy the whole old pre–wave-one branch on top of Claude's work.

## Implemented

The old board consisted of fifteen pages with the same literal `Delivery: tomorrow` field; clicking that row on the first page completed the objective. The new board asks Bodo to compare the original 1979 record with **any** later page, infer the relationship between the two recorded loading and unloading weights, mark the two fields proving lack of documented handover, and present a conclusion. The two evidence rows are unordered; their identifiers are normalized. The early note stays pinned next to the active one on an actual pink paper comparison board, not in a second modal. The signature is explicitly readable as an unsigned field. A changed year clears the weight inference so it must refer to the current pair. No reaction-time or arithmetic-entry trap; all evidence remains at hand.

There is exactly one supported *type* of conclusion: repeated freight was recorded, but no delivery of the lamps is documented. Every later sheet has a positive weight loss differing from 1979, so all fourteen later years are acceptable. Dates and signatures are not invented. The record's original content and the following dialogue/initials reveal are preserved. No new inventory or prerequisite; `M`, parcel transfer, `k5-durchschlaege`, and chapter completion remain unchanged. Previously solved saves still carry `M`; an unfinished draft can be cleared or rebuilt on reopening without consuming evidence.

Wrong interpretations leave selections in place and show relevant, non-oracular evidence feedback. A selected line can be removed or replaced; Undo covers pin, navigation and every answer selection; the shared Reset rebuilds the board. The former one-field shortcut cannot solve the core validator. Hints are split into delivery and evidence stages; no answer is exposed in the journal objective.

## Verification

- `npm run build` green; `npm test` **413/413** passing in 22 files.
- `tests/unit/k9.test.ts` checks all 188 wrong complete answer combinations, order-independent proof pair, all 14 later-year comparison candidates, former one-row shortcut, unchanged serialized state on wrong answers, normal M and item retention on solve.
- First real-browser Standard 1440 × 900 full Chapter 9 guided run passed (159 dialogue lines, 65 s), including normal entry, wrong answer, retained draft, Undo, Reset and successful re-solve to chapter end. Screenshots of actual pink paper and selected evidence inspected; comparison is readable, normal vertical scrolling used to reach confirmation controls.
- Final real-browser full-chapter Standard and touch-only scenarios both PASS: 1440 × 900 in 67 s (159 dialogue lines), 390 × 664 handset in 94 s with rotation to 844 × 390 before returning to portrait. Both traverse the new board via wrong proof, Undo, Reset and successful re-solve. Actual handset screenshots inspected: paper and answer controls remain readable, the vertical scroll is reachable, no layout/console errors in these scenarios. Physical Safari and blind difficulty remain untested.

## Integration / independent approval still needed

This is a candidate, not an independently blind-reviewed D2 score, a release, or a full 45–60-minute chapter timing measurement. Review later-year comparison while scrolling on actual iPhone/iPad Safari, then player-test without solutions. If Claude's branch moved, apply only these K9 paths; retain all existing responsive and first-wave changes. Do not merge straight into main or change the Pages branch from this candidate.

The next separate redesign should target K9 `abschnitte` (distinguish witness's contemporaneous observation from hearsay, use a corroborating record and preserve b_teile), or K3 `seekarte` (six correspondences must prove more than names that resemble obvious pictured shapes), as described in `PUZZLE-QA-REDESIGN.md`. K7 `crates` and `copies` still need a substantive reduction of repetitive lookups. Do not duplicate the already implemented K10 day wheel, K1 signal, K2 teleprinter/cancellation, K5 legal/paper investigation, and K7 index-wave work on Claude's branch.
