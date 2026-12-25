# Nebelhafen art polish, 25 December

Seven runtime assets are replacements for precisely the corresponding existing backgrounds; the native sample is an optional grid study, not a runtime change.

- Harbour Square, pre-dawn Harbour Square, the Friday ending plate, and the separate morning overlay: English **LOST PROPERTY OFFICE** and **TIMETABLE** lettering. Existing geometry, clock, time of day and anchor shield retained.
- Council Chamber, Clock Loft and Lantern Room: refine the unfinished flat shapes into the existing detailed retro pixel-art style, retaining the original scene layout, puzzle targets and clear walkable foregrounds. The Council clock remains handless since the clock time is drawn by the game. There are no people in the plates; keep the existing overlaid characters and evidence props.
- `hafenplatz-native.png`: optional 836 × 470 native-grid indexed-colour reference for the next consistent environment and sprite pass. Do not substitute directly for the 1672 × 941 room plate; the current Phaser renderer uses the runtime dimensions for hotspot, prop and coordinate alignment. Sprite animations remain unchanged in this pass.

Runtime format: room WebP, 1672 × 941; morning prop PNG, 1672 × 941. No changes to puzzles, narrative, UI, room IDs, hotspots, or sprite sheets. Image generation was used with the corresponding original room as the precise edit target and the localized night Harbour Square as the style reference. Visually inspect the overlaid clock hands and date flap in the Council Chamber and the nameplates and status indicators in the Lantern Room in a browser before releasing.

Prompts: preserve every prop and hotspot coordinate, location, time and light; replace only the two sign words with English, or polish the flat placeholder surfaces while maintaining the exact layout and amber/blue palette.
