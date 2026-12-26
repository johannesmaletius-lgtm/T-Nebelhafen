# Independent puzzle QA: candidate 62f7946 (contains spoilers)

## Verdict

**Quality gate: NOT PASS.** Source-informed review of all **58 interactive puzzle panels**: 10 D3, 26 D2, 22 D1. Three D1 matches can be explicitly tutorial and four demoted to short bridges; **15 mandatory core puzzles fail the depth target**. Do not equate clicking through an existing solution with quality. See [prioritized redesign handoff](PUZZLE-QA-REDESIGN.md).

**Technical gate: all 58 puzzle paths solved; one ancillary reset-scroll observation** (not a release approval). The exact candidate built successfully, and all **410/410 unit tests in 21 files** passed, including reachable abstract progression-state graph tests for both modes in all chapters. That graph abstracts pooled transferable items, positions and panel draft state; it proves the model's explored progression classes can reach the end, not all browser/touch/UI state or timing interleavings. Guided recovery probe through the production browser entry point: **58/58 individual panels**, **10/10 standard chapter stories reached their end**; nine passed the full inherited scenario assertions, and K7 completed with the ancillary reset-scroll diagnostic described below. The probe checks genuine real mouse clicks, a wrong attempt where the known walkthrough exposes one, click on a reachable local reset, restored initial interactive-control snapshot, unchanged flags/inventory, then replays the known solution and finishes normal chapter flow. It found 27 wrong/dirty resets, 28 wrong attempts with no captured change of controls (single choice or initial configuration), 3 initial state resets. Embedded K7/K8 boards have their own wrong/reset/alternate answer scenarios (as recorded separately).

No permanent software dead end was reproduced on the paths that finished; the evidence is not proof every unintended route is recoverable. The first K7 archive timeout was a probe bug: K7 deliberately CSS-hides the outer recovery toolbar because its embedded visible reset/undo are present. The original probe clicked hidden outer Reset. Corrected probe chooses visible embedded/outer recovery only. The corrected K7 run solved all six panels and reached the chapter ending. However, the embedded archive Reset leaves the long overlay scrolled to its prior position; the existing initial-open layout assertion then reported that it opened scrolled. This is a real P2 usability observation but not a softlock. The player can scroll and solve; the harness now distinguishes that from a true initial-open failure. K7 and K8 were re-run with candidate CSS unchanged except a temporary, local hover/focus style injection for the measured contrast correction (not a committed product change). Baseline K8 also passed without it. No gameplay or production CSS changes are in this QA branch.

### What the current tests do not establish

- No blind first-time play: the reviewer inspected panel content, expected solutions and existing test walkthrough scripts. Guided desktop testing and source inspection cannot establish engagement or 45–60-minute chapter time. A fresh reviewer must play without solutions, and record actual time/hint use.
- Individual browser recovery run is 1440×900 Standard, mouse-driven; it is not every control, every wrong answer, every keyboard path, physical phone/iPad/Safari, or every close/reopen/reload in every dirty state. Existing CI covers additional modes and sizes; do not copy those results as independent tests. Use the role instructions for the remaining blind, phone, wrong-order, interruption and dirty-reload coverage. 
- Screenshot inspection below can establish visual problems on observed frames, not complete accessibility or touch size at all viewports. V/C/L/R fields with limited coverage are marked provisional or unknown, not invented scores.

## Verified technical/visual observations

- **P1 visual quality**: K7 Archive card hover renders dark text on a dark translucent background (observed real screenshot at 1440×900). General overlay button hover rule overrides the paper card's cream background; K7-specific CSS only preserves dark text. K8 Press schedule uses same paper-card classes/rules. Fix scoped hover/focus backgrounds for paper cards, selected cream options and primary action; preserve dark foreground and visible focus outline. Actual before/after hover and keyboard-focus computed style measured in both normal chapter runs at 1440x900: original 4%-opacity fill, no image, dark foreground; scoped fix restores opaque cream gradient and dark text. The exact CSS patch was independently supplied to the release integrator. New optional visual regression in the QA harness checks actual contrast without injecting a fix (PUZZLE_QA_VISUAL=1).
- **P2**: K3 Echo Sounder renders the underlying bright cabin through a full-width horizontal band around the sonar on both before- and after-reset screenshots. It is likely a software-Chromium SVG drop-shadow compositing issue; this is a reproducible screenshot observation in this environment, not yet confirmed on physical Safari. Scope/isolate the effect or remove the unsafe filter and retest actual browser; no essential control was blocked.
- **P2 design/operability risk**: K4 crate tiny seal/rope hit target on mobile (scaled SVG); K4 41-cell freight grid and K2 narrow controls also deserve 44px touch or alternative large-input verification. Desktop walkthrough successfully clicks relevant targets. No phone-size failure claimed from this source/desktop observation.
- Uniform navy/cream pixel typography is coherent and readable on many desktop panels; visually strongest K2 facade/tea and K3 tide/trace, while K1 map/plug, K4 crate/crane, repeated document grids and numerous cycling forms are flat in comparison with detailed scenery. Avoid polishing an inherently shallow interaction rather than redesigning/removing it.
- Tall boards and chronological lists use the panel's own scroll; in some desktop screenshots the recovery footer is below the fold. Demonstrated scroll-to-reset on tested paths; persistent visible reset/clear affordance and mobile repetition needed.

- **P2**: K7 Archive embedded Reset restores puzzle cards and retains evidence, but leaves the scroll position at the bottom. Scroll to top on local reset, as the outer panel does; keep the local Reset visible. The inherited initial-open assertion failed after the reset, not during the initial actual puzzle open.

### Isolated repair verification (not the audited release commit)

The release integrator received the scoped hover/focus patch and the two embedded-reset changes separately. In a real browser fixture mounting the actual game panel builders and global game styles, after placing one record/job and clicking the visible embedded Reset, the scroll patch cleared all placements at both 1440×900 and 390×664. Phone viewport Archive scrollTop 1200→0; Press schedule 571→0; desktop both started/ended at 0. Production build with the isolated patch passed. Exact proposed reset fix: in both agency-views.ts reset callbacks after draw(), obtain root.closest<HTMLElement>('.overlay') and set its scrollTop = 0 if present. Fixture results are not a full phone playtest. A full normal-entry rerun of both locally patched chapters then completed with exit 0: Chapter 7 PASS and Chapter 8 PASS, all nine actual panels reset and solved, no reset-scroll diagnostic, and measured clue-card contrast 8.11:1 on both actual hover and keyboard-focus in each board. These are isolated repair verification results, not included in the audited original candidate's baseline totals.

## Per-puzzle matrix

D = proposed design depth score (S: source review, not blind difficulty). V = screenshot-level observation when inspected; not a device-wide rating. C = guided real click path only (G), not all possible targets. L = provisional source logic observation, not blind fairness. R = reset verification category below, not exhaustive recovery rating. 
- **WD** = wrong + changed interactive controls -> local reset restored initial -> guided solve.
- **W** = wrong submission/no changed captured controls -> local reset restored initial -> guided solve.
- **I** = initial reset -> guided solve, wrong/Undo may be tested in existing steps but no independent dirty reset claim.
- **U** = independent guided recovery incomplete. 
- All panels have the described local reset path in source (K7 internal; K8 internal and outer), but local reset is considered proven in this audit only when marked WD/W/I. 
- D1-core = P1 quality fail, D1-bridge = demote/merge/cut, D1-tutorial = narrow onboarding exception, D2/D3 = conceptually meaningful but not blind-signed-off.

### Chapter 1

| Puzzle | Role / D | V/C/R (guided or pending) | Logic and depth evidence | Suggested improvement | Recovery path |
|---|---|---|---|---|---|
| karte — Harbour map | Tutorial D1 · Tutorial only | desktop screenshot; C guided; R WD | Alignment is one direct visual match, not investigation; appropriate introduction to the manipulation family only. | Keep tutorial once; later overlays must require independent landmarks and competing plausible fits. | Drag or arrow nudge; Undo/Reset. |
| stempel — Stamp register | Tutorial D1 · Tutorial only | desktop screenshot; C guided; R W | Same NZ4, shape and rim shown on the parcel and on one row; pure visual copy. | Tutorial exception only; if retained as a core puzzle, hide the full mark under folds and combine independent partial imprints with a register entry rule. | Wrong choice stays open; Reset or choose again. |
| stecker — Parts drawers | Tutorial D1 · Tutorial only | desktop screenshot; C guided; R W | Two clues (pin count and notch) map directly to one pictured plug. | A short actor/tool lesson, not a counted main puzzle; later use a connector routing problem with constraints from separate sources. | Wrong choice stays open; Reset or choose again. |
| signal — Test module | Core D1 · **P1 quality** | desktop screenshot; C guided; R W | Two adjacent columns directly map displayed pulse pattern to three labels; standard case can be solved without interpreting a message. | Decode a missing/partial pulse, corroborate one unreliable header against actual arrival log and choose which source explains the discrepancy. | Adjust each channel; compare; Undo/Reset. |
| formular — Form 23-b | Bridge D2 · Bridge only | desktop screenshot; C guided; R WD | Infer jurisdiction and time discrepancy; low difficulty but story relevant. | Keep as brief payoff to an investigation, not additional padding. | Radio selection; Undo/Reset. |
| uhren — Three clocks | Core D2 · meaningful concept | desktop screenshot; C guided; R WD | Reconstruct actual sequence despite false recorded times; modest cross-evidence interpretation. | Keep but let timestamps be partial or relative; no need to add another date gate. | Take/remove/reposition evidence, Undo/Reset. |
| rolle — Calendar drum | Bridge D1 · Bridge only | desktop screenshot; C guided; R W | Day/date already established aloud by previous puzzle; direct transcription again. | Make calendar restoration the automatic payoff of three-clocks, or require actual mechanical relation to the drum with an independently observed offset. | Two rotating values; Undo/Reset. |
| buch — Shift Log | Core D2 · meaningful concept | desktop screenshot; C guided; R W | Contradiction between claimed delivery and held parcel; directly resolves narrative objective. | Keep; ask player to select corroborating object/evidence rather than just the suspect row. | Wrong entry remains selectable; Reset. |

### Chapter 2

| Puzzle | Role / D | V/C/R (guided or pending) | Logic and depth evidence | Suggested improvement | Recovery path |
|---|---|---|---|---|---|
| empfaenger — A parcel for ... | Core D2 · meaningful concept | desktop screenshot; C guided; R W | Read a spatial building numbering convention in reverse and identify lit window. | Keep; facade and directory clear; optionally distinguish second window from misleading wall clock. | Wrong window/room selectable again; Reset. |
| tee — A cup of tea | Core D2 · meaningful concept | desktop screenshot; C guided; R W | Calculate cooling and infer departure time rather than read a stated code. | Keep; allow clock manipulation but no timed input. | Clock increments; Undo/Reset. |
| tresor — Safe | Core D2 · meaningful concept | desktop screenshot; C guided; R W | Infer year from fifteen-year repeated calendar rather than merely enter printed number; dialing is friction. | Keep reasoning; permit keypad/direct numeric entry with equivalent tactile dial. | Wrong triple clears; start again / Undo / Reset. |
| vermittlung — Switchboard | Core D2 · meaningful concept | desktop screenshot; C guided; R WD | Reason from room directory and swapped offices; not three literal labels alone. | Keep; let one disconnected cable be inferred by a working line test (optional higher depth). | Unplug/replug cables, Undo/Reset. |
| telex — Teleprinter | Core D1 · **P1 quality** | desktop screenshot; C guided; R W | Every displayed figure appears directly on the corresponding key; sequential correctness feedback reveals one letter at a time. | Allow complete typed word before checking; reconstruct corrupt/missing characters from message format and independent recipient clue, or remove after switchboard. | Backspace and Undo/Reset. |
| dienstweg — The proper channels | Core D3 · meaningful concept | desktop screenshot; C guided; R W | Route through graph with sequence prerequisites and closed/forbidden offices; real spatial planning. | Keep; improve visual link clarity and permit alternate valid routes where they obey signatures. | One step back / Start again / Reset. |
| bescheid — The cancellation order | Core D1 · **P1 quality** | desktop screenshot; C guided; R W | Match visible complementary seal halves; only one gap and one identity per row, contents barely matter. | Require the player first choose which annex is valid using date/jurisdiction/signature, then align seals; wrong evidence must still be physically plausible. | Swap papers; Undo/Reset. |

### Chapter 3

| Puzzle | Role / D | V/C/R (guided or pending) | Logic and depth evidence | Suggested improvement | Recovery path |
|---|---|---|---|---|---|
| dalben — The Mark on the Mooring Post | Core D3 · meaningful concept | desktop screenshot; C guided; R W | Two possible tide matches; sailing time and direction exclude false earlier match. | Keep: ideal pattern of visible physical hypothesis plus independent evidence. | Range or +/-; Undo/Reset. |
| ansage — Announcement Box | Bridge D1 · Bridge only | desktop screenshot; C guided; R WD | Compose already-known ship/fact/time; repetition of tide result; direct wording. | Make it a quick payoff/interaction, not substantive puzzle; if expanded use a coded transmission grammar with ambiguity and repair. | Delete last word, Undo/Reset. |
| seekarte — Sea Chart | Core D1 · **P1 quality** | desktop screenshot; C guided; R WD | Names such as Buoy and Light plus explicit descriptions map one-to-one to chart drawings. | Hide descriptive words on selected cards and derive correspondence from seat ranges, flashing frequency, relative location and a deliberately misleading similar buoy. | Remove/reposition cards; Undo/Reset. |
| kasse — Ticket Till | Core D2 · meaningful concept | desktop screenshot; C guided; R WD | Divide total by passenger count and compare fares; demonstrates cargo deduction. | Keep; show names of fares near buttons rather than isolated A/C/D/B/S if lookup friction. | Change fare/count, Undo/Reset; past receipt is log. |
| echolot — Echo Sounder | Core D2 · meaningful concept | P2 bright cabin band; C guided; R W | Experiment with gain and range to get meaningful single trace. | Keep; visually isolate sonar SVG filter to eliminate bright horizontal band seen in Chromium (P2). | Re-adjust controls, Undo/Reset. |
| streifen — Both Strips Together | Core D2 · meaningful concept | desktop screenshot; C guided; R W | Align a known jolt then locate physical rise; interpret both traces. | Keep; use independent marker instead of reading direct Jolt-at display if made too easy. | Arrows/drag + ruler; Undo/Reset. |
| kran — Forty-One Prints | Core D3 · meaningful concept | desktop screenshot; C guided; R I | Spatial tiling under shape/occupancy constraints, one cart track intentionally left uncovered. | Keep; rotate and remove placed frames; test clutter, touch target size and intuitive placement preview. | Click frame to remove; rotate; Undo/Reset. |
| block — Writing Pad | Bridge D1 · Bridge only | desktop screenshot; C guided; R WD | Rub until all words revealed, then pick explicit storage-location line; dexterity task not deduction. | Make rubbing brief and accessible, then infer which earlier location is reachable from contradictory lines on the rubbed note; otherwise make it an automatic item action. | Undo last stroke/rub via keyboard, Reset. |

### Chapter 4

| Puzzle | Role / D | V/C/R (guided or pending) | Logic and depth evidence | Suggested improvement | Recovery path |
|---|---|---|---|---|---|
| k4-waage — Scales | Core D1 · **P1 quality** | desktop screenshot; C guided; R WD | Once balanced, all three crates use identical weights; second and third measurements are repetitive intentional story evidence. | Measure one and use a contrasting manifest/tare clue to predict which other two samples distinguish contents vs weights; verify one prediction, not repeat same solve three times. | Toggle weights, written sample Undo/Reset. |
| k4-scheibe — Cold Record | Core D3 · meaningful concept | desktop screenshot; C guided; R WD | Interpret trace, exclude signed trips and cycling, distinguish continuous heating. | Keep; highlight graph legend and improve mobile control/hit target for disc marking. | Move disc, overwrite marks, Undo/Reset. |
| k4-zettel — Fifteen Years of Freight Slips | Core D2 · meaningful concept | desktop screenshot; C guided; R WD | Filter valid slips and use set intersection to determine un-replaced crate. | Keep; 41 cells need usable touch size and zoom where necessary. | Toggle slips; Undo/Reset. |
| k4-kran — Crane | Core D3 · meaningful concept | desktop screenshot; C guided; R WD | Learn unlabelled lever effects, spatially maneuver and align with hatch. | Keep; no penalty for wrong destination; provide readable response and keyboard/touch controls. | Reverse levers; Undo/Reset. |
| k4-kiste — Crate 17 | Core D2 · meaningful concept | desktop screenshot; C guided; R W | Visual order of stacked material, safe partial disassembly. | Keep tactile payoff; small seal/rope hit target on phone is a risk, add explicit alternative accessible large targets without revealing order. | Undo restores removed layer; Reset. |
| k4-vermerk — Handling Note | Core D2 · meaningful concept | desktop screenshot; C guided; R WD | Connect signature/device credential to responsible party, not just literal name in all three. | Keep if clues genuinely independent; vary responsible parties for one decoy to prevent Quast-all rote guessing. | Change name stamps, Undo/Reset. |

### Chapter 5

| Puzzle | Role / D | V/C/R (guided or pending) | Logic and depth evidence | Suggested improvement | Recovery path |
|---|---|---|---|---|---|
| p5_papers — Two papers, one name | Core D1 · **P1 quality** | desktop screenshot; C guided; R WD | Select identical rows shown side-by-side; difference between retirement and custody is valuable, but interface only asks equality. | Ask which three differences matter legally and why, with relation to original custodian appointment; use side-by-side as evidence inspection, not click-all-identical objective. | Toggle row; Undo/Reset. |
| p5_index — Index wheel | Core D1 · **P1 quality** | desktop screenshot; C guided; R WD | Faded print explicitly gives Dept IV, 87 and W; enter the visible code. | Replace one printed field with a partial original impression and reconstruct department/year/case type from contradictory office archive indexing, or fold into p5_light without a separate gate. | Rotate either way; Undo/Reset. |
| p5_light — Against the light | Core D2 · meaningful concept | desktop screenshot; C guided; R WD | Align three distinct physical damage marks and infer copied signature from different document purpose. | Keep; visual proof of fraud works and is more meaningful than plain alignment. | Drag/arrows, Undo/Reset; wrong purpose retry. |
| p5_register — Extract from the register | Core D1 · **P1 quality** | desktop screenshot; C guided; R WD | Source beside each field, direct transcription changes wording; repeated form mechanic. | Convert to a discrepancy/evidence graph: infer number of copies and destination from separate ledger/witness; distinguish a missing purpose from a false inference. | Each line cycles, Undo/Reset. |
| p5_order — What happened to 41/78 | Core D2 · meaningful concept | desktop screenshot; C guided; R W | Use minutes, retirement details, outgoing register and resignation to order five events; evidence not simply numeric labels in cards. | Keep but ensure journal sources are quickly available while puzzle open; combine with p5_bundle if redundant. | Swap positions, Undo/Reset. |
| p5_bundle — Bodo objects | Core D2 · meaningful concept | desktop screenshot; C guided; R WD | Match each legal claim to actual evidence, including one misleading paper. | Keep if reasoning is the focus; selectable evidence content should be visible in-panel. | Reposition/remove evidence, Undo/Reset. |

### Chapter 6

| Puzzle | Role / D | V/C/R (guided or pending) | Logic and depth evidence | Suggested improvement | Recovery path |
|---|---|---|---|---|---|
| abtest — Change one thing at a time | Core D3 · meaningful concept | desktop screenshot; C guided; R W | Controlled A/B experiment separates changed header from unchanged clock/receipt. | Keep; good evidence-led causality. Could add third source only if genuinely informative. | Switch source, print test, Undo/Reset. |
| register — The index wheel | Core D2 · meaningful concept | desktop screenshot; C guided; R W | Derive MANUAL vs local/rota and shift, header already given; repeats p5 index. | Keep only if wrong sources are plausible; combine with A/B test in one causal machine panel to reduce repeated wheels. | Rotate either way, Undo/Reset. |
| folge — One Thursday, in order | Core D3 · meaningful concept | desktop screenshot; C guided; R W | Relative times across five evidence cards; reconstruct real chronology. | Keep; one of the best paper puzzles due to independent constraints. | Reorder cards, Undo/Reset. |
| uhren — The key book | Bridge D1 · Bridge only | desktop screenshot; C guided; R W | Subtract 24 from three displayed times; repeat same operation, no further inference. | Teach extended Thursday once as quick conversion payoff; replace the remaining clocks with an inconsistent witness timeline one must reconcile. | Clock adjust, Undo/Reset. |
| schilder — Three tags, three parts | Core D1 · **P1 quality** | desktop screenshot; C guided; R WD | Installed/retained/removed cards literally correspond to mounted wheel, workbench, missing hooks. | Add plausible duplicate inventory tags and use physical wear/attachment plus historical log to infer replacement; or automatic labels via inspection. | Reassign/remove cards, Undo/Reset. |
| vermerk — Note for the file | Core D2 · meaningful concept | desktop screenshot; C guided; R W | Synthesize experiment and clock evidence into cautious finding, not merely code; another form. | Keep as brief narrative payoff; require attach evidence rather than cycle successive generic lines. | Line cycles, Undo/Reset. |

### Chapter 7

| Puzzle | Role / D | V/C/R (guided or pending) | Logic and depth evidence | Suggested improvement | Recovery path |
|---|---|---|---|---|---|
| crates — The Crate That Stayed | Core D1 · **P1 quality** | desktop screenshot; C guided; R W | Same crate number and manufacture year across all three strips; exact answer already established by Chapter 4. | Remove this duplicate gate, or reconstruct provenance with missing record, contradictory number reuse, physical seal and witness rather than match 17 three times. | Rotate strips, Undo/Reset. |
| archive — Fifteen Years on Paper | Core D3 · meaningful concept | P1 unreadable hover; C guided; R I | Constrained timeline, rumour exclusion, explicitly accepts unknown relative order and both valid sequences. | Keep; exemplar for fair ambiguity. | Card relocation, embedded Undo/Reset and outer Reset. |
| years — Index Wheel, Case 41/78 | Core D1 · **P1 quality** | desktop screenshot; C guided; R W | 1978, 1979 and 15 years known from prior chapters; another wheel copying dates. | Merge into archive as a deduction with missing intermediate records, altered fiscal year and alternative ambiguous ordering; otherwise cut as redundant. | Rotate three rings, Undo/Reset. |
| copies — One Delivery, Three Copies | Core D1 · **P1 quality** | desktop screenshot; C guided; R WD | Each form explicitly names its recipient/use; match the printed line to the equivalent place. | Use a missing/duplicated receipt and physically compare carbon layers, witness custody and independent stamps to determine which record is reliable. | Reposition/remove evidence, Undo/Reset. |
| mark — The Ring in the Corner | Core D2 · meaningful concept | desktop screenshot; C guided; R WD | Match borders and infer missing third ring from copy ownership. | Keep if distinguished from K5 copied signature: partial marks and missing third should reveal an independent fact. | Drag/arrows, Undo/Reset. |
| finding — Finding on Case 41/78 | Core D2 · meaningful concept | desktop screenshot; C guided; R W | Select wording supported by sources, careful ambiguity; yet another cycling form. | Convert to hearing with evidence attribution and challenge a false conclusion rather than five similar lines. | Line cycles, Undo/Reset. |

### Chapter 8

| Puzzle | Role / D | V/C/R (guided or pending) | Logic and depth evidence | Suggested improvement | Recovery path |
|---|---|---|---|---|---|
| claims — Six claims | Core D3 · meaningful concept | desktop screenshot; C guided; R WD | Separate verified facts, reasoned assumptions and hearsay; two plausible but unsupported inferences; central theme. | Keep; source board should be reopenable within panel to avoid memory test. | Change stamps, Undo/Reset. |
| schedule — Press schedule | Core D3 · meaningful concept | hover/focus targeted probe; C guided; R I | Two-lane packing, duration and precedence, hold forbidden job, accepts alternatives. | Keep; excellent model for constraint-rich puzzles; verify reset after partial placements. | Reposition/remove jobs, embedded Undo/Reset and outer Reset. |
| proof — Proof sheet | Core D2 · meaningful concept | desktop screenshot; C guided; R WD | Critical thinking on which assertions are established; visual line replacement again. | Keep shorter as editorial payoff; bind at least one choice to actual source evidence. | Line cycling, Undo/Reset. |

### Chapter 9

| Puzzle | Role / D | V/C/R (guided or pending) | Logic and depth evidence | Suggested improvement | Recovery path |
|---|---|---|---|---|---|
| durchschlag — In triplicate | Core D2 · meaningful concept | desktop screenshot; C guided; R W | Arrange and flip physical carbon sheets, understand consequences from print; meaningful spatial/material rules. | Keep; try incorrect carbon orientation then Undo before retry. | Reorder/flip, Undo/Reset. |
| abschnitte — Only what you saw | Core D1 · **P1 quality** | desktop screenshot; C guided; R WD | Witness's source place and card content explicitly identify one matching statement per witness. | Present overlapping/partially mistaken witness testimony; reconcile precise what-each-person-actually-saw with evidence, avoiding self-evident source labels. | Reposition/remove evidence, Undo/Reset. |
| schieber — Time slide | Core D2 · meaningful concept | desktop screenshot; C guided; R W | Align two different date systems then infer parcel location in the 00:15 log. | Keep only the parcel-location inference; avoid a third tutorial converting 24h time. | Drag/arrows, Undo/Reset, choose again. |
| blaetter — Fifteen pink sheets | Core D1 · **P1 quality** | desktop screenshot; C guided; R WD | Every sheet explicitly says tomorrow; identify unchanged entry; optional compare pin helps but only one obvious field. | Require reconcile a small set of nonidentical years, changes in signatures and weights, then select which field/entry proves the repeated fraud, rather than a single repeated word. | Previous/next/range, pin/unpin, Undo/Reset. |

### Chapter 10

| Puzzle | Role / D | V/C/R (guided or pending) | Logic and depth evidence | Suggested improvement | Recovery path |
|---|---|---|---|---|---|
| aussage1 — First statement | Core D2 · meaningful concept | desktop screenshot; C guided; R WD | Identify false testimony and link proof, decent evidence courtroom interaction. | Keep; expand by using witness contradictions and multiple acceptable proof paths, rather than three choices, if central climax. | Change statement/evidence, Undo/Reset. |
| verlustmeldung — Loss report | Core D2 · meaningful concept | desktop screenshot; C guided; R W | Synthesize reference, loss date, what happened, withdrawal and present date; form completion repeats earlier mechanic. | Make it a short narrative payoff after courtroom proof; do not extend with more line cycling. | Line cycles, Undo/Reset. |
| tagesrad — Day wheel | Core D1 · **P1 quality** | desktop screenshot; C guided; R WD | 24 teeth directly corresponds to one tooth/hour; four wheels; actual gear drawing is decorative. | Replace with linked two-stage gearing: plaque gives a cycle, gear sizes/transmission ratio and a missing tooth/ratchet constrain choice; test simulated complete day, detect a plausible wrong output, reverse and retry. | Select replacement wheel; Undo/Reset, wrong test waits for animation. |
| zeit — Eight sharp | Core D2 · meaningful concept | desktop screenshot; C guided; R W | Synchronize three devices with distinct delays, observed visual result after a test. | Keep; add an independently determined delay for one channel only if necessary, never real-time reaction or unbounded waiting. | Three sliders/arrows, Undo/Reset, retry without loss. |

## Reproduce the independent tests

Run npm run build && npm test then CHROMIUM_EXECUTABLE=/path/to/chrome E2E_WORKERS=2 node tests/e2e/puzzle-qa.mjs (omit env var if Playwright Chromium installed). The probe uses actual chapter scenarios and screenshots; not blind. Run only a chapter with final argument 7, for example. To test the proposed visual repair without injecting CSS, set PUZZLE_QA_VISUAL=1 and run chapters 7 and 8; the optional regression measures actual hover/focus contrast of the clue cards. All screenshots are generated into ignored tests/e2e/shots/pqa-k<chapter>-<panel>.png files.

Captured browser-run outcomes (including the initial harness-only timeout):

- K1:karte PASS wrong-dirty-reset and solved
- K1:stempel PASS wrong-reset and solved
- K1:stecker PASS wrong-reset and solved
- K1:signal PASS wrong-reset and solved
- K1:formular PASS wrong-dirty-reset and solved
- K1:uhren PASS wrong-dirty-reset and solved
- K1:rolle PASS wrong-reset and solved
- K1:buch PASS wrong-reset and solved
- K1 standard chapter PASS
- K2:empfaenger PASS wrong-reset and solved
- K2:tee PASS wrong-reset and solved
- K2:tresor PASS wrong-reset and solved
- K2:vermittlung PASS wrong-dirty-reset and solved
- K2:telex PASS wrong-reset and solved
- K2:dienstweg PASS wrong-reset and solved
- K2:bescheid PASS wrong-reset and solved
- K2 standard chapter PASS
- K3:dalben PASS wrong-reset and solved
- K3:ansage PASS wrong-dirty-reset and solved
- K3:seekarte PASS wrong-dirty-reset and solved
- K3:kasse PASS wrong-dirty-reset and solved
- K3:echolot PASS wrong-reset and solved
- K3:streifen PASS wrong-reset and solved
- K3:kran PASS initial-reset and solved
- K3:block PASS wrong-dirty-reset and solved
- K3 standard chapter PASS
- K4:k4-waage PASS wrong-dirty-reset and solved
- K4:k4-scheibe PASS wrong-dirty-reset and solved
- K4:k4-zettel PASS wrong-dirty-reset and solved
- K4:k4-kran PASS wrong-dirty-reset and solved
- K4:k4-kiste PASS wrong-reset and solved
- K4:k4-vermerk PASS wrong-dirty-reset and solved
- K4 standard chapter PASS
- K5:p5_papers PASS wrong-dirty-reset and solved
- K5:p5_index PASS wrong-dirty-reset and solved
- K5:p5_light PASS wrong-dirty-reset and solved
- K5:p5_register PASS wrong-dirty-reset and solved
- K5:p5_order PASS wrong-reset and solved
- K5:p5_bundle PASS wrong-dirty-reset and solved
- K5 standard chapter PASS
- K6:abtest PASS wrong-reset and solved
- K6:register PASS wrong-reset and solved
- K6:folge PASS wrong-reset and solved
- K6:uhren PASS wrong-reset and solved
- K6:schilder PASS wrong-dirty-reset and solved
- K6:vermerk PASS wrong-reset and solved
- K6 standard chapter PASS
- K7:crates PASS wrong-reset and solved
- K7:archive PASS initial-reset and solved
- K7:years PASS wrong-reset and solved
- K7:copies PASS wrong-dirty-reset and solved
- K7:mark PASS wrong-dirty-reset and solved
- K7:finding PASS wrong-reset and solved
- K7 standard chapter story FINISHED, ancillary reset-scroll assertion reported
- K8:claims PASS wrong-dirty-reset and solved
- K8:schedule PASS initial-reset and solved
- K8:proof PASS wrong-dirty-reset and solved
- K8 standard chapter PASS
- K9:durchschlag PASS wrong-reset and solved
- K9:abschnitte PASS wrong-dirty-reset and solved
- K9:schieber PASS wrong-reset and solved
- K9:blaetter PASS wrong-dirty-reset and solved
- K9 standard chapter PASS
- K10:aussage1 PASS wrong-dirty-reset and solved
- K10:verlustmeldung PASS wrong-reset and solved
- K10:tagesrad PASS wrong-dirty-reset and solved
- K10:zeit PASS wrong-reset and solved
- K10 standard chapter PASS
- CHAPTER K7 FAIL Schritt b_board: locator.click: Timeout 15000ms exceeded. (initial harness issue; see note above)
- CHAPTER K7 FAIL Rätsel archive öffnet sich verrutscht (post-reset scroll diagnostic; all six K7 puzzles and end reached)
- CONTRAST_BEFORE K7:archive {"background":"rgba(231, 170, 101, 0.04)","image":"none","color":"rgb(27, 34, 48)","focused":false,"hovered":true}
- CONTRAST_AFTER K7:archive {"background":"rgba(0, 0, 0, 0)","image":"linear-gradient(145deg, rgb(243, 229, 199), rgb(215, 200, 164))","color":"rgb(37, 49, 50)","focused":false,"hovered":true}
- CONTRAST_FOCUS K7:archive {"background":"rgba(0, 0, 0, 0)","image":"linear-gradient(145deg, rgb(243, 229, 199), rgb(215, 200, 164))","color":"rgb(37, 49, 50)","focused":true,"hovered":false}
- CONTRAST_BEFORE K8:schedule {"background":"rgba(231, 170, 101, 0.04)","image":"none","color":"rgb(27, 34, 48)","focused":false,"hovered":true}
- CONTRAST_AFTER K8:schedule {"background":"rgba(0, 0, 0, 0)","image":"linear-gradient(145deg, rgb(243, 229, 199), rgb(215, 200, 164))","color":"rgb(37, 49, 50)","focused":false,"hovered":true}
- CONTRAST_FOCUS K8:schedule {"background":"rgba(0, 0, 0, 0)","image":"linear-gradient(145deg, rgb(243, 229, 199), rgb(215, 200, 164))","color":"rgb(37, 49, 50)","focused":true,"hovered":false}
