# Wave 2: Chapter 4 — test a hypothesis, do not repeat three readings

**Parent:** `e17c5c95acf80df5d077456a949487ea4843e54c`, the tested K9 evidence package on top of Claude's `7a438ed8099b5e7f89f593fb7bd0a5bea7b5cb8a`. The K4 commit has no K9 edits. If cherry-picking into an advanced integration branch, preserve both packages and avoid overwriting new Claude work.

## What changed

The old scales required 20+10+2+1 and three repeated clicks, with the same 33 kg balance for all three crates. The new panel retains a tactile brass-weight beam scale and the original conclusion but turns it into a hypothesis test:

1. Physically weigh crate 23 on its **removable Fish Hall carrier tray**. The scale with brass weights balances at 41 kg. That misleadingly matches the manifest's 41 kg declaration.
2. The tray's 8 kg tare is stamped on the scale artwork and in the inspection record. The original freight manifest now explicitly excludes hall carriers. Subtract the empty tray, not the crate, to find 33 kg. The tray is not shipped with the crate and does not change the original 33 kg evidence.
3. Test the hypothesis of equal crate weights. The two other trays are 4 and 6 kg; predict the loaded totals before touching the scale. The choices contain four consistent hypotheses as well as many inconsistent ones; 33 → 37/39 is uniquely valid. A different hypothesis may be internally consistent yet physically wrong. A wrong balance gives its tilt direction, not the answer. Player may check either crate first; Matthes corroborates the other predicted balance. Both need to level before signing.
4. Draw the justified conclusion: the crate weights are alike and disagree with the individual declared weights. Weight alone cannot prove their contents; the later reveal stays meaningful. Updated contextual item reaction and dialogue avoid overclaiming identity of the contents.

No new world prerequisite or item, no story alteration to the original 41/78 figures or ice reveal, no gameplay music added. Existing `A` and `k4-protokoll` (Bodo) remain the only progression outputs; a completed older save continues normally. Wrong attempts, undo, reset, reopening, either choice of sample, and relaxed mode remain recoverable. The old equal-gross one-click answer cannot complete the core panel. The UI shows the physical beam, legible tray label, actual brass total and direction, paper record, large touch controls, independently recorded check results and conclusion. Correctly recorded balance and check evidence stay intact through a rejected conclusion; a changed hypothesis invalidates previous tests.

## Verification

- Build successful; all **415/415** unit tests pass on the combined K9+K4 candidate.
- `tests/unit/k4.test.ts`: all 383 incorrect complete answers rejected with unchanged serialized state, no Weighing Record item until valid; old direct equal-gross shortcut rejected. Both choices of reference sample support the same unique correct hypothesis, all four hypotheses tested against the physical balance formula, and a restored completed save reaches the normal chapter ending.
- Actual full Chapter 4 browser runs on identical puzzle logic, UI and tests (before two wording-only dialogue corrections): Standard 1440 × 900 PASS (126 s, 148 dialogue lines); simulated finger-only handset 390 × 664 PASS (189 s, rotation to 844 × 390 and back). Both choose different first samples, test a consistent wrong hypothesis, Undo, Reset, re-solve and reject an overclaiming conclusion without discarding the measured evidence. Actual desktop and handset screenshots inspected: scale, tray tare, paper record and large controls readable; scrolling to the conclusion works. The last two dialogue lines were then tightened without touching the rules or view, and the final exact combined build and 415 unit tests passed again. Exact final browser regression: Standard PASS (157 s, 148 dialogue lines); Entspannt PASS (175 s, reload/continue after every step). Exact final touch-only handset regression also PASS (109 s, rotation and return). Final exact candidate therefore passes all three full browser paths. The actual screenshots confirm readable scale and conclusion; physical Safari remains untested.
- Built artifact and newly changed text checked for private contact patterns and secrets before branch creation. No public/lived release attempted.

## Remaining work

A guided solve and screenshots are not an independent blind-test D score, human timing measurement, or physical iPhone Safari approval. Test both hard and relaxed routes in real browsers without foreknowledge; validate accessibility and large text across viewport sizes. The K4 ledger now clearly separates carrier tare from crate weight; retain this distinction if later dialogue is edited. Next Wave-2 focus: K3 Sea Chart (use independent navigation/numbering constraints rather than already-matching names) or K9 witness corroboration. K7 crate/copies consolidation remains separate.
