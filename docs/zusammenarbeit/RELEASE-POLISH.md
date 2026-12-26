# Nebelhafen — release polish, 26 December 2026

This package is based on the canonical English ten-chapter game at db84a998. It does not add chapters, change the core mystery or pad the playing time.

## What changed

- **Art:** every inventory PNG is distinct; 37 misleading duplicate/placeholder files replaced with legible pixel objects. Five places previously using other rooms' plates now have their own plates (Edda's flat, relay station, old dispatch office, Gazette, café). Their original geometry, entrances and puzzle locations remain intact. Distinct Edda, Nissen, Ruth and Sommer sprites, and full-body Boysen, Schenk and Tidemann, are staged in the appropriate rooms. Character contact shadows improve grounding. The council chamber’s flat posts and daylight window views are also repaired. Three exemplar mechanical puzzle views (town hall façade, tea/thermometer, mooring post) have more tactile period art; their clues and controls are unchanged.
- **Story:** shorter, more character-driven English introductions across the ten chapters; fewer recaps, more distinct voices, a stronger parcel reveal, testimony choices and an alternative tape repair, a deducible final hearing instead of announcing the verdict in the introduction. Existing flags and save compatibility retained; reversible evidence comparisons and failure feedback remain.
- **Sound and finale:** original synthesized ambient sound and foley, eight distinct location profiles, actual movement/action feedback, no autoplay before a gesture, quiet and mute settings, sensible behavior when the tab is hidden. The final bell sounds eight times and the radio signal accompanies it. The concluding night-to-day harbour transition and date plate respect reduced motion and do not block navigation. No licensed music or external samples included.
- **Usability:** mobile HUD layout is resilient to resize/rotation; broad investigative objectives no longer reveal exact actions by default. Deliberate three-step help remains; save/reset and chapter progression are unchanged.

## Acceptance

Automated tests cover mechanics, clues, migration, asset uniqueness, responsive controls and final presentation. Run `npm test`, `npm run build`, `npm run e2e` and the separate `node tests/e2e/audio-smoke.mjs`. The long release matrix is the publication gate. Follow [BLINDTEST-RELEASE](BLINDTEST-RELEASE.md) for human pacing/difficulty and real Safari/iPad play. The existing target of 45–60 minutes per chapter is not a measured result.

A successful build alone is not a green release. Keep private personal data out of all public files and author/committer metadata.
