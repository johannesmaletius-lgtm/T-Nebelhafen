# P4-J — Fish Hall, Cold Store, Crane Office, Harbour Accounts
English game content. Actual target branch clause nebelhafen-k4 at c3c5656345f5ce29957e518358b7be97abcb6164. All four background filenames exactly match the existing stage's plate names, 1672×941 original hand-painted pixel-art style, no necessary clues baked. **Do not replace your actual puzzle mechanics.** Preserve 33kg, crate 17, 41/78, temperature disc and delivery slips; see [English chapter 4](../../docs/story/en/04-FRESH-CARGO.md) for updated dialogue, chronology, added evidence deductions, ten-chapter pacing.
- NPC original transparent busts: design/p4-props/matthes.png (185px wide) and quast.png (175px wide). Matthes behind the fish counter around (487,480), Quast behind office desk around (1085,514). Adjust exact depth/position in actual renderer; all portraits match earlier character language.
- Crate 17 closed/open PNGs: same nominal 180px width, same bottom anchor, open lid taller. **Only reveal ice when actual EIS flag is set**. Before d_kran no crate 17. Baked boxes elsewhere are generic stock, not crate 17. Position recovered crate in Fish Hall foreground around (735,810) at bottom center, where it stays visible; do not introduce blocking collision on simple click path until tested. Layer above stock but relative to figure depth or modal detail. The prop design can also serve the actual layered crate panel; don't hide existing fastener click affordances.
- Atlas sources lossless WebP, hard alpha threshold and reproducible export in design/p4-props/export.py. All four original prop PNGs are runtime-ready. Separate overlay for every precise number and label.
- Fish Hall: a roof hatch is not visibly depicted; represent it as a clearly labelled hatch interaction near overhead beam or an explicit door/inspection approval, not an invisible pixel hotspot. New plate contains a dial scale to identify weighing area; existing close-up interactive balance puzzle remains. 
- Crane Office: actual plate shows documentary board and recorder rather than real controls; existing fictional crane panel can open from that spot. Make it clear it is the inspection/test diagram, not actual operational machinery.

## Provisional rects/footpoints (normalised 0–1) — map existing IDs without breaking tests
| Room | Existing hotspot | rect | footpoint |
|---|---|---|---|
| k4-fischhalle | zum_kontor | [.025,.264,.098,.49] | [.095,.82] |
| | zum_kran / work office route | [.796,.55,.13,.20] | [.84,.82] |
| | packtisch and lamp | [.8,.483,.17,.262] | [.87,.83] |
| | band | [.688,.469,.115,.22] | [.74,.81] |
| | luke (beam/clear labelled access) | [.52,.05,.11,.14] | [.58,.815] |
| | waage scale | [.455,.442,.105,.139] | [.52,.83] |
| | matthes | [.235,.34,.115,.18] | [.32,.79] |
| | theke | [.143,.463,.299,.23] | [.34,.79] |
| | fische | [.155,.315,.065,.132] | [.235,.79] |
| | zum_kuehlraum | [.609,.308,.135,.289] | [.67,.755] |
| | kiste17 (conditional) | [.385,.63,.11,.229] | [.51,.91] |
| k4-kuehlraum | aus_kuehlraum | [.005,.265,.123,.587] | [.10,.875] |
| | regal | [.327,.253,.54,.508] | [.45,.843] |
| | entnahme | [.773,.507,.079,.13] | [.81,.84] |
| | schreiber_temp | [.62,.456,.117,.18] | [.68,.85] |
| | aggregat / pipes | [.19,.07,.63,.186] | [.69,.85] |
| | fischkisten | [.138,.48,.2,.3] | [.28,.85] |
| k4-kranhaus | aus_kranhaus | [.018,.212,.12,.645] | [.09,.87] |
| | anweisung | [.368,.194,.267,.29] | [.48,.84] |
| | hafenblick | [.772,.03,.225,.602] | [.83,.84] |
| | haken | [.865,.11,.09,.3] | [.83,.84] |
| | hebel (open fictional diagram) | [.37,.20,.265,.29] | [.49,.84] |
| | kranschreiber | [.384,.385,.157,.088] | [.48,.84] |
| | sitz | [.259,.525,.14,.302] | [.36,.86] |
| k4-kontor | aus_kontor | [.925,.21,.07,.59] | [.93,.87] |
| | fenster_kontor | [.133,.11,.258,.45] | [.28,.835] |
| | akten | [.392,.178,.134,.37] | [.46,.85] |
| | foto | [.574,.226,.139,.174] | [.65,.85] |
| | quast | [.60,.354,.11,.19] | [.65,.85] |
| | schreibtisch | [.392,.548,.447,.255] | [.60,.88] |
| | schreibmaschine (document view) | [.607,.519,.139,.075] | [.69,.87] |
| | kartenkasten | [.769,.36,.13,.37] | [.84,.84] |
 
Fit feet in lower clear floor; foreground room polygons can remain approximately existing WALK only after actual click test. Current designer estimates: Fish Hall y .82–.975, Cold Store .84–.975, Crane Office .85–.975, Accounts .83–.975. Test actual overlap/depth and two doors in every scene. English UI labels and clue copy from canonical script.
