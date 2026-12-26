# Release pass: cast artwork

Four distinctive original cast designs replace invisible speakers and Sommer's borrowed face. Three original returning NPCs have fully painted standing bodies. Sommer also has a seated version with the same face and coat. All images were made for this game from the existing reference cast, not imported from an outside title.

## Files and stage locations

| Art | Location/usage |
| --- | --- |
| `edda.png` | Edda in the kitchen doorway, Chapter 6, at `[.9625,.815]` |
| `nissen.png` | Nissen visible behind his shutter, Chapter 7, at `[.1025,.53]` |
| `nissen-standing.png` | matching full-length source sprite for future use |
| `ruth.png` | Ruth by the teleprinter, Chapter 8, at `[.772,.775]` |
| `sommer.png` | full-length source sprite for future use |
| `k5-sommer-bank.png` | same inspector seated on the Harbour Square bench, Chapters 8–9 |
| `k5-sommer.png` | same inspector behind the council table, Chapters 9–10 |
| `k5-boysen.png`, `k5-schenk.png`, `k5-tidemann-saal.png` | original matching full-body sprites; unchanged asset box dimensions and positions |

The crop/resize process preserves crisp edges with binary alpha, PNG dimensions follow existing props, and Edda and Ruth face inward. Existing hit areas and progression remain intact. Three descriptions reflect the visible characters. Optional floor contact shadow uses a small radial texture for standing NPCs; main cast also receives the soft contact shadow without changing motion speed, collision or navigation.

Original generation prompts: North Sea harbour characters in detailed hand-dithered early-90s pixel adventure style, warm amber light and dark slate shadows. Four new full-body cast designs; reference-matching full bodies for Captain Boysen, Schenk and Miss Tidemann; matching seated Ms Sommer. No lettering, scenery or exterior assets.

Build successful. 146 focused source tests pass (Chapter 6–10 and asset geometry). Alpha, dimensions, identity, and stage composition inspected in a scaled plate/prop mock. An actual device/browser playthrough is still needed on the combined release because this independent environment has no executable local Chromium.
